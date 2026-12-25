// Live weather & FX rate API service with TTL cache and offline fallbacks
import { FX_BASE_RATES } from '../data/life.js';
import { getJSTWeekdayIndex, getJSTWeekdayKey } from '../utils/date.js';
import { syncStorageGet, syncStorageSet } from './native.js';

const CACHE_PREFIX = 'japan_life_cache_';
const DEFAULT_TIMEOUT_MS = 6000;
const WEATHER_TTL_MS = 30 * 60 * 1000;
const FX_TTL_MS = 60 * 60 * 1000;
const FX_CODES = ['VND', 'USD', 'EUR', 'CNY', 'KRW', 'PHP', 'NPR', 'IDR', 'MMK', 'BRL'];
const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SAMPLE_HOURS = [7, 9, 11, 13, 15, 17, 19, 21];

function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Great-circle distance between two coordinates in kilometers.
 */
export function haversineKm(lat1, lng1, lat2, lng2) {
  const aLat = Number(lat1);
  const aLng = Number(lng1);
  const bLat = Number(lat2);
  const bLng = Number(lng2);
  if (![aLat, aLng, bLat, bLng].every(Number.isFinite)) return NaN;

  const R = 6371;
  const dLat = degToRad(bLat - aLat);
  const dLng = degToRad(bLng - aLng);
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLng / 2);
  const a = s1 * s1 + Math.cos(degToRad(aLat)) * Math.cos(degToRad(bLat)) * s2 * s2;
  const c = 2 * Math.atan2(Math.sqrt(Math.min(1, a)), Math.sqrt(Math.max(0, 1 - a)));
  return R * c;
}

function readCache(key, ttlMs) {
  const raw = syncStorageGet(CACHE_PREFIX + key);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !Number.isFinite(parsed.ts)) return null;
    const age = Date.now() - parsed.ts;
    return {
      data: parsed.data,
      updatedAt: parsed.ts,
      fresh: age >= 0 && age < ttlMs,
    };
  } catch {
    return null;
  }
}

function writeCache(key, data) {
  const ts = Date.now();
  syncStorageSet(CACHE_PREFIX + key, JSON.stringify({ ts, data }));
  return ts;
}

async function fetchJsonWithTimeout(url, timeoutMs = DEFAULT_TIMEOUT_MS) {
  if (typeof fetch !== 'function') {
    throw new Error('fetch_unavailable');
  }
  const hasAbort = typeof AbortController !== 'undefined';
  const controller = hasAbort ? new AbortController() : null;
  const timer = hasAbort ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: controller ? controller.signal : undefined,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`http_${res.status}`);
    }
    return await res.json();
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Maps Open-Meteo WMO weather codes to UI metadata.
 */
export function wmoCodeToInfo(code) {
  const c = Number(code);
  if (c === 0) return { icon: '☀️', condVi: 'Trời quang', condEn: 'Clear sky', rainLikely: false };
  if (c === 1) return { icon: '🌤️', condVi: 'Nắng nhẹ', condEn: 'Mainly clear', rainLikely: false };
  if (c === 2) return { icon: '⛅', condVi: 'Ít mây', condEn: 'Partly cloudy', rainLikely: false };
  if (c === 3) return { icon: '☁️', condVi: 'Nhiều mây', condEn: 'Overcast', rainLikely: false };
  if (c === 45 || c === 48) return { icon: '🌫️', condVi: 'Sương mù', condEn: 'Fog', rainLikely: false };
  if (c === 51 || c === 53 || c === 55) return { icon: '🌦️', condVi: 'Mưa phùn', condEn: 'Drizzle', rainLikely: true };
  if (c === 56 || c === 57) return { icon: '🌧️', condVi: 'Mưa phùn lạnh', condEn: 'Freezing drizzle', rainLikely: true };
  if (c === 61 || c === 63) return { icon: '🌧️', condVi: 'Mưa vừa', condEn: 'Rain', rainLikely: true };
  if (c === 65) return { icon: '🌧️', condVi: 'Mưa to', condEn: 'Heavy rain', rainLikely: true };
  if (c === 66 || c === 67) return { icon: '🌧️', condVi: 'Mưa lạnh đóng băng', condEn: 'Freezing rain', rainLikely: true };
  if (c === 71 || c === 73 || c === 75 || c === 77) return { icon: '❄️', condVi: 'Tuyết rơi', condEn: 'Snow', rainLikely: true };
  if (c === 80 || c === 81 || c === 82) return { icon: '🌦️', condVi: 'Mưa rào', condEn: 'Rain showers', rainLikely: true };
  if (c === 85 || c === 86) return { icon: '🌨️', condVi: 'Mưa tuyết', condEn: 'Snow showers', rainLikely: true };
  if (c === 95 || c === 96 || c === 99) return { icon: '⛈️', condVi: 'Giông bão', condEn: 'Thunderstorm', rainLikely: true };
  return { icon: '⛅', condVi: 'Ít mây', condEn: 'Partly cloudy', rainLikely: false };
}

function normalizeWeatherPayload(city, json) {
  const cur = json.current || {};
  const info = wmoCodeToInfo(cur.weather_code);
  const hourlyTemps = Array.isArray(json.hourly?.temperature_2m) ? json.hourly.temperature_2m : [];

  const hours = SAMPLE_HOURS.map((h) => `${String(h).padStart(2, '0')}h`);
  const hourly = SAMPLE_HOURS.every((h) => Number.isFinite(Number(hourlyTemps[h])))
    ? SAMPLE_HOURS.map((h) => Math.round(Number(hourlyTemps[h])))
    : (Array.isArray(city?.hourly) ? city.hourly : []);

  const dTimes = Array.isArray(json.daily?.time) ? json.daily.time : [];
  const dCodes = Array.isArray(json.daily?.weather_code) ? json.daily.weather_code : [];
  const dMax = Array.isArray(json.daily?.temperature_2m_max) ? json.daily.temperature_2m_max : [];
  const dMin = Array.isArray(json.daily?.temperature_2m_min) ? json.daily.temperature_2m_min : [];
  const dPop = Array.isArray(json.daily?.precipitation_probability_max) ? json.daily.precipitation_probability_max : [];

  const daily = dTimes.length > 0
    ? dTimes.slice(0, 7).map((iso, i) => {
      const dInfo = wmoCodeToInfo(dCodes[i]);
      const dayDate = new Date(`${iso}T12:00:00+09:00`);
      const wdIdx = Number.isNaN(dayDate.getTime()) ? i % 7 : getJSTWeekdayIndex(dayDate);
      return {
        d: i === 0 ? 'Hôm nay' : getJSTWeekdayKey(dayDate),
        dEn: i === 0 ? 'Today' : WEEKDAYS_EN[wdIdx],
        hi: Number.isFinite(Number(dMax[i])) ? Math.round(Number(dMax[i])) : Math.round(Number(cur.temperature_2m) || 0),
        lo: Number.isFinite(Number(dMin[i])) ? Math.round(Number(dMin[i])) : Math.round(Number(cur.temperature_2m) || 0),
        c: dInfo.condVi,
        cEn: dInfo.condEn,
        ic: dInfo.icon,
        r: Number.isFinite(Number(dPop[i])) ? Math.round(Number(dPop[i])) : (dInfo.rainLikely ? 60 : 10),
      };
    })
    : (Array.isArray(city?.daily) ? city.daily : []);

  const todayRain = daily[0]?.r ?? (info.rainLikely ? 60 : 10);
  const umbrella = todayRain >= 50 || info.rainLikely ? 'Nên mang ô khi ra ngoài' : 'Không cần mang ô';
  const umbrellaEn = todayRain >= 50 || info.rainLikely ? 'Bring an umbrella' : 'No umbrella needed';
  const laundry = todayRain >= 50
    ? 'Nên phơi trong nhà'
    : (todayRain >= 30 ? 'Cân nhắc theo dõi mây mưa' : 'Phơi tốt ngoài trời (10–15h)');
  const laundryEn = todayRain >= 50
    ? 'Best to dry indoors'
    : (todayRain >= 30 ? 'Watch for possible rain' : 'Good drying (10:00–15:00)');

  return {
    ...city,
    temp: Number.isFinite(Number(cur.temperature_2m)) ? Math.round(Number(cur.temperature_2m)) : city.temp,
    feels: Number.isFinite(Number(cur.apparent_temperature)) ? Math.round(Number(cur.apparent_temperature)) : (Number.isFinite(Number(cur.temperature_2m)) ? Math.round(Number(cur.temperature_2m)) : city.feels),
    humidity: Number.isFinite(Number(cur.relative_humidity_2m)) ? Math.round(Number(cur.relative_humidity_2m)) : city.humidity,
    wind: `${Number.isFinite(Number(cur.wind_speed_10m)) ? Math.round(Number(cur.wind_speed_10m)) : 0} km/h`,
    icon: info.icon,
    cond: info.condVi,
    condEn: info.condEn,
    rainLikely: info.rainLikely,
    umbrella,
    umbrellaEn,
    laundry,
    laundryEn,
    hourly,
    hours,
    daily,
  };
}

/**
 * Fetches live Open-Meteo weather with TTL cache and offline fallback. Never throws.
 */
export async function fetchLiveWeather(city, { force = false, cacheTtlMs = WEATHER_TTL_MS } = {}) {
  if (!city || !Number.isFinite(Number(city.lat)) || !Number.isFinite(Number(city.lng))) {
    return { data: city, source: 'offline', updatedAt: null };
  }

  const cacheKey = `weather_${city.id || `${city.lat}_${city.lng}`}`;
  const cached = readCache(cacheKey, cacheTtlMs);
  if (!force && cached?.fresh) {
    return { data: cached.data, source: 'cache', updatedAt: cached.updatedAt };
  }

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(city.lat)}` +
    `&longitude=${encodeURIComponent(city.lng)}` +
    '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m' +
    '&hourly=temperature_2m' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
    '&timezone=Asia%2FTokyo&forecast_days=7';

  try {
    const json = await fetchJsonWithTimeout(url, DEFAULT_TIMEOUT_MS);
    if (!json || typeof json !== 'object' || !json.current) {
      throw new Error('invalid_weather_payload');
    }
    const normalized = normalizeWeatherPayload(city, json);
    const updatedAt = writeCache(cacheKey, normalized);
    return { data: normalized, source: 'live', updatedAt };
  } catch {
    if (cached?.data) {
      return { data: cached.data, source: 'cache', updatedAt: cached.updatedAt };
    }
    return { data: city, source: 'offline', updatedAt: null };
  }
}

/**
 * Fetches live JPY FX rates with TTL cache and FX_BASE_RATES offline fallback. Never throws.
 */
export async function fetchLiveFxRates({ force = false, cacheTtlMs = FX_TTL_MS } = {}) {
  const cacheKey = 'fx_jpy';
  const cached = readCache(cacheKey, cacheTtlMs);
  if (!force && cached?.fresh) {
    return { rates: cached.data, source: 'cache', updatedAt: cached.updatedAt };
  }

  try {
    const json = await fetchJsonWithTimeout('https://open.er-api.com/v6/latest/JPY', DEFAULT_TIMEOUT_MS);
    if (!json || typeof json !== 'object' || !json.rates || typeof json.rates !== 'object') {
      throw new Error('invalid_fx_payload');
    }
    const rates = {};
    for (const code of FX_CODES) {
      const val = Number(json.rates[code]);
      const pairKey = `JPY_${code}`;
      rates[pairKey] = Number.isFinite(val) && val > 0 ? val : FX_BASE_RATES[pairKey];
    }
    const updatedAt = writeCache(cacheKey, rates);
    return { rates, source: 'live', updatedAt };
  } catch {
    if (cached?.data) {
      return { rates: cached.data, source: 'cache', updatedAt: cached.updatedAt };
    }
    return { rates: { ...FX_BASE_RATES }, source: 'offline', updatedAt: null };
  }
}

const QUAKE_TTL_MS = 2 * 60 * 1000;

/**
 * Maps P2PQuake JMA seismic intensity (Shindo * 10) codes to display labels and severity.
 */
export function shindoScaleInfo(scale) {
  const s = Number(scale);
  if (s >= 70) return { label: '7', jp: '震度7', level: 'extreme', color: '#7F1D1D', descVi: 'Cực mạnh — nguy cơ đổ sập cao, tìm nơi ẩn nấp ngay lập tức', descEn: 'Severe — extreme danger, take cover immediately' };
  if (s >= 65) return { label: '6+', jp: '震度6強', level: 'extreme', color: '#991B1B', descVi: 'Rất mạnh — khó đứng vững, đề phòng sập nhà & sóng thần', descEn: 'Violent — hard to stand, watch for collapse & tsunami' };
  if (s >= 60) return { label: '6-', jp: '震度6弱', level: 'high', color: '#B91C1C', descVi: 'Rất mạnh — không thể đứng thẳng, đồ đạc nặng đổ vỡ', descEn: 'Strong — heavy furniture falls, protect your head' };
  if (s >= 55) return { label: '5+', jp: '震度5強', level: 'high', color: '#C2410C', descVi: 'Mạnh — nhiều đồ rơi, có thể mất điện/nước/gas', descEn: 'Strong — items fall, possible utility outages' };
  if (s >= 50) return { label: '5-', jp: '震度5弱', level: 'moderate', color: '#D97706', descVi: 'Khá mạnh — hầu hết mọi người cảm thấy hoảng sợ', descEn: 'Moderate — widespread fear, secure loose objects' };
  if (s >= 45) return { label: '4', jp: '震度4', level: 'moderate', color: '#CA8A04', descVi: 'Trung bình — đèn treo lắc mạnh, mọi người giật mình', descEn: 'Noticeable — hanging lights swing strongly' };
  if (s >= 30) return { label: '3', jp: '震度3', level: 'low', color: '#2563EB', descVi: 'Nhẹ — cảm nhận rõ khi ở trong nhà', descEn: 'Light — felt clearly indoors' };
  if (s >= 20) return { label: '2', jp: '震度2', level: 'low', color: '#0284C7', descVi: 'Rất nhẹ — người đang nghỉ ngơi cảm nhận được', descEn: 'Weak — felt by people at rest' };
  if (s >= 10) return { label: '1', jp: '震度1', level: 'low', color: '#0D9488', descVi: 'Rất yếu — chỉ một số ít người cảm nhận', descEn: 'Minimal — felt by a few people' };
  return { label: '—', jp: '震度不明', level: 'low', color: '#64748B', descVi: 'Chưa xác định cường độ', descEn: 'Intensity unknown' };
}

const TSUNAMI_MAP = {
  None: { vi: 'Không có nguy cơ sóng thần', en: 'No tsunami threat', danger: false },
  Unknown: { vi: 'Chưa rõ thông tin sóng thần', en: 'Tsunami status unknown', danger: false },
  Checking: { vi: 'Đang kiểm tra nguy cơ sóng thần', en: 'Checking tsunami risk', danger: false },
  NonEffective: { vi: 'Có thể có dao động nhẹ mặt biển', en: 'Slight sea-level changes possible', danger: false },
  Watch: { vi: 'Chú ý sóng thần (津波注意報)', en: 'Tsunami Advisory', danger: true },
  Warning: { vi: 'CẢNH BÁO SÓNG THẦN (津波警報)', en: 'Tsunami Warning', danger: true },
};

function normalizeQuakeEntry(item) {
  const eq = item?.earthquake || {};
  const hypo = eq.hypocenter || {};
  const maxScale = Number(eq.maxScale ?? -1);
  const scaleInfo = shindoScaleInfo(maxScale);
  const tsKey = eq.domesticTsunami || 'Unknown';
  const tsunami = TSUNAMI_MAP[tsKey] || TSUNAMI_MAP.Unknown;
  const magnitude = Number(hypo.magnitude);
  const depth = Number(hypo.depth);
  return {
    id: item?.id || `${eq.time || ''}_${hypo.name || ''}`,
    time: eq.time || item?.time || '',
    place: hypo.name || 'Không rõ tâm chấn',
    magnitude: Number.isFinite(magnitude) && magnitude >= 0 ? magnitude.toFixed(1) : '—',
    depthKm: Number.isFinite(depth) && depth >= 0 ? depth : null,
    lat: Number.isFinite(Number(hypo.latitude)) && Number(hypo.latitude) >= -90 ? Number(hypo.latitude) : null,
    lng: Number.isFinite(Number(hypo.longitude)) && Number(hypo.longitude) >= -180 ? Number(hypo.longitude) : null,
    maxScale,
    scaleInfo,
    tsunami,
  };
}

/**
 * Fetches latest earthquake reports from P2PQuake API (free, no key). Never throws.
 */
export async function fetchLiveEarthquakes({ force = false, limit = 10, cacheTtlMs = QUAKE_TTL_MS } = {}) {
  const cacheKey = 'p2pquake_551';
  const cached = readCache(cacheKey, cacheTtlMs);
  if (!force && cached?.fresh && Array.isArray(cached.data)) {
    return { items: cached.data, source: 'cache', updatedAt: cached.updatedAt };
  }

  const safeLimit = Math.max(1, Math.min(20, Math.round(Number(limit) || 10)));
  const url = `https://api.p2pquake.net/v2/history?codes=551&limit=${safeLimit}`;
  try {
    const json = await fetchJsonWithTimeout(url, DEFAULT_TIMEOUT_MS);
    if (!Array.isArray(json)) throw new Error('invalid_quake_payload');
    const items = json.map(normalizeQuakeEntry);
    const updatedAt = writeCache(cacheKey, items);
    return { items, source: 'live', updatedAt };
  } catch {
    if (Array.isArray(cached?.data) && cached.data.length > 0) {
      return { items: cached.data, source: 'cache', updatedAt: cached.updatedAt };
    }
    return { items: [], source: 'offline', updatedAt: null };
  }
}
