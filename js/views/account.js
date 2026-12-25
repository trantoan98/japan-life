// Views: ACCOUNT (8 sub-modules: profile, myCourses, history, results, orders, billing, settings, legal)
import {
  getState,
  updateState,
  escapeHtml,
  sanitizeUrl,
  sanitizeLocalAssetPath,
  formatVND,
  toast,
  openModal,
  closeModal,
  logHistory,
  resetDemoState,
  deleteAllUserData,
  exportStateJSON,
  importStateJSON,
  getInitials,
  isAdminMode,
} from '../store.js';
import {
  t,
  tData,
  getLocale,
  getLocaleMeta,
  setLocale,
  SUPPORTED_LOCALES,
  formatCurrency,
} from '../i18n/index.js';
import {
  getJSTTodayISO,
  getJSTDateParts,
  addDaysISO,
  daysUntilJST,
} from '../utils/date.js';
import {
  scheduleLocalNotification,
  cancelLocalNotification,
  shareOrExportFile,
  openExternalUrl,
} from '../services/native.js';
import {
  IAP_CATALOG,
  getBillingMode,
  isExternalPaymentAllowed,
  hasOwnedEntitlement,
  purchaseProduct,
  restorePurchases,
} from '../services/iap.js';
import { PDF_RESOURCES } from '../data/academy.js';
import { applyTheme, openLanguageModal, switchLocale } from '../shell.js';
import { buildVisaExpiryIcs, downloadIcsFile } from '../utils/ics.js';
import {
  getSupabaseConfig,
  saveSupabaseConfig,
  getCloudSession,
  signOutCloud,
  isServerAdminSession,
  buildOAuthLoginUrl,
  pushUserProgress,
  pullUserProgress,
} from '../services/supabase.js';

const LEGAL_LAST_UPDATED = '2026-12-25';
const APP_VERSION = '1.0.0';
const BLOOD_TYPES = ['', 'A', 'B', 'O', 'AB'];
const JLPT_LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'];
const DEMO_PAYMENT_METHODS = ['PayPay', 'Konbini Pay', 'Visa / JCB', 'JP/VN Bank'];
const OFFICIAL_SOURCES = [
  { label: 'Immigration Services Agency of Japan (ISA)', url: 'https://www.moj.go.jp/isa/' },
  { label: 'Digital Agency Japan (My Number)', url: 'https://www.digital.go.jp/' },
  { label: 'National Tax Agency Japan (NTA)', url: 'https://www.nta.go.jp/' },
  { label: 'Open-Meteo Weather API', url: 'https://open-meteo.com/' },
  { label: 'ExchangeRate-API (Open Access)', url: 'https://open.er-api.com/' },
];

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

function localizeRole(role) {
  if (role === 'Quản trị viên') return t('app.roleAdmin');
  if (role === 'Học viên') return t('app.roleStudent');
  return role || t('app.roleStudent');
}

function isPaidOrder(status) {
  return status === 'Đã thanh toán';
}

function isPendingOrder(status) {
  return status === 'Chờ thanh toán';
}

function localizeOrderStatus(status) {
  if (isPaidOrder(status)) return t('account.orders.paidStatus');
  if (isPendingOrder(status)) return t('account.orders.pendingStatus');
  return status || t('common.pending');
}

function localizeHistoryCategory(category) {
  const map = {
    'Học tiếng Nhật': 'nav.study',
    'Video bài giảng': 'nav.videos',
    'Luyện nghe': 'nav.listening',
    'Luyện đọc': 'nav.reading',
    'Luyện nói': 'nav.speaking',
    'Từ vựng': 'nav.vocab',
    'Ngữ pháp': 'nav.grammar',
    'Kanji': 'nav.kanji',
    'Flashcard': 'nav.flashcard',
    'Thi thử': 'nav.jlpt',
    'Thủ tục': 'nav.adminGuides',
    'Thanh toán': 'nav.billing',
  };
  return map[category] ? t(map[category]) : (category || t('nav.history'));
}

function confirmModal({ title, body, confirmLabel, cancelLabel, danger = false, onConfirm }) {
  openModal({
    title,
    bodyHtml: `<p class="text-sm" style="margin:0;color:var(--ink-secondary);line-height:1.6">${escapeHtml(body)}</p>`,
    footerHtml: `
      <button type="button" class="btn btn-secondary btn-sm" id="acc-confirm-cancel">${escapeHtml(cancelLabel || t('common.cancel'))}</button>
      <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'} btn-sm" id="acc-confirm-ok">${escapeHtml(confirmLabel || t('common.confirm'))}</button>
    `,
    onMount: (_bodyEl, footerEl) => {
      footerEl.querySelector('#acc-confirm-cancel')?.addEventListener('click', closeModal);
      footerEl.querySelector('#acc-confirm-ok')?.addEventListener('click', () => {
        closeModal();
        onConfirm();
      });
    },
  });
}

function formatDurationMMSS(timeSec) {
  const total = Math.max(0, Math.floor(Number(timeSec) || 0));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function formatCatalogTitle(entry, state) {
  if (entry.itemType === 'course') {
    const course = state.courses.find((c) => c.id === entry.itemId);
    if (course) return tData(course, 'title');
  }
  if (entry.itemType === 'exam') {
    const exam = state.exams.find((e) => e.id === entry.itemId);
    if (exam) return tData(exam, 'title');
  }
  if (entry.itemType === 'pdf') {
    const pdf = PDF_RESOURCES.find((p) => p.id === entry.itemId);
    if (pdf) return tData(pdf, 'title');
  }
  if (entry.itemType === 'subscription') {
    const days = entry.period === 'yearly' ? 365 : 30;
    return `${t('app.title')} ${t('common.vip')} (${days} ${t('common.days')})`;
  }
  return entry.sku;
}

function formatCatalogTypeLabel(itemType) {
  if (itemType === 'course') return t('nav.courses');
  if (itemType === 'exam') return t('nav.paidExams');
  if (itemType === 'pdf') return t('nav.pdfs');
  return t('common.vip');
}

function formatCatalogPrice(entry) {
  const locale = getLocale();
  if (locale === 'ja') {
    return formatCurrency(entry.priceJpyRef, 'JPY', locale);
  }
  return formatVND(entry.priceVndRef);
}

function unlockCatalogEntry(st, entry) {
  if (!entry) return;
  if (entry.itemType === 'subscription') {
    st.entitlements = { ...(st.entitlements || {}), proActive: true, activeSku: entry.sku };
  } else if (entry.itemType === 'course' && entry.itemId && !st.enrolledCourses.includes(entry.itemId)) {
    st.enrolledCourses.push(entry.itemId);
  } else if (entry.itemType === 'exam' && entry.itemId && !st.unlockedExams.includes(entry.itemId)) {
    st.unlockedExams.push(entry.itemId);
  } else if (entry.itemType === 'pdf' && entry.itemId && !st.unlockedPdfs.includes(entry.itemId)) {
    st.unlockedPdfs.push(entry.itemId);
  }
}

function readFileAsText(file) {
  if (typeof file.text === 'function') {
    return file.text();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error || new Error('read_failed'));
    reader.readAsText(file, 'utf-8');
  });
}

async function syncNotificationPref(key, enabled) {
  const config = {
    notifyTrash: { id: 'trash-reminder', body: t('account.settings.notifyTrash'), hour: 20, minute: 0 },
    notifyExam: { id: 'exam-reminder', body: t('account.settings.notifyExam'), hour: 9, minute: 0 },
    notifyFx: { id: 'fx-alert', body: t('account.settings.notifyFx'), hour: 12, minute: 0 },
  }[key];
  if (!config) return { ok: false, mode: 'unsupported' };
  if (enabled) {
    return scheduleLocalNotification({
      id: config.id,
      title: t('app.title'),
      body: config.body,
      hour: config.hour,
      minute: config.minute,
    });
  }
  return cancelLocalNotification(config.id);
}

// 1. Profile & Personal ICE Medical Card
export function renderProfile(container, navigate) {
  const s = getState();
  const p = s.profile || {};
  const ice = p.iceCard || {};
  const rawExamDays = daysUntilJST(p.targetDate);
  const examDaysText = Number.isFinite(rawExamDays)
    ? t('account.profile.daysRemaining', { days: Math.max(0, rawExamDays) })
    : '—';

  const rawVisaDays = daysUntilJST(p.visaExpiryDate);
  let visaDaysText = '—';
  let visaColor = 'var(--ink)';
  if (Number.isFinite(rawVisaDays)) {
    if (rawVisaDays < 0) {
      visaDaysText = t('home.visaExpired');
      visaColor = 'var(--danger)';
    } else {
      visaDaysText = t('account.profile.daysRemaining', { days: rawVisaDays });
      visaColor = rawVisaDays <= 90 ? 'var(--amber)' : 'var(--matcha)';
    }
  }

  container.innerHTML = `
    ${header(
      t('nav.account'),
      t('account.profile.title'),
      t('account.profile.subtitle'),
      `<button type="button" class="btn btn-secondary btn-sm" id="pf-reset">${escapeHtml(t('account.profile.resetBtn'))}</button>`
    )}
    <div class="grid-sidebar-left">
      <div class="card stack" style="text-align:center;align-items:center">
        <div style="width:76px;height:76px;border-radius:50%;background:var(--btn-indigo);color:#fff;display:grid;place-items:center;font-size:26px;font-weight:800">
          ${escapeHtml(getInitials(p.name))}
        </div>
        <div>
          <h2 style="margin:0;font-size:19px">${escapeHtml(p.name || '—')}</h2>
          <div class="text-xs text-muted">${escapeHtml(p.email || '')}</div>
        </div>
        <span class="tag tag-indigo">${escapeHtml(localizeRole(s.role))} · ${escapeHtml(p.level || 'N5')}</span>
        <hr class="divider" style="width:100%;margin:4px 0"/>
        <div style="width:100%;text-align:left" class="stack">
          <div class="row-between text-xs"><span class="text-muted">${escapeHtml(t('account.profile.summaryGoal'))}</span><strong class="mono">${escapeHtml(examDaysText)}</strong></div>
          <div class="row-between text-xs"><span class="text-muted">${escapeHtml(t('account.profile.visaExpiry'))}</span><strong class="mono" style="color:${visaColor}">${escapeHtml(visaDaysText)}</strong></div>
          <div class="row-between text-xs"><span class="text-muted">${escapeHtml(t('account.history.title'))}</span><strong>${escapeHtml(t('account.profile.streakLabel', { days: p.streak || 0 }))}</strong></div>
          <div class="row-between text-xs"><span class="text-muted">${escapeHtml(t('nav.courses'))}</span><strong>${escapeHtml(t('account.profile.coursesLabel', { count: (s.enrolledCourses || []).length }))}</strong></div>
        </div>
        <hr class="divider" style="width:100%;margin:4px 0"/>
        <div class="stack" style="width:100%;gap:8px">
          <button type="button" class="btn btn-indigo btn-sm" style="width:100%" id="pf-go-auth">🔑 ${getLocale() !== 'vi' ? 'Sign In / Account' : 'Đăng nhập / Đăng ký'}</button>
          <button type="button" class="btn btn-primary btn-sm" style="width:100%" id="pf-export-visa-ics">📅 ${getLocale() !== 'vi' ? 'Export Visa .ics' : 'Xuất hạn Visa .ics'}</button>
          <button type="button" class="btn btn-secondary btn-sm" style="width:100%" id="pf-go-settings">${escapeHtml(t('nav.settings'))}</button>
          <button type="button" class="btn btn-ghost btn-sm" style="width:100%" id="pf-go-legal">${escapeHtml(t('nav.legal'))}</button>
        </div>
      </div>

      <form id="pf-form" class="card stack">
        <h3 style="margin:0;font-size:16px">${escapeHtml(t('account.profile.formTitle'))}</h3>
        <div class="grid-2">
          <div class="field">
            <label for="pf-name">${escapeHtml(t('account.profile.name'))}</label>
            <input id="pf-name" name="name" class="input" value="${escapeHtml(p.name || '')}" required />
          </div>
          <div class="field">
            <label for="pf-email">${escapeHtml(t('account.profile.email'))}</label>
            <input id="pf-email" name="email" class="input" type="email" value="${escapeHtml(p.email || '')}" required />
          </div>
          <div class="field">
            <label for="pf-phone">${escapeHtml(t('account.profile.phone'))}</label>
            <input id="pf-phone" name="phone" class="input mono" type="tel" value="${escapeHtml(p.phone || '')}" />
          </div>
          <div class="field">
            <label for="pf-prefecture">${escapeHtml(t('account.profile.prefecture'))}</label>
            <input id="pf-prefecture" name="prefecture" class="input" value="${escapeHtml(p.prefecture || '')}" />
          </div>
          <div class="field">
            <label for="pf-visa">${escapeHtml(t('account.profile.visa'))}</label>
            <input id="pf-visa" name="visa" class="input" value="${escapeHtml(p.visa || '')}" />
          </div>
          <div class="field">
            <label for="pf-visa-expiry">${escapeHtml(t('account.profile.visaExpiry'))}</label>
            <input id="pf-visa-expiry" name="visaExpiryDate" class="input mono" type="date" value="${escapeHtml(p.visaExpiryDate || '')}" />
          </div>
          <div class="field">
            <label for="pf-level">${escapeHtml(t('account.profile.level'))}</label>
            <select id="pf-level" name="level" class="select">
              ${JLPT_LEVELS.map((l) => `<option value="${l}" ${l === p.level ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="pf-target-date">${escapeHtml(t('account.profile.targetDate'))}</label>
            <input id="pf-target-date" name="targetDate" class="input mono" type="date" value="${escapeHtml(p.targetDate || '')}" />
          </div>
          <div class="field" style="grid-column:1 / -1">
            <label for="pf-target">${escapeHtml(t('account.profile.target'))}</label>
            <input id="pf-target" name="target" class="input" value="${escapeHtml(p.target || '')}" />
          </div>
        </div>

        <hr class="divider" style="margin:4px 0"/>

        <h3 style="margin:0;font-size:16px">${escapeHtml(t('account.profile.iceSectionTitle'))}</h3>
        <div class="grid-2">
          <div class="field">
            <label for="pf-blood">${escapeHtml(t('account.profile.bloodType'))}</label>
            <select id="pf-blood" name="bloodType" class="select">
              ${BLOOD_TYPES.map((bt) => `<option value="${bt}" ${bt === (ice.bloodType || '') ? 'selected' : ''}>${bt || '—'}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="pf-em-phone">${escapeHtml(t('account.profile.emergencyPhone'))}</label>
            <input id="pf-em-phone" name="emergencyContactPhone" class="input mono" type="tel" value="${escapeHtml(ice.emergencyContactPhone || '')}" />
          </div>
          <div class="field">
            <label for="pf-em-name">${escapeHtml(t('account.profile.emergencyName'))}</label>
            <input id="pf-em-name" name="emergencyContactName" class="input" value="${escapeHtml(ice.emergencyContactName || '')}" />
          </div>
          <div class="field">
            <label for="pf-allergies">${escapeHtml(t('account.profile.allergies'))}</label>
            <input id="pf-allergies" name="allergies" class="input" value="${escapeHtml(ice.allergies || '')}" />
          </div>
          <div class="field">
            <label for="pf-meds">${escapeHtml(t('account.profile.medications'))}</label>
            <input id="pf-meds" name="medications" class="input" value="${escapeHtml(ice.medications || '')}" />
          </div>
          <div class="field">
            <label for="pf-addr-jp">${escapeHtml(t('account.profile.addressJP'))}</label>
            <input id="pf-addr-jp" name="addressJP" class="input jp" value="${escapeHtml(ice.addressJP || '')}" />
          </div>
        </div>

        <hr class="divider" style="margin:4px 0"/>

        <div class="stack" style="gap:10px">
          <label class="row text-sm" style="min-height:36px;cursor:pointer">
            <input type="checkbox" name="notifyTrash" ${p.notifyTrash ? 'checked' : ''} style="accent-color:var(--torii)" />
            <span>${escapeHtml(t('account.profile.notifyTrash'))}</span>
          </label>
          <label class="row text-sm" style="min-height:36px;cursor:pointer">
            <input type="checkbox" name="notifyExam" ${p.notifyExam ? 'checked' : ''} style="accent-color:var(--torii)" />
            <span>${escapeHtml(t('account.profile.notifyExam'))}</span>
          </label>
          <label class="row text-sm" style="min-height:36px;cursor:pointer">
            <input type="checkbox" name="notifyFx" ${p.notifyFx ? 'checked' : ''} style="accent-color:var(--torii)" />
            <span>${escapeHtml(t('account.profile.notifyFx'))}</span>
          </label>
        </div>

        <div class="row" style="justify-content:flex-end">
          <button type="submit" class="btn btn-primary">${escapeHtml(t('account.profile.saveBtn'))}</button>
        </div>
      </form>
    </div>
  `;

  container.querySelector('#pf-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const prevNotify = {
      notifyTrash: Boolean(p.notifyTrash),
      notifyExam: Boolean(p.notifyExam),
      notifyFx: Boolean(p.notifyFx),
    };
    const nextNotify = {
      notifyTrash: fd.get('notifyTrash') === 'on',
      notifyExam: fd.get('notifyExam') === 'on',
      notifyFx: fd.get('notifyFx') === 'on',
    };

    updateState((st) => {
      st.profile.name = String(fd.get('name') ?? '').trim();
      st.profile.email = String(fd.get('email') ?? '').trim();
      st.profile.phone = String(fd.get('phone') ?? '').trim();
      st.profile.prefecture = String(fd.get('prefecture') ?? '').trim();
      st.profile.visa = String(fd.get('visa') ?? '').trim();
      st.profile.visaExpiryDate = String(fd.get('visaExpiryDate') ?? '').trim();
      st.profile.level = String(fd.get('level') ?? 'N5');
      st.profile.target = String(fd.get('target') ?? '').trim();
      st.profile.targetDate = String(fd.get('targetDate') ?? '').trim();
      st.profile.notifyTrash = nextNotify.notifyTrash;
      st.profile.notifyExam = nextNotify.notifyExam;
      st.profile.notifyFx = nextNotify.notifyFx;
      st.profile.iceCard = {
        bloodType: String(fd.get('bloodType') ?? ''),
        allergies: String(fd.get('allergies') ?? '').trim(),
        medications: String(fd.get('medications') ?? '').trim(),
        emergencyContactName: String(fd.get('emergencyContactName') ?? '').trim(),
        emergencyContactPhone: String(fd.get('emergencyContactPhone') ?? '').trim(),
        addressJP: String(fd.get('addressJP') ?? '').trim(),
      };
    });

    Object.keys(nextNotify).forEach((k) => {
      if (nextNotify[k] !== prevNotify[k]) {
        syncNotificationPref(k, nextNotify[k]).catch(() => {});
      }
    });

    toast(t('account.profile.savedToast'), 'success');
    renderProfile(container, navigate);
  });

  container.querySelector('#pf-export-visa-ics')?.addEventListener('click', () => {
    const prof = getState().profile || {};
    const en = getLocale() !== 'vi';
    if (!prof.visaExpiryDate) {
      toast(en ? 'Please enter your Visa expiry date first.' : 'Vui lòng nhập Ngày hết hạn Visa trước.', 'warning');
      container.querySelector('#pf-visa-expiry')?.focus();
      return;
    }
    const ics = buildVisaExpiryIcs(prof.visaExpiryDate, prof.visa || 'Visa Nhật Bản');
    if (ics) {
      downloadIcsFile(`han-visa-${prof.visaExpiryDate}.ics`, ics);
      toast(en ? 'Downloaded Visa reminder .ics file!' : 'Đã tải file nhắc hạn Visa .ics — nhập vào Google/Apple Calendar!', 'success');
    }
  });

  container.querySelector('#pf-go-auth')?.addEventListener('click', () => {
    if (typeof navigate === 'function') navigate('account-auth');
  });

  container.querySelector('#pf-go-settings')?.addEventListener('click', () => {
    if (typeof navigate === 'function') navigate('account-settings');
  });

  container.querySelector('#pf-go-legal')?.addEventListener('click', () => {
    if (typeof navigate === 'function') navigate('account-legal');
  });

  container.querySelector('#pf-reset')?.addEventListener('click', () => {
    confirmModal({
      title: t('account.profile.resetBtn'),
      body: t('account.settings.deleteConfirmBody'),
      confirmLabel: t('common.reset'),
      danger: true,
      onConfirm: () => {
        resetDemoState();
        renderProfile(container, navigate);
      },
    });
  });
}

// 2. My Courses (real completion % computed from videos & completedVideos)
export function renderMyCourses(container, navigate) {
  const s = getState();
  const mine = s.courses.filter((c) => s.enrolledCourses.includes(c.id));

  container.innerHTML = `
    ${header(
      t('nav.account'),
      t('account.myCourses.title'),
      t('account.myCourses.subtitle'),
      `<button type="button" class="btn btn-indigo btn-sm" id="mc-browse">${escapeHtml(t('account.myCourses.browseBtn'))}</button>`
    )}
    ${mine.length ? `
      <div class="grid-3">
        ${mine.map((c) => {
          const courseVideos = s.videos.filter((v) => v.courseId === c.id);
          const doneCount = courseVideos.filter((v) => s.completedVideos.includes(v.id)).length;
          const pct = courseVideos.length ? Math.round((doneCount / courseVideos.length) * 100) : 0;
          const isComplete = courseVideos.length > 0 && doneCount === courseVideos.length;
          const title = tData(c, 'title');
          const thumbJpg = sanitizeLocalAssetPath(c.thumb || './assets/course_jlpt.jpg');
          const rawWebp = c.thumbWebp || (typeof c.thumb === 'string' && c.thumb.endsWith('.jpg') ? c.thumb.replace(/\.jpg$/i, '.webp') : '');
          const thumbWebp = rawWebp ? sanitizeLocalAssetPath(rawWebp, '') : '';
          return `
            <article class="card card-compact course-card">
              <picture>
                ${thumbWebp ? `<source srcset="${escapeHtml(thumbWebp)}" type="image/webp" />` : ''}
                <img class="course-thumb" src="${escapeHtml(thumbJpg)}" data-fallback="${escapeHtml(thumbJpg)}" alt="${escapeHtml(title)}" loading="lazy" />
              </picture>
              <span class="tag tag-matcha mb-1" style="width:fit-content">${escapeHtml(isComplete ? t('common.done') : t('account.myCourses.statusStudying'))}</span>
              <h3 style="margin:6px 0;font-size:15.5px">${escapeHtml(title)}</h3>
              <div class="text-xs text-muted mb-2">${escapeHtml(c.instructor || '')}</div>
              <div class="row-between text-xs mb-1">
                <span>${escapeHtml(t('account.myCourses.progress'))} (${doneCount}/${courseVideos.length})</span>
                <strong class="mono">${pct}%</strong>
              </div>
              <div class="progress-track mb-3"><div class="progress-fill" style="width:${pct}%"></div></div>
              <div class="course-card-footer">
                <button type="button" class="btn btn-primary btn-sm" style="width:100%" data-resume="${escapeHtml(c.id)}">${escapeHtml(t('account.myCourses.resumeBtn'))} →</button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    ` : `<div class="empty-state">${escapeHtml(t('account.myCourses.empty'))}</div>`}
  `;

  container.querySelectorAll('picture img[data-fallback]').forEach((img) => {
    img.addEventListener('error', () => {
      img.closest('picture')?.querySelectorAll('source').forEach((srcEl) => srcEl.remove());
      if (img.dataset.fallback && img.getAttribute('src') !== img.dataset.fallback) {
        img.setAttribute('src', img.dataset.fallback);
      }
    }, { once: true });
  });

  container.querySelector('#mc-browse')?.addEventListener('click', () => navigate('academy-courses'));
  container.querySelectorAll('[data-resume]').forEach((b) => {
    b.addEventListener('click', () => navigate('academy-videos', { courseId: b.dataset.resume }));
  });
}

// 3. Study History (real 56-day JST heatmap from s.activityByDate)
export function renderHistory(container) {
  const s = getState();
  const todayISO = getJSTTodayISO();
  const startISO = addDaysISO(todayISO, -55);
  const activity = s.activityByDate && typeof s.activityByDate === 'object' ? s.activityByDate : {};

  const cells = Array.from({ length: 56 }, (_, idx) => {
    const isoDate = addDaysISO(todayISO, idx - 55);
    const rawCount = Number(activity[isoDate]) || 0;
    const count = rawCount > 0 ? Math.trunc(rawCount) : 0;
    const level = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4;
    const tip = `${isoDate}: ${t('common.count', { count })}`;
    return `<div class="hm-cell ${level ? `hm-l${level}` : ''}" title="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)}"></div>`;
  }).join('');

  container.innerHTML = `
    ${header(t('nav.account'), t('account.history.title'), t('account.history.subtitle'))}
    <div class="grid-sidebar-left">
      <div class="card stack">
        <div class="row-between">
          <div class="kpi-label">${escapeHtml(t('account.history.heatmapTitle'))}</div>
          <span class="tag tag-torii">${escapeHtml(t('account.history.streakDays', { days: s.profile.streak || 0 }))}</span>
        </div>
        <div class="heatmap" style="grid-template-columns:repeat(14,minmax(0,1fr));gap:4px">${cells}</div>
        <div class="row-between text-xs text-muted">
          <span class="mono">${escapeHtml(startISO)}</span>
          <span>${escapeHtml(t('account.history.less'))} · ${escapeHtml(t('account.history.more'))}</span>
          <span class="mono">${escapeHtml(todayISO)}</span>
        </div>
        <hr class="divider" style="margin:4px 0"/>
        <div class="row-between text-sm"><span>${escapeHtml(t('account.history.vocabCount'))}</span><strong class="mono">${s.learnedVocab.length}</strong></div>
        <div class="row-between text-sm"><span>${escapeHtml(t('account.history.grammarCount'))}</span><strong class="mono">${s.learnedGrammar.length}</strong></div>
        <div class="row-between text-sm"><span>${escapeHtml(t('account.history.videoCount'))}</span><strong class="mono">${s.completedVideos.length}</strong></div>
      </div>
      <div class="card">
        <h3 style="margin:0 0 12px;font-size:15.5px">${escapeHtml(t('account.history.recentTitle'))} (${s.historyLog.length})</h3>
        ${s.historyLog.length ? `
          <div class="stack" style="gap:8px">
            ${s.historyLog.map((h) => `
              <div class="row-between" style="padding:10px 12px;border:1px solid var(--border);border-radius:8px;flex-wrap:wrap;gap:6px">
                <div>
                  <span class="tag tag-indigo">${escapeHtml(localizeHistoryCategory(h.category))}</span>
                  <span class="text-sm fw-600" style="margin-left:8px">${escapeHtml(h.text)}</span>
                </div>
                <span class="mono text-xs text-muted">${escapeHtml(h.date)}</span>
              </div>
            `).join('')}
          </div>
        ` : `<div class="empty-state">${escapeHtml(t('common.empty'))}</div>`}
      </div>
    </div>
  `;
}

// 4. Exam Results
export function renderResults(container) {
  const s = getState();
  const avg = s.examResults.length
    ? Math.round(s.examResults.reduce((a, b) => a + (Number(b.pct) || 0), 0) / s.examResults.length)
    : 0;
  const passCount = s.examResults.filter((r) => r.passed).length;

  container.innerHTML = `
    ${header(t('nav.account'), t('account.results.title'), t('account.results.subtitle'))}
    <div class="grid-3 mb-3">
      <div class="card card-compact"><div class="kpi-label">${escapeHtml(t('account.results.totalExams'))}</div><div class="kpi-value mono">${s.examResults.length}</div></div>
      <div class="card card-compact"><div class="kpi-label">${escapeHtml(t('account.results.passedExams'))}</div><div class="kpi-value mono" style="color:var(--matcha)">${passCount}</div></div>
      <div class="card card-compact"><div class="kpi-label">${escapeHtml(t('account.results.avgScore'))}</div><div class="kpi-value mono" style="color:var(--indigo)">${avg}%</div></div>
    </div>
    ${s.examResults.length ? `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>${escapeHtml(t('account.results.colDate'))}</th>
              <th>${escapeHtml(t('account.results.colExam'))}</th>
              <th>${escapeHtml(t('account.results.colType'))}</th>
              <th>${escapeHtml(t('account.results.colScore'))}</th>
              <th>${escapeHtml(t('account.results.colTime'))}</th>
              <th>${escapeHtml(t('account.results.colStatus'))}</th>
            </tr>
          </thead>
          <tbody>
            ${s.examResults.map((r) => {
              const scoreNum = Number(r.score);
              const totalNum = Number(r.total);
              const pctNum = Number(r.pct);
              const scaledNum = r.scaled !== undefined && r.scaled !== null && r.scaled !== '' ? Number(r.scaled) : NaN;
              const safeScore = Number.isFinite(scoreNum) ? scoreNum : 0;
              const safeTotal = Number.isFinite(totalNum) ? totalNum : 0;
              const safePct = Number.isFinite(pctNum) ? pctNum : 0;
              const scoreLabel = Number.isFinite(scaledNum)
                ? `${escapeHtml(scaledNum)}/250`
                : `${escapeHtml(safeScore)}/${escapeHtml(safeTotal)}`;
              return `
              <tr>
                <td class="mono">${escapeHtml(r.date)}</td>
                <td><strong>${escapeHtml(tData(r, 'title'))}</strong></td>
                <td><span class="tag tag-indigo">${escapeHtml(r.type)}</span></td>
                <td class="mono fw-700">${scoreLabel} (${escapeHtml(safePct)}%)</td>
                <td class="mono text-xs">${escapeHtml(formatDurationMMSS(r.timeSec))}</td>
                <td><span class="tag ${r.passed ? 'tag-matcha' : 'tag-danger'}">${escapeHtml(r.passed ? t('common.passed') : t('common.failed'))}</span></td>
              </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    ` : `<div class="empty-state">${escapeHtml(t('account.results.empty'))}</div>`}
  `;
}

// 5. Orders (deduplicated payment status update, billing-mode aware)
export function renderOrders(container, navigate) {
  const s = getState();
  const orders = Array.isArray(s.orders) ? s.orders : [];
  const billingMode = getBillingMode();
  const allowExternalPay = isExternalPaymentAllowed();

  container.innerHTML = `
    ${header(t('nav.account'), t('account.orders.title'), t('account.orders.subtitle'))}
    ${billingMode === 'v1_free' ? `
      <div class="card mb-3" style="background:var(--matcha-soft);border-color:var(--matcha)">
        <div class="fw-700" style="color:var(--matcha)">${escapeHtml(t('account.billing.v1FreeBannerTitle'))}</div>
        <p class="text-sm" style="margin:4px 0 0;color:var(--ink-secondary)">${escapeHtml(t('account.billing.v1FreeBannerDesc'))}</p>
      </div>
    ` : ''}
    ${orders.length ? `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>${escapeHtml(t('account.orders.colId'))}</th>
              <th>${escapeHtml(t('account.orders.colDate'))}</th>
              <th>${escapeHtml(t('account.orders.colItem'))}</th>
              <th>${escapeHtml(t('account.orders.colMethod'))}</th>
              <th>${escapeHtml(t('account.orders.colAmount'))}</th>
              <th>${escapeHtml(t('account.orders.colStatus'))}</th>
              <th>${escapeHtml(t('account.orders.colAction'))}</th>
            </tr>
          </thead>
          <tbody>
            ${orders.map((o) => {
              const paid = isPaidOrder(o.status);
              const pending = isPendingOrder(o.status);
              const tagClass = paid ? 'tag-matcha' : pending ? 'tag-amber' : 'tag-danger';
              const statusText = billingMode === 'v1_free' && pending
                ? t('common.unlocked')
                : localizeOrderStatus(o.status);
              const finalTag = billingMode === 'v1_free' && pending ? 'tag-matcha' : tagClass;
              return `
                <tr>
                  <td class="mono fw-600">${escapeHtml(o.id)}</td>
                  <td class="mono text-xs">${escapeHtml(o.date)}</td>
                  <td><strong>${escapeHtml(tData(o, 'item'))}</strong></td>
                  <td class="text-xs">${escapeHtml(o.method)}</td>
                  <td class="mono fw-700">${escapeHtml(formatVND(o.amount))}</td>
                  <td><span class="tag ${finalTag}">${escapeHtml(statusText)}</span></td>
                  <td>
                    ${pending && allowExternalPay
                      ? `<button type="button" class="btn btn-xs btn-primary" data-payord="${escapeHtml(o.id)}">${escapeHtml(t('account.orders.payNow'))}</button>`
                      : `<button type="button" class="btn btn-xs btn-secondary" data-inv="${escapeHtml(o.id)}">${escapeHtml(t('account.orders.invoiceBtn'))}</button>`
                    }
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    ` : `<div class="empty-state">${escapeHtml(t('account.orders.empty'))}</div>`}
  `;

  container.querySelectorAll('[data-inv]').forEach((b) => {
    b.addEventListener('click', () => {
      const o = orders.find((x) => x.id === b.dataset.inv);
      if (!o) return;
      openModal({
        title: `${t('account.orders.invoiceTitle')} — ${o.id}`,
        bodyHtml: `
          <div class="stack">
            <div class="row-between"><span>${escapeHtml(t('account.orders.colDate'))}</span><strong class="mono">${escapeHtml(o.date)}</strong></div>
            <div class="row-between"><span>${escapeHtml(t('account.orders.colItem'))}</span><strong>${escapeHtml(tData(o, 'item'))}</strong></div>
            <div class="row-between"><span>${escapeHtml(t('account.orders.colMethod'))}</span><span>${escapeHtml(o.method)}</span></div>
            <hr class="divider"/>
            <div class="row-between">
              <strong>${escapeHtml(t('account.orders.totalLabel'))}</strong>
              <strong class="mono" style="font-size:18px;color:var(--torii)">${escapeHtml(formatVND(o.amount))}</strong>
            </div>
          </div>
        `,
        footerHtml: `<button type="button" class="btn btn-secondary btn-sm" id="ord-inv-close">${escapeHtml(t('common.close'))}</button>`,
        onMount: (_bodyEl, footerEl) => {
          footerEl.querySelector('#ord-inv-close')?.addEventListener('click', closeModal);
        },
      });
    });
  });

  container.querySelectorAll('[data-payord]').forEach((b) => {
    b.addEventListener('click', () => {
      if (!isExternalPaymentAllowed()) return;
      const o = orders.find((x) => x.id === b.dataset.payord);
      if (!o) return;
      const todayISO = getJSTTodayISO();
      updateState((st) => {
        if (!Array.isArray(st.orders)) st.orders = [];
        if (!Array.isArray(st.payments)) st.payments = [];
        const target = st.orders.find((x) => x.id === o.id);
        if (target) target.status = 'Đã thanh toán';
        if (o.itemType === 'course' && o.itemId && !st.enrolledCourses.includes(o.itemId)) {
          st.enrolledCourses.push(o.itemId);
        }
        if (o.itemType === 'exam' && o.itemId && !st.unlockedExams.includes(o.itemId)) {
          st.unlockedExams.push(o.itemId);
        }
        if (o.itemType === 'pdf' && o.itemId && !st.unlockedPdfs.includes(o.itemId)) {
          st.unlockedPdfs.push(o.itemId);
        }
        const existingPay = st.payments.find((p) => p.orderId === o.id);
        if (existingPay) {
          existingPay.status = 'Hoàn tất';
          existingPay.date = todayISO;
        } else {
          st.payments.unshift({
            id: `PAY-${Math.floor(9100 + Math.random() * 800)}`,
            orderId: o.id,
            user: st.profile.name,
            item: o.item,
            amount: o.amount,
            method: o.method,
            date: todayISO,
            status: 'Hoàn tất',
          });
        }
        logHistory('Thanh toán', `${o.id}`);
      });
      toast(t('account.billing.paySuccess'), 'success');
      renderOrders(container, navigate);
    });
  });
}

// 6. Billing & Plans (v1_free | iap | web_demo)
export function renderBilling(container, navigate) {
  const mode = getBillingMode();

  if (mode === 'v1_free') {
    const s = getState();
    container.innerHTML = `
      ${header(t('nav.account'), t('account.billing.title'), t('account.billing.subtitle'))}
      <div class="card stack mb-3" style="background:var(--matcha-soft);border-color:var(--matcha)">
        <div class="row-between" style="flex-wrap:wrap;gap:12px">
          <div style="flex:1;min-width:220px">
            <h2 style="margin:0;font-size:18px;color:var(--matcha)">${escapeHtml(t('account.billing.v1FreeBannerTitle'))}</h2>
            <p class="text-sm" style="margin:6px 0 0;color:var(--ink-secondary)">${escapeHtml(t('account.billing.v1FreeBannerDesc'))}</p>
          </div>
          <div class="row-wrap">
            <button type="button" class="btn btn-matcha btn-sm" id="bl-unlock-all">${escapeHtml(t('account.billing.unlockAllFreeBtn'))}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="bl-browse-free">${escapeHtml(t('account.billing.browseCourses'))}</button>
          </div>
        </div>
      </div>

      <div class="card stack">
        <div class="row-between" style="flex-wrap:wrap;gap:10px">
          <div>
            <h3 style="margin:0;font-size:16px">${escapeHtml(t('account.billing.iapTitle'))}</h3>
            <p class="text-xs text-muted" style="margin:4px 0 0">${escapeHtml(t('account.billing.iapDesc'))}</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="bl-restore">${escapeHtml(t('account.billing.restoreBtn'))}</button>
        </div>
        <div class="grid-3">
          ${IAP_CATALOG.map((item) => `
            <div class="card card-compact stack" style="gap:8px;background:var(--surface-warm)">
              <div class="row-between">
                <span class="tag tag-indigo">${escapeHtml(formatCatalogTypeLabel(item.itemType))}</span>
                <span class="tag tag-matcha">${escapeHtml(t('common.unlocked'))}</span>
              </div>
              <div class="fw-700 text-sm">${escapeHtml(formatCatalogTitle(item, s))}</div>
              <div class="row-between mt-1">
                <span class="mono text-xs text-muted" style="text-decoration:line-through">${escapeHtml(formatCatalogPrice(item))}</span>
                <strong class="mono" style="color:var(--matcha)">${escapeHtml(t('common.free'))}</strong>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    container.querySelector('#bl-browse-free')?.addEventListener('click', () => navigate('academy-courses'));
    container.querySelector('#bl-unlock-all')?.addEventListener('click', () => {
      updateState((st) => {
        st.courses.forEach((c) => {
          if (!st.enrolledCourses.includes(c.id)) st.enrolledCourses.push(c.id);
        });
        st.exams.forEach((ex) => {
          if (!st.unlockedExams.includes(ex.id)) st.unlockedExams.push(ex.id);
        });
        PDF_RESOURCES.forEach((pdf) => {
          if (!st.unlockedPdfs.includes(pdf.id)) st.unlockedPdfs.push(pdf.id);
        });
        st.entitlements = { ...(st.entitlements || {}), proActive: true };
        logHistory('Thanh toán', t('account.billing.unlockAllFreeBtn'));
      });
      toast(t('account.billing.unlockedAllToast'), 'success');
      renderBilling(container, navigate);
    });
    container.querySelector('#bl-restore')?.addEventListener('click', async () => {
      const res = await restorePurchases();
      if (res?.mode === 'v1_free') {
        toast(`${t('account.billing.restoreDone')} (${t('account.billing.v1FreeBannerTitle')})`, 'success');
      } else {
        toast(t('account.billing.restoreDone'), 'success');
      }
    });
    return;
  }

  if (mode === 'iap') {
    const s = getState();
    container.innerHTML = `
      ${header(
        t('nav.account'),
        t('account.billing.title'),
        t('account.billing.iapDesc'),
        `<button type="button" class="btn btn-secondary btn-sm" id="bl-restore">${escapeHtml(t('account.billing.restoreBtn'))}</button>`
      )}
      <div class="card stack">
        <h3 style="margin:0;font-size:16px">${escapeHtml(t('account.billing.iapTitle'))}</h3>
        <div class="grid-3">
          ${IAP_CATALOG.map((item) => {
            const owned = hasOwnedEntitlement(s, item.itemType, item.itemId);
            return `
              <div class="card card-compact stack" style="gap:10px;background:var(--surface-warm)">
                <div class="row-between">
                  <span class="tag tag-indigo">${escapeHtml(formatCatalogTypeLabel(item.itemType))}</span>
                  ${owned ? `<span class="tag tag-matcha">${escapeHtml(t('common.unlocked'))}</span>` : ''}
                </div>
                <div class="fw-700 text-sm">${escapeHtml(formatCatalogTitle(item, s))}</div>
                <div class="row-between" style="margin-top:auto">
                  <strong class="mono">${escapeHtml(formatCatalogPrice(item))}</strong>
                  ${owned
                    ? `<button type="button" class="btn btn-xs btn-secondary" disabled>${escapeHtml(t('common.unlocked'))}</button>`
                    : `<button type="button" class="btn btn-xs btn-primary" data-iap-buy="${escapeHtml(item.sku)}">${escapeHtml(t('academy.exams.buyBtn'))}</button>`
                  }
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-iap-buy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const sku = btn.dataset.iapBuy;
        btn.disabled = true;
        const res = await purchaseProduct(sku);
        btn.disabled = false;
        if (res.ok) {
          updateState((st) => {
            unlockCatalogEntry(st, res.item);
            logHistory('Thanh toán', sku);
          });
          toast(t('account.billing.paySuccess'), 'success');
          renderBilling(container, navigate);
        } else {
          toast(`${t('common.error')}: ${res.reason || ''}`.trim(), 'error');
        }
      });
    });

    container.querySelector('#bl-restore')?.addEventListener('click', async () => {
      const res = await restorePurchases();
      if (res.ok) {
        if (Array.isArray(res.restored) && res.restored.length) {
          updateState((st) => {
            res.restored.forEach((entry) => unlockCatalogEntry(st, entry));
          });
        }
        toast(t('account.billing.restoreDone'), 'success');
        renderBilling(container, navigate);
      } else {
        toast(t('common.error'), 'error');
      }
    });
    return;
  }

  // Legacy web_demo simulated cart/checkout (only when billingMode === 'web_demo' && mobileBuild !== true)
  let method = DEMO_PAYMENT_METHODS[0];
  let promoInput = '';
  let discountPct = 0;

  function drawDemo() {
    const s = getState();
    const year = getJSTDateParts().year;
    const subtotal = s.cart.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
    const discount = Math.round((subtotal * discountPct) / 100);
    const total = Math.max(0, subtotal - discount);

    container.innerHTML = `
      ${header(t('nav.account'), t('account.billing.title'), t('account.billing.subtitle'))}
      <div class="grid-sidebar-right">
        <div class="card stack">
          <h3 style="margin:0;font-size:16px">${escapeHtml(t('account.billing.cartTitle'))} (${s.cart.length})</h3>
          ${s.cart.length ? `
            <div class="stack" style="gap:8px">
              ${s.cart.map((item, idx) => `
                <div class="row-between" style="padding:12px;border:1px solid var(--border);border-radius:9px">
                  <div>
                    <span class="tag tag-indigo">${escapeHtml(formatCatalogTypeLabel(item.type))}</span>
                    <div class="fw-700 mt-1">${escapeHtml(tData(item, 'title'))}</div>
                  </div>
                  <div class="row">
                    <strong class="mono">${escapeHtml(formatVND(item.price))}</strong>
                    <button type="button" class="btn btn-xs btn-ghost" data-rm="${idx}" aria-label="${escapeHtml(t('common.delete'))}">✕</button>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="empty-state">
              ${escapeHtml(t('account.billing.cartEmpty'))}
              <div class="mt-2"><button type="button" class="btn btn-sm btn-indigo" id="bl-shop">${escapeHtml(t('account.billing.browseCourses'))}</button></div>
            </div>
          `}
          <hr class="divider"/>
          <h3 style="margin:0;font-size:15px">${escapeHtml(t('account.billing.payMethodTitle'))}</h3>
          <div class="grid-2">
            ${DEMO_PAYMENT_METHODS.map((m) => `
              <button type="button" class="option-item ${m === method ? 'selected' : ''}" data-meth="${escapeHtml(m)}">
                <span class="option-key">${m === method ? '✓' : '○'}</span>
                <strong>${escapeHtml(m)}</strong>
              </button>
            `).join('')}
          </div>
        </div>
        <aside class="card stack">
          <h3 style="margin:0;font-size:15.5px">${escapeHtml(t('account.billing.summaryTitle'))}</h3>
          <div class="row">
            <input id="bl-promo" class="input mono" placeholder="${escapeHtml(t('account.billing.promoPlaceholder'))}" value="${escapeHtml(promoInput)}" />
            <button type="button" class="btn btn-secondary btn-sm" id="bl-apply">${escapeHtml(t('account.billing.applyBtn'))}</button>
          </div>
          <div class="row-between text-sm"><span>${escapeHtml(t('account.billing.subtotal'))}</span><span class="mono">${escapeHtml(subtotal === 0 ? formatCurrency(0, 'VND') : formatVND(subtotal))}</span></div>
          <div class="row-between text-sm"><span>${escapeHtml(t('account.billing.discount'))} (${discountPct}%)</span><span class="mono" style="color:var(--matcha)">${escapeHtml(discount > 0 ? `−${formatVND(discount)}` : formatCurrency(0, 'VND'))}</span></div>
          <hr class="divider" style="margin:4px 0"/>
          <div class="row-between"><strong>${escapeHtml(t('account.billing.total'))}</strong><strong class="mono" style="font-size:20px;color:var(--torii)">${escapeHtml(total === 0 ? formatCurrency(0, 'VND') : formatVND(total))}</strong></div>
          <button type="button" class="btn btn-primary" id="bl-checkout" ${s.cart.length === 0 ? 'disabled' : ''}>${escapeHtml(t('account.billing.checkoutBtn'))}</button>
          <p class="text-xs text-muted" style="margin:0">${escapeHtml(t('account.billing.simNotice'))}</p>
        </aside>
      </div>
    `;

    container.querySelector('#bl-promo')?.addEventListener('input', (e) => {
      promoInput = e.target.value;
    });
    container.querySelector('#bl-shop')?.addEventListener('click', () => navigate('academy-courses'));
    container.querySelectorAll('[data-rm]').forEach((b) => {
      b.addEventListener('click', () => {
        updateState((st) => st.cart.splice(Number(b.dataset.rm), 1));
        drawDemo();
      });
    });
    container.querySelectorAll('[data-meth]').forEach((b) => {
      b.addEventListener('click', () => {
        method = b.dataset.meth;
        drawDemo();
      });
    });
    container.querySelector('#bl-apply')?.addEventListener('click', () => {
      const code = (container.querySelector('#bl-promo')?.value || '').trim().toUpperCase();
      promoInput = code;
      if (code === `JAPAN${year}` || code === 'JAPAN2026') {
        discountPct = 20;
        toast(t('account.billing.promoApplied'), 'success');
      } else {
        discountPct = 0;
        toast(t('account.billing.promoInvalid'), 'error');
      }
      drawDemo();
    });
    container.querySelector('#bl-checkout')?.addEventListener('click', () => {
      const currentCart = getState().cart;
      if (!currentCart.length) return;
      const nowISO = getJSTTodayISO();
      updateState((st) => {
        st.cart.forEach((item, i) => {
          const itemAmt = Math.round((Number(item.price) || 0) * (1 - discountPct / 100));
          const oid = `ORD-${year}-${Math.floor(200 + Math.random() * 700)}${i}`;
          st.orders.unshift({
            id: oid,
            date: nowISO,
            item: item.title,
            itemType: item.type,
            itemId: item.id,
            amount: itemAmt,
            method,
            status: 'Đã thanh toán',
          });
          st.payments.unshift({
            id: `PAY-${Math.floor(9200 + Math.random() * 700)}${i}`,
            orderId: oid,
            user: st.profile.name,
            item: item.title,
            amount: itemAmt,
            method,
            date: nowISO,
            status: 'Hoàn tất',
          });
          if (item.type === 'course' && !st.enrolledCourses.includes(item.id)) st.enrolledCourses.push(item.id);
          if (item.type === 'exam' && !st.unlockedExams.includes(item.id)) st.unlockedExams.push(item.id);
          if (item.type === 'pdf' && !st.unlockedPdfs.includes(item.id)) st.unlockedPdfs.push(item.id);
        });
        st.cart = [];
        logHistory('Thanh toán', method);
      });
      toast(t('account.billing.paySuccess'), 'success');
      navigate('account-orders');
    });
  }

  drawDemo();
}

// 7. Settings (Language, Appearance, Notifications, Backup/Restore, Legal, Danger Zone)
export function renderSettings(container, navigate) {
  const s = getState();
  const p = s.profile || {};
  const meta = getLocaleMeta(getLocale());
  const themeMode = s.theme || 'system';
  const adminActive = isAdminMode();

  container.innerHTML = `
    ${header(t('nav.account'), t('account.settings.title'), t('account.settings.subtitle'))}
    <div class="stack">
      <!-- Language Card -->
      <section class="card stack">
        <div class="row-between" style="flex-wrap:wrap;gap:12px">
          <div>
            <h2 style="margin:0;font-size:16px">${escapeHtml(t('account.settings.langTitle'))}</h2>
            <p class="text-xs text-muted" style="margin:4px 0 0">${escapeHtml(t('account.settings.langDesc'))}</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="st-open-lang">
            <span aria-hidden="true">${escapeHtml(meta.flag)}</span>
            <span>${escapeHtml(meta.nativeName)}</span>
          </button>
        </div>
        <div class="row-wrap" style="gap:8px">
          ${SUPPORTED_LOCALES.map((loc) => {
            const active = loc.code === meta.code;
            return `
              <button type="button" class="chip ${active ? 'active' : ''}" data-st-lang="${escapeHtml(loc.code)}" aria-pressed="${active ? 'true' : 'false'}">
                <span aria-hidden="true">${escapeHtml(loc.flag)}</span> ${escapeHtml(loc.nativeName)}
              </button>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Appearance / Theme Card -->
      <section class="card stack">
        <div>
          <h2 style="margin:0;font-size:16px">${escapeHtml(t('account.settings.themeTitle'))}</h2>
          <p class="text-xs text-muted" style="margin:4px 0 0">${escapeHtml(t('account.settings.themeDesc'))}</p>
        </div>
        <div class="grid-3" role="group" aria-label="${escapeHtml(t('account.settings.themeTitle'))}">
          ${[
            { id: 'light', labelKey: 'common.themeLight' },
            { id: 'dark', labelKey: 'common.themeDark' },
            { id: 'system', labelKey: 'common.themeSystem' },
          ].map((opt) => {
            const active = themeMode === opt.id;
            return `
              <button type="button" class="btn ${active ? 'btn-indigo' : 'btn-secondary'}" style="min-height:44px" data-st-theme="${opt.id}" aria-pressed="${active ? 'true' : 'false'}">
                ${escapeHtml(t(opt.labelKey))}
              </button>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Notifications Card -->
      <section class="card stack">
        <div class="row-between" style="flex-wrap:wrap;gap:8px">
          <div>
            <h2 style="margin:0;font-size:16px">${escapeHtml(t('account.settings.notifyTitle'))}</h2>
            <p class="text-xs text-muted" id="st-notify-status" style="margin:4px 0 0">${escapeHtml(t('account.settings.notifyHint'))}</p>
          </div>
        </div>
        <div class="stack" style="gap:6px">
          ${[
            { key: 'notifyTrash', labelKey: 'account.settings.notifyTrash' },
            { key: 'notifyExam', labelKey: 'account.settings.notifyExam' },
            { key: 'notifyFx', labelKey: 'account.settings.notifyFx' },
          ].map((n) => `
            <label class="row-between" style="padding:10px 12px;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-warm);min-height:44px;cursor:pointer">
              <span class="text-sm fw-600">${escapeHtml(t(n.labelKey))}</span>
              <input type="checkbox" data-st-notify="${n.key}" ${p[n.key] ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--torii)" />
            </label>
          `).join('')}
        </div>
      </section>

      <!-- Cloud Account & Sync (Supabase) Card -->
      <section class="card stack">
        ${(() => {
          const cfg = getSupabaseConfig();
          const session = getCloudSession();
          const isEnSt = getLocale() !== 'vi';
          const srvAdmin = isServerAdminSession(session);
          return `
            <div class="row-between" style="flex-wrap:wrap;gap:8px">
              <div>
                <h2 style="margin:0;font-size:16px">☁️ ${isEnSt ? 'Cloud Account & Sync (Supabase)' : 'Tài khoản đám mây & Đồng bộ (Supabase)'}</h2>
                <p class="text-xs text-muted" style="margin:4px 0 0">${isEnSt ? 'Sync Flashcards, exams & progress across devices. Supports Email, Google & LINE Login.' : 'Đồng bộ Flashcard, điểm thi & tiến độ giữa điện thoại và máy tính. Hỗ trợ Email, Google & LINE Login.'}</p>
              </div>
              <span class="tag ${session ? 'tag-matcha' : (cfg.url ? 'tag-indigo' : '')}">
                ${session ? (srvAdmin ? 'Admin (JWT)' : (isEnSt ? 'Signed in' : 'Đã đăng nhập')) : (cfg.url ? (isEnSt ? 'Configured' : 'Đã cấu hình') : (isEnSt ? 'Local Only' : 'Chế độ ngoại tuyến'))}
              </span>
            </div>
            <div class="grid-2" style="gap:8px">
              <input id="sb-url" class="input mono" type="url" placeholder="https://your-project.supabase.co" value="${escapeHtml(cfg.url)}" aria-label="Supabase Project URL" />
              <input id="sb-anon" class="input mono" type="password" placeholder="Supabase Anon Key (public)" value="${escapeHtml(cfg.anonKey)}" aria-label="Supabase Anon Key" />
            </div>
            <div class="row-wrap" style="gap:8px">
              <button type="button" class="btn btn-secondary btn-sm" id="sb-save-cfg">${isEnSt ? 'Save Config' : 'Lưu cấu hình'}</button>
              <button type="button" class="btn btn-indigo btn-sm" id="sb-oauth-google">Google Login</button>
              <button type="button" class="btn btn-matcha btn-sm" id="sb-oauth-line">LINE Login</button>
              <button type="button" class="btn btn-secondary btn-sm" id="sb-sync-push">↑ ${isEnSt ? 'Push Sync' : 'Đẩy lên Cloud'}</button>
              <button type="button" class="btn btn-secondary btn-sm" id="sb-sync-pull">↓ ${isEnSt ? 'Pull Sync' : 'Tải từ Cloud'}</button>
              ${session ? `<button type="button" class="btn btn-ghost btn-sm" style="color:var(--danger)" id="sb-signout">${isEnSt ? 'Sign Out' : 'Đăng xuất'}</button>` : ''}
            </div>
          `;
        })()}
      </section>

      <!-- Backup & Restore Card -->
      <section class="card stack">
        <div>
          <h2 style="margin:0;font-size:16px">${escapeHtml(t('account.settings.backupTitle'))}</h2>
          <p class="text-xs text-muted" style="margin:4px 0 0">${escapeHtml(t('account.settings.backupDesc'))}</p>
        </div>
        <div class="row-wrap" style="gap:10px">
          <button type="button" class="btn btn-indigo btn-sm" style="min-height:42px" id="st-export-json">${escapeHtml(t('account.settings.exportBtn'))}</button>
          <button type="button" class="btn btn-secondary btn-sm" style="min-height:42px" id="st-import-btn">${escapeHtml(t('account.settings.importBtn'))}</button>
          <input type="file" id="st-import-file" accept=".json,application/json" class="hidden" />
        </div>
      </section>

      <!-- Legal & About Card -->
      <section class="card stack">
        <div class="row-between" style="flex-wrap:wrap;gap:8px">
          <h2 style="margin:0;font-size:16px">${escapeHtml(t('account.legal.title'))}</h2>
          <div class="row-wrap" style="gap:6px">
            <span class="tag">${escapeHtml(t('account.settings.versionLabel', { version: APP_VERSION }))}</span>
            ${adminActive ? `<span class="tag tag-amber">${escapeHtml(t('account.settings.adminBadge'))}</span>` : ''}
          </div>
        </div>
        <div class="row-wrap" style="gap:8px">
          <button type="button" class="btn btn-secondary btn-sm" data-legal-tab="privacy">${escapeHtml(t('account.legal.tabPrivacy'))}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-legal-tab="terms">${escapeHtml(t('account.legal.tabTerms'))}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-legal-tab="medical">${escapeHtml(t('account.legal.tabMedical'))}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-legal-tab="sources">${escapeHtml(t('account.legal.tabSources'))}</button>
        </div>
      </section>

      <!-- Danger Zone Card -->
      <section class="card stack" style="border-color:var(--danger)">
        <div>
          <h2 style="margin:0;font-size:16px;color:var(--danger)">${escapeHtml(t('account.settings.dangerTitle'))}</h2>
          <p class="text-xs text-muted" style="margin:4px 0 0">${escapeHtml(t('account.settings.dangerDesc'))}</p>
        </div>
        <div>
          <button type="button" class="btn btn-danger btn-sm" style="min-height:42px" id="st-delete-all">${escapeHtml(t('account.settings.deleteAllBtn'))}</button>
        </div>
      </section>
    </div>
  `;

  container.querySelector('#st-open-lang')?.addEventListener('click', () => openLanguageModal());

  container.querySelectorAll('[data-st-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchLocale(btn.dataset.stLang);
    });
  });

  container.querySelectorAll('[data-st-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTheme = btn.dataset.stTheme;
      updateState((st) => {
        st.theme = nextTheme;
      });
      applyTheme(nextTheme);
      renderSettings(container, navigate);
    });
  });

  container.querySelectorAll('[data-st-notify]').forEach((input) => {
    input.addEventListener('change', async () => {
      const key = input.dataset.stNotify;
      const enabled = Boolean(input.checked);
      updateState((st) => {
        st.profile[key] = enabled;
      });
      const res = await syncNotificationPref(key, enabled);
      const statusEl = container.querySelector('#st-notify-status');
      if (enabled && !res.ok && res.reason === 'permission_denied') {
        if (statusEl) statusEl.textContent = `${t('common.warning')}: ${t('account.settings.notifyHint')}`;
        toast(t('common.warning'), 'error');
      } else {
        if (statusEl) statusEl.textContent = `${t('common.saved')} · ${t('account.settings.notifyHint')}`;
        toast(t('common.saved'), 'success');
      }
    });
  });

  container.querySelector('#sb-save-cfg')?.addEventListener('click', () => {
    const url = container.querySelector('#sb-url')?.value || '';
    const anonKey = container.querySelector('#sb-anon')?.value || '';
    const res = saveSupabaseConfig({ url, anonKey });
    if (!res.ok) {
      toast('Supabase URL must start with https://', 'warning');
      return;
    }
    toast(res.configured ? 'Đã lưu cấu hình Supabase!' : 'Đã xóa cấu hình Supabase (chế độ offline).', 'success');
    renderSettings(container, navigate);
  });
  container.querySelector('#sb-oauth-google')?.addEventListener('click', () => {
    const dest = buildOAuthLoginUrl('google');
    if (!dest) {
      toast('Vui lòng cấu hình Supabase Project URL & Anon Key trước.', 'warning');
      return;
    }
    openExternalUrl(dest);
  });
  container.querySelector('#sb-oauth-line')?.addEventListener('click', () => {
    const dest = buildOAuthLoginUrl('line');
    if (!dest) {
      toast('Vui lòng cấu hình Supabase Project URL & Anon Key trước.', 'warning');
      return;
    }
    openExternalUrl(dest);
  });
  container.querySelector('#sb-sync-push')?.addEventListener('click', async () => {
    try {
      const res = await pushUserProgress(getState());
      toast(res.ok ? 'Đã đồng bộ dữ liệu lên Cloud!' : 'Vui lòng đăng nhập Supabase trước khi đồng bộ.', res.ok ? 'success' : 'warning');
    } catch (err) {
      toast(`Sync error: ${err?.message || 'failed'}`, 'error');
    }
  });
  container.querySelector('#sb-sync-pull')?.addEventListener('click', async () => {
    try {
      const res = await pullUserProgress();
      if (!res.ok || !res.state) {
        toast('Chưa có dữ liệu đồng bộ trên Cloud hoặc chưa đăng nhập.', 'warning');
        return;
      }
      const imported = importStateJSON(JSON.stringify(res.state));
      if (imported?.ok) {
        toast('Đã tải tiến độ từ Cloud!', 'success');
        renderSettings(container, navigate);
      } else {
        toast('Dữ liệu Cloud không hợp lệ.', 'error');
      }
    } catch (err) {
      toast(`Sync error: ${err?.message || 'failed'}`, 'error');
    }
  });
  container.querySelector('#sb-signout')?.addEventListener('click', () => {
    signOutCloud();
    toast('Đã đăng xuất tài khoản Cloud.', 'info');
    renderSettings(container, navigate);
  });

  container.querySelector('#st-export-json')?.addEventListener('click', async () => {
    const filename = `japan-life-backup-${getJSTTodayISO()}.json`;
    const content = exportStateJSON();
    const res = await shareOrExportFile({
      filename,
      content,
      mimeType: 'application/json',
      title: filename,
    });
    if (res?.ok) {
      toast(t('account.settings.exportSuccess'), 'success');
    } else {
      toast(t('common.error'), 'error');
    }
  });

  const fileInput = container.querySelector('#st-import-file');
  container.querySelector('#st-import-btn')?.addEventListener('click', () => {
    fileInput?.click();
  });
  fileInput?.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      const raw = await readFileAsText(file);
      const prevLocale = getLocale();
      const result = importStateJSON(raw);
      if (!result.ok) {
        toast(t('account.settings.importError'), 'error');
      } else {
        const nextState = getState();
        applyTheme(nextState.theme || 'system');
        toast(t('account.settings.importSuccess'), 'success');
        if (nextState.locale && nextState.locale !== prevLocale) {
          setLocale(nextState.locale);
        } else {
          renderSettings(container, navigate);
        }
      }
    } catch {
      toast(t('account.settings.importError'), 'error');
    } finally {
      fileInput.value = '';
    }
  });

  container.querySelectorAll('[data-legal-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigate('account-legal', { tab: btn.dataset.legalTab });
    });
  });

  // 2-step confirmation modal for permanent local data deletion (Store Guideline 5.1.1(v) / Data Safety)
  container.querySelector('#st-delete-all')?.addEventListener('click', () => {
    confirmModal({
      title: t('account.settings.deleteConfirmTitle'),
      body: t('account.settings.deleteConfirmBody'),
      confirmLabel: t('common.next'),
      danger: true,
      onConfirm: () => {
        openModal({
          title: t('common.warning'),
          bodyHtml: `
            <div class="stack">
              <div class="disclaimer-box">${escapeHtml(t('account.settings.deleteConfirmBody'))}</div>
              <label class="row text-sm" style="cursor:pointer;min-height:40px">
                <input type="checkbox" id="st-del-ack" style="width:18px;height:18px;accent-color:var(--danger)" />
                <strong>${escapeHtml(t('account.settings.deleteConfirmTitle'))}</strong>
              </label>
            </div>
          `,
          footerHtml: `
            <button type="button" class="btn btn-secondary btn-sm" id="st-del-cancel">${escapeHtml(t('common.cancel'))}</button>
            <button type="button" class="btn btn-danger btn-sm" id="st-del-final" disabled>${escapeHtml(t('account.settings.deleteAllBtn'))}</button>
          `,
          onMount: (bodyEl, footerEl) => {
            const ack = bodyEl.querySelector('#st-del-ack');
            const finalBtn = footerEl.querySelector('#st-del-final');
            ack?.addEventListener('change', () => {
              if (finalBtn) finalBtn.disabled = !ack.checked;
            });
            footerEl.querySelector('#st-del-cancel')?.addEventListener('click', closeModal);
            finalBtn?.addEventListener('click', () => {
              if (!ack?.checked) return;
              closeModal();
              const prevLocale = getLocale();
              deleteAllUserData();
              const fresh = getState();
              applyTheme(fresh.theme || 'system');
              if (fresh.locale && fresh.locale !== prevLocale) {
                setLocale(fresh.locale);
              }
              toast(t('account.settings.deleteSuccess'), 'success');
              if (typeof navigate === 'function') {
                navigate('home');
              } else {
                renderSettings(container, navigate);
              }
            });
          },
        });
      },
    });
  });
}

// 8. Legal & Official Data Sources
export function renderLegal(container, _navigate, params = {}) {
  const tabs = [
    { id: 'privacy', labelKey: 'account.legal.tabPrivacy' },
    { id: 'terms', labelKey: 'account.legal.tabTerms' },
    { id: 'medical', labelKey: 'account.legal.tabMedical' },
    { id: 'sources', labelKey: 'account.legal.tabSources' },
  ];
  const validTabIds = new Set(tabs.map((item) => item.id));
  let activeTab = validTabIds.has(params?.tab) ? params.tab : 'privacy';

  function renderBody() {
    if (activeTab === 'terms') {
      return `
        <h2 style="margin:0 0 10px;font-size:18px">${escapeHtml(t('account.legal.termsHeading'))}</h2>
        <p class="text-sm" style="margin:0;line-height:1.7;color:var(--ink-secondary)">${escapeHtml(t('account.legal.termsBody'))}</p>
      `;
    }
    if (activeTab === 'medical') {
      return `
        <h2 style="margin:0 0 10px;font-size:18px">${escapeHtml(t('account.legal.medicalHeading'))}</h2>
        <div class="disclaimer-box">
          <span>${escapeHtml(t('account.legal.medicalBody'))}</span>
        </div>
      `;
    }
    if (activeTab === 'sources') {
      return `
        <h2 style="margin:0 0 10px;font-size:18px">${escapeHtml(t('account.legal.sourcesHeading'))}</h2>
        <p class="text-sm" style="margin:0 0 14px;line-height:1.7;color:var(--ink-secondary)">${escapeHtml(t('account.legal.sourcesBody'))}</p>
        <div class="stack" style="gap:8px">
          ${OFFICIAL_SOURCES.map((src) => {
            const safeHref = sanitizeUrl(src.url);
            return `
              <a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer" data-legal-ext="${escapeHtml(safeHref)}" class="row-between" style="padding:12px 14px;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-warm);min-height:44px;flex-wrap:wrap;gap:6px 12px">
                <span class="fw-600 text-sm">${escapeHtml(src.label)}</span>
                <span class="mono text-xs" style="color:var(--indigo);white-space:nowrap">${escapeHtml(src.url.replace(/^https:\/\//, '').replace(/\/$/, ''))}&nbsp;↗</span>
              </a>
            `;
          }).join('')}
        </div>
      `;
    }
    return `
      <h2 style="margin:0 0 10px;font-size:18px">${escapeHtml(t('account.legal.privacyHeading'))}</h2>
      <p class="text-sm" style="margin:0;line-height:1.7;color:var(--ink-secondary)">${escapeHtml(t('account.legal.privacyBody'))}</p>
    `;
  }

  function draw() {
    container.innerHTML = `
      ${header(t('nav.account'), t('account.legal.title'), t('account.legal.subtitle'))}
      <div class="tabs" role="tablist" aria-label="${escapeHtml(t('account.legal.title'))}">
        ${tabs.map((tab) => `
          <button type="button" role="tab" aria-selected="${tab.id === activeTab ? 'true' : 'false'}" class="tab-btn ${tab.id === activeTab ? 'active' : ''}" data-ltab="${tab.id}">
            ${escapeHtml(t(tab.labelKey))}
          </button>
        `).join('')}
      </div>
      <div class="card stack" role="tabpanel">
        ${renderBody()}
        <hr class="divider" style="margin:4px 0"/>
        <div class="text-xs text-muted mono">${escapeHtml(t('account.legal.lastUpdated', { date: LEGAL_LAST_UPDATED }))}</div>
      </div>
    `;

    container.querySelectorAll('[data-ltab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.ltab;
        draw();
      });
    });

    container.querySelectorAll('[data-legal-ext]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        openExternalUrl(link.dataset.legalExt);
      });
    });
  }

  draw();
}
