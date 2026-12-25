// SM-2 Spaced Repetition scheduler for JAPAN LIFE flashcards
import { addDaysISO, getJSTTodayISO } from './date.js';

const MIN_EASE_FACTOR = 1.3;
const DEFAULT_EASE_FACTOR = 2.5;

function round2(n) {
  return Math.round(n * 100) / 100;
}

function normalizeCard(card) {
  const reps = Math.max(0, Math.floor(Number(card?.reps) || 0));
  const prevInterval = Math.max(0, Number(card?.intervalDays) || 0);
  const rawEf = Number(card?.easeFactor);
  const easeFactor = Number.isFinite(rawEf) ? Math.max(MIN_EASE_FACTOR, rawEf) : DEFAULT_EASE_FACTOR;
  const box = Math.min(5, Math.max(1, Math.floor(Number(card?.box) || 1)));
  return { reps, prevInterval, easeFactor, box };
}

function computeNextIntervals(card) {
  const { reps, prevInterval, easeFactor } = normalizeCard(card);

  const hardInterval = Math.max(
    1,
    reps === 0 ? 1 : Math.round(Math.max(1, prevInterval) * 1.2)
  );

  let goodInterval;
  if (reps === 0) {
    goodInterval = 3;
  } else if (reps === 1) {
    goodInterval = 6;
  } else {
    goodInterval = Math.round(Math.max(2, prevInterval) * easeFactor);
  }
  if (reps > 0 && goodInterval <= hardInterval) {
    goodInterval = hardInterval + 1;
  }

  let easyInterval;
  if (reps === 0) {
    easyInterval = 7;
  } else if (reps === 1) {
    easyInterval = 12;
  } else {
    easyInterval = Math.round(Math.max(3, prevInterval) * easeFactor * 1.3);
  }
  if (easyInterval <= goodInterval) {
    easyInterval = goodInterval + 1;
  }

  return {
    1: 0,
    2: hardInterval,
    3: goodInterval,
    4: easyInterval,
  };
}

/**
 * Returns the exact next interval (in days) for each rating (1=Again, 2=Hard, 3=Good, 4=Easy).
 */
export function previewIntervals(card) {
  return computeNextIntervals(card);
}

/**
 * Applies an SM-2 review rating without mutating the input card.
 * Ratings: 1 (Again), 2 (Hard), 3 (Good), 4 (Easy).
 */
export function reviewCard(card, rating, todayISO = getJSTTodayISO()) {
  const safeRating = Math.min(4, Math.max(1, Math.round(Number(rating) || 3)));
  const { reps, easeFactor, box } = normalizeCard(card);
  const intervals = computeNextIntervals(card);
  const intervalDays = intervals[safeRating];

  let nextReps = reps;
  let nextEaseFactor = easeFactor;
  let nextBox = box;

  if (safeRating === 1) {
    nextReps = 0;
    nextEaseFactor = round2(Math.max(MIN_EASE_FACTOR, easeFactor - 0.2));
    nextBox = 1;
  } else if (safeRating === 2) {
    nextReps = reps + 1;
    nextEaseFactor = round2(Math.max(MIN_EASE_FACTOR, easeFactor - 0.15));
    nextBox = Math.min(5, Math.max(1, box));
  } else if (safeRating === 3) {
    nextReps = reps + 1;
    nextEaseFactor = round2(Math.max(MIN_EASE_FACTOR, easeFactor));
    nextBox = Math.min(5, box + 1);
  } else {
    nextReps = reps + 1;
    nextEaseFactor = round2(Math.max(MIN_EASE_FACTOR, easeFactor + 0.15));
    nextBox = Math.min(5, box + (reps === 0 ? 2 : 1));
  }

  const baseDate = typeof todayISO === 'string' && todayISO ? todayISO : getJSTTodayISO();
  return {
    ...card,
    reps: nextReps,
    intervalDays,
    easeFactor: nextEaseFactor,
    box: nextBox,
    nextReview: addDaysISO(baseDate, intervalDays),
    lastReview: baseDate,
  };
}

export function isCardDue(card, todayISO = getJSTTodayISO()) {
  if (!card) return false;
  if (!card.nextReview) return true;
  return String(card.nextReview) <= todayISO;
}

export function getDueCards(cards, todayISO = getJSTTodayISO()) {
  if (!Array.isArray(cards)) return [];
  return cards.filter((card) => isCardDue(card, todayISO));
}

/**
 * Computes deck retention & study health metrics for the Flashcard header.
 */
export function calcRetentionStats(cards, todayISO = getJSTTodayISO()) {
  const list = Array.isArray(cards) ? cards : [];
  const total = list.length;
  if (total === 0) {
    return { total: 0, due: 0, reviewed: 0, mastered: 0, avgEase: DEFAULT_ASE_SAFE(), retentionPct: 0 };
  }

  let due = 0;
  let reviewed = 0;
  let mastered = 0;
  let retained = 0;
  let easeSum = 0;

  for (const c of list) {
    if (isCardDue(c, todayISO)) due += 1;
    const reps = Math.max(0, Math.floor(Number(c?.reps) || 0));
    const interval = Math.max(0, Number(c?.intervalDays) || 0);
    const ef = Number.isFinite(Number(c?.easeFactor)) ? Math.max(MIN_EASE_FACTOR, Number(c.easeFactor)) : DEFAULT_ASE_SAFE();
    easeSum += ef;
    if (c?.lastReview || reps > 0) {
      reviewed += 1;
      if (reps > 0) retained += 1;
    }
    if (interval >= 14 || (Number(c?.box) || 1) >= 4) {
      mastered += 1;
    }
  }

  return {
    total,
    due,
    reviewed,
    mastered,
    avgEase: round2(easeSum / total),
    retentionPct: reviewed > 0 ? Math.round((retained / reviewed) * 100) : 0,
  };
}

function DEFAULT_ASE_SAFE() {
  return DEFAULT_EASE_FACTOR;
}

function splitCsvLine(line, delimiter) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

function stripBasicHtml(val) {
  return String(val ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Parses an Anki-exported TSV/CSV file into normalized flashcard drafts.
 * Supports: front, reading, meaning, example (or front, meaning).
 */
export function parseAnkiCsv(text) {
  const lines = String(text ?? '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));

  if (lines.length === 0) return [];
  const sample = lines[0];
  const delimiter = sample.includes('\t') ? '\t' : ',';
  const cards = [];

  for (let i = 0; i < lines.length; i += 1) {
    const cols = splitCsvLine(lines[i], delimiter).map(stripBasicHtml);
    if (i === 0 && /^(front|word|term|expression|mặt trước)$/i.test(cols[0])) {
      continue; // skip header row
    }
    const front = cols[0] || '';
    if (!front) continue;

    let reading = '';
    let meaning = '';
    let example = '';
    if (cols.length === 2) {
      meaning = cols[1];
    } else {
      reading = cols[1] || '';
      meaning = cols[2] || '';
      example = cols[3] || '';
    }
    if (!meaning) continue;
    cards.push({ front, reading, meaning, example });
  }
  return cards;
}

function escapeCsvCell(val) {
  const s = String(val ?? '');
  if (/[",\r\n\t]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Exports flashcards to an Anki-compatible UTF-8 CSV string.
 */
export function exportAnkiCsv(cards) {
  const list = Array.isArray(cards) ? cards : [];
  const rows = [
    ['front', 'reading', 'meaning', 'example'].join(','),
    ...list.map((c) => [
      escapeCsvCell(c.front),
      escapeCsvCell(c.reading),
      escapeCsvCell(c.meaning || c.meaningEn || ''),
      escapeCsvCell(c.example),
    ].join(',')),
  ];
  return `${rows.join('\n')}\n`;
}
