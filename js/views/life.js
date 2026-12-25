// Views: JAPAN LIFE (9 sub-modules)
import {
  getState,
  updateState,
  escapeHtml,
  sanitizeUrl,
  toast,
  speakJP,
  logHistory,
  recordStudyActivity,
  openModal,
  closeModal,
} from '../store.js';
import {
  PLACES,
  MAP_CITIES,
  WEATHER_CITIES,
  TRANSIT_HUBS,
  TRANSIT_LINES,
  calcTransitRoutes,
  FX_CURRENCIES,
  FX_BASE_RATES,
  FX_PROVIDERS,
  FX_HISTORY_30D,
  HOLIDAYS_JP,
  TRASH_WARDS,
  TRASH_LOOKUP,
  EMERGENCY_PHRASES,
  DISASTER_CHECKLIST,
  ADMIN_PROCEDURES,
} from '../data/life.js';
import { t, tData, getLocale, getLocaleMeta, formatCurrency } from '../i18n/index.js';
import {
  getJSTDateParts,
  getJSTTodayISO,
  daysUntilJST,
  addDaysISO,
} from '../utils/date.js';
import { fetchLiveWeather, fetchLiveFxRates, haversineKm } from '../services/api.js';
import {
  getCurrentPosition,
  openExternalMaps,
  scheduleLocalNotification,
  cancelLocalNotification,
  confirmAndCall,
} from '../services/native.js';
import { buildTrashScheduleIcs, downloadIcsFile } from '../utils/ics.js';

let leafletLoadPromise = null;
function loadLeaflet() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('no_dom'));
  }
  if (window.L && typeof window.L.map === 'function') {
    return Promise.resolve(window.L);
  }
  if (leafletLoadPromise) return leafletLoadPromise;
  leafletLoadPromise = new Promise((resolve, reject) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(css);

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.onload = () => (window.L ? resolve(window.L) : reject(new Error('leaflet_missing')));
    script.onerror = () => {
      leafletLoadPromise = null;
      reject(new Error('leaflet_load_failed'));
    };
    document.head.appendChild(script);
  });
  return leafletLoadPromise;
}

const WEEKDAY_SHORT_KEYS = {
  'CN': 'days.shortSun',
  'Thứ 2': 'days.shortMon',
  'Thứ 3': 'days.shortTue',
  'Thứ 4': 'days.shortWed',
  'Thứ 5': 'days.shortThu',
  'Thứ 6': 'days.shortFri',
  'Thứ 7': 'days.shortSat',
};

const WEEKDAY_FULL_KEYS = {
  'CN': 'days.sun',
  'Thứ 2': 'days.mon',
  'Thứ 3': 'days.tue',
  'Thứ 4': 'days.wed',
  'Thứ 5': 'days.thu',
  'Thứ 6': 'days.fri',
  'Thứ 7': 'days.sat',
};

const WEEKDAY_SHORT_INDEX_KEYS = [
  'days.shortSun',
  'days.shortMon',
  'days.shortTue',
  'days.shortWed',
  'days.shortThu',
  'days.shortFri',
  'days.shortSat',
];

const WEEKDAY_TO_CAPACITOR_DAY = {
  'CN': 1,
  'Thứ 2': 2,
  'Thứ 3': 3,
  'Thứ 4': 4,
  'Thứ 5': 5,
  'Thứ 6': 6,
  'Thứ 7': 7,
};

const WEATHER_DAY_EN_TO_KEY = {
  Today: 'life.holidays.todayBadge',
  Sun: 'days.shortSun',
  Mon: 'days.shortMon',
  Tue: 'days.shortTue',
  Wed: 'days.shortWed',
  Thu: 'days.shortThu',
  Fri: 'days.shortFri',
  Sat: 'days.shortSat',
};

const CAT_COLORS = {
  'Siêu thị Á/Việt': '#2B6A4E',
  'Konbini': '#A85D0B',
  'Bệnh viện': '#C43A2B',
  'Hành chính': '#1F3B5C',
  'Ngân hàng / Bưu điện': '#5A6577',
  'Nhà thuốc': '#2B6A4E',
  'Ga tàu': '#1C1A17',
  'Quán Việt': '#C43A2B',
};

function locField(entry, field) {
  if (!entry || !field) return '';
  const loc = getLocale();
  const map = entry[`${field}_i18n`];
  if (map && typeof map === 'object' && map[loc]) return map[loc];
  if (loc === 'vi') return entry[field] ?? entry[`${field}En`] ?? '';
  return entry[`${field}Ja`] ?? entry[`${field}En`] ?? entry[field] ?? '';
}

function formatDayLabel(viKey, full = false) {
  if (viKey === 'Hôm nay' || viKey === 'Today') return t('life.holidays.todayBadge');
  const map = full ? WEEKDAY_FULL_KEYS : WEEKDAY_SHORT_KEYS;
  if (map[viKey]) return t(map[viKey]);
  if (WEATHER_DAY_EN_TO_KEY[viKey]) return t(WEATHER_DAY_EN_TO_KEY[viKey]);
  return String(viKey || '');
}

function formatUpdatedClock(ts) {
  if (!ts) return '';
  try {
    const meta = getLocaleMeta(getLocale());
    return new Intl.DateTimeFormat(meta.htmlLang, {
      timeZone: 'Asia/Tokyo',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

function formatDistanceKm(km) {
  if (!Number.isFinite(km)) return '—';
  if (km < 1) return `${Math.max(50, Math.round(km * 1000))} m`;
  return `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
}

function formatRateValue(val, currencyCode) {
  const num = Number(val);
  if (!Number.isFinite(num)) return `—`;
  if (num < 0.01) return num.toFixed(5);
  if (num < 0.1) return num.toFixed(4);
  if (num < 10) return num.toFixed(3);
  const cur = FX_CURRENCIES.find((c) => c.code === currencyCode);
  return num.toFixed(cur?.decimals === 0 ? 2 : 2);
}

function sourcePillHtml(source, labels = {}) {
  const safe = source === 'live' ? 'live' : source === 'cache' ? 'cache' : 'offline';
  const label = safe === 'live'
    ? (labels.live || t('common.online'))
    : safe === 'cache'
      ? (labels.cache || t('common.cached'))
      : (labels.offline || t('common.offline'));
  return `<span class="status-pill ${safe}">${escapeHtml(label)}</span>`;
}

function header(eyebrow, title, subtitle, actions = '') {
  return `
    <div class="page-header">
      <div>
        <div class="page-eyebrow">${escapeHtml(eyebrow)}</div>
        <h1 class="page-title">${escapeHtml(title)}</h1>
        <p class="page-subtitle">${escapeHtml(subtitle)}</p>
      </div>
      <div class="page-actions">${actions}</div>
    </div>
  `;
}

function copyTextSafe(text) {
  const str = String(text ?? '');
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard.writeText(str).catch(() => {});
  }
  return Promise.resolve();
}

function findNearestItem(items, userCoords) {
  let best = items[0] || null;
  let bestDist = Infinity;
  for (const item of items) {
    const d = haversineKm(userCoords.lat, userCoords.lng, item.lat, item.lng);
    if (Number.isFinite(d) && d < bestDist) {
      bestDist = d;
      best = item;
    }
  }
  return { item: best, distKm: bestDist };
}

function buildCategoryLabelMap() {
  const map = new Map();
  for (const p of PLACES) {
    if (!map.has(p.category)) {
      map.set(p.category, locField(p, 'category'));
    }
  }
  return map;
}

// 1. Nearby Places
export function renderNearby(container, navigate) {
  let alive = true;
  let activeCat = '__all__';
  let activeDistrict = '__all__';
  let q = '';
  let onlyFav = false;
  let userCoords = null;
  let gpsBusy = false;

  const catLabels = buildCategoryLabelMap();
  const cats = ['__all__', ...catLabels.keys()];
  const districts = ['__all__', ...new Set(PLACES.map((p) => p.district))];

  function getFiltered() {
    const s = getState();
    const favSet = new Set(Array.isArray(s.favoritesPlaces) ? s.favoritesPlaces : []);
    const qLower = q.trim().toLowerCase();

    return PLACES.filter((p) => {
      if (activeCat !== '__all__' && p.category !== activeCat) return false;
      if (activeDistrict !== '__all__' && p.district !== activeDistrict) return false;
      if (onlyFav && !favSet.has(p.id)) return false;
      if (qLower) {
        const hay = `${p.name || ''} ${p.nameEn || ''} ${p.address || ''} ${p.district || ''} ${p.note || ''} ${p.noteEn || ''} ${p.category || ''} ${p.categoryEn || ''}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    }).map((p) => ({
      place: p,
      distKm: userCoords ? haversineKm(userCoords.lat, userCoords.lng, p.lat, p.lng) : p.distance,
    })).sort((a, b) => a.distKm - b.distKm);
  }

  function updateFavFilterBtn() {
    const s = getState();
    const btn = container.querySelector('#fav-filter-btn');
    if (!btn) return;
    btn.className = `btn btn-sm ${onlyFav ? 'btn-primary' : 'btn-secondary'}`;
    btn.textContent = `♥ ${t('life.nearby.savedFilter')} (${s.favoritesPlaces.length})`;
  }

  function renderCatChips() {
    const bar = container.querySelector('#pl-cat-bar');
    if (!bar) return;
    bar.innerHTML = cats.map((c) => {
      const label = c === '__all__' ? t('common.all') : (catLabels.get(c) || c);
      return `<button type="button" class="chip ${c === activeCat ? 'active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(label)}</button>`;
    }).join('');
    bar.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.cat;
        renderCatChips();
        renderResults();
      });
    });
  }

  function renderResults() {
    const resultsEl = container.querySelector('#pl-results');
    if (!resultsEl) return;
    const s = getState();
    const favSet = new Set(Array.isArray(s.favoritesPlaces) ? s.favoritesPlaces : []);
    const list = getFiltered();

    if (!list.length) {
      resultsEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1">${escapeHtml(t('life.nearby.noResults'))}</div>`;
      return;
    }

    resultsEl.innerHTML = list.map(({ place: p, distKm }) => {
      const fav = favSet.has(p.id);
      const distLabel = formatDistanceKm(distKm);
      const name = locField(p, 'name');
      const cat = locField(p, 'category');
      const hours = locField(p, 'hours');
      const note = locField(p, 'note');
      return `
        <article class="card card-hover">
          <div class="row-between mb-1" style="gap:8px;flex-wrap:wrap">
            <span class="tag tag-indigo">${escapeHtml(cat)}</span>
            <span class="mono text-xs fw-600">${escapeHtml(t('life.nearby.distanceAway', { distance: distLabel }))} · ★ ${escapeHtml(p.rating)}</span>
          </div>
          <h3 style="margin:6px 0 4px;font-size:15.5px">${escapeHtml(name)}</h3>
          <div class="text-xs text-muted jp">${escapeHtml(p.address)}</div>
          <div class="text-xs text-muted mt-1">${escapeHtml(t('life.nearby.hours'))}: <strong>${escapeHtml(hours)}</strong></div>
          <p class="text-sm mt-2 mb-2" style="color:var(--ink-secondary)">${escapeHtml(note)}</p>
          <div class="row-wrap" style="justify-content:space-between;align-items:center;gap:6px">
            <button type="button" class="btn btn-xs ${fav ? 'btn-primary' : 'btn-secondary'}" data-fav="${escapeHtml(p.id)}">${fav ? '♥ ' : '♡ '}${escapeHtml(fav ? t('life.nearby.savedBtn') : t('life.nearby.saveBtn'))}</button>
            <div class="row-wrap" style="gap:6px">
              <button type="button" class="btn btn-xs btn-ghost" data-dir="${escapeHtml(p.id)}" data-dir-city="${escapeHtml(p.cityId)}">${escapeHtml(t('life.nearby.viewMap'))}</button>
              <button type="button" class="btn btn-xs btn-indigo" data-gmaps="${escapeHtml(p.id)}">${escapeHtml(t('life.nearby.openMaps'))}</button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    resultsEl.querySelectorAll('[data-fav]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.fav;
        updateState((st) => {
          const i = st.favoritesPlaces.indexOf(id);
          if (i >= 0) st.favoritesPlaces.splice(i, 1);
          else st.favoritesPlaces.push(id);
        });
        updateFavFilterBtn();
        renderResults();
      });
    });

    resultsEl.querySelectorAll('[data-dir]').forEach((b) => {
      b.addEventListener('click', () => {
        navigate('life-map', { focusPlace: b.dataset.dir, focusCity: b.dataset.dirCity });
      });
    });

    resultsEl.querySelectorAll('[data-gmaps]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = PLACES.find((x) => x.id === b.dataset.gmaps);
        if (!p) return;
        openExternalMaps({
          lat: p.lat,
          lng: p.lng,
          label: locField(p, 'name'),
          address: p.address,
        });
      });
    });
  }

  const s0 = getState();
  container.innerHTML = `
    ${header(
      t('nav.life'),
      t('life.nearby.title'),
      t('life.nearby.subtitle'),
      `
        <button type="button" class="btn btn-sm btn-secondary" id="fav-filter-btn">♥ ${escapeHtml(t('life.nearby.savedFilter'))} (${s0.favoritesPlaces.length})</button>
        <button type="button" class="btn btn-sm btn-indigo" id="go-map-btn">${escapeHtml(t('life.nearby.viewMap'))}</button>
      `
    )}
    <div class="toolbar">
      <div class="search-box">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input id="pl-search" type="search" placeholder="${escapeHtml(t('life.nearby.searchPlaceholder'))}" aria-label="${escapeHtml(t('common.search'))}" value="${escapeHtml(q)}" />
      </div>
      <select id="pl-district" class="select" style="width:auto;min-width:170px" aria-label="${escapeHtml(t('life.nearby.districtAll'))}">
        ${districts.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d === '__all__' ? t('life.nearby.districtAll') : d)}</option>`).join('')}
      </select>
      <button type="button" class="btn btn-sm btn-secondary" id="pl-gps-btn">📍 ${escapeHtml(t('life.nearby.gpsSort'))}</button>
    </div>
    <div class="chip-bar" id="pl-cat-bar"></div>
    <div class="grid-2" id="pl-results"></div>
  `;

  container.querySelector('#pl-search').addEventListener('input', (e) => {
    q = e.target.value;
    renderResults();
  });
  container.querySelector('#pl-district').addEventListener('change', (e) => {
    activeDistrict = e.target.value;
    renderResults();
  });
  container.querySelector('#fav-filter-btn').addEventListener('click', () => {
    onlyFav = !onlyFav;
    updateFavFilterBtn();
    renderResults();
  });
  container.querySelector('#go-map-btn').addEventListener('click', () => navigate('life-map'));

  const gpsBtn = container.querySelector('#pl-gps-btn');
  gpsBtn.addEventListener('click', async () => {
    if (gpsBusy) return;
    gpsBusy = true;
    gpsBtn.disabled = true;
    gpsBtn.textContent = `⏳ ${t('life.nearby.gpsLocating')}`;
    try {
      const pos = await getCurrentPosition();
      if (!alive) return;
      userCoords = { lat: pos.lat, lng: pos.lng };
      activeDistrict = '__all__';
      const distSelect = container.querySelector('#pl-district');
      if (distSelect) distSelect.value = '__all__';
      toast(t('life.nearby.gpsSuccess'), 'success');
      renderResults();
    } catch {
      if (!alive) return;
      toast(t('life.nearby.gpsError'), 'error');
    } finally {
      if (alive) {
        gpsBusy = false;
        gpsBtn.disabled = false;
        gpsBtn.textContent = `📍 ${t('life.nearby.gpsSort')}`;
      }
    }
  });

  renderCatChips();
  renderResults();

  return () => {
    alive = false;
  };
}

// 2. Interactive Multi-City Map (Pointer Events pan + 2-finger pinch-zoom)
export function renderMap(container, _navigate, params = {}) {
  const paramPlace = PLACES.find((p) => p.id === params.focusPlace);
  const initialCityId = MAP_CITIES.some((c) => c.id === params.focusCity)
    ? params.focusCity
    : (paramPlace && MAP_CITIES.some((c) => c.id === paramPlace.cityId) ? paramPlace.cityId : 'tokyo');

  let cityId = initialCityId;
  let activeLayer = '__all__';
  let zoom = 1;
  let panX = 0;
  let panY = 0;

  let selected = (paramPlace && paramPlace.cityId === cityId)
    ? paramPlace
    : (PLACES.find((p) => p.cityId === cityId) || PLACES[0]);

  const catLabels = buildCategoryLabelMap();
  const layers = ['__all__', ...catLabels.keys()];

  const clampZoom = (z) => Math.min(3, Math.max(0.6, Number(z.toFixed(3))));
  const activePointers = new Map();
  let panAnchor = null;
  let pinchAnchor = null;
  let pointerMoved = 0;

  function getActiveCity() {
    return MAP_CITIES.find((c) => c.id === cityId) || MAP_CITIES[0];
  }

  function getCityPlaces() {
    return PLACES.filter((p) => p.cityId === cityId);
  }

  function getVisiblePlaces() {
    return getCityPlaces().filter((p) => activeLayer === '__all__' || p.category === activeLayer);
  }

  function applyViewportTransform() {
    const vp = container.querySelector('#map-viewport');
    if (vp) {
      vp.setAttribute('transform', `translate(${panX.toFixed(1)} ${panY.toFixed(1)}) scale(${zoom})`);
    }
  }

  function buildCityTerrainSvg(city) {
    if (city.id === 'tokyo') {
      return `
        <rect x="-250" y="-250" width="1400" height="980" fill="#F1EFEA"/>
        <path d="M-80 385 Q220 340 440 420 T980 360 L980 540 L-80 540 Z" fill="#D8E6EE"/>
        <path d="M680 -30 Q720 140 700 280 T760 540" stroke="#C8DDE9" stroke-width="26" fill="none"/>
        <rect x="200" y="275" width="76" height="58" rx="10" fill="#D9E6D6"/>
        <text x="238" y="308" font-size="11" fill="#466842" text-anchor="middle" font-weight="600">Yoyogi</text>
        <rect x="440" y="205" width="110" height="86" rx="14" fill="#D9E6D6"/>
        <text x="495" y="252" font-size="11" fill="#466842" text-anchor="middle" font-weight="600">皇居</text>
        <rect x="640" y="88" width="60" height="44" rx="8" fill="#D9E6D6"/>
        <path d="M80 235 L820 265 M320 40 L280 440 M580 50 L605 440 M180 120 L740 160" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>
        <path d="M350 110 C470 70, 590 95, 620 130 C645 160, 635 230, 605 268 C580 340, 540 390, 495 400 C400 420, 310 400, 280 360 C255 320, 260 270, 290 235 C305 180, 315 130, 350 110 Z" fill="none" stroke="${escapeHtml(city.lineColor)}" stroke-width="5" stroke-dasharray="10 4"/>
      `;
    }

    const pts = city.stations.map((st) => `${st.x},${st.y}`).join(' ');
    const extraLoop = city.id === 'osaka'
      ? `<path d="M430 165 Q530 140 610 195 Q640 310 560 380 Q470 400 390 300 Q370 210 430 165 Z" fill="none" stroke="#D97706" stroke-width="3.5" stroke-dasharray="8 4" opacity="0.8"/>`
      : '';
    return `
      <rect x="-250" y="-250" width="1400" height="980" fill="#F1EFEA"/>
      <path d="M-80 415 Q260 375 510 430 T980 390 L980 560 L-80 560 Z" fill="#D8E6EE"/>
      <rect x="130" y="95" width="90" height="58" rx="12" fill="#D9E6D6"/>
      <rect x="650" y="130" width="95" height="62" rx="12" fill="#D9E6D6"/>
      <path d="M60 245 L840 245 M435 40 L435 440" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>
      ${extraLoop}
      <polyline points="${pts}" fill="none" stroke="${escapeHtml(city.lineColor)}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="10 4"/>
    `;
  }

  function renderCityChips() {
    const bar = container.querySelector('#map-city-bar');
    if (!bar) return;
    bar.innerHTML = MAP_CITIES.map((c) => `
      <button type="button" class="chip ${c.id === cityId ? 'active' : ''}" data-city-id="${escapeHtml(c.id)}">
        ${escapeHtml(c.name)} <span class="jp" style="opacity:0.75">(${escapeHtml(c.jp)})</span>
      </button>
    `).join('');
    bar.querySelectorAll('[data-city-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cityId = btn.dataset.cityId;
        zoom = 1;
        panX = 0;
        panY = 0;
        const vis = getVisiblePlaces();
        selected = vis[0] || getCityPlaces()[0] || null;
        renderCityChips();
        renderMapContent();
      });
    });
  }

  function renderLayerChips() {
    const bar = container.querySelector('#map-layer-bar');
    if (!bar) return;
    bar.innerHTML = layers.map((l) => {
      const label = l === '__all__' ? t('common.all') : (catLabels.get(l) || l);
      return `<button type="button" class="chip ${l === activeLayer ? 'active' : ''}" data-layer="${escapeHtml(l)}">${escapeHtml(label)}</button>`;
    }).join('');
    bar.querySelectorAll('[data-layer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeLayer = btn.dataset.layer;
        const vis = getVisiblePlaces();
        if (vis.length && (!selected || !vis.some((p) => p.id === selected.id))) {
          selected = vis[0];
        }
        renderLayerChips();
        renderMapContent();
      });
    });
  }

  function renderMapContent() {
    const city = getActiveCity();
    const visiblePlaces = getVisiblePlaces();
    const svg = container.querySelector('#jp-map-svg');
    const vp = container.querySelector('#map-viewport');
    const legend = container.querySelector('#map-legend');
    const sidebar = container.querySelector('#map-sidebar');

    if (svg) svg.setAttribute('aria-label', `${t('life.map.title')} — ${city.name}`);

    if (vp) {
      vp.innerHTML = `
        ${buildCityTerrainSvg(city)}
        ${city.stations.map((st) => `
          <g transform="translate(${st.x}, ${st.y})">
            <rect x="-7" y="-7" width="14" height="14" rx="3" fill="#fff" stroke="#1C1A17" stroke-width="2.5"/>
            <text y="22" font-size="11.5" font-weight="700" fill="#1C1A17" text-anchor="middle">${escapeHtml(st.name)}</text>
            <text y="34" font-size="9.5" fill="#676056" text-anchor="middle">${escapeHtml(st.jp)}</text>
          </g>
        `).join('')}
        ${visiblePlaces.map((p) => {
          const isSel = selected?.id === p.id;
          const col = CAT_COLORS[p.category] || '#C43A2B';
          const shortName = locField(p, 'name');
          const label = shortName.length > 26 ? `${shortName.slice(0, 25)}…` : shortName;
          return `
            <g class="map-pin" data-pid="${escapeHtml(p.id)}" transform="translate(${p.mapX}, ${p.mapY})" style="cursor:pointer" role="button" tabindex="0" aria-label="${escapeHtml(shortName)}">
              ${isSel ? `<circle r="19" fill="${col}" opacity="0.22"/>` : ''}
              <circle r="${isSel ? 11 : 8}" fill="${col}" stroke="#fff" stroke-width="2.5"/>
              ${isSel ? `<text y="-16" font-size="11" font-weight="700" fill="#1C1A17" text-anchor="middle" style="paint-order:stroke;stroke:#F1EFEA;stroke-width:4px;stroke-linejoin:round">${escapeHtml(label)}</text>` : ''}
            </g>
          `;
        }).join('')}
      `;
      applyViewportTransform();

      vp.querySelectorAll('.map-pin').forEach((pin) => {
        pin.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const p = PLACES.find((x) => x.id === pin.dataset.pid);
            if (p) {
              selected = p;
              renderMapContent();
            }
          }
        });
      });
    }

    if (legend) {
      legend.innerHTML = `
        <span><strong style="color:${escapeHtml(city.lineColor)}">●</strong> ${escapeHtml(city.lineName)}</span>
        <span><strong style="color:#C43A2B">●</strong> ${escapeHtml(t('life.map.legendHealth'))}</span>
        <span><strong style="color:#2B6A4E">●</strong> ${escapeHtml(t('life.map.legendMarket'))}</span>
        <span><strong style="color:#1F3B5C">●</strong> ${escapeHtml(t('life.map.legendAdmin'))}</span>
      `;
    }

    if (sidebar) {
      const sel = selected && selected.cityId === cityId ? selected : visiblePlaces[0] || null;
      const walkMin = sel ? Math.max(3, Math.round((Number(sel.distance) || 0.5) * 12)) : 0;
      sidebar.innerHTML = sel ? `
        <div>
          <span class="tag tag-indigo">${escapeHtml(locField(sel, 'category'))}</span>
          <h3 style="margin:8px 0 4px;font-size:17px">${escapeHtml(locField(sel, 'name'))}</h3>
          <div class="text-xs text-muted jp">${escapeHtml(sel.address)}</div>
        </div>
        <div style="font-size:13px;color:var(--ink-secondary)">${escapeHtml(locField(sel, 'note'))}</div>
        <div class="grid-2">
          <div style="padding:10px;border-radius:8px;background:var(--bg)">
            <div class="text-xs text-muted">${escapeHtml(t('life.map.distance'))}</div>
            <strong class="mono">${escapeHtml(sel.distance)} km</strong>
          </div>
          <div style="padding:10px;border-radius:8px;background:var(--bg)">
            <div class="text-xs text-muted">${escapeHtml(t('life.transit.duration'))}</div>
            <strong class="mono" style="font-size:12.5px">${escapeHtml(t('life.map.walkingEst', { minutes: walkMin }))}</strong>
          </div>
        </div>
        <div class="text-xs text-muted">${escapeHtml(t('life.nearby.hours'))}: <strong>${escapeHtml(locField(sel, 'hours'))}</strong></div>
        <div class="stack" style="gap:8px">
          <button type="button" class="btn btn-primary btn-sm" id="map-open-gmaps">${escapeHtml(t('life.map.openMaps'))}</button>
          <button type="button" class="btn btn-secondary btn-sm" id="copy-addr-btn">${escapeHtml(t('life.map.copyAddr'))}</button>
        </div>
        <hr class="divider" style="margin:6px 0"/>
        <div class="text-xs fw-700 text-muted">${escapeHtml(t('life.map.otherPlaces'))} (${visiblePlaces.length})</div>
        <div class="stack" style="gap:6px;max-height:170px;overflow-y:auto">
          ${visiblePlaces.length ? visiblePlaces.map((p) => `
            <button type="button" class="btn btn-ghost btn-xs" style="justify-content:space-between;text-align:left;padding:7px 8px;${p.id === sel.id ? 'background:var(--torii-soft);color:var(--torii)' : ''}" data-pick="${escapeHtml(p.id)}">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(locField(p, 'name'))}</span>
              <span class="mono text-muted">${escapeHtml(p.distance)}km</span>
            </button>
          `).join('') : `<div class="text-xs text-muted">${escapeHtml(t('life.nearby.noResults'))}</div>`}
        </div>
      ` : `<div class="empty-state">${escapeHtml(t('life.nearby.noResults'))}</div>`;

      sidebar.querySelector('#map-open-gmaps')?.addEventListener('click', () => {
        if (!sel) return;
        openExternalMaps({
          lat: sel.lat,
          lng: sel.lng,
          label: locField(sel, 'name'),
          address: sel.address,
        });
      });

      sidebar.querySelector('#copy-addr-btn')?.addEventListener('click', () => {
        if (!sel) return;
        copyTextSafe(sel.address).then(() => {
          toast(`${t('life.map.addrCopied')}: ${sel.address}`, 'success');
        });
      });

      sidebar.querySelectorAll('[data-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = PLACES.find((x) => x.id === btn.dataset.pick);
          if (p) {
            selected = p;
            renderMapContent();
          }
        });
      });
    }
  }

  const isEn = getLocale() !== 'vi';
  container.innerHTML = `
    ${header(
      t('nav.life'),
      t('life.map.title'),
      t('life.map.subtitle'),
      `
        <button type="button" class="btn btn-secondary btn-sm" id="map-gps-btn">📍 ${isEn ? 'My location' : 'Vị trí của tôi'}</button>
        <button type="button" class="btn btn-primary btn-sm" id="map-mode-toggle">🗺️ OpenStreetMap</button>
      `
    )}
    <div class="chip-bar" id="map-city-bar" aria-label="${escapeHtml(t('life.map.cityLabel'))}"></div>
    <div class="chip-bar" id="map-layer-bar"></div>
    <div class="grid-sidebar-right">
      <div class="map-container">
        <div id="leaflet-map-host" class="hidden" style="width:100%;height:480px;border-radius:12px;z-index:1"></div>
        <svg id="jp-map-svg" class="map-svg" viewBox="0 0 900 480" role="img" aria-label="${escapeHtml(t('life.map.title'))}">
          <g id="map-viewport" transform="translate(0 0) scale(1)"></g>
        </svg>
        <div class="map-controls" id="svg-map-controls">
          <button type="button" class="map-ctrl-btn" id="map-zoom-in" aria-label="${escapeHtml(t('life.map.zoomIn'))}" title="${escapeHtml(t('life.map.zoomIn'))}">+</button>
          <button type="button" class="map-ctrl-btn" id="map-zoom-out" aria-label="${escapeHtml(t('life.map.zoomOut'))}" title="${escapeHtml(t('life.map.zoomOut'))}">−</button>
          <button type="button" class="map-ctrl-btn" id="map-reset" aria-label="${escapeHtml(t('life.map.reset'))}" title="${escapeHtml(t('life.map.reset'))}" style="font-size:13px">↺</button>
        </div>
        <div class="map-legend" id="map-legend"></div>
      </div>
      <aside class="card stack" id="map-sidebar"></aside>
    </div>
  `;

  const svg = container.querySelector('#jp-map-svg');

  const onZoomIn = () => {
    zoom = clampZoom(zoom + 0.25);
    applyViewportTransform();
  };
  const onZoomOut = () => {
    zoom = clampZoom(zoom - 0.25);
    applyViewportTransform();
  };
  const onReset = () => {
    zoom = 1;
    panX = 0;
    panY = 0;
    applyViewportTransform();
  };

  container.querySelector('#map-zoom-in').addEventListener('click', onZoomIn);
  container.querySelector('#map-zoom-out').addEventListener('click', onZoomOut);
  container.querySelector('#map-reset').addEventListener('click', onReset);

  const getSvgScale = () => {
    const rect = svg.getBoundingClientRect();
    return {
      rect,
      sx: rect.width > 0 ? 900 / rect.width : 1,
      sy: rect.height > 0 ? 480 / rect.height : 1,
    };
  };

  const onPointerDown = (e) => {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    svg.setPointerCapture?.(e.pointerId);

    if (activePointers.size === 1) {
      pointerMoved = 0;
      panAnchor = { x: e.clientX, y: e.clientY, panX, panY };
      pinchAnchor = null;
    } else if (activePointers.size === 2) {
      const [p1, p2] = Array.from(activePointers.values());
      pinchAnchor = {
        dist: Math.hypot(p2.x - p1.x, p2.y - p1.y),
        zoom,
        panX,
        panY,
      };
      panAnchor = null;
    }
  };

  const onPointerMove = (e) => {
    if (!activePointers.has(e.pointerId)) return;
    const prev = activePointers.get(e.pointerId);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 1 && panAnchor) {
      const dxClient = e.clientX - panAnchor.x;
      const dyClient = e.clientY - panAnchor.y;
      pointerMoved = Math.max(pointerMoved, Math.hypot(e.clientX - prev.x, e.clientY - prev.y), Math.hypot(dxClient, dyClient));
      const { sx, sy } = getSvgScale();
      panX = panAnchor.panX + dxClient * sx;
      panY = panAnchor.panY + dyClient * sy;
      applyViewportTransform();
    } else if (activePointers.size === 2 && pinchAnchor && pinchAnchor.dist > 1) {
      const [p1, p2] = Array.from(activePointers.values());
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      const { rect, sx, sy } = getSvgScale();
      const midSvgX = (midX - rect.left) * sx;
      const midSvgY = (midY - rect.top) * sy;
      const nextZoom = clampZoom(pinchAnchor.zoom * (dist / pinchAnchor.dist));
      const ratio = nextZoom / pinchAnchor.zoom;
      panX = midSvgX - (midSvgX - pinchAnchor.panX) * ratio;
      panY = midSvgY - (midSvgY - pinchAnchor.panY) * ratio;
      zoom = nextZoom;
      pointerMoved = 20;
      applyViewportTransform();
    }
  };

  const onPointerEnd = (e) => {
    const wasSingle = activePointers.size === 1;
    activePointers.delete(e.pointerId);
    try {
      svg.releasePointerCapture?.(e.pointerId);
    } catch {
      // ignore if capture was not active
    }

    if (wasSingle && pointerMoved < 6) {
      const targetPin = document.elementFromPoint?.(e.clientX, e.clientY)?.closest?.('.map-pin') || e.target?.closest?.('.map-pin');
      if (targetPin && targetPin.dataset.pid) {
        const picked = PLACES.find((x) => x.id === targetPin.dataset.pid);
        if (picked) {
          selected = picked;
          renderMapContent();
        }
      }
    }

    if (activePointers.size === 1) {
      const [remaining] = Array.from(activePointers.values());
      panAnchor = { x: remaining.x, y: remaining.y, panX, panY };
      pinchAnchor = null;
    } else if (activePointers.size === 0) {
      panAnchor = null;
      pinchAnchor = null;
    }
  };

  const onWheel = (e) => {
    e.preventDefault();
    const { rect, sx, sy } = getSvgScale();
    const mx = (e.clientX - rect.left) * sx;
    const my = (e.clientY - rect.top) * sy;
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    const nextZoom = clampZoom(zoom * factor);
    const ratio = nextZoom / zoom;
    panX = mx - (mx - panX) * ratio;
    panY = my - (my - panY) * ratio;
    zoom = nextZoom;
    applyViewportTransform();
  };

  svg.addEventListener('pointerdown', onPointerDown);
  svg.addEventListener('pointermove', onPointerMove);
  svg.addEventListener('pointerup', onPointerEnd);
  svg.addEventListener('pointercancel', onPointerEnd);
  svg.addEventListener('wheel', onWheel, { passive: false });

  let leafletMap = null;
  let leafletMarkers = [];
  let userMarker = null;
  let osmMode = false;

  const leafletHost = container.querySelector('#leaflet-map-host');
  const svgControls = container.querySelector('#svg-map-controls');
  const modeBtn = container.querySelector('#map-mode-toggle');
  const gpsBtn = container.querySelector('#map-gps-btn');

  function syncLeafletMarkers(centerToCity = false) {
    if (!leafletMap || !window.L) return;
    leafletMarkers.forEach((m) => leafletMap.removeLayer(m));
    leafletMarkers = [];
    const city = getActiveCity();
    if (centerToCity && Number.isFinite(city.lat) && Number.isFinite(city.lng)) {
      leafletMap.setView([city.lat, city.lng], 13);
    }
    getVisiblePlaces().forEach((p) => {
      if (!Number.isFinite(p.lat) || !Number.isFinite(p.lng)) return;
      const isSel = selected?.id === p.id;
      const col = CAT_COLORS[p.category] || '#C43A2B';
      const marker = window.L.circleMarker([p.lat, p.lng], {
        radius: isSel ? 10 : 7,
        color: '#FFFFFF',
        weight: 2,
        fillColor: col,
        fillOpacity: 0.95,
      }).addTo(leafletMap);
      marker.bindTooltip(escapeHtml(locField(p, 'name')));
      marker.on('click', () => {
        selected = p;
        renderMapContent();
        syncLeafletMarkers(false);
      });
      leafletMarkers.push(marker);
    });
  }

  async function enableOsmMode() {
    if (!leafletHost) return;
    if (modeBtn) modeBtn.disabled = true;
    try {
      const L = await loadLeaflet();
      leafletHost.classList.remove('hidden');
      svg.classList.add('hidden');
      svgControls?.classList.add('hidden');
      osmMode = true;
      if (modeBtn) modeBtn.textContent = isEn ? '📐 Offline SVG' : '📐 Bản đồ SVG';
      const city = getActiveCity();
      if (!leafletMap) {
        leafletMap = L.map(leafletHost).setView([city.lat || 35.6812, city.lng || 139.7671], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap',
        }).addTo(leafletMap);
      }
      setTimeout(() => leafletMap?.invalidateSize(), 60);
      syncLeafletMarkers(true);
    } catch {
      toast(isEn ? 'OpenStreetMap unavailable offline — using SVG map' : 'Không tải được OpenStreetMap (offline) — dùng bản đồ SVG', 'warning');
      osmMode = false;
    } finally {
      if (modeBtn) modeBtn.disabled = false;
    }
  }

  modeBtn?.addEventListener('click', () => {
    if (osmMode) {
      osmMode = false;
      leafletHost?.classList.add('hidden');
      svg.classList.remove('hidden');
      svgControls?.classList.remove('hidden');
      if (modeBtn) modeBtn.textContent = '🗺️ OpenStreetMap';
    } else {
      enableOsmMode();
    }
  });

  gpsBtn?.addEventListener('click', async () => {
    gpsBtn.disabled = true;
    try {
      const coords = await getCurrentPosition();
      if (!coords || !Number.isFinite(coords.lat) || !Number.isFinite(coords.lng)) {
        toast(isEn ? 'Unable to get GPS location' : 'Không lấy được vị trí GPS', 'warning');
        return;
      }
      const nearest = findNearestItem(MAP_CITIES, coords);
      if (nearest.item) {
        cityId = nearest.item.id;
        renderCityChips();
        renderMapContent();
      }
      if (!osmMode) await enableOsmMode();
      if (leafletMap && window.L) {
        leafletMap.setView([coords.lat, coords.lng], 15);
        if (userMarker) leafletMap.removeLayer(userMarker);
        userMarker = window.L.circleMarker([coords.lat, coords.lng], {
          radius: 9,
          color: '#FFFFFF',
          weight: 3,
          fillColor: '#2563EB',
          fillOpacity: 1,
        }).addTo(leafletMap).bindPopup(isEn ? 'You are here' : 'Vị trí của bạn').openPopup();
      }
      toast(isEn ? 'Centered on your location' : 'Đã định vị khu vực của bạn', 'success');
    } catch {
      toast(isEn ? 'Location permission denied or unavailable' : 'Không có quyền truy cập GPS', 'warning');
    } finally {
      gpsBtn.disabled = false;
    }
  });

  const origRenderMapContent = renderMapContent;
  const wrappedSync = () => {
    origRenderMapContent();
    if (osmMode) syncLeafletMarkers(false);
  };
  container.querySelector('#map-city-bar')?.addEventListener('click', () => {
    if (osmMode) setTimeout(() => syncLeafletMarkers(true), 0);
  });
  container.querySelector('#map-layer-bar')?.addEventListener('click', () => {
    if (osmMode) setTimeout(() => syncLeafletMarkers(false), 0);
  });

  renderCityChips();
  renderLayerChips();
  wrappedSync();

  return () => {
    activePointers.clear();
    svg.removeEventListener('pointerdown', onPointerDown);
    svg.removeEventListener('pointermove', onPointerMove);
    svg.removeEventListener('pointerup', onPointerEnd);
    svg.removeEventListener('pointercancel', onPointerEnd);
    svg.removeEventListener('wheel', onWheel);
    if (leafletMap) {
      leafletMap.remove();
      leafletMap = null;
    }
  };
}

// 3. Weather (Live Open-Meteo + cache + GPS nearest city)
export function renderWeather(container) {
  let alive = true;
  let cityId = WEATHER_CITIES[0].id;
  let currentData = WEATHER_CITIES[0];
  let source = 'offline';
  let updatedAt = null;
  let activeReq = 0;

  const wxSourceLabels = {
    live: t('life.weather.liveSource'),
    cache: t('life.weather.cacheSource'),
    offline: t('life.weather.offlineSource'),
  };

  function renderChips() {
    const bar = container.querySelector('#wx-city-bar');
    if (!bar) return;
    bar.innerHTML = WEATHER_CITIES.map((x) => `
      <button type="button" class="chip ${x.id === cityId ? 'active' : ''}" data-city="${escapeHtml(x.id)}">
        ${escapeHtml(tData(x, 'name'))} <span class="jp" style="opacity:0.75">(${escapeHtml(x.jp)})</span>
      </button>
    `).join('');
    bar.querySelectorAll('[data-city]').forEach((b) => {
      b.addEventListener('click', () => loadCity(b.dataset.city, false));
    });
  }

  function renderBody() {
    const body = container.querySelector('#wx-body');
    const statusEl = container.querySelector('#wx-status');
    if (!body) return;

    const c = currentData;
    if (statusEl) {
      const updated = updatedAt ? ` · ${t('common.updatedAt', { time: formatUpdatedClock(updatedAt) })}` : '';
      statusEl.innerHTML = `${sourcePillHtml(source, wxSourceLabels)}${updated ? `<span class="text-xs text-muted">${escapeHtml(updated)}</span>` : ''}`;
    }

    const hourly = Array.isArray(c.hourly) && c.hourly.length >= 2 ? c.hourly : [c.temp, c.temp];
    const hours = Array.isArray(c.hours) && c.hours.length === hourly.length ? c.hours : hourly.map((_, i) => `${i}:00`);
    const minT = Math.min(...hourly) - 2;
    const maxT = Math.max(...hourly) + 2;
    const w = 640;
    const h = 152;
    const pad = 28;
    const pts = hourly.map((temp, i) => {
      const x = pad + (i * (w - pad * 2)) / Math.max(1, hourly.length - 1);
      const y = h - pad - ((temp - minT) / Math.max(1, maxT - minT)) * (h - pad * 2);
      return [x, y, temp, hours[i]];
    });
    const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

    body.innerHTML = `
      <div class="grid-sidebar-right mb-3">
        <div class="card">
          <div class="row-between" style="flex-wrap:wrap;gap:12px">
            <div>
              <div class="text-sm text-muted">${escapeHtml(tData(c, 'name'))} · <span class="jp">${escapeHtml(c.jp)}</span></div>
              <div style="font-size:44px;font-weight:800;letter-spacing:-0.03em;line-height:1.1">${escapeHtml(c.icon)} ${escapeHtml(c.temp)}°C</div>
              <div class="fw-600 mt-1">${escapeHtml(locField(c, 'cond'))}</div>
            </div>
            <div class="stack" style="gap:6px;text-align:right;font-size:13px;color:var(--ink-secondary)">
              <span>${escapeHtml(t('life.weather.feelsLike'))}: <strong>${escapeHtml(c.feels)}°C</strong></span>
              <span>${escapeHtml(t('life.weather.humidity'))}: <strong>${escapeHtml(c.humidity)}%</strong></span>
              <span>${escapeHtml(t('life.weather.wind'))}: <strong>${escapeHtml(c.wind)}</strong></span>
              <span>${escapeHtml(t('life.weather.uv'))}: <strong>${escapeHtml(locField(c, 'uv'))}</strong></span>
            </div>
          </div>
          <hr class="divider"/>
          <div class="text-xs fw-700 text-muted mb-2">${escapeHtml(t('life.weather.hourlyTitle'))}</div>
          <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto" role="img" aria-label="${escapeHtml(t('life.weather.hourlyTitle'))}">
            <path d="${pathD} L${pts[pts.length - 1][0]},${h - pad} L${pts[0][0]},${h - pad} Z" fill="rgba(196,58,43,0.1)"/>
            <path d="${pathD}" fill="none" stroke="#C43A2B" stroke-width="2.5" stroke-linecap="round"/>
            ${pts.map(([x, y, temp, hr]) => `
              <circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="#C43A2B" stroke-width="2"/>
              <text class="dark-chart-label" x="${x}" y="${y - 10}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1C1A17">${escapeHtml(temp)}°</text>
              <text x="${x}" y="${h - 6}" text-anchor="middle" font-size="11" fill="#70685E">${escapeHtml(hr)}</text>
            `).join('')}
          </svg>
        </div>
        <div class="card stack">
          <h3 style="margin:0;font-size:15px">${escapeHtml(t('life.weather.indicesTitle'))}</h3>
          <div style="padding:10px 12px;border-radius:8px;background:var(--bg)">
            <div class="text-xs text-muted">${escapeHtml(t('life.weather.umbrella'))}</div>
            <strong>${escapeHtml(locField(c, 'umbrella'))}</strong>
          </div>
          <div style="padding:10px 12px;border-radius:8px;background:var(--bg)">
            <div class="text-xs text-muted">${escapeHtml(t('life.weather.laundry'))}</div>
            <strong>${escapeHtml(locField(c, 'laundry'))}</strong>
          </div>
          <div style="padding:10px 12px;border-radius:8px;background:var(--bg)">
            <div class="text-xs text-muted">${escapeHtml(t('life.weather.pollen'))} (花粉)</div>
            <strong>${escapeHtml(locField(c, 'pollen'))}</strong>
          </div>
        </div>
      </div>
      <div class="card">
        <h3 style="margin:0 0 12px;font-size:15px">${escapeHtml(t('life.weather.forecast7d'))}</h3>
        <div class="table-wrap" style="border:0">
          <table class="data-table" style="min-width:460px">
            <thead>
              <tr>
                <th>${escapeHtml(t('life.weather.colDay'))}</th>
                <th>${escapeHtml(t('life.weather.colCondition'))}</th>
                <th>${escapeHtml(t('life.weather.colRain'))}</th>
                <th>${escapeHtml(t('life.weather.colTemp'))}</th>
              </tr>
            </thead>
            <tbody>
              ${(c.daily || []).map((d) => {
                const dayName = getLocale() === 'vi' ? formatDayLabel(d.d) : formatDayLabel(d.dEn || d.d);
                return `
                  <tr>
                    <td><strong>${escapeHtml(dayName)}</strong></td>
                    <td>${escapeHtml(d.ic)} ${escapeHtml(locField(d, 'c'))}</td>
                    <td class="mono">${escapeHtml(d.r)}%</td>
                    <td class="mono">${escapeHtml(d.lo)}°C / <strong>${escapeHtml(d.hi)}°C</strong></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  async function loadCity(nextCityId, force = false) {
    const base = WEATHER_CITIES.find((x) => x.id === nextCityId) || WEATHER_CITIES[0];
    cityId = base.id;
    currentData = base;
    source = 'offline';
    updatedAt = null;
    renderChips();
    renderBody();

    const reqId = ++activeReq;
    const refreshBtn = container.querySelector('#wx-refresh');
    if (refreshBtn && force) refreshBtn.disabled = true;
    try {
      const res = await fetchLiveWeather(base, { force });
      if (!alive || reqId !== activeReq) return;
      if (res?.data) currentData = res.data;
      source = res?.source || 'offline';
      updatedAt = res?.updatedAt || null;
      renderBody();
    } catch {
      // keep fallback rendered
    } finally {
      if (alive && refreshBtn) refreshBtn.disabled = false;
    }
  }

  container.innerHTML = `
    ${header(
      t('nav.life'),
      t('life.weather.title'),
      t('life.weather.subtitle'),
      `
        <button type="button" class="btn btn-sm btn-secondary" id="wx-gps">📍 ${escapeHtml(t('life.weather.useGps'))}</button>
        <button type="button" class="btn btn-sm btn-indigo" id="wx-refresh">↻ ${escapeHtml(t('common.refresh'))}</button>
      `
    )}
    <div class="row-between mb-2" style="flex-wrap:wrap;gap:8px;align-items:center">
      <div class="chip-bar" id="wx-city-bar" style="margin-bottom:0"></div>
      <div class="row" id="wx-status" style="gap:8px;align-items:center"></div>
    </div>
    <div id="wx-body"></div>
  `;

  container.querySelector('#wx-refresh').addEventListener('click', () => loadCity(cityId, true));
  container.querySelector('#wx-gps').addEventListener('click', async () => {
    const btn = container.querySelector('#wx-gps');
    if (btn) btn.disabled = true;
    try {
      const pos = await getCurrentPosition();
      if (!alive) return;
      const nearest = findNearestItem(WEATHER_CITIES, pos);
      if (nearest.item) {
        toast(`${tData(nearest.item, 'name')} (${formatDistanceKm(nearest.distKm)})`, 'success');
        loadCity(nearest.item.id, false);
      }
    } catch {
      if (alive) toast(t('life.nearby.gpsError'), 'error');
    } finally {
      if (alive && btn) btn.disabled = false;
    }
  });

  loadCity(cityId, false);

  return () => {
    alive = false;
  };
}

// 4. Transit & Rail Route Finder
export function renderTransit(container) {
  let from = 'Shinjuku';
  let to = 'Tokyo';

  function renderResults() {
    const el = container.querySelector('#tr-results');
    if (!el) return;
    const result = calcTransitRoutes(from, to);

    if (result.same) {
      el.innerHTML = `<div class="tag tag-amber">${escapeHtml(t('life.transit.sameStation'))}</div>`;
      return;
    }

    el.innerHTML = `
      <div class="grid-2">
        ${result.routes.map((r) => {
          const tagLabel = t(`life.transit.${r.tagKey || 'fastest'}`);
          return `
            <div style="padding:14px;border:1px solid var(--border);border-radius:10px;background:var(--surface-warm)">
              <div class="row-between mb-1">
                <span class="tag tag-indigo">${escapeHtml(tagLabel)}</span>
                <strong class="mono" style="font-size:16px">¥${Number(r.fare).toLocaleString('en-US')}</strong>
              </div>
              <div class="fw-700">${escapeHtml(from)} → ${escapeHtml(to)}</div>
              <div class="text-sm text-muted mt-1">${escapeHtml(r.line)}</div>
              <div class="text-xs text-muted mt-1">
                ${escapeHtml(t('life.transit.duration'))}: <strong>${escapeHtml(r.mins)} ${escapeHtml(t('common.minutes'))}</strong> ·
                ${escapeHtml(t('life.transit.transfers'))}: <strong>${escapeHtml(r.transfers)}</strong>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  const optionsHtml = TRANSIT_HUBS.map((hub) => `
    <option value="${escapeHtml(hub.id)}">${escapeHtml(hub.id)} (${escapeHtml(hub.jp)})</option>
  `).join('');

  container.innerHTML = `
    ${header(t('nav.life'), t('life.transit.title'), t('life.transit.subtitle'))}
    <div class="card mb-3">
      <div class="grid-3" style="align-items:end">
        <div class="field">
          <label for="tr-from">${escapeHtml(t('life.transit.from'))}</label>
          <select id="tr-from" class="select">${optionsHtml}</select>
        </div>
        <div class="field">
          <label for="tr-to">${escapeHtml(t('life.transit.to'))}</label>
          <select id="tr-to" class="select">${optionsHtml}</select>
        </div>
        <div class="row">
          <button type="button" class="btn btn-primary" id="tr-search" style="flex:1">${escapeHtml(t('life.transit.searchBtn'))}</button>
          <button type="button" class="btn btn-secondary" id="tr-swap" title="${escapeHtml(t('life.transit.swapBtn'))}" aria-label="${escapeHtml(t('life.transit.swapBtn'))}">⇄</button>
        </div>
      </div>
      <div class="mt-3" id="tr-results"></div>
    </div>
    <div class="grid-sidebar-right">
      <div class="card">
        <h3 style="margin:0 0 12px;font-size:15px">${escapeHtml(t('life.transit.lineStatusTitle'))}</h3>
        <div class="stack" style="gap:10px">
          ${TRANSIT_LINES.map((l) => {
            const isNormal = l.statusKey === 'normal';
            const statusText = isNormal ? t('status.normal') : t('status.minorDelay');
            return `
              <div class="row-between" style="padding:10px 12px;border:1px solid var(--border);border-radius:8px;gap:10px;flex-wrap:wrap">
                <div class="row" style="min-width:0;flex:1">
                  <span style="width:10px;height:28px;border-radius:4px;background:${escapeHtml(l.color)};flex-shrink:0"></span>
                  <div style="min-width:0">
                    <div class="fw-700">${escapeHtml(l.name)} <span class="text-xs text-muted jp">${escapeHtml(l.jp)}</span></div>
                    <div class="text-xs text-muted">${escapeHtml(locField(l, 'note'))}</div>
                  </div>
                </div>
                <span class="tag ${isNormal ? 'tag-matcha' : 'tag-amber'}">${escapeHtml(statusText)}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
      <div class="card stack">
        <h3 style="margin:0;font-size:15px">${escapeHtml(t('life.transit.tipsTitle'))}</h3>
        <ul class="text-sm text-muted" style="margin:0;padding-left:18px;display:grid;gap:8px">
          <li>${escapeHtml(t('life.transit.tip1'))}</li>
          <li>${escapeHtml(t('life.transit.tip2'))}</li>
          <li>${escapeHtml(t('life.transit.tip3'))}</li>
        </ul>
      </div>
    </div>
  `;

  const fromEl = container.querySelector('#tr-from');
  const toEl = container.querySelector('#tr-to');
  fromEl.value = from;
  toEl.value = to;

  fromEl.addEventListener('change', (e) => {
    from = e.target.value;
  });
  toEl.addEventListener('change', (e) => {
    to = e.target.value;
  });
  container.querySelector('#tr-search').addEventListener('click', () => {
    renderResults();
  });
  container.querySelector('#tr-swap').addEventListener('click', () => {
    [from, to] = [to, from];
    fromEl.value = from;
    toEl.value = to;
    renderResults();
  });

  renderResults();
}

// 5. FX Rates & Remittance Comparison (10+ pairs, live API, real-time input without losing focus)
export function renderFx(container) {
  let alive = true;
  const meta = getLocaleMeta(getLocale());
  const defaultCur = meta.currency && Object.prototype.hasOwnProperty.call(FX_BASE_RATES, `JPY_${meta.currency}`)
    ? meta.currency
    : 'VND';

  let amount = 100000;
  let pair = `JPY_${defaultCur}`;
  let rates = { ...FX_BASE_RATES };
  let source = 'offline';
  let updatedAt = null;

  const targetCurrencies = FX_CURRENCIES.filter((c) => c.code !== 'JPY' && Object.prototype.hasOwnProperty.call(FX_BASE_RATES, `JPY_${c.code}`));

  const fxSourceLabels = {
    live: t('life.fx.liveSource'),
    cache: t('life.fx.cacheSource'),
    offline: t('life.fx.offlineSource'),
  };

  function getActiveRateInfo() {
    const [, toCur] = pair.split('_');
    const rate = Number(rates[pair]) || Number(FX_BASE_RATES[pair]) || 1;
    return { fromCur: 'JPY', toCur, rate };
  }

  function renderStatus() {
    const el = container.querySelector('#fx-status');
    if (!el) return;
    const updated = updatedAt ? ` · ${t('common.updatedAt', { time: formatUpdatedClock(updatedAt) })}` : '';
    el.innerHTML = `${sourcePillHtml(source, fxSourceLabels)}${updated ? `<span class="text-xs text-muted">${escapeHtml(updated)}</span>` : ''}`;
  }

  function renderDynamic() {
    const { fromCur, toCur, rate } = getActiveRateInfo();
    const converted = Math.max(0, amount) * rate;
    const locale = getLocale();

    const outEl = container.querySelector('#fx-output');
    if (outEl) {
      const ratio = rate / FX_BASE_RATES.JPY_VND;
      const series = FX_HISTORY_30D.map((v) => v * ratio);
      const minR = Math.min(...series);
      const maxR = Math.max(...series);
      const span = Math.max(minR * 0.002, maxR - minR);
      const lo = minR - span * 0.15;
      const hi = maxR + span * 0.15;
      const w = 600;
      const h = 150;
      const pad = 24;
      const pts = series.map((v, i) => [
        pad + (i * (w - pad * 2)) / Math.max(1, series.length - 1),
        h - pad - ((v - lo) / Math.max(1e-9, hi - lo)) * (h - pad * 2),
      ]);
      const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

      outEl.innerHTML = `
        <div style="padding:16px;border-radius:10px;background:var(--indigo-soft);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px">
          <div>
            <div class="text-xs text-muted">${escapeHtml(t('life.fx.estimatedLabel'))}</div>
            <div class="mono fw-700" style="font-size:28px;color:var(--indigo)">${escapeHtml(formatCurrency(converted, toCur, locale))}</div>
          </div>
          <span class="tag tag-indigo mono">${escapeHtml(t('life.fx.rateTag', { rate: `1 ${fromCur} = ${formatRateValue(rate, toCur)} ${toCur}` }))}</span>
        </div>
        <hr class="divider"/>
        <div class="text-xs fw-700 text-muted mb-1">${escapeHtml(t('life.fx.historyTitle'))} (${escapeHtml(fromCur)}/${escapeHtml(toCur)})</div>
        <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto" role="img" aria-label="${escapeHtml(t('life.fx.historyTitle'))}">
          <path d="${pathD} L${pts[pts.length - 1][0]},${h - pad} L${pts[0][0]},${h - pad} Z" fill="rgba(31,59,92,0.08)"/>
          <path d="${pathD}" fill="none" stroke="#1F3B5C" stroke-width="2.5"/>
          <text x="${pad}" y="${h - 4}" font-size="10.5" fill="#70685E">${escapeHtml(t('life.fx.daysAgo30'))} (${escapeHtml(formatRateValue(series[0], toCur))})</text>
          <text class="dark-chart-label" x="${w - pad}" y="${h - 4}" text-anchor="end" font-size="10.5" fill="#1F3B5C" font-weight="700">${escapeHtml(t('life.fx.now'))} (${escapeHtml(formatRateValue(series[series.length - 1], toCur))})</text>
        </svg>
      `;
    }

    const titleEl = container.querySelector('#fx-providers-title');
    if (titleEl) {
      titleEl.textContent = `${t('life.fx.compareTitle')} (${new Intl.NumberFormat('en-US').format(Math.max(0, amount))} JPY → ${toCur})`;
    }

    const tbody = container.querySelector('#fx-providers-body');
    if (tbody) {
      const supported = FX_PROVIDERS.filter((p) => !Array.isArray(p.currencies) || p.currencies.includes(toCur));
      tbody.innerHTML = supported.length ? supported.map((p) => {
        const spreadPct = Number(p.spreadPct) || 0;
        const effRate = rate * (1 - spreadPct / 100);
        const received = Math.max(0, (Math.max(0, amount) - p.feeYen) * effRate);
        return `
          <tr>
            <td><strong>${escapeHtml(p.name)}</strong><div class="text-xs text-muted">${escapeHtml(locField(p, 'note'))}</div></td>
            <td class="mono">¥${Number(p.feeYen).toLocaleString('en-US')}</td>
            <td class="mono">${escapeHtml(formatRateValue(effRate, toCur))} ${escapeHtml(toCur)}</td>
            <td class="mono fw-700" style="color:var(--matcha)">${escapeHtml(formatCurrency(received, toCur, locale))}</td>
            <td class="text-xs">${escapeHtml(locField(p, 'speed'))}</td>
          </tr>
        `;
      }).join('') : `<tr><td colspan="5" class="text-center text-muted">${escapeHtml(t('common.empty'))}</td></tr>`;
    }
  }

  function renderAlerts() {
    const listEl = container.querySelector('#fx-alerts-list');
    if (!listEl) return;
    const s = getState();
    const alerts = Array.isArray(s.fxAlerts) ? s.fxAlerts : [];
    listEl.innerHTML = alerts.length ? alerts.map((a, i) => {
      const cur = a.currency || 'VND';
      return `
        <div class="row-between text-xs" style="padding:8px 10px;border:1px solid var(--border);border-radius:7px">
          <span class="mono fw-600">1 JPY ≥ ${escapeHtml(a.targetRate)} ${escapeHtml(cur)}</span>
          <button type="button" class="btn btn-ghost btn-xs" data-del-alert="${i}">${escapeHtml(t('common.delete'))}</button>
        </div>
      `;
    }).join('') : `<div class="text-xs text-muted">${escapeHtml(t('common.empty'))}</div>`;

    listEl.querySelectorAll('[data-del-alert]').forEach((b) => {
      b.addEventListener('click', () => {
        updateState((st) => {
          st.fxAlerts.splice(Number(b.dataset.delAlert), 1);
        });
        renderAlerts();
      });
    });
  }

  function syncAlertInputForPair() {
    const { toCur, rate } = getActiveRateInfo();
    const labelEl = container.querySelector('#fx-alert-label');
    const valEl = container.querySelector('#fx-alert-val');
    if (labelEl) labelEl.textContent = `${t('life.fx.alertInputLabel')} (1 JPY → ${toCur})`;
    if (valEl) {
      const suggested = rate * 1.01;
      valEl.step = rate < 0.01 ? '0.00001' : (rate < 0.1 ? '0.0001' : (rate < 10 ? '0.01' : '0.5'));
      valEl.value = formatRateValue(suggested, toCur);
    }
  }

  async function loadFx(force = false) {
    const btn = container.querySelector('#fx-refresh');
    if (btn && force) btn.disabled = true;
    try {
      const res = await fetchLiveFxRates({ force });
      if (!alive) return;
      if (res?.rates && typeof res.rates === 'object') {
        rates = { ...FX_BASE_RATES, ...res.rates };
      }
      source = res?.source || 'offline';
      updatedAt = res?.updatedAt || null;
      renderStatus();
      renderDynamic();
    } catch {
      // keep fallback
    } finally {
      if (alive && btn) btn.disabled = false;
    }
  }

  container.innerHTML = `
    ${header(
      t('nav.life'),
      t('life.fx.title'),
      t('life.fx.subtitle'),
      `<button type="button" class="btn btn-sm btn-indigo" id="fx-refresh">↻ ${escapeHtml(t('common.refresh'))}</button>`
    )}
    <div class="row mb-2" id="fx-status" style="gap:8px;align-items:center"></div>
    <div class="grid-sidebar-right mb-3">
      <div class="card">
        <div class="grid-3 mb-2">
          <div class="field" style="grid-column:span 2">
            <label for="fx-amount">${escapeHtml(t('life.fx.amountLabel'))} (JPY)</label>
            <input id="fx-amount" class="input mono" type="number" min="0" step="1000" value="${amount}" inputmode="decimal" />
          </div>
          <div class="field">
            <label for="fx-pair">${escapeHtml(t('life.fx.pairLabel'))}</label>
            <select id="fx-pair" class="select">
              ${targetCurrencies.map((c) => `
                <option value="JPY_${escapeHtml(c.code)}" ${pair === `JPY_${c.code}` ? 'selected' : ''}>
                  JPY → ${escapeHtml(c.code)} (${escapeHtml(locField(c, 'name'))})
                </option>
              `).join('')}
            </select>
          </div>
        </div>
        <div id="fx-output"></div>
      </div>
      <div class="card stack">
        <h3 style="margin:0;font-size:15px">${escapeHtml(t('life.fx.alertTitle'))}</h3>
        <div class="field">
          <label for="fx-alert-val" id="fx-alert-label">${escapeHtml(t('life.fx.alertInputLabel'))}</label>
          <input id="fx-alert-val" class="input mono" type="number" step="any" inputmode="decimal" />
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="fx-alert-save">${escapeHtml(t('life.fx.saveAlert'))}</button>
        <div class="stack" style="gap:6px" id="fx-alerts-list"></div>
      </div>
    </div>
    <div class="card">
      <h3 style="margin:0 0 12px;font-size:15px" id="fx-providers-title">${escapeHtml(t('life.fx.compareTitle'))}</h3>
      <div class="table-wrap" style="border:0">
        <table class="data-table">
          <thead>
            <tr>
              <th>${escapeHtml(t('life.fx.colProvider'))}</th>
              <th>${escapeHtml(t('life.fx.colFee'))}</th>
              <th>${escapeHtml(t('life.fx.colRate'))}</th>
              <th>${escapeHtml(t('life.fx.colReceived'))}</th>
              <th>${escapeHtml(t('life.fx.colSpeed'))}</th>
            </tr>
          </thead>
          <tbody id="fx-providers-body"></tbody>
        </table>
      </div>
      <div class="data-source-note">ⓘ ${escapeHtml(t('life.fx.refNote'))}</div>
    </div>
  `;

  container.querySelector('#fx-amount').addEventListener('input', (e) => {
    const parsed = Number(e.target.value);
    amount = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    renderDynamic();
  });

  container.querySelector('#fx-pair').addEventListener('change', (e) => {
    pair = e.target.value;
    syncAlertInputForPair();
    renderDynamic();
  });

  container.querySelector('#fx-alert-save').addEventListener('click', () => {
    const val = Number(container.querySelector('#fx-alert-val').value);
    if (!Number.isFinite(val) || val <= 0) return;
    const { toCur } = getActiveRateInfo();
    updateState((st) => {
      st.fxAlerts.push({ pair, currency: toCur, targetRate: val, note: '' });
    });
    toast(t('life.fx.alertSaved', { rate: `${val} ${toCur}` }), 'success');
    renderAlerts();
  });

  container.querySelector('#fx-refresh').addEventListener('click', () => loadFx(true));

  renderStatus();
  syncAlertInputForPair();
  renderDynamic();
  renderAlerts();
  loadFx(false);

  return () => {
    alive = false;
  };
}

// 6. Japan Public Holidays (2026–2028, JST today, tap-to-inspect detail panel)
export function renderHolidays(container) {
  const MIN_YM = 2026 * 12 + 0; // Jan 2026
  const MAX_YM = 2028 * 12 + 11; // Dec 2028
  const todayISO = getJSTTodayISO();
  const nowParts = getJSTDateParts();
  let ym = Math.min(MAX_YM, Math.max(MIN_YM, nowParts.year * 12 + (nowParts.month - 1)));
  let selectedDate = todayISO;
  let view = 'calendar';

  function formatMonthTitle(y, m) {
    const meta = getLocaleMeta(getLocale());
    try {
      return new Intl.DateTimeFormat(meta.htmlLang, { year: 'numeric', month: 'long', timeZone: 'UTC' })
        .format(new Date(Date.UTC(y, m, 15)));
    } catch {
      return `${y}-${String(m + 1).padStart(2, '0')}`;
    }
  }

  function buildDetailHtml(isoDate) {
    const hol = HOLIDAYS_JP.find((h) => h.date === isoDate);
    const isToday = isoDate === todayISO;
    if (!hol) {
      return `
        <div class="cal-detail-panel" id="cal-detail-panel">
          <div class="row" style="gap:8px;align-items:center">
            <span class="cal-detail-date">${escapeHtml(isoDate)}</span>
            ${isToday ? `<span class="tag tag-indigo">${escapeHtml(t('life.holidays.todayBadge'))}</span>` : ''}
          </div>
          <div class="text-sm text-muted">${escapeHtml(t('life.holidays.noHolidayDay'))}</div>
        </div>
      `;
    }
    return `
      <div class="cal-detail-panel" id="cal-detail-panel">
        <div class="row-between" style="flex-wrap:wrap;gap:8px">
          <div class="row" style="gap:8px;align-items:center">
            <span class="cal-detail-date">${escapeHtml(hol.date)}</span>
            ${isToday ? `<span class="tag tag-indigo">${escapeHtml(t('life.holidays.todayBadge'))}</span>` : ''}
          </div>
          <span class="tag ${hol.group === 'Golden Week' || hol.group === 'Silver Week' ? 'tag-torii' : 'tag-indigo'}">${escapeHtml(hol.group)}</span>
        </div>
        <strong>${escapeHtml(locField(hol, 'name'))}</strong>
        <div class="text-xs jp text-muted">${escapeHtml(hol.jp)}</div>
        <div class="text-sm" style="color:var(--ink-secondary)">${escapeHtml(locField(hol, 'note'))}</div>
      </div>
    `;
  }

  function draw() {
    const year = Math.floor(ym / 12);
    const month = ym % 12;
    const firstDow = new Date(Date.UTC(year, month, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

    const cells = [];
    for (let i = 0; i < firstDow; i += 1) cells.push({ empty: true });
    for (let d = 1; d <= daysInMonth; d += 1) {
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const hol = HOLIDAYS_JP.find((h) => h.date === key);
      const dow = new Date(Date.UTC(year, month, d)).getUTCDay();
      cells.push({ d, key, hol, dow, isToday: key === todayISO });
    }

    container.innerHTML = `
      ${header(
        t('nav.life'),
        t('life.holidays.title'),
        `${t('life.holidays.subtitle')} (2026–2028)`,
        `
          <button type="button" class="btn btn-sm ${view === 'calendar' ? 'btn-primary' : 'btn-secondary'}" id="hol-v-cal">${escapeHtml(t('life.holidays.calView'))}</button>
          <button type="button" class="btn btn-sm ${view === 'list' ? 'btn-primary' : 'btn-secondary'}" id="hol-v-list">${escapeHtml(t('life.holidays.listView'))} (${HOLIDAYS_JP.length})</button>
        `
      )}
      ${view === 'calendar' ? `
        <div class="card">
          <div class="row-between mb-3" style="gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-secondary btn-sm" id="hol-prev" ${ym <= MIN_YM ? 'disabled' : ''}>← ${escapeHtml(t('life.holidays.prevMonth'))}</button>
            <h3 style="margin:0;font-size:17px">${escapeHtml(formatMonthTitle(year, month))}</h3>
            <button type="button" class="btn btn-secondary btn-sm" id="hol-next" ${ym >= MAX_YM ? 'disabled' : ''}>${escapeHtml(t('life.holidays.nextMonth'))} →</button>
          </div>
          <div class="cal-grid mb-1">
            ${WEEKDAY_SHORT_INDEX_KEYS.map((k) => `<div class="cal-head">${escapeHtml(t(k))}</div>`).join('')}
          </div>
          <div class="cal-grid">
            ${cells.map((c) => {
              if (c.empty) return '<div class="cal-day muted" aria-hidden="true"></div>';
              const cls = [
                'cal-day',
                c.dow === 0 ? 'sun' : c.dow === 6 ? 'sat' : '',
                c.hol ? 'holiday has-holiday' : '',
                c.isToday ? 'today' : '',
                c.key === selectedDate ? 'selected' : '',
              ].filter(Boolean).join(' ');
              const holName = c.hol ? locField(c.hol, 'name') : '';
              return `
                <button type="button" class="${cls}" data-day="${escapeHtml(c.key)}" aria-pressed="${c.key === selectedDate ? 'true' : 'false'}" aria-label="${escapeHtml(c.key + (holName ? ` — ${holName}` : ''))}">
                  <span class="cal-day-num">${c.d}</span>
                  ${c.hol ? `<span class="cal-badge">${escapeHtml(holName)}</span>` : ''}
                </button>
              `;
            }).join('')}
          </div>
          <div class="text-xs text-muted mt-2">${escapeHtml(t('life.holidays.tapHint'))}</div>
          <div id="cal-detail-host">${buildDetailHtml(selectedDate)}</div>
        </div>
      ` : `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${escapeHtml(t('life.holidays.colDate'))}</th>
                <th>${escapeHtml(t('life.holidays.colName'))}</th>
                <th>${escapeHtml(t('life.holidays.colJa'))}</th>
                <th>${escapeHtml(t('life.holidays.colGroup'))}</th>
                <th>${escapeHtml(t('life.holidays.colNote'))}</th>
              </tr>
            </thead>
            <tbody>
              ${HOLIDAYS_JP.map((h) => `
                <tr>
                  <td class="mono fw-600">${escapeHtml(h.date)}${h.date === todayISO ? ` <span class="tag tag-indigo">${escapeHtml(t('life.holidays.todayBadge'))}</span>` : ''}</td>
                  <td><strong>${escapeHtml(locField(h, 'name'))}</strong></td>
                  <td class="jp">${escapeHtml(h.jp)}</td>
                  <td><span class="tag ${h.group === 'Golden Week' || h.group === 'Silver Week' ? 'tag-torii' : 'tag-indigo'}">${escapeHtml(h.group)}</span></td>
                  <td class="text-xs text-muted">${escapeHtml(locField(h, 'note'))}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    `;

    container.querySelector('#hol-v-cal').addEventListener('click', () => { view = 'calendar'; draw(); });
    container.querySelector('#hol-v-list').addEventListener('click', () => { view = 'list'; draw(); });
    container.querySelector('#hol-prev')?.addEventListener('click', () => {
      if (ym > MIN_YM) {
        ym -= 1;
        draw();
      }
    });
    container.querySelector('#hol-next')?.addEventListener('click', () => {
      if (ym < MAX_YM) {
        ym += 1;
        draw();
      }
    });

    container.querySelectorAll('[data-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedDate = btn.dataset.day;
        container.querySelectorAll('[data-day]').forEach((el) => {
          const isSel = el.dataset.day === selectedDate;
          el.classList.toggle('selected', isSel);
          el.setAttribute('aria-pressed', isSel ? 'true' : 'false');
        });
        const host = container.querySelector('#cal-detail-host');
        if (host) host.innerHTML = buildDetailHtml(selectedDate);
      });
    });
  }

  draw();
}

// 7. Trash Schedule & Sorting Lookup (static shell + partial DOM update + local notifications)
export function renderTrash(container) {
  let q = '';

  function renderSchedule() {
    const wrap = container.querySelector('#trash-schedule-wrap');
    if (!wrap) return;
    const s = getState();
    const ward = TRASH_WARDS.find((w) => w.ward === s.selectedWard) || TRASH_WARDS[0];
    const scheduleObj = locField(ward, 'schedule') || ward.schedule || {};
    const timeText = locField(ward, 'time');
    const bagText = locField(ward, 'bagRule');

    wrap.innerHTML = `
      <div class="text-xs text-muted mb-2" style="display:grid;gap:4px">
        <div>${escapeHtml(t('life.trash.pickupTime'))}: <strong>${escapeHtml(timeText)}</strong></div>
        <div>${escapeHtml(t('life.trash.bagRule'))}: <strong>${escapeHtml(bagText)}</strong></div>
      </div>
      <div class="grid-4" style="grid-template-columns:repeat(auto-fit,minmax(145px,1fr))">
        ${Object.entries(scheduleObj).map(([day, val]) => {
          const on = Array.isArray(s.trashReminders) && s.trashReminders.includes(day);
          const dayLabel = formatDayLabel(day, true);
          const itemsText = Array.isArray(val) ? val.join(', ') : String(val || '');
          const remLabel = on ? t('life.trash.reminderOff') : t('life.trash.reminderOn');
          return `
            <div style="padding:12px;border:1px solid ${on ? 'var(--matcha)' : 'var(--border)'};border-radius:10px;background:${on ? 'var(--matcha-soft)' : 'var(--surface-warm)'}">
              <div class="row-between mb-1">
                <strong class="text-sm">${escapeHtml(dayLabel)}</strong>
                <button type="button" class="btn btn-xs ${on ? 'btn-matcha' : 'btn-ghost'}" data-rem="${escapeHtml(day)}" aria-pressed="${on ? 'true' : 'false'}" aria-label="${escapeHtml(remLabel)}" title="${escapeHtml(remLabel)}">${on ? '🔔' : '🔕'}</button>
              </div>
              <div class="text-xs" style="color:var(--ink-secondary)">${escapeHtml(itemsText)}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    wrap.querySelectorAll('[data-rem]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dayKey = btn.dataset.rem;
        let enabled = false;
        updateState((st) => {
          if (!Array.isArray(st.trashReminders)) st.trashReminders = [];
          const idx = st.trashReminders.indexOf(dayKey);
          if (idx >= 0) {
            st.trashReminders.splice(idx, 1);
            enabled = false;
          } else {
            st.trashReminders.push(dayKey);
            enabled = true;
          }
        });

        const notifId = `trash-${dayKey}`;
        if (enabled) {
          const bodyItems = Array.isArray(scheduleObj[dayKey]) ? scheduleObj[dayKey].join(', ') : '';
          scheduleLocalNotification({
            id: notifId,
            title: `${t('life.trash.title')} — ${formatDayLabel(dayKey, true)}`,
            body: `${locField(ward, 'ward')}: ${bodyItems}`,
            hour: 7,
            minute: 30,
            weekday: WEEKDAY_TO_CAPACITOR_DAY[dayKey] || 2,
          }).catch(() => {});
          toast(t('life.trash.reminderScheduled'), 'success');
        } else {
          cancelLocalNotification(notifId).catch(() => {});
          toast(t('life.trash.reminderOff'));
        }
        renderSchedule();
      });
    });
  }

  function renderLookupResults() {
    const el = container.querySelector('#trash-results');
    if (!el) return;
    const ql = q.trim().toLowerCase();
    const items = TRASH_LOOKUP.filter((it) => {
      if (!ql) return true;
      const hay = `${it.item || ''} ${it.itemEn || ''} ${it.type || ''} ${it.typeEn || ''} ${it.tip || ''} ${it.tipEn || ''}`.toLowerCase();
      return hay.includes(ql);
    });

    if (!items.length) {
      el.innerHTML = `<div class="empty-state" style="grid-column:1/-1">${escapeHtml(t('life.trash.noLookupResult'))}</div>`;
      return;
    }

    el.innerHTML = items.map((it) => `
      <div style="padding:12px 14px;border:1px solid var(--border);border-radius:9px">
        <span class="tag tag-${escapeHtml(it.color)} mb-1">${escapeHtml(locField(it, 'type'))}</span>
        <div class="fw-700 mt-1" style="font-size:13.5px">${escapeHtml(locField(it, 'item'))}</div>
        <p class="text-xs text-muted mt-1" style="margin-bottom:0">${escapeHtml(locField(it, 'tip'))}</p>
      </div>
    `).join('');
  }

  const s0 = getState();
  const initialWard = TRASH_WARDS.find((w) => w.ward === s0.selectedWard) || TRASH_WARDS[0];

  const isEnTrash = getLocale() !== 'vi';
  container.innerHTML = `
    ${header(
      t('nav.life'),
      t('life.trash.title'),
      t('life.trash.subtitle'),
      `<button type="button" class="btn btn-primary btn-sm" id="trash-export-ics">📅 ${isEnTrash ? 'Export .ics' : 'Xuất lịch .ics'}</button>`
    )}
    <div class="card mb-3">
      <div class="field mb-2" style="max-width:340px">
        <label for="trash-ward">${escapeHtml(t('life.trash.selectWard'))}</label>
        <select id="trash-ward" class="select">
          ${TRASH_WARDS.map((w) => `<option value="${escapeHtml(w.ward)}" ${w.ward === initialWard.ward ? 'selected' : ''}>${escapeHtml(locField(w, 'ward'))}</option>`).join('')}
        </select>
      </div>
      <div id="trash-schedule-wrap"></div>
    </div>
    <div class="card">
      <div class="row-between mb-2" style="flex-wrap:wrap;gap:10px">
        <h3 style="margin:0;font-size:15px">${escapeHtml(t('life.trash.lookupTitle'))}</h3>
        <div class="search-box" style="max-width:320px">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="trash-q" type="search" placeholder="${escapeHtml(t('life.trash.lookupPlaceholder'))}" aria-label="${escapeHtml(t('life.trash.lookupTitle'))}" value="${escapeHtml(q)}" />
        </div>
      </div>
      <div class="grid-3" id="trash-results"></div>
    </div>
  `;

  container.querySelector('#trash-export-ics')?.addEventListener('click', () => {
    const s = getState();
    const ward = TRASH_WARDS.find((w) => w.ward === s.selectedWard) || TRASH_WARDS[0];
    const sched = ward.schedule || {};
    const items = Object.entries(sched)
      .filter(([, val]) => {
        const txt = (Array.isArray(val) ? val.join(', ') : String(val || '')).toLowerCase();
        return txt.trim() !== '' && !txt.includes('nghỉ thu gom') && !txt.includes('no collection');
      })
      .map(([day, val]) => ({
        type: Array.isArray(val) ? val.join(', ') : String(val || ''),
        days: [day],
        note: ward.time || '',
        bags: ward.bagRule || '',
      }));
    const ics = buildTrashScheduleIcs(ward.ward, items);
    const slug = ward.ward.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadIcsFile(`lich-do-rac-${slug}.ics`, ics);
    toast(isEnTrash ? 'Downloaded .ics — import into Google/Apple Calendar!' : 'Đã tải file .ics — nhập vào Google/Apple Calendar để báo chuông!', 'success');
  });

  container.querySelector('#trash-ward').addEventListener('change', (e) => {
    updateState((st) => {
      st.selectedWard = e.target.value;
    });
    toast(t('common.saved'), 'success');
    renderSchedule();
  });

  container.querySelector('#trash-q').addEventListener('input', (e) => {
    q = e.target.value;
    renderLookupResults();
  });

  renderSchedule();
  renderLookupResults();
}

// 8. Emergency, Bilingual ICE Card, Disaster Checklist & Clinics
export function renderEmergency(container, navigate) {
  let clinicCat = 'Bệnh viện';
  let clinicCity = '__all__';
  let iceOverlayEl = null;
  let iceEscHandler = null;
  let prevBodyOverflow = '';

  const medicalPlaces = PLACES.filter((p) => p.category === 'Bệnh viện' || p.category === 'Nhà thuốc');
  const medicalCities = ['__all__', ...new Set(medicalPlaces.map((p) => p.cityId))];

  function closeIceFullscreen() {
    if (iceEscHandler) {
      document.removeEventListener('keydown', iceEscHandler);
      iceEscHandler = null;
    }
    if (iceOverlayEl) {
      iceOverlayEl.remove();
      iceOverlayEl = null;
      document.body.style.overflow = prevBodyOverflow;
      prevBodyOverflow = '';
    }
    const openBtn = container.querySelector('#ice-open-btn');
    if (openBtn && openBtn.isConnected) openBtn.focus({ preventScroll: true });
  }

  function buildIceCardInner(profile) {
    const ice = profile?.iceCard || {};
    const hasAny = Boolean(
      ice.bloodType || ice.allergies || ice.medications ||
      ice.emergencyContactName || ice.emergencyContactPhone || ice.addressJP
    );
    const contactLine = [ice.emergencyContactName, ice.emergencyContactPhone].filter(Boolean).join(' — ');
    return `
      <div class="ice-card-preview">
        <div class="ice-card-header">
          <strong>${escapeHtml(t('life.emergency.iceTitle'))}</strong>
          <span>緊急医療カード / ICE</span>
        </div>
        <div class="ice-card-body">
          <div class="ice-card-row">
            <span class="ice-card-label">${escapeHtml(t('account.profile.name'))} / 氏名</span>
            <span class="ice-card-value">${escapeHtml(profile?.name || '—')}</span>
          </div>
          ${hasAny ? `
            <div class="ice-card-row">
              <span class="ice-card-label">${escapeHtml(t('life.emergency.iceBlood'))} / 血液型</span>
              ${ice.bloodType ? `<span class="ice-blood-badge">${escapeHtml(ice.bloodType)}</span>` : '<span class="ice-card-value">—</span>'}
            </div>
            <div class="ice-card-row">
              <span class="ice-card-label">${escapeHtml(t('life.emergency.iceAllergies'))} / アレルギー</span>
              <span class="ice-card-value">${escapeHtml(ice.allergies || '—')}</span>
            </div>
            <div class="ice-card-row">
              <span class="ice-card-label">${escapeHtml(t('life.emergency.iceMeds'))} / 服用中の薬</span>
              <span class="ice-card-value">${escapeHtml(ice.medications || '—')}</span>
            </div>
            <div class="ice-card-row">
              <span class="ice-card-label">${escapeHtml(t('life.emergency.iceContact'))} / 緊急連絡先</span>
              <span class="ice-card-value">${escapeHtml(contactLine || '—')}</span>
            </div>
            <div class="ice-card-row">
              <span class="ice-card-label">${escapeHtml(t('life.emergency.iceAddress'))} / 住所</span>
              <span class="ice-card-value jp">${escapeHtml(ice.addressJP || '—')}</span>
            </div>
          ` : `<div class="text-sm text-muted">${escapeHtml(t('life.emergency.iceEmpty'))}</div>`}
        </div>
      </div>
    `;
  }

  function openIceFullscreen() {
    closeIceFullscreen();
    const s = getState();
    iceOverlayEl = document.createElement('div');
    iceOverlayEl.className = 'ice-card-fullscreen';
    iceOverlayEl.setAttribute('role', 'dialog');
    iceOverlayEl.setAttribute('aria-modal', 'true');
    iceOverlayEl.setAttribute('aria-label', t('life.emergency.iceTitle'));
    iceOverlayEl.innerHTML = `
      <div class="row-between" style="gap:10px;flex-wrap:wrap">
        <div>
          <strong style="font-size:18px;color:#1C1A17">${escapeHtml(t('life.emergency.iceShowDoc'))}</strong>
          <div class="text-xs jp" style="color:#4D473F">この画面を医師または救急隊員に見せてください</div>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="ice-fs-close" style="background:#F3EFE8;color:#1C1A17;border-color:#D2C9BC">${escapeHtml(t('common.close'))}</button>
      </div>
      ${buildIceCardInner(s.profile)}
      <div class="row-wrap" style="justify-content:center;gap:10px">
        <button type="button" class="btn btn-primary" id="ice-fs-call-119">119 — ${escapeHtml(t('life.emergency.callNow'))}</button>
        <button type="button" class="btn btn-secondary" id="ice-fs-edit" style="background:#F3EFE8;color:#1C1A17;border-color:#D2C9BC">${escapeHtml(t('life.emergency.iceEditBtn'))}</button>
      </div>
    `;
    prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.body.appendChild(iceOverlayEl);

    iceOverlayEl.querySelector('#ice-fs-close').addEventListener('click', closeIceFullscreen);
    iceOverlayEl.querySelector('#ice-fs-edit').addEventListener('click', () => {
      closeIceFullscreen();
      if (typeof navigate === 'function') navigate('account-profile');
    });
    iceOverlayEl.querySelector('#ice-fs-call-119').addEventListener('click', () => {
      closeIceFullscreen();
      openCallConfirm('119', t('life.emergency.sos119Title'));
    });

    iceEscHandler = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeIceFullscreen();
      }
    };
    document.addEventListener('keydown', iceEscHandler);
    iceOverlayEl.querySelector('#ice-fs-close').focus({ preventScroll: true });
  }

  function openCallConfirm(number, label) {
    openModal({
      title: t('life.emergency.callConfirmTitle'),
      bodyHtml: `<p style="margin:0;font-size:14px">${escapeHtml(t('life.emergency.callConfirmBody', { label, number }))}</p>`,
      footerHtml: `
        <button type="button" class="btn btn-secondary btn-sm" id="sos-cancel-btn">${escapeHtml(t('common.cancel'))}</button>
        <button type="button" class="btn btn-primary btn-sm" id="sos-confirm-btn">${escapeHtml(t('life.emergency.callNow'))} (${escapeHtml(number)})</button>
      `,
      onMount: (bodyEl, footerEl) => {
        footerEl.querySelector('#sos-cancel-btn')?.addEventListener('click', () => closeModal());
        footerEl.querySelector('#sos-confirm-btn')?.addEventListener('click', () => {
          closeModal();
          confirmAndCall(number);
        });
      },
    });
  }

  function renderClinics() {
    const listEl = container.querySelector('#em-clinics-list');
    if (!listEl) return;
    const filtered = medicalPlaces.filter((p) => {
      if (clinicCat !== '__all__' && p.category !== clinicCat) return false;
      if (clinicCity !== '__all__' && p.cityId !== clinicCity) return false;
      return true;
    });
    listEl.innerHTML = filtered.length ? filtered.map((c) => `
      <div style="padding:12px;border:1px solid var(--border);border-radius:9px">
        <div class="row-between" style="gap:8px;flex-wrap:wrap">
          <div class="fw-700">${escapeHtml(locField(c, 'name'))}</div>
          <span class="tag tag-indigo">${escapeHtml(locField(c, 'category'))}</span>
        </div>
        <div class="text-xs text-muted jp mt-1">${escapeHtml(c.address)}</div>
        <div class="text-xs mt-1">${escapeHtml(t('life.nearby.hours'))}: <strong>${escapeHtml(locField(c, 'hours'))}</strong></div>
        <div class="text-xs text-muted mt-1">${escapeHtml(locField(c, 'note'))}</div>
        <div class="mt-2">
          <button type="button" class="btn btn-xs btn-indigo" data-clinic-map="${escapeHtml(c.id)}">${escapeHtml(t('life.nearby.openMaps'))}</button>
        </div>
      </div>
    `).join('') : `<div class="text-sm text-muted">${escapeHtml(t('life.nearby.noResults'))}</div>`;

    listEl.querySelectorAll('[data-clinic-map]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = PLACES.find((x) => x.id === b.dataset.clinicMap);
        if (!p) return;
        openExternalMaps({
          lat: p.lat,
          lng: p.lng,
          label: locField(p, 'name'),
          address: p.address,
        });
      });
    });
  }

  function renderDisasterChecklist() {
    const host = container.querySelector('#em-disaster-list');
    if (!host) return;
    const s = getState();
    const checkedArr = Array.isArray(s.checkedSteps) ? s.checkedSteps : [];
    host.innerHTML = DISASTER_CHECKLIST.map((item) => {
      const done = checkedArr.includes(item.id);
      return `
        <label class="check-row ${done ? 'done' : ''}">
          <input type="checkbox" data-dc="${escapeHtml(item.id)}" ${done ? 'checked' : ''} style="margin-top:3px;accent-color:var(--matcha)" />
          <span class="check-text" style="min-width:0">
            <strong class="text-sm">${escapeHtml(locField(item, 'title'))}</strong>
            <span class="text-xs text-muted jp"> · ${escapeHtml(item.jp)}</span>
            <div class="text-xs text-muted mt-1">${escapeHtml(locField(item, 'desc'))}</div>
          </span>
        </label>
      `;
    }).join('');

    host.querySelectorAll('[data-dc]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.dc;
        const item = DISASTER_CHECKLIST.find((x) => x.id === id);
        updateState((st) => {
          if (!Array.isArray(st.checkedSteps)) st.checkedSteps = [];
          if (cb.checked) {
            if (!st.checkedSteps.includes(id)) st.checkedSteps.push(id);
            logHistory(t('nav.emergency'), `${locField(item, 'title')}`);
          } else {
            st.checkedSteps = st.checkedSteps.filter((x) => x !== id);
          }
        });
        renderDisasterChecklist();
      });
    });
  }

  const s0 = getState();
  const sosButtons = [
    { num: '119', title: t('life.emergency.sos119Title'), desc: t('life.emergency.sos119Desc'), color: 'var(--torii)', border: '' },
    { num: '110', title: t('life.emergency.sos110Title'), desc: t('life.emergency.sos110Desc'), color: 'var(--torii)', border: '' },
    { num: '#7119', title: t('life.emergency.sos7119Title'), desc: t('life.emergency.sos7119Desc'), color: 'var(--indigo)', border: 'border-color:var(--border-strong)' },
    { num: '0570-000-911', title: t('life.emergency.sosHelpTitle'), desc: t('life.emergency.sosHelpDesc'), color: 'var(--matcha)', border: 'border-color:var(--border-strong)', small: true },
  ];

  const catLabels = buildCategoryLabelMap();
  const clinicCats = ['__all__', 'Bệnh viện', 'Nhà thuốc'];

  container.innerHTML = `
    ${header(t('nav.life'), t('life.emergency.title'), t('life.emergency.subtitle'))}
    <div class="disclaimer-box mb-3" role="alert">
      <span aria-hidden="true">⚠️</span>
      <span>${escapeHtml(t('life.emergency.disclaimer'))}</span>
    </div>
    <div class="emergency-strip">
      ${sosButtons.map((sos) => `
        <button type="button" class="sos-card" style="text-align:left;${sos.border}" data-sos-num="${escapeHtml(sos.num)}" data-sos-label="${escapeHtml(sos.title)}">
          <div class="sos-num" style="color:${sos.color};${sos.small ? 'font-size:20px' : ''}">${escapeHtml(sos.num)}</div>
          <div class="fw-700 mt-1">${escapeHtml(sos.title)}</div>
          <div class="text-xs text-muted mt-1">${escapeHtml(sos.desc)}</div>
        </button>
      `).join('')}
    </div>
    <section class="card mb-3">
      <div class="row-between mb-2" style="flex-wrap:wrap;gap:10px">
        <div>
          <h3 style="margin:0;font-size:16px">${escapeHtml(t('life.emergency.iceTitle'))}</h3>
          <p class="text-xs text-muted" style="margin:3px 0 0">${escapeHtml(t('life.emergency.iceSubtitle'))}</p>
        </div>
        <div class="row-wrap">
          <button type="button" class="btn btn-sm btn-primary" id="ice-open-btn">${escapeHtml(t('life.emergency.iceOpenBtn'))}</button>
          <button type="button" class="btn btn-sm btn-secondary" id="ice-edit-btn">${escapeHtml(t('life.emergency.iceEditBtn'))}</button>
        </div>
      </div>
      ${buildIceCardInner(s0.profile)}
    </section>
    <div class="grid-2 mb-3">
      <section class="card">
        <h3 style="margin:0 0 12px;font-size:15.5px">${escapeHtml(t('life.emergency.phrasesTitle'))}</h3>
        <div class="stack" style="gap:10px">
          ${EMERGENCY_PHRASES.map((p, i) => `
            <div style="padding:12px;border:1px solid var(--border);border-radius:9px;background:var(--surface-warm)">
              <div class="row-between mb-1" style="gap:8px">
                <span class="tag tag-torii">${escapeHtml(locField(p, 'situation'))}</span>
                <button type="button" class="btn btn-xs btn-secondary" data-speak="${i}">🔊 ${escapeHtml(t('common.listen'))}</button>
              </div>
              <div class="jp fw-700" style="font-size:15px">${escapeHtml(p.jp)}</div>
              <div class="text-xs mono text-muted mt-1">${escapeHtml(p.romaji)}</div>
              <div class="text-sm mt-1">${escapeHtml(getLocale() === 'vi' ? p.vi : (p.en || p.vi))}</div>
            </div>
          `).join('')}
        </div>
      </section>
      <section class="stack">
        <div class="card">
          <div class="row-between mb-2" style="flex-wrap:wrap;gap:8px">
            <h3 style="margin:0;font-size:15.5px">${escapeHtml(t('life.emergency.clinicsTitle'))}</h3>
            <select id="em-clinic-city" class="select" style="width:auto;min-width:130px" aria-label="${escapeHtml(t('life.nearby.districtAll'))}">
              ${medicalCities.map((cid) => {
                const cityObj = MAP_CITIES.find((c) => c.id === cid);
                const lbl = cid === '__all__' ? t('life.nearby.districtAll') : (cityObj?.name || cid);
                return `<option value="${escapeHtml(cid)}">${escapeHtml(lbl)}</option>`;
              }).join('')}
            </select>
          </div>
          <div class="chip-bar" id="em-clinic-cats">
            ${clinicCats.map((c) => `<button type="button" class="chip ${c === clinicCat ? 'active' : ''}" data-ccat="${escapeHtml(c)}">${escapeHtml(c === '__all__' ? t('common.all') : (catLabels.get(c) || c))}</button>`).join('')}
          </div>
          <div class="stack" style="gap:10px" id="em-clinics-list"></div>
        </div>
        <div class="card">
          <h3 style="margin:0 0 8px;font-size:15px">${escapeHtml(t('life.emergency.insuranceTitle'))}</h3>
          <p class="text-sm text-muted" style="margin:0">${escapeHtml(t('life.emergency.insuranceBody'))}</p>
        </div>
      </section>
    </div>
    <section class="card">
      <h3 style="margin:0 0 6px;font-size:15.5px">${escapeHtml(t('life.emergency.disasterTitle'))}</h3>
      <p class="text-sm text-muted mb-2" style="margin-top:0">${escapeHtml(t('life.emergency.disasterBody'))}</p>
      <div class="grid-2" id="em-disaster-list"></div>
    </section>
  `;

  container.querySelectorAll('[data-sos-num]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openCallConfirm(btn.dataset.sosNum, btn.dataset.sosLabel);
    });
  });

  container.querySelector('#ice-open-btn').addEventListener('click', openIceFullscreen);
  container.querySelector('#ice-edit-btn').addEventListener('click', () => {
    if (typeof navigate === 'function') navigate('account-profile');
  });

  container.querySelectorAll('[data-speak]').forEach((b) => {
    b.addEventListener('click', () => {
      const phrase = EMERGENCY_PHRASES[Number(b.dataset.speak)];
      if (phrase) speakJP(phrase.jp, 0.85);
    });
  });

  container.querySelector('#em-clinic-city').addEventListener('change', (e) => {
    clinicCity = e.target.value;
    renderClinics();
  });

  container.querySelectorAll('[data-ccat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      clinicCat = btn.dataset.ccat;
      container.querySelectorAll('[data-ccat]').forEach((el) => {
        el.classList.toggle('active', el.dataset.ccat === clinicCat);
      });
      renderClinics();
    });
  });

  renderClinics();
  renderDisasterChecklist();

  return () => {
    closeIceFullscreen();
  };
}

// 9. Administrative Procedures & Visa Expiry Tracker
export function renderAdminGuides(container, navigate) {
  let activeId = ADMIN_PROCEDURES[0].id;

  function buildVisaTracker(profile) {
    const expiry = profile?.visaExpiryDate || '';
    const days = expiry ? daysUntilJST(expiry) : NaN;
    let cls = '';
    let desc = t('home.visaSetHint');
    let countHtml = '';

    if (Number.isFinite(days)) {
      if (days < 0) {
        cls = 'urgent';
        desc = `${t('home.visaExpired')} · ${expiry}`;
        countHtml = `<span class="visa-banner-count">${escapeHtml(t('home.visaExpired'))}</span>`;
      } else if (days <= 30) {
        cls = 'urgent';
        desc = `${t('life.procedures.visaUrgent')} (${expiry})`;
        countHtml = `<span class="visa-banner-count">${escapeHtml(t('life.procedures.visaDaysLeft', { days }))}</span>`;
      } else if (days <= 90) {
        cls = 'warning';
        desc = `${t('life.procedures.visaUrgent')} (${expiry})`;
        countHtml = `<span class="visa-banner-count">${escapeHtml(t('life.procedures.visaDaysLeft', { days }))}</span>`;
      } else {
        cls = 'ok';
        desc = `${t('life.procedures.visaOk')} (${expiry})`;
        countHtml = `<span class="visa-banner-count">${escapeHtml(t('life.procedures.visaDaysLeft', { days }))}</span>`;
      }
    }

    return `
      <section class="visa-banner ${cls}" aria-label="${escapeHtml(t('life.procedures.visaTrackerTitle'))}">
        <div class="visa-banner-main">
          <span aria-hidden="true" style="font-size:22px">🪪</span>
          <div style="min-width:0">
            <div class="fw-700" style="font-size:14px">${escapeHtml(t('life.procedures.visaTrackerTitle'))}</div>
            <div class="text-xs text-muted">${escapeHtml(desc)}</div>
          </div>
        </div>
        <div class="row-wrap" style="align-items:center">
          ${countHtml}
          <button type="button" class="btn btn-xs btn-indigo" id="visa-rem-btn">${escapeHtml(t('life.procedures.visaReminderBtn'))}</button>
          <button type="button" class="btn btn-xs btn-secondary" id="visa-edit-btn">${escapeHtml(t('life.emergency.iceEditBtn'))}</button>
        </div>
      </section>
    `;
  }

  function draw() {
    const s = getState();
    const proc = ADMIN_PROCEDURES.find((p) => p.id === activeId) || ADMIN_PROCEDURES[0];
    const doneCount = proc.steps.filter((st) => s.checkedSteps.includes(st.id)).length;
    const pct = Math.round((doneCount / Math.max(1, proc.steps.length)) * 100);
    const docs = locField(proc, 'docs');
    const docsList = Array.isArray(docs) ? docs : proc.docs;
    const officialHref = sanitizeUrl(proc.officialUrl);

    container.innerHTML = `
      ${header(t('nav.life'), t('life.procedures.title'), t('life.procedures.subtitle'))}
      ${buildVisaTracker(s.profile)}
      <div class="disclaimer-box mb-3" role="note">
        <span aria-hidden="true">ℹ️</span>
        <span>${escapeHtml(t('life.procedures.disclaimer'))}</span>
      </div>
      <div class="grid-sidebar-left">
        <div class="card card-compact stack" style="gap:6px">
          ${ADMIN_PROCEDURES.map((p) => {
            const d = p.steps.filter((st) => s.checkedSteps.includes(st.id)).length;
            const act = p.id === activeId;
            return `
              <button type="button" class="btn btn-ghost" style="justify-content:space-between;text-align:left;padding:10px 12px;white-space:normal;gap:8px;background:${act ? 'var(--torii-soft)' : 'transparent'};color:${act ? 'var(--torii)' : 'var(--ink)'}" data-proc="${escapeHtml(p.id)}">
                <span class="fw-600" style="font-size:13px">${escapeHtml(locField(p, 'title'))}</span>
                <span class="mono text-xs">${d}/${p.steps.length}</span>
              </button>
            `;
          }).join('')}
        </div>
        <section class="card">
          <div class="row-between mb-2" style="flex-wrap:wrap;gap:10px">
            <h2 style="margin:0;font-size:20px">${escapeHtml(locField(proc, 'title'))}</h2>
            <span class="tag tag-matcha mono">${escapeHtml(t('life.procedures.completed'))} ${doneCount}/${proc.steps.length}</span>
          </div>
          <div class="progress-track mb-3"><div class="progress-fill" style="width:${pct}%"></div></div>
          <div class="grid-3 mb-3">
            <div style="padding:10px 12px;border-radius:8px;background:var(--bg)">
              <div class="text-xs text-muted">${escapeHtml(t('life.procedures.deadline'))}</div>
              <strong class="text-sm">${escapeHtml(locField(proc, 'deadline'))}</strong>
            </div>
            <div style="padding:10px 12px;border-radius:8px;background:var(--bg)">
              <div class="text-xs text-muted">${escapeHtml(t('life.procedures.where'))}</div>
              <strong class="text-sm">${escapeHtml(locField(proc, 'where'))}</strong>
            </div>
            <div style="padding:10px 12px;border-radius:8px;background:var(--bg)">
              <div class="text-xs text-muted">${escapeHtml(t('life.procedures.fee'))}</div>
              <strong class="text-sm">${escapeHtml(locField(proc, 'fee'))}</strong>
            </div>
          </div>
          ${officialHref !== '#' ? `
            <div class="mb-3">
              <a class="btn btn-sm btn-secondary" href="${escapeHtml(officialHref)}" target="_blank" rel="noopener noreferrer">
                ↗ ${escapeHtml(t('life.procedures.openOfficial'))} (${escapeHtml(t('life.procedures.officialSource'))})
              </a>
            </div>
          ` : ''}
          <h3 style="margin:0 0 8px;font-size:14.5px">${escapeHtml(t('life.procedures.docsTitle'))}</h3>
          <ul style="margin:0 0 18px;padding-left:20px;color:var(--ink-secondary)">
            ${docsList.map((doc) => `<li style="margin-bottom:4px">${escapeHtml(doc)}</li>`).join('')}
          </ul>
          <h3 style="margin:0 0 8px;font-size:14.5px">${escapeHtml(t('life.procedures.stepsTitle'))}</h3>
          <div class="stack" style="gap:8px">
            ${proc.steps.map((step) => {
              const checked = s.checkedSteps.includes(step.id);
              return `
                <label class="check-row ${checked ? 'done' : ''}">
                  <input type="checkbox" data-step="${escapeHtml(step.id)}" ${checked ? 'checked' : ''} style="margin-top:3px;accent-color:var(--matcha)" />
                  <span class="check-text text-sm">${escapeHtml(locField(step, 'text'))}</span>
                </label>
              `;
            }).join('')}
          </div>
        </section>
      </div>
    `;

    container.querySelector('#visa-edit-btn')?.addEventListener('click', () => {
      if (typeof navigate === 'function') navigate('account-profile');
    });

    container.querySelector('#visa-rem-btn')?.addEventListener('click', () => {
      const expiry = getState().profile?.visaExpiryDate;
      if (!expiry) {
        toast(t('home.visaSetHint'), 'error');
        return;
      }
      const todayISO = getJSTTodayISO();
      const d90 = addDaysISO(expiry, -90);
      const d30 = addDaysISO(expiry, -30);
      const schedules = [];
      if (d90 && d90 >= todayISO) {
        schedules.push(scheduleLocalNotification({
          id: 'visa-90d',
          title: t('life.procedures.visaTrackerTitle'),
          body: t('life.procedures.visaDaysLeft', { days: 90 }),
          at: new Date(`${d90}T09:00:00+09:00`),
        }));
      }
      if (d30 && d30 >= todayISO) {
        schedules.push(scheduleLocalNotification({
          id: 'visa-30d',
          title: t('life.procedures.visaTrackerTitle'),
          body: t('life.procedures.visaDaysLeft', { days: 30 }),
          at: new Date(`${d30}T09:00:00+09:00`),
        }));
      }
      if (!schedules.length) {
        scheduleLocalNotification({
          id: 'visa-urgent',
          title: t('life.procedures.visaTrackerTitle'),
          body: t('life.procedures.visaUrgent'),
          at: new Date(Date.now() + 5000),
        }).catch(() => {});
        toast(t('life.procedures.visaUrgent'), 'error');
        return;
      }
      Promise.allSettled(schedules).then(() => {
        toast(t('life.procedures.visaReminderBtn'), 'success');
      });
    });

    container.querySelectorAll('[data-proc]').forEach((b) => {
      b.addEventListener('click', () => {
        activeId = b.dataset.proc;
        draw();
      });
    });

    container.querySelectorAll('[data-step]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.step;
        updateState((st) => {
          if (cb.checked) {
            if (!st.checkedSteps.includes(id)) st.checkedSteps.push(id);
            recordStudyActivity(t('nav.adminGuides'), locField(proc, 'title'));
          } else {
            st.checkedSteps = st.checkedSteps.filter((x) => x !== id);
          }
        });
        draw();
      });
    });
  }

  draw();
}
