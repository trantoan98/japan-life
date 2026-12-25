// Main Application Router, Navigation Shell, i18n, Theme & Global Search (Cmd/Ctrl+K)
import {
  initI18n,
  setLocale,
  getLocale,
  getLocaleMeta,
  normalizeLocale,
  onLocaleChange,
  SUPPORTED_LOCALES,
  t,
  tData,
} from './i18n/index.js';
import { registerShellHandlers } from './shell.js';
import {
  getState,
  updateState,
  subscribe,
  closeModal,
  openModal,
  escapeHtml,
  getInitials,
  toast,
  isAdminMode,
} from './store.js';
import {
  setSystemBarTheme,
  initNativeShell,
  hapticImpact,
  isNativeApp,
} from './services/native.js';
import { isExternalPaymentAllowed } from './services/iap.js';
import { VOCAB_LIST, KANJI_LIST } from './data/study.js';
import { renderHome } from './views/home.js';
import {
  renderNearby,
  renderMap,
  renderWeather,
  renderTransit,
  renderFx,
  renderHolidays,
  renderTrash,
  renderEmergency,
  renderAdminGuides,
} from './views/life.js';
import {
  renderEarthquake,
  renderSalaryCalc,
  renderTemplates,
} from './views/tools.js';
import {
  renderKana,
  renderVocab,
  renderGrammar,
  renderKanji,
  renderListening,
  renderReading,
  renderSpeaking,
  renderFlashcard,
} from './views/study.js';
import {
  renderVideos,
  renderCourses,
  renderJLPT,
  renderJFT,
  renderTokutei,
  renderPaidExams,
  renderPDFs,
} from './views/academy.js';
import * as accountViews from './views/account.js';
import {
  renderAdminUsers,
  renderAdminCourses,
  renderAdminVideos,
  renderAdminExams,
  renderAdminPayments,
  renderAdminRevenue,
} from './views/admin.js';

const SHORT_CODE_MAP = {
  'zh-CN': 'ZH',
  'pt-BR': 'PT',
};

const ICON_MOON = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
const ICON_SUN = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
const ICON_CHECK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

const NAV_TREE = [
  {
    id: 'life',
    icon: '🇯🇵',
    labelKey: 'nav.life',
    items: [
      { id: 'life-nearby', labelKey: 'nav.nearby', render: renderNearby },
      { id: 'life-map', labelKey: 'nav.map', render: renderMap },
      { id: 'life-weather', labelKey: 'nav.weather', render: renderWeather },
      { id: 'life-transit', labelKey: 'nav.transit', render: renderTransit },
      { id: 'life-fx', labelKey: 'nav.fx', render: renderFx },
      { id: 'life-holidays', labelKey: 'nav.holidays', render: renderHolidays },
      { id: 'life-trash', labelKey: 'nav.trash', render: renderTrash },
      { id: 'life-earthquake', labelKey: 'life.earthquake.nav', render: renderEarthquake },
      { id: 'life-salary', labelKey: 'life.salary.nav', render: renderSalaryCalc },
      { id: 'life-templates', labelKey: 'life.templates.nav', render: renderTemplates },
      { id: 'life-emergency', labelKey: 'nav.emergency', render: renderEmergency },
      { id: 'life-admin', labelKey: 'nav.adminGuides', render: renderAdminGuides },
    ],
  },
  {
    id: 'study',
    icon: '📚',
    labelKey: 'nav.study',
    items: [
      { id: 'study-kana', labelKey: 'nav.kana', render: renderKana },
      { id: 'study-vocab', labelKey: 'nav.vocab', render: renderVocab },
      { id: 'study-grammar', labelKey: 'nav.grammar', render: renderGrammar },
      { id: 'study-kanji', labelKey: 'nav.kanji', render: renderKanji },
      { id: 'study-listening', labelKey: 'nav.listening', render: renderListening },
      { id: 'study-reading', labelKey: 'nav.reading', render: renderReading },
      { id: 'study-speaking', labelKey: 'nav.speaking', render: renderSpeaking },
      { id: 'study-flashcard', labelKey: 'nav.flashcard', render: renderFlashcard },
    ],
  },
  {
    id: 'academy',
    icon: '🎓',
    labelKey: 'nav.academy',
    items: [
      { id: 'academy-videos', labelKey: 'nav.videos', render: renderVideos },
      { id: 'academy-courses', labelKey: 'nav.courses', render: renderCourses },
      { id: 'academy-jlpt', labelKey: 'nav.jlpt', render: renderJLPT },
      { id: 'academy-jft', labelKey: 'nav.jft', render: renderJFT },
      { id: 'academy-tokutei', labelKey: 'nav.tokutei', render: renderTokutei },
      { id: 'academy-paid-exams', labelKey: 'nav.paidExams', render: renderPaidExams },
      { id: 'academy-pdfs', labelKey: 'nav.pdfs', render: renderPDFs },
    ],
  },
  {
    id: 'account',
    icon: '👤',
    labelKey: 'nav.account',
    items: [
      { id: 'account-profile', labelKey: 'nav.profile', render: (c, n, p) => accountViews.renderProfile(c, n, p) },
      { id: 'account-my-courses', labelKey: 'nav.myCourses', render: (c, n, p) => accountViews.renderMyCourses(c, n, p) },
      { id: 'account-history', labelKey: 'nav.history', render: (c, n, p) => accountViews.renderHistory(c, n, p) },
      { id: 'account-results', labelKey: 'nav.results', render: (c, n, p) => accountViews.renderResults(c, n, p) },
      { id: 'account-orders', labelKey: 'nav.orders', render: (c, n, p) => accountViews.renderOrders(c, n, p) },
      { id: 'account-billing', labelKey: 'nav.billing', render: (c, n, p) => accountViews.renderBilling(c, n, p) },
      {
        id: 'account-settings',
        labelKey: 'nav.settings',
        render: (c, n, p) => (typeof accountViews.renderSettings === 'function'
          ? accountViews.renderSettings(c, n, p)
          : accountViews.renderProfile(c, n, p)),
      },
      {
        id: 'account-legal',
        labelKey: 'nav.legal',
        render: (c, n, p) => (typeof accountViews.renderLegal === 'function'
          ? accountViews.renderLegal(c, n, p)
          : accountViews.renderProfile(c, n, p)),
      },
    ],
  },
  {
    id: 'admin',
    icon: '⚙️',
    labelKey: 'nav.admin',
    adminOnly: true,
    items: [
      { id: 'admin-users', labelKey: 'nav.adminUsers', render: renderAdminUsers },
      { id: 'admin-courses', labelKey: 'nav.adminCourses', render: renderAdminCourses },
      { id: 'admin-videos', labelKey: 'nav.adminVideos', render: renderAdminVideos },
      { id: 'admin-exams', labelKey: 'nav.adminExams', render: renderAdminExams },
      { id: 'admin-payments', labelKey: 'nav.adminPayments', render: renderAdminPayments },
      { id: 'admin-revenue', labelKey: 'nav.adminRevenue', render: renderAdminRevenue },
    ],
  },
];

const BOTTOM_TABS = [
  {
    id: 'home',
    groupId: 'home',
    route: 'home',
    labelKey: 'bottomNav.home',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10.5 9-7 9 7"/><path d="M5 9.5V20h14V9.5"/><path d="M9.5 20v-6h5v6"/></svg>',
  },
  {
    id: 'life',
    groupId: 'life',
    route: 'life-nearby',
    labelKey: 'bottomNav.life',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14.5 14.5 0 0 1 0 18 14.5 14.5 0 0 1 0-18"/></svg>',
  },
  {
    id: 'study',
    groupId: 'study',
    route: 'study-flashcard',
    labelKey: 'bottomNav.study',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  },
  {
    id: 'academy',
    groupId: 'academy',
    route: 'academy-courses',
    labelKey: 'bottomNav.academy',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 10-10-5-10 5 10 5 10-5z"/><path d="M6 12v5c0 1.66 2.69 3 6 3s6-1.34 6-3v-5"/></svg>',
  },
  {
    id: 'account',
    groupId: 'account',
    route: 'account-profile',
    labelKey: 'bottomNav.account',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.8 3.6-6.5 8-6.5s8 2.7 8 6.5"/></svg>',
  },
];

const ROUTE_MAP = new Map([
  ['home', { id: 'home', groupId: 'home', groupLabelKey: 'nav.home', labelKey: 'nav.home', render: renderHome }],
]);
NAV_TREE.forEach((g) => {
  g.items.forEach((item) => {
    ROUTE_MAP.set(item.id, {
      groupId: g.id,
      groupLabelKey: g.labelKey,
      adminOnly: Boolean(g.adminOnly),
      ...item,
    });
  });
});

let currentRoute = 'home';
let currentParams = {};
const openGroups = new Set(['life', 'study', 'academy', 'account', 'admin']);
let activeCleanup = null;
let leaveGuard = null;

let appliedThemeMode = null;
let systemMediaQuery = null;
let systemThemeListener = null;
let disposeNativeShell = null;
let unsubscribeStore = null;
let unsubscribeLocale = null;

function getShortLangCode(code) {
  return SHORT_CODE_MAP[code] || String(code || 'VI').toUpperCase();
}

function getVisibleNavTree() {
  const adminEnabled = isAdminMode();
  return NAV_TREE.filter((g) => !g.adminOnly || adminEnabled);
}

function resolveTheme(mode) {
  if (mode === 'dark' || mode === 'light') return mode;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

function detachSystemThemeListener() {
  if (!systemMediaQuery || !systemThemeListener) return;
  try {
    if (typeof systemMediaQuery.removeEventListener === 'function') {
      systemMediaQuery.removeEventListener('change', systemThemeListener);
    } else if (typeof systemMediaQuery.removeListener === 'function') {
      systemMediaQuery.removeListener(systemThemeListener);
    }
  } catch {
    // ignore
  }
  systemThemeListener = null;
}

function updateThemeButton(resolved) {
  const btn = document.getElementById('theme-toggle-btn');
  if (!btn) return;
  const isDark = resolved === 'dark';
  btn.innerHTML = isDark ? ICON_SUN : ICON_MOON;
  const label = isDark ? t('common.themeLight') : t('common.themeDark');
  btn.setAttribute('aria-label', label);
  btn.setAttribute('title', label);
}

export function applyTheme(themeMode) {
  const normalized = themeMode === 'dark' || themeMode === 'light' || themeMode === 'system'
    ? themeMode
    : 'system';
  appliedThemeMode = normalized;

  detachSystemThemeListener();

  const applyResolved = () => {
    const resolved = resolveTheme(normalized);
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.dataset.theme = resolved;
      const statusMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
      if (statusMeta) {
        statusMeta.setAttribute('content', resolved === 'dark' ? 'black-translucent' : 'default');
      }
    }
    updateThemeButton(resolved);
    setSystemBarTheme(resolved === 'dark');
  };

  applyResolved();

  if (normalized === 'system' && typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    systemMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    systemThemeListener = () => {
      if (appliedThemeMode === 'system') applyResolved();
    };
    try {
      if (typeof systemMediaQuery.addEventListener === 'function') {
        systemMediaQuery.addEventListener('change', systemThemeListener);
      } else if (typeof systemMediaQuery.addListener === 'function') {
        systemMediaQuery.addListener(systemThemeListener);
      }
    } catch {
      // ignore
    }
  }
}

export function toggleTheme() {
  const currentResolved = resolveTheme(getState().theme);
  const nextMode = currentResolved === 'dark' ? 'light' : 'dark';
  updateState((s) => {
    s.theme = nextMode;
  });
  applyTheme(nextMode);
  hapticImpact('light');
}

export function setLeaveGuard(fn) {
  leaveGuard = typeof fn === 'function' ? fn : null;
}

function getRoleDisplay(roleVal) {
  return roleVal === 'Quản trị viên' ? t('app.roleAdmin') : t('app.roleStudent');
}

function ensureRoleSwitchButton() {
  const footer = document.getElementById('sidebar-footer');
  if (!footer) return;

  const existing = document.getElementById('role-switch-btn');
  if (!isAdminMode()) {
    if (existing) existing.remove();
    return;
  }

  let btn = existing;
  if (!btn) {
    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'role-switch-btn';
    btn.className = 'role-chip-btn';
    btn.innerHTML = '<span id="role-switch-label"></span><span id="role-switch-hint" class="role-switch-hint"></span>';
    btn.addEventListener('click', () => {
      updateState((st) => {
        st.role = st.role === 'Học viên' ? 'Quản trị viên' : 'Học viên';
      });
      const role = getState().role;
      toast(t('app.roleSwitched', { role: getRoleDisplay(role) }), 'success');
      if (role === 'Quản trị viên') navigate('admin-revenue');
      else navigate('home');
    });
    footer.appendChild(btn);
  }

  const labelEl = document.getElementById('role-switch-label');
  const hintEl = document.getElementById('role-switch-hint');
  if (labelEl) labelEl.textContent = getRoleDisplay(getState().role);
  if (hintEl) hintEl.textContent = t('app.roleSwitch');
  btn.setAttribute('title', t('app.roleSwitch'));
}

function renderStaticChrome() {
  const s = getState();
  const localeCode = getLocale();
  const meta = getLocaleMeta(localeCode);

  document.title = `${t('app.title')} — ${t('app.subtitle')}`;

  const sidebar = document.getElementById('sidebar');
  if (sidebar) sidebar.setAttribute('aria-label', t('common.menuOpen'));

  const brandTagline = document.getElementById('brand-tagline');
  if (brandTagline) brandTagline.textContent = t('app.tagline');

  const sidebarClose = document.getElementById('sidebar-close');
  if (sidebarClose) sidebarClose.setAttribute('aria-label', t('common.menuClose'));

  const menuToggle = document.getElementById('menu-toggle');
  if (menuToggle) menuToggle.setAttribute('aria-label', t('common.menuOpen'));

  const streakVal = document.getElementById('sidebar-streak-val');
  if (streakVal) streakVal.textContent = t('account.profile.streakLabel', { days: s.profile.streak });

  const streakLabel = document.getElementById('sidebar-streak-label');
  if (streakLabel) streakLabel.textContent = t('account.history.title');

  const searchTrigger = document.getElementById('global-search-trigger');
  if (searchTrigger) searchTrigger.setAttribute('aria-label', t('common.search'));

  const searchPlaceholder = document.getElementById('search-trigger-placeholder');
  if (searchPlaceholder) searchPlaceholder.textContent = t('app.searchPlaceholder');

  const langBtn = document.getElementById('lang-switch-btn');
  if (langBtn) {
    langBtn.innerHTML = `<span class="lang-btn-flag" aria-hidden="true">${escapeHtml(meta.flag)}</span><span class="lang-btn-code">${escapeHtml(getShortLangCode(meta.code))}</span>`;
    langBtn.setAttribute('aria-label', `${t('common.language')}: ${meta.nativeName}`);
    langBtn.setAttribute('title', t('common.chooseLanguage'));
  }

  updateThemeButton(resolveTheme(s.theme));

  const cartBtn = document.getElementById('cart-btn');
  if (cartBtn) {
    cartBtn.setAttribute('aria-label', t('nav.billing'));
    const showCart = isExternalPaymentAllowed();
    cartBtn.classList.toggle('hidden', !showCart);
  }

  const sosBtn = document.getElementById('emergency-quick-btn');
  if (sosBtn) {
    sosBtn.setAttribute('title', t('nav.emergency'));
    sosBtn.setAttribute('aria-label', t('nav.emergency'));
  }

  const avatar = document.getElementById('topbar-avatar');
  if (avatar) {
    avatar.textContent = getInitials(s.profile.name);
    avatar.setAttribute('aria-label', t('nav.profile'));
  }

  const footerCopy = document.getElementById('footer-copy');
  if (footerCopy) {
    const appTitle = t('app.title');
    const rawFooter = t('app.footer');
    if (rawFooter.startsWith(appTitle)) {
      footerCopy.innerHTML = `<strong>${escapeHtml(appTitle)}</strong>${escapeHtml(rawFooter.slice(appTitle.length))}`;
    } else {
      footerCopy.textContent = rawFooter;
    }
  }

  const footerMeta = document.getElementById('footer-meta');
  if (footerMeta) footerMeta.textContent = t('app.footerMeta');

  const searchInput = document.getElementById('global-search-input');
  if (searchInput) searchInput.setAttribute('placeholder', t('app.searchPlaceholder'));

  const searchModalTitle = document.getElementById('search-modal-title');
  if (searchModalTitle) searchModalTitle.textContent = t('common.search');

  const appModalClose = document.getElementById('app-modal-close');
  if (appModalClose) appModalClose.setAttribute('aria-label', t('common.close'));

  const bottomNav = document.getElementById('mobile-bottom-nav');
  if (bottomNav) bottomNav.setAttribute('aria-label', t('common.menuOpen'));

  ensureRoleSwitchButton();
}

function resolveNavLabel(key) {
  const isEn = getLocale() !== 'vi';
  if (key === 'life.earthquake.nav') return isEn ? 'Earthquake (地震)' : 'Động đất (地震情報)';
  if (key === 'life.salary.nav') return isEn ? 'Salary Calc (手取り)' : 'Tính lương thực nhận';
  if (key === 'life.templates.nav') return isEn ? 'Email Templates' : 'Mẫu Email tiếng Nhật';
  return t(key);
}

function renderSidebar() {
  const nav = document.getElementById('sidebar-nav');
  if (!nav) return;

  const groups = getVisibleNavTree();
  nav.innerHTML = `
    <button type="button" class="nav-home-btn ${currentRoute === 'home' ? 'active' : ''}" data-route="home">
      <span aria-hidden="true">🏠</span>
      <span>${escapeHtml(t('nav.home'))}</span>
    </button>
    ${groups.map((g) => `
      <div class="nav-group ${openGroups.has(g.id) ? 'open' : ''}" data-group="${escapeHtml(g.id)}">
        <button type="button" class="nav-group-btn" data-toggle-group="${escapeHtml(g.id)}">
          <span class="group-label"><span aria-hidden="true">${g.icon}</span><span>${escapeHtml(t(g.labelKey))}</span></span>
          <svg class="chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
        </button>
        <div class="nav-group-items">
          ${g.items.map((item) => `
            <button type="button" class="nav-item ${currentRoute === item.id ? 'active' : ''}" data-route="${escapeHtml(item.id)}">
              <span>${escapeHtml(resolveNavLabel(item.labelKey))}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `).join('')}
  `;

  nav.querySelectorAll('[data-toggle-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const gid = btn.dataset.toggleGroup;
      if (openGroups.has(gid)) openGroups.delete(gid);
      else openGroups.add(gid);
      btn.closest('.nav-group')?.classList.toggle('open', openGroups.has(gid));
    });
  });

  nav.querySelectorAll('[data-route]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.route));
  });
}

function renderBottomNav() {
  const bar = document.getElementById('mobile-bottom-nav');
  if (!bar) return;

  const activeInfo = ROUTE_MAP.get(currentRoute);
  const activeGroup = currentRoute === 'home' ? 'home' : (activeInfo?.groupId || 'home');

  bar.innerHTML = BOTTOM_TABS.map((tab) => {
    const isActive = activeGroup === tab.groupId;
    return `
      <button type="button" class="bottom-nav-btn ${isActive ? 'active' : ''}" data-bottom-route="${escapeHtml(tab.route)}" aria-current="${isActive ? 'page' : 'false'}">
        ${tab.icon}
        <span>${escapeHtml(t(tab.labelKey))}</span>
      </button>
    `;
  }).join('');

  bar.querySelectorAll('[data-bottom-route]').forEach((btn) => {
    btn.addEventListener('click', () => {
      hapticImpact('light');
      navigate(btn.dataset.bottomRoute);
    });
  });
}

function syncChrome() {
  const s = getState();
  const badge = document.getElementById('cart-badge');
  const cartCount = Array.isArray(s.cart) ? s.cart.length : 0;
  if (badge) {
    badge.textContent = String(cartCount);
    badge.classList.toggle('hidden', cartCount === 0);
  }
  const cartBtn = document.getElementById('cart-btn');
  if (cartBtn) {
    cartBtn.classList.toggle('hidden', !isExternalPaymentAllowed());
  }

  const avatar = document.getElementById('topbar-avatar');
  if (avatar) avatar.textContent = getInitials(s.profile.name);

  const streakEl = document.getElementById('sidebar-streak-val');
  if (streakEl) streakEl.textContent = t('account.profile.streakLabel', { days: s.profile.streak });

  ensureRoleSwitchButton();

  if (s.theme && s.theme !== appliedThemeMode) {
    applyTheme(s.theme);
  }
}

function setBreadcrumb(routeId) {
  const el = document.getElementById('breadcrumb');
  const meta = ROUTE_MAP.get(routeId);
  if (!el || !meta) return;
  if (routeId === 'home') {
    el.innerHTML = `<span class="breadcrumb-group">${escapeHtml(t('app.title'))}</span><span class="crumb-sep">/</span><strong>${escapeHtml(t('nav.home'))}</strong>`;
  } else {
    el.innerHTML = `<span class="breadcrumb-group">${escapeHtml(t(meta.groupLabelKey))}</span><span class="crumb-sep">/</span><strong>${escapeHtml(resolveNavLabel(meta.labelKey))}</strong>`;
  }
}

function runActiveCleanup() {
  if (typeof activeCleanup === 'function') {
    try {
      activeCleanup();
    } catch (err) {
      console.error('[app] Route cleanup error:', err);
    }
  }
  activeCleanup = null;
}

export function navigate(routeId, params = {}, options = {}) {
  let target = ROUTE_MAP.has(routeId) ? routeId : 'home';
  let info = ROUTE_MAP.get(target);
  let replaced = Boolean(options.replace);

  if (info?.adminOnly && !isAdminMode()) {
    toast(t('common.warning'), 'error');
    target = 'home';
    info = ROUTE_MAP.get('home');
    replaced = true;
  }

  if (!options.bypassGuard && leaveGuard) {
    let allowed = true;
    try {
      allowed = Boolean(leaveGuard());
    } catch (err) {
      console.error('[app] Leave guard error:', err);
      allowed = true;
    }
    if (!allowed) {
      if (options.skipPush && window.location.hash !== `#${currentRoute}`) {
        window.history.replaceState(null, '', `#${currentRoute}`);
      }
      return false;
    }
  }

  leaveGuard = null;
  runActiveCleanup();

  currentRoute = target;
  currentParams = params && typeof params === 'object' ? params : {};

  if (replaced) {
    if (window.location.hash !== `#${target}`) {
      window.history.replaceState(null, '', `#${target}`);
    }
  } else if (!options.skipPush && window.location.hash !== `#${target}`) {
    window.history.pushState(null, '', `#${target}`);
  }

  if (info?.groupId && info.groupId !== 'home') {
    openGroups.add(info.groupId);
  }

  const main = document.getElementById('app-main');
  if (main) {
    main.innerHTML = '';
    main.style.animation = 'none';
    void main.offsetHeight;
    main.style.animation = '';
    const cleanup = info.render(main, navigate, currentParams);
    if (typeof cleanup === 'function') {
      activeCleanup = cleanup;
    }
    main.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  setBreadcrumb(target);
  renderSidebar();
  renderBottomNav();
  syncChrome();
  closeMobileSidebar();
  return true;
}

function rerenderCurrentRoute() {
  navigate(currentRoute, currentParams, { skipPush: true, bypassGuard: true });
}

export function switchLocale(code) {
  const prev = getLocale();
  const normalized = normalizeLocale(code, prev);
  if (normalized !== prev && leaveGuard) {
    let allowed = true;
    try {
      allowed = Boolean(leaveGuard());
    } catch (err) {
      console.error('[app] Leave guard error:', err);
      allowed = true;
    }
    if (!allowed) return prev;
  }
  updateState((st) => {
    st.locale = normalized;
  });
  const next = setLocale(normalized);
  const meta = getLocaleMeta(next);
  if (prev === next) {
    renderStaticChrome();
    renderSidebar();
    renderBottomNav();
    setBreadcrumb(currentRoute);
  }
  toast(`${meta.flag} ${meta.nativeName}`, 'success');
  return next;
}

export function openLanguageModal() {
  const activeCode = getLocale();
  const bodyHtml = `
    <div class="lang-grid" role="list">
      ${SUPPORTED_LOCALES.map((loc) => {
        const isActive = loc.code === activeCode;
        return `
          <button type="button" class="lang-card ${isActive ? 'active' : ''}" data-pick-locale="${escapeHtml(loc.code)}" aria-pressed="${isActive ? 'true' : 'false'}">
            <span class="lang-card-flag" aria-hidden="true">${escapeHtml(loc.flag)}</span>
            <span class="lang-card-meta">
              <span class="lang-card-native">${escapeHtml(loc.nativeName)}</span>
              <span class="lang-card-sub">${escapeHtml(loc.englishName)}</span>
            </span>
            <span class="lang-card-right">
              <span class="lang-currency-pill">${escapeHtml(loc.currency)}</span>
              ${isActive ? `<span class="lang-card-check">${ICON_CHECK}</span>` : ''}
            </span>
          </button>
        `;
      }).join('')}
    </div>
  `;

  const toastContainer = document.getElementById('toast-container');
  if (toastContainer) toastContainer.innerHTML = '';

  openModal({
    title: t('common.chooseLanguage'),
    bodyHtml,
    wide: true,
    onMount: (bodyEl) => {
      bodyEl.querySelectorAll('[data-pick-locale]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const code = btn.dataset.pickLocale;
          hapticImpact('light');
          closeModal();
          switchLocale(code);
        });
      });
    },
  });
}

function openMobileSidebar() {
  document.getElementById('sidebar')?.classList.add('open');
  document.getElementById('sidebar-backdrop')?.classList.add('open');
}

function closeMobileSidebar() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebar-backdrop')?.classList.remove('open');
}

// Global Command Search
function openSearch() {
  const modal = document.getElementById('search-modal');
  const input = document.getElementById('global-search-input');
  if (!modal || !input) return;
  modal.classList.remove('hidden');
  input.value = '';
  renderSearchResults('');
  setTimeout(() => input.focus(), 30);
}

function closeSearch() {
  document.getElementById('search-modal')?.classList.add('hidden');
}

function renderSearchResults(raw) {
  const q = String(raw || '').trim().toLowerCase();
  const s = getState();
  const box = document.getElementById('global-search-results');
  if (!box) return;

  const adminEnabled = isAdminMode();
  const results = [];

  ROUTE_MAP.forEach((meta, id) => {
    if (meta.adminOnly && !adminEnabled) return;
    const label = resolveNavLabel(meta.labelKey);
    const groupLabel = t(meta.groupLabelKey);
    const haystack = `${label} ${groupLabel} ${id}`.toLowerCase();
    if (!q || haystack.includes(q)) {
      results.push({ type: groupLabel, title: label, route: id });
    }
  });

  if (q) {
    VOCAB_LIST.filter((v) => {
      const hay = `${v.word || ''} ${v.kana || ''} ${v.romaji || ''} ${v.meaning || ''} ${v.meaningEn || ''}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 4).forEach((v) => {
      const meaning = tData(v, 'meaning');
      results.push({
        type: `${t('study.vocab.colWord')} ${v.level}`,
        title: `${v.word} (${v.kana}) — ${meaning}`,
        route: 'study-vocab',
      });
    });

    KANJI_LIST.filter((k) => {
      const hay = `${k.char || ''} ${k.hanviet || ''} ${k.meaning || ''} ${k.meaningEn || ''}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 3).forEach((k) => {
      const meaning = tData(k, 'meaning');
      results.push({
        type: `Kanji ${k.level}`,
        title: `${k.char} (${k.hanviet}) — ${meaning}`,
        route: 'study-kanji',
      });
    });

    const courses = Array.isArray(s.courses) ? s.courses : [];
    courses.filter((c) => {
      const hay = `${c.title || ''} ${c.titleEn || ''}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 3).forEach((c) => {
      results.push({
        type: t('nav.courses'),
        title: tData(c, 'title'),
        route: 'academy-courses',
      });
    });
  }

  const sliced = results.slice(0, 14);
  box.innerHTML = sliced.length
    ? sliced.map((r) => `
        <button type="button" class="search-result-item" data-sr="${escapeHtml(r.route)}">
          <span class="fw-600">${escapeHtml(r.title)}</span>
          <span class="tag">${escapeHtml(r.type)}</span>
        </button>
      `).join('')
    : `<div class="empty-state" style="padding:20px;margin:8px">${escapeHtml(t('app.searchEmpty'))}</div>`;

  box.querySelectorAll('[data-sr]').forEach((b) => {
    b.addEventListener('click', () => {
      closeSearch();
      navigate(b.dataset.sr);
    });
  });
}

function handleHardwareBack() {
  const searchModal = document.getElementById('search-modal');
  if (searchModal && !searchModal.classList.contains('hidden')) {
    closeSearch();
    return;
  }

  const appModal = document.getElementById('app-modal');
  if (appModal && !appModal.classList.contains('hidden')) {
    closeModal();
    return;
  }

  const sidebar = document.getElementById('sidebar');
  if (sidebar && sidebar.classList.contains('open')) {
    closeMobileSidebar();
    return;
  }

  if (currentRoute !== 'home') {
    navigate('home');
    return;
  }

  const appPlugin = window.Capacitor?.Plugins?.App;
  try {
    if (typeof appPlugin?.exitApp === 'function') {
      appPlugin.exitApp();
    } else if (typeof appPlugin?.minimizeApp === 'function') {
      appPlugin.minimizeApp();
    }
  } catch {
    // ignore
  }
}

function registerServiceWorker() {
  if (isNativeApp()) return;
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  if (typeof window === 'undefined' || !window.location?.protocol?.startsWith('http')) return;
  try {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  } catch {
    // silent fail in offline/restricted environments
  }
}

function init() {
  const state = getState();
  initI18n(state.locale);
  applyTheme(state.theme || 'system');

  renderStaticChrome();

  document.getElementById('menu-toggle')?.addEventListener('click', openMobileSidebar);
  document.getElementById('sidebar-close')?.addEventListener('click', closeMobileSidebar);
  document.getElementById('sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);

  document.getElementById('lang-switch-btn')?.addEventListener('click', () => {
    hapticImpact('light');
    openLanguageModal();
  });
  document.getElementById('theme-toggle-btn')?.addEventListener('click', toggleTheme);

  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(el.dataset.nav);
    });
  });

  document.getElementById('global-search-trigger')?.addEventListener('click', openSearch);
  document.querySelector('[data-close-search]')?.addEventListener('click', closeSearch);
  document.getElementById('global-search-input')?.addEventListener('input', (e) => renderSearchResults(e.target.value));
  document.getElementById('search-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'search-modal') closeSearch();
  });

  document.getElementById('app-modal-close')?.addEventListener('click', closeModal);
  document.getElementById('app-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'app-modal') closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    }
    if (e.key === 'Escape') {
      closeSearch();
      closeModal();
      closeMobileSidebar();
    }
  });

  window.addEventListener('popstate', () => {
    const hash = window.location.hash.replace('#', '') || 'home';
    navigate(hash, {}, { skipPush: true });
  });

  if (unsubscribeStore) unsubscribeStore();
  unsubscribeStore = subscribe(syncChrome);

  if (unsubscribeLocale) unsubscribeLocale();
  unsubscribeLocale = onLocaleChange(() => {
    renderStaticChrome();
    renderSidebar();
    renderBottomNav();
    setBreadcrumb(currentRoute);
    rerenderCurrentRoute();
  });

  if (disposeNativeShell) disposeNativeShell();
  disposeNativeShell = initNativeShell({
    onBackButton: handleHardwareBack,
    isDark: resolveTheme(state.theme) === 'dark',
  });

  registerServiceWorker();

  const initial = window.location.hash.replace('#', '') || 'home';
  navigate(initial, {}, { replace: true });
}

registerShellHandlers({
  openLanguageModal,
  switchLocale,
  applyTheme,
  setLeaveGuard,
});

init();
