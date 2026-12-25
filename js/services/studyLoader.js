// Lazy-load JSON datasets (N5 -> N1) inspired by JMdict, KANJIDIC2 & Tatoeba
const cache = new Map();

const VALID_LEVELS = new Set(['n5', 'n4', 'n3', 'n2', 'n1']);
const VALID_KINDS = new Set(['vocab', 'kanji']);

/**
 * Lazily fetches and caches a JLPT level JSON dataset from ./data/<level>-<kind>.json.
 * Never throws: returns [] if unavailable or offline.
 */
export async function loadStudyDataset(level, kind) {
  const lv = String(level || '').toLowerCase();
  const kd = String(kind || '').toLowerCase();
  if (!VALID_LEVELS.has(lv) || !VALID_KINDS.has(kd)) return [];

  const key = `${lv}-${kd}`;
  if (cache.has(key)) return cache.get(key);

  if (typeof fetch !== 'function') return [];
  try {
    const res = await fetch(`./data/${key}.json`, { cache: 'default' });
    if (!res.ok) return [];
    const json = await res.json();
    const list = Array.isArray(json) ? json : [];
    cache.set(key, list);
    return list;
  } catch {
    return [];
  }
}

export function clearStudyDatasetCache() {
  cache.clear();
}

/**
 * Converts a single Kanji character to its 5-digit hex KanjiVG SVG URL.
 */
export function getKanjiVgUrl(char) {
  const str = String(char || '').trim();
  if (!str) return null;
  const code = str.codePointAt(0);
  if (!Number.isFinite(code)) return null;
  const hex = code.toString(16).padStart(5, '0').toLowerCase();
  return `https://cdn.jsdelivr.net/gh/KanjiVG/kanjivg@master/kanji/${hex}.svg`;
}

/**
 * Fetches KanjiVG SVG markup for stroke-order animation. Cached in memory.
 */
const svgCache = new Map();
export async function fetchKanjiVgSvg(char) {
  const str = String(char || '').trim();
  if (!str) return null;
  if (svgCache.has(str)) return svgCache.get(str);
  const url = getKanjiVgUrl(str);
  if (!url || typeof fetch !== 'function') return null;

  try {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) return null;
    const text = await res.text();
    if (!text.includes('<svg') || !text.includes('<path')) return null;
    svgCache.set(str, text);
    return text;
  } catch {
    return null;
  }
}
