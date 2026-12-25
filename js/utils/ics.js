// Zero-dependency RFC 5545 .ics calendar generator for JAPAN LIFE
import { getJSTTodayISO, addDaysISO } from './date.js';

const VI_DAY_TO_BYDAY = {
  'CN': 'SU',
  'Thứ 2': 'MO',
  'Thứ 3': 'TU',
  'Thứ 4': 'WE',
  'Thứ 5': 'TH',
  'Thứ 6': 'FR',
  'Thứ 7': 'SA',
};

const VI_DAY_TO_INDEX = {
  'CN': 0,
  'Thứ 2': 1,
  'Thứ 3': 2,
  'Thứ 4': 3,
  'Thứ 5': 4,
  'Thứ 6': 5,
  'Thứ 7': 6,
};

function escapeIcsText(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function isoToCompactDate(iso) {
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  return `${m[1]}${m[2]}${m[3]}`;
}

function utcStamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}Z`;
}

function nextWeekdayISO(targetIndex) {
  const todayIso = getJSTTodayISO();
  const d = new Date(`${todayIso}T12:00:00+09:00`);
  const diff = (targetIndex - d.getUTCDay() + 7) % 7;
  return addDaysISO(todayIso, diff);
}

function wrapIcs(events, calName) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//JAPAN LIFE//Daily Tools//VI',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calName)}`,
    'X-WR-TIMEZONE:Asia/Tokyo',
    ...events,
    'END:VCALENDAR',
    '',
  ];
  return lines.join('\r\n');
}

/**
 * Generates a recurring .ics calendar file for a ward's garbage collection schedule.
 * Each garbage type repeats weekly on its assigned weekdays with a morning alarm at 07:00
 * and an evening-before reminder at 21:00.
 */
export function buildTrashScheduleIcs(wardName, items = []) {
  const stamp = utcStamp();
  const events = [];

  items.forEach((item, idx) => {
    const days = Array.isArray(item.days) ? item.days : [];
    const byDays = days.map((d) => VI_DAY_TO_BYDAY[d]).filter(Boolean);
    if (byDays.length === 0) return;

    const firstIndex = VI_DAY_TO_INDEX[days[0]] ?? 1;
    const startIso = nextWeekdayISO(firstIndex);
    const startDate = isoToCompactDate(startIso);
    const endDate = isoToCompactDate(addDaysISO(startIso, 1));
    if (!startDate || !endDate) return;

    const summary = `[Đổ rác] ${item.type || 'Rác sinh hoạt'}${item.jp ? ` (${item.jp})` : ''}`;
    const desc = [
      `Khu vực: ${wardName || 'Nhật Bản'}`,
      item.note ? `Lưu ý: ${item.note}` : '',
      item.bags ? `Túi rác: ${item.bags}` : '',
      'Xuất từ ứng dụng JAPAN LIFE.',
    ].filter(Boolean).join('\n');

    events.push(
      'BEGIN:VEVENT',
      `UID:japan-life-trash-${idx}-${startDate}@japanlife.app`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${startDate}`,
      `DTEND;VALUE=DATE:${endDate}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${byDays.join(',')}`,
      `SUMMARY:${escapeIcsText(summary)}`,
      `DESCRIPTION:${escapeIcsText(desc)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(`Nhắc đổ rác tối nay: ${item.type || ''}`)}`,
      'TRIGGER:-PT3H',
      'END:VALARM',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(`Đổ rác sáng nay trước 8h: ${item.type || ''}`)}`,
      'TRIGGER:PT7H',
      'END:VALARM',
      'END:VEVENT',
    );
  });

  return wrapIcs(events, `Lịch đổ rác - ${wardName || 'Nhật Bản'}`);
}

/**
 * Generates an .ics file containing Visa expiry reminders (90 days, 30 days, 7 days before, and expiry day).
 */
export function buildVisaExpiryIcs(expiryIso, visaLabel = 'Visa Nhật Bản') {
  const cleanDate = isoToCompactDate(expiryIso);
  if (!cleanDate) return null;

  const stamp = utcStamp();
  const milestones = [
    { offset: -90, label: 'Còn 90 ngày hết hạn Visa — Bắt đầu chuẩn bị hồ sơ gia hạn' },
    { offset: -30, label: 'Còn 30 ngày hết hạn Visa — Nộp hồ sơ lên Cục XNC (入管)' },
    { offset: -7, label: 'Còn 7 ngày hết hạn Visa — Kiểm tra kết quả gia hạn ngay!' },
    { offset: 0, label: 'NGÀY HẾT HẠN VISA (在留期限)' },
  ];

  const events = milestones.map((m, idx) => {
    const targetIso = m.offset === 0 ? expiryIso : addDaysISO(expiryIso, m.offset);
    const start = isoToCompactDate(targetIso);
    const end = isoToCompactDate(addDaysISO(targetIso, 1));
    return [
      'BEGIN:VEVENT',
      `UID:japan-life-visa-${cleanDate}-${idx}@japanlife.app`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${escapeIcsText(`[Visa] ${m.label}`)}`,
      `DESCRIPTION:${escapeIcsText(`Tư cách lưu trú: ${visaLabel}\nNgày hết hạn: ${expiryIso}\nXuất từ JAPAN LIFE.`)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(m.label)}`,
      'TRIGGER:-P1D',
      'END:VALARM',
      'END:VEVENT',
    ].join('\r\n');
  });

  return wrapIcs(events, `Hạn Visa - ${visaLabel}`);
}

/**
 * Triggers a browser download for an .ics file.
 */
export function downloadIcsFile(filename, content) {
  if (!content || typeof document === 'undefined' || typeof Blob === 'undefined') return false;
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
