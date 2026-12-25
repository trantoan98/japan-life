// Views: Japanese Study Modules (8 sub-modules)
import {
  getState,
  updateState,
  escapeHtml,
  toast,
  speakJP,
  recordStudyActivity,
} from '../store.js';
import { t, tData, getLocale } from '../i18n/index.js';
import { getJSTTodayISO } from '../utils/date.js';
import {
  reviewCard,
  previewIntervals,
  getDueCards,
  calcRetentionStats,
  parseAnkiCsv,
  exportAnkiCsv,
} from '../utils/srs.js';
import { loadStudyDataset, fetchKanjiVgSvg } from '../services/studyLoader.js';
import { hapticImpact } from '../services/native.js';
import {
  KANA_ROWS,
  KANA_DAKUTEN,
  VOCAB_LIST,
  GRAMMAR_LIST,
  KANJI_LIST,
  LISTENING_EXERCISES,
  READING_PASSAGES,
  SPEAKING_SCENARIOS,
} from '../data/study.js';

function header(eyebrow, title, subtitle, actions = '') {
  return `
    <div class="page-header">
      <div>
        <div class="page-eyebrow">${escapeHtml(eyebrow)}</div>
        <h1 class="page-title">${escapeHtml(title)}</h1>
        <p class="page-subtitle">${escapeHtml(subtitle)}</p>
      </div>
      <div class="page-actions">${actions}</div>
    </div>
  `;
}

// Safely localize a field on entries that also carry a `.jp` body property
// so Japanese locale does not accidentally fall back to the full `.jp` passage.
function tField(entry, field, enField = `${field}En`, jaField = `${field}Ja`) {
  if (!entry) return '';
  return tData(
    {
      [field]: entry[field],
      [`${field}En`]: entry[enField],
      [`${field}Ja`]: entry[jaField],
      [`${field}_i18n`]: entry[`${field}_i18n`],
    },
    field
  );
}

function tArray(entry, field) {
  if (!entry) return [];
  const loc = getLocale();
  const i18nMap = entry[`${field}_i18n`];
  if (i18nMap && typeof i18nMap === 'object' && Array.isArray(i18nMap[loc])) {
    return i18nMap[loc];
  }
  if (loc === 'vi' && Array.isArray(entry[field])) return entry[field];
  if (loc === 'ja') {
    if (Array.isArray(entry[`${field}Ja`])) return entry[`${field}Ja`];
    if (Array.isArray(entry[`${field}En`])) return entry[`${field}En`];
    return Array.isArray(entry[field]) ? entry[field] : [];
  }
  if (Array.isArray(entry[`${field}En`])) return entry[`${field}En`];
  return Array.isArray(entry[field]) ? entry[field] : [];
}

function normalizeSpeech(str) {
  return String(str || '')
    .replace(/[\s。、！？「」『』・（）().,!?…ー~〜]/g, '')
    .toLowerCase();
}

function multisetOverlapPct(a, b) {
  const ca = Array.from(normalizeSpeech(a));
  const cb = Array.from(normalizeSpeech(b));
  if (!ca.length || !cb.length) return 0;
  const counts = new Map();
  for (const ch of cb) counts.set(ch, (counts.get(ch) || 0) + 1);
  let common = 0;
  for (const ch of ca) {
    const n = counts.get(ch) || 0;
    if (n > 0) {
      common += 1;
      counts.set(ch, n - 1);
    }
  }
  return Math.round(((2 * common) / (ca.length + cb.length)) * 100);
}

function bestLineOverlapPct(spoken, lines) {
  if (!Array.isArray(lines) || !lines.length) return 0;
  let best = 0;
  for (const line of lines) {
    const pct = multisetOverlapPct(spoken, line.jp);
    if (pct > best) best = pct;
  }
  return best;
}

// 1. Hiragana / Katakana + Quiz
export function renderKana(container) {
  let script = 'hira'; // hira | kata
  let mode = 'chart'; // chart | quiz
  let selected = KANA_ROWS[0];
  let quizScore = 0;
  let quizTotal = 0;
  let quizItem = null;
  let quizOpts = [];
  let quizFeedback = null; // { ok: boolean, char: string, romaji: string } | null

  function nextQuiz() {
    const valid = KANA_ROWS.filter((r) => r[0]);
    quizItem = valid[Math.floor(Math.random() * valid.length)];
    const pool = valid
      .filter((r) => r[2] !== quizItem[2])
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    quizOpts = [quizItem, ...pool].sort(() => Math.random() - 0.5);
    quizFeedback = null;
  }
  nextQuiz();

  function draw() {
    const idx = script === 'hira' ? 0 : 1;
    const scoreText = t('study.kana.score', { score: quizScore, total: quizTotal });

    container.innerHTML = `
      ${header(
        t('nav.study'),
        t('study.kana.title'),
        t('study.kana.subtitle'),
        `
          <button type="button" class="btn btn-sm ${script === 'hira' ? 'btn-indigo' : 'btn-secondary'}" id="k-hira">${escapeHtml(t('study.kana.hiraBtn'))} (あ)</button>
          <button type="button" class="btn btn-sm ${script === 'kata' ? 'btn-indigo' : 'btn-secondary'}" id="k-kata">${escapeHtml(t('study.kana.kataBtn'))} (ア)</button>
          <button type="button" class="btn btn-sm ${mode === 'quiz' ? 'btn-primary' : 'btn-secondary'}" id="k-mode">${escapeHtml(mode === 'quiz' ? `← ${t('study.kana.backToChart')}` : t('study.kana.quizBtn'))}</button>
        `
      )}
      ${mode === 'quiz' ? `
        <div class="card" style="max-width:520px;margin:0 auto;text-align:center">
          <div class="text-xs text-muted mb-2 mono">${escapeHtml(scoreText)}</div>
          <div class="jp-serif" style="font-size:88px;line-height:1.1;margin:16px 0">${escapeHtml(quizItem[idx])}</div>
          <button type="button" class="btn btn-xs btn-secondary mb-3" id="q-play" aria-label="${escapeHtml(t('study.kana.playAudio'))}">🔊 ${escapeHtml(t('study.kana.playAudio'))}</button>
          <div class="grid-2">
            ${quizOpts.map((opt) => `
              <button type="button" class="btn btn-secondary btn-lg mono" data-ans="${escapeHtml(opt[2])}" ${quizFeedback ? 'disabled' : ''}>${escapeHtml(opt[2])}</button>
            `).join('')}
          </div>
          ${quizFeedback ? `
            <div class="mt-3 fw-700" style="color:${quizFeedback.ok ? 'var(--matcha)' : 'var(--danger)'}">
              ${escapeHtml(t(quizFeedback.ok ? 'study.kana.correctMsg' : 'study.kana.wrongMsg'))}
              <span class="jp">(${escapeHtml(quizFeedback.char)} = <span class="mono">${escapeHtml(quizFeedback.romaji)}</span>)</span>
            </div>
            <button type="button" class="btn btn-primary btn-sm mt-2" id="q-next">${escapeHtml(t('study.kana.nextQ'))} →</button>
          ` : ''}
        </div>
      ` : `
        <div class="grid-sidebar-right">
          <div class="stack">
            <div class="card">
              <div class="text-xs fw-700 text-muted mb-2">${escapeHtml(t('study.kana.basicTitle'))}</div>
              <div class="kana-grid">
                ${KANA_ROWS.map((r, i) => !r[0] ? '<div class="kana-cell empty"></div>' : `
                  <button type="button" class="kana-cell ${selected[2] === r[2] ? 'active' : ''}" data-ki="${i}" aria-label="${escapeHtml(`${r[idx]} ${r[2]}`)}">
                    <span class="kana-glyph">${escapeHtml(r[idx])}</span>
                    <span class="kana-romaji">${escapeHtml(r[2])}</span>
                  </button>
                `).join('')}
              </div>
            </div>
            <div class="card">
              <div class="text-xs fw-700 text-muted mb-2">${escapeHtml(t('study.kana.dakutenTitle'))}</div>
              <div class="kana-grid">
                ${KANA_DAKUTEN.map((r) => `
                  <button type="button" class="kana-cell" data-daku="${escapeHtml(r[idx])}" aria-label="${escapeHtml(`${r[idx]} ${r[2]}`)}">
                    <span class="kana-glyph" style="font-size:22px">${escapeHtml(r[idx])}</span>
                    <span class="kana-romaji">${escapeHtml(r[2])}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
          <aside class="card stack" style="position:sticky;top:76px;text-align:center">
            <div class="jp-serif" style="font-size:84px;line-height:1.1;color:var(--torii)">${escapeHtml(selected[idx])}</div>
            <div class="mono fw-700" style="font-size:20px">${escapeHtml(selected[2])}</div>
            <button type="button" class="btn btn-primary btn-sm" id="k-play">🔊 ${escapeHtml(t('study.kana.playAudio'))} (${escapeHtml(selected[idx])})</button>
            <hr class="divider" style="margin:6px 0"/>
            <div style="text-align:left;font-size:13px" class="stack">
              <div><span class="text-muted">${escapeHtml(t('study.kana.strokes'))}:</span> <strong class="mono">${escapeHtml(selected[4])}</strong></div>
              <div><span class="text-muted">${escapeHtml(t('study.kana.mnemonic'))}:</span> ${escapeHtml(selected[3])}</div>
              <div><span class="text-muted">${escapeHtml(t('study.kana.example'))}:</span> <strong class="jp">${escapeHtml(selected[5])}</strong></div>
            </div>
          </aside>
        </div>
      `}
    `;

    container.querySelector('#k-hira')?.addEventListener('click', () => { script = 'hira'; draw(); });
    container.querySelector('#k-kata')?.addEventListener('click', () => { script = 'kata'; draw(); });
    container.querySelector('#k-mode')?.addEventListener('click', () => {
      mode = mode === 'quiz' ? 'chart' : 'quiz';
      draw();
    });
    container.querySelector('#k-play')?.addEventListener('click', () => speakJP(selected[idx], 0.85));
    container.querySelectorAll('[data-ki]').forEach((b) => {
      b.addEventListener('click', () => {
        selected = KANA_ROWS[Number(b.dataset.ki)];
        hapticImpact('light');
        speakJP(selected[idx], 0.85);
        draw();
      });
    });
    container.querySelectorAll('[data-daku]').forEach((b) => {
      b.addEventListener('click', () => {
        hapticImpact('light');
        speakJP(b.dataset.daku, 0.85);
      });
    });
    container.querySelector('#q-play')?.addEventListener('click', () => speakJP(quizItem[idx], 0.85));
    container.querySelectorAll('[data-ans]').forEach((b) => {
      b.addEventListener('click', () => {
        if (quizFeedback) return;
        quizTotal += 1;
        const ok = b.dataset.ans === quizItem[2];
        if (ok) {
          quizScore += 1;
          if (quizScore === 1 || quizScore % 5 === 0) {
            updateState(() => {
              recordStudyActivity(
                t('nav.kana'),
                t('study.kana.score', { score: quizScore, total: quizTotal })
              );
            });
          }
        }
        hapticImpact('light');
        quizFeedback = { ok, char: quizItem[idx], romaji: quizItem[2] };
        draw();
      });
    });
    container.querySelector('#q-next')?.addEventListener('click', () => {
      nextQuiz();
      draw();
    });
  }

  draw();
}

// 2. Vocabulary N5 -> N1 (partial DOM updates preserve search input focus)
export function renderVocab(container) {
  let level = 'ALL';
  let q = '';
  let extraVocab = [];
  const loadedLevels = new Set();
  const levels = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'];

  function getAllVocab() {
    const seen = new Set(VOCAB_LIST.map((v) => `${v.word}_${v.level}`));
    const merged = [...VOCAB_LIST];
    for (const v of extraVocab) {
      const k = `${v.word}_${v.level}`;
      if (!seen.has(k)) {
        seen.add(k);
        merged.push(v);
      }
    }
    return merged;
  }

  async function ensureLevelLoaded(lv) {
    const target = lv === 'ALL' ? ['n5', 'n4', 'n3', 'n2', 'n1'] : [String(lv).toLowerCase()];
    let added = 0;
    for (const l of target) {
      if (loadedLevels.has(l)) continue;
      loadedLevels.add(l);
      const rows = await loadStudyDataset(l, 'vocab');
      if (rows.length > 0) {
        extraVocab = extraVocab.concat(rows);
        added += rows.length;
      }
    }
    if (added > 0) renderRows();
  }

  container.innerHTML = `
    ${header(
      t('nav.study'),
      t('study.vocab.title'),
      t('study.vocab.subtitle'),
      `<button type="button" class="btn btn-secondary btn-sm" id="v-load-all">📦 ${getLocale() !== 'vi' ? 'Load N5–N1 JSON' : 'Tải kho N5–N1 (JSON)'}</button>`
    )}
    <div class="toolbar">
      <div class="search-box">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input id="v-search" type="search" placeholder="${escapeHtml(t('study.vocab.searchPlaceholder'))}" aria-label="${escapeHtml(t('study.vocab.searchPlaceholder'))}" value="${escapeHtml(q)}" />
      </div>
    </div>
    <div class="chip-bar" id="v-chips">
      ${levels.map((lv) => `
        <button type="button" class="chip ${lv === level ? 'active' : ''}" data-lv="${escapeHtml(lv)}">${escapeHtml(lv === 'ALL' ? t('common.all') : lv)}</button>
      `).join('')}
    </div>
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>${escapeHtml(t('study.vocab.colWord'))}</th>
            <th>${escapeHtml(t('study.vocab.colLevel'))}</th>
            <th>${escapeHtml(t('study.vocab.colMeaning'))}</th>
            <th>${escapeHtml(t('study.vocab.colExample'))}</th>
            <th>${escapeHtml(t('study.vocab.colActions'))}</th>
          </tr>
        </thead>
        <tbody id="v-tbody"></tbody>
      </table>
    </div>
  `;

  container.querySelector('#v-load-all')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    await ensureLevelLoaded('ALL');
    btn.textContent = `✓ ${getAllVocab().length} ${getLocale() !== 'vi' ? 'words' : 'từ'}`;
    toast(getLocale() !== 'vi' ? 'Loaded N5–N1 JSON packs!' : 'Đã tải kho từ vựng N5–N1 (JSON)!', 'success');
  });

  const searchInput = container.querySelector('#v-search');
  const tbody = container.querySelector('#v-tbody');
  const subEl = container.querySelector('.page-subtitle');
  const learnedSub = document.createElement('span');
  learnedSub.id = 'v-learned-sub';
  if (subEl) {
    subEl.prepend(learnedSub, document.createTextNode(' '));
  }
  const chipBar = container.querySelector('#v-chips');

  function renderRows() {
    const s = getState();
    const allVocab = getAllVocab();
    const learnedCount = `${s.learnedVocab.length}/${allVocab.length}`;
    if (learnedSub) {
      learnedSub.textContent = `${t('study.vocab.learnedCount', { count: learnedCount })} ·`;
    }

    const query = q.trim().toLowerCase();
    const list = allVocab.filter((v) => {
      if (level !== 'ALL' && v.level !== level) return false;
      if (query) {
        const hay = [
          v.word,
          v.kana,
          v.romaji,
          v.meaning,
          v.meaningEn,
          tData(v, 'meaning'),
          v.topic,
          v.topicEn,
          tData(v, 'topic'),
        ].join(' ').toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (!tbody) return;
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state">${escapeHtml(t('common.empty'))}</div></td></tr>`;
      return;
    }

    tbody.innerHTML = list.map((v) => {
      const learned = s.learnedVocab.includes(v.id);
      const meaning = tData(v, 'meaning');
      const topic = tData(v, 'topic');
      const exTrans = tField(v, 'exVi', 'exEn');
      return `
        <tr>
          <td>
            <div class="jp fw-700" style="font-size:16px">${escapeHtml(v.word)}</div>
            <div class="text-xs text-muted jp">${escapeHtml(v.kana)} · <span class="mono">${escapeHtml(v.romaji)}</span></div>
          </td>
          <td><span class="tag tag-indigo">${escapeHtml(v.level)}</span> <span class="tag">${escapeHtml(topic)}</span></td>
          <td><strong>${escapeHtml(meaning)}</strong></td>
          <td class="text-xs">
            <div class="jp">${escapeHtml(v.ex)}</div>
            <div class="text-muted">${escapeHtml(exTrans)}</div>
          </td>
          <td>
            <div class="row-wrap" style="gap:5px">
              <button type="button" class="btn btn-xs btn-secondary" data-spk="${escapeHtml(v.word)}" title="${escapeHtml(t('common.listen'))}" aria-label="${escapeHtml(t('common.listen'))}">🔊</button>
              <button type="button" class="btn btn-xs btn-secondary" data-addfc="${escapeHtml(v.id)}" title="${escapeHtml(t('study.vocab.addCard'))}">+ ${escapeHtml(t('study.vocab.addCard'))}</button>
              <button type="button" class="btn btn-xs ${learned ? 'btn-matcha' : 'btn-ghost'}" data-done="${escapeHtml(v.id)}">${escapeHtml(learned ? `✓ ${t('study.vocab.markedDone')}` : t('study.vocab.markDone'))}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  searchInput?.addEventListener('input', (e) => {
    q = e.target.value;
    renderRows();
  });

  chipBar?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lv]');
    if (!btn) return;
    level = btn.dataset.lv;
    chipBar.querySelectorAll('[data-lv]').forEach((c) => {
      c.classList.toggle('active', c.dataset.lv === level);
    });
    renderRows();
  });

  tbody?.addEventListener('click', (e) => {
    const spkBtn = e.target.closest('[data-spk]');
    if (spkBtn) {
      speakJP(spkBtn.dataset.spk, 0.9);
      return;
    }

    const doneBtn = e.target.closest('[data-done]');
    if (doneBtn) {
      const id = doneBtn.dataset.done;
      const v = VOCAB_LIST.find((x) => x.id === id);
      updateState((st) => {
        if (st.learnedVocab.includes(id)) {
          st.learnedVocab = st.learnedVocab.filter((x) => x !== id);
        } else {
          st.learnedVocab.push(id);
          recordStudyActivity(t('nav.vocab'), v ? `${v.word} — ${tData(v, 'meaning')}` : id);
        }
      });
      hapticImpact('light');
      renderRows();
      return;
    }

    const addBtn = e.target.closest('[data-addfc]');
    if (addBtn) {
      const v = VOCAB_LIST.find((x) => x.id === addBtn.dataset.addfc);
      if (!v) return;
      const todayISO = getJSTTodayISO();
      let added = false;
      updateState((st) => {
        if (!st.flashcards.some((f) => f.front === v.word)) {
          const targetDeck = st.flashcardDecks.some((d) => d.id === 'deck-custom')
            ? 'deck-custom'
            : (st.flashcardDecks[0]?.id || 'deck-custom');
          st.flashcards.push({
            id: `fc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            deckId: targetDeck,
            front: v.word,
            reading: `${v.kana} (${v.romaji})`,
            meaning: v.meaning,
            meaningEn: v.meaningEn,
            example: v.ex,
            box: 1,
            reps: 0,
            intervalDays: 0,
            easeFactor: 2.5,
            lastReview: null,
            nextReview: todayISO,
          });
          added = true;
        }
      });
      hapticImpact('light');
      toast(
        added ? `${t('study.vocab.cardAdded')}: ${v.word}` : `${v.word} — ${t('study.vocab.cardAdded')}`,
        'success'
      );
    }
  });

  renderRows();
}

// 3. Grammar N5 -> N1
export function renderGrammar(container) {
  let level = 'ALL';
  const quizResults = {};
  const levels = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'];

  function draw() {
    const s = getState();
    const list = GRAMMAR_LIST.filter((g) => level === 'ALL' || g.level === level);
    container.innerHTML = `
      ${header(t('nav.study'), t('study.grammar.title'), t('study.grammar.subtitle'))}
      <div class="chip-bar">
        ${levels.map((lv) => `
          <button type="button" class="chip ${lv === level ? 'active' : ''}" data-lv="${escapeHtml(lv)}">${escapeHtml(lv === 'ALL' ? t('common.all') : lv)}</button>
        `).join('')}
      </div>
      <div class="grid-2">
        ${list.map((g) => {
          const learned = s.learnedGrammar.includes(g.id);
          const picked = quizResults[g.id];
          const opts = tArray(g, 'options');
          return `
            <article class="card stack" style="gap:10px">
              <div class="row-between">
                <span class="tag tag-indigo">${escapeHtml(g.level)}</span>
                <button type="button" class="btn btn-xs ${learned ? 'btn-matcha' : 'btn-secondary'}" data-gd="${escapeHtml(g.id)}">${escapeHtml(learned ? `✓ ${t('study.grammar.learned')}` : t('study.grammar.markLearned'))}</button>
              </div>
              <div class="jp-serif fw-700" style="font-size:21px;color:var(--torii)">${escapeHtml(g.pattern)}</div>
              <div class="fw-600">${escapeHtml(tData(g, 'meaning'))}</div>
              <div class="text-xs mono" style="padding:7px 10px;background:var(--bg);border-radius:6px">${escapeHtml(g.structure)}</div>
              <div style="padding:10px 12px;border-left:3px solid var(--indigo);background:var(--indigo-soft);border-radius:0 8px 8px 0">
                <div class="row-between">
                  <span class="jp fw-600">${escapeHtml(g.ex)}</span>
                  <button type="button" class="btn btn-xs btn-ghost" data-spk="${escapeHtml(g.ex)}" aria-label="${escapeHtml(t('common.listen'))}">🔊</button>
                </div>
                <div class="text-xs text-muted mt-1">${escapeHtml(tField(g, 'exVi', 'exEn'))}</div>
              </div>
              <div class="text-xs text-muted">${escapeHtml(t('study.grammar.note'))}: ${escapeHtml(tData(g, 'note'))}</div>
              <div style="padding-top:8px;border-top:1px solid var(--border)">
                <div class="text-xs fw-700 mb-1">${escapeHtml(t('study.grammar.quickQuiz'))}: ${escapeHtml(tData(g, 'quizQ'))}</div>
                <div class="row-wrap" style="gap:6px">
                  ${opts.map((o, i) => {
                    let cls = 'btn-secondary';
                    if (picked !== undefined) {
                      if (i === g.ans) cls = 'btn-matcha';
                      else if (i === picked) cls = 'btn-danger';
                    }
                    return `<button type="button" class="btn btn-xs ${cls}" data-gq="${escapeHtml(g.id)}" data-oi="${i}">${escapeHtml(o)}</button>`;
                  }).join('')}
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    container.querySelectorAll('[data-lv]').forEach((b) => b.addEventListener('click', () => {
      level = b.dataset.lv;
      draw();
    }));
    container.querySelectorAll('[data-spk]').forEach((b) => b.addEventListener('click', () => speakJP(b.dataset.spk, 0.9)));
    container.querySelectorAll('[data-gd]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.gd;
      const g = GRAMMAR_LIST.find((x) => x.id === id);
      updateState((st) => {
        if (st.learnedGrammar.includes(id)) {
          st.learnedGrammar = st.learnedGrammar.filter((x) => x !== id);
        } else {
          st.learnedGrammar.push(id);
          recordStudyActivity(t('nav.grammar'), g ? g.pattern : id);
        }
      });
      hapticImpact('light');
      draw();
    }));
    container.querySelectorAll('[data-gq]').forEach((b) => b.addEventListener('click', () => {
      quizResults[b.dataset.gq] = Number(b.dataset.oi);
      hapticImpact('light');
      draw();
    }));
  }

  draw();
}

// 4. Kanji + Pointer-Event Writing Canvas (zero window listeners)
export function renderKanji(container) {
  let level = 'ALL';
  let sel = KANJI_LIST[0];
  let showGhost = true;
  let detachPad = null;
  let disposed = false;
  const levels = ['ALL', 'N5', 'N4', 'N3', 'N2', 'N1'];

  function cleanupPad() {
    if (detachPad) {
      detachPad();
      detachPad = null;
    }
  }

  function bindCanvasPad() {
    cleanupPad();
    const canvas = container.querySelector('#kanji-pad');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const logicalSize = 240;
    const dpr = Math.min(typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1, 2);
    canvas.width = Math.round(logicalSize * dpr);
    canvas.height = Math.round(logicalSize * dpr);
    ctx.scale(dpr, dpr);
    ctx.strokeStyle = '#1C1A17';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    let activePointerId = null;

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const sx = rect.width ? logicalSize / rect.width : 1;
      const sy = rect.height ? logicalSize / rect.height : 1;
      return {
        x: (e.clientX - rect.left) * sx,
        y: (e.clientY - rect.top) * sy,
      };
    };

    const onPointerDown = (e) => {
      if (disposed || activePointerId !== null) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      activePointerId = e.pointerId;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // ignore if unsupported
      }
      const p = getPos(e);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + 0.1, p.y);
      ctx.stroke();
      e.preventDefault();
    };

    const onPointerMove = (e) => {
      if (disposed || activePointerId !== e.pointerId) return;
      const p = getPos(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      e.preventDefault();
    };

    const endStroke = (e) => {
      if (activePointerId !== e.pointerId) return;
      try {
        if (canvas.hasPointerCapture?.(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
      activePointerId = null;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', endStroke);
    canvas.addEventListener('pointercancel', endStroke);

    const clearBtn = container.querySelector('#kj-clear');
    const onClear = () => ctx.clearRect(0, 0, logicalSize, logicalSize);
    clearBtn?.addEventListener('click', onClear);

    detachPad = () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', endStroke);
      canvas.removeEventListener('pointercancel', endStroke);
      clearBtn?.removeEventListener('click', onClear);
      activePointerId = null;
    };
  }

  function draw() {
    cleanupPad();
    const list = KANJI_LIST.filter((k) => level === 'ALL' || k.level === level);
    const meaning = tData(sel, 'meaning');

    container.innerHTML = `
      ${header(t('nav.study'), t('study.kanji.title'), t('study.kanji.subtitle'))}
      <div class="chip-bar">
        ${levels.map((lv) => `
          <button type="button" class="chip ${lv === level ? 'active' : ''}" data-lv="${escapeHtml(lv)}">${escapeHtml(lv === 'ALL' ? t('common.all') : lv)}</button>
        `).join('')}
      </div>
      <div class="grid-sidebar-right">
        <div class="grid-4" style="grid-template-columns:repeat(auto-fill,minmax(108px,1fr))">
          ${list.map((k) => `
            <button type="button" class="kanji-glyph-card ${sel.char === k.char ? 'selected' : ''}" data-kc="${escapeHtml(k.char)}" aria-label="${escapeHtml(`${k.char} ${tData(k, 'meaning')}`)}">
              <span class="kanji-char">${escapeHtml(k.char)}</span>
              <span class="kanji-hanviet">${escapeHtml(k.hanviet)}</span>
              <span class="kanji-short">${escapeHtml(k.level)} · ${escapeHtml(k.strokes)}</span>
            </button>
          `).join('')}
        </div>
        <aside class="card stack">
          <div class="row-between">
            <div>
              <span class="tag tag-torii">${escapeHtml(sel.level)} · ${escapeHtml(sel.hanviet)}</span>
              <div class="fw-700 mt-1" style="font-size:16px">${escapeHtml(meaning)}</div>
            </div>
            <button type="button" class="btn btn-xs btn-secondary" id="kj-speak" aria-label="${escapeHtml(t('common.listen'))}">🔊 ${escapeHtml(t('common.listen'))}</button>
          </div>
          <div style="font-size:12.5px">
            <div><span class="text-muted">${escapeHtml(t('study.kanji.onyomi'))}:</span> <strong class="jp">${escapeHtml(sel.on)}</strong></div>
            <div><span class="text-muted">${escapeHtml(t('study.kanji.kunyomi'))}:</span> <strong class="jp">${escapeHtml(sel.kun)}</strong></div>
            <div><span class="text-muted">${escapeHtml(t('study.kanji.strokes'))}:</span> <strong class="mono">${escapeHtml(sel.strokes)}</strong></div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 0">
            <div class="kanji-canvas-wrap" style="background:#F4EFE7;border-color:var(--border-strong)">
              <svg class="kanji-guide-grid" viewBox="0 0 240 240" aria-hidden="true">
                <line x1="120" y1="0" x2="120" y2="240" stroke="#C6BEB0" stroke-dasharray="6 5"/>
                <line x1="0" y1="120" x2="240" y2="120" stroke="#C6BEB0" stroke-dasharray="6 5"/>
                <text id="kj-ghost-text" x="120" y="182" text-anchor="middle" font-family="Noto Serif JP, serif" font-size="172" fill="rgba(28,26,23,0.11)" style="${showGhost ? '' : 'display:none'}">${escapeHtml(sel.char)}</text>
              </svg>
              <canvas id="kanji-pad" width="240" height="240" style="touch-action:none" aria-label="${escapeHtml(`${t('study.kanji.title')}: ${sel.char}`)}"></canvas>
            </div>
            <div class="row" style="flex-wrap:wrap;justify-content:center;gap:6px">
              <button type="button" class="btn btn-xs btn-primary" id="kj-animate">▶ ${getLocale() !== 'vi' ? 'Stroke Order' : 'Thứ tự nét'}</button>
              <button type="button" class="btn btn-xs btn-secondary" id="kj-ghost">${escapeHtml(showGhost ? t('study.kanji.hideGhost') : t('study.kanji.showGhost'))}</button>
              <button type="button" class="btn btn-xs btn-secondary" id="kj-clear">${escapeHtml(t('study.kanji.clearPad'))}</button>
            </div>
            <div id="kj-svg-host" class="hidden" style="width:240px;height:240px;background:#fff;border:1px solid var(--border);border-radius:10px;padding:12px;display:grid;place-items:center"></div>
            <div id="kj-svg-status" class="text-xs text-muted"></div>
          </div>
          <div>
            <div class="text-xs fw-700 text-muted mb-1">${escapeHtml(t('study.kanji.compounds'))}</div>
            <ul style="margin:0;padding-left:18px;font-size:13px" class="jp">
              ${(Array.isArray(sel.words) ? sel.words : []).map((w) => `<li style="margin-bottom:4px">${escapeHtml(w)}</li>`).join('')}
            </ul>
          </div>
        </aside>
      </div>
    `;

    container.querySelectorAll('[data-lv]').forEach((b) => b.addEventListener('click', () => {
      level = b.dataset.lv;
      draw();
    }));
    container.querySelectorAll('[data-kc]').forEach((b) => b.addEventListener('click', () => {
      sel = KANJI_LIST.find((k) => k.char === b.dataset.kc) || sel;
      draw();
    }));
    container.querySelector('#kj-speak')?.addEventListener('click', () => {
      const sample = (sel.words?.[0] || sel.char).split(' ')[0];
      speakJP(sample, 0.85);
    });
    container.querySelector('#kj-ghost')?.addEventListener('click', (e) => {
      showGhost = !showGhost;
      const ghostEl = container.querySelector('#kj-ghost-text');
      if (ghostEl) ghostEl.style.display = showGhost ? '' : 'none';
      e.currentTarget.textContent = showGhost ? t('study.kanji.hideGhost') : t('study.kanji.showGhost');
    });
    container.querySelector('#kj-animate')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const host = container.querySelector('#kj-svg-host');
      const status = container.querySelector('#kj-svg-status');
      if (!host) return;
      const isEn = getLocale() !== 'vi';
      btn.disabled = true;
      if (status) status.textContent = isEn ? 'Loading KanjiVG stroke order…' : 'Đang tải thứ tự nét KanjiVG…';
      const svgText = await fetchKanjiVgSvg(sel.char);
      btn.disabled = false;
      if (!svgText) {
        host.classList.add('hidden');
        if (status) status.textContent = isEn ? 'Offline — stroke order SVG unavailable' : 'Không tải được KanjiVG (cần kết nối mạng)';
        return;
      }
      const parser = typeof DOMParser !== 'undefined' ? new DOMParser() : null;
      const doc = parser ? parser.parseFromString(svgText, 'image/svg+xml') : null;
      const svgEl = doc?.querySelector('svg');
      if (!svgEl) return;
      svgEl.setAttribute('width', '210');
      svgEl.setAttribute('height', '210');
      host.innerHTML = '';
      host.appendChild(svgEl);
      host.classList.remove('hidden');

      const paths = [...svgEl.querySelectorAll('path[d]')];
      paths.forEach((p) => {
        p.style.fill = 'none';
        p.style.stroke = '#C43A2B';
        p.style.strokeWidth = '3.5';
        p.style.strokeLinecap = 'round';
        const len = typeof p.getTotalLength === 'function' ? p.getTotalLength() : 120;
        p.style.strokeDasharray = String(len);
        p.style.strokeDashoffset = String(len);
        p.style.transition = 'none';
      });
      if (status) status.textContent = `${isEn ? 'Strokes' : 'Số nét'}: ${paths.length} (KanjiVG)`;
      paths.forEach((p, idx) => {
        setTimeout(() => {
          if (disposed) return;
          p.style.transition = 'stroke-dashoffset 0.42s ease-out';
          p.style.strokeDashoffset = '0';
        }, idx * 450 + 60);
      });
    });

    bindCanvasPad();
  }

  draw();

  return () => {
    disposed = true;
    cleanupPad();
  };
}

// 5. Listening (Choukai)
export function renderListening(container) {
  let activeIdx = 0;
  let speed = 0.9;
  let showScript = false;
  let picked = null;
  const completedIds = new Set();

  function draw() {
    const ex = LISTENING_EXERCISES[activeIdx];
    const exTitle = tData(ex, 'title');
    const exTrans = tField(ex, 'vi', 'en');
    const exQuestion = tData(ex, 'question');
    const exOpts = tArray(ex, 'options');

    container.innerHTML = `
      ${header(t('nav.study'), t('study.listening.title'), t('study.listening.subtitle'))}
      <div class="grid-sidebar-left">
        <div class="card card-compact stack" style="gap:6px">
          ${LISTENING_EXERCISES.map((item, i) => `
            <button type="button" class="btn btn-ghost" style="justify-content:space-between;text-align:left;white-space:normal;padding:10px;background:${i === activeIdx ? 'var(--indigo-soft)' : 'transparent'}" data-li="${i}">
              <span class="fw-600 text-sm">${escapeHtml(tData(item, 'title'))}</span>
              <span class="tag">${escapeHtml(item.level)}</span>
            </button>
          `).join('')}
        </div>
        <section class="card stack">
          <div class="row-between" style="flex-wrap:wrap;gap:8px">
            <span class="tag tag-indigo">${escapeHtml(ex.level)} · ${escapeHtml(ex.duration)}</span>
            <select id="ls-speed" class="select" style="width:auto;padding:5px 10px" aria-label="${escapeHtml(t('study.listening.playBtn'))}">
              <option value="0.7" ${speed === 0.7 ? 'selected' : ''}>${escapeHtml(t('study.listening.speedSlow'))}</option>
              <option value="0.9" ${speed === 0.9 ? 'selected' : ''}>${escapeHtml(t('study.listening.speedNormal'))}</option>
              <option value="1.15" ${speed === 1.15 ? 'selected' : ''}>${escapeHtml(t('study.listening.speedFast'))}</option>
            </select>
          </div>
          <h2 style="margin:0;font-size:20px">${escapeHtml(exTitle)}</h2>
          <div class="row-wrap" style="padding:16px;border-radius:10px;background:var(--surface-warm);border:1px solid var(--border);align-items:center;gap:10px">
            ${ex.audioUrl ? `
              <audio id="ls-audio" controls preload="metadata" src="${escapeHtml(ex.audioUrl)}" style="max-width:100%;height:38px"></audio>
              <span class="tag tag-matcha">🎙️ VOICEVOX Audio</span>
            ` : `
              <button type="button" class="btn btn-primary" id="ls-play">▶ ${escapeHtml(t('study.listening.playBtn'))}</button>
              <span class="tag">🔊 Web Speech TTS</span>
            `}
            <button type="button" class="btn btn-secondary" id="ls-toggle">${escapeHtml(showScript ? t('study.listening.hideScript') : t('study.listening.showScript'))}</button>
          </div>
          ${showScript ? `
            <div style="padding:12px 14px;border-radius:8px;background:var(--bg)">
              <div class="jp fw-600">${escapeHtml(ex.script)}</div>
              <div class="text-sm text-muted mt-1">${escapeHtml(exTrans)}</div>
            </div>
          ` : ''}
          <div>
            <h3 style="margin:0 0 10px;font-size:15px">${escapeHtml(exQuestion)}</h3>
            <div class="stack" style="gap:8px">
              ${exOpts.map((o, i) => {
                let cls = 'option-item';
                if (picked !== null) {
                  if (i === ex.ans) cls += ' correct';
                  else if (i === picked) cls += ' wrong';
                }
                return `<button type="button" class="${cls}" data-lo="${i}"><span class="option-key">${String.fromCharCode(65 + i)}</span><span>${escapeHtml(o)}</span></button>`;
              }).join('')}
            </div>
            ${picked !== null ? `
              <div class="mt-2 fw-600" style="color:${picked === ex.ans ? 'var(--matcha)' : 'var(--danger)'}">
                ${escapeHtml(picked === ex.ans
                  ? t('study.listening.correctMsg')
                  : `${t('study.listening.wrongMsg')} (${String.fromCharCode(65 + ex.ans)})`)}
              </div>
            ` : ''}
          </div>
        </section>
      </div>
    `;

    container.querySelectorAll('[data-li]').forEach((b) => b.addEventListener('click', () => {
      activeIdx = Number(b.dataset.li);
      picked = null;
      showScript = false;
      draw();
    }));
    container.querySelector('#ls-speed')?.addEventListener('change', (e) => {
      speed = Number(e.target.value);
      const audioEl = container.querySelector('#ls-audio');
      if (audioEl) audioEl.playbackRate = speed;
    });
    const audioElInit = container.querySelector('#ls-audio');
    if (audioElInit) audioElInit.playbackRate = speed;
    container.querySelector('#ls-play')?.addEventListener('click', () => speakJP(ex.script, speed));
    container.querySelector('#ls-toggle')?.addEventListener('click', () => {
      showScript = !showScript;
      draw();
    });
    container.querySelectorAll('[data-lo]').forEach((b) => b.addEventListener('click', () => {
      picked = Number(b.dataset.lo);
      hapticImpact('light');
      if (picked === ex.ans && !completedIds.has(ex.id)) {
        completedIds.add(ex.id);
        updateState(() => recordStudyActivity(t('nav.listening'), exTitle));
      }
      draw();
    }));
  }

  draw();
}

// 6. Reading (Dokkai)
export function renderReading(container) {
  let idx = 0;
  let showFuri = false;
  let showVi = false;
  let picked = null;
  const completedIds = new Set();

  function draw() {
    const r = READING_PASSAGES[idx];
    const rTitle = tField(r, 'title');
    const rTrans = tField(r, 'vi', 'en');
    const rQuestion = tField(r, 'question');
    const rOpts = tArray(r, 'options');
    const rGlossary = tArray(r, 'glossary');
    const isEnRd = getLocale() !== 'vi';

    function renderInteractivePassage(text) {
      let safe = escapeHtml(text);
      const terms = [...rGlossary]
        .filter(([jp]) => jp && String(jp).length >= 1)
        .sort((a, b) => String(b[0]).length - String(a[0]).length);
      terms.forEach(([jp, gloss]) => {
        const key = escapeHtml(jp);
        const btn = `<button type="button" class="rd-tap-word" data-rd-word="${escapeHtml(jp)}" data-rd-gloss="${escapeHtml(gloss)}" style="background:rgba(196,58,43,0.09);border:none;border-bottom:2px dotted var(--torii);padding:0 2px;border-radius:4px;font:inherit;color:inherit;cursor:pointer">${key}</button>`;
        if (safe.includes(key)) {
          safe = safe.replace(key, btn);
        }
      });
      return safe;
    }

    container.innerHTML = `
      ${header(t('nav.study'), t('study.reading.title'), t('study.reading.subtitle'))}
      <div class="chip-bar">
        ${READING_PASSAGES.map((p, i) => `
          <button type="button" class="chip ${i === idx ? 'active' : ''}" data-ri="${i}">${escapeHtml(p.level)}: ${escapeHtml(tField(p, 'title'))}</button>
        `).join('')}
      </div>
      <div class="grid-sidebar-right">
        <article class="card stack">
          <div class="row-between" style="flex-wrap:wrap;gap:8px">
            <span class="tag tag-indigo">${escapeHtml(r.level)}</span>
            <div class="row-wrap">
              <button type="button" class="btn btn-xs ${showFuri ? 'btn-indigo' : 'btn-secondary'}" id="rd-furi">${escapeHtml(showFuri ? t('study.reading.furiOff') : t('study.reading.furiOn'))}</button>
              <button type="button" class="btn btn-xs ${showVi ? 'btn-indigo' : 'btn-secondary'}" id="rd-vi">${escapeHtml(showVi ? t('study.reading.viOff') : t('study.reading.viOn'))}</button>
              <button type="button" class="btn btn-xs btn-secondary" id="rd-spk">🔊 ${escapeHtml(t('study.reading.playBtn'))}</button>
            </div>
          </div>
          <h2 style="margin:0;font-size:20px">${escapeHtml(rTitle)}</h2>
          <p class="text-xs text-muted" style="margin:0">💡 ${isEnRd ? 'Tap any highlighted word to look up and save to Flashcards.' : 'Chạm vào từ gạch chân trong bài đọc để xem nghĩa & lưu thẳng vào Flashcard.'}</p>
          <p class="jp" style="font-size:17px;line-height:2.05;background:var(--surface-warm);padding:18px;border-radius:10px;border:1px solid var(--border);margin:0">${renderInteractivePassage(showFuri ? r.furigana : r.jp)}</p>
          <div id="rd-lookup-card" class="hidden card card-compact" style="border-left:4px solid var(--torii);background:var(--bg)"></div>
          ${showVi ? `<div style="padding:12px 14px;background:var(--bg);border-radius:8px;font-size:13.5px">${escapeHtml(rTrans)}</div>` : ''}
          <div>
            <h3 style="margin:0 0 10px;font-size:15px">${escapeHtml(t('study.reading.questionPrefix', { num: 1 }))}: ${escapeHtml(rQuestion)}</h3>
            <div class="stack" style="gap:8px">
              ${rOpts.map((o, i) => {
                let cls = 'option-item';
                if (picked !== null) {
                  if (i === r.ans) cls += ' correct';
                  else if (i === picked) cls += ' wrong';
                }
                return `<button type="button" class="${cls}" data-ro="${i}"><span class="option-key">${i + 1}</span><span>${escapeHtml(o)}</span></button>`;
              }).join('')}
            </div>
            ${picked !== null ? `
              <div class="mt-2 fw-600" style="color:${picked === r.ans ? 'var(--matcha)' : 'var(--danger)'}">
                ${escapeHtml(t(picked === r.ans ? 'study.kana.correctMsg' : 'study.kana.wrongMsg'))}
              </div>
            ` : ''}
          </div>
        </article>
        <aside class="card">
          <h3 style="margin:0 0 10px;font-size:15px">${escapeHtml(t('study.reading.glossaryTitle'))}</h3>
          <div class="stack" style="gap:8px">
            ${rGlossary.map(([jp, gloss]) => `
              <div class="row-between" style="padding:9px 10px;border:1px solid var(--border);border-radius:8px;gap:6px">
                <div style="min-width:0;flex:1">
                  <div class="jp fw-700">${escapeHtml(jp)}</div>
                  <div class="text-xs text-muted">${escapeHtml(gloss)}</div>
                </div>
                <div class="row" style="gap:2px;flex-shrink:0">
                  <button type="button" class="btn btn-xs btn-ghost" data-gspk="${escapeHtml(jp)}" aria-label="${escapeHtml(t('common.listen'))}">🔊</button>
                  <button type="button" class="btn btn-xs btn-secondary" data-gadd="${escapeHtml(jp)}" data-ggloss="${escapeHtml(gloss)}" title="${isEnRd ? 'Save to Flashcard' : 'Lưu vào Flashcard'}">＋</button>
                </div>
              </div>
            `).join('')}
          </div>
        </aside>
      </div>
    `;

    function saveWordToFlashcard(jp, gloss) {
      const today = getJSTTodayISO();
      let added = false;
      updateState((st) => {
        const exists = st.flashcards.some((c) => c.front === jp);
        if (!exists) {
          const deckId = st.flashcardDecks[0]?.id || 'deck-n5';
          st.flashcards.push({
            id: `fc-rd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            deckId,
            front: jp,
            reading: '',
            meaning: gloss,
            example: rTitle,
            box: 1,
            reps: 0,
            intervalDays: 0,
            easeFactor: 2.5,
            lastReview: null,
            nextReview: today,
          });
          added = true;
        }
      });
      toast(
        added
          ? (isEnRd ? `Saved "${jp}" to Flashcards!` : `Đã lưu "${jp}" vào Flashcard!`)
          : (isEnRd ? `"${jp}" is already in Flashcards.` : `"${jp}" đã có trong Flashcard.`),
        added ? 'success' : 'info'
      );
    }

    container.querySelectorAll('[data-rd-word]').forEach((b) => b.addEventListener('click', () => {
      const jp = b.dataset.rdWord;
      const gloss = b.dataset.rdGloss;
      const card = container.querySelector('#rd-lookup-card');
      if (!card) return;
      card.classList.remove('hidden');
      card.innerHTML = `
        <div class="row-between" style="gap:10px;flex-wrap:wrap">
          <div>
            <div class="jp fw-700" style="font-size:17px">${escapeHtml(jp)}</div>
            <div class="text-sm text-muted">${escapeHtml(gloss)}</div>
          </div>
          <div class="row" style="gap:6px">
            <button type="button" class="btn btn-xs btn-secondary" id="rd-lk-spk">🔊 ${escapeHtml(t('common.listen'))}</button>
            <button type="button" class="btn btn-xs btn-primary" id="rd-lk-save">＋ Flashcard</button>
          </div>
        </div>
      `;
      card.querySelector('#rd-lk-spk')?.addEventListener('click', () => speakJP(jp, 0.85));
      card.querySelector('#rd-lk-save')?.addEventListener('click', () => saveWordToFlashcard(jp, gloss));
      speakJP(jp, 0.85);
    }));

    container.querySelectorAll('[data-gadd]').forEach((b) => b.addEventListener('click', () => {
      saveWordToFlashcard(b.dataset.gadd, b.dataset.ggloss);
    }));

    container.querySelectorAll('[data-ri]').forEach((b) => b.addEventListener('click', () => {
      idx = Number(b.dataset.ri);
      picked = null;
      draw();
    }));
    container.querySelector('#rd-furi')?.addEventListener('click', () => { showFuri = !showFuri; draw(); });
    container.querySelector('#rd-vi')?.addEventListener('click', () => { showVi = !showVi; draw(); });
    container.querySelector('#rd-spk')?.addEventListener('click', () => speakJP(r.jp, 0.88));
    container.querySelectorAll('[data-gspk]').forEach((b) => b.addEventListener('click', () => speakJP(b.dataset.gspk, 0.9)));
    container.querySelectorAll('[data-ro]').forEach((b) => b.addEventListener('click', () => {
      picked = Number(b.dataset.ro);
      hapticImpact('light');
      if (picked === r.ans && !completedIds.has(r.id)) {
        completedIds.add(r.id);
        updateState(() => recordStudyActivity(t('nav.reading'), rTitle));
      }
      draw();
    }));
  }

  draw();
}

// 7. Speaking (Shadowing + honest SpeechRecognition + Self-Check)
export function renderSpeaking(container) {
  let idx = 0;
  let recording = false;
  let feedback = null; // { kind: 'transcript'|'unavailable'|'denied'|'selfcheck', text: string, overlap?: number }
  let activeRec = null;
  let disposed = false;

  const SR = typeof window !== 'undefined'
    ? (window.SpeechRecognition || window.webkitSpeechRecognition)
    : null;

  function stopRecognition() {
    recording = false;
    if (!activeRec) return;
    const rec = activeRec;
    activeRec = null;
    rec.onresult = null;
    rec.onerror = null;
    rec.onend = null;
    try {
      rec.abort();
    } catch {
      // ignore abort errors
    }
  }

  function draw() {
    const sc = SPEAKING_SCENARIOS[idx];
    const scTitle = tData(sc, 'title');
    const youLines = sc.lines.filter((l) => l.role === 'Bạn' || l.roleEn === 'You');

    let feedbackBg = 'var(--matcha-soft)';
    let feedbackColor = 'var(--ink)';
    if (feedback?.kind === 'denied') {
      feedbackBg = 'var(--danger-soft)';
      feedbackColor = 'var(--danger)';
    } else if (feedback?.kind === 'unavailable') {
      feedbackBg = 'var(--amber-soft)';
      feedbackColor = 'var(--ink)';
    }

    container.innerHTML = `
      ${header(t('nav.study'), t('study.speaking.title'), t('study.speaking.subtitle'))}
      <div class="chip-bar">
        ${SPEAKING_SCENARIOS.map((s, i) => `
          <button type="button" class="chip ${i === idx ? 'active' : ''}" data-si="${i}">${escapeHtml(s.level)}: ${escapeHtml(tData(s, 'title'))}</button>
        `).join('')}
      </div>
      <div class="card stack">
        <div class="row-between" style="flex-wrap:wrap;gap:10px">
          <h2 style="margin:0;font-size:20px">${escapeHtml(scTitle)}</h2>
          <div class="row-wrap">
            <button type="button" class="btn btn-sm ${recording ? 'btn-danger' : 'btn-primary'}" id="sp-mic">
              ${escapeHtml(recording ? `⏹ ${t('study.speaking.micStop')}` : `🎤 ${t('study.speaking.micStart')}`)}
            </button>
            <button type="button" class="btn btn-sm btn-matcha" id="sp-self-check">
              ✓ ${escapeHtml(t('study.speaking.selfCheckBtn'))}
            </button>
          </div>
        </div>
        ${!SR && !feedback ? `
          <div style="padding:12px 14px;background:var(--amber-soft);border-radius:8px;font-size:13px;color:var(--ink)">
            ${escapeHtml(t('study.speaking.micUnavailable'))}
          </div>
        ` : ''}
        ${feedback ? `
          <div style="padding:12px 14px;background:${feedbackBg};color:${feedbackColor};border-radius:8px;font-size:13.5px">
            ${feedback.kind === 'transcript' ? `
              <strong>${escapeHtml(t('study.speaking.youSaid'))}:</strong>
              <span class="jp">「${escapeHtml(feedback.text)}」</span>
              ${typeof feedback.overlap === 'number' ? `<span class="tag tag-matcha mono" style="margin-left:8px">${feedback.overlap}%</span>` : ''}
            ` : escapeHtml(feedback.text)}
          </div>
        ` : ''}
        <div class="stack" style="gap:10px">
          ${sc.lines.map((l) => {
            const isUser = l.role === 'Bạn' || l.roleEn === 'You';
            const roleLabel = tField(l, 'role');
            const lineTrans = tField(l, 'vi', 'en');
            return `
              <div style="padding:14px 16px;border-radius:10px;border:1px solid var(--border);background:${isUser ? 'var(--indigo-soft)' : 'var(--surface-warm)'}">
                <div class="row-between mb-1">
                  <span class="tag ${isUser ? 'tag-indigo' : 'tag-torii'}">${escapeHtml(roleLabel)}</span>
                  <button type="button" class="btn btn-xs btn-secondary" data-sspk="${escapeHtml(l.jp)}">🔊 ${escapeHtml(t('study.speaking.playSample'))}</button>
                </div>
                <div class="jp fw-700" style="font-size:16px">${escapeHtml(l.jp)}</div>
                <div class="text-sm text-muted mt-1">${escapeHtml(lineTrans)}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-si]').forEach((b) => b.addEventListener('click', () => {
      stopRecognition();
      idx = Number(b.dataset.si);
      feedback = null;
      draw();
    }));

    container.querySelectorAll('[data-sspk]').forEach((b) => b.addEventListener('click', () => {
      speakJP(b.dataset.sspk, 0.9);
    }));

    container.querySelector('#sp-self-check')?.addEventListener('click', () => {
      stopRecognition();
      feedback = { kind: 'selfcheck', text: t('study.speaking.selfCheckFeedback') };
      updateState(() => recordStudyActivity(t('nav.speaking'), scTitle));
      hapticImpact('light');
      toast(t('study.speaking.selfCheckFeedback'), 'success');
      draw();
    });

    container.querySelector('#sp-mic')?.addEventListener('click', () => {
      if (recording) {
        stopRecognition();
        draw();
        return;
      }

      if (!SR) {
        feedback = { kind: 'unavailable', text: t('study.speaking.micUnavailable') };
        draw();
        return;
      }

      try {
        const rec = new SR();
        rec.lang = 'ja-JP';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        activeRec = rec;
        recording = true;
        feedback = null;

        rec.onresult = (ev) => {
          if (disposed || activeRec !== rec) return;
          const spoken = ev.results?.[0]?.[0]?.transcript || '';
          const overlap = bestLineOverlapPct(spoken, youLines);
          feedback = { kind: 'transcript', text: spoken, overlap };
          if (spoken) {
            updateState(() => recordStudyActivity(t('nav.speaking'), `${scTitle}: ${spoken}`));
          }
          stopRecognition();
          draw();
        };

        rec.onerror = (ev) => {
          if (disposed || activeRec !== rec) return;
          const errCode = ev?.error || '';
          const isDenied = errCode === 'not-allowed' || errCode === 'service-not-allowed';
          feedback = {
            kind: isDenied ? 'denied' : 'unavailable',
            text: t(isDenied ? 'study.speaking.micDenied' : 'study.speaking.micUnavailable'),
          };
          stopRecognition();
          draw();
        };

        rec.onend = () => {
          if (disposed || activeRec !== rec) return;
          stopRecognition();
          draw();
        };

        rec.start();
        draw();
      } catch {
        stopRecognition();
        feedback = { kind: 'unavailable', text: t('study.speaking.micUnavailable') };
        draw();
      }
    });
  }

  draw();

  return () => {
    disposed = true;
    stopRecognition();
  };
}

// 8. Flashcard 3D SM-2 Spaced Repetition
export function renderFlashcard(container) {
  const s0 = getState();
  let deckId = s0.flashcardDecks[0]?.id || 'deck-n5';
  let viewTab = 'due'; // due | all
  let cardIdx = 0;
  let flipped = false;
  let showAdd = false;

  function draw() {
    const s = getState();
    const todayISO = getJSTTodayISO();
    const deckCards = s.flashcards.filter((c) => c.deckId === deckId);
    const dueCards = getDueCards(deckCards, todayISO);
    const cards = viewTab === 'due' ? dueCards : deckCards;

    if (cardIdx >= cards.length) cardIdx = 0;
    const card = cards[cardIdx];
    const intervals = card ? previewIntervals(card) : null;
    const stats = calcRetentionStats(deckCards, todayISO);
    const isEnFc = getLocale() !== 'vi';

    container.innerHTML = `
      ${header(
        t('nav.study'),
        t('study.flashcard.title'),
        t('study.flashcard.subtitle'),
        `
          <button type="button" class="btn btn-sm btn-secondary" id="fc-import-btn">📥 ${isEnFc ? 'Import Anki' : 'Nhập Anki (.csv)'}</button>
          <button type="button" class="btn btn-sm btn-secondary" id="fc-export-btn">📤 ${isEnFc ? 'Export CSV' : 'Xuất CSV'}</button>
          <button type="button" class="btn btn-sm btn-primary" id="fc-toggle-add">${escapeHtml(showAdd ? t('study.flashcard.closeForm') : t('study.flashcard.addNewBtn'))}</button>
          <input type="file" id="fc-import-file" accept=".csv,.tsv,.txt" class="hidden" />
        `
      )}
      <div class="grid-4 mb-3" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px">
        <div class="card card-compact">
          <div class="text-xs text-muted">${isEnFc ? 'Due Today' : 'Đến hạn hôm nay'}</div>
          <div class="mono fw-700" style="font-size:22px;color:var(--torii)">${stats.due}</div>
        </div>
        <div class="card card-compact">
          <div class="text-xs text-muted">${isEnFc ? 'Retention Rate' : 'Tỷ lệ nhớ'}</div>
          <div class="mono fw-700" style="font-size:22px;color:var(--matcha)">${stats.retentionPct}%</div>
        </div>
        <div class="card card-compact">
          <div class="text-xs text-muted">${isEnFc ? 'Mastered' : 'Đã thuộc vững'}</div>
          <div class="mono fw-700" style="font-size:22px">${stats.mastered}/${stats.total}</div>
        </div>
        <div class="card card-compact">
          <div class="text-xs text-muted">${isEnFc ? 'Avg Ease (SM-2)' : 'Hệ số nhớ TB'}</div>
          <div class="mono fw-700" style="font-size:22px">${stats.avgEase}</div>
        </div>
      </div>
      <div class="chip-bar">
        ${s.flashcardDecks.map((d) => {
          const cnt = s.flashcards.filter((c) => c.deckId === d.id).length;
          return `<button type="button" class="chip ${d.id === deckId ? 'active' : ''}" data-deck="${escapeHtml(d.id)}">${escapeHtml(tData(d, 'name'))} (${cnt})</button>`;
        }).join('')}
      </div>
      <div class="row-wrap mb-3" role="tablist">
        <button type="button" role="tab" aria-selected="${viewTab === 'due' ? 'true' : 'false'}" class="btn btn-sm ${viewTab === 'due' ? 'btn-indigo' : 'btn-secondary'}" data-ftab="due">
          ${escapeHtml(t('study.flashcard.dueTab'))} <span class="mono">(${dueCards.length})</span>
        </button>
        <button type="button" role="tab" aria-selected="${viewTab === 'all' ? 'true' : 'false'}" class="btn btn-sm ${viewTab === 'all' ? 'btn-indigo' : 'btn-secondary'}" data-ftab="all">
          ${escapeHtml(t('study.flashcard.allTab'))} <span class="mono">(${deckCards.length})</span>
        </button>
      </div>

      ${showAdd ? `
        <form id="fc-add-form" class="card mb-3">
          <h3 style="margin:0 0 12px;font-size:15px">${escapeHtml(t('study.flashcard.formTitle'))}</h3>
          <div class="grid-2">
            <div class="field">
              <label for="fc-in-front">${escapeHtml(t('study.flashcard.fieldFront'))} *</label>
              <input id="fc-in-front" name="front" class="input jp" required placeholder="書類" />
            </div>
            <div class="field">
              <label for="fc-in-reading">${escapeHtml(t('study.flashcard.fieldReading'))}</label>
              <input id="fc-in-reading" name="reading" class="input jp" placeholder="しょるい (shorui)" />
            </div>
            <div class="field">
              <label for="fc-in-meaning">${escapeHtml(t('study.flashcard.fieldMeaning'))} *</label>
              <input id="fc-in-meaning" name="meaning" class="input" required placeholder="${escapeHtml(t('study.flashcard.fieldMeaning'))}" />
            </div>
            <div class="field">
              <label for="fc-in-example">${escapeHtml(t('study.flashcard.fieldExample'))}</label>
              <input id="fc-in-example" name="example" class="input jp" placeholder="書類を提出します。" />
            </div>
          </div>
          <div class="row mt-2" style="justify-content:flex-end">
            <button type="submit" class="btn btn-primary btn-sm">${escapeHtml(t('study.flashcard.saveCard'))}</button>
          </div>
        </form>
      ` : ''}

      ${card ? `
        <div class="row-between mb-2" style="flex-wrap:wrap;gap:8px;max-width:540px;margin:0 auto 10px">
          <div class="text-xs text-muted">
            <strong class="mono">${escapeHtml(t('study.flashcard.cardPos', { current: cardIdx + 1, total: cards.length }))}</strong>
            · <strong>${escapeHtml(t('study.flashcard.srsBox', { box: card.box || 1 }))}</strong>
            · <span class="mono">${escapeHtml(t('study.flashcard.nextReview', { date: card.nextReview || todayISO }))}</span>
          </div>
          <button type="button" class="btn btn-xs btn-ghost" style="color:var(--danger)" id="fc-delete">${escapeHtml(t('study.flashcard.deleteCard'))}</button>
        </div>
        <div class="text-xs text-muted mb-2" style="text-align:center">${escapeHtml(t('study.flashcard.tapToFlip'))}</div>
        <div class="flashcard-stage">
          <div class="flashcard-inner ${flipped ? 'flipped' : ''}" id="fc-flip" role="button" tabindex="0" aria-label="${escapeHtml(t('study.flashcard.tapToFlip'))}">
            <div class="flashcard-face">
              <span class="tag tag-indigo">${escapeHtml(t('study.flashcard.frontLabel'))}</span>
              <div class="fc-term">${escapeHtml(card.front)}</div>
              <button type="button" class="btn btn-xs btn-secondary mt-2" id="fc-speak">🔊 ${escapeHtml(t('common.listen'))}</button>
            </div>
            <div class="flashcard-face flashcard-back">
              <span class="tag tag-matcha">${escapeHtml(t('study.flashcard.backLabel'))}</span>
              <div class="fc-reading">${escapeHtml(card.reading || '')}</div>
              <div class="fc-meaning">${escapeHtml(tData(card, 'meaning'))}</div>
              ${card.example ? `<div class="fc-example jp">${escapeHtml(card.example)}</div>` : ''}
            </div>
          </div>
        </div>
        <div class="row-wrap" style="justify-content:center;gap:10px">
          <button type="button" class="btn btn-danger btn-sm" data-rate="1">${escapeHtml(t('study.flashcard.rateAgain'))}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-rate="2">${escapeHtml(t('study.flashcard.rateHard'))} <span class="mono">(+${intervals[2]}d)</span></button>
          <button type="button" class="btn btn-indigo btn-sm" data-rate="3">${escapeHtml(t('study.flashcard.rateGood'))} <span class="mono">(+${intervals[3]}d)</span></button>
          <button type="button" class="btn btn-matcha btn-sm" data-rate="4">${escapeHtml(t('study.flashcard.rateEasy'))} <span class="mono">(+${intervals[4]}d)</span></button>
        </div>
      ` : viewTab === 'due' && deckCards.length > 0 ? `
        <div class="empty-state stack" style="align-items:center;gap:12px">
          <div>${escapeHtml(t('study.flashcard.noDueCards'))}</div>
          <button type="button" class="btn btn-secondary btn-sm" id="fc-view-all">${escapeHtml(t('study.flashcard.viewAllCards'))}</button>
        </div>
      ` : `
        <div class="empty-state">${escapeHtml(t('study.flashcard.emptyDeck'))}</div>
      `}
    `;

    container.querySelector('#fc-toggle-add')?.addEventListener('click', () => {
      showAdd = !showAdd;
      draw();
    });

    container.querySelector('#fc-export-btn')?.addEventListener('click', () => {
      const csv = exportAnkiCsv(deckCards);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `japan-life-${deckId}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast(isEnFc ? 'Exported Anki CSV!' : 'Đã xuất file Anki CSV!', 'success');
    });

    const importFileInput = container.querySelector('#fc-import-file');
    container.querySelector('#fc-import-btn')?.addEventListener('click', () => {
      importFileInput?.click();
    });
    importFileInput?.addEventListener('change', async () => {
      const file = importFileInput.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const drafts = parseAnkiCsv(text);
        if (drafts.length === 0) {
          toast(isEnFc ? 'No valid cards found in CSV.' : 'Không tìm thấy thẻ hợp lệ trong file CSV.', 'warning');
          return;
        }
        const today = getJSTTodayISO();
        let added = 0;
        updateState((st) => {
          const existing = new Set(st.flashcards.filter((c) => c.deckId === deckId).map((c) => c.front));
          for (const d of drafts) {
            if (existing.has(d.front)) continue;
            existing.add(d.front);
            st.flashcards.push({
              id: `fc-anki-${Date.now()}-${added}-${Math.random().toString(36).slice(2, 5)}`,
              deckId,
              front: d.front,
              reading: d.reading,
              meaning: d.meaning,
              example: d.example,
              box: 1,
              reps: 0,
              intervalDays: 0,
              easeFactor: 2.5,
              lastReview: null,
              nextReview: today,
            });
            added += 1;
          }
        });
        toast(isEnFc ? `Imported ${added} cards from Anki CSV!` : `Đã nhập ${added} thẻ từ Anki CSV!`, 'success');
        draw();
      } catch {
        toast(isEnFc ? 'Failed to read CSV file.' : 'Không đọc được file CSV.', 'error');
      } finally {
        importFileInput.value = '';
      }
    });

    container.querySelectorAll('[data-deck]').forEach((b) => b.addEventListener('click', () => {
      deckId = b.dataset.deck;
      cardIdx = 0;
      flipped = false;
      draw();
    }));

    container.querySelectorAll('[data-ftab]').forEach((b) => b.addEventListener('click', () => {
      viewTab = b.dataset.ftab;
      cardIdx = 0;
      flipped = false;
      draw();
    }));

    container.querySelector('#fc-view-all')?.addEventListener('click', () => {
      viewTab = 'all';
      cardIdx = 0;
      flipped = false;
      draw();
    });

    container.querySelector('#fc-add-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const front = String(fd.get('front') || '').trim();
      const meaning = String(fd.get('meaning') || '').trim();
      if (!front || !meaning) return;
      const today = getJSTTodayISO();
      updateState((st) => {
        st.flashcards.push({
          id: `fc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          deckId,
          front,
          reading: String(fd.get('reading') || '').trim(),
          meaning,
          example: String(fd.get('example') || '').trim(),
          box: 1,
          reps: 0,
          intervalDays: 0,
          easeFactor: 2.5,
          lastReview: null,
          nextReview: today,
        });
      });
      showAdd = false;
      toast(t('study.flashcard.cardCreated'), 'success');
      draw();
    });

    const flipEl = container.querySelector('#fc-flip');
    const toggleFlip = (e) => {
      if (e.target?.closest?.('#fc-speak')) return;
      flipped = !flipped;
      flipEl?.classList.toggle('flipped', flipped);
      hapticImpact('light');
    };
    flipEl?.addEventListener('click', toggleFlip);
    flipEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleFlip(e);
      }
    });

    container.querySelector('#fc-speak')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (card) speakJP(card.front, 0.85);
    });

    container.querySelector('#fc-delete')?.addEventListener('click', () => {
      if (!card) return;
      if (!window.confirm(`${t('study.flashcard.deleteCard')}: ${card.front}?`)) return;
      updateState((st) => {
        st.flashcards = st.flashcards.filter((c) => c.id !== card.id);
      });
      flipped = false;
      cardIdx = Math.max(0, Math.min(cardIdx, Math.max(0, cards.length - 2)));
      toast(t('study.flashcard.cardDeleted'), 'success');
      draw();
    });

    container.querySelectorAll('[data-rate]').forEach((b) => b.addEventListener('click', () => {
      if (!card) return;
      const rate = Number(b.dataset.rate);
      const targetId = card.id;
      const nowISO = getJSTTodayISO();
      updateState((st) => {
        const idx = st.flashcards.findIndex((c) => c.id === targetId);
        if (idx !== -1) {
          st.flashcards[idx] = reviewCard(st.flashcards[idx], rate, nowISO);
        }
        recordStudyActivity(t('nav.flashcard'), card.front);
      });
      hapticImpact('light');
      flipped = false;
      if (viewTab === 'all') {
        cardIdx = (cardIdx + 1) % cards.length;
      } else if (rate === 1 && dueCards.length > 1) {
        cardIdx = (cardIdx + 1) % dueCards.length;
      } else {
        cardIdx = 0;
      }
      toast(t('study.flashcard.rateUpdated'), 'success');
      draw();
    }));
  }

  draw();
}
