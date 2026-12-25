// Asia/Tokyo (JST, UTC+9) date and calendar utilities (zero dependencies)

export const JST_TIME_ZONE = 'Asia/Tokyo';
const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const MS_PER_DAY = 86400000;

const WEEKDAY_SHORT_TO_INDEX = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

// Matches TRASH_WARDS.schedule keys in js/data/life.js
const WEEKDAY_KEYS_VI = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad2(num) {
  return String(Math.floor(Math.abs(num))).padStart(2, '0');
}

function toValidDate(input) {
  if (input instanceof Date && !Number.isNaN(input.getTime())) return input;
  if (input !== undefined && input !== null) {
    const parsed = new Date(input);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

function parseISOMs(iso) {
  if (typeof iso !== 'string') return null;
  const m = ISO_DATE_RE.exec(iso.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const ms = Date.UTC(year, month - 1, day);
  const check = new Date(ms);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return ms;
}

/**
 * Returns a Date instance representing the current instant.
 * Pass to JST helpers below to read Asia/Tokyo wall-clock fields.
 */
export function getJSTNow() {
  return new Date();
}

/**
 * Extracts Asia/Tokyo wall-clock date/time components via Intl.DateTimeFormat,
 * with a deterministic UTC+9 fallback (Japan does not observe DST).
 */
export function getJSTDateParts(date = new Date()) {
  const safeDate = toValidDate(date);
  try {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: JST_TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      weekday: 'short',
      hourCycle: 'h23',
    });
    const map = {};
    for (const part of fmt.formatToParts(safeDate)) {
      if (part.type !== 'literal') map[part.type] = part.value;
    }
    const year = Number(map.year);
    const month = Number(map.month);
    const day = Number(map.day);
    const hour = Number(map.hour) % 24;
    const minute = Number(map.minute);
    const second = Number(map.second);
    const weekday = WEEKDAY_SHORT_TO_INDEX[map.weekday];

    if (
      Number.isInteger(year) &&
      Number.isInteger(month) &&
      Number.isInteger(day) &&
      Number.isInteger(hour) &&
      Number.isInteger(minute) &&
      Number.isInteger(second) &&
      Number.isInteger(weekday)
    ) {
      return { year, month, day, hour, minute, second, weekday };
    }
  } catch {
    // Fall through to fixed UTC+9 calculation
  }

  const shifted = new Date(safeDate.getTime() + JST_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    second: shifted.getUTCSeconds(),
    weekday: shifted.getUTCDay(),
  };
}

export function getJSTTodayISO(date = new Date()) {
  const p = getJSTDateParts(date);
  return `${p.year}-${pad2(p.month)}-${pad2(p.day)}`;
}

export function getJSTStamp(date = new Date()) {
  const p = getJSTDateParts(date);
  return `${p.year}-${pad2(p.month)}-${pad2(p.day)} ${pad2(p.hour)}:${pad2(p.minute)}`;
}

export function getJSTWeekdayIndex(date = new Date()) {
  return getJSTDateParts(date).weekday;
}

export function getJSTWeekdayKey(date = new Date()) {
  return WEEKDAY_KEYS_VI[getJSTWeekdayIndex(date)] || 'CN';
}

/**
 * Adds an integer number of days to a YYYY-MM-DD date using pure UTC calendar math.
 */
export function addDaysISO(iso, days) {
  const baseMs = parseISOMs(iso);
  if (baseMs === null) return '';
  const delta = Math.trunc(Number(days) || 0);
  const next = new Date(baseMs + delta * MS_PER_DAY);
  return `${next.getUTCFullYear()}-${pad2(next.getUTCMonth() + 1)}-${pad2(next.getUTCDate())}`;
}

/**
 * Integer day delta (toISO - fromISO). Returns NaN if either date is invalid.
 */
export function daysBetweenISO(fromISO, toISO) {
  const fromMs = parseISOMs(fromISO);
  const toMs = parseISOMs(toISO);
  if (fromMs === null || toMs === null) return NaN;
  return Math.round((toMs - fromMs) / MS_PER_DAY);
}

/**
 * Integer days until targetISO from today in JST (negative if past, 0 if today).
 */
export function daysUntilJST(targetISO, now = new Date()) {
  return daysBetweenISO(getJSTTodayISO(now), targetISO);
}

/**
 * Formats JST weekday, date and time for UI display with safe fallback.
 */
export function formatJSTClock(locale = 'vi', date = new Date()) {
  const safeDate = toValidDate(date);
  const safeLocale = typeof locale === 'string' && locale.trim() ? locale.trim() : 'vi';
  try {
    return new Intl.DateTimeFormat(safeLocale, {
      timeZone: JST_TIME_ZONE,
      weekday: 'short',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(safeDate);
  } catch {
    return `${getJSTWeekdayKey(safeDate)} ${getJSTStamp(safeDate)} JST`;
  }
}
