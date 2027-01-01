import { INSTRUMENTS, TOXICS_DATA, FACTORIES_DATA, DRIVE_FOLDER_URL } from './real-data.js';
import {
  ZONE_COORDS,
  CWA_OBS_MAP_URL,
  fetchWeatherByCoords,
  getBrowserPosition,
  findNearestZone,
  buildGoogleEarthUrl,
  buildGoogleMapsUrl,
  buildZoneEarthUrl
} from './weather.js';

const FLOORPLAN_STORAGE_KEY = 'hazmat_zone_floorplans_v2';
const THEME_STORAGE_KEY = 'hazmat_theme_v2';
const UNLOCK_STORAGE_KEY = 'hazmat_team_unlocked_v3';
const TEAM_PASSCODE = '2027';

let activeTab = 'instruments';
let selectedInstrumentId = 0;
let instSearch = '';
let instStateFilter = 'all';

let factoryZone = 'all';
let factorySearch = '';

let subSearch = '';
let subClassFilter = 'all';

const zones = [...new Set(FACTORIES_DATA.map((f) => f.zone))];
let planZone = zones[0] || '';

function loadFloorplans() {
  try {
    return JSON.parse(localStorage.getItem(FLOORPLAN_STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveFloorplans(map) {
  try {
    localStorage.setItem(FLOORPLAN_STORAGE_KEY, JSON.stringify(map));
    return true;
  } catch {
    showToast('圖片過大，無法儲存於本機快取（建議壓縮後上傳）');
    return false;
  }
}

let customFloorplans = loadFloorplans();

function init() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || 'dark';
  applyTheme(savedTheme);

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  document.getElementById('statusSubtitle').textContent =
    `${INSTRUMENTS.length} 大儀器 · ${TOXICS_DATA.length} 筆毒化物 · ${FACTORIES_DATA.length} 家廠家`;
  document.getElementById('btnCwaMap').href = CWA_OBS_MAP_URL;

  // 通行密碼鎖：每台裝置解鎖一次即記住
  if (localStorage.getItem(UNLOCK_STORAGE_KEY) !== '1') {
    document.getElementById('lockScreen').classList.add('is-locked');
  }

  populateZoneSelects();
  renderInstrumentPills();
  renderInstrumentChemicals();
  renderFactories();
  renderSubstancesTable();
  renderFloorplanView();
  bindEvents();

  // 自動抓取最近位置／工業區即時氣象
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

function getMatchingFactories(chem) {
  const nameClean = chem.name.replace(/\s+/g, '');
  return FACTORIES_DATA.filter((f) =>
    f.chemicals.some((c) => {
      const fc = c.replace(/\s+/g, '');
      return fc === nameClean || (fc.length >= 2 && (nameClean.includes(fc) || fc.includes(nameClean)));
    })
  );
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
        ? `目前定位 · 最近工業區：${nearest.name}（約 ${nearest.distanceKm.toFixed(1)} km）`
        : '目前裝置定位';
    } catch {
      const fallbackZone = ZONE_COORDS[planZone] ? planZone : '新竹科學園區';
      lat = ZONE_COORDS[fallbackZone].lat;
      lon = ZONE_COORDS[fallbackZone].lon;
      label = `${fallbackZone}（未開啟定位，預設參考座標）`;
    }
  } else {
    const fallbackZone = ZONE_COORDS[planZone] ? planZone : '新竹科學園區';
    lat = ZONE_COORDS[fallbackZone].lat;
    lon = ZONE_COORDS[fallbackZone].lon;
    label = `${fallbackZone}（${ZONE_COORDS[fallbackZone].stationHint}）`;
  }

  try {
    const wx = await fetchWeatherByCoords(lat, lon);
    document.getElementById('wxIcon').textContent = wx.weatherIcon;
    statusEl.textContent = wx.weatherText;
    document.getElementById('wxTemp').textContent = `${wx.temp ?? '--'}°C`;
    document.getElementById('wxHumidity').textContent = `濕度 ${wx.humidity ?? '--'}%`;

    const gustText = wx.windGusts !== undefined ? `（陣風 ${wx.windGusts} m/s）` : '';
    document.getElementById('wxWindText').textContent =
      `${wx.windDirText} ${wx.windDirDeg ?? '--'}° · 風速 ${wx.windSpeed ?? '--'} m/s${gustText}`;

    // 氣象風向為「風吹來的方向」，箭頭旋轉 +180° 表示下風擴散方向
    const blowToDeg = (Number(wx.windDirDeg || 0) + 180) % 360;
    document.getElementById('wxArrow').style.transform = `rotate(${blowToDeg}deg)`;
    document.getElementById('wxCompass').title = `風自 ${wx.windDirDeg}° 吹來（下風擴散約 ${blowToDeg}°）`;
    locEl.textContent = `${label} · ${wx.observedAt.slice(11, 16) || '即時'}`;
  } catch {
    statusEl.textContent = '目前離線（可點氣象署測站查看）';
    locEl.textContent = label;
  }
}

function buildEmergencySop(chem) {
  const isGas = String(chem.state || '').includes('氣');
  const isLiquid = String(chem.state || '').includes('液');
  const tox = String(chem.toxClass || '');
  const isHighTox = tox.includes('1') || tox.includes('2') || tox.includes('3');

  const steps = [];
  if (isGas) {
    steps.push('立即於上風處建立警戒區（建議初步隔離 100 公尺以上，並依上方即時風向動態擴大下風處疏散範圍）。');
    steps.push('人員進入熱區前應穿戴 A 級或依濃度評估之氣密防護衣搭配正壓式自給空氣呼吸器（SCBA）。');
    steps.push('優先確認是否可安全關閉氣源或緊急遮斷閥；氣體洩漏時避免產生火花或引火源。');
    steps.push('以水霧稀釋抑霧（如為禁水性或遇水產生劇毒氣體物質，請先依 SDS 確認後再執行）。');
  } else if (isLiquid) {
    steps.push('立即於上風處警戒隔離（建議初步 50 公尺以上），禁止非應變人員進入並防範流體擴散。');
    steps.push(isHighTox
      ? '本物質具第 1–3 類毒性風險，建議穿戴 A/B 級化學防護衣＋正壓呼吸器（SCBA）及耐化手套。'
      : '穿戴適當化學防護衣、全面罩護目鏡、耐化手套及呼吸防護具進行偵測與圍堵。');
    steps.push('使用吸液棉、防漏沙袋或阻液堤圍堵，嚴防洩漏液流入雨水溝、排水系統或河川。');
    steps.push('以無火花工具與密閉容器回收吸附材，並依廢棄物規定標示暫存。');
  } else {
    steps.push('立即隔離現場並避免揚塵，關閉附近通風空調以免粉塵擴散。');
    steps.push('穿戴防塵呼吸防護具（高毒性物質改用 SCBA）、護目鏡及耐化手套／防護服。');
    steps.push('以濕潤方式或專用吸塵設備小心收集固體散落物，置入密封容器標示處理。');
  }

  const instNames = (chem.instruments || []).map(getInstrumentName);
  if (instNames.length > 0) {
    steps.push(`現場儀器篩測建議：優先使用 ${instNames.join('、')} 進行定性／定量確認，並持續追蹤濃度變化。`);
  } else {
    steps.push('目前清單未登錄可直接快速分析之儀器，建議先行採樣送驗並依廠家 SDS 與現場標示進行初判。');
  }
  steps.push('確認事故狀況後，依規定完成毒化災緊急通報並持續更新下風處敏感區域監測數據。');
  return steps;
}

function switchTab(tab) {
  activeTab = tab;
  document.querySelectorAll('.nav-tab, .mobile-tab').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tab === tab);
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('is-active', panel.id === `panel-${tab}`);
  });
}

function populateZoneSelects() {
  const fSel = document.getElementById('factoryZoneSelect');
  fSel.innerHTML = `<option value="all">全部工業區（${FACTORIES_DATA.length} 家）</option>` +
    zones.map((z) => {
      const cnt = FACTORIES_DATA.filter((f) => f.zone === z).length;
      return `<option value="${escapeHtml(z)}">${escapeHtml(z)}（${cnt}）</option>`;
    }).join('');

  const pSel = document.getElementById('planZoneSelect');
  pSel.innerHTML = zones.map((z) => {
    const cnt = FACTORIES_DATA.filter((f) => f.zone === z).length;
    return `<option value="${escapeHtml(z)}" ${z === planZone ? 'selected' : ''}>${escapeHtml(z)}（${cnt} 家）</option>`;
  }).join('');
}

// ===== 分頁 1：儀器與化學品 =====
function renderInstrumentPills() {
  const container = document.getElementById('instrumentPills');
  const allBtn = `
    <button type="button" class="inst-pill ${selectedInstrumentId === 0 ? 'is-active' : ''}" data-inst-id="0">
      <span>全部儀器</span>
      <span class="inst-count">${TOXICS_DATA.length}</span>
    </button>
  `;
  const instBtns = INSTRUMENTS.map((inst) => {
    const count = TOXICS_DATA.filter((c) => (c.instruments || []).includes(inst.id)).length;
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
  const list = TOXICS_DATA.filter((c) => {
    if (selectedInstrumentId !== 0 && !(c.instruments || []).includes(selectedInstrumentId)) return false;
    if (instStateFilter !== 'all' && !String(c.state || '').includes(instStateFilter)) return false;
    if (!q) return true;
    return `${c.controlNo} ${c.name} ${c.enName} ${c.casNo}`.toLowerCase().includes(q);
  });

  const activeInst = INSTRUMENTS.find((i) => i.id === selectedInstrumentId);
  document.getElementById('instResultMeta').innerHTML = `
    <span>${activeInst ? `目前儀器：<strong>${escapeHtml(activeInst.name)}</strong> — ${escapeHtml(activeInst.desc)}` : '顯示全部列管毒化物'}</span>
    <span>共 <strong>${list.length}</strong> 筆（點卡片查看應變處置與 SDS）</span>
  `;

  const grid = document.getElementById('instChemGrid');
  if (list.length === 0) {
    grid.innerHTML = `<div class="empty-state">找不到符合條件的可分析化學品。</div>`;
    return;
  }

  const maxShow = 120;
  const shown = list.slice(0, maxShow);
  grid.innerHTML = shown.map((c) => {
    const idx = TOXICS_DATA.indexOf(c);
    const instTags = (c.instruments || []).map((id) => `<span class="tag">${escapeHtml(getInstrumentName(id))}</span>`).join('');
    const toxBadgeClass = String(c.toxClass || '').includes('1') || String(c.toxClass || '').includes('3')
      ? 'badge-danger'
      : String(c.toxClass || '').includes('2') ? 'badge-warn' : 'badge-green';
    return `
      <button type="button" class="item-card is-clickable" data-chem-idx="${idx}">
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

  grid.querySelectorAll('[data-chem-idx]').forEach((card) => {
    card.addEventListener('click', () => openChemModal(TOXICS_DATA[Number(card.dataset.chemIdx)]));
  });
}

// ===== 分頁 2：廠家基本資料 =====
function renderFactories() {
  const q = factorySearch.trim().toLowerCase();
  const list = FACTORIES_DATA.filter((f) => {
    if (factoryZone !== 'all' && f.zone !== factoryZone) return false;
    if (!q) return true;
    return `${f.zone} ${f.name} ${f.address} ${f.manager} ${f.phone} ${f.chemicals.join(' ')}`.toLowerCase().includes(q);
  });

  document.getElementById('factoryResultMeta').innerHTML = `
    <span>${factoryZone === 'all' ? '全部轄區工業區' : escapeHtml(factoryZone)}</span>
    <span>共 <strong>${list.length}</strong> 家運作廠家</span>
  `;

  const grid = document.getElementById('factoryGrid');
  if (list.length === 0) {
    grid.innerHTML = `<div class="empty-state">找不到符合條件的廠家。</div>`;
    return;
  }

  grid.innerHTML = list.map((f) => {
    const cleanPhone = String(f.phone || '').split('#')[0].replace(/[^0-9+]/g, '');
    const earthUrl = buildGoogleEarthUrl(f);
    const mapsUrl = buildGoogleMapsUrl(f);
    const chemTags = f.chemicals.map((ch) =>
      `<button type="button" class="tag tag-chem-btn" data-jump-chem="${escapeHtml(ch)}" title="點選查看處置與 SDS">${escapeHtml(ch)}</button>`
    ).join('');
    return `
      <div class="item-card">
        <div class="card-head">
          <div>
            <div class="card-title">${escapeHtml(f.name)}</div>
            <div class="card-sub">📍 ${escapeHtml(f.address || '未填寫地址')}</div>
          </div>
          <span class="badge">${escapeHtml(f.zone)}</span>
        </div>
        <div class="factory-info-row">
          <div>👤 毒管負責人：<strong>${escapeHtml(f.manager || '未填寫')}</strong></div>
          <div>☎️ 電話：<strong>${escapeHtml(f.phone || '未填寫')}</strong> ${f.fax ? `｜傳真：${escapeHtml(f.fax)}` : ''}</div>
        </div>
        <div class="tag-row">
          ${chemTags || '<span class="tag">無登錄毒化物</span>'}
        </div>
        <div class="factory-actions">
          ${cleanPhone ? `<a href="tel:${cleanPhone}" class="btn btn-primary btn-sm">📞 撥號</a>` : ''}
          <a href="${earthUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-earth btn-sm">🌍 Google Earth</a>
          <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">📍 地圖</a>
          <button type="button" class="btn btn-sm" data-open-zone-plan="${escapeHtml(f.zone)}">🗺️ 平面資料</button>
        </div>
      </div>
    `;
  }).join('');

  bindChemJumpButtons(grid);
  grid.querySelectorAll('[data-open-zone-plan]').forEach((btn) => {
    btn.addEventListener('click', () => {
      planZone = btn.dataset.openZonePlan;
      document.getElementById('planZoneSelect').value = planZone;
      renderFloorplanView();
      refreshWeather({ targetZone: planZone });
      switchTab('floorplans');
    });
  });
}

// ===== 分頁 3：物質清單總表 =====
function getFilteredSubstances() {
  const q = subSearch.trim().toLowerCase();
  return TOXICS_DATA.filter((c) => {
    if (subClassFilter !== 'all' && !String(c.toxClass || '').includes(subClassFilter)) return false;
    if (!q) return true;
    return `${c.controlNo} ${c.name} ${c.enName} ${c.casNo} ${c.toxClass}`.toLowerCase().includes(q);
  });
}

function renderSubstancesTable() {
  const list = getFilteredSubstances();
  document.getElementById('subResultMeta').innerHTML = `
    <span>完整列管毒化物物質清單</span>
    <span>符合 <strong>${list.length}</strong> 筆（顯示前 200 筆）</span>
  `;

  const tbody = document.getElementById('subTableBody');
  const shown = list.slice(0, 200);
  tbody.innerHTML = shown.map((c) => {
    const idx = TOXICS_DATA.indexOf(c);
    const instList = (c.instruments || []).map(getInstrumentName).join('、') || '-';
    return `
      <tr>
        <td><span class="tag tag-mono">${escapeHtml(c.controlNo)}-${escapeHtml(c.seq)}</span></td>
        <td><strong>${escapeHtml(c.name)}</strong><div style="font-size:11px;color:var(--text-muted);">${escapeHtml(c.enName)}</div></td>
        <td style="font-family:ui-monospace,monospace;font-size:12px;">${escapeHtml(c.casNo || '-')}</td>
        <td>${escapeHtml(c.state || '-')}</td>
        <td>第 ${escapeHtml(c.toxClass || '-')} 類</td>
        <td style="font-size:12px;max-width:220px;">${escapeHtml(instList)}</td>
        <td><button type="button" class="btn btn-sm btn-primary" data-sub-idx="${idx}">處置／SDS</button></td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('[data-sub-idx]').forEach((btn) => {
    btn.addEventListener('click', () => openChemModal(TOXICS_DATA[Number(btn.dataset.subIdx)]));
  });
}

function exportSubstancesCsv() {
  const list = getFilteredSubstances();
  const header = ['列管編號', '序號', '中文名稱', '英文名稱', 'CAS No.', '型態', '毒性分類', '管制濃度', '大量運作基準', '可分析儀器'];
  const rows = list.map((c) => [
    c.controlNo, c.seq, c.name, c.enName, c.casNo, c.state, c.toxClass, c.conc, c.bulkQty,
    (c.instruments || []).map(getInstrumentName).join('、')
  ]);
  const csv = '\uFEFF' + [header, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replaceAll('"', '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `技術小組毒化物物質清單_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`已匯出 ${list.length} 筆物質清單 CSV`);
}

// ===== 分頁 4：平面資料與清單 =====
function renderFloorplanView() {
  const zoneFactories = FACTORIES_DATA.filter((f) => f.zone === planZone);
  document.getElementById('planTitle').textContent = `${planZone} — 平面圖資`;
  document.getElementById('planFactoryCount').textContent = `${zoneFactories.length} 家`;
  document.getElementById('btnZoneEarth').href = buildZoneEarthUrl(planZone);

  const imgData = customFloorplans[planZone];
  const removeBtn = document.getElementById('btnRemovePlan');
  const canvas = document.getElementById('planCanvas');

  if (imgData) {
    canvas.innerHTML = `<img src="${imgData}" alt="${escapeHtml(planZone)} 平面圖" />`;
    removeBtn.classList.remove('hidden');
  } else {
    removeBtn.classList.add('hidden');
    canvas.innerHTML = `
      <div class="plan-empty">
        <div style="font-size:38px; margin-bottom:8px;">🌍</div>
        <p style="margin:0 0 12px;">
          「<strong>${escapeHtml(planZone)}</strong>」尚未上傳本機平面圖。<br/>
          可直接用 <strong>Google Earth</strong> 觀看該區衛星 3D 周遭環境，<br/>
          或點上方「<strong>＋ 上傳平面圖</strong>」快取現場圖片離線使用。
        </p>
        <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
          <a href="${buildZoneEarthUrl(planZone)}" target="_blank" rel="noopener noreferrer" class="btn btn-earth btn-sm">🌍 開啟 Google Earth 視角</a>
          <a href="${DRIVE_FOLDER_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">📂 雲端原始圖資</a>
        </div>
      </div>
    `;
  }

  const listEl = document.getElementById('planFactoryList');
  listEl.innerHTML = zoneFactories.map((f) => `
    <div class="plan-factory-item">
      <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:8px;">
        <div style="font-weight:800; font-size:13.5px;">${escapeHtml(f.name)}</div>
        <a href="${buildGoogleEarthUrl(f)}" target="_blank" rel="noopener noreferrer" class="btn btn-earth btn-sm">🌍 Earth</a>
      </div>
      <div style="font-size:12px; color:var(--text-muted); margin:4px 0 6px;">
        📍 ${escapeHtml(f.address)}<br/>
        👤 ${escapeHtml(f.manager || '-')} ｜ ☎️ ${escapeHtml(f.phone || '-')}
      </div>
      <div class="tag-row">
        ${f.chemicals.map((ch) => `<button type="button" class="tag tag-chem-btn" data-jump-chem="${escapeHtml(ch)}">${escapeHtml(ch)}</button>`).join('')}
      </div>
    </div>
  `).join('');

  bindChemJumpButtons(listEl);
}

// ===== 化學品應變處置與 SDS 詳情視窗 =====
function openChemModal(chem) {
  if (!chem) return;
  const casClean = normalizeCasForLink(chem.casNo);
  const matchingFactories = getMatchingFactories(chem);
  const sopSteps = buildEmergencySop(chem);

  const ghsUrl = `https://ghs.osha.gov.tw/`;
  const pubchemUrl = casClean
    ? `https://pubchem.ncbi.nlm.nih.gov/#query=${encodeURIComponent(casClean)}`
    : `https://pubchem.ncbi.nlm.nih.gov/#query=${encodeURIComponent(chem.enName || chem.name)}`;
  const moenvUrl = `https://www.cha.gov.tw/sp-toxi-1.html`;

  document.getElementById('chemModalKicker').innerHTML = `
    <span class="badge badge-danger">第 ${escapeHtml(chem.toxClass || '-')} 類毒性化學物質</span>
    <span class="tag tag-mono">列管 #${escapeHtml(chem.controlNo)}-${escapeHtml(chem.seq)}</span>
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
      <h3>🔬 技術小組可分析儀器</h3>
      <div class="tag-row">
        ${instTags || '<span class="tag">此物質尚未登錄快速分析儀器</span>'}
      </div>
    </div>

    <div class="info-section">
      <h3>🚨 事故發生建議應變處置重點</h3>
      <ol class="sop-list">
        ${sopSteps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
      </ol>
    </div>

    <div class="info-section">
      <h3>🧪 基本資料</h3>
      <div class="kv-grid">
        <div class="kv-box"><div class="kv-label">CAS No.</div><div class="kv-value" style="font-family:ui-monospace,monospace;">${escapeHtml(chem.casNo || '未提供')}</div></div>
        <div class="kv-box"><div class="kv-label">物質型態</div><div class="kv-value">${escapeHtml(chem.state || '未提供')}</div></div>
        <div class="kv-box"><div class="kv-label">管制濃度 (%)</div><div class="kv-value">${escapeHtml(chem.conc || '-')}</div></div>
        <div class="kv-box"><div class="kv-label">大量運作基準 (kg)</div><div class="kv-value">${escapeHtml(chem.bulkQty || '-')}</div></div>
        <div class="kv-box" style="grid-column:1 / -1;"><div class="kv-label">外觀描述</div><div class="kv-value">${escapeHtml(chem.appearance || '未提供')}</div></div>
      </div>
    </div>

    <div class="info-section">
      <h3>🏭 轄區運作廠家（${matchingFactories.length} 家）</h3>
      ${matchingFactories.length === 0
        ? '<p style="margin:0;font-size:13px;color:var(--text-muted);">轄區清單中暫無完全相符的運作廠家。</p>'
        : `<div style="display:flex;flex-direction:column;gap:8px;">
            ${matchingFactories.slice(0, 15).map((f) => {
              const cleanPhone = String(f.phone || '').split('#')[0].replace(/[^0-9+]/g, '');
              return `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 10px;background:var(--surface);border:1px solid var(--border);border-radius:8px;">
                  <div style="font-size:12.5px;">
                    <strong>${escapeHtml(f.name)}</strong>
                    <div style="color:var(--text-muted);font-size:11.5px;">${escapeHtml(f.zone)} · ${escapeHtml(f.manager || '')} ${escapeHtml(f.phone || '')}</div>
                  </div>
                  <div style="display:flex;gap:6px;">
                    ${cleanPhone ? `<a href="tel:${cleanPhone}" class="btn btn-sm">📞 撥號</a>` : ''}
                    <a href="${buildGoogleEarthUrl(f)}" target="_blank" rel="noopener noreferrer" class="btn btn-earth btn-sm">🌍 Earth</a>
                  </div>
                </div>
              `;
            }).join('')}
            ${matchingFactories.length > 15 ? `<div style="font-size:12px;color:var(--text-muted);">尚有 ${matchingFactories.length - 15} 家，請至「廠家基本資料」搜尋。</div>` : ''}
          </div>`
      }
    </div>
  `;

  document.getElementById('chemModal').classList.add('is-open');
}

function bindChemJumpButtons(root) {
  root.querySelectorAll('[data-jump-chem]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetName = btn.dataset.jumpChem.trim();
      const found = TOXICS_DATA.find((c) => c.name === targetName)
        || TOXICS_DATA.find((c) => c.name.includes(targetName) || targetName.includes(c.name));
      if (found) {
        openChemModal(found);
      } else {
        openChemModal({
          controlNo: '-', seq: '-', name: targetName,
          enName: '（來自廠家運作清單）',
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
  document.getElementById('subClassFilter').addEventListener('change', (e) => {
    subClassFilter = e.target.value;
    renderSubstancesTable();
  });
  document.getElementById('btnExportSubCsv').addEventListener('click', exportSubstancesCsv);

  document.getElementById('planZoneSelect').addEventListener('change', (e) => {
    planZone = e.target.value;
    renderFloorplanView();
    refreshWeather({ targetZone: planZone });
  });
  document.getElementById('uploadPlanInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      customFloorplans[planZone] = reader.result;
      if (saveFloorplans(customFloorplans)) {
        renderFloorplanView();
        showToast(`已儲存「${planZone}」平面圖`);
      }
    };
    reader.readAsDataURL(file);
  });
  document.getElementById('btnRemovePlan').addEventListener('click', () => {
    delete customFloorplans[planZone];
    saveFloorplans(customFloorplans);
    renderFloorplanView();
    showToast('已移除平面圖圖片');
  });

  const modal = document.getElementById('chemModal');
  document.getElementById('btnCloseChemModal').addEventListener('click', () => modal.classList.remove('is-open'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('is-open');
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') modal.classList.remove('is-open');
  });

  // 通行密碼鎖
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
}

init();
