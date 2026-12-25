// View: Home Dashboard (JAPAN LIFE)
import { getState, escapeHtml, sanitizeLocalAssetPath, formatVND } from '../store.js';
import { HOLIDAYS_JP, FX_BASE_RATES, TRASH_WARDS, WEATHER_CITIES } from '../data/life.js';
import { VOCAB_LIST, GRAMMAR_LIST } from '../data/study.js';
import { t, tData, getLocale, getLocaleMeta, formatCurrency } from '../i18n/index.js';
import {
  getJSTTodayISO,
  getJSTWeekdayKey,
  daysUntilJST,
  formatJSTClock,
} from '../utils/date.js';
import { getDueCards } from '../utils/srs.js';
import { fetchLiveWeather, fetchLiveFxRates } from '../services/api.js';

const WEEKDAY_SHORT_KEYS = {
  'CN': 'days.shortSun',
  'Thứ 2': 'days.shortMon',
  'Thứ 3': 'days.shortTue',
  'Thứ 4': 'days.shortWed',
  'Thứ 5': 'days.shortThu',
  'Thứ 6': 'days.shortFri',
  'Thứ 7': 'days.shortSat',
};

function locField(entry, field) {
  if (!entry || !field) return '';
  const loc = getLocale();
  const map = entry[`${field}_i18n`];
  if (map && typeof map === 'object' && map[loc]) return map[loc];
  if (loc === 'vi') return entry[field] ?? entry[`${field}En`] ?? '';
  return entry[`${field}Ja`] ?? entry[`${field}En`] ?? entry[field] ?? '';
}

function formatFxUnitRate(rate, currencyCode) {
  const num = Number(rate);
  if (!Number.isFinite(num) || num <= 0) return `— ${currencyCode}`;
  if (num < 0.01) return `${num.toFixed(5)} ${currencyCode}`;
  if (num < 0.1) return `${num.toFixed(4)} ${currencyCode}`;
  if (num < 10) return `${num.toFixed(3)} ${currencyCode}`;
  return `${num.toFixed(num < 50 ? 2 : 1)} ${currencyCode}`;
}

function statusPillHtml(source, labelKeyMap) {
  const safe = source === 'live' ? 'live' : source === 'cache' ? 'cache' : 'offline';
  const key = labelKeyMap?.[safe] || (safe === 'live' ? 'common.online' : safe === 'cache' ? 'common.cached' : 'common.offline');
  return `<span class="status-pill ${safe}">${escapeHtml(t(key))}</span>`;
}

function buildVisaBannerHtml(profile) {
  const expiry = profile?.visaExpiryDate || '';
  const days = expiry ? daysUntilJST(expiry) : NaN;

  let cls = '';
  let statusText = t('home.visaSetHint');
  let countHtml = '';

  if (Number.isFinite(days)) {
    if (days < 0) {
      cls = 'urgent';
      statusText = `${t('home.visaExpired')} · ${expiry}`;
      countHtml = `<span class="visa-banner-count">${escapeHtml(t('home.visaExpired'))}</span>`;
    } else if (days <= 30) {
      cls = 'urgent';
      statusText = `${t('life.procedures.visaUrgent')} (${expiry})`;
      countHtml = `<span class="visa-banner-count">${escapeHtml(t('home.visaDaysLeft', { days }))}</span>`;
    } else if (days <= 90) {
      cls = 'warning';
      statusText = `${t('life.procedures.visaUrgent')} (${expiry})`;
      countHtml = `<span class="visa-banner-count">${escapeHtml(t('home.visaDaysLeft', { days }))}</span>`;
    } else {
      cls = 'ok';
      statusText = `${t('life.procedures.visaOk')} (${expiry})`;
      countHtml = `<span class="visa-banner-count">${escapeHtml(t('home.visaDaysLeft', { days }))}</span>`;
    }
  }

  return `
    <section class="visa-banner ${cls}" aria-label="${escapeHtml(t('home.visaTitle'))}">
      <div class="visa-banner-main">
        <span aria-hidden="true" style="font-size:20px">🪪</span>
        <div style="min-width:0">
          <div class="fw-700" style="font-size:13.5px">${escapeHtml(t('home.visaTitle'))}</div>
          <div class="text-xs text-muted">${escapeHtml(statusText)}</div>
        </div>
      </div>
      <div class="row-wrap" style="align-items:center">
        ${countHtml}
        <button type="button" class="btn btn-xs btn-secondary" data-go="life-admin">${escapeHtml(t('nav.adminGuides'))}</button>
        <button type="button" class="btn btn-xs btn-ghost" data-go="account-profile">${escapeHtml(t('common.edit'))}</button>
      </div>
    </section>
  `;
}

export function renderHome(container, navigate) {
  let alive = true;
  const s = getState();
  const locale = getLocale();
  const localeMeta = getLocaleMeta(locale);
  const todayISO = getJSTTodayISO();
  const todayKey = getJSTWeekdayKey();
  const todayLabel = t(WEEKDAY_SHORT_KEYS[todayKey] || 'days.shortSun');
  const nowJP = formatJSTClock(locale);

  const tokyoBase = WEATHER_CITIES[0];
  const ward = TRASH_WARDS.find((w) => w.ward === s.selectedWard) || TRASH_WARDS[0];
  const wardSchedule = locField(ward, 'schedule') || ward.schedule || {};
  const todayTrash = (Array.isArray(wardSchedule[todayKey]) && wardSchedule[todayKey][0]) || t('common.empty');
  const wardShort = String(locField(ward, 'ward') || '').split('(')[0].trim();

  const prefCur = localeMeta.currency && Object.prototype.hasOwnProperty.call(FX_BASE_RATES, `JPY_${localeMeta.currency}`)
    ? localeMeta.currency
    : 'VND';
  const fxPairKey = `JPY_${prefCur}`;
  const baseFxRate = FX_BASE_RATES[fxPairKey] || FX_BASE_RATES.JPY_VND;

  const nextHoliday = HOLIDAYS_JP.find((h) => h.date >= todayISO) || HOLIDAYS_JP[0];
  const dueCards = getDueCards(s.flashcards, todayISO).length;
  const vocabDone = Array.isArray(s.learnedVocab) ? s.learnedVocab.length : 0;
  const grammarDone = Array.isArray(s.learnedGrammar) ? s.learnedGrammar.length : 0;
  const videosDone = Array.isArray(s.completedVideos) ? s.completedVideos.length : 0;
  const examsDone = Array.isArray(s.examResults) ? s.examResults.length : 0;
  const totalStudyUnits = Math.max(
    1,
    VOCAB_LIST.length + GRAMMAR_LIST.length + (Array.isArray(s.videos) ? s.videos.length : 0) * 2
  );
  const coursePct = Math.min(100, Math.round(((vocabDone + grammarDone + videosDone * 2) / totalStudyUnits) * 100));
  const featuredCourses = (Array.isArray(s.courses) ? s.courses : []).slice(0, 3);

  const shortcuts = [
    { k: 'life-nearby', ic: '📍', tKey: 'nav.nearby', dKey: 'life.nearby.subtitle' },
    { k: 'life-transit', ic: '🚆', tKey: 'nav.transit', dKey: 'life.transit.subtitle' },
    { k: 'life-fx', ic: '💱', tKey: 'nav.fx', dKey: 'life.fx.subtitle' },
    { k: 'life-trash', ic: '♻️', tKey: 'nav.trash', dKey: 'life.trash.subtitle' },
    { k: 'life-emergency', ic: '🚑', tKey: 'nav.emergency', dKey: 'life.emergency.subtitle' },
    { k: 'life-admin', ic: '📄', tKey: 'nav.adminGuides', dKey: 'life.procedures.subtitle' },
  ];

  const wxLabelMap = {
    live: 'life.weather.liveSource',
    cache: 'life.weather.cacheSource',
    offline: 'life.weather.offlineSource',
  };
  const fxLabelMap = {
    live: 'life.fx.liveSource',
    cache: 'life.fx.cacheSource',
    offline: 'life.fx.offlineSource',
  };

  container.innerHTML = `
    <section class="hero-banner">
      <div class="hero-content">
        <div class="row-between" style="flex-wrap:wrap;gap:8px;margin-bottom:8px">
          <span class="hero-kicker" style="margin-bottom:0">${escapeHtml(t('home.kicker'))}</span>
          <button type="button" class="btn btn-xs btn-secondary" id="home-lang-btn" aria-label="${escapeHtml(t('home.quickLang'))}">
            <span aria-hidden="true">${escapeHtml(localeMeta.flag)}</span>
            <span>${escapeHtml(localeMeta.nativeName)}</span>
          </button>
        </div>
        <h1>${escapeHtml(t('home.heroTitle'))}</h1>
        <p><span class="fw-700">${escapeHtml(t('home.heroGreeting', { name: s.profile?.name || '' }))}</span> ${escapeHtml(t('home.heroSubtitle'))}</p>
        <div class="row-wrap mt-1">
          <button type="button" class="btn btn-primary" data-go="study-flashcard">${escapeHtml(t('home.reviewCardsBtn', { count: dueCards }))}</button>
          <button type="button" class="btn btn-indigo" data-go="academy-jlpt">${escapeHtml(t('home.mockExamBtn'))}</button>
          <button type="button" class="btn btn-secondary" data-go="life-nearby">${escapeHtml(t('home.nearbyBtn'))}</button>
        </div>
      </div>
      <div class="hero-media">
        <picture>
          <source srcset="./assets/hero_japan_life.webp" type="image/webp" />
          <img src="./assets/hero_japan_life.jpg" alt="Tokyo street — ${escapeHtml(t('app.title'))}" />
        </picture>
        <span class="hero-media-caption">東京 · ${escapeHtml(nowJP)} (JST)</span>
      </div>
    </section>

    ${buildVisaBannerHtml(s.profile)}

    <section class="grid-4 mb-3">
      <button type="button" class="card card-compact card-hover" style="text-align:left;cursor:pointer" data-go="life-weather">
        <div class="row-between" style="gap:6px;flex-wrap:wrap;align-items:flex-start">
          <span class="kpi-label">${escapeHtml(t('home.weatherTitle'))} · ${escapeHtml(tData(tokyoBase, 'name'))}</span>
          <span id="home-wx-pill">${statusPillHtml('offline', wxLabelMap)}</span>
        </div>
        <div class="kpi-value" id="home-wx-val">${escapeHtml(tokyoBase.icon)} ${escapeHtml(tokyoBase.temp)}°C</div>
        <div class="kpi-note" id="home-wx-note">${escapeHtml(locField(tokyoBase, 'cond'))} · ${escapeHtml(locField(tokyoBase, 'umbrella'))}</div>
      </button>

      <button type="button" class="card card-compact card-hover" style="text-align:left;cursor:pointer" data-go="life-fx">
        <div class="row-between" style="gap:6px;flex-wrap:wrap;align-items:flex-start">
          <span class="kpi-label">${escapeHtml(t('home.fxTitle'))} · JPY → ${escapeHtml(prefCur)}</span>
          <span id="home-fx-pill">${statusPillHtml('offline', fxLabelMap)}</span>
        </div>
        <div class="kpi-value mono" id="home-fx-val">¥1 = ${escapeHtml(formatFxUnitRate(baseFxRate, prefCur))}</div>
        <div class="kpi-note" id="home-fx-note">¥10,000 ≈ ${escapeHtml(formatCurrency(baseFxRate * 10000, prefCur, locale))}</div>
      </button>

      <button type="button" class="card card-compact card-hover" style="text-align:left;cursor:pointer" data-go="life-trash">
        <div class="kpi-label">${escapeHtml(t('home.trashTitle'))} (${escapeHtml(todayLabel)})</div>
        <div class="kpi-value" style="font-size:15.5px;margin:8px 0 4px">${escapeHtml(todayTrash)}</div>
        <div class="kpi-note">${escapeHtml(wardShort)} · ${escapeHtml(t('home.before8am'))}</div>
      </button>

      <button type="button" class="card card-compact card-hover" style="text-align:left;cursor:pointer" data-go="life-holidays">
        <div class="kpi-label">${escapeHtml(t('home.nextHolidayTitle'))}</div>
        <div class="kpi-value" style="font-size:16.5px;margin:8px 0 4px">${escapeHtml(locField(nextHoliday, 'name'))}</div>
        <div class="kpi-note mono">${escapeHtml(nextHoliday.date)} · ${escapeHtml(nextHoliday.jp)}</div>
      </button>
    </section>

    <div class="grid-sidebar-right mb-3">
      <section class="card">
        <div class="row-between mb-2">
          <div>
            <h2 class="section-title">${escapeHtml(t('home.shortcutsTitle'))}</h2>
            <p class="text-sm text-muted" style="margin:2px 0 0">${escapeHtml(t('home.shortcutsSub'))}</p>
          </div>
          <button type="button" class="link-more" data-go="life-map">${escapeHtml(t('home.openMapLink'))}</button>
        </div>
        <div class="grid-3">
          ${shortcuts.map((x) => `
            <button type="button" class="card card-compact card-hover" style="text-align:left;border:1px solid var(--border);background:var(--surface-warm)" data-go="${escapeHtml(x.k)}">
              <div style="font-size:19px;margin-bottom:6px" aria-hidden="true">${x.ic}</div>
              <div class="fw-700" style="font-size:13.5px">${escapeHtml(t(x.tKey))}</div>
              <div class="text-xs text-muted mt-1">${escapeHtml(t(x.dKey))}</div>
            </button>
          `).join('')}
        </div>
      </section>

      <section class="card">
        <div class="row-between mb-2" style="gap:8px;flex-wrap:wrap">
          <h2 class="section-title">${escapeHtml(t('home.progressTitle'))}</h2>
          <span class="tag tag-matcha">${escapeHtml(s.profile?.level || 'N5')} · ${escapeHtml(t('account.profile.streakLabel', { days: s.profile?.streak || 0 }))}</span>
        </div>
        <div class="mb-2">
          <div class="row-between text-sm mb-1" style="gap:8px">
            <span>${escapeHtml(t('home.goalLabel', { goal: s.profile?.target || '' }))}</span>
            <strong class="mono">${coursePct}%</strong>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${coursePct}%"></div></div>
        </div>
        <div class="grid-2 mt-2 mb-2">
          <div style="padding:10px;border-radius:8px;background:var(--bg)">
            <div class="text-xs text-muted">${escapeHtml(t('home.vocabLearned'))}</div>
            <div class="fw-700 mono" style="font-size:18px">${vocabDone}</div>
          </div>
          <div style="padding:10px;border-radius:8px;background:var(--bg)">
            <div class="text-xs text-muted">${escapeHtml(t('account.history.grammarCount'))}</div>
            <div class="fw-700 mono" style="font-size:18px">${grammarDone}</div>
          </div>
          <div style="padding:10px;border-radius:8px;background:var(--bg)">
            <div class="text-xs text-muted">${escapeHtml(t('home.examsTaken'))}</div>
            <div class="fw-700 mono" style="font-size:18px">${examsDone}</div>
          </div>
          <div style="padding:10px;border-radius:8px;background:var(--bg)">
            <div class="text-xs text-muted">${escapeHtml(t('study.flashcard.dueTab'))}</div>
            <div class="fw-700 mono" style="font-size:18px">${dueCards}</div>
          </div>
        </div>
        <div class="row-wrap mt-2">
          <button type="button" class="btn btn-sm btn-secondary" data-go="study-kana">${escapeHtml(t('nav.kana'))}</button>
          <button type="button" class="btn btn-sm btn-secondary" data-go="study-kanji">${escapeHtml(t('nav.kanji'))}</button>
          <button type="button" class="btn btn-sm btn-secondary" data-go="study-speaking">${escapeHtml(t('nav.speaking'))}</button>
        </div>
      </section>
    </div>

    <div class="section-title-row">
      <h2 class="section-title">${escapeHtml(t('home.featuredCourses'))}</h2>
      <button type="button" class="link-more" data-go="academy-courses">${escapeHtml(t('common.viewAll'))} (${s.courses.length}) →</button>
    </div>
    <div class="grid-3">
      ${featuredCourses.map((c) => {
        const title = tData(c, 'title');
        const desc = tData(c, 'desc');
        const category = tData(c, 'category');
        const thumbJpg = sanitizeLocalAssetPath(c.thumb || './assets/course_jlpt.jpg');
        const rawWebp = c.thumbWebp || (typeof c.thumb === 'string' && c.thumb.endsWith('.jpg') ? c.thumb.replace(/\.jpg$/i, '.webp') : '');
        const thumbWebp = rawWebp ? sanitizeLocalAssetPath(rawWebp, '') : '';
        return `
          <article class="card card-compact card-hover course-card">
            <picture>
              ${thumbWebp ? `<source srcset="${escapeHtml(thumbWebp)}" type="image/webp" />` : ''}
              <img class="course-thumb" src="${escapeHtml(thumbJpg)}" alt="${escapeHtml(title)}" loading="lazy" />
            </picture>
            <div class="row-between mb-1">
              <span class="tag tag-indigo">${escapeHtml(category)}</span>
              <span class="text-xs text-muted">${escapeHtml(c.level)} · ${escapeHtml(t('academy.courses.lessons', { count: c.lessons }))}</span>
            </div>
            <h3 style="margin:4px 0 6px;font-size:15px;line-height:1.35">${escapeHtml(title)}</h3>
            <p class="text-xs text-muted" style="margin:0 0 12px">${escapeHtml(desc)}</p>
            <div class="course-card-footer">
              <strong class="mono" style="color:${Number(c.price) === 0 ? 'var(--matcha)' : 'var(--ink)'}">${escapeHtml(formatVND(c.price))}</strong>
              <button type="button" class="btn btn-sm btn-secondary" data-go="academy-courses">${escapeHtml(t('common.details'))}</button>
            </div>
          </article>
        `;
      }).join('')}
    </div>
  `;

  container.querySelectorAll('[data-go]').forEach((el) => {
    el.addEventListener('click', () => navigate(el.dataset.go));
  });
  container.querySelector('#home-lang-btn')?.addEventListener('click', () => {
    import('../app.js').then(({ openLanguageModal }) => {
      if (typeof openLanguageModal === 'function') openLanguageModal();
    }).catch(() => {});
  });

  // Async live weather KPI hydration
  fetchLiveWeather(tokyoBase).then((res) => {
    if (!alive || !res?.data) return;
    const wx = res.data;
    const valEl = container.querySelector('#home-wx-val');
    const noteEl = container.querySelector('#home-wx-note');
    const pillEl = container.querySelector('#home-wx-pill');
    if (valEl) valEl.textContent = `${wx.icon || '🌤️'} ${wx.temp}°C`;
    if (noteEl) noteEl.textContent = `${locField(wx, 'cond')} · ${locField(wx, 'umbrella')}`;
    if (pillEl) pillEl.innerHTML = statusPillHtml(res.source, wxLabelMap);
  }).catch(() => {});

  // Async live FX KPI hydration
  fetchLiveFxRates().then((res) => {
    if (!alive || !res?.rates) return;
    const liveRate = Number(res.rates[fxPairKey]);
    if (!Number.isFinite(liveRate) || liveRate <= 0) return;
    const valEl = container.querySelector('#home-fx-val');
    const noteEl = container.querySelector('#home-fx-note');
    const pillEl = container.querySelector('#home-fx-pill');
    if (valEl) valEl.textContent = `¥1 = ${formatFxUnitRate(liveRate, prefCur)}`;
    if (noteEl) noteEl.textContent = `¥10,000 ≈ ${formatCurrency(liveRate * 10000, prefCur, locale)}`;
    if (pillEl) pillEl.innerHTML = statusPillHtml(res.source, fxLabelMap);
  }).catch(() => {});

  return () => {
    alive = false;
  };
}
