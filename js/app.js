// Main Application Router, Navigation Shell & Global Search (Cmd/Ctrl+K)
import { getState, updateState, subscribe, closeModal, escapeHtml, getInitials, toast } from './store.js';
import { VOCAB_LIST, KANJI_LIST } from './data/study.js';
import { renderHome } from './views/home.js';
import {
  renderNearby, renderMap, renderWeather, renderTransit,
  renderFx, renderHolidays, renderTrash, renderEmergency, renderAdminGuides,
} from './views/life.js';
import {
  renderKana, renderVocab, renderGrammar, renderKanji,
  renderListening, renderReading, renderSpeaking, renderFlashcard,
} from './views/study.js';
import {
  renderVideos, renderCourses, renderJLPT, renderJFT,
  renderTokutei, renderPaidExams, renderPDFs,
} from './views/academy.js';
import {
  renderProfile, renderMyCourses, renderHistory, renderResults,
  renderOrders, renderBilling,
} from './views/account.js';
import {
  renderAdminUsers, renderAdminCourses, renderAdminVideos,
  renderAdminExams, renderAdminPayments, renderAdminRevenue,
} from './views/admin.js';

const NAV_TREE = [
  {
    id: 'life',
    icon: '🇯🇵',
    label: 'CUỘC SỐNG NHẬT BẢN',
    items: [
      { id: 'life-nearby', label: 'Tìm địa điểm gần đây', render: renderNearby },
      { id: 'life-map', label: 'Bản đồ', render: renderMap },
      { id: 'life-weather', label: 'Thời tiết', render: renderWeather },
      { id: 'life-transit', label: 'Giao thông', render: renderTransit },
      { id: 'life-fx', label: 'Tỷ giá tiền tệ', render: renderFx },
      { id: 'life-holidays', label: 'Lịch nghỉ lễ', render: renderHolidays },
      { id: 'life-trash', label: 'Lịch đổ rác', render: renderTrash },
      { id: 'life-emergency', label: 'Bệnh viện và cấp cứu', render: renderEmergency },
      { id: 'life-admin', label: 'Thủ tục hành chính', render: renderAdminGuides },
    ],
  },
  {
    id: 'study',
    icon: '📚',
    label: 'HỌC TIẾNG NHẬT',
    items: [
      { id: 'study-kana', label: 'Hiragana / Katakana', render: renderKana },
      { id: 'study-vocab', label: 'Từ vựng N5 → N1', render: renderVocab },
      { id: 'study-grammar', label: 'Ngữ pháp N5 → N1', render: renderGrammar },
      { id: 'study-kanji', label: 'Kanji', render: renderKanji },
      { id: 'study-listening', label: 'Luyện nghe', render: renderListening },
      { id: 'study-reading', label: 'Luyện đọc', render: renderReading },
      { id: 'study-speaking', label: 'Luyện nói', render: renderSpeaking },
      { id: 'study-flashcard', label: 'Flashcard', render: renderFlashcard },
    ],
  },
  {
    id: 'academy',
    icon: '🎓',
    label: 'JAPAN ACADEMY',
    items: [
      { id: 'academy-videos', label: 'Video bài giảng', render: renderVideos },
      { id: 'academy-courses', label: 'Khóa học', render: renderCourses },
      { id: 'academy-jlpt', label: 'Thi thử JLPT', render: renderJLPT },
      { id: 'academy-jft', label: 'Thi thử JFT-Basic', render: renderJFT },
      { id: 'academy-tokutei', label: 'Thi thử Tokutei Ginou', render: renderTokutei },
      { id: 'academy-paid-exams', label: 'Đề thi có trả phí', render: renderPaidExams },
      { id: 'academy-pdfs', label: 'Tài liệu PDF', render: renderPDFs },
    ],
  },
  {
    id: 'account',
    icon: '👤',
    label: 'TÀI KHOẢN',
    items: [
      { id: 'account-profile', label: 'Hồ sơ cá nhân', render: renderProfile },
      { id: 'account-my-courses', label: 'Khóa học của tôi', render: renderMyCourses },
      { id: 'account-history', label: 'Lịch sử học tập', render: renderHistory },
      { id: 'account-results', label: 'Kết quả thi', render: renderResults },
      { id: 'account-orders', label: 'Đơn hàng', render: renderOrders },
      { id: 'account-billing', label: 'Thanh toán', render: renderBilling },
    ],
  },
  {
    id: 'admin',
    icon: '⚙️',
    label: 'QUẢN TRỊ',
    items: [
      { id: 'admin-users', label: 'Quản lý người dùng', render: renderAdminUsers },
      { id: 'admin-courses', label: 'Quản lý khóa học', render: renderAdminCourses },
      { id: 'admin-videos', label: 'Quản lý video', render: renderAdminVideos },
      { id: 'admin-exams', label: 'Quản lý đề thi', render: renderAdminExams },
      { id: 'admin-payments', label: 'Quản lý thanh toán', render: renderAdminPayments },
      { id: 'admin-revenue', label: 'Thống kê doanh thu', render: renderAdminRevenue },
    ],
  },
];

const ROUTE_MAP = new Map([['home', { groupLabel: 'Trang chủ', label: 'Trang chủ', render: renderHome }]]);
NAV_TREE.forEach((g) => g.items.forEach((item) => ROUTE_MAP.set(item.id, { groupId: g.id, groupLabel: g.label, ...item })));

let currentRoute = 'home';
const openGroups = new Set(['life', 'study', 'academy', 'account', 'admin']);

function renderSidebar() {
  const nav = document.getElementById('sidebar-nav');
  if (!nav) return;
  nav.innerHTML = `
    <button type="button" class="nav-home-btn ${currentRoute === 'home' ? 'active' : ''}" data-route="home">
      <span aria-hidden="true">🏠</span>
      <span>Trang chủ</span>
    </button>
    ${NAV_TREE.map((g) => `
      <div class="nav-group ${openGroups.has(g.id) ? 'open' : ''}" data-group="${g.id}">
        <button type="button" class="nav-group-btn" data-toggle-group="${g.id}">
          <span class="group-label"><span>${g.icon}</span><span>${g.label}</span></span>
          <svg class="chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m9 18 6-6-6-6"/></svg>
        </button>
        <div class="nav-group-items">
          ${g.items.map((item) => `
            <button type="button" class="nav-item ${currentRoute === item.id ? 'active' : ''}" data-route="${item.id}">
              <span>${item.label}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `).join('')}
  `;

  nav.querySelectorAll('[data-toggle-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const gid = btn.dataset.toggleGroup;
      if (openGroups.has(gid)) openGroups.delete(gid); else openGroups.add(gid);
      btn.closest('.nav-group')?.classList.toggle('open', openGroups.has(gid));
    });
  });

  nav.querySelectorAll('[data-route]').forEach((btn) => {
    btn.addEventListener('click', () => navigate(btn.dataset.route));
  });
}

function syncChrome() {
  const s = getState();
  const badge = document.getElementById('cart-badge');
  if (badge) {
    badge.textContent = String(s.cart.length);
    badge.classList.toggle('hidden', s.cart.length === 0);
  }
  const avatar = document.getElementById('topbar-avatar');
  if (avatar) avatar.textContent = getInitials(s.profile.name);
  const roleLabel = document.getElementById('role-switch-label');
  if (roleLabel) roleLabel.textContent = s.role;
  const streakEl = document.getElementById('sidebar-streak-val');
  if (streakEl) streakEl.textContent = `${s.profile.streak} ngày`;
}

function setBreadcrumb(routeId) {
  const el = document.getElementById('breadcrumb');
  const meta = ROUTE_MAP.get(routeId);
  if (!el || !meta) return;
  if (routeId === 'home') {
    el.innerHTML = '<span>JAPAN LIFE</span><span class="crumb-sep">/</span><strong>Trang chủ</strong>';
  } else {
    el.innerHTML = `<span>${escapeHtml(meta.groupLabel)}</span><span class="crumb-sep">/</span><strong>${escapeHtml(meta.label)}</strong>`;
  }
}

export function navigate(routeId, params = {}) {
  const meta = ROUTE_MAP.get(routeId) ? routeId : 'home';
  currentRoute = meta;
  if (window.location.hash !== `#${meta}`) {
    window.history.pushState(null, '', `#${meta}`);
  }
  const info = ROUTE_MAP.get(meta);
  if (info?.groupId) openGroups.add(info.groupId);

  const main = document.getElementById('app-main');
  if (main) {
    main.innerHTML = '';
    main.style.animation = 'none';
    void main.offsetHeight;
    main.style.animation = '';
    info.render(main, navigate, params);
    main.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  setBreadcrumb(meta);
  renderSidebar();
  syncChrome();
  closeMobileSidebar();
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
  modal?.classList.remove('hidden');
  input.value = '';
  renderSearchResults('');
  setTimeout(() => input?.focus(), 30);
}

function closeSearch() {
  document.getElementById('search-modal')?.classList.add('hidden');
}

function renderSearchResults(raw) {
  const q = raw.trim().toLowerCase();
  const s = getState();
  const box = document.getElementById('global-search-results');
  const results = [];

  ROUTE_MAP.forEach((meta, id) => {
    if (!q || (meta.label + ' ' + meta.groupLabel).toLowerCase().includes(q)) {
      results.push({ type: meta.groupLabel, title: meta.label, route: id });
    }
  });
  if (q) {
    VOCAB_LIST.filter((v) => (v.word + v.kana + v.meaning).toLowerCase().includes(q)).slice(0, 4).forEach((v) => {
      results.push({ type: `Từ vựng ${v.level}`, title: `${v.word} (${v.kana}) — ${v.meaning}`, route: 'study-vocab' });
    });
    KANJI_LIST.filter((k) => (k.char + k.hanviet + k.meaning).toLowerCase().includes(q)).slice(0, 3).forEach((k) => {
      results.push({ type: `Kanji ${k.level}`, title: `${k.char} (${k.hanviet}) — ${k.meaning}`, route: 'study-kanji' });
    });
    s.courses.filter((c) => c.title.toLowerCase().includes(q)).slice(0, 3).forEach((c) => {
      results.push({ type: 'Khóa học', title: c.title, route: 'academy-courses' });
    });
  }

  box.innerHTML = results.slice(0, 14).length
    ? results.slice(0, 14).map((r) => `
        <button type="button" class="search-result-item" data-sr="${r.route}">
          <span class="fw-600">${escapeHtml(r.title)}</span>
          <span class="tag">${escapeHtml(r.type)}</span>
        </button>
      `).join('')
    : '<div class="empty-state" style="padding:20px;margin:8px">Không tìm thấy kết quả phù hợp.</div>';

  box.querySelectorAll('[data-sr]').forEach((b) => b.addEventListener('click', () => {
    closeSearch();
    navigate(b.dataset.sr);
  }));
}

function init() {
  document.getElementById('menu-toggle')?.addEventListener('click', openMobileSidebar);
  document.getElementById('sidebar-close')?.addEventListener('click', closeMobileSidebar);
  document.getElementById('sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);

  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(el.dataset.nav);
    });
  });

  document.getElementById('role-switch-btn')?.addEventListener('click', () => {
    updateState((st) => {
      st.role = st.role === 'Học viên' ? 'Quản trị viên' : 'Học viên';
    });
    const role = getState().role;
    toast(`Đã chuyển sang chế độ: ${role}`, 'success');
    if (role === 'Quản trị viên') navigate('admin-revenue');
    else navigate('home');
  });

  document.getElementById('global-search-trigger')?.addEventListener('click', openSearch);
  document.querySelector('[data-close-search]')?.addEventListener('click', closeSearch);
  document.getElementById('global-search-input')?.addEventListener('input', (e) => renderSearchResults(e.target.value));
  document.getElementById('search-modal')?.addEventListener('click', (e) => { if (e.target.id === 'search-modal') closeSearch(); });

  document.getElementById('app-modal-close')?.addEventListener('click', closeModal);
  document.getElementById('app-modal')?.addEventListener('click', (e) => { if (e.target.id === 'app-modal') closeModal(); });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
    if (e.key === 'Escape') { closeSearch(); closeModal(); closeMobileSidebar(); }
  });

  window.addEventListener('popstate', () => {
    const hash = window.location.hash.replace('#', '') || 'home';
    navigate(hash);
  });

  subscribe(syncChrome);

  const initial = window.location.hash.replace('#', '') || 'home';
  navigate(initial);
}

init();
