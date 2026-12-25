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
import { t, detectDeviceLocale, normalizeLocale, formatPriceVND } from './i18n/index.js';
import { getJSTTodayISO, getJSTStamp, addDaysISO } from './utils/date.js';
import {
  speakText,
  shareOrExportFile,
  syncStorageGet,
  syncStorageSet,
  syncStorageRemove,
  sanitizeFilename,
  cancelLocalNotification,
} from './services/native.js';
import { getBillingMode } from './services/iap.js';

export const STORAGE_KEY = 'japan_life_app_state_v2';
export const LEGACY_STORAGE_KEY = 'japan_life_app_state_v1';
const CACHE_PREFIX = 'japan_life_cache_';
const SCHEMA_VERSION = 2;
const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_THEMES = new Set(['light', 'dark', 'system']);
const VALID_ROLES = new Set(['Học viên', 'Quản trị viên']);
const VALID_LEVELS = new Set(['N5', 'N4', 'N3', 'N2', 'N1']);
const VALID_BLOOD_TYPES = new Set(['', 'A', 'B', 'O', 'AB']);
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const NOTIF_IDS_TO_CANCEL = [
  1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010,
  2001, 2002, 3001, 4001, 4002,
  'trash-reminder', 'exam-reminder', 'fx-alert',
  'trash-CN', 'trash-Thứ 2', 'trash-Thứ 3', 'trash-Thứ 4', 'trash-Thứ 5', 'trash-Thứ 6', 'trash-Thứ 7',
  'visa-90d', 'visa-30d', 'visa-urgent',
];

const ARRAY_FIELDS = [
  'favoritesPlaces',
  'trashReminders',
  'fxAlerts',
  'checkedSteps',
  'learnedVocab',
  'learnedGrammar',
  'completedVideos',
  'enrolledCourses',
  'unlockedExams',
  'unlockedPdfs',
  'flashcardDecks',
  'flashcards',
  'cart',
  'orders',
  'payments',
  'courses',
  'videos',
  'exams',
  'users',
  'examResults',
  'historyLog',
];

function isPlainObject(val) {
  if (val === null || typeof val !== 'object' || Array.isArray(val)) return false;
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
}

function hasDangerousKey(value, seen = new Set()) {
  if (value === null || typeof value !== 'object') return false;
  if (seen.has(value)) return false;
  seen.add(value);

  if (Array.isArray(value)) {
    for (const item of value) {
      if (hasDangerousKey(item, seen)) return true;
    }
    return false;
  }

  const keys = Object.getOwnPropertyNames(value);
  for (const key of keys) {
    if (DANGEROUS_KEYS.has(key)) return true;
    if (hasDangerousKey(value[key], seen)) return true;
  }
  return false;
}

function clonePlain(val) {
  return JSON.parse(JSON.stringify(val));
}

function sanitizeActivityMap(rawMap) {
  const out = {};
  if (!isPlainObject(rawMap)) return out;
  for (const key of Object.keys(rawMap)) {
    if (!ISO_DATE_RE.test(key)) continue;
    const n = Number(rawMap[key]);
    if (Number.isFinite(n) && n >= 0) {
      out[key] = Math.trunc(n);
    }
  }
  return out;
}

function deriveActivityFromHistory(historyLog) {
  const map = {};
  let latest = null;
  if (!Array.isArray(historyLog)) return { map, latest };
  for (const item of historyLog) {
    const datePart = typeof item?.date === 'string' ? item.date.slice(0, 10) : '';
    if (!ISO_DATE_RE.test(datePart)) continue;
    map[datePart] = (map[datePart] || 0) + 1;
    if (!latest || datePart > latest) latest = datePart;
  }
  return { map, latest };
}

function toFiniteNumber(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function toStringVal(val, fallback = '') {
  return typeof val === 'string' ? val : fallback;
}

function sanitizeStringArray(arr) {
  return Array.isArray(arr) ? arr.filter((item) => typeof item === 'string') : [];
}

function sanitizeCourseItem(raw) {
  if (!isPlainObject(raw)) return null;
  const copy = clonePlain(raw);
  copy.id = toStringVal(copy.id, '');
  copy.price = Math.max(0, toFiniteNumber(copy.price, 0));
  copy.students = Math.max(0, Math.trunc(toFiniteNumber(copy.students, 0)));
  copy.lessons = Math.max(0, Math.trunc(toFiniteNumber(copy.lessons, 0)));
  copy.hours = Math.max(0, toFiniteNumber(copy.hours, 0));
  copy.thumb = sanitizeLocalAssetPath(copy.thumb);
  if (typeof copy.thumbWebp === 'string' && copy.thumbWebp.trim()) {
    const safeWebp = sanitizeLocalAssetPath(copy.thumbWebp, '');
    if (safeWebp) copy.thumbWebp = safeWebp;
    else delete copy.thumbWebp;
  }
  return copy;
}

function sanitizeVideoItem(raw) {
  if (!isPlainObject(raw)) return null;
  const copy = clonePlain(raw);
  copy.id = toStringVal(copy.id, '');
  copy.views = Math.max(0, Math.trunc(toFiniteNumber(copy.views, 0)));
  return copy;
}

function sanitizeExamItem(raw) {
  if (!isPlainObject(raw)) return null;
  const copy = clonePlain(raw);
  copy.id = toStringVal(copy.id, '');
  copy.durationMin = Math.max(1, Math.trunc(toFiniteNumber(copy.durationMin, 15)));
  copy.price = Math.max(0, toFiniteNumber(copy.price, 0));
  copy.paid = Boolean(copy.paid);
  if (Array.isArray(copy.questions)) {
    copy.questions = copy.questions.filter(isPlainObject);
  } else {
    copy.questions = [];
  }
  return copy;
}

function sanitizeExamResultItem(raw) {
  if (!isPlainObject(raw)) return null;
  const out = {
    id: toStringVal(raw.id, ''),
    date: toStringVal(raw.date, ''),
    examId: toStringVal(raw.examId, ''),
    title: toStringVal(raw.title, ''),
    type: toStringVal(raw.type, ''),
    score: toFiniteNumber(raw.score, 0),
    total: Math.max(0, toFiniteNumber(raw.total, 0)),
    pct: Math.max(0, Math.min(100, toFiniteNumber(raw.pct, 0))),
    passed: Boolean(raw.passed),
    timeSec: Math.max(0, toFiniteNumber(raw.timeSec, 0)),
  };
  if (raw.scaled !== undefined && raw.scaled !== null && raw.scaled !== '') {
    const scaledNum = Number(raw.scaled);
    if (Number.isFinite(scaledNum)) {
      out.scaled = scaledNum;
    }
  }
  if (typeof raw.titleEn === 'string') out.titleEn = raw.titleEn;
  if (typeof raw.titleJa === 'string') out.titleJa = raw.titleJa;
  if (isPlainObject(raw.title_i18n)) out.title_i18n = clonePlain(raw.title_i18n);
  return out;
}

function sanitizeOrderItem(raw) {
  if (!isPlainObject(raw)) return null;
  const out = {
    id: toStringVal(raw.id, ''),
    date: toStringVal(raw.date, ''),
    item: toStringVal(raw.item, ''),
    amount: Math.max(0, toFiniteNumber(raw.amount, 0)),
    method: toStringVal(raw.method, ''),
    status: toStringVal(raw.status, ''),
  };
  if (typeof raw.itemType === 'string') out.itemType = raw.itemType;
  if (typeof raw.itemId === 'string') out.itemId = raw.itemId;
  if (typeof raw.itemEn === 'string') out.itemEn = raw.itemEn;
  if (typeof raw.itemJa === 'string') out.itemJa = raw.itemJa;
  if (isPlainObject(raw.item_i18n)) out.item_i18n = clonePlain(raw.item_i18n);
  return out;
}

function sanitizePaymentItem(raw) {
  if (!isPlainObject(raw)) return null;
  return {
    id: toStringVal(raw.id, ''),
    orderId: toStringVal(raw.orderId, ''),
    user: toStringVal(raw.user, ''),
    item: toStringVal(raw.item, ''),
    amount: Math.max(0, toFiniteNumber(raw.amount, 0)),
    method: toStringVal(raw.method, ''),
    date: toStringVal(raw.date, ''),
    status: toStringVal(raw.status, ''),
  };
}

function sanitizeCartItem(raw) {
  if (!isPlainObject(raw)) return null;
  const out = {
    type: toStringVal(raw.type, ''),
    id: toStringVal(raw.id, ''),
    title: toStringVal(raw.title, ''),
    price: Math.max(0, toFiniteNumber(raw.price, 0)),
  };
  if (typeof raw.titleEn === 'string') out.titleEn = raw.titleEn;
  if (typeof raw.titleJa === 'string') out.titleJa = raw.titleJa;
  if (isPlainObject(raw.title_i18n)) out.title_i18n = clonePlain(raw.title_i18n);
  return out;
}

function sanitizeArrayField(field, rawArr, todayISO) {
  switch (field) {
    case 'favoritesPlaces':
    case 'trashReminders':
    case 'checkedSteps':
    case 'learnedVocab':
    case 'learnedGrammar':
    case 'completedVideos':
    case 'enrolledCourses':
    case 'unlockedExams':
    case 'unlockedPdfs':
      return sanitizeStringArray(rawArr);
    case 'fxAlerts':
      return rawArr
        .filter(isPlainObject)
        .map((a) => ({
          targetRate: toFiniteNumber(a.targetRate, 0),
          note: toStringVal(a.note, ''),
        }));
    case 'flashcardDecks':
      return rawArr
        .filter((d) => isPlainObject(d) && typeof d.id === 'string')
        .map((d) => clonePlain(d));
    case 'flashcards':
      return rawArr
        .map((card) => normalizeFlashcard(card, todayISO))
        .filter(Boolean);
    case 'cart':
      return rawArr.map(sanitizeCartItem).filter(Boolean);
    case 'orders':
      return rawArr.map(sanitizeOrderItem).filter(Boolean);
    case 'payments':
      return rawArr.map(sanitizePaymentItem).filter(Boolean);
    case 'courses':
      return rawArr.map(sanitizeCourseItem).filter(Boolean);
    case 'videos':
      return rawArr.map(sanitizeVideoItem).filter(Boolean);
    case 'exams':
      return rawArr.map(sanitizeExamItem).filter(Boolean);
    case 'users':
      return rawArr.filter(isPlainObject).map((u) => clonePlain(u));
    case 'examResults':
      return rawArr.map(sanitizeExamResultItem).filter(Boolean);
    case 'historyLog':
      return rawArr
        .filter(isPlainObject)
        .map((h) => ({
          id: toStringVal(h.id, ''),
          date: toStringVal(h.date, ''),
          category: toStringVal(h.category, ''),
          text: toStringVal(h.text, ''),
        }));
    default:
      return [];
  }
}

function normalizeFlashcard(card, todayISO) {
  if (!isPlainObject(card)) return null;
  const rawBox = Number(card.box);
  const rawReps = Number(card.reps);
  const rawInterval = Number(card.intervalDays);
  const rawEf = Number(card.easeFactor);
  const out = {
    ...clonePlain(card),
    id: toStringVal(card.id, ''),
    deckId: toStringVal(card.deckId, 'deck-custom'),
    front: toStringVal(card.front, ''),
    reading: toStringVal(card.reading, ''),
    meaning: toStringVal(card.meaning, ''),
    example: toStringVal(card.example, ''),
    box: Number.isFinite(rawBox) ? Math.min(5, Math.max(1, Math.floor(rawBox))) : 1,
    reps: Number.isFinite(rawReps) ? Math.max(0, Math.floor(rawReps)) : 0,
    intervalDays: Number.isFinite(rawInterval) ? Math.max(0, rawInterval) : 0,
    easeFactor: Number.isFinite(rawEf) ? Math.max(1.3, rawEf) : 2.5,
    nextReview: typeof card.nextReview === 'string' && ISO_DATE_RE.test(card.nextReview) ? card.nextReview : todayISO,
    lastReview: typeof card.lastReview === 'string' && ISO_DATE_RE.test(card.lastReview) ? card.lastReview : null,
  };
  if (typeof card.meaningEn === 'string') out.meaningEn = card.meaningEn;
  if (typeof card.meaningJa === 'string') out.meaningJa = card.meaningJa;
  return out;
}

function isMobileConfig() {
  return typeof window !== 'undefined' && window.__JAPAN_LIFE_CONFIG__?.mobileBuild === true;
}

export function buildEmptyState(preserveLocale) {
  const todayISO = getJSTTodayISO();
  const locale = typeof preserveLocale === 'string'
    ? normalizeLocale(preserveLocale, 'vi')
    : normalizeLocale(detectDeviceLocale(), 'vi');

  return {
    schemaVersion: SCHEMA_VERSION,
    locale,
    theme: 'system',
    role: 'Học viên',
    entitlements: { proActive: false, activeSku: null },
    profile: {
      name: '',
      email: '',
      phone: '',
      prefecture: '',
      visa: '',
      level: 'N5',
      target: '',
      targetDate: '',
      visaExpiryDate: '',
      dailyGoalMin: 30,
      streak: 0,
      notifyTrash: false,
      notifyExam: false,
      notifyFx: false,
      iceCard: {
        bloodType: '',
        allergies: '',
        medications: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        addressJP: '',
      },
    },
    activityByDate: {},
    lastStudyDate: null,
    favoritesPlaces: [],
    selectedWard: 'Shinjuku-ku (新宿区)',
    trashReminders: [],
    fxAlerts: [],
    checkedSteps: [],
    learnedVocab: [],
    learnedGrammar: [],
    completedVideos: [],
    enrolledCourses: [],
    unlockedExams: [],
    unlockedPdfs: [],
    flashcardDecks: clonePlain(INITIAL_FLASHCARD_DECKS),
    flashcards: INITIAL_FLASHCARDS.map((card) => ({
      ...clonePlain(card),
      reps: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      lastReview: null,
      nextReview: todayISO,
    })),
    cart: [],
    orders: [],
    payments: [],
    courses: clonePlain(INITIAL_COURSES),
    videos: clonePlain(INITIAL_VIDEOS),
    exams: clonePlain(INITIAL_EXAMS),
    users: [],
    examResults: [],
    historyLog: [],
  };
}

function buildDefaultState() {
  const todayISO = getJSTTodayISO();
  const seedActivity = {
    [addDaysISO(todayISO, -13)]: 1,
    [addDaysISO(todayISO, -8)]: 2,
    [addDaysISO(todayISO, -3)]: 1,
    [addDaysISO(todayISO, -2)]: 2,
    [addDaysISO(todayISO, -1)]: 3,
    [todayISO]: 1,
  };
  const omitDemoOrders = isMobileConfig() || getBillingMode() === 'v1_free';

  return {
    schemaVersion: SCHEMA_VERSION,
    locale: normalizeLocale(detectDeviceLocale(), 'vi'),
    theme: 'system', // 'light' | 'dark' | 'system'
    role: 'Học viên', // 'Học viên' | 'Quản trị viên'
    entitlements: { proActive: false, activeSku: null },
    profile: {
      name: 'Nguyễn Minh Tuấn',
      email: 'minhtuan@japanlife.vn',
      phone: '080-1234-5678',
      prefecture: 'Tokyo (Shinjuku-ku)',
      visa: 'Kỹ thuật – Nhân văn (技術・人文知識・国際業務)',
      level: 'N4',
      target: 'Đỗ JLPT N3 kỳ tháng 7/2027',
      targetDate: '2027-07-04',
      visaExpiryDate: addDaysISO(todayISO, 120),
      dailyGoalMin: 45,
      streak: 12,
      notifyTrash: true,
      notifyExam: true,
      notifyFx: false,
      iceCard: {
        bloodType: '',
        allergies: '',
        medications: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        addressJP: '',
      },
    },
    activityByDate: seedActivity,
    lastStudyDate: todayISO,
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
    unlockedPdfs: [],
    flashcardDecks: clonePlain(INITIAL_FLASHCARD_DECKS),
    flashcards: INITIAL_FLASHCARDS.map((card) => ({
      ...clonePlain(card),
      reps: 0,
      intervalDays: 0,
      easeFactor: 2.5,
      lastReview: null,
      nextReview: todayISO,
    })),
    cart: [], // { type: 'course'|'exam'|'pdf', id, title, price }
    orders: omitDemoOrders ? [] : clonePlain(INITIAL_ORDERS),
    payments: omitDemoOrders ? [] : clonePlain(INITIAL_PAYMENTS),
    courses: clonePlain(INITIAL_COURSES),
    videos: clonePlain(INITIAL_VIDEOS),
    exams: clonePlain(INITIAL_EXAMS),
    users: clonePlain(INITIAL_USERS),
    examResults: [
      { id: 'res-1', date: addDaysISO(todayISO, -18), examId: 'ex-jlpt-n5', title: 'Đề thi thử JLPT N5 — Đợt 1/2026', type: 'JLPT', score: 4, total: 5, pct: 80, passed: true, timeSec: 410 },
      { id: 'res-2', date: addDaysISO(todayISO, -8), examId: 'ex-jft-a2', title: 'Đề mô phỏng JFT-Basic A2 (Thang 250 điểm)', type: 'JFT-Basic', score: 4, total: 5, pct: 80, scaled: 215, passed: true, timeSec: 530 },
    ],
    historyLog: [
      { id: 'h-1', date: `${todayISO} 08:15`, category: 'Học tiếng Nhật', text: 'Ôn 6 thẻ Flashcard bộ Giao tiếp công sở' },
      { id: 'h-2', date: `${addDaysISO(todayISO, -1)} 21:05`, category: 'Video bài giảng', text: 'Hoàn thành: Bài 1: Mẹo nhớ nhanh 46 chữ Hiragana' },
      { id: 'h-3', date: `${addDaysISO(todayISO, -2)} 19:40`, category: 'Luyện nghe', text: 'Hoàn thành bài nghe: Hỏi giờ tàu chạy tại nhà ga' },
      { id: 'h-4', date: `${addDaysISO(todayISO, -8)} 14:20`, category: 'Thi thử', text: 'Đạt 215/250 điểm JFT-Basic A2 (ĐỖ)' },
      { id: 'h-5', date: `${addDaysISO(todayISO, -13)} 10:12`, category: 'Thủ tục', text: 'Hoàn thành bước đăng ký SIM nghe gọi tại Nhật' },
    ],
  };
}

function mergeOntoDefaults(rawObj, { isLegacy = false } = {}) {
  const defaults = buildDefaultState();
  if (!isPlainObject(rawObj) || hasDangerousKey(rawObj)) return defaults;

  const todayISO = getJSTTodayISO();
  const merged = { ...defaults };

  merged.schemaVersion = SCHEMA_VERSION;
  merged.locale = normalizeLocale(rawObj.locale, defaults.locale);
  merged.theme = VALID_THEMES.has(rawObj.theme) ? rawObj.theme : defaults.theme;
  if (isMobileConfig()) {
    merged.role = 'Học viên';
  } else if (typeof rawObj.role === 'string' && VALID_ROLES.has(rawObj.role)) {
    merged.role = rawObj.role;
  } else {
    merged.role = 'Học viên';
  }

  const rawEnt = isPlainObject(rawObj.entitlements) ? rawObj.entitlements : {};
  merged.entitlements = {
    proActive: Boolean(rawEnt.proActive),
    activeSku: typeof rawEnt.activeSku === 'string' && rawEnt.activeSku.trim()
      ? rawEnt.activeSku.trim()
      : null,
  };

  if (typeof rawObj.selectedWard === 'string' && rawObj.selectedWard.trim()) {
    merged.selectedWard = rawObj.selectedWard;
  }

  if (isPlainObject(rawObj.profile)) {
    const rp = rawObj.profile;
    const rawIce = isPlainObject(rp.iceCard) ? rp.iceCard : {};
    const rawGoal = Number(rp.dailyGoalMin);
    const rawStreak = Number(rp.streak);
    merged.profile = {
      name: toStringVal(rp.name, defaults.profile.name),
      email: toStringVal(rp.email, defaults.profile.email),
      phone: toStringVal(rp.phone, defaults.profile.phone),
      prefecture: toStringVal(rp.prefecture, defaults.profile.prefecture),
      visa: toStringVal(rp.visa, defaults.profile.visa),
      level: typeof rp.level === 'string' && VALID_LEVELS.has(rp.level) ? rp.level : defaults.profile.level,
      target: toStringVal(rp.target, defaults.profile.target),
      targetDate: typeof rp.targetDate === 'string' && (rp.targetDate === '' || ISO_DATE_RE.test(rp.targetDate))
        ? rp.targetDate
        : defaults.profile.targetDate,
      visaExpiryDate: typeof rp.visaExpiryDate === 'string' && (rp.visaExpiryDate === '' || ISO_DATE_RE.test(rp.visaExpiryDate))
        ? rp.visaExpiryDate
        : defaults.profile.visaExpiryDate,
      dailyGoalMin: Number.isFinite(rawGoal) ? Math.min(1440, Math.max(0, Math.trunc(rawGoal))) : defaults.profile.dailyGoalMin,
      streak: Number.isFinite(rawStreak) ? Math.max(0, Math.trunc(rawStreak)) : defaults.profile.streak,
      notifyTrash: typeof rp.notifyTrash === 'boolean' ? rp.notifyTrash : defaults.profile.notifyTrash,
      notifyExam: typeof rp.notifyExam === 'boolean' ? rp.notifyExam : defaults.profile.notifyExam,
      notifyFx: typeof rp.notifyFx === 'boolean' ? rp.notifyFx : defaults.profile.notifyFx,
      iceCard: {
        bloodType: typeof rawIce.bloodType === 'string' && VALID_BLOOD_TYPES.has(rawIce.bloodType) ? rawIce.bloodType : '',
        allergies: toStringVal(rawIce.allergies, ''),
        medications: toStringVal(rawIce.medications, ''),
        emergencyContactName: toStringVal(rawIce.emergencyContactName, ''),
        emergencyContactPhone: toStringVal(rawIce.emergencyContactPhone, ''),
        addressJP: toStringVal(rawIce.addressJP, ''),
      },
    };
  }

  for (const field of ARRAY_FIELDS) {
    if (Array.isArray(rawObj[field])) {
      merged[field] = sanitizeArrayField(field, rawObj[field], todayISO);
    }
  }

  if (isPlainObject(rawObj.activityByDate)) {
    merged.activityByDate = Object.keys(rawObj.activityByDate).length > 0
      ? sanitizeActivityMap(rawObj.activityByDate)
      : {};
  } else if (isLegacy || Array.isArray(rawObj.historyLog)) {
    const derived = deriveActivityFromHistory(merged.historyLog);
    merged.activityByDate = derived.map;
    merged.lastStudyDate = derived.latest ?? null;
  }

  if (typeof rawObj.lastStudyDate === 'string' && ISO_DATE_RE.test(rawObj.lastStudyDate)) {
    merged.lastStudyDate = rawObj.lastStudyDate;
  } else if (rawObj.lastStudyDate === null) {
    merged.lastStudyDate = null;
  }

  return merged;
}

function loadState() {
  try {
    const rawV2 = syncStorageGet(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      if (isPlainObject(parsed) && !hasDangerousKey(parsed)) {
        return mergeOntoDefaults(parsed, { isLegacy: false });
      }
      return buildDefaultState();
    }

    const rawV1 = syncStorageGet(LEGACY_STORAGE_KEY);
    if (rawV1) {
      const parsedLegacy = JSON.parse(rawV1);
      if (isPlainObject(parsedLegacy) && !hasDangerousKey(parsedLegacy)) {
        const migrated = mergeOntoDefaults(parsedLegacy, { isLegacy: true });
        syncStorageSet(STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return buildDefaultState();
}

let state = loadState();
const listeners = new Set();
let storageWarned = false;

let lastFocusedElement = null;
let activeModalOnClose = null;
let modalEscBound = false;

function handleModalKeydown(e) {
  if (e.key !== 'Escape') return;
  const overlay = document.getElementById('app-modal');
  if (overlay && !overlay.classList.contains('hidden')) {
    e.preventDefault();
    closeModal();
  }
}

export function isAdminMode() {
  const cfg = typeof window !== 'undefined' ? window.__JAPAN_LIFE_CONFIG__ : undefined;
  if (cfg?.mobileBuild === true) return false;
  if (cfg?.enableAdmin === true) return true;

  if (typeof window !== 'undefined' && window.location?.search) {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('admin') === '1') return true;
    } catch {
      // ignore malformed URL
    }
  }

  return syncStorageGet('japan_life_dev_admin') === '1';
}

export function getState() {
  return state;
}

export function saveState() {
  state.schemaVersion = SCHEMA_VERSION;
  const ok = syncStorageSet(STORAGE_KEY, JSON.stringify(state));
  if (!ok && !storageWarned) {
    storageWarned = true;
    toast(`${t('common.warning')}: ${t('common.error')}`, 'error');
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
  toast(t('account.profile.resetBtn'), 'success');
}

export function deleteAllUserData({ preserveLocale = true } = {}) {
  const prevLocale = state.locale;
  syncStorageRemove(STORAGE_KEY);
  syncStorageRemove(LEGACY_STORAGE_KEY);
  syncStorageRemove('japan_life_dev_admin');
  try {
    if (typeof localStorage !== 'undefined') {
      const toDelete = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (key && key.startsWith(CACHE_PREFIX)) toDelete.push(key);
      }
      toDelete.forEach((key) => syncStorageRemove(key));
    }
  } catch {
    // ignore storage errors
  }

  for (const id of NOTIF_IDS_TO_CANCEL) {
    try {
      Promise.resolve(cancelLocalNotification(id)).catch(() => {});
    } catch {
      // ignore
    }
  }

  try {
    if (typeof caches !== 'undefined' && typeof caches.keys === 'function') {
      caches.keys().then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith('japan-life-api-'))
          .map((key) => caches.delete(key))
      )).catch(() => {});
    }
  } catch {
    // ignore
  }

  state = buildEmptyState(preserveLocale ? prevLocale : false);
  saveState();
}

export function exportStateJSON() {
  return JSON.stringify(
    {
      ...state,
      schemaVersion: SCHEMA_VERSION,
      exportedAt: getJSTStamp(),
    },
    null,
    2
  );
}

export function importStateJSON(raw) {
  if (typeof raw !== 'string' || !raw.trim()) {
    return { ok: false, error: 'empty_input' };
  }

  const byteLen = typeof TextEncoder !== 'undefined'
    ? new TextEncoder().encode(raw).length
    : raw.length * 2;
  if (byteLen > MAX_IMPORT_BYTES) {
    return { ok: false, error: 'file_too_large' };
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'invalid_json' };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'invalid_root_type' };
  }

  if (hasDangerousKey(parsed)) {
    return { ok: false, error: 'unsafe_keys' };
  }

  for (const field of ARRAY_FIELDS) {
    if (parsed[field] !== undefined && !Array.isArray(parsed[field])) {
      return { ok: false, error: `invalid_array_${field}` };
    }
  }

  if (parsed.profile !== undefined && !isPlainObject(parsed.profile)) {
    return { ok: false, error: 'invalid_profile' };
  }
  if (parsed.profile?.iceCard !== undefined && !isPlainObject(parsed.profile.iceCard)) {
    return { ok: false, error: 'invalid_ice_card' };
  }
  if (parsed.entitlements !== undefined && !isPlainObject(parsed.entitlements)) {
    return { ok: false, error: 'invalid_entitlements' };
  }
  if (parsed.activityByDate !== undefined && !isPlainObject(parsed.activityByDate)) {
    return { ok: false, error: 'invalid_activity_map' };
  }
  if (parsed.theme !== undefined && !VALID_THEMES.has(parsed.theme)) {
    return { ok: false, error: 'invalid_theme' };
  }
  if (parsed.locale !== undefined && typeof parsed.locale !== 'string') {
    return { ok: false, error: 'invalid_locale' };
  }
  if (parsed.role !== undefined && (typeof parsed.role !== 'string' || !VALID_ROLES.has(parsed.role))) {
    return { ok: false, error: 'invalid_role' };
  }
  if (parsed.selectedWard !== undefined && typeof parsed.selectedWard !== 'string') {
    return { ok: false, error: 'invalid_selected_ward' };
  }
  if (parsed.lastStudyDate !== undefined && parsed.lastStudyDate !== null && typeof parsed.lastStudyDate !== 'string') {
    return { ok: false, error: 'invalid_last_study_date' };
  }

  state = mergeOntoDefaults(parsed, { isLegacy: false });
  saveState();
  return { ok: true };
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function recordStudyActivity(category, text) {
  const todayISO = getJSTTodayISO();
  const yesterdayISO = addDaysISO(todayISO, -1);

  if (!isPlainObject(state.activityByDate)) {
    state.activityByDate = {};
  }
  state.activityByDate[todayISO] = (Number(state.activityByDate[todayISO]) || 0) + 1;

  if (state.lastStudyDate === todayISO) {
    state.profile.streak = Math.max(1, Number(state.profile.streak) || 1);
  } else if (state.lastStudyDate === yesterdayISO) {
    state.profile.streak = (Number(state.profile.streak) || 0) + 1;
  } else {
    state.profile.streak = 1;
  }
  state.lastStudyDate = todayISO;

  logHistory(category, text, { skipActivity: true });
}

export function logHistory(category, text, { skipActivity = false } = {}) {
  const stamp = getJSTStamp();
  const id = `h-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  if (!Array.isArray(state.historyLog)) state.historyLog = [];
  state.historyLog.unshift({ id, date: stamp, category, text });
  if (state.historyLog.length > 50) state.historyLog.length = 50;

  if (!skipActivity) {
    const todayISO = getJSTTodayISO();
    if (!isPlainObject(state.activityByDate)) state.activityByDate = {};
    state.activityByDate[todayISO] = (Number(state.activityByDate[todayISO]) || 0) + 1;
  }
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeLocalAssetPath(url, fallback = './assets/course_jlpt.jpg') {
  const trimmed = String(url ?? '').trim();
  if (!trimmed || !trimmed.startsWith('./assets/')) return fallback;
  if (trimmed.includes('..') || trimmed.includes('\\') || /[\x00-\x1F\x7F]/.test(trimmed)) {
    return fallback;
  }
  let decoded = trimmed;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return fallback;
  }
  if (!decoded.startsWith('./assets/') || decoded.includes('..') || decoded.includes('\\') || /[\x00-\x1F\x7F]/.test(decoded)) {
    return fallback;
  }
  if (!/^\.\/assets\/[A-Za-z0-9._/-]+$/.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

export function sanitizeUrl(url) {
  const trimmed = String(url ?? '').trim();
  if (!trimmed) return '#';

  // Allow safe relative URLs and in-page anchors (block protocol-relative '//')
  if (
    trimmed.startsWith('#') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('../') ||
    (trimmed.startsWith('/') && !trimmed.startsWith('//'))
  ) {
    return trimmed;
  }

  if (trimmed.toLowerCase().startsWith('tel:')) {
    const cleaned = trimmed.slice(4).replace(/[\s().]/g, '');
    return /^[0-9#*+-]+$/.test(cleaned) && cleaned.length >= 1 ? `tel:${cleaned}` : '#';
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    // invalid absolute URL
  }
  return '#';
}

export function formatVND(amount) {
  return formatPriceVND(amount);
}

export function formatJPY(amount) {
  const num = Number(amount);
  const safe = Number.isFinite(num) ? Math.round(num) : 0;
  return '¥' + new Intl.NumberFormat('en-US').format(safe);
}

export function toast(message, type = 'default') {
  if (typeof document === 'undefined') return;
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = String(message ?? '');
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'all 0.2s';
    setTimeout(() => el.remove(), 220);
  }, 2900);
}

export function openModal({ title, bodyHtml, footerHtml = '', wide = false, onMount = null, onClose = null }) {
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('app-modal');
  const card = document.getElementById('app-modal-card');
  const titleEl = document.getElementById('app-modal-title');
  const bodyEl = document.getElementById('app-modal-body');
  const footerEl = document.getElementById('app-modal-footer');
  if (!overlay || !card || !titleEl || !bodyEl || !footerEl) return;

  if (overlay.classList.contains('hidden')) {
    lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }
  activeModalOnClose = typeof onClose === 'function' ? onClose : null;

  card.classList.toggle('wide', Boolean(wide));
  titleEl.textContent = String(title ?? '');
  bodyEl.innerHTML = bodyHtml;
  if (footerHtml) {
    footerEl.innerHTML = footerHtml;
    footerEl.classList.remove('hidden');
  } else {
    footerEl.innerHTML = '';
    footerEl.classList.add('hidden');
  }
  overlay.classList.remove('hidden');
  bodyEl.scrollTop = 0;

  if (!modalEscBound) {
    document.addEventListener('keydown', handleModalKeydown);
    modalEscBound = true;
  }

  if (onMount) onMount(bodyEl, footerEl);

  const focusTarget = card.querySelector('input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])');
  if (focusTarget instanceof HTMLElement) {
    focusTarget.focus({ preventScroll: true });
  } else {
    card.setAttribute('tabindex', '-1');
    card.focus({ preventScroll: true });
  }
}

export function closeModal() {
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('app-modal');
  if (overlay) overlay.classList.add('hidden');

  if (modalEscBound) {
    document.removeEventListener('keydown', handleModalKeydown);
    modalEscBound = false;
  }

  const cb = activeModalOnClose;
  activeModalOnClose = null;
  if (cb) cb();

  const restoreEl = lastFocusedElement;
  lastFocusedElement = null;
  if (restoreEl && restoreEl.isConnected && typeof restoreEl.focus === 'function') {
    restoreEl.focus({ preventScroll: true });
  }
}

export function speakJP(text, rate = 0.95) {
  const str = String(text ?? '');
  const snippet = `${str.slice(0, 26)}${str.length > 26 ? '…' : ''}`;
  return speakText(str, { lang: 'ja-JP', rate }).then((res) => {
    toast(`${t('common.listen')}: ${snippet}`, res.ok ? 'default' : 'default');
    return res;
  });
}

export function downloadTextFile(filename, content, mime = 'text/plain;charset=utf-8') {
  return shareOrExportFile({ filename, content, mimeType: mime, title: filename });
}

export function exportDocument({ title = 'JAPAN LIFE', htmlContent = '', filename } = {}) {
  const safeTitle = String(title || 'JAPAN LIFE');
  const docFilename = sanitizeFilename(filename || `${safeTitle}.html`, 'document.html');
  const finalFilename = docFilename.toLowerCase().endsWith('.html') ? docFilename : `${docFilename}.html`;
  const lang = escapeHtml(state.locale || 'vi');
  const htmlDoc =
    `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8">` +
    `<meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<title>${escapeHtml(safeTitle)}</title>` +
    `<style>body{font-family:system-ui,-apple-system,'Noto Sans JP',sans-serif;max-width:740px;margin:32px auto;padding:0 24px;line-height:1.65;color:#1C1A17}` +
    `h1{border-bottom:2px solid #C43A2B;padding-bottom:8px}` +
    `table{width:100%;border-collapse:collapse;margin:16px 0}th,td{border:1px solid #ddd;padding:8px 10px;text-align:left}` +
    `@media print{body{margin:0;max-width:none;padding:12mm}}</style>` +
    `</head><body>${htmlContent}</body></html>`;

  return shareOrExportFile({
    filename: finalFilename,
    content: htmlDoc,
    mimeType: 'text/html;charset=utf-8',
    title: safeTitle,
  });
}

export function openPrintableDoc(title, htmlContent) {
  const promise = exportDocument({ title, htmlContent });
  toast(t('academy.pdfs.exportNote'), 'success');
  return promise;
}

export function addToCart(item) {
  if (!item || !item.id || !item.type) return false;
  if (item.type === 'course' && state.enrolledCourses.includes(item.id)) {
    toast(t('common.unlocked'));
    return false;
  }
  if (item.type === 'exam' && state.unlockedExams.includes(item.id)) {
    toast(t('common.unlocked'));
    return false;
  }
  if (item.type === 'pdf' && state.unlockedPdfs.includes(item.id)) {
    toast(t('common.unlocked'));
    return false;
  }
  if (state.cart.some((c) => c.type === item.type && c.id === item.id)) {
    toast(t('common.warning'));
    return false;
  }
  state.cart.push(item);
  saveState();
  toast(`${t('academy.courses.addCartBtn')}: ${item.title}`, 'success');
  return true;
}

export function getInitials(name) {
  const parts = String(name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'JL';
  if (parts.length === 1) {
    return Array.from(parts[0]).slice(0, 2).join('').toUpperCase();
  }
  const first = Array.from(parts[0])[0] || '';
  const last = Array.from(parts[parts.length - 1])[0] || '';
  return (first + last).toUpperCase();
}
