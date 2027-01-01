// 互動式現場佈置圖與指揮官簡報模組（基於 Leaflet.js）
// 支援：真實衛星圖 (Esri) / 街道圖 (OSM)、事故點、人員佈置、儀器偵測點位、廢水流向折線箭頭

import { ZONE_COORDS } from './weather.js';

const LAYOUT_STORAGE_KEY = 'hazmat_site_layouts_v1';
const GEOCODE_CACHE_KEY = 'hazmat_geocode_cache_v1';

export const DEFAULT_CHECKLIST = [
  { id: 'notify', label: '完成通報與聯繫廠方窗口', done: false },
  { id: 'zone', label: '建立上風處熱／暖／冷警戒區', done: false },
  { id: 'detect', label: '完成現場儀器偵測與物質確認', done: false },
  { id: 'stop', label: '執行止漏／圍堵／遮斷控制', done: false },
  { id: 'water', label: '確認廢水流向並完成排水截流', done: false },
  { id: 'decon', label: '人員除污與現場復原確認', done: false }
];

export const FLOW_TYPES = {
  water: { label: '一般／消防水', color: '#38bdf8' },
  chem: { label: '含藥／污染廢水', color: '#c084fc' },
  contained: { label: '已截流圍堵段', color: '#10b981' }
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function createEmptyLayout() {
  return {
    incidents: [],
    personnel: [],
    detectors: [],
    flows: [],
    checklist: DEFAULT_CHECKLIST.map((item) => ({ ...item }))
  };
}

function computeBearingDeg(p1, p2) {
  const dy = p2.lat - p1.lat;
  const dx = (p2.lng - p1.lng) * Math.cos(((p1.lat + p2.lat) / 2) * (Math.PI / 180));
  return (Math.atan2(dx, dy) * 180) / Math.PI;
}

export class SiteIncidentMap {
  constructor(containerEl, callbacks = {}) {
    this.containerEl = containerEl;
    this.callbacks = callbacks;
    this.map = null;
    this.baseLayers = {};
    this.currentBase = 'satellite';
    this.markerLayer = null;
    this.tempFlowLayer = null;

    this.layouts = loadJson(LAYOUT_STORAGE_KEY, {});
    this.geocodeCache = loadJson(GEOCODE_CACHE_KEY, {});
    this.currentFactory = null;
    this.currentFactoryKey = '';
    this.toolMode = 'select'; // select | incident | personnel | detector | flow
    this.flowDraftPoints = [];
    this.flowDraftType = 'chem';
  }

  ensureInit() {
    if (this.map) return true;
    if (!window.L) {
      this.containerEl.innerHTML = `<div class="empty-state" style="padding:40px 20px;">地圖元件載入失敗，請確認網路連線後重新整理頁面。</div>`;
      return false;
    }

    const L = window.L;
    this.map = L.map(this.containerEl, {
      center: [24.7824, 121.0012],
      zoom: 16,
      zoomControl: true
    });

    this.baseLayers.satellite = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { attribution: '影像來源：Esri World Imagery', maxZoom: 19 }
    );
    this.baseLayers.street = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      { attribution: '&copy; OpenStreetMap', maxZoom: 19 }
    );

    this.baseLayers.satellite.addTo(this.map);
    this.markerLayer = L.layerGroup().addTo(this.map);
    this.tempFlowLayer = L.layerGroup().addTo(this.map);

    this.map.on('click', (e) => {
      if (this.toolMode === 'select') return;
      if (this.toolMode === 'flow') {
        this.flowDraftPoints.push([e.latlng.lat, e.latlng.lng]);
        this._renderTempFlow();
        if (this.callbacks.onFlowDraftChange) {
          this.callbacks.onFlowDraftChange(this.flowDraftPoints.length);
        }
        return;
      }
      if (this.callbacks.onMapPlace) {
        this.callbacks.onMapPlace(this.toolMode, e.latlng.lat, e.latlng.lng);
      }
    });

    return true;
  }

  invalidateSize() {
    if (this.map) {
      setTimeout(() => this.map.invalidateSize(), 120);
    }
  }

  setBaseLayer(type) {
    if (!this.map || !this.baseLayers[type]) return;
    if (this.currentBase === type) return;
    this.map.removeLayer(this.baseLayers[this.currentBase]);
    this.baseLayers[type].addTo(this.map);
    this.currentBase = type;
  }

  setToolMode(mode) {
    this.toolMode = mode;
    if (mode !== 'flow') {
      this.cancelFlowDraft();
    }
    if (this.containerEl) {
      this.containerEl.style.cursor = mode === 'select' ? '' : 'crosshair';
    }
  }

  setFlowDraftType(type) {
    this.flowDraftType = FLOW_TYPES[type] ? type : 'chem';
    this._renderTempFlow();
  }

  cancelFlowDraft() {
    this.flowDraftPoints = [];
    if (this.tempFlowLayer) this.tempFlowLayer.clearLayers();
    if (this.callbacks.onFlowDraftChange) this.callbacks.onFlowDraftChange(0);
  }

  finishFlowDraft(label, type) {
    if (this.flowDraftPoints.length < 2) return null;
    const layout = this.getCurrentLayout();
    const item = {
      id: `fl-${Date.now()}`,
      type: FLOW_TYPES[type] ? type : this.flowDraftType,
      label: label || '廢水／洩漏流向',
      points: [...this.flowDraftPoints]
    };
    layout.flows.push(item);
    this.saveCurrentLayout();
    this.cancelFlowDraft();
    this.render();
    return item;
  }

  getFactoryKey(factory) {
    return `${factory.zone}__${factory.name}`;
  }

  getCurrentLayout() {
    if (!this.currentFactoryKey) return createEmptyLayout();
    if (!this.layouts[this.currentFactoryKey]) {
      this.layouts[this.currentFactoryKey] = createEmptyLayout();
    }
    const lay = this.layouts[this.currentFactoryKey];
    if (!Array.isArray(lay.checklist) || lay.checklist.length === 0) {
      lay.checklist = DEFAULT_CHECKLIST.map((item) => ({ ...item }));
    }
    return lay;
  }

  saveCurrentLayout() {
    saveJson(LAYOUT_STORAGE_KEY, this.layouts);
    if (this.callbacks.onLayoutChange) {
      this.callbacks.onLayoutChange(this.getCurrentLayout());
    }
  }

  async setFactory(factory) {
    if (!this.ensureInit()) return;
    this.currentFactory = factory;
    this.currentFactoryKey = this.getFactoryKey(factory);
    this.cancelFlowDraft();
    this.render();

    const fallback = ZONE_COORDS[factory.zone] || { lat: 24.7824, lon: 121.0012 };
    const cached = this.geocodeCache[this.currentFactoryKey];
    if (cached) {
      this.map.setView([cached.lat, cached.lon], 17);
      return;
    }

    // 先飛到該廠所屬工業區，避免等待
    this.map.setView([fallback.lat, fallback.lon], 16);

    // 嘗試用 Nominatim 免費地理編碼精準定位廠址
    try {
      const q = factory.address || `${factory.name} ${factory.zone}`;
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=tw&q=${encodeURIComponent(q)}`
      );
      if (res.ok) {
        const list = await res.json();
        if (list && list.length > 0) {
          const lat = Number(list[0].lat);
          const lon = Number(list[0].lon);
          if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
            this.geocodeCache[this.currentFactoryKey] = { lat, lon };
            saveJson(GEOCODE_CACHE_KEY, this.geocodeCache);
            if (this.getFactoryKey(this.currentFactory) === this.currentFactoryKey) {
              this.map.setView([lat, lon], 17);
            }
          }
        }
      }
    } catch {
      // 離線或限流時維持工業區中心點
    }
  }

  upsertItem(kind, item) {
    const layout = this.getCurrentLayout();
    const list = layout[kind === 'incident' ? 'incidents' : kind === 'personnel' ? 'personnel' : 'detectors'];
    const idx = list.findIndex((x) => x.id === item.id);
    if (idx !== -1) list[idx] = item;
    else list.push(item);
    this.saveCurrentLayout();
    this.render();
  }

  deleteItem(kind, id) {
    const layout = this.getCurrentLayout();
    const key = kind === 'incident' ? 'incidents' : kind === 'personnel' ? 'personnel' : kind === 'flow' ? 'flows' : 'detectors';
    layout[key] = layout[key].filter((x) => x.id !== id);
    this.saveCurrentLayout();
    this.render();
  }

  toggleChecklist(itemId) {
    const layout = this.getCurrentLayout();
    const target = layout.checklist.find((c) => c.id === itemId);
    if (!target) return;
    target.done = !target.done;
    this.saveCurrentLayout();
  }

  clearCurrentLayout() {
    if (!this.currentFactoryKey) return;
    this.layouts[this.currentFactoryKey] = createEmptyLayout();
    this.saveCurrentLayout();
    this.render();
  }

  _renderTempFlow() {
    if (!this.tempFlowLayer || !window.L) return;
    const L = window.L;
    this.tempFlowLayer.clearLayers();
    if (this.flowDraftPoints.length === 0) return;

    const meta = FLOW_TYPES[this.flowDraftType] || FLOW_TYPES.chem;
    if (this.flowDraftPoints.length >= 2) {
      L.polyline(this.flowDraftPoints, {
        color: meta.color,
        weight: 5,
        dashArray: '8 8',
        opacity: 0.9
      }).addTo(this.tempFlowLayer);
    }
    this.flowDraftPoints.forEach((pt, idx) => {
      L.circleMarker(pt, {
        radius: 6,
        color: '#ffffff',
        weight: 2,
        fillColor: meta.color,
        fillOpacity: 1
      })
        .bindTooltip(`點 ${idx + 1}`, { direction: 'top' })
        .addTo(this.tempFlowLayer);
    });
  }

  render() {
    if (!this.markerLayer || !window.L) return;
    const L = window.L;
    this.markerLayer.clearLayers();
    const layout = this.getCurrentLayout();

    // 1. 廢水／洩漏流向折線＋方向箭頭
    for (const fl of layout.flows) {
      const meta = FLOW_TYPES[fl.type] || FLOW_TYPES.chem;
      const line = L.polyline(fl.points, {
        color: meta.color,
        weight: 5,
        opacity: 0.92
      }).addTo(this.markerLayer);

      line.on('click', () => {
        if (this.callbacks.onItemClick) this.callbacks.onItemClick('flow', fl);
      });

      // 在每一段中點繪製箭頭指示流向
      for (let i = 0; i < fl.points.length - 1; i++) {
        const p1 = { lat: fl.points[i][0], lng: fl.points[i][1] };
        const p2 = { lat: fl.points[i + 1][0], lng: fl.points[i + 1][1] };
        const mid = [(p1.lat + p2.lat) / 2, (p1.lng + p2.lng) / 2];
        const bearing = computeBearingDeg(p1, p2);
        const arrowIcon = L.divIcon({
          className: 'sm-arrow-icon',
          html: `<div style="transform:rotate(${bearing.toFixed(1)}deg); color:${meta.color}; font-size:20px; font-weight:900; text-shadow:0 0 6px #000;">▲</div>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11]
        });
        L.marker(mid, { icon: arrowIcon, interactive: false }).addTo(this.markerLayer);
      }

      // 起點標籤
      const startPt = fl.points[0];
      const lblIcon = L.divIcon({
        className: 'sm-flow-label',
        html: `<div class="sm-pill" style="border-color:${meta.color};">💧 ${escapeHtml(fl.label)}</div>`,
        iconSize: [120, 22],
        iconAnchor: [60, -6]
      });
      const lblMarker = L.marker(startPt, { icon: lblIcon }).addTo(this.markerLayer);
      lblMarker.on('click', () => {
        if (this.callbacks.onItemClick) this.callbacks.onItemClick('flow', fl);
      });
    }

    // 2. 事故點
    for (const inc of layout.incidents) {
      const icon = L.divIcon({
        className: 'sm-custom-icon',
        html: `
          <div class="sm-incident-pin">
            <span class="sm-pulse"></span>
            <span class="sm-dot">🚨</span>
            <span class="sm-tag sm-tag-hot">${escapeHtml(inc.title)} · ${escapeHtml(inc.status)}</span>
          </div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17]
      });
      const m = L.marker([inc.lat, inc.lng], { icon }).addTo(this.markerLayer);
      m.on('click', () => {
        if (this.callbacks.onItemClick) this.callbacks.onItemClick('incident', inc);
      });
    }

    // 3. 人員佈置
    for (const ps of layout.personnel) {
      const icon = L.divIcon({
        className: 'sm-custom-icon',
        html: `
          <div class="sm-person-pin">
            <span class="sm-person-dot">👤</span>
            <span class="sm-tag sm-tag-person">${escapeHtml(ps.name)} (${escapeHtml(ps.ppe)})</span>
          </div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });
      const m = L.marker([ps.lat, ps.lng], { icon }).addTo(this.markerLayer);
      m.on('click', () => {
        if (this.callbacks.onItemClick) this.callbacks.onItemClick('personnel', ps);
      });
    }

    // 4. 儀器偵測點位
    for (const dt of layout.detectors) {
      const color = dt.status === 'danger' ? '#ef4444' : dt.status === 'warning' ? '#f59e0b' : '#10b981';
      const icon = L.divIcon({
        className: 'sm-custom-icon',
        html: `
          <div class="sm-detector-pin">
            <span class="sm-detector-badge" style="background:${color};">${escapeHtml(dt.value)} ${escapeHtml(dt.unit)}</span>
            <span class="sm-tag">${escapeHtml(dt.label)}</span>
          </div>`,
        iconSize: [90, 36],
        iconAnchor: [45, 18]
      });
      const m = L.marker([dt.lat, dt.lng], { icon }).addTo(this.markerLayer);
      m.on('click', () => {
        if (this.callbacks.onItemClick) this.callbacks.onItemClick('detector', dt);
      });
    }
  }

  buildBriefingText() {
    const factory = this.currentFactory;
    const layout = this.getCurrentLayout();
    const now = new Date().toLocaleString('zh-TW');
    const doneSteps = layout.checklist.filter((c) => c.done).map((c) => `✅ ${c.label}`);
    const todoSteps = layout.checklist.filter((c) => !c.done).map((c) => `⬜ ${c.label}`);
    const totalPeople = layout.personnel.reduce((sum, p) => sum + (Number(p.count) || 1), 0);

    const lines = [
      `【現場應變指揮簡報】${factory ? factory.name : ''}`,
      `時間：${now}`,
      factory?.address ? `地址：${factory.address}` : '',
      '',
      `▍處置進度（${doneSteps.length}/${layout.checklist.length}）`,
      ...(doneSteps.length ? doneSteps : ['（尚未勾選完成項目）']),
      ...(todoSteps.length ? [`待辦：${todoSteps.map((s) => s.replace('⬜ ', '')).join('、')}`] : []),
      '',
      `▍事故點狀況（${layout.incidents.length} 處）`,
      ...(layout.incidents.length
        ? layout.incidents.map((i) => `• ${i.title}｜狀態：${i.status}${i.note ? `｜${i.note}` : ''}`)
        : ['（尚未標記事故點）']),
      '',
      `▍人員佈置（共 ${layout.personnel.length} 組 / ${totalPeople} 人）`,
      ...(layout.personnel.length
        ? layout.personnel.map((p) => `• ${p.name}（${p.role || '應變'}，${p.count || 1} 人，${p.ppe}）`)
        : ['（尚未標記人員）']),
      '',
      `▍儀器偵測點位（${layout.detectors.length} 點）`,
      ...(layout.detectors.length
        ? layout.detectors.map((d) => {
            const st = d.status === 'danger' ? '🔴超標' : d.status === 'warning' ? '🟠注意' : '🟢正常';
            return `• ${d.label}（${d.instrument}）：${d.value} ${d.unit} [${st}] ${d.updatedAt || ''}`;
          })
        : ['（尚未標記偵測點）']),
      '',
      `▍廢水／洩漏流向（${layout.flows.length} 條）`,
      ...(layout.flows.length
        ? layout.flows.map((f) => `• ${f.label}（${FLOW_TYPES[f.type]?.label || '流向'}）`)
        : ['（尚未繪製流向）'])
    ];

    return lines.filter((l) => l !== undefined).join('\n');
  }
}
