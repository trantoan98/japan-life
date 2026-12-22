// Central reactive localStorage store & UI helpers for JAPAN LIFE
import { INITIAL_FLASHCARDS, INITIAL_FLASHCARD_DECKS } from './data/study.js';
import {
  INITIAL_COURSES,
  INITIAL_VIDEOS,
  INITIAL_EXAMS,
  INITIAL_USERS,
  INITIAL_ORDERS,
  INITIAL_PAYMENTS,
} from './data/academy.js';

const STORAGE_KEY = 'japan_life_app_state_v1';

function buildDefaultState() {
  return {
    role: 'Học viên', // 'Học viên' | 'Quản trị viên'
    profile: {
      name: 'Nguyễn Minh Tuấn',
      email: 'minhtuan@japanlife.vn',
      phone: '080-1234-5678',
      prefecture: 'Tokyo (Shinjuku-ku)',
      visa: 'Kỹ thuật – Nhân văn (技術・人文知識・国際業務)',
      level: 'N4',
      target: 'Đỗ JLPT N3 kỳ tháng 7/2027',
      targetDate: '2027-07-04',
      dailyGoalMin: 45,
      streak: 12,
      notifyTrash: true,
      notifyExam: true,
      notifyFx: false,
    },
    favoritesPlaces: ['pl-1', 'pl-9'],
    selectedWard: 'Shinjuku-ku (新宿区)',
    trashReminders: ['Thứ 2', 'Thứ 5'],
    fxAlerts: [{ targetRate: 170, note: 'Nhắc chuyển tiền về VN' }],
    checkedSteps: ['pj-1', 'pj-2', 'pb-1'],
    learnedVocab: ['v1', 'v2', 'v5'],
    learnedGrammar: ['g1', 'g3'],
    completedVideos: ['vid-1'],
    enrolledCourses: ['crs-n5', 'crs-tokutei-food'],
    unlockedExams: ['ex-paid-n2'],
    flashcardDecks: INITIAL_FLASHCARD_DECKS,
    flashcards: INITIAL_FLASHCARDS,
    cart: [], // { type: 'course'|'exam'|'pdf', id, title, price }
    orders: INITIAL_ORDERS,
    payments: INITIAL_PAYMENTS,
    courses: INITIAL_COURSES,
    videos: INITIAL_VIDEOS,
    exams: INITIAL_EXAMS,
    users: INITIAL_USERS,
    examResults: [
      { id: 'res-1', date: '2026-12-04', examId: 'ex-jlpt-n5', title: 'Đề thi thử JLPT N5 — Đợt 1/2026', type: 'JLPT', score: 4, total: 5, pct: 80, passed: true, timeSec: 410 },
      { id: 'res-2', date: '2026-12-14', examId: 'ex-jft-a2', title: 'Đề mô phỏng JFT-Basic A2 (Thang 250 điểm)', type: 'JFT-Basic', score: 4, total: 5, pct: 80, scaled: 215, passed: true, timeSec: 530 },
    ],
    historyLog: [
      { id: 'h-1', date: '2026-12-22 08:15', category: 'Học tiếng Nhật', text: 'Ôn 6 thẻ Flashcard bộ Giao tiếp công sở' },
      { id: 'h-2', date: '2026-12-21 21:05', category: 'Video bài giảng', text: 'Hoàn thành: Bài 1: Mẹo nhớ nhanh 46 chữ Hiragana' },
      { id: 'h-3', date: '2026-12-20 19:40', category: 'Luyện nghe', text: 'Hoàn thành bài nghe: Hỏi giờ tàu chạy tại nhà ga' },
      { id: 'h-4', date: '2026-12-14 14:20', category: 'Thi thử', text: 'Đạt 215/250 điểm JFT-Basic A2 (ĐỖ)' },
      { id: 'h-5', date: '2026-12-09 10:12', category: 'Thủ tục', text: 'Hoàn thành bước đăng ký SIM nghe gọi tại Nhật' },
    ],
  };
}

let state = loadState();
const listeners = new Set();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildDefaultState();
    const parsed = JSON.parse(raw);
    return { ...buildDefaultState(), ...parsed };
  } catch {
    return buildDefaultState();
  }
}

export function getState() {
  return state;
}

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
  listeners.forEach((fn) => fn(state));
}

export function updateState(mutator) {
  mutator(state);
  saveState();
}

export function resetDemoState() {
  state = buildDefaultState();
  saveState();
  toast('Đã khôi phục dữ liệu mẫu ban đầu', 'success');
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function logHistory(category, text) {
  const now = new Date();
  const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  state.historyLog.unshift({ id: `h-${Date.now()}`, date: stamp, category, text });
  if (state.historyLog.length > 50) state.historyLog.length = 50;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatVND(amount) {
  if (!amount) return 'Miễn phí';
  return new Intl.NumberFormat('vi-VN').format(amount) + '₫';
}

export function formatJPY(amount) {
  return '¥' + new Intl.NumberFormat('en-US').format(Math.round(amount));
}

export function toast(message, type = 'default') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'all 0.2s';
    setTimeout(() => el.remove(), 220);
  }, 2900);
}

export function openModal({ title, bodyHtml, footerHtml = '', wide = false, onMount = null }) {
  const overlay = document.getElementById('app-modal');
  const card = document.getElementById('app-modal-card');
  const titleEl = document.getElementById('app-modal-title');
  const bodyEl = document.getElementById('app-modal-body');
  const footerEl = document.getElementById('app-modal-footer');
  if (!overlay) return;

  card.classList.toggle('wide', Boolean(wide));
  titleEl.textContent = title;
  bodyEl.innerHTML = bodyHtml;
  if (footerHtml) {
    footerEl.innerHTML = footerHtml;
    footerEl.classList.remove('hidden');
  } else {
    footerEl.innerHTML = '';
    footerEl.classList.add('hidden');
  }
  overlay.classList.remove('hidden');
  if (onMount) onMount(bodyEl, footerEl);
}

export function closeModal() {
  document.getElementById('app-modal')?.classList.add('hidden');
}

export function speakJP(text, rate = 0.95) {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ja-JP';
      utter.rate = rate;
      const voices = window.speechSynthesis.getVoices();
      const jpVoice = voices.find((v) => v.lang && v.lang.toLowerCase().includes('ja'));
      if (jpVoice) utter.voice = jpVoice;
      window.speechSynthesis.speak(utter);
      toast(`Đang phát âm: ${text.slice(0, 26)}${text.length > 26 ? '…' : ''}`);
      return;
    } catch {
      // fall through
    }
  }
  toast(`Phát âm mô phỏng: ${text}`);
}

export function downloadTextFile(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function openPrintableDoc(title, htmlContent) {
  const w = window.open('', '_blank', 'width=820,height=640');
  if (!w) {
    downloadTextFile(`${title.replace(/\s+/g, '_')}.html`, `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title></head><body>${htmlContent}</body></html>`, 'text/html;charset=utf-8');
    toast('Đã tải xuống bản tài liệu HTML (mở và chọn In → Lưu PDF)', 'success');
    return;
  }
  w.document.write(`<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>body{font-family:system-ui,-apple-system,sans-serif;max-width:740px;margin:32px auto;padding:0 24px;line-height:1.65;color:#1C1A17}h1{border-bottom:2px solid #C43A2B;padding-bottom:8px}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{border:1px solid #ddd;padding:8px 10px;text-align:left}</style></head><body>${htmlContent}<script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script></body></html>`);
  w.document.close();
}

export function addToCart(item) {
  if (item.type === 'course' && state.enrolledCourses.includes(item.id)) {
    toast('Bạn đã sở hữu khóa học này rồi');
    return false;
  }
  if (item.type === 'exam' && state.unlockedExams.includes(item.id)) {
    toast('Bạn đã mở khóa bộ đề này rồi');
    return false;
  }
  if (state.cart.some((c) => c.type === item.type && c.id === item.id)) {
    toast('Sản phẩm đã có trong giỏ hàng');
    return false;
  }
  state.cart.push(item);
  saveState();
  toast(`Đã thêm "${item.title}" vào giỏ hàng`, 'success');
  return true;
}

export function getInitials(name) {
  const parts = String(name || 'JL').trim().split(/\s+/);
  return (parts[0]?.[0] || '') + (parts[parts.length - 1]?.[0] || '');
}
