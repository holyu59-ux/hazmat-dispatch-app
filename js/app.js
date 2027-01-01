import { INSTRUMENTS, TOXICS_DATA, FACTORIES_DATA } from './real-data.js';
import { OSHA_CHEMICALS, NFA_CHEMICALS, getErgProfile } from './extra-data.js';
import {
  ZONE_COORDS,
  CWA_OBS_MAP_URL,
  fetchWeatherByCoords,
  getBrowserPosition,
  findNearestZone,
  degToCompassZh,
  buildGoogleMapsUrl
} from './weather.js';
import { SiteIncidentMap, FLOW_TYPES } from './site-map.js';

const THEME_STORAGE_KEY = 'hazmat_theme_v2';
const UNLOCK_STORAGE_KEY = 'hazmat_team_unlocked_v3';
const TEAM_PASSCODE = '2027';

// 統一整合三套法規物質清單
const ENV_CHEMICALS = TOXICS_DATA.map((c) => ({
  ...c,
  source: 'env',
  category: '環境部毒化物'
}));
const ALL_SUBSTANCES = [...ENV_CHEMICALS, ...OSHA_CHEMICALS, ...NFA_CHEMICALS];

let selectedInstrumentId = 0;
let instSearch = '';
let instStateFilter = 'all';

let factoryZone = 'all';
let factorySearch = '';

let subSource = 'all'; // all | env | osha | nfa
let subSearch = '';

// ERG 擴散模擬狀態
let ergFactoryIdx = 0;
let ergChemIdx = 0;
let currentErgChem = null;
let ergSize = 'small';
let ergTime = 'day';
let ergWindDirDeg = 45; // 風吹來的方向（0=北, 90=東）
let ergWindSpeed = 3.0;
let ergMapType = 'm'; // m = 街道, k = 衛星
let factoryModalMapType = 'm';
let currentFactoryForModal = null;

// 暫存最近一次即時氣象
let latestLiveWeather = { windDirDeg: 45, windSpeed: 3.0 };

// 互動式現場佈置圖狀態
let smFactoryIdx = 0;
let siteMap = null;
let smEditingContext = null; // { mode: 'new'|'edit', kind, id?, lat?, lng?, data? }

const zones = [...new Set(FACTORIES_DATA.map((f) => f.zone))];

function buildGoogleMapsEmbedUrl(query, mapType = 'm', zoom = 16) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=${mapType}&z=${zoom}&output=embed`;
}

function init() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || 'dark';
  applyTheme(savedTheme);

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  document.getElementById('statusSubtitle').textContent =
    `${INSTRUMENTS.length} 大儀器 · ${ALL_SUBSTANCES.length} 筆列管物質 · ${FACTORIES_DATA.length} 家廠家`;
  document.getElementById('btnCwaMap').href = CWA_OBS_MAP_URL;

  if (localStorage.getItem(UNLOCK_STORAGE_KEY) !== '1') {
    document.getElementById('lockScreen').classList.add('is-locked');
  }

  populateFactoryZoneSelect();
  populateErgSelects();
  populateSiteMapFactorySelect();
  renderInstrumentPills();
  renderInstrumentChemicals();
  renderFactories();
  renderSubSourcePills();
  renderSubstancesTable();
  renderErgSimulation();
  bindEvents();

  refreshWeather({ preferGps: true });
}

function applyTheme(theme) {
  document.body.classList.toggle('theme-light', theme === 'light');
  document.getElementById('btnToggleTheme').textContent = theme === 'light' ? '🌙' : '☀️';
}

function showToast(msg) {
  const wrap = document.getElementById('toastWrap');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 2500);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getInstrumentName(id) {
  const inst = INSTRUMENTS.find((i) => i.id === Number(id));
  return inst ? inst.short : `儀器 ${id}`;
}

function normalizeCasForLink(casNo) {
  const match = String(casNo || '').match(/\d{2,7}-\d{2}-\d/);
  return match ? match[0] : '';
}

function getSourceBadge(chem) {
  if (chem.source === 'osha') return '<span class="badge badge-warn">職安署列管</span>';
  if (chem.source === 'nfa') return '<span class="badge badge-purple">消防署危險品</span>';
  return '<span class="badge">環境部毒化物</span>';
}

function getMatchingFactories(chem) {
  const nameClean = String(chem.name || '').split('（')[0].replace(/\s+/g, '');
  if (!nameClean) return [];
  return FACTORIES_DATA.filter((f) =>
    f.chemicals.some((c) => {
      const fc = c.replace(/\s+/g, '');
      return fc === nameClean || (fc.length >= 2 && (nameClean.includes(fc) || fc.includes(nameClean)));
    })
  );
}

function findSubstanceByName(rawName) {
  const target = String(rawName || '').trim();
  return ALL_SUBSTANCES.find((c) => c.name === target)
    || ALL_SUBSTANCES.find((c) => c.name.includes(target) || target.includes(c.name.split('（')[0]));
}

// ===== 即時氣象 =====
async function refreshWeather({ preferGps = false, targetZone = null } = {}) {
  const statusEl = document.getElementById('wxStatus');
  const locEl = document.getElementById('wxLocationText');
  statusEl.textContent = '更新氣象中…';

  let lat;
  let lon;
  let label;

  if (targetZone && ZONE_COORDS[targetZone]) {
    lat = ZONE_COORDS[targetZone].lat;
    lon = ZONE_COORDS[targetZone].lon;
    label = `${targetZone}（${ZONE_COORDS[targetZone].stationHint}）`;
  } else if (preferGps) {
    try {
      const pos = await getBrowserPosition();
      lat = pos.lat;
      lon = pos.lon;
      const nearest = findNearestZone(lat, lon);
      label = nearest
        ? `目前定位 · 最近：${nearest.name}（約 ${nearest.distanceKm.toFixed(1)} km）`
        : '目前裝置定位';
    } catch {
      const fallbackZone = '新竹科學園區';
      lat = ZONE_COORDS[fallbackZone].lat;
      lon = ZONE_COORDS[fallbackZone].lon;
      label = `${fallbackZone}（預設參考座標）`;
    }
  } else {
    const fallbackZone = '新竹科學園區';
    lat = ZONE_COORDS[fallbackZone].lat;
    lon = ZONE_COORDS[fallbackZone].lon;
    label = `${fallbackZone}（${ZONE_COORDS[fallbackZone].stationHint}）`;
  }

  try {
    const wx = await fetchWeatherByCoords(lat, lon);
    latestLiveWeather = {
      windDirDeg: Number(wx.windDirDeg ?? 45),
      windSpeed: Number(wx.windSpeed ?? 3.0)
    };
    document.getElementById('wxIcon').textContent = wx.weatherIcon;
    statusEl.textContent = wx.weatherText;
    document.getElementById('wxTemp').textContent = `${wx.temp ?? '--'}°C`;
    document.getElementById('wxHumidity').textContent = `濕度 ${wx.humidity ?? '--'}%`;

    const gustText = wx.windGusts !== undefined ? `（陣風 ${wx.windGusts} m/s）` : '';
    document.getElementById('wxWindText').textContent =
      `${wx.windDirText} ${wx.windDirDeg ?? '--'}° · 風速 ${wx.windSpeed ?? '--'} m/s${gustText}`;

    const blowToDeg = (Number(wx.windDirDeg || 0) + 180) % 360;
    document.getElementById('wxArrow').style.transform = `rotate(${blowToDeg}deg)`;
    document.getElementById('wxCompass').title = `風自 ${wx.windDirDeg}° 吹來（下風擴散約 ${blowToDeg}°）`;
    locEl.textContent = `${label} · ${wx.observedAt.slice(11, 16) || '即時'}`;

    // 同步更新 ERG 擴散圖
    ergWindDirDeg = latestLiveWeather.windDirDeg;
    ergWindSpeed = latestLiveWeather.windSpeed;
    syncErgWindInputs();
    renderErgSimulation();
  } catch {
    statusEl.textContent = '離線中（可點氣象署測站查看）';
    locEl.textContent = label;
  }
}

function switchTab(tab) {
  document.querySelectorAll('.nav-tab, .mobile-tab').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tab === tab);
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('is-active', panel.id === `panel-${tab}`);
  });
  if (tab === 'sitemaps') {
    ensureSiteMapReady();
  }
}

function populateFactoryZoneSelect() {
  const fSel = document.getElementById('factoryZoneSelect');
  fSel.innerHTML = `<option value="all">全部工業區（${FACTORIES_DATA.length} 家）</option>` +
    zones.map((z) => {
      const cnt = FACTORIES_DATA.filter((f) => f.zone === z).length;
      return `<option value="${escapeHtml(z)}">${escapeHtml(z)}（${cnt}）</option>`;
    }).join('');
}

// ===== 分頁 1：儀器與化學品 =====
function renderInstrumentPills() {
  const container = document.getElementById('instrumentPills');
  const allBtn = `
    <button type="button" class="inst-pill ${selectedInstrumentId === 0 ? 'is-active' : ''}" data-inst-id="0">
      <span>全部儀器</span>
      <span class="inst-count">${ENV_CHEMICALS.length}</span>
    </button>
  `;
  const instBtns = INSTRUMENTS.map((inst) => {
    const count = ENV_CHEMICALS.filter((c) => (c.instruments || []).includes(inst.id)).length;
    return `
      <button type="button" class="inst-pill ${selectedInstrumentId === inst.id ? 'is-active' : ''}" data-inst-id="${inst.id}" title="${escapeHtml(inst.desc)}">
        <span>${escapeHtml(inst.short)}</span>
        <span class="inst-count">${count}</span>
      </button>
    `;
  }).join('');
  container.innerHTML = allBtn + instBtns;

  container.querySelectorAll('[data-inst-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedInstrumentId = Number(btn.dataset.instId);
      renderInstrumentPills();
      renderInstrumentChemicals();
    });
  });
}

function renderInstrumentChemicals() {
  const q = instSearch.trim().toLowerCase();
  const list = ENV_CHEMICALS.filter((c) => {
    if (selectedInstrumentId !== 0 && !(c.instruments || []).includes(selectedInstrumentId)) return false;
    if (instStateFilter !== 'all' && !String(c.state || '').includes(instStateFilter)) return false;
    if (!q) return true;
    return `${c.controlNo} ${c.name} ${c.enName} ${c.casNo}`.toLowerCase().includes(q);
  });

  const activeInst = INSTRUMENTS.find((i) => i.id === selectedInstrumentId);
  document.getElementById('instResultMeta').innerHTML = `
    <span>${activeInst ? `目前儀器：<strong>${escapeHtml(activeInst.name)}</strong> — ${escapeHtml(activeInst.desc)}` : '顯示全部列管毒化物'}</span>
    <span>共 <strong>${list.length}</strong> 筆（點卡片查看處置、ERG 與 SDS）</span>
  `;

  const grid = document.getElementById('instChemGrid');
  if (list.length === 0) {
    grid.innerHTML = `<div class="empty-state">找不到符合條件的可分析化學品。</div>`;
    return;
  }

  const maxShow = 120;
  const shown = list.slice(0, maxShow);
  grid.innerHTML = shown.map((c) => {
    const idx = ALL_SUBSTANCES.indexOf(c);
    const instTags = (c.instruments || []).map((id) => `<span class="tag">${escapeHtml(getInstrumentName(id))}</span>`).join('');
    const toxBadgeClass = String(c.toxClass || '').includes('1') || String(c.toxClass || '').includes('3')
      ? 'badge-danger'
      : String(c.toxClass || '').includes('2') ? 'badge-warn' : 'badge-green';
    return `
      <button type="button" class="item-card is-clickable" data-sub-idx="${idx}">
        <div class="card-head">
          <div>
            <div class="card-title">${escapeHtml(c.name)}</div>
            <div class="card-sub">${escapeHtml(c.enName)}</div>
          </div>
          <span class="badge ${toxBadgeClass}">第 ${escapeHtml(c.toxClass || '-')} 類</span>
        </div>
        <div class="tag-row">
          <span class="tag tag-mono">列管 #${escapeHtml(c.controlNo)}</span>
          ${c.casNo ? `<span class="tag tag-mono">CAS ${escapeHtml(c.casNo)}</span>` : ''}
          ${c.state ? `<span class="tag">${escapeHtml(c.state)}</span>` : ''}
        </div>
        <div class="tag-row">
          ${instTags || '<span class="tag">無快速分析儀器標註</span>'}
        </div>
      </button>
    `;
  }).join('') + (list.length > maxShow ? `<div class="empty-state">僅顯示前 ${maxShow} 筆，請輸入關鍵字或點選上方儀器縮小範圍。</div>` : '');

  grid.querySelectorAll('[data-sub-idx]').forEach((card) => {
    card.addEventListener('click', () => openChemModal(ALL_SUBSTANCES[Number(card.dataset.subIdx)]));
  });
}

// ===== 分頁 2：廠家基本資料（點選看毒化物 + Google 地圖） =====
function renderFactories() {
  const q = factorySearch.trim().toLowerCase();
  const list = FACTORIES_DATA.filter((f) => {
    if (factoryZone !== 'all' && f.zone !== factoryZone) return false;
    if (!q) return true;
    return `${f.zone} ${f.name} ${f.address} ${f.manager} ${f.phone} ${f.chemicals.join(' ')}`.toLowerCase().includes(q);
  });

  document.getElementById('factoryResultMeta').innerHTML = `
    <span>${factoryZone === 'all' ? '全部轄區工業區' : escapeHtml(factoryZone)}</span>
    <span>共 <strong>${list.length}</strong> 家運作廠家（點選卡片展開詳情與地圖）</span>
  `;

  const grid = document.getElementById('factoryGrid');
  if (list.length === 0) {
    grid.innerHTML = `<div class="empty-state">找不到符合條件的廠家。</div>`;
    return;
  }

  grid.innerHTML = list.map((f) => {
    const fIdx = FACTORIES_DATA.indexOf(f);
    const cleanPhone = String(f.phone || '').split('#')[0].replace(/[^0-9+]/g, '');
    const mapsUrl = buildGoogleMapsUrl(f);
    const previewChems = f.chemicals.slice(0, 4);
    const moreCount = Math.max(0, f.chemicals.length - 4);
    return `
      <div class="item-card is-clickable" data-factory-idx="${fIdx}" role="button" tabindex="0">
        <div class="card-head">
          <div>
            <div class="card-title">${escapeHtml(f.name)}</div>
            <div class="card-sub">📍 ${escapeHtml(f.address || '未填寫地址')}</div>
          </div>
          <span class="badge">${escapeHtml(f.zone)}</span>
        </div>
        <div class="factory-info-row">
          <div>👤 負責人：<strong>${escapeHtml(f.manager || '未填寫')}</strong> ｜ ☎️ ${escapeHtml(f.phone || '未填寫')}</div>
        </div>
        <div class="tag-row">
          ${previewChems.map((ch) => `<span class="tag">${escapeHtml(ch)}</span>`).join('')}
          ${moreCount > 0 ? `<span class="tag" style="color:var(--accent);">+${moreCount} 種毒化物…</span>` : ''}
        </div>
        <div class="factory-actions">
          <span class="btn btn-primary btn-sm">📋 看毒化物 (${f.chemicals.length})</span>
          <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-maps btn-sm" onclick="event.stopPropagation()">📍 Google 地圖</a>
          ${cleanPhone ? `<a href="tel:${cleanPhone}" class="btn btn-sm" onclick="event.stopPropagation()">📞 撥號</a>` : ''}
        </div>
      </div>
    `;
  }).join('');

  grid.querySelectorAll('[data-factory-idx]').forEach((card) => {
    card.addEventListener('click', () => {
      openFactoryModal(FACTORIES_DATA[Number(card.dataset.factoryIdx)]);
    });
  });
}

function openFactoryModal(factory) {
  if (!factory) return;
  currentFactoryForModal = factory;
  const fIdx = FACTORIES_DATA.indexOf(factory);
  const cleanPhone = String(factory.phone || '').split('#')[0].replace(/[^0-9+]/g, '');
  const mapsUrl = buildGoogleMapsUrl(factory);
  const mapQuery = [factory.address, factory.name].filter(Boolean).join(' ');

  document.getElementById('factoryModalKicker').innerHTML = `<span class="badge">${escapeHtml(factory.zone)}</span>`;
  document.getElementById('factoryModalTitle').textContent = factory.name;
  document.getElementById('factoryModalAddr').textContent = `📍 ${factory.address || '未提供地址'}`;

  document.getElementById('factoryModalBody').innerHTML = `
    <div class="info-section">
      <h3>👤 廠家基本與緊急聯絡資料</h3>
      <div class="kv-grid">
        <div class="kv-box"><div class="kv-label">毒管負責人</div><div class="kv-value">${escapeHtml(factory.manager || '未填寫')}</div></div>
        <div class="kv-box"><div class="kv-label">工廠電話</div><div class="kv-value">${escapeHtml(factory.phone || '未填寫')}</div></div>
        <div class="kv-box"><div class="kv-label">傳真電話</div><div class="kv-value">${escapeHtml(factory.fax || '-')}</div></div>
        <div class="kv-box"><div class="kv-label">所屬工業區</div><div class="kv-value">${escapeHtml(factory.zone)}</div></div>
      </div>
      <div class="factory-actions" style="margin-top:10px;">
        ${cleanPhone ? `<a href="tel:${cleanPhone}" class="btn btn-primary btn-sm">📞 一鍵撥號</a>` : ''}
        <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-maps btn-sm">📍 開啟 Google 地圖導航</a>
        <button type="button" class="btn btn-sm" id="btnSendToErg">🌬️ 帶入 ERG 擴散模擬</button>
        <button type="button" class="btn btn-sm" id="btnSendToSiteMap">🗺️ 開啟現場佈置圖</button>
      </div>
    </div>

    <div class="info-section">
      <h3>☣️ 該廠運作之毒化物名稱（${factory.chemicals.length} 項，點選查處置與 SDS）</h3>
      <div class="tag-row" style="gap:7px;">
        ${factory.chemicals.length > 0
          ? factory.chemicals.map((ch) =>
              `<button type="button" class="tag tag-chem-btn" style="font-size:12.5px; padding:6px 10px;" data-jump-chem="${escapeHtml(ch)}">${escapeHtml(ch)} ↗</button>`
            ).join('')
          : '<span class="tag">無登錄毒化物</span>'
        }
      </div>
    </div>

    <div class="info-section">
      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px;">
        <h3 style="margin:0;">🗺️ Google 地圖周遭環境</h3>
        <button type="button" class="btn btn-sm" id="btnToggleFactoryMapType">${factoryModalMapType === 'k' ? '🗺️ 切回街道圖' : '🛰️ 切換衛星圖'}</button>
      </div>
      <div class="gmap-frame-wrap">
        <iframe id="factoryMapIframe" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${buildGoogleMapsEmbedUrl(mapQuery, factoryModalMapType, 16)}"></iframe>
      </div>
    </div>
  `;

  bindChemJumpButtons(document.getElementById('factoryModalBody'));

  document.getElementById('btnToggleFactoryMapType').addEventListener('click', (e) => {
    factoryModalMapType = factoryModalMapType === 'm' ? 'k' : 'm';
    e.target.textContent = factoryModalMapType === 'k' ? '🗺️ 切回街道圖' : '🛰️ 切換衛星圖';
    document.getElementById('factoryMapIframe').src = buildGoogleMapsEmbedUrl(mapQuery, factoryModalMapType, 16);
  });

  document.getElementById('btnSendToErg').addEventListener('click', () => {
    document.getElementById('factoryModal').classList.remove('is-open');
    ergFactoryIdx = fIdx;
    document.getElementById('ergFactorySelect').value = String(fIdx);
    populateErgChemSelectForFactory(factory);
    if (ZONE_COORDS[factory.zone]) {
      refreshWeather({ targetZone: factory.zone });
    }
    renderErgSimulation();
    switchTab('erg');
    showToast(`已帶入「${factory.name}」（${factory.chemicals.length} 項毒化物）`);
  });

  document.getElementById('btnSendToSiteMap').addEventListener('click', () => {
    document.getElementById('factoryModal').classList.remove('is-open');
    smFactoryIdx = fIdx;
    document.getElementById('smFactorySelect').value = String(fIdx);
    switchTab('sitemaps');
    if (siteMap) {
      siteMap.setFactory(factory);
      updateSiteMapHeader(factory);
      renderSiteMapPanel();
    }
    showToast(`已開啟「${factory.name}」現場佈置圖`);
  });

  document.getElementById('factoryModal').classList.add('is-open');
}

// ===== 分頁 3：三合一物質清單總表 =====
function renderSubSourcePills() {
  const counts = {
    all: ALL_SUBSTANCES.length,
    env: ENV_CHEMICALS.length,
    osha: OSHA_CHEMICALS.length,
    nfa: NFA_CHEMICALS.length
  };
  const defs = [
    { key: 'all', label: '全部法規' },
    { key: 'env', label: '環境部毒化物' },
    { key: 'osha', label: '職安署列管危險品' },
    { key: 'nfa', label: '消防署公共危險物品' }
  ];
  const el = document.getElementById('subSourcePills');
  el.innerHTML = defs.map((d) => `
    <button type="button" class="inst-pill ${subSource === d.key ? 'is-active' : ''}" data-source="${d.key}">
      <span>${d.label}</span>
      <span class="inst-count">${counts[d.key]}</span>
    </button>
  `).join('');

  el.querySelectorAll('[data-source]').forEach((btn) => {
    btn.addEventListener('click', () => {
      subSource = btn.dataset.source;
      renderSubSourcePills();
      renderSubstancesTable();
    });
  });
}

function getFilteredSubstances() {
  const q = subSearch.trim().toLowerCase();
  return ALL_SUBSTANCES.filter((c) => {
    if (subSource !== 'all' && c.source !== subSource) return false;
    if (!q) return true;
    return `${c.category} ${c.controlNo} ${c.name} ${c.enName} ${c.casNo} ${c.toxClass} ${c.unNo || ''}`.toLowerCase().includes(q);
  });
}

function renderSubstancesTable() {
  const list = getFilteredSubstances();
  document.getElementById('subResultMeta').innerHTML = `
    <span>整合環境部毒化物、職安署優先管理／危險品、消防署公共危險物品（第一～六類）</span>
    <span>符合 <strong>${list.length}</strong> 筆（顯示前 250 筆）</span>
  `;

  const tbody = document.getElementById('subTableBody');
  const shown = list.slice(0, 250);
  tbody.innerHTML = shown.map((c) => {
    const idx = ALL_SUBSTANCES.indexOf(c);
    const instList = (c.instruments || []).map(getInstrumentName).join('、') || '-';
    return `
      <tr>
        <td>${getSourceBadge(c)}</td>
        <td><span class="tag tag-mono">${escapeHtml(c.controlNo)}</span></td>
        <td>
          <strong>${escapeHtml(c.name)}</strong>
          <div style="font-size:11px;color:var(--text-muted);">${escapeHtml(c.enName)} ${c.unNo ? `· ${escapeHtml(c.unNo)}` : ''}</div>
        </td>
        <td style="font-family:ui-monospace,monospace;font-size:12px;">${escapeHtml(c.casNo || '-')}</td>
        <td style="font-size:12px;">${escapeHtml(c.state || '-')}<div style="color:var(--text-muted);font-size:11px;">${escapeHtml(c.toxClass || '')}</div></td>
        <td style="font-size:12px;max-width:190px;">${escapeHtml(instList)}</td>
        <td><button type="button" class="btn btn-sm btn-primary" data-sub-idx="${idx}">處置／SDS</button></td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('[data-sub-idx]').forEach((btn) => {
    btn.addEventListener('click', () => openChemModal(ALL_SUBSTANCES[Number(btn.dataset.subIdx)]));
  });
}

function exportSubstancesCsv() {
  const list = getFilteredSubstances();
  const header = ['來源法規', '編號', '中文名稱', '英文名稱', 'CAS No.', 'UN No.', '型態', '分類／毒性', '管制濃度／管制量', '可分析儀器'];
  const rows = list.map((c) => [
    c.category, c.controlNo, c.name, c.enName, c.casNo, c.unNo || '', c.state, c.toxClass, c.conc || '',
    (c.instruments || []).map(getInstrumentName).join('、')
  ]);
  const csv = '\uFEFF' + [header, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replaceAll('"', '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `列管危險品與毒化物總表_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`已匯出 ${list.length} 筆物質清單 CSV`);
}

// ===== 分頁 4：ERG 擴散模擬與現場應變 =====
function populateErgSelects() {
  const fSel = document.getElementById('ergFactorySelect');
  fSel.innerHTML = FACTORIES_DATA.map((f, i) =>
    `<option value="${i}">${escapeHtml(f.zone)}｜${escapeHtml(f.name)}（${f.chemicals.length} 項）</option>`
  ).join('');
  populateErgChemSelectForFactory(FACTORIES_DATA[ergFactoryIdx] || FACTORIES_DATA[0]);
}

function populateErgChemSelectForFactory(factory, preferredChemName = null) {
  const cSel = document.getElementById('ergChemSelect');
  const hintEl = document.getElementById('ergChemHint');
  const factoryChems = (factory?.chemicals || []).filter(Boolean);
  const usedIndices = new Set();

  const factoryOptions = [];
  let defaultValue = null;

  for (const rawName of factoryChems) {
    const matched = findSubstanceByName(rawName);
    if (matched) {
      const idx = ALL_SUBSTANCES.indexOf(matched);
      if (usedIndices.has(idx)) continue;
      usedIndices.add(idx);
      const val = `idx:${idx}`;
      if (defaultValue === null || (preferredChemName && rawName === preferredChemName)) {
        defaultValue = val;
      }
      factoryOptions.push(`<option value="${val}">🏭 ${escapeHtml(rawName)}${matched.name !== rawName ? `（對應：${escapeHtml(matched.name)}）` : ''}</option>`);
    } else {
      const val = `raw:${encodeURIComponent(rawName)}`;
      if (defaultValue === null || (preferredChemName && rawName === preferredChemName)) {
        defaultValue = val;
      }
      factoryOptions.push(`<option value="${val}">🏭 ${escapeHtml(rawName)}（廠家登錄物質）</option>`);
    }
  }

  const priorityOrder = ['氯', '無水氨', '氫氟酸', '鹽酸', '硫化氫', '二氧化硫', '硝酸', '硫酸', '氫氧化鈉', '苯', '甲苯', '二硫化碳', '丙酮'];
  const otherSubstances = ALL_SUBSTANCES.filter((_, i) => !usedIndices.has(i)).sort((a, b) => {
    const ai = priorityOrder.findIndex((p) => a.name.includes(p));
    const bi = priorityOrder.findIndex((p) => b.name.includes(p));
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return 0;
  });

  const otherOptions = otherSubstances.map((c) => {
    const idx = ALL_SUBSTANCES.indexOf(c);
    return `<option value="idx:${idx}">[${c.category.slice(0, 3)}] ${escapeHtml(c.name)}</option>`;
  });

  const groups = [];
  if (factoryOptions.length > 0) {
    groups.push(`<optgroup label="🏭 該廠家運作之毒化物（${factoryOptions.length} 項）">${factoryOptions.join('')}</optgroup>`);
  }
  groups.push(`<optgroup label="📚 其他列管物質（環境部／職安署／消防署）">${otherOptions.join('')}</optgroup>`);
  cSel.innerHTML = groups.join('');

  if (defaultValue === null && otherSubstances.length > 0) {
    defaultValue = `idx:${ALL_SUBSTANCES.indexOf(otherSubstances[0])}`;
  }
  if (defaultValue) {
    cSel.value = defaultValue;
  }
  resolveSelectedErgChem(cSel.value);

  if (hintEl) {
    hintEl.textContent = factoryOptions.length > 0
      ? `已優先載入「${factory.name}」運作之 ${factoryOptions.length} 項毒化物`
      : '此廠家清單暫無登錄毒化物，已顯示全部列管物質';
  }
}

function resolveSelectedErgChem(value) {
  if (!value) {
    currentErgChem = ALL_SUBSTANCES[0];
    return;
  }
  if (value.startsWith('idx:')) {
    const idx = Number(value.slice(4));
    ergChemIdx = idx;
    currentErgChem = ALL_SUBSTANCES[idx] || ALL_SUBSTANCES[0];
  } else if (value.startsWith('raw:')) {
    const name = decodeURIComponent(value.slice(4));
    currentErgChem = {
      source: 'env',
      category: '廠家運作清單',
      controlNo: '-',
      seq: '-',
      name,
      enName: '（廠家登錄物質）',
      state: '液體',
      toxClass: '廠家運作毒化物',
      instruments: []
    };
  }
}

function syncErgWindInputs() {
  document.getElementById('ergWindDirInput').value = Math.round(ergWindDirDeg);
  document.getElementById('ergWindDirLabel').textContent = `${Math.round(ergWindDirDeg)}°（${degToCompassZh(ergWindDirDeg)}）`;
  document.getElementById('ergWindSpeedInput').value = ergWindSpeed;
  document.getElementById('ergWindSpeedLabel').textContent = `${Number(ergWindSpeed).toFixed(1)} m/s`;
}

function polarToXY(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function buildSectorPath(cx, cy, r, startDeg, endDeg) {
  const p1 = polarToXY(cx, cy, r, endDeg);
  const p2 = polarToXY(cx, cy, r, startDeg);
  const largeArc = Math.abs(endDeg - startDeg) <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} A ${r} ${r} 0 ${largeArc} 0 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} Z`;
}

function renderErgSimulation() {
  const factory = FACTORIES_DATA[ergFactoryIdx] || FACTORIES_DATA[0];
  const chem = currentErgChem || ALL_SUBSTANCES[ergChemIdx] || ALL_SUBSTANCES[0];
  const erg = getErgProfile(chem);

  const isoM = ergSize === 'small' ? erg.smallIso : erg.largeIso;
  const padM = ergSize === 'small'
    ? (ergTime === 'day' ? erg.smallDay : erg.smallNight)
    : (ergTime === 'day' ? erg.largeDay : erg.largeNight);

  document.getElementById('ergGuideBadge').textContent = `ERG 指南 #${erg.guide}`;
  document.getElementById('ergIsoValue').textContent = `${isoM.toLocaleString()} m`;
  document.getElementById('ergPadValue').textContent = `${padM.toLocaleString()} m`;
  document.getElementById('ergPadSub').textContent =
    `${ergSize === 'small' ? '小量洩漏' : '大量洩漏'} · ${ergTime === 'day' ? '白天' : '夜間'}下風防護距離`;

  // 擴散去向（風吹來方向 + 180°）
  const blowToDeg = (Number(ergWindDirDeg) + 180) % 360;
  const upwindDeg = Number(ergWindDirDeg) % 360;
  const spreadDeg = ergWindSpeed >= 6 ? 34 : ergWindSpeed >= 3 ? 44 : 58;

  const cx = 240;
  const cy = 240;
  const maxR = 175;
  const isoR = Math.max(24, Math.min(82, (isoM / Math.max(padM, 1)) * maxR));
  const sectorStart = blowToDeg - spreadDeg / 2;
  const sectorEnd = blowToDeg + spreadDeg / 2;
  const tip = polarToXY(cx, cy, maxR + 24, blowToDeg);
  const arrowEnd = polarToXY(cx, cy, maxR - 12, blowToDeg);
  const upwindPt = polarToXY(cx, cy, 130, upwindDeg);

  document.getElementById('ergSvgWrap').innerHTML = `
    <svg viewBox="0 0 480 480" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ERG 擴散模擬圖">
      <defs>
        <marker id="ergArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill="#38bdf8"/>
        </marker>
      </defs>
      <rect width="480" height="480" rx="14" fill="#0b1120"/>
      <!-- 距離參考圓 -->
      <circle cx="${cx}" cy="${cy}" r="${maxR}" fill="none" stroke="#334155" stroke-dasharray="4 6" stroke-width="1"/>
      <circle cx="${cx}" cy="${cy}" r="${(maxR * 0.66).toFixed(1)}" fill="none" stroke="#1e293b" stroke-width="1"/>
      <circle cx="${cx}" cy="${cy}" r="${(maxR * 0.33).toFixed(1)}" fill="none" stroke="#1e293b" stroke-width="1"/>
      <!-- 十字座標 -->
      <line x1="36" y1="${cy}" x2="444" y2="${cy}" stroke="#1e293b" stroke-width="1"/>
      <line x1="${cx}" y1="36" x2="${cx}" y2="444" stroke="#1e293b" stroke-width="1"/>
      <!-- 北東南西 -->
      <text x="${cx}" y="26" fill="#38bdf8" font-size="13" font-weight="bold" text-anchor="middle">N 北</text>
      <text x="${cx}" y="464" fill="#64748b" font-size="12" text-anchor="middle">S 南</text>
      <text x="458" y="${cy + 4}" fill="#64748b" font-size="12" text-anchor="middle">E 東</text>
      <text x="22" y="${cy + 4}" fill="#64748b" font-size="12" text-anchor="middle">W 西</text>

      <!-- 下風處防護行動扇形（橘色） -->
      <path d="${buildSectorPath(cx, cy, maxR, sectorStart, sectorEnd)}"
            fill="rgba(245, 158, 11, 0.28)" stroke="#f59e0b" stroke-width="2.2"/>
      <!-- 初期隔離區（紅色全向圓） -->
      <circle cx="${cx}" cy="${cy}" r="${isoR.toFixed(1)}"
              fill="rgba(239, 68, 68, 0.34)" stroke="#ef4444" stroke-width="2.5"/>

      <!-- 風向箭頭（指示擴散方向） -->
      <line x1="${cx}" y1="${cy}" x2="${arrowEnd.x.toFixed(1)}" y2="${arrowEnd.y.toFixed(1)}"
            stroke="#38bdf8" stroke-width="3" marker-end="url(#ergArrow)"/>

      <!-- 洩漏源中心 -->
      <circle cx="${cx}" cy="${cy}" r="7" fill="#ef4444" stroke="#ffffff" stroke-width="2.2"/>

      <!-- 上風集結建議點 -->
      <g transform="translate(${upwindPt.x.toFixed(1)}, ${upwindPt.y.toFixed(1)})">
        <rect x="-46" y="-12" width="92" height="22" rx="11" fill="rgba(16, 185, 129, 0.22)" stroke="#10b981" stroke-width="1.2"/>
        <text y="3" fill="#6ee7b7" font-size="10.5" font-weight="bold" text-anchor="middle">上風集結建議</text>
      </g>

      <!-- 下風擴散距離標籤 -->
      <g transform="translate(${Math.min(410, Math.max(70, tip.x)).toFixed(1)}, ${Math.min(450, Math.max(40, tip.y)).toFixed(1)})">
        <rect x="-54" y="-13" width="108" height="24" rx="12" fill="rgba(15, 23, 42, 0.92)" stroke="#f59e0b" stroke-width="1.3"/>
        <text y="3" fill="#fde68a" font-size="11" font-weight="bold" text-anchor="middle">疏散 ${padM.toLocaleString()} m</text>
      </g>

      <!-- 隔離距離文字 -->
      <text x="${cx}" y="${cy + isoR + 15}" fill="#fecaca" font-size="11" font-weight="bold" text-anchor="middle">隔離 ${isoM} m</text>

      <!-- 圖例 -->
      <g transform="translate(18, 424)">
        <rect width="12" height="12" rx="3" fill="rgba(239, 68, 68, 0.65)" stroke="#ef4444"/>
        <text x="18" y="10" fill="#cbd5e1" font-size="11">初期隔離區</text>
        <rect x="92" width="12" height="12" rx="3" fill="rgba(245, 158, 11, 0.6)" stroke="#f59e0b"/>
        <text x="110" y="10" fill="#cbd5e1" font-size="11">下風防護／疏散區</text>
      </g>
    </svg>
  `;

  document.getElementById('ergShelterBody').innerHTML = `
    <div><strong>目前模擬條件：</strong>${escapeHtml(chem.name)}｜吹向 <strong>${degToCompassZh(blowToDeg)}（${Math.round(blowToDeg)}°）</strong>｜風速 <strong>${Number(ergWindSpeed).toFixed(1)} m/s</strong>（擴散角約 ${spreadDeg}°）</div>
    <div style="padding:9px 11px; border-left:3px solid var(--warning); background:rgba(245,158,11,0.12); border-radius:6px;">
      <strong>判斷原則：</strong>${escapeHtml(erg.shelterNote)}
    </div>
    <ul class="sop-list" style="font-size:12.5px;">
      <li><strong>立即疏散（Evacuation）：</strong>位於紅色「初期隔離區（${isoM} m）」或近源強刺激區，立即向<strong>逆風／側風方向</strong>撤離。</li>
      <li><strong>就地避難（Shelter-in-Place）：</strong>下風處距事故點較遠的室內民眾，若有毒氣雲快速接近，應立即<strong>進入室內、關閉門窗與冷氣空調、以濕毛巾封閉門縫</strong>並留意廣播通知。</li>
      <li><strong>技術小組部署：</strong>指揮站與除污區一律設於<strong>上風處冷區</strong>（綠色標記方向）。</li>
    </ul>
  `;

  // 救災安全建議、防護衣等級與 ERPG 濃度參考渲染
  const ppeBadge = document.getElementById('ergPpeBadge');
  if (ppeBadge) {
    ppeBadge.textContent = `防護 ${erg.ppeLevel || 'B 級'}`;
    ppeBadge.className = 'badge ' + (
      String(erg.ppeLevel).includes('A') ? 'badge-danger'
        : String(erg.ppeLevel).includes('B') ? 'badge-warn' : ''
    );
  }
  const safetyBody = document.getElementById('ergSafetyBody');
  if (safetyBody) {
    const erpgHtml = erg.erpg ? `
      <div class="erpg-grid">
        <div class="erpg-cell erpg-1"><div class="erpg-label">ERPG-1 (輕微)</div><div class="erpg-value">${escapeHtml(erg.erpg.e1)} ${escapeHtml(erg.erpg.unit)}</div></div>
        <div class="erpg-cell erpg-2"><div class="erpg-label">ERPG-2 (保護)</div><div class="erpg-value">${escapeHtml(erg.erpg.e2)} ${escapeHtml(erg.erpg.unit)}</div></div>
        <div class="erpg-cell erpg-3"><div class="erpg-label">ERPG-3 (危命)</div><div class="erpg-value">${escapeHtml(erg.erpg.e3)} ${escapeHtml(erg.erpg.unit)}</div></div>
      </div>` : '';

    safetyBody.innerHTML = `
      <div class="ppe-box">
        <strong>🦺 防護衣著裝等級（${escapeHtml(erg.ppeLevel || 'B 級')}）：</strong>${escapeHtml(erg.ppeDetail || '')}
      </div>
      ${erpgHtml}
      <div class="safety-alert-box">
        <strong>⚠️ 現場毒化物安全建議：</strong>${escapeHtml(erg.safetyAdvice || '')}
      </div>
      <div>
        <strong style="font-size:12.5px; color:var(--accent);">🛡️ 人員現場救災防護措施：</strong>
        <ul class="sop-list" style="font-size:12.5px; margin-top:5px;">
          ${(erg.rescueMeasures || []).map((m) => `<li>${escapeHtml(m)}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  // Google 地圖連動
  if (factory) {
    const mapQuery = [factory.address, factory.name].filter(Boolean).join(' ');
    document.getElementById('ergMapTitle').textContent = `📍 ${factory.name}`;
    document.getElementById('btnErgOpenMaps').href = buildGoogleMapsUrl(factory);
    document.getElementById('ergMapWrap').innerHTML =
      `<iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${buildGoogleMapsEmbedUrl(mapQuery, ergMapType, 15)}"></iframe>`;
  }
}

// ===== 化學品應變處置與 SDS 詳情視窗 =====
function openChemModal(chem) {
  if (!chem) return;
  const casClean = normalizeCasForLink(chem.casNo);
  const matchingFactories = getMatchingFactories(chem);
  const erg = getErgProfile(chem);

  const ghsUrl = `https://ghs.osha.gov.tw/`;
  const pubchemUrl = casClean
    ? `https://pubchem.ncbi.nlm.nih.gov/#query=${encodeURIComponent(casClean)}`
    : `https://pubchem.ncbi.nlm.nih.gov/#query=${encodeURIComponent(chem.enName || chem.name)}`;
  const moenvUrl = `https://www.cha.gov.tw/sp-toxi-1.html`;

  document.getElementById('chemModalKicker').innerHTML = `
    ${getSourceBadge(chem)}
    <span class="tag tag-mono">${escapeHtml(chem.controlNo)}</span>
    ${chem.unNo ? `<span class="tag tag-mono">${escapeHtml(chem.unNo)}</span>` : ''}
    ${chem.state ? `<span class="tag">${escapeHtml(chem.state)}</span>` : ''}
  `;
  document.getElementById('chemModalTitle').textContent = chem.name;
  document.getElementById('chemModalEn').textContent = chem.enName || '';

  const instTags = (chem.instruments || []).map((id) => {
    const inst = INSTRUMENTS.find((i) => i.id === id);
    return `<span class="badge" title="${escapeHtml(inst?.desc || '')}">🔬 ${escapeHtml(inst?.name || getInstrumentName(id))}</span>`;
  }).join('');

  document.getElementById('chemModalBody').innerHTML = `
    <div class="info-section">
      <h3>📑 一鍵查詢安全資料表（SDS）與毒理資料</h3>
      <div class="sds-links">
        <a href="${ghsUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">職安署 GHS / SDS 查詢</a>
        <a href="${pubchemUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">PubChem 物化毒理（${escapeHtml(casClean || '英文名')}）</a>
        <a href="${moenvUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">環境部化學署列管查詢</a>
      </div>
    </div>

    <div class="info-section">
      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px;">
        <h3 style="margin:0;">🌬️ ERG 隔離與下風疏散參考（指南 #${erg.guide}）</h3>
        <button type="button" class="btn btn-primary btn-sm" id="btnOpenErgFromChem">套用擴散模擬</button>
      </div>
      <div class="kv-grid">
        <div class="kv-box"><div class="kv-label">小量｜隔離／晝／夜</div><div class="kv-value">${erg.smallIso}m / ${erg.smallDay}m / ${erg.smallNight}m</div></div>
        <div class="kv-box"><div class="kv-label">大量｜隔離／晝／夜</div><div class="kv-value">${erg.largeIso}m / ${erg.largeDay}m / ${erg.largeNight}m</div></div>
      </div>
      <p style="margin:8px 0 0; font-size:12.5px; line-height:1.5;">${escapeHtml(erg.shelterNote)}</p>
    </div>

    <div class="info-section">
      <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px;">
        <h3 style="margin:0;">🦺 救災安全與防護措施（SDS 參考）</h3>
        <span class="badge ${String(erg.ppeLevel).includes('A') ? 'badge-danger' : String(erg.ppeLevel).includes('B') ? 'badge-warn' : ''}">防護 ${escapeHtml(erg.ppeLevel || 'B 級')}</span>
      </div>
      <div class="ppe-box" style="margin-bottom:8px;">${escapeHtml(erg.ppeDetail || '')}</div>
      ${erg.erpg ? `
      <div class="erpg-grid" style="margin-bottom:8px;">
        <div class="erpg-cell erpg-1"><div class="erpg-label">ERPG-1 (輕微)</div><div class="erpg-value">${escapeHtml(erg.erpg.e1)} ${escapeHtml(erg.erpg.unit)}</div></div>
        <div class="erpg-cell erpg-2"><div class="erpg-label">ERPG-2 (保護)</div><div class="erpg-value">${escapeHtml(erg.erpg.e2)} ${escapeHtml(erg.erpg.unit)}</div></div>
        <div class="erpg-cell erpg-3"><div class="erpg-label">ERPG-3 (危命)</div><div class="erpg-value">${escapeHtml(erg.erpg.e3)} ${escapeHtml(erg.erpg.unit)}</div></div>
      </div>` : ''}
      <div class="safety-alert-box" style="margin-bottom:8px;"><strong>⚠️ 安全建議：</strong>${escapeHtml(erg.safetyAdvice || '')}</div>
      <ul class="sop-list" style="font-size:12.5px;">
        ${(erg.rescueMeasures || []).map((m) => `<li>${escapeHtml(m)}</li>`).join('')}
      </ul>
    </div>

    <div class="info-section">
      <h3>🔬 技術小組可分析儀器</h3>
      <div class="tag-row">
        ${instTags || '<span class="tag">此物質尚未登錄快速分析儀器</span>'}
      </div>
    </div>

    <div class="info-section">
      <h3>🧪 基本資料</h3>
      <div class="kv-grid">
        <div class="kv-box"><div class="kv-label">CAS No.</div><div class="kv-value" style="font-family:ui-monospace,monospace;">${escapeHtml(chem.casNo || '未提供')}</div></div>
        <div class="kv-box"><div class="kv-label">物質型態</div><div class="kv-value">${escapeHtml(chem.state || '未提供')}</div></div>
        <div class="kv-box"><div class="kv-label">毒性／法規分類</div><div class="kv-value">${escapeHtml(chem.toxClass || '-')}</div></div>
        <div class="kv-box"><div class="kv-label">管制濃度／管制量</div><div class="kv-value">${escapeHtml(chem.conc || '-')}</div></div>
        <div class="kv-box" style="grid-column:1 / -1;"><div class="kv-label">外觀描述</div><div class="kv-value">${escapeHtml(chem.appearance || '未提供')}</div></div>
      </div>
    </div>

    ${matchingFactories.length > 0 ? `
    <div class="info-section">
      <h3>🏭 轄區運作廠家（${matchingFactories.length} 家）</h3>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${matchingFactories.slice(0, 12).map((f) => {
          const cleanPhone = String(f.phone || '').split('#')[0].replace(/[^0-9+]/g, '');
          return `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 10px;background:var(--surface);border:1px solid var(--border);border-radius:8px;">
              <div style="font-size:12.5px;">
                <strong>${escapeHtml(f.name)}</strong>
                <div style="color:var(--text-muted);font-size:11.5px;">${escapeHtml(f.zone)} · ${escapeHtml(f.manager || '')} ${escapeHtml(f.phone || '')}</div>
              </div>
              <div style="display:flex;gap:6px;">
                ${cleanPhone ? `<a href="tel:${cleanPhone}" class="btn btn-sm">📞 撥號</a>` : ''}
                <a href="${buildGoogleMapsUrl(f)}" target="_blank" rel="noopener noreferrer" class="btn btn-maps btn-sm">📍 地圖</a>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>` : ''}
  `;

  document.getElementById('btnOpenErgFromChem').addEventListener('click', () => {
    const idx = ALL_SUBSTANCES.indexOf(chem);
    if (idx !== -1) {
      const factory = FACTORIES_DATA[ergFactoryIdx] || FACTORIES_DATA[0];
      populateErgChemSelectForFactory(factory);
      const cSel = document.getElementById('ergChemSelect');
      cSel.value = `idx:${idx}`;
      resolveSelectedErgChem(cSel.value);
    }
    document.getElementById('chemModal').classList.remove('is-open');
    renderErgSimulation();
    switchTab('erg');
    showToast(`已載入「${chem.name}」ERG 擴散模擬`);
  });

  document.getElementById('chemModal').classList.add('is-open');
}

function bindChemJumpButtons(root) {
  root.querySelectorAll('[data-jump-chem]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetName = btn.dataset.jumpChem.trim();
      const found = findSubstanceByName(targetName);
      if (found) {
        openChemModal(found);
      } else {
        openChemModal({
          source: 'env', category: '廠家運作清單', controlNo: '-', seq: '-',
          name: targetName, enName: '（來自廠家清單）',
          state: '請依 SDS 確認', appearance: '請依現場容器標示與 SDS 確認',
          casNo: '', conc: '-', bulkQty: '-', toxClass: '-', instruments: []
        });
      }
    });
  });
}

// ===== 事件綁定 =====
function bindEvents() {
  document.querySelectorAll('.nav-tab, .mobile-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.getElementById('btnToggleTheme').addEventListener('click', () => {
    const next = document.body.classList.contains('theme-light') ? 'dark' : 'light';
    localStorage.setItem(THEME_STORAGE_KEY, next);
    applyTheme(next);
  });

  document.getElementById('btnRefreshWeather').addEventListener('click', () => {
    refreshWeather({ preferGps: true });
    showToast('已重新取得最新位置氣象');
  });

  document.getElementById('instSearchInput').addEventListener('input', (e) => {
    instSearch = e.target.value;
    renderInstrumentChemicals();
  });
  document.getElementById('instStateFilter').addEventListener('change', (e) => {
    instStateFilter = e.target.value;
    renderInstrumentChemicals();
  });

  document.getElementById('factoryZoneSelect').addEventListener('change', (e) => {
    factoryZone = e.target.value;
    renderFactories();
    if (factoryZone !== 'all' && ZONE_COORDS[factoryZone]) {
      refreshWeather({ targetZone: factoryZone });
    }
  });
  document.getElementById('factorySearchInput').addEventListener('input', (e) => {
    factorySearch = e.target.value;
    renderFactories();
  });

  document.getElementById('subSearchInput').addEventListener('input', (e) => {
    subSearch = e.target.value;
    renderSubstancesTable();
  });
  document.getElementById('btnExportSubCsv').addEventListener('click', exportSubstancesCsv);

  // ERG 控制綁定
  document.getElementById('ergFactorySelect').addEventListener('change', (e) => {
    ergFactoryIdx = Number(e.target.value);
    const factory = FACTORIES_DATA[ergFactoryIdx];
    populateErgChemSelectForFactory(factory);
    if (factory && ZONE_COORDS[factory.zone]) {
      refreshWeather({ targetZone: factory.zone });
    }
    renderErgSimulation();
    if (factory) {
      showToast(`已載入「${factory.name}」的 ${factory.chemicals.length} 項毒化物`);
    }
  });
  document.getElementById('ergChemSelect').addEventListener('change', (e) => {
    resolveSelectedErgChem(e.target.value);
    renderErgSimulation();
  });
  document.getElementById('ergSizeSelect').addEventListener('change', (e) => {
    ergSize = e.target.value;
    renderErgSimulation();
  });
  document.getElementById('ergTimeSelect').addEventListener('change', (e) => {
    ergTime = e.target.value;
    renderErgSimulation();
  });
  document.getElementById('ergWindDirInput').addEventListener('input', (e) => {
    ergWindDirDeg = Number(e.target.value);
    document.getElementById('ergWindDirLabel').textContent = `${ergWindDirDeg}°（${degToCompassZh(ergWindDirDeg)}）`;
    renderErgSimulation();
  });
  document.getElementById('ergWindSpeedInput').addEventListener('input', (e) => {
    ergWindSpeed = Number(e.target.value);
    document.getElementById('ergWindSpeedLabel').textContent = `${ergWindSpeed.toFixed(1)} m/s`;
    renderErgSimulation();
  });
  document.getElementById('btnSyncLiveWind').addEventListener('click', () => {
    ergWindDirDeg = latestLiveWeather.windDirDeg;
    ergWindSpeed = latestLiveWeather.windSpeed;
    syncErgWindInputs();
    renderErgSimulation();
    showToast('已套用最新即時風速與風向');
  });
  document.getElementById('btnErgMapMode').addEventListener('click', (e) => {
    ergMapType = ergMapType === 'm' ? 'k' : 'm';
    e.target.textContent = ergMapType === 'k' ? '🗺️ 街道圖' : '🛰️ 衛星圖';
    renderErgSimulation();
  });

  // Modal 關閉
  const chemModal = document.getElementById('chemModal');
  document.getElementById('btnCloseChemModal').addEventListener('click', () => chemModal.classList.remove('is-open'));
  chemModal.addEventListener('click', (e) => { if (e.target === chemModal) chemModal.classList.remove('is-open'); });

  const factoryModal = document.getElementById('factoryModal');
  document.getElementById('btnCloseFactoryModal').addEventListener('click', () => factoryModal.classList.remove('is-open'));
  factoryModal.addEventListener('click', (e) => { if (e.target === factoryModal) factoryModal.classList.remove('is-open'); });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      chemModal.classList.remove('is-open');
      factoryModal.classList.remove('is-open');
    }
  });

  // 密碼鎖
  document.getElementById('btnLockApp').addEventListener('click', () => {
    localStorage.removeItem(UNLOCK_STORAGE_KEY);
    document.getElementById('unlockInput').value = '';
    document.getElementById('unlockError').textContent = '';
    document.getElementById('lockScreen').classList.add('is-locked');
  });
  const tryUnlock = () => {
    const val = document.getElementById('unlockInput').value.trim();
    if (val === TEAM_PASSCODE) {
      localStorage.setItem(UNLOCK_STORAGE_KEY, '1');
      document.getElementById('lockScreen').classList.remove('is-locked');
      document.getElementById('unlockError').textContent = '';
    } else {
      document.getElementById('unlockError').textContent = '密碼錯誤，請再試一次';
    }
  };
  document.getElementById('btnUnlock').addEventListener('click', tryUnlock);
  document.getElementById('unlockInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') tryUnlock();
  });

  bindSiteMapEvents();
}

// ===== 分頁 5：互動式現場佈置圖與指揮官簡報 =====
function populateSiteMapFactorySelect() {
  const sel = document.getElementById('smFactorySelect');
  sel.innerHTML = FACTORIES_DATA.map((f, i) =>
    `<option value="${i}">${escapeHtml(f.zone)}｜${escapeHtml(f.name)}</option>`
  ).join('');
}

function ensureSiteMapReady() {
  const factory = FACTORIES_DATA[smFactoryIdx] || FACTORIES_DATA[0];
  if (!siteMap) {
    siteMap = new SiteIncidentMap(document.getElementById('smMapContainer'), {
      onMapPlace: (kind, lat, lng) => openSmItemModal({ mode: 'new', kind, lat, lng }),
      onItemClick: (kind, item) => openSmItemModal({ mode: 'edit', kind, id: item.id, data: item }),
      onFlowDraftChange: (count) => {
        const el = document.getElementById('smFlowCount');
        if (el) el.textContent = count > 0 ? `已點選 ${count} 個路徑點（繼續點擊或按「完成流向」）` : '請在地圖上依序點擊廢水流動路徑（至少 2 點）';
      },
      onLayoutChange: () => renderSiteMapPanel()
    });
    siteMap.setFactory(factory);
  }
  updateSiteMapHeader(factory);
  renderSiteMapPanel();
  siteMap.invalidateSize();
}

function updateSiteMapHeader(factory) {
  if (!factory) return;
  document.getElementById('smMapTitle').textContent = `🛰️ ${factory.name}`;
  document.getElementById('btnSmOpenMaps').href = buildGoogleMapsUrl(factory);
}

function setSmTool(tool) {
  if (!siteMap) return;
  siteMap.setToolMode(tool);
  document.querySelectorAll('[data-sm-tool]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.smTool === tool);
  });
  document.getElementById('smFlowBar').classList.toggle('hidden', tool !== 'flow');
  const labels = {
    select: '檢視／點標記編輯',
    incident: '點擊地圖放置事故點',
    personnel: '點擊地圖放置人員佈置',
    detector: '點擊地圖放置偵測點位',
    flow: '連續點擊繪製廢水流向'
  };
  const baseText = siteMap.currentBase === 'satellite' ? '衛星影像' : '街道圖';
  document.getElementById('smModeBadge').textContent = `${baseText} · ${labels[tool] || ''}`;
}

function renderSiteMapPanel() {
  if (!siteMap) return;
  const layout = siteMap.getCurrentLayout();
  const doneCount = layout.checklist.filter((c) => c.done).length;
  document.getElementById('smProgressBadge').textContent = `${doneCount} / ${layout.checklist.length}`;

  const clEl = document.getElementById('smChecklist');
  clEl.innerHTML = layout.checklist.map((item) => `
    <label class="sm-check-item ${item.done ? 'is-done' : ''}">
      <input type="checkbox" ${item.done ? 'checked' : ''} data-sm-check="${item.id}" />
      <span>${escapeHtml(item.label)}</span>
    </label>
  `).join('');
  clEl.querySelectorAll('[data-sm-check]').forEach((cb) => {
    cb.addEventListener('change', () => {
      siteMap.toggleChecklist(cb.dataset.smCheck);
      renderSiteMapPanel();
    });
  });

  const totalPeople = layout.personnel.reduce((sum, p) => sum + (Number(p.count) || 1), 0);
  const sumEl = document.getElementById('smSummaryBody');
  sumEl.innerHTML = `
    <div class="sm-sum-group">
      <h4>🚨 事故點（${layout.incidents.length} 處）</h4>
      ${layout.incidents.length === 0 ? '<div style="color:var(--text-muted);font-size:12px;">尚未標記事故點</div>' :
        layout.incidents.map((i) => `<div class="sm-sum-row"><span><strong>${escapeHtml(i.title)}</strong><div style="font-size:11px;color:var(--text-muted);">${escapeHtml(i.note || '')}</div></span><span class="badge badge-danger">${escapeHtml(i.status)}</span></div>`).join('')}
    </div>
    <div class="sm-sum-group">
      <h4>👤 人員佈置（${layout.personnel.length} 組 / ${totalPeople} 人）</h4>
      ${layout.personnel.length === 0 ? '<div style="color:var(--text-muted);font-size:12px;">尚未標記人員</div>' :
        layout.personnel.map((p) => `<div class="sm-sum-row"><span><strong>${escapeHtml(p.name)}</strong> (${escapeHtml(p.role || '')})</span><span class="tag">${escapeHtml(p.count || 1)}人 · ${escapeHtml(p.ppe)}</span></div>`).join('')}
    </div>
    <div class="sm-sum-group">
      <h4>📡 儀器偵測點位（${layout.detectors.length} 點）</h4>
      ${layout.detectors.length === 0 ? '<div style="color:var(--text-muted);font-size:12px;">尚未標記偵測點</div>' :
        layout.detectors.map((d) => {
          const cls = d.status === 'danger' ? 'badge-danger' : d.status === 'warning' ? 'badge-warn' : 'badge-green';
          return `<div class="sm-sum-row"><span><strong>${escapeHtml(d.label)}</strong><div style="font-size:11px;color:var(--text-muted);">${escapeHtml(d.instrument)} · ${escapeHtml(d.updatedAt || '')}</div></span><span class="badge ${cls}">${escapeHtml(d.value)} ${escapeHtml(d.unit)}</span></div>`;
        }).join('')}
    </div>
    <div class="sm-sum-group">
      <h4>💧 廢水／洩漏流向（${layout.flows.length} 條）</h4>
      ${layout.flows.length === 0 ? '<div style="color:var(--text-muted);font-size:12px;">尚未繪製流向</div>' :
        layout.flows.map((f) => `<div class="sm-sum-row"><span>${escapeHtml(f.label)}</span><span class="tag">${escapeHtml(FLOW_TYPES[f.type]?.label || '')}</span></div>`).join('')}
    </div>
  `;
}

function openSmItemModal(ctx) {
  smEditingContext = ctx;
  const modal = document.getElementById('smItemModal');
  const titleEl = document.getElementById('smItemModalTitle');
  const bodyEl = document.getElementById('smItemModalBody');
  const delBtn = document.getElementById('btnSmDeleteItem');
  const d = ctx.data || {};
  delBtn.classList.toggle('hidden', ctx.mode !== 'edit');

  if (ctx.kind === 'incident') {
    titleEl.textContent = ctx.mode === 'edit' ? '編輯事故點狀況' : '🚨 新增事故點';
    bodyEl.innerHTML = `
      <div class="form-stack">
        <label class="field-label">事故名稱／物質<input id="smFieldTitle" class="search-input" value="${escapeHtml(d.title || '化學品洩漏點')}" /></label>
        <label class="field-label">目前狀態
          <select id="smFieldStatus" class="filter-select">
            ${['搶救中', '圍堵中', '已控制', '警戒觀察'].map((s) => `<option value="${s}" ${d.status === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </label>
        <label class="field-label">現場狀況說明<input id="smFieldNote" class="search-input" value="${escapeHtml(d.note || '')}" placeholder="如：儲槽法蘭滴漏，已噴水霧抑霧" /></label>
      </div>
    `;
  } else if (ctx.kind === 'personnel') {
    titleEl.textContent = ctx.mode === 'edit' ? '編輯人員佈置' : '👤 新增人員佈置';
    bodyEl.innerHTML = `
      <div class="form-stack">
        <label class="field-label">組別／人員名稱<input id="smFieldName" class="search-input" value="${escapeHtml(d.name || '偵測組 A')}" /></label>
        <div class="kv-grid">
          <label class="field-label">任務角色<input id="smFieldRole" class="search-input" value="${escapeHtml(d.role || '儀器偵測')}" /></label>
          <label class="field-label">人數<input id="smFieldCount" type="number" min="1" class="search-input" value="${escapeHtml(d.count || 2)}" /></label>
        </div>
        <label class="field-label">防護等級 (PPE)
          <select id="smFieldPpe" class="filter-select">
            ${['A級', 'B級', 'C級', 'D級/常服'].map((s) => `<option value="${s}" ${d.ppe === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </label>
      </div>
    `;
  } else if (ctx.kind === 'detector') {
    titleEl.textContent = ctx.mode === 'edit' ? '更新偵測讀值' : '📡 新增儀器偵測點位';
    bodyEl.innerHTML = `
      <div class="form-stack">
        <label class="field-label">點位名稱<input id="smFieldLabel" class="search-input" value="${escapeHtml(d.label || '下風處偵測點')}" /></label>
        <div class="kv-grid">
          <label class="field-label">使用儀器<input id="smFieldInstrument" class="search-input" value="${escapeHtml(d.instrument || 'PID / 氣相FTIR')}" /></label>
          <label class="field-label">狀態判定
            <select id="smFieldDetStatus" class="filter-select">
              <option value="normal" ${d.status === 'normal' ? 'selected' : ''}>🟢 正常</option>
              <option value="warning" ${d.status === 'warning' ? 'selected' : ''}>🟠 注意</option>
              <option value="danger" ${d.status === 'danger' ? 'selected' : ''}>🔴 超標／危險</option>
            </select>
          </label>
        </div>
        <div class="kv-grid">
          <label class="field-label">即時讀值<input id="smFieldValue" class="search-input" value="${escapeHtml(d.value ?? '0.0')}" /></label>
          <label class="field-label">單位<input id="smFieldUnit" class="search-input" value="${escapeHtml(d.unit || 'ppm')}" /></label>
        </div>
      </div>
    `;
  } else if (ctx.kind === 'flow') {
    titleEl.textContent = '編輯／刪除廢水流向';
    bodyEl.innerHTML = `
      <div class="form-stack">
        <label class="field-label">流向說明<input id="smFieldFlowLabel" class="search-input" value="${escapeHtml(d.label || '廢水流向')}" /></label>
        <label class="field-label">流向類別
          <select id="smFieldFlowType" class="filter-select">
            ${Object.entries(FLOW_TYPES).map(([k, v]) => `<option value="${k}" ${d.type === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
        </label>
      </div>
    `;
  }
  modal.classList.add('is-open');
}

function bindSiteMapEvents() {
  document.getElementById('smFactorySelect').addEventListener('change', (e) => {
    smFactoryIdx = Number(e.target.value);
    const factory = FACTORIES_DATA[smFactoryIdx];
    if (siteMap && factory) {
      siteMap.setFactory(factory);
      updateSiteMapHeader(factory);
      renderSiteMapPanel();
    }
  });

  document.getElementById('btnSmBaseToggle').addEventListener('click', (e) => {
    if (!siteMap) return;
    const next = siteMap.currentBase === 'satellite' ? 'street' : 'satellite';
    siteMap.setBaseLayer(next);
    e.target.textContent = next === 'satellite' ? '🗺️ 街道圖' : '🛰️ 衛星圖';
    setSmTool(siteMap.toolMode);
  });

  document.getElementById('btnSmBriefing').addEventListener('click', (e) => {
    const panel = document.getElementById('panel-sitemaps');
    const isBrief = panel.classList.toggle('briefing-mode');
    e.target.textContent = isBrief ? '✏️ 返回編輯模式' : '📺 指揮官簡報模式';
    if (siteMap) {
      setSmTool('select');
      siteMap.invalidateSize();
    }
  });

  document.getElementById('btnSmCopyReport').addEventListener('click', async () => {
    if (!siteMap) return;
    const text = siteMap.buildBriefingText();
    try {
      await navigator.clipboard.writeText(text);
      showToast('已複製指揮官簡報文字，可直接貼至 LINE');
    } catch {
      prompt('請複製以下簡報摘要：', text);
    }
  });

  document.querySelectorAll('[data-sm-tool]').forEach((btn) => {
    btn.addEventListener('click', () => setSmTool(btn.dataset.smTool));
  });

  document.getElementById('smFlowTypeSelect').addEventListener('change', (e) => {
    if (siteMap) siteMap.setFlowDraftType(e.target.value);
  });

  document.getElementById('btnSmFinishFlow').addEventListener('click', () => {
    if (!siteMap) return;
    if (siteMap.flowDraftPoints.length < 2) {
      showToast('請至少在地圖上點選 2 個點');
      return;
    }
    const type = document.getElementById('smFlowTypeSelect').value;
    const label = prompt('請輸入廢水／洩漏流向說明（例如：往南側雨水溝截流）：', FLOW_TYPES[type]?.label || '廢水流向');
    if (label === null) return;
    siteMap.finishFlowDraft(label.trim() || FLOW_TYPES[type]?.label, type);
    setSmTool('select');
    renderSiteMapPanel();
    showToast('已儲存廢水流向箭頭');
  });

  document.getElementById('btnSmCancelFlow').addEventListener('click', () => setSmTool('select'));

  document.getElementById('btnSmClearLayout').addEventListener('click', () => {
    if (!siteMap) return;
    if (!confirm('確定要清除此廠家目前的現場標記與廢水流向嗎？')) return;
    siteMap.clearCurrentLayout();
    renderSiteMapPanel();
    showToast('已清除此廠家佈置標記');
  });

  const modal = document.getElementById('smItemModal');
  const closeModal = () => { modal.classList.remove('is-open'); smEditingContext = null; };
  document.getElementById('btnCloseSmModal').addEventListener('click', closeModal);
  document.getElementById('btnSmCancelItem').addEventListener('click', closeModal);

  document.getElementById('btnSmDeleteItem').addEventListener('click', () => {
    if (!siteMap || !smEditingContext || smEditingContext.mode !== 'edit') return;
    siteMap.deleteItem(smEditingContext.kind, smEditingContext.id);
    closeModal();
    showToast('已刪除標記');
  });

  document.getElementById('btnSmSaveItem').addEventListener('click', () => {
    if (!siteMap || !smEditingContext) return;
    const ctx = smEditingContext;
    const now = new Date();
    const hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    if (ctx.kind === 'incident') {
      siteMap.upsertItem('incident', {
        id: ctx.mode === 'edit' ? ctx.id : `inc-${Date.now()}`,
        lat: ctx.mode === 'edit' ? ctx.data.lat : ctx.lat,
        lng: ctx.mode === 'edit' ? ctx.data.lng : ctx.lng,
        title: document.getElementById('smFieldTitle').value.trim() || '事故點',
        status: document.getElementById('smFieldStatus').value,
        note: document.getElementById('smFieldNote').value.trim()
      });
    } else if (ctx.kind === 'personnel') {
      siteMap.upsertItem('personnel', {
        id: ctx.mode === 'edit' ? ctx.id : `ps-${Date.now()}`,
        lat: ctx.mode === 'edit' ? ctx.data.lat : ctx.lat,
        lng: ctx.mode === 'edit' ? ctx.data.lng : ctx.lng,
        name: document.getElementById('smFieldName').value.trim() || '應變組',
        role: document.getElementById('smFieldRole').value.trim() || '支援',
        count: Number(document.getElementById('smFieldCount').value) || 1,
        ppe: document.getElementById('smFieldPpe').value
      });
    } else if (ctx.kind === 'detector') {
      siteMap.upsertItem('detector', {
        id: ctx.mode === 'edit' ? ctx.id : `dt-${Date.now()}`,
        lat: ctx.mode === 'edit' ? ctx.data.lat : ctx.lat,
        lng: ctx.mode === 'edit' ? ctx.data.lng : ctx.lng,
        label: document.getElementById('smFieldLabel').value.trim() || '偵測點',
        instrument: document.getElementById('smFieldInstrument').value.trim() || '偵測器',
        status: document.getElementById('smFieldDetStatus').value,
        value: document.getElementById('smFieldValue').value.trim() || '0',
        unit: document.getElementById('smFieldUnit').value.trim() || 'ppm',
        updatedAt: hm
      });
    } else if (ctx.kind === 'flow' && ctx.mode === 'edit') {
      const lay = siteMap.getCurrentLayout();
      const target = lay.flows.find((f) => f.id === ctx.id);
      if (target) {
        target.label = document.getElementById('smFieldFlowLabel').value.trim() || '廢水流向';
        target.type = document.getElementById('smFieldFlowType').value;
        siteMap.saveCurrentLayout();
        siteMap.render();
      }
    }

    closeModal();
    setSmTool('select');
    showToast('已儲存現場佈置');
  });
}

init();
