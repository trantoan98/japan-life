// Core i18n module for JAPAN LIFE (offline-first static imports for WebView/Capacitor)
import vi from './locales/vi.js';
import ja from './locales/ja.js';
import en from './locales/en.js';
import zhCN from './locales/zh-CN.js';
import ko from './locales/ko.js';
import fil from './locales/fil.js';
import ne from './locales/ne.js';
import id from './locales/id.js';
import my from './locales/my.js';
import ptBR from './locales/pt-BR.js';

export const SUPPORTED_LOCALES = [
  { code: 'vi', nativeName: 'Tiếng Việt', englishName: 'Vietnamese', flag: '🇻🇳', currency: 'VND', htmlLang: 'vi' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese', flag: '🇯🇵', currency: 'JPY', htmlLang: 'ja' },
  { code: 'en', nativeName: 'English', englishName: 'English', flag: '🇺🇸', currency: 'USD', htmlLang: 'en' },
  { code: 'zh-CN', nativeName: '简体中文', englishName: 'Chinese (Simplified)', flag: '🇨🇳', currency: 'CNY', htmlLang: 'zh-CN' },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean', flag: '🇰🇷', currency: 'KRW', htmlLang: 'ko' },
  { code: 'fil', nativeName: 'Filipino (Tagalog)', englishName: 'Filipino', flag: '🇵🇭', currency: 'PHP', htmlLang: 'fil' },
  { code: 'ne', nativeName: 'नेपाली', englishName: 'Nepali', flag: '🇳🇵', currency: 'NPR', htmlLang: 'ne' },
  { code: 'id', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian', flag: '🇮🇩', currency: 'IDR', htmlLang: 'id' },
  { code: 'my', nativeName: 'မြန်မာဘာသာ', englishName: 'Myanmar (Burmese)', flag: '🇲🇲', currency: 'MMK', htmlLang: 'my' },
  { code: 'pt-BR', nativeName: 'Português (Brasil)', englishName: 'Portuguese (Brazil)', flag: '🇧🇷', currency: 'BRL', htmlLang: 'pt-BR' },
];

export const LOCALE_MAP = {
  vi,
  ja,
  en,
  'zh-CN': zhCN,
  ko,
  fil,
  ne,
  id,
  my,
  'pt-BR': ptBR,
};

const SUPPORTED_CODES = new Set(SUPPORTED_LOCALES.map((l) => l.code));

const LOCALE_ALIASES = {
  vi: 'vi',
  vn: 'vi',
  'vi-vn': 'vi',
  ja: 'ja',
  jp: 'ja',
  'ja-jp': 'ja',
  en: 'en',
  'en-us': 'en',
  'en-gb': 'en',
  'en-au': 'en',
  'en-ca': 'en',
  zh: 'zh-CN',
  'zh-cn': 'zh-CN',
  'zh-hans': 'zh-CN',
  'zh-hans-cn': 'zh-CN',
  'zh-sg': 'zh-CN',
  'zh-tw': 'zh-CN',
  'zh-hk': 'zh-CN',
  ko: 'ko',
  kr: 'ko',
  'ko-kr': 'ko',
  fil: 'fil',
  tl: 'fil',
  'tl-ph': 'fil',
  'fil-ph': 'fil',
  ne: 'ne',
  'ne-np': 'ne',
  id: 'id',
  in: 'id',
  'id-id': 'id',
  my: 'my',
  bur: 'my',
  'my-mm': 'my',
  pt: 'pt-BR',
  'pt-br': 'pt-BR',
  'pt-pt': 'pt-BR',
  nb: 'en',
  no: 'en',
  nn: 'en',
};

const ZERO_DECIMAL_CURRENCIES = new Set(['VND', 'JPY', 'KRW', 'IDR', 'MMK']);

let currentLocale = 'vi';
const listeners = new Set();

function resolveSupported(raw) {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/_/g, '-');
  if (!cleaned) return null;

  if (SUPPORTED_CODES.has(cleaned)) return cleaned;

  const lower = cleaned.toLowerCase();
  if (LOCALE_ALIASES[lower]) return LOCALE_ALIASES[lower];

  for (const code of SUPPORTED_CODES) {
    if (code.toLowerCase() === lower) return code;
  }

  const base = lower.split('-')[0];
  if (LOCALE_ALIASES[base]) return LOCALE_ALIASES[base];
  if (SUPPORTED_CODES.has(base)) return base;

  return null;
}

export function normalizeLocale(code, fallback = 'vi') {
  return resolveSupported(code) ?? (SUPPORTED_CODES.has(fallback) ? fallback : 'vi');
}

export function detectDeviceLocale() {
  if (typeof navigator === 'undefined') return 'vi';
  const candidates = [];
  if (Array.isArray(navigator.languages)) candidates.push(...navigator.languages);
  if (navigator.language) candidates.push(navigator.language);

  for (const candidate of candidates) {
    const matched = resolveSupported(candidate);
    if (matched) return matched;
  }
  return 'vi';
}

function applyDocumentLocale(code) {
  if (typeof document === 'undefined' || !document.documentElement) return;
  const meta = getLocaleMeta(code);
  document.documentElement.lang = meta.htmlLang;
  document.documentElement.dataset.locale = code;
}

export function initI18n(code) {
  const next = normalizeLocale(code || detectDeviceLocale(), 'vi');
  currentLocale = next;
  applyDocumentLocale(next);
  return currentLocale;
}

export function setLocale(code) {
  const prev = currentLocale;
  const next = normalizeLocale(code, prev || 'vi');
  currentLocale = next;
  applyDocumentLocale(next);
  if (prev !== next) {
    listeners.forEach((fn) => {
      try {
        fn(next, prev);
      } catch (err) {
        console.error('[i18n] Locale listener failed:', err);
      }
    });
  }
  return currentLocale;
}

export function getLocale() {
  return currentLocale;
}

export function getLocaleMeta(code = currentLocale) {
  const normalized = normalizeLocale(code, 'vi');
  return SUPPORTED_LOCALES.find((l) => l.code === normalized) || SUPPORTED_LOCALES[0];
}

export function onLocaleChange(fn) {
  if (typeof fn !== 'function') return () => {};
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function interpolate(template, vars) {
  if (!vars || typeof vars !== 'object') return template;
  return template.replace(/\{(\w+)\}/g, (match, name) => {
    const val = vars[name];
    return val === undefined || val === null ? match : String(val);
  });
}

export function t(key, vars = {}) {
  const activeDict = LOCALE_MAP[currentLocale];
  const enDict = LOCALE_MAP.en;
  const viDict = LOCALE_MAP.vi;

  let text;
  if (activeDict && Object.prototype.hasOwnProperty.call(activeDict, key) && activeDict[key]) {
    text = activeDict[key];
  } else if (enDict && Object.prototype.hasOwnProperty.call(enDict, key) && enDict[key]) {
    text = enDict[key];
  } else if (viDict && Object.prototype.hasOwnProperty.call(viDict, key) && viDict[key]) {
    text = viDict[key];
  } else {
    text = key;
  }

  return interpolate(String(text), vars);
}

export function tData(entry, field) {
  if (!entry || !field) return '';
  const i18nMap = entry[`${field}_i18n`];
  if (i18nMap && typeof i18nMap === 'object' && i18nMap[currentLocale]) {
    return i18nMap[currentLocale];
  }
  if (currentLocale === 'vi') {
    return entry[field] ?? entry[`${field}En`] ?? '';
  }
  if (currentLocale === 'ja') {
    return entry[`${field}Ja`] ?? entry.jp ?? entry[`${field}En`] ?? entry[field] ?? '';
  }
  return entry[`${field}En`] ?? entry[field] ?? entry[`${field}Ja`] ?? '';
}

export function formatCurrency(amount, currencyCode = 'VND', locale = currentLocale) {
  const num = Number(amount);
  const safeNum = Number.isFinite(num) ? num : 0;
  const code = String(currencyCode || 'VND').toUpperCase();
  const meta = getLocaleMeta(locale);
  const digits = ZERO_DECIMAL_CURRENCIES.has(code) ? 0 : 2;

  try {
    return new Intl.NumberFormat(meta.htmlLang, {
      style: 'currency',
      currency: code,
      maximumFractionDigits: digits,
      minimumFractionDigits: 0,
    }).format(safeNum);
  } catch {
    const formatted = Math.round(safeNum).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (code === 'VND') return `${formatted}₫`;
    if (code === 'JPY') return `¥${formatted}`;
    return `${formatted} ${code}`;
  }
}

export function formatPriceVND(amount, locale = currentLocale) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num === 0) return t('common.free');
  return formatCurrency(num, 'VND', locale);
}

export function getAllLocaleKeys() {
  return Object.keys(vi);
}
