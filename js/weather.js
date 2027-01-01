// 即時氣象與轄區工業區座標模組
// 使用免金鑰、瀏覽器可直接呼叫的 Open-Meteo 即時氣象 API
// 並搭配中央氣象署（CWA）即時觀測網做官方測站交叉確認

export const CWA_OBS_MAP_URL = 'https://www.cwa.gov.tw/V8/C/W/OBS_Map.html';

export const ZONE_COORDS = {
  '新竹工業區': { lat: 24.8726, lon: 121.0085, stationHint: '湖口／新豐鄰近區' },
  '新竹擴大工業區': { lat: 24.8641, lon: 121.0195, stationHint: '湖口鄰近區' },
  '新竹科學園區(生醫園區)': { lat: 24.8058, lon: 121.0378, stationHint: '竹北生醫鄰近區' },
  '內立工業區': { lat: 24.7905, lon: 121.0160, stationHint: '新竹市區鄰近區' },
  '台元科技園區': { lat: 24.8415, lon: 121.0185, stationHint: '竹北鄰近區' },
  '香山工業區': { lat: 24.7735, lon: 120.9225, stationHint: '新竹香山鄰近區' },
  '五華工業區': { lat: 24.7145, lon: 121.0695, stationHint: '芎林／竹東鄰近區' },
  '新竹科學園區': { lat: 24.7824, lon: 121.0012, stationHint: '竹科園區鄰近區' },
  '竹南工業區': { lat: 24.6938, lon: 120.8856, stationHint: '竹南鄰近區' },
  '頭份工業區': { lat: 24.6922, lon: 120.9168, stationHint: '頭份鄰近區' },
  '銅鑼工業區': { lat: 24.4776, lon: 120.7852, stationHint: '銅鑼鄰近區' },
  '新竹科學園區(竹南園區)': { lat: 24.7131, lon: 120.9154, stationHint: '竹南園區鄰近區' },
  '新竹科學園區(銅鑼園區)': { lat: 24.4622, lon: 120.7689, stationHint: '銅鑼園區鄰近區' },
  '中興工業區': { lat: 24.4488, lon: 120.7855, stationHint: '苗栗中興鄰近區' },
  '三義工業區': { lat: 24.4125, lon: 120.7662, stationHint: '三義鄰近區' },
  '西山工業用地&福安工業區': { lat: 24.5592, lon: 120.8165, stationHint: '苗栗市鄰近區' }
};

export function degToCompassZh(deg) {
  if (deg === null || deg === undefined || Number.isNaN(Number(deg))) return '未知';
  const dirs = [
    '北風', '北北東北風', '東北風', '東北東風',
    '東風', '東南東風', '東南風', '南南東南風',
    '南風', '南南西南風', '西南風', '西南西風',
    '西風', '西北西風', '西北風', '北北西北風'
  ];
  const idx = Math.round(((Number(deg) % 360) + 360) % 360 / 22.5) % 16;
  return dirs[idx];
}

export function weatherCodeToZh(code) {
  const map = {
    0: { icon: '☀️', text: '晴朗' },
    1: { icon: '🌤️', text: '大致晴朗' },
    2: { icon: '⛅', text: '多雲時晴' },
    3: { icon: '☁️', text: '陰天' },
    45: { icon: '🌫️', text: '有霧' },
    48: { icon: '🌫️', text: '霧淞' },
    51: { icon: '🌦️', text: '毛毛雨' },
    53: { icon: '🌦️', text: '小雨' },
    55: { icon: '🌧️', text: '細雨' },
    61: { icon: '🌦️', text: '短暫小雨' },
    63: { icon: '🌧️', text: '中雨' },
    65: { icon: '🌧️', text: '大雨' },
    71: { icon: '🌨️', text: '降雪' },
    80: { icon: '🌦️', text: '局部陣雨' },
    81: { icon: '🌧️', text: '陣雨' },
    82: { icon: '⛈️', text: '強陣雨' },
    95: { icon: '⛈️', text: '雷雨' },
    96: { icon: '⛈️', text: '雷雨伴冰雹' },
    99: { icon: '⛈️', text: '強雷雨' }
  };
  return map[Number(code)] || { icon: '🌡️', text: '觀測中' };
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearestZone(lat, lon) {
  let best = null;
  let bestDist = Infinity;
  for (const [name, coord] of Object.entries(ZONE_COORDS)) {
    const d = haversineKm(lat, lon, coord.lat, coord.lon);
    if (d < bestDist) {
      bestDist = d;
      best = { name, ...coord, distanceKm: d };
    }
  }
  return best;
}

export async function fetchWeatherByCoords(lat, lon) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}` +
    `&longitude=${encodeURIComponent(lon)}` +
    `&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m` +
    `&wind_speed_unit=ms&timezone=Asia%2FTaipei`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`氣象 API 回應異常（HTTP ${res.status}）`);
  const data = await res.json();
  const c = data.current || {};
  const wx = weatherCodeToZh(c.weather_code);
  return {
    temp: c.temperature_2m,
    humidity: c.relative_humidity_2m,
    windSpeed: c.wind_speed_10m,
    windGusts: c.wind_gusts_10m,
    windDirDeg: c.wind_direction_10m,
    windDirText: degToCompassZh(c.wind_direction_10m),
    weatherIcon: wx.icon,
    weatherText: wx.text,
    observedAt: c.time ? String(c.time).replace('T', ' ') : ''
  };
}

export function getBrowserPosition(timeoutMs = 7000) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('裝置不支援定位'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      (err) => reject(err),
      { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 300000 }
    );
  });
}

export function buildGoogleEarthUrl(factory) {
  const query = [factory.address, factory.name].filter(Boolean).join(' ');
  return `https://earth.google.com/web/search/${encodeURIComponent(query)}`;
}

export function buildGoogleMapsUrl(factory) {
  const query = [factory.address, factory.name].filter(Boolean).join(' ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function buildZoneEarthUrl(zoneName) {
  const coord = ZONE_COORDS[zoneName];
  if (coord) {
    return `https://earth.google.com/web/@${coord.lat},${coord.lon},120a,2400d,35y,0h,0t,0r`;
  }
  return `https://earth.google.com/web/search/${encodeURIComponent(zoneName)}`;
}
