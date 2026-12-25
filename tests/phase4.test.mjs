import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  extractYenAmounts,
  extractJpDates,
  analyzeJapaneseDocument,
  evaluateKeigo,
  explainWrongAnswer,
} from '../js/utils/ai.js';

describe('Phase 4: Japanese administrative document analyzer', () => {
  it('extracts JPY amounts and Western/Reiwa dates accurately', () => {
    assert.deepEqual(extractYenAmounts('金額：¥32,500 および 1,200円'), [32500, 1200]);
    assert.deepEqual(extractJpDates('納期限：2026年6月30日 / 令和8年7月31日'), ['2026-06-30', '2026-07-31']);
    assert.deepEqual(extractJpDates('令和元年5月1日'), ['2019-05-01']);
  });

  it('classifies Shiyakusho resident tax, immigration, and utility notices', () => {
    const tax = analyzeJapaneseDocument('納税通知書 住民税 32,500円 納期限 2026年6月30日');
    assert.equal(tax.ok, true);
    assert.equal(tax.id, 'resident_tax');
    assert.equal(tax.requiresPayment, true);
    assert.deepEqual(tax.amounts, [32500]);
    assert.deepEqual(tax.deadlines, ['2026-06-30']);

    const imm = analyzeJapaneseDocument('出入国在留管理局 在留期間更新 追加資料 提出期限 2027年1月15日');
    assert.equal(imm.id, 'immigration');
    assert.equal(imm.requiresPayment, false);
    assert.deepEqual(imm.deadlines, ['2027-01-15']);

    assert.equal(analyzeJapaneseDocument('').ok, false);
  });
});

describe('Phase 4: Keigo naturalness scorer & wrong-answer explainer', () => {
  it('rewards polite Keigo phrases and penalizes casual endings', () => {
    const high = evaluateKeigo('かしこまりました。確認いたしますので少々お待ちいただけますか。');
    const low = evaluateKeigo('わかった、あとで見るよ');
    assert.ok(high.score >= 80, `Expected high Keigo score, got ${high.score}`);
    assert.equal(high.level, 'excellent');
    assert.ok(low.score < high.score);
  });

  it('builds structured mistake analysis with particle and Kanji tips', () => {
    const res = explainWrongAnswer({
      question: '昨日、駅___友達に会いました。',
      userOption: 'に',
      correctOption: 'で',
      explanation: 'Hành động xảy ra tại địa điểm dùng で',
    });
    assert.ok(res.summary.includes('に') && res.summary.includes('で'));
    assert.ok(res.tips.length >= 2);
  });
});
