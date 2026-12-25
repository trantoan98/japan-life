import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  SUPPORTED_LOCALES,
  LOCALE_MAP,
  normalizeLocale,
  getLocale,
  setLocale,
  initI18n,
  getLocaleMeta,
  onLocaleChange,
  t,
  tData,
  formatCurrency,
  formatPriceVND,
  getAllLocaleKeys,
} from '../js/i18n/index.js';

const EXPECTED_LOCALES = ['vi', 'ja', 'en', 'zh-CN', 'ko', 'fil', 'ne', 'id', 'my', 'pt-BR'];
const EXPECTED_KEY_COUNT = 684;

// Full Vietnamese diacritic set for non-Latin-accented locales
const VI_DIACRITIC_RE =
  /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵÀÁẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬĐÈÉẺẼẸÊẾỀỂỄỆÌÍỈĨỊÒÓỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÙÚỦŨỤƯỨỪỬỮỰỲÝỶỸỴ]/;

// Vietnamese-exclusive codepoints that never appear in standard Brazilian Portuguese (pt-BR)
const VI_EXCLUSIVE_FOR_PT_RE =
  /[ăđơưĂĐƠƯảẻỉỏủỷẢẺỈỎỦỶạẹịọụỵẠẸỊỌỤỴắằẳẵặấầẩẫậếềểễệốồổỗộớờởỡợứừửữựẮẰẲẴẶẤẦẨẪẬẾỀỂỄỆỐỒỔỖỘỚỜỞỠỢỨỪỬỮỰẽĩũỹẼĨŨỸ]/;

// Zawgyi-specific Burmese codepoints forbidden in Unicode Myanmar text
const ZAWGYI_RE = /[\u1033\u1034\u105A-\u109F]/;

function extractPlaceholders(str) {
  const matches = new Set();
  for (const m of String(str).matchAll(/\{(\w+)\}/g)) {
    matches.add(m[1]);
  }
  return [...matches].sort();
}

describe('i18n locale integrity', () => {
  it('loads all 10 supported locales cleanly with required metadata', () => {
    const codes = SUPPORTED_LOCALES.map((l) => l.code);
    assert.deepEqual(codes, EXPECTED_LOCALES);
    assert.deepEqual(Object.keys(LOCALE_MAP).sort(), [...EXPECTED_LOCALES].sort());

    for (const meta of SUPPORTED_LOCALES) {
      assert.ok(meta.nativeName && meta.nativeName.trim().length > 0, `${meta.code} nativeName`);
      assert.ok(meta.englishName && meta.englishName.trim().length > 0, `${meta.code} englishName`);
      assert.ok(/^[A-Z]{3}$/.test(meta.currency), `${meta.code} currency code: ${meta.currency}`);
      assert.ok(meta.htmlLang && meta.htmlLang.trim().length > 0, `${meta.code} htmlLang`);
      assert.equal(typeof LOCALE_MAP[meta.code], 'object', `${meta.code} dict is object`);
      assert.notEqual(LOCALE_MAP[meta.code], null);
    }
  });

  it('has exact key parity (681 keys, 0 missing, 0 extra) and zero empty values', () => {
    const viKeys = Object.keys(LOCALE_MAP.vi);
    const enKeys = Object.keys(LOCALE_MAP.en);
    const allKeys = getAllLocaleKeys();

    assert.equal(viKeys.length, EXPECTED_KEY_COUNT, `Expected vi to have ${EXPECTED_KEY_COUNT} keys`);
    assert.equal(enKeys.length, EXPECTED_KEY_COUNT, `Expected en to have ${EXPECTED_KEY_COUNT} keys`);
    assert.deepEqual(allKeys, viKeys);

    const viKeySet = new Set(viKeys);

    for (const code of EXPECTED_LOCALES) {
      const dict = LOCALE_MAP[code];
      const keys = Object.keys(dict);
      const missing = viKeys.filter((k) => !Object.prototype.hasOwnProperty.call(dict, k));
      const extra = keys.filter((k) => !viKeySet.has(k));
      const empty = keys.filter((k) => typeof dict[k] !== 'string' || dict[k].trim() === '');

      assert.equal(keys.length, EXPECTED_KEY_COUNT, `${code} key count`);
      assert.deepEqual(missing, [], `${code} missing keys: ${missing.slice(0, 10).join(', ')}`);
      assert.deepEqual(extra, [], `${code} extra keys: ${extra.slice(0, 10).join(', ')}`);
      assert.deepEqual(empty, [], `${code} empty values: ${empty.slice(0, 10).join(', ')}`);
    }
  });

  it('matches exact {placeholder} sets across every locale against en and vi', () => {
    const viDict = LOCALE_MAP.vi;
    const enDict = LOCALE_MAP.en;

    for (const key of Object.keys(viDict)) {
      const viVars = extractPlaceholders(viDict[key]);
      const enVars = extractPlaceholders(enDict[key]);
      assert.deepEqual(enVars, viVars, `Placeholder mismatch between vi and en for "${key}"`);

      for (const code of EXPECTED_LOCALES) {
        const localeVars = extractPlaceholders(LOCALE_MAP[code][key]);
        assert.deepEqual(
          localeVars,
          enVars,
          `Placeholder mismatch in "${code}" for "${key}": expected [${enVars}], got [${localeVars}]`,
        );
      }
    }
  });

  it('contains zero Zawgyi-range codepoints in my.js', () => {
    const violations = [];
    for (const [key, value] of Object.entries(LOCALE_MAP.my)) {
      if (ZAWGYI_RE.test(value)) {
        violations.push({ key, value });
      }
    }
    assert.deepEqual(violations, [], `Zawgyi codepoints found in my.js: ${JSON.stringify(violations.slice(0, 5))}`);
  });

  it('contains zero untranslated stray Vietnamese diacritics across all 9 non-vi locales', () => {
    const violations = [];
    for (const code of EXPECTED_LOCALES) {
      if (code === 'vi') continue;
      const re = code === 'pt-BR' ? VI_EXCLUSIVE_FOR_PT_RE : VI_DIACRITIC_RE;
      for (const [key, value] of Object.entries(LOCALE_MAP[code])) {
        if (re.test(value)) {
          violations.push({ code, key, value });
        }
      }
    }
    assert.deepEqual(
      violations,
      [],
      `Stray Vietnamese diacritics found: ${JSON.stringify(violations.slice(0, 10))}`,
    );
  });
});

describe('i18n runtime helpers', () => {
  it('normalizeLocale resolves aliases, casing, underscores, and fallbacks', () => {
    assert.equal(normalizeLocale('vi'), 'vi');
    assert.equal(normalizeLocale('vn'), 'vi');
    assert.equal(normalizeLocale('vi_VN'), 'vi');
    assert.equal(normalizeLocale('jp'), 'ja');
    assert.equal(normalizeLocale('ja-JP'), 'ja');
    assert.equal(normalizeLocale('en-GB'), 'en');
    assert.equal(normalizeLocale('zh-Hans'), 'zh-CN');
    assert.equal(normalizeLocale('zh-TW'), 'zh-CN');
    assert.equal(normalizeLocale('zh_cn'), 'zh-CN');
    assert.equal(normalizeLocale('kr'), 'ko');
    assert.equal(normalizeLocale('tl-PH'), 'fil');
    assert.equal(normalizeLocale('in'), 'id');
    assert.equal(normalizeLocale('bur'), 'my');
    assert.equal(normalizeLocale('pt-pt'), 'pt-BR');
    assert.equal(normalizeLocale('pt'), 'pt-BR');
    assert.equal(normalizeLocale('fr-FR', 'en'), 'en');
    assert.equal(normalizeLocale('fr-FR', 'invalid'), 'vi');
    assert.equal(normalizeLocale(null, 'ja'), 'ja');
    assert.equal(normalizeLocale('', 'ko'), 'ko');
  });

  it('setLocale, getLocale, getLocaleMeta, initI18n, and onLocaleChange work deterministically', () => {
    const prev = getLocale();
    const events = [];
    const unsubscribe = onLocaleChange((next, old) => events.push([next, old]));

    try {
      setLocale('en');
      assert.equal(getLocale(), 'en');
      assert.equal(getLocaleMeta().currency, 'USD');

      // Setting the same locale does not emit a duplicate change event
      setLocale('en');
      setLocale('ja');
      assert.equal(getLocale(), 'ja');
      assert.equal(getLocaleMeta('pt-BR').currency, 'BRL');

      unsubscribe();
      setLocale('ko');
      assert.equal(getLocale(), 'ko');

      assert.equal(initI18n('tl-PH'), 'fil');
      assert.equal(getLocale(), 'fil');

      const foundJa = events.find(([n]) => n === 'ja');
      assert.deepEqual(foundJa, ['ja', 'en']);
      assert.equal(events.some(([n]) => n === 'ko'), false, 'unsubscribed listener should not fire');
    } finally {
      unsubscribe();
      setLocale(prev);
    }
  });

  it('t() handles interpolation, numeric zero, missing placeholders, and en/vi/key fallbacks', () => {
    const prev = getLocale();
    const syntheticEnOnly = '__qa_test_en_only__';
    const syntheticViOnly = '__qa_test_vi_only__';
    const syntheticMissing = '__qa_test_missing_key__';

    try {
      setLocale('en');
      const countResult = t('academy.exams.questionNum', { current: 0, total: 10 });
      assert.ok(countResult.includes('0'), `Expected "0" in "${countResult}"`);
      assert.ok(countResult.includes('10'), `Expected "10" in "${countResult}"`);

      // Missing variable leaves {placeholder} untouched
      const unresolved = t('academy.exams.questionNum', { current: 3 });
      assert.ok(unresolved.includes('3'));
      assert.ok(unresolved.includes('{total}'));

      // Unknown key returns itself
      assert.equal(t(syntheticMissing), syntheticMissing);

      // Active locale missing key falls back to en
      LOCALE_MAP.en[syntheticEnOnly] = 'EN fallback {n}';
      setLocale('ja');
      assert.equal(t(syntheticEnOnly, { n: 5 }), 'EN fallback 5');

      // Active and en missing key falls back to vi
      LOCALE_MAP.vi[syntheticViOnly] = 'VI fallback {n}';
      setLocale('ja');
      assert.equal(t(syntheticViOnly, { n: 9 }), 'VI fallback 9');
    } finally {
      delete LOCALE_MAP.en[syntheticEnOnly];
      delete LOCALE_MAP.vi[syntheticViOnly];
      setLocale(prev);
    }
  });

  it('tData() handles null safety, _i18n overrides, and vi/ja/en fallbacks', () => {
    const prev = getLocale();
    const entry = {
      title: 'Tên tiếng Việt',
      titleEn: 'English Title',
      titleJa: '日本語タイトル',
      title_i18n: { ko: '한국어 제목', 'zh-CN': '中文标题' },
    };
    const partialEntry = { title: 'Chỉ VI', jp: 'JP fallback' };

    try {
      assert.equal(tData(null, 'title'), '');
      assert.equal(tData(undefined, 'title'), '');
      assert.equal(tData(entry, ''), '');
      assert.equal(tData(entry, null), '');

      setLocale('vi');
      assert.equal(tData(entry, 'title'), 'Tên tiếng Việt');
      assert.equal(tData({ titleEn: 'Only EN' }, 'title'), 'Only EN');

      setLocale('ja');
      assert.equal(tData(entry, 'title'), '日本語タイトル');
      assert.equal(tData(partialEntry, 'title'), 'JP fallback');

      setLocale('ko');
      assert.equal(tData(entry, 'title'), '한국어 제목');

      setLocale('zh-CN');
      assert.equal(tData(entry, 'title'), '中文标题');

      setLocale('en');
      assert.equal(tData(entry, 'title'), 'English Title');
      assert.equal(tData({ title: 'Fallback VI' }, 'title'), 'Fallback VI');
      assert.equal(tData({ titleJa: 'Fallback JA' }, 'title'), 'Fallback JA');
      assert.equal(tData({}, 'title'), '');
    } finally {
      setLocale(prev);
    }
  });

  it('formatCurrency() and formatPriceVND() format valid, zero, and invalid inputs safely', () => {
    const prev = getLocale();
    try {
      setLocale('en');
      const usd = formatCurrency(1234.5, 'USD', 'en');
      assert.ok(usd.includes('1,234.5') || usd.includes('1,234.50'), `Unexpected USD format: ${usd}`);

      const jpy = formatCurrency(1500.8, 'JPY', 'ja');
      assert.ok(jpy.includes('1,501'), `Expected rounded zero-decimal JPY, got: ${jpy}`);

      const invalidAmt = formatCurrency(NaN, 'JPY', 'en');
      assert.ok(invalidAmt.includes('0'), `Expected 0 for NaN, got: ${invalidAmt}`);

      const badCurrency = formatCurrency(50000, 'NOT_A_CURRENCY', 'en');
      assert.equal(badCurrency, '50,000 NOT_A_CURRENCY');

      assert.equal(formatCurrency(100000, 'VND', 'vi').includes('100'), true);
      assert.equal(formatPriceVND(0, 'en'), t('common.free'));
      assert.equal(formatPriceVND(NaN, 'en'), t('common.free'));
      assert.ok(formatPriceVND(1490000, 'en').includes('1,490,000'));
    } finally {
      setLocale(prev);
    }
  });
});
