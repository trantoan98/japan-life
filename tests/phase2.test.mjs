import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { calcRetentionStats, parseAnkiCsv, exportAnkiCsv } from '../js/utils/srs.js';
import { evaluateExamSections, sanitizeVideoEmbedUrl, inferQuestionSection } from '../js/utils/academy.js';
import { getKanjiVgUrl } from '../js/services/studyLoader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

describe('Phase 2: Lazy-load N5-N1 JSON datasets', () => {
  it('provides valid non-empty JSON packs for all 5 levels (vocab & kanji)', () => {
    for (const lv of ['n5', 'n4', 'n3', 'n2', 'n1']) {
      for (const kind of ['vocab', 'kanji']) {
        const fp = path.join(ROOT, 'data', `${lv}-${kind}.json`);
        assert.ok(fs.existsSync(fp), `Missing dataset: ${fp}`);
        const rows = JSON.parse(fs.readFileSync(fp, 'utf8'));
        assert.ok(Array.isArray(rows) && rows.length >= 3, `Expected >=3 entries in ${lv}-${kind}.json`);
        if (kind === 'vocab') {
          assert.ok(rows.every((r) => r.word && r.reading && r.meaning && r.level));
        } else {
          assert.ok(rows.every((r) => r.char && r.hanviet && r.meaning && Number.isFinite(r.strokes)));
        }
      }
    }
  });

  it('builds valid 5-digit hex KanjiVG URLs', () => {
    assert.equal(getKanjiVgUrl('日'), 'https://cdn.jsdelivr.net/gh/KanjiVG/kanjivg@master/kanji/065e5.svg');
    assert.equal(getKanjiVgUrl('電'), 'https://cdn.jsdelivr.net/gh/KanjiVG/kanjivg@master/kanji/096fb.svg');
    assert.equal(getKanjiVgUrl(''), null);
  });
});

describe('Phase 2: Flashcard retention stats & Anki CSV', () => {
  it('computes accurate retention rate, mastered count, due count, and average ease', () => {
    const cards = [
      { front: 'a', reps: 3, intervalDays: 20, easeFactor: 2.6, box: 4, lastReview: '2026-12-01', nextReview: '2026-12-30' },
      { front: 'b', reps: 1, intervalDays: 3, easeFactor: 2.4, box: 2, lastReview: '2026-12-20', nextReview: '2026-12-23' },
      { front: 'c', reps: 0, intervalDays: 0, easeFactor: 2.2, box: 1, lastReview: '2026-12-20', nextReview: '2026-12-20' },
      { front: 'd', reps: 0, intervalDays: 0, easeFactor: 2.5, box: 1, lastReview: null, nextReview: '2026-12-25' },
    ];
    const st = calcRetentionStats(cards, '2026-12-25');
    assert.equal(st.total, 4);
    assert.equal(st.due, 3);
    assert.equal(st.reviewed, 3);
    assert.equal(st.mastered, 1);
    assert.equal(st.retentionPct, 67);
    assert.equal(st.avgEase, 2.42);
  });

  it('round-trips Anki CSV/TSV with quoted fields and strips HTML tags', () => {
    const csv = exportAnkiCsv([
      { front: '書類', reading: 'しょるい', meaning: 'Hồ sơ, giấy tờ', example: '書類を提出します。' },
      { front: '駅', reading: 'えき', meaning: 'Nhà ga', example: '' },
    ]);
    const parsed = parseAnkiCsv(csv);
    assert.equal(parsed.length, 2);
    assert.equal(parsed[0].front, '書類');
    assert.equal(parsed[0].meaning, 'Hồ sơ, giấy tờ');

    const ankiTsv = '# Anki export\n<b>電車</b>\tでんしゃ\tTàu điện\t毎日電車に乗ります。\n';
    const fromTsv = parseAnkiCsv(ankiTsv);
    assert.equal(fromTsv.length, 1);
    assert.equal(fromTsv[0].front, '電車');
    assert.equal(fromTsv[0].reading, 'でんしゃ');
  });
});

describe('Phase 2: JLPT/JFT-Basic 3-section grading (基準点) & video embeds', () => {
  it('fails overall JLPT if a single section falls below 33% 基準点 despite high total', () => {
    const qs = [
      { section: 'vocab', ans: 0 },
      { section: 'vocab', ans: 1 },
      { section: 'vocab', ans: 2 },
      { section: 'grammar_reading', ans: 0 },
      { section: 'grammar_reading', ans: 1 },
      { section: 'grammar_reading', ans: 2 },
      { section: 'listening', ans: 0 },
    ];
    // 6/7 = 86% overall, BUT listening = 0/1 = 0% (<33% 基準点) -> FAIL!
    const res = evaluateExamSections(qs, { 0: 0, 1: 1, 2: 2, 3: 0, 4: 1, 5: 2, 6: 3 }, 'JLPT');
    assert.equal(res.pct, 86);
    assert.equal(res.overallPassed, true);
    assert.equal(res.failedSection, true);
    assert.equal(res.passed, false);

    // Fix listening -> PASS!
    const passRes = evaluateExamSections(qs, { 0: 0, 1: 1, 2: 2, 3: 0, 4: 1, 5: 2, 6: 0 }, 'JLPT');
    assert.equal(passRes.passed, true);
    assert.equal(passRes.failedSection, false);
  });

  it('infers sections cleanly and sanitizes video embed URLs', () => {
    assert.equal(inferQuestionSection({ audioUrl: '/a.mp3' }, 0, 5), 'listening');
    assert.equal(inferQuestionSection({}, 0, 5), 'vocab');
    assert.equal(inferQuestionSection({}, 2, 5), 'grammar_reading');
    assert.equal(inferQuestionSection({}, 4, 5), 'listening');

    assert.equal(
      sanitizeVideoEmbedUrl('https://youtu.be/dQw4w9WgXcQ'),
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0',
    );
    assert.equal(
      sanitizeVideoEmbedUrl('https://www.youtube.com/watch?v=abcDEF12345'),
      'https://www.youtube-nocookie.com/embed/abcDEF12345?rel=0',
    );
    assert.equal(sanitizeVideoEmbedUrl('javascript:alert(1)'), null);
    assert.equal(sanitizeVideoEmbedUrl('https://evil.example.com/embed/1'), null);
  });
});
