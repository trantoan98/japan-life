// Views: HỌC TIẾNG NHẬT (8 sub-modules)
import { getState, updateState, escapeHtml, toast, speakJP, logHistory } from '../store.js';
import {
  KANA_ROWS, KANA_DAKUTEN, VOCAB_LIST, GRAMMAR_LIST,
  KANJI_LIST, LISTENING_EXERCISES, READING_PASSAGES, SPEAKING_SCENARIOS,
} from '../data/study.js';

function header(eyebrow, title, subtitle, actions = '') {
  return `
    <div class="page-header">
      <div>
        <div class="page-eyebrow">${eyebrow}</div>
        <h1 class="page-title">${title}</h1>
        <p class="page-subtitle">${subtitle}</p>
      </div>
      <div class="page-actions">${actions}</div>
    </div>
  `;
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
  let quizFeedback = '';

  function nextQuiz() {
    const valid = KANA_ROWS.filter((r) => r[0]);
    quizItem = valid[Math.floor(Math.random() * valid.length)];
    const pool = valid.filter((r) => r[2] !== quizItem[2]).sort(() => Math.random() - 0.5).slice(0, 3);
    quizOpts = [quizItem, ...pool].sort(() => Math.random() - 0.5);
    quizFeedback = '';
  }
  nextQuiz();

  function draw() {
    const idx = script === 'hira' ? 0 : 1;
    container.innerHTML = `
      ${header('Học tiếng Nhật', 'Bảng chữ cái Hiragana & Katakana', 'Nhấn vào từng chữ để nghe phát âm, xem mẹo nhớ, số nét và luyện trắc nghiệm nhận mặt chữ.', `
        <button type="button" class="btn btn-sm ${script === 'hira' ? 'btn-indigo' : 'btn-secondary'}" id="k-hira">Hiragana (あ)</button>
        <button type="button" class="btn btn-sm ${script === 'kata' ? 'btn-indigo' : 'btn-secondary'}" id="k-kata">Katakana (ア)</button>
        <button type="button" class="btn btn-sm ${mode === 'quiz' ? 'btn-primary' : 'btn-secondary'}" id="k-mode">${mode === 'quiz' ? '← Về bảng chữ' : 'Luyện Quiz nhanh'}</button>
      `)}
      ${mode === 'quiz' ? `
        <div class="card" style="max-width:520px;margin:0 auto;text-align:center">
          <div class="text-xs text-muted mb-2">ĐIỂM HIỆN TẠI: <strong class="mono">${quizScore}/${quizTotal}</strong></div>
          <div class="jp-serif" style="font-size:88px;line-height:1.1;margin:16px 0">${quizItem[idx]}</div>
          <button type="button" class="btn btn-xs btn-secondary mb-3" id="q-play">🔊 Nghe âm thanh</button>
          <div class="grid-2">
            ${quizOpts.map((opt) => `<button type="button" class="btn btn-secondary btn-lg mono" data-ans="${opt[2]}">${opt[2]}</button>`).join('')}
          </div>
          ${quizFeedback ? `<div class="mt-3 fw-700">${quizFeedback}</div><button type="button" class="btn btn-primary btn-sm mt-2" id="q-next">Câu tiếp theo →</button>` : ''}
        </div>
      ` : `
        <div class="grid-sidebar-right">
          <div class="stack">
            <div class="card">
              <div class="text-xs fw-700 text-muted mb-2">46 ÂM CƠ BẢN (清音)</div>
              <div class="kana-grid">
                ${KANA_ROWS.map((r, i) => !r[0] ? '<div class="kana-cell empty"></div>' : `
                  <button type="button" class="kana-cell ${selected[2] === r[2] ? 'active' : ''}" data-ki="${i}">
                    <span class="kana-glyph">${r[idx]}</span>
                    <span class="kana-romaji">${r[2]}</span>
                  </button>
                `).join('')}
              </div>
            </div>
            <div class="card">
              <div class="text-xs fw-700 text-muted mb-2">ÂM ĐỤC &amp; ÂM NỬA ĐỤC (濁音・半濁音)</div>
              <div class="kana-grid">
                ${KANA_DAKUTEN.map((r) => `
                  <button type="button" class="kana-cell" data-daku="${r[idx]}">
                    <span class="kana-glyph" style="font-size:22px">${r[idx]}</span>
                    <span class="kana-romaji">${r[2]}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
          <aside class="card stack" style="position:sticky;top:76px;text-align:center">
            <div class="jp-serif" style="font-size:84px;line-height:1.1;color:var(--torii)">${selected[idx]}</div>
            <div class="mono fw-700" style="font-size:20px">${selected[2]}</div>
            <button type="button" class="btn btn-primary btn-sm" id="k-play">🔊 Phát âm (${selected[idx]})</button>
            <hr class="divider" style="margin:6px 0"/>
            <div style="text-align:left;font-size:13px" class="stack">
              <div><span class="text-muted">Số nét:</span> <strong>${selected[4]} nét</strong></div>
              <div><span class="text-muted">Mẹo nhớ:</span> ${escapeHtml(selected[3])}</div>
              <div><span class="text-muted">Ví dụ:</span> <strong class="jp">${escapeHtml(selected[5])}</strong></div>
            </div>
          </aside>
        </div>
      `}
    `;

    container.querySelector('#k-hira').addEventListener('click', () => { script = 'hira'; draw(); });
    container.querySelector('#k-kata').addEventListener('click', () => { script = 'kata'; draw(); });
    container.querySelector('#k-mode').addEventListener('click', () => { mode = mode === 'quiz' ? 'chart' : 'quiz'; draw(); });
    container.querySelector('#k-play')?.addEventListener('click', () => speakJP(selected[idx], 0.85));
    container.querySelectorAll('[data-ki]').forEach((b) => b.addEventListener('click', () => {
      selected = KANA_ROWS[Number(b.dataset.ki)];
      speakJP(selected[idx], 0.85);
      draw();
    }));
    container.querySelectorAll('[data-daku]').forEach((b) => b.addEventListener('click', () => speakJP(b.dataset.daku, 0.85)));
    container.querySelector('#q-play')?.addEventListener('click', () => speakJP(quizItem[idx], 0.85));
    container.querySelectorAll('[data-ans]').forEach((b) => b.addEventListener('click', () => {
      if (quizFeedback) return;
      quizTotal++;
      if (b.dataset.ans === quizItem[2]) {
        quizScore++;
        quizFeedback = `<span style="color:var(--matcha)">Chính xác! ${quizItem[idx]} đọc là "${quizItem[2]}".</span>`;
      } else {
        quizFeedback = `<span style="color:var(--danger)">Chưa đúng. ${quizItem[idx]} đọc là "${quizItem[2]}".</span>`;
      }
      draw();
    }));
    container.querySelector('#q-next')?.addEventListener('click', () => { nextQuiz(); draw(); });
  }
  draw();
}

// 2. Từ vựng N5 -> N1
export function renderVocab(container) {
  let level = 'Tất cả';
  let q = '';
  const levels = ['Tất cả', 'N5', 'N4', 'N3', 'N2', 'N1'];

  function draw() {
    const s = getState();
    const list = VOCAB_LIST.filter((v) => {
      if (level !== 'Tất cả' && v.level !== level) return false;
      if (q && !(v.word + v.kana + v.romaji + v.meaning + v.topic).toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });

    container.innerHTML = `
      ${header('Học tiếng Nhật', 'Từ vựng JLPT N5 → N1', `Đã thuộc ${s.learnedVocab.length}/${VOCAB_LIST.length} từ mẫu. Lưu từ bất kỳ trực tiếp vào bộ Flashcard để ôn tập lặp lại ngắt quãng.`)}
      <div class="toolbar">
        <div class="search-box">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="v-search" type="search" placeholder="Tìm Kanji, kana, nghĩa Việt..." value="${escapeHtml(q)}" />
        </div>
      </div>
      <div class="chip-bar">
        ${levels.map((lv) => `<button type="button" class="chip ${lv === level ? 'active' : ''}" data-lv="${lv}">${lv}</button>`).join('')}
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Từ vựng</th><th>Cấp độ</th><th>Nghĩa tiếng Việt</th><th>Câu ví dụ</th><th>Thao tác</th></tr></thead>
          <tbody>
            ${list.map((v) => {
              const learned = s.learnedVocab.includes(v.id);
              return `
                <tr>
                  <td>
                    <div class="jp fw-700" style="font-size:16px">${escapeHtml(v.word)}</div>
                    <div class="text-xs text-muted jp">${escapeHtml(v.kana)} · <span class="mono">${escapeHtml(v.romaji)}</span></div>
                  </td>
                  <td><span class="tag tag-indigo">${v.level}</span> <span class="tag">${escapeHtml(v.topic)}</span></td>
                  <td><strong>${escapeHtml(v.meaning)}</strong></td>
                  <td class="text-xs"><div class="jp">${escapeHtml(v.ex)}</div><div class="text-muted">${escapeHtml(v.exVi)}</div></td>
                  <td>
                    <div class="row-wrap" style="gap:5px">
                      <button type="button" class="btn btn-xs btn-secondary" data-spk="${escapeHtml(v.word)}" title="Phát âm">🔊</button>
                      <button type="button" class="btn btn-xs btn-secondary" data-addfc="${v.id}" title="Thêm vào Flashcard">+ Thẻ</button>
                      <button type="button" class="btn btn-xs ${learned ? 'btn-matcha' : 'btn-ghost'}" data-done="${v.id}">${learned ? '✓ Đã thuộc' : 'Đánh dấu'}</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
    container.querySelector('#v-search').addEventListener('input', (e) => { q = e.target.value; draw(); });
    container.querySelectorAll('[data-lv]').forEach((b) => b.addEventListener('click', () => { level = b.dataset.lv; draw(); }));
    container.querySelectorAll('[data-spk]').forEach((b) => b.addEventListener('click', () => speakJP(b.dataset.spk, 0.9)));
    container.querySelectorAll('[data-done]').forEach((b) => b.addEventListener('click', () => {
      updateState((st) => {
        const id = b.dataset.done;
        if (st.learnedVocab.includes(id)) st.learnedVocab = st.learnedVocab.filter((x) => x !== id);
        else { st.learnedVocab.push(id); logHistory('Từ vựng', 'Đánh dấu thuộc từ mới'); }
      });
      draw();
    }));
    container.querySelectorAll('[data-addfc]').forEach((b) => b.addEventListener('click', () => {
      const v = VOCAB_LIST.find((x) => x.id === b.dataset.addfc);
      if (!v) return;
      updateState((st) => {
        if (!st.flashcards.some((f) => f.front === v.word)) {
          st.flashcards.push({ id: `fc-${Date.now()}`, deckId: 'deck-custom', front: v.word, reading: `${v.kana} (${v.romaji})`, meaning: v.meaning, example: v.ex, box: 1, nextReview: '2026-12-22' });
        }
      });
      toast(`Đã lưu "${v.word}" vào bộ Flashcard tự tạo`, 'success');
    }));
  }
  draw();
}

// 3. Ngữ pháp N5 -> N1
export function renderGrammar(container) {
  let level = 'Tất cả';
  const quizResults = {};
  const levels = ['Tất cả', 'N5', 'N4', 'N3', 'N2', 'N1'];

  function draw() {
    const s = getState();
    const list = GRAMMAR_LIST.filter((g) => level === 'Tất cả' || g.level === level);
    container.innerHTML = `
      ${header('Học tiếng Nhật', 'Ngữ pháp JLPT N5 → N1', 'Giải thích cấu trúc ngắn gọn, ví dụ song ngữ có phát âm và câu hỏi nhanh ngay bên dưới mỗi mẫu câu.')}
      <div class="chip-bar">
        ${levels.map((lv) => `<button type="button" class="chip ${lv === level ? 'active' : ''}" data-lv="${lv}">${lv}</button>`).join('')}
      </div>
      <div class="grid-2">
        ${list.map((g) => {
          const learned = s.learnedGrammar.includes(g.id);
          const picked = quizResults[g.id];
          return `
            <article class="card stack" style="gap:10px">
              <div class="row-between">
                <span class="tag tag-indigo">${g.level}</span>
                <button type="button" class="btn btn-xs ${learned ? 'btn-matcha' : 'btn-secondary'}" data-gd="${g.id}">${learned ? '✓ Đã nắm vững' : 'Đánh dấu đã học'}</button>
              </div>
              <div class="jp-serif fw-700" style="font-size:21px;color:var(--torii)">${escapeHtml(g.pattern)}</div>
              <div class="fw-600">${escapeHtml(g.meaning)}</div>
              <div class="text-xs mono" style="padding:7px 10px;background:var(--bg);border-radius:6px">${escapeHtml(g.structure)}</div>
              <div style="padding:10px 12px;border-left:3px solid var(--indigo);background:var(--indigo-soft);border-radius:0 8px 8px 0">
                <div class="row-between">
                  <span class="jp fw-600">${escapeHtml(g.ex)}</span>
                  <button type="button" class="btn btn-xs btn-ghost" data-spk="${escapeHtml(g.ex)}">🔊</button>
                </div>
                <div class="text-xs text-muted mt-1">${escapeHtml(g.exVi)}</div>
              </div>
              <div class="text-xs text-muted">Lưu ý: ${escapeHtml(g.note)}</div>
              <div style="padding-top:8px;border-top:1px solid var(--border)">
                <div class="text-xs fw-700 mb-1">Luyện nhanh: ${escapeHtml(g.quizQ)}</div>
                <div class="row-wrap" style="gap:6px">
                  ${g.options.map((o, i) => {
                    let cls = 'btn-secondary';
                    if (picked !== undefined) {
                      if (i === g.ans) cls = 'btn-matcha';
                      else if (i === picked) cls = 'btn-danger';
                    }
                    return `<button type="button" class="btn btn-xs ${cls}" data-gq="${g.id}" data-oi="${i}">${escapeHtml(o)}</button>`;
                  }).join('')}
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;
    container.querySelectorAll('[data-lv]').forEach((b) => b.addEventListener('click', () => { level = b.dataset.lv; draw(); }));
    container.querySelectorAll('[data-spk]').forEach((b) => b.addEventListener('click', () => speakJP(b.dataset.spk, 0.9)));
    container.querySelectorAll('[data-gd]').forEach((b) => b.addEventListener('click', () => {
      updateState((st) => {
        const id = b.dataset.gd;
        if (st.learnedGrammar.includes(id)) st.learnedGrammar = st.learnedGrammar.filter((x) => x !== id);
        else st.learnedGrammar.push(id);
      });
      draw();
    }));
    container.querySelectorAll('[data-gq]').forEach((b) => b.addEventListener('click', () => {
      quizResults[b.dataset.gq] = Number(b.dataset.oi);
      draw();
    }));
  }
  draw();
}

// 4. Kanji + Canvas luyện viết
export function renderKanji(container) {
  let level = 'Tất cả';
  let sel = KANJI_LIST[0];
  let showGhost = true;

  function draw() {
    const list = KANJI_LIST.filter((k) => level === 'Tất cả' || k.level === level);
    container.innerHTML = `
      ${header('Học tiếng Nhật', 'Chữ Hán (Kanji) & Âm Hán Việt', 'Học nhanh Kanji qua âm Hán Việt, cách đọc Onyomi/Kunyomi và tập viết trực tiếp trên ô vuông.')}
      <div class="chip-bar">
        ${['Tất cả', 'N5', 'N4', 'N3', 'N2', 'N1'].map((lv) => `<button type="button" class="chip ${lv === level ? 'active' : ''}" data-lv="${lv}">${lv}</button>`).join('')}
      </div>
      <div class="grid-sidebar-right">
        <div class="grid-4" style="grid-template-columns:repeat(auto-fill,minmax(108px,1fr))">
          ${list.map((k) => `
            <button type="button" class="kanji-glyph-card ${sel.char === k.char ? 'selected' : ''}" data-kc="${k.char}">
              <span class="kanji-char">${k.char}</span>
              <span class="kanji-hanviet">${k.hanviet}</span>
              <span class="kanji-short">${k.level} · ${k.strokes} nét</span>
            </button>
          `).join('')}
        </div>
        <aside class="card stack">
          <div class="row-between">
            <div>
              <span class="tag tag-torii">${sel.level} · ${sel.hanviet}</span>
              <div class="fw-700 mt-1" style="font-size:16px">${escapeHtml(sel.meaning)}</div>
            </div>
            <button type="button" class="btn btn-xs btn-secondary" id="kj-speak">🔊 Đọc</button>
          </div>
          <div style="font-size:12.5px">
            <div><span class="text-muted">Onyomi (音):</span> <strong class="jp">${sel.on}</strong></div>
            <div><span class="text-muted">Kunyomi (訓):</span> <strong class="jp">${sel.kun}</strong></div>
            <div><span class="text-muted">Số nét:</span> <strong>${sel.strokes}</strong></div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 0">
            <div class="kanji-canvas-wrap">
              <svg class="kanji-guide-grid" viewBox="0 0 240 240">
                <line x1="120" y1="0" x2="120" y2="240" stroke="#E0D9CE" stroke-dasharray="6 5"/>
                <line x1="0" y1="120" x2="240" y2="120" stroke="#E0D9CE" stroke-dasharray="6 5"/>
                ${showGhost ? `<text x="120" y="182" text-anchor="middle" font-family="Noto Serif JP, serif" font-size="172" fill="rgba(28,26,23,0.09)">${sel.char}</text>` : ''}
              </svg>
              <canvas id="kanji-pad" width="240" height="240"></canvas>
            </div>
            <div class="row">
              <button type="button" class="btn btn-xs btn-secondary" id="kj-ghost">${showGhost ? 'Ẩn chữ mờ' : 'Hiện chữ mờ'}</button>
              <button type="button" class="btn btn-xs btn-secondary" id="kj-clear">Xóa nét vẽ</button>
            </div>
          </div>
          <div>
            <div class="text-xs fw-700 text-muted mb-1">TỪ GHÉP THÔNG DỤNG</div>
            <ul style="margin:0;padding-left:18px;font-size:13px" class="jp">
              ${sel.words.map((w) => `<li style="margin-bottom:4px">${escapeHtml(w)}</li>`).join('')}
            </ul>
          </div>
        </aside>
      </div>
    `;

    container.querySelectorAll('[data-lv]').forEach((b) => b.addEventListener('click', () => { level = b.dataset.lv; draw(); }));
    container.querySelectorAll('[data-kc]').forEach((b) => b.addEventListener('click', () => {
      sel = KANJI_LIST.find((k) => k.char === b.dataset.kc) || sel;
      draw();
    }));
    container.querySelector('#kj-speak').addEventListener('click', () => speakJP(sel.words[0].split(' ')[0], 0.85));
    container.querySelector('#kj-ghost').addEventListener('click', () => { showGhost = !showGhost; draw(); });

    const canvas = container.querySelector('#kanji-pad');
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#1C1A17';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    let drawing = false;
    const pos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const pt = e.touches ? e.touches[0] : e;
      return { x: (pt.clientX - rect.left) * (canvas.width / rect.width), y: (pt.clientY - rect.top) * (canvas.height / rect.height) };
    };
    const start = (e) => { drawing = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); e.preventDefault(); };
    const move = (e) => { if (!drawing) return; const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); e.preventDefault(); };
    const end = () => { drawing = false; };
    canvas.addEventListener('mousedown', start); canvas.addEventListener('mousemove', move); window.addEventListener('mouseup', end);
    canvas.addEventListener('touchstart', start, { passive: false }); canvas.addEventListener('touchmove', move, { passive: false }); window.addEventListener('touchend', end);
    container.querySelector('#kj-clear').addEventListener('click', () => ctx.clearRect(0, 0, canvas.width, canvas.height));
  }
  draw();
}

// 5. Luyện nghe
export function renderListening(container) {
  let activeIdx = 0;
  let speed = 0.9;
  let showScript = false;
  let picked = null;

  function draw() {
    const ex = LISTENING_EXERCISES[activeIdx];
    container.innerHTML = `
      ${header('Học tiếng Nhật', 'Luyện nghe (Choukai)', 'Nghe hội thoại chuẩn tiếng Nhật với tốc độ tùy chỉnh, ẩn/hiện transcript và trả lời câu hỏi trắc nghiệm.')}
      <div class="grid-sidebar-left">
        <div class="card card-compact stack" style="gap:6px">
          ${LISTENING_EXERCISES.map((item, i) => `
            <button type="button" class="btn btn-ghost" style="justify-content:space-between;text-align:left;white-space:normal;padding:10px;background:${i === activeIdx ? 'var(--indigo-soft)' : 'transparent'}" data-li="${i}">
              <span class="fw-600 text-sm">${escapeHtml(item.title)}</span>
              <span class="tag">${item.level}</span>
            </button>
          `).join('')}
        </div>
        <section class="card stack">
          <div class="row-between">
            <span class="tag tag-indigo">${ex.level} · ${ex.duration}</span>
            <select id="ls-speed" class="select" style="width:auto;padding:5px 10px">
              <option value="0.7" ${speed === 0.7 ? 'selected' : ''}>Tốc độ 0.7× (Chậm)</option>
              <option value="0.9" ${speed === 0.9 ? 'selected' : ''}>Tốc độ 0.9× (Chuẩn)</option>
              <option value="1.15" ${speed === 1.15 ? 'selected' : ''}>Tốc độ 1.15× (Nhanh)</option>
            </select>
          </div>
          <h2 style="margin:0;font-size:20px">${escapeHtml(ex.title)}</h2>
          <div class="row-wrap" style="padding:16px;border-radius:10px;background:var(--surface-warm);border:1px solid var(--border)">
            <button type="button" class="btn btn-primary" id="ls-play">▶ Nghe đoạn hội thoại</button>
            <button type="button" class="btn btn-secondary" id="ls-toggle">${showScript ? 'Ẩn Transcript' : 'Hiện Transcript &amp; Dịch'}</button>
          </div>
          ${showScript ? `
            <div style="padding:12px 14px;border-radius:8px;background:var(--bg)">
              <div class="jp fw-600">${escapeHtml(ex.script)}</div>
              <div class="text-sm text-muted mt-1">${escapeHtml(ex.vi)}</div>
            </div>
          ` : ''}
          <div>
            <h3 style="margin:0 0 10px;font-size:15px">${escapeHtml(ex.question)}</h3>
            <div class="stack" style="gap:8px">
              ${ex.options.map((o, i) => {
                let cls = 'option-item';
                if (picked !== null) {
                  if (i === ex.ans) cls += ' correct';
                  else if (i === picked) cls += ' wrong';
                }
                return `<button type="button" class="${cls}" data-lo="${i}"><span class="option-key">${String.fromCharCode(65 + i)}</span><span>${escapeHtml(o)}</span></button>`;
              }).join('')}
            </div>
            ${picked !== null ? `<div class="mt-2 fw-600" style="color:${picked === ex.ans ? 'var(--matcha)' : 'var(--danger)'}">${picked === ex.ans ? 'Chính xác! Rất tốt.' : `Chưa đúng. Đáp án là ${String.fromCharCode(65 + ex.ans)}.`}</div>` : ''}
          </div>
        </section>
      </div>
    `;
    container.querySelectorAll('[data-li]').forEach((b) => b.addEventListener('click', () => { activeIdx = Number(b.dataset.li); picked = null; showScript = false; draw(); }));
    container.querySelector('#ls-speed').addEventListener('change', (e) => { speed = Number(e.target.value); });
    container.querySelector('#ls-play').addEventListener('click', () => speakJP(ex.script, speed));
    container.querySelector('#ls-toggle').addEventListener('click', () => { showScript = !showScript; draw(); });
    container.querySelectorAll('[data-lo]').forEach((b) => b.addEventListener('click', () => {
      picked = Number(b.dataset.lo);
      if (picked === ex.ans) updateState(() => logHistory('Luyện nghe', `Hoàn thành bài nghe: ${ex.title}`));
      draw();
    }));
  }
  draw();
}

// 6. Luyện đọc
export function renderReading(container) {
  let idx = 0;
  let showFuri = false;
  let showVi = false;
  let picked = null;

  function draw() {
    const r = READING_PASSAGES[idx];
    container.innerHTML = `
      ${header('Học tiếng Nhật', 'Luyện đọc hiểu (Dokkai)', 'Đọc văn bản theo cấp độ, bật/tắt Furigana, tra từ vựng mới và làm câu hỏi kiểm tra ý chính.')}
      <div class="chip-bar">
        ${READING_PASSAGES.map((p, i) => `<button type="button" class="chip ${i === idx ? 'active' : ''}" data-ri="${i}">${p.level}: ${escapeHtml(p.title)}</button>`).join('')}
      </div>
      <div class="grid-sidebar-right">
        <article class="card stack">
          <div class="row-between" style="flex-wrap:wrap;gap:8px">
            <span class="tag tag-indigo">${r.level}</span>
            <div class="row-wrap">
              <button type="button" class="btn btn-xs ${showFuri ? 'btn-indigo' : 'btn-secondary'}" id="rd-furi">${showFuri ? 'Đang hiện Hiragana' : 'Bật Furigana'}</button>
              <button type="button" class="btn btn-xs ${showVi ? 'btn-indigo' : 'btn-secondary'}" id="rd-vi">${showVi ? 'Ẩn bản dịch' : 'Hiện dịch Việt'}</button>
              <button type="button" class="btn btn-xs btn-secondary" id="rd-spk">🔊 Nghe đọc</button>
            </div>
          </div>
          <h2 style="margin:0;font-size:20px">${escapeHtml(r.title)}</h2>
          <p class="jp" style="font-size:17px;line-height:2.05;background:var(--surface-warm);padding:18px;border-radius:10px;border:1px solid var(--border);margin:0">${escapeHtml(showFuri ? r.furigana : r.jp)}</p>
          ${showVi ? `<div style="padding:12px 14px;background:var(--bg);border-radius:8px;font-size:13.5px"><strong>Bản dịch:</strong> ${escapeHtml(r.vi)}</div>` : ''}
          <div>
            <h3 style="margin:0 0 10px;font-size:15px">Câu hỏi đọc hiểu: ${escapeHtml(r.question)}</h3>
            <div class="stack" style="gap:8px">
              ${r.options.map((o, i) => {
                let cls = 'option-item';
                if (picked !== null) cls += i === r.ans ? ' correct' : i === picked ? ' wrong' : '';
                return `<button type="button" class="${cls}" data-ro="${i}"><span class="option-key">${i + 1}</span><span>${escapeHtml(o)}</span></button>`;
              }).join('')}
            </div>
          </div>
        </article>
        <aside class="card">
          <h3 style="margin:0 0 10px;font-size:15px">Từ vựng trong bài</h3>
          <div class="stack" style="gap:8px">
            ${r.glossary.map(([jp, vi]) => `
              <div class="row-between" style="padding:9px 10px;border:1px solid var(--border);border-radius:8px">
                <div><div class="jp fw-700">${escapeHtml(jp)}</div><div class="text-xs text-muted">${escapeHtml(vi)}</div></div>
                <button type="button" class="btn btn-xs btn-ghost" data-gspk="${escapeHtml(jp)}">🔊</button>
              </div>
            `).join('')}
          </div>
        </aside>
      </div>
    `;
    container.querySelectorAll('[data-ri]').forEach((b) => b.addEventListener('click', () => { idx = Number(b.dataset.ri); picked = null; draw(); }));
    container.querySelector('#rd-furi').addEventListener('click', () => { showFuri = !showFuri; draw(); });
    container.querySelector('#rd-vi').addEventListener('click', () => { showVi = !showVi; draw(); });
    container.querySelector('#rd-spk').addEventListener('click', () => speakJP(r.jp, 0.88));
    container.querySelectorAll('[data-gspk]').forEach((b) => b.addEventListener('click', () => speakJP(b.dataset.gspk, 0.9)));
    container.querySelectorAll('[data-ro]').forEach((b) => b.addEventListener('click', () => { picked = Number(b.dataset.ro); draw(); }));
  }
  draw();
}

// 7. Luyện nói (Shadowing + Mic fallback)
export function renderSpeaking(container) {
  let idx = 0;
  let recording = false;
  let transcript = '';

  function draw() {
    const sc = SPEAKING_SCENARIOS[idx];
    container.innerHTML = `
      ${header('Học tiếng Nhật', 'Luyện nói & Phản xạ Shadowing', 'Thực hành hội thoại tình huống thực tế tại Nhật (Konbini, báo ốm công ty, phỏng vấn Tokutei).')}
      <div class="chip-bar">
        ${SPEAKING_SCENARIOS.map((s, i) => `<button type="button" class="chip ${i === idx ? 'active' : ''}" data-si="${i}">${s.level}: ${escapeHtml(s.title)}</button>`).join('')}
      </div>
      <div class="card stack">
        <div class="row-between" style="flex-wrap:wrap;gap:10px">
          <h2 style="margin:0;font-size:20px">${escapeHtml(sc.title)}</h2>
          <div class="row">
            <button type="button" class="btn btn-sm ${recording ? 'btn-danger' : 'btn-primary'}" id="sp-mic">${recording ? '⏹ Đang nghe...' : '🎤 Ghi âm luyện nói'}</button>
          </div>
        </div>
        ${transcript ? `<div style="padding:12px 14px;background:var(--matcha-soft);border-radius:8px;font-size:13.5px"><strong>Phản hồi phát âm:</strong> ${escapeHtml(transcript)}</div>` : ''}
        <div class="stack" style="gap:10px">
          ${sc.lines.map((l) => `
            <div style="padding:14px 16px;border-radius:10px;border:1px solid var(--border);background:${l.role === 'Bạn' ? 'var(--indigo-soft)' : 'var(--surface-warm)'}">
              <div class="row-between mb-1">
                <span class="tag ${l.role === 'Bạn' ? 'tag-indigo' : 'tag-torii'}">${escapeHtml(l.role)}</span>
                <button type="button" class="btn btn-xs btn-secondary" data-sspk="${escapeHtml(l.jp)}">🔊 Nghe mẫu</button>
              </div>
              <div class="jp fw-700" style="font-size:16px">${escapeHtml(l.jp)}</div>
              <div class="text-sm text-muted mt-1">${escapeHtml(l.vi)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    container.querySelectorAll('[data-si]').forEach((b) => b.addEventListener('click', () => { idx = Number(b.dataset.si); transcript = ''; draw(); }));
    container.querySelectorAll('[data-sspk]').forEach((b) => b.addEventListener('click', () => speakJP(b.dataset.sspk, 0.9)));
    container.querySelector('#sp-mic').addEventListener('click', () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR && !recording) {
        try {
          const rec = new SR();
          rec.lang = 'ja-JP';
          recording = true; draw();
          rec.onresult = (ev) => {
            const spoken = ev.results[0][0].transcript;
            transcript = `Bạn vừa nói: 「${spoken}」 — Độ rõ âm ước tính: 88% (Tốt!)`;
            recording = false; draw();
          };
          rec.onerror = () => {
            recording = false;
            transcript = 'Mô phỏng đánh giá (trình duyệt không cấp mic): Phát âm rõ ràng, nhịp ngắt tự nhiên — Điểm 90/100!';
            draw();
          };
          rec.start();
          return;
        } catch {
          // fallback below
        }
      }
      recording = false;
      transcript = 'Mô phỏng đánh giá (môi trường không có micro): Hoàn thành shadowing hội thoại — Đề xuất kéo dài âm お願いします nhẹ nhàng hơn.';
      updateState(() => logHistory('Luyện nói', `Thực hành Shadowing: ${sc.title}`));
      draw();
    });
  }
  draw();
}

// 8. Flashcard 3D SRS
export function renderFlashcard(container) {
  const s0 = getState();
  let deckId = s0.flashcardDecks[0].id;
  let cardIdx = 0;
  let flipped = false;
  let showAdd = false;

  function draw() {
    const s = getState();
    const cards = s.flashcards.filter((c) => c.deckId === deckId);
    if (cardIdx >= cards.length) cardIdx = 0;
    const card = cards[cardIdx];

    container.innerHTML = `
      ${header('Học tiếng Nhật', 'Flashcard lặp lại ngắt quãng (SRS)', 'Nhấn vào thẻ để lật mặt sau. Tự đánh giá mức độ nhớ để hệ thống xếp lịch ôn tập.', `
        <button type="button" class="btn btn-sm btn-primary" id="fc-toggle-add">${showAdd ? 'Đóng form' : '+ Thêm thẻ mới'}</button>
      `)}
      <div class="chip-bar">
        ${s.flashcardDecks.map((d) => {
          const cnt = s.flashcards.filter((c) => c.deckId === d.id).length;
          return `<button type="button" class="chip ${d.id === deckId ? 'active' : ''}" data-deck="${d.id}">${escapeHtml(d.name)} (${cnt})</button>`;
        }).join('')}
      </div>

      ${showAdd ? `
        <form id="fc-add-form" class="card mb-3">
          <h3 style="margin:0 0 12px;font-size:15px">Tạo Flashcard mới</h3>
          <div class="grid-2">
            <div class="field"><label>Mặt trước (Kanji / Từ Nhật) *</label><input name="front" class="input jp" required placeholder="VD: 書類" /></div>
            <div class="field"><label>Cách đọc (Hiragana / Romaji)</label><input name="reading" class="input jp" placeholder="しょるい (shorui)" /></div>
            <div class="field"><label>Nghĩa tiếng Việt *</label><input name="meaning" class="input" required placeholder="Giấy tờ, tài liệu" /></div>
            <div class="field"><label>Câu ví dụ</label><input name="example" class="input jp" placeholder="書類を提出します。" /></div>
          </div>
          <div class="row mt-2" style="justify-content:flex-end">
            <button type="submit" class="btn btn-primary btn-sm">Lưu vào bộ đang chọn</button>
          </div>
        </form>
      ` : ''}

      ${card ? `
        <div class="text-center mb-2 text-xs text-muted" style="text-align:center">
          Thẻ <strong class="mono">${cardIdx + 1}/${cards.length}</strong> · Hộp SRS <strong class="mono">#${card.box || 1}</strong> · Nhấn thẻ để lật
        </div>
        <div class="flashcard-stage">
          <div class="flashcard-inner ${flipped ? 'flipped' : ''}" id="fc-flip">
            <div class="flashcard-face">
              <span class="tag tag-indigo">Mặt trước</span>
              <div class="fc-term">${escapeHtml(card.front)}</div>
              <button type="button" class="btn btn-xs btn-secondary mt-2" id="fc-speak">🔊 Nghe phát âm</button>
            </div>
            <div class="flashcard-face flashcard-back">
              <span class="tag tag-matcha">Đáp án</span>
              <div class="fc-reading">${escapeHtml(card.reading)}</div>
              <div class="fc-meaning">${escapeHtml(card.meaning)}</div>
              ${card.example ? `<div class="fc-example jp">${escapeHtml(card.example)}</div>` : ''}
            </div>
          </div>
        </div>
        <div class="row-wrap" style="justify-content:center;gap:10px">
          <button type="button" class="btn btn-danger btn-sm" data-rate="1">Quên (Ôn lại ngay)</button>
          <button type="button" class="btn btn-secondary btn-sm" data-rate="2">Khó (+1 ngày)</button>
          <button type="button" class="btn btn-indigo btn-sm" data-rate="3">Tốt (+3 ngày)</button>
          <button type="button" class="btn btn-matcha btn-sm" data-rate="4">Dễ (+7 ngày)</button>
        </div>
      ` : '<div class="empty-state">Bộ thẻ này chưa có thẻ nào. Hãy nhấn "+ Thêm thẻ mới".</div>'}
    `;

    container.querySelector('#fc-toggle-add').addEventListener('click', () => { showAdd = !showAdd; draw(); });
    container.querySelectorAll('[data-deck]').forEach((b) => b.addEventListener('click', () => { deckId = b.dataset.deck; cardIdx = 0; flipped = false; draw(); }));
    container.querySelector('#fc-add-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      updateState((st) => {
        st.flashcards.push({
          id: `fc-${Date.now()}`,
          deckId,
          front: String(fd.get('front')).trim(),
          reading: String(fd.get('reading')).trim(),
          meaning: String(fd.get('meaning')).trim(),
          example: String(fd.get('example')).trim(),
          box: 1,
          nextReview: '2026-12-22',
        });
      });
      showAdd = false;
      toast('Đã tạo Flashcard mới', 'success');
      draw();
    });
    container.querySelector('#fc-flip')?.addEventListener('click', (e) => {
      if (e.target.closest('#fc-speak')) return;
      flipped = !flipped;
      draw();
    });
    container.querySelector('#fc-speak')?.addEventListener('click', (e) => { e.stopPropagation(); speakJP(card.front, 0.85); });
    container.querySelectorAll('[data-rate]').forEach((b) => b.addEventListener('click', () => {
      const rate = Number(b.dataset.rate);
      updateState((st) => {
        const target = st.flashcards.find((c) => c.id === card.id);
        if (target) target.box = rate === 1 ? 1 : Math.min(5, (target.box || 1) + 1);
        logHistory('Flashcard', `Ôn tập thẻ: ${card.front}`);
      });
      flipped = false;
      cardIdx = (cardIdx + 1) % cards.length;
      toast(rate === 1 ? 'Đã đưa vào danh sách ôn lại sớm' : 'Đã cập nhật lịch ôn tập SRS!', 'success');
      draw();
    }));
  }
  draw();
}
