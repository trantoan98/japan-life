// Views: AI Assistant for Life in Japan (Document OCR Analyzer, Kaiwa Roleplay, Exam Wrong-Answer Explainer)
import {
  getState,
  updateState,
  escapeHtml,
  toast,
  speakJP,
} from '../store.js';
import { getLocale } from '../i18n/index.js';
import { getJSTTodayISO } from '../utils/date.js';
import {
  analyzeJapaneseDocument,
  evaluateKeigo,
  explainWrongAnswer,
} from '../utils/ai.js';

function header(eyebrow, title, subtitle) {
  return `
    <div class="page-header">
      <div>
        <div class="page-eyebrow">${escapeHtml(eyebrow)}</div>
        <h1 class="page-title">${escapeHtml(title)}</h1>
        <p class="page-subtitle">${escapeHtml(subtitle)}</p>
      </div>
    </div>
  `;
}

const DOC_SAMPLES = [
  {
    id: 'tax',
    label: 'Thuế thị dân (住民税)',
    text: '【納税通知書】令和8年度 特別区民税・都民税（住民税）\n第1期 納付金額：32,500円\n納期限：2026年6月30日\n最寄りのコンビニエンスストアでお支払いください。',
  },
  {
    id: 'kokuho',
    label: 'Bảo hiểm y tế (国保)',
    text: '国民健康保険料 納入通知書\nご請求金額：¥14,800\nお支払い期限：2026年7月31日\n社会保険に加入された場合は区役所で脱退手続きをしてください。',
  },
  {
    id: 'visa',
    label: 'Cục XNC (入管)',
    text: '出入国在留管理局 資料提出通知書\n在留期間更新許可申請に関する追加資料（課税証明書・在職証明書）の提出をお願いいたします。\n提出期限：2027年1月15日',
  },
  {
    id: 'util',
    label: 'Hóa đơn điện (電気)',
    text: '東京電力 電気料金請求書\n当月ご請求額：6,420円\n支払期限：2027年1月10日\n口座振替をご利用中のお客様はお手続き不要です。',
  },
];

const KAIWA_SCENARIOS = [
  {
    id: 'konbini',
    icon: '🏪',
    title: 'Nhân viên Konbini',
    rolePrompt: 'いらっしゃいませ！お弁当は温めますか？袋はご利用でしょうか？',
    hint: 'Thử trả lời: はい、温めていただけますか。袋もお願いします。',
    replyPool: [
      'かしこまりました！お箸はおいくつお付けいたしますか？',
      '承知いたしました。お支払いは現金でしょうか、PayPayなどのキャッシュレスでしょうか？',
      'ありがとうございます！レシートはご入用でしょうか？',
    ],
  },
  {
    id: 'baito',
    icon: '🍜',
    title: 'Chủ quán Baito (Phỏng vấn)',
    rolePrompt: '本日は面接にお越しいただきありがとうございます。週に何日くらいシフトに入れますか？',
    hint: 'Thử trả lời: 週に3日、平日の夕方から働くことができます。よろしくお願いいたします。',
    replyPool: [
      'なるほど、ありがとうございます。土日の出勤は可能でしょうか？',
      '接客のご経験はございますか？笑顔で挨拶できれば大丈夫ですよ。',
      'かしこまりました。採用の結果は3日以内にご連絡いたします。',
    ],
  },
  {
    id: 'tokutei',
    icon: '🏭',
    title: 'Nhà tuyển dụng Tokutei Ginou',
    rolePrompt: '特定技能の面接を始めます。日本の職場で一番大切にしていることは何ですか？',
    hint: 'Thử trả lời: 報連相と安全確認を一番大切にしております。一生懸命頑張ります。',
    replyPool: [
      '素晴らしいお考えですね。チームでの作業や残業については問題ございませんか？',
      'よく分かりました。日本語の勉強は毎日どのくらい続けていますか？',
      '本日は貴重なお時間をいただき、誠にありがとうございました。',
    ],
  },
  {
    id: 'doctor',
    icon: '🏥',
    title: 'Bác sĩ khám bệnh',
    rolePrompt: '今日はどうされましたか？いつ頃から、どのような症状がありますか？',
    hint: 'Thử trả lời: 昨日の夜から熱と喉の痛みがあります。薬をいただけますでしょうか。',
    replyPool: [
      '分かりました。現在飲んでいるお薬や、アレルギーはございますか？',
      '熱を測りますね。水分をしっかりとって、今日はゆっくり休んでください。',
      'お薬を処方いたしますので、食後に服用してください。お大事に。',
    ],
  },
];

export function renderAiAssistant(container, _navigate, params = {}) {
  const isEn = getLocale() !== 'vi';
  let tab = params.tab === 'kaiwa' || params.tab === 'exam' ? params.tab : 'doc';
  let docText = '';
  let docImgDataUrl = null;
  let docResult = null;

  let scenarioId = KAIWA_SCENARIOS[0].id;
  let chatLog = [];
  let chatTurn = 0;

  let exQuestion = params.question || '';
  let exUserOpt = params.userOption || '';
  let exCorrectOpt = params.correctOption || '';
  let exExp = params.explanation || '';
  let exAnalysis = exQuestion && exCorrectOpt ? explainWrongAnswer({ question: exQuestion, userOption: exUserOpt, correctOption: exCorrectOpt, explanation: exExp }) : null;

  function initChat(scId) {
    scenarioId = scId;
    const sc = KAIWA_SCENARIOS.find((x) => x.id === scId) || KAIWA_SCENARIOS[0];
    chatTurn = 0;
    chatLog = [{ role: 'ai', text: sc.rolePrompt }];
  }
  initChat(scenarioId);

  function renderDocTab() {
    return `
      <div class="grid-2" style="align-items:start">
        <div class="card stack">
          <h3 style="margin:0;font-size:16px">📷 ${isEn ? 'Upload notice photo or paste Japanese text' : 'Chụp/tải ảnh giấy tờ hoặc dán nội dung tiếng Nhật'}</h3>
          <div class="row" style="gap:8px;flex-wrap:wrap">
            <label class="btn btn-secondary btn-sm" style="cursor:pointer">
              📸 ${isEn ? 'Select Photo' : 'Chọn ảnh thư / hóa đơn'}
              <input id="ai-doc-file" type="file" accept="image/*" capture="environment" class="hidden" />
            </label>
            <span class="text-xs text-muted">${isEn ? 'On-device preview · Works offline' : 'Phân tích ngoại tuyến · Bảo mật dữ liệu trên máy'}</span>
          </div>
          ${docImgDataUrl ? `<img src="${escapeHtml(docImgDataUrl)}" alt="Preview" style="max-height:180px;border-radius:10px;border:1px solid var(--border);object-fit:contain;background:#fff" />` : ''}
          <div class="text-xs text-muted fw-700">${isEn ? 'Try a sample notice:' : 'Thử nhanh giấy tờ mẫu:'}</div>
          <div class="chip-bar" style="margin:0">
            ${DOC_SAMPLES.map((sp) => `<button type="button" class="chip" data-doc-sample="${sp.id}">${escapeHtml(sp.label)}</button>`).join('')}
          </div>
          <textarea id="ai-doc-text" class="textarea jp" rows="6" placeholder="例：納税通知書 納付金額 32,500円 納期限 2026年6月30日...">${escapeHtml(docText)}</textarea>
          <button type="button" class="btn btn-primary" id="ai-doc-analyze">🤖 ${isEn ? 'Analyze Document' : 'Dịch & phân tích giấy tờ'}</button>
        </div>

        <div class="stack">
          ${docResult ? `
            <div class="card stack" style="border-left:4px solid ${docResult.requiresPayment ? 'var(--torii)' : 'var(--matcha)'}">
              <div class="row-between" style="flex-wrap:wrap;gap:8px">
                <h3 style="margin:0;font-size:17px">${escapeHtml(isEn ? docResult.titleEn : docResult.titleVi)}</h3>
                <span class="tag ${docResult.requiresPayment ? 'tag-danger' : 'tag-matcha'}">
                  ${docResult.requiresPayment ? (isEn ? '💳 Payment Required' : '💳 Cần đóng tiền') : (isEn ? '✓ No payment detected' : '✓ Không yêu cầu đóng tiền')}
                </span>
              </div>
              <p class="text-sm" style="margin:0;line-height:1.6">${escapeHtml(docResult.summaryVi)}</p>
              <div class="grid-2" style="gap:10px">
                <div style="padding:10px;border-radius:8px;background:var(--bg);border:1px solid var(--border)">
                  <div class="text-xs text-muted">${isEn ? 'Detected Amounts' : 'Số tiền phát hiện'}</div>
                  <div class="mono fw-700" style="font-size:16px;color:var(--torii)">${docResult.amounts.length ? docResult.amounts.map((a) => `¥${a.toLocaleString('en-US')}`).join(', ') : '—'}</div>
                </div>
                <div style="padding:10px;border-radius:8px;background:var(--bg);border:1px solid var(--border)">
                  <div class="text-xs text-muted">${isEn ? 'Deadlines' : 'Hạn chót (期限)'}</div>
                  <div class="mono fw-700" style="font-size:16px;color:var(--amber)">${docResult.deadlines.length ? escapeHtml(docResult.deadlines.join(', ')) : '—'}</div>
                </div>
              </div>
              ${docResult.actionsVi.length ? `
                <div>
                  <div class="text-xs fw-700 text-muted mb-1">${isEn ? 'What to do next:' : 'Việc bạn cần làm:'}</div>
                  <ul style="margin:0;padding-left:18px;font-size:13.5px;line-height:1.6">
                    ${docResult.actionsVi.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}
                  </ul>
                </div>
              ` : ''}
            </div>
          ` : `
            <div class="card empty-state">
              <div style="font-size:32px;margin-bottom:8px">📄</div>
              <div class="fw-700">${isEn ? 'Paste text or pick a sample notice' : 'Dán chữ Nhật hoặc chọn 1 giấy tờ mẫu'}</div>
              <div class="text-xs text-muted mt-1">${isEn ? 'Instantly extracts deadlines, JPY amounts, and required actions.' : 'Tự động phát hiện hạn chót, số tiền ¥ và hướng dẫn xử lý cụ thể.'}</div>
            </div>
          `}
        </div>
      </div>
    `;
  }

  function renderKaiwaTab() {
    const sc = KAIWA_SCENARIOS.find((x) => x.id === scenarioId) || KAIWA_SCENARIOS[0];
    return `
      <div class="chip-bar" style="margin-bottom:14px">
        ${KAIWA_SCENARIOS.map((item) => `
          <button type="button" class="chip ${item.id === scenarioId ? 'active' : ''}" data-sc="${item.id}">${item.icon} ${escapeHtml(item.title)}</button>
        `).join('')}
      </div>
      <div class="card stack">
        <div class="row-between" style="flex-wrap:wrap;gap:8px">
          <div>
            <h3 style="margin:0;font-size:16px">${sc.icon} ${escapeHtml(sc.title)}</h3>
            <div class="text-xs text-muted mt-1">💡 ${escapeHtml(sc.hint)}</div>
          </div>
          <button type="button" class="btn btn-secondary btn-xs" id="ai-chat-reset">↺ ${isEn ? 'Restart' : 'Làm lại'}</button>
        </div>
        <div class="stack" id="ai-chat-box" style="gap:10px;max-height:360px;overflow-y:auto;padding:12px;border-radius:10px;background:var(--bg);border:1px solid var(--border)">
          ${chatLog.map((m) => `
            <div style="align-self:${m.role === 'user' ? 'flex-end' : 'flex-start'};max-width:85%;padding:10px 12px;border-radius:12px;background:${m.role === 'user' ? 'var(--indigo-soft)' : 'var(--surface)'};border:1px solid var(--border)">
              <div class="row-between" style="gap:8px;margin-bottom:4px">
                <span class="text-xs fw-700">${m.role === 'user' ? (isEn ? 'You' : 'Bạn') : sc.icon}</span>
                ${m.role === 'ai' ? `<button type="button" class="btn btn-xs btn-ghost" data-say="${escapeHtml(m.text)}">🔊</button>` : `<span class="tag ${m.keigo.score >= 80 ? 'tag-matcha' : m.keigo.score >= 60 ? 'tag-indigo' : 'tag-amber'}">Keigo ${m.keigo.score}/100</span>`}
              </div>
              <div class="jp text-sm" style="line-height:1.6">${escapeHtml(m.text)}</div>
              ${m.keigo ? `<div class="text-xs text-muted mt-1">${escapeHtml(m.keigo.feedbackVi)}</div>` : ''}
            </div>
          `).join('')}
        </div>
        <form id="ai-chat-form" class="row" style="gap:8px">
          <input id="ai-chat-input" class="input jp" placeholder="${isEn ? 'Type your Japanese reply…' : 'Nhập câu trả lời bằng tiếng Nhật…'}" style="flex:1" required />
          <button type="submit" class="btn btn-primary btn-sm">${isEn ? 'Send & Score' : 'Gửi & Chấm Keigo'}</button>
        </form>
      </div>
    `;
  }

  function renderExamExplainTab() {
    const results = Array.isArray(getState().examResults) ? getState().examResults.slice(0, 5) : [];
    return `
      <div class="grid-2" style="align-items:start">
        <form id="ai-ex-form" class="card stack">
          <h3 style="margin:0;font-size:16px">📝 ${isEn ? 'Explain a wrong exam answer' : 'Phân tích câu sai trong bài thi thử'}</h3>
          <div class="field">
            <label for="ai-ex-q">${isEn ? 'Question' : 'Câu hỏi'}</label>
            <textarea id="ai-ex-q" class="textarea jp" rows="2" required placeholder="昨日、駅___友達に会いました。">${escapeHtml(exQuestion)}</textarea>
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="ai-ex-u">${isEn ? 'Your answer (wrong)' : 'Đáp án bạn chọn (sai)'}</label>
              <input id="ai-ex-u" class="input jp" value="${escapeHtml(exUserOpt)}" placeholder="に" required />
            </div>
            <div class="field">
              <label for="ai-ex-c">${isEn ? 'Correct answer' : 'Đáp án đúng'}</label>
              <input id="ai-ex-c" class="input jp" value="${escapeHtml(exCorrectOpt)}" placeholder="で" required />
            </div>
          </div>
          <div class="field">
            <label for="ai-ex-note">${isEn ? 'Original explanation (optional)' : 'Giải thích gốc (tùy chọn)'}</label>
            <input id="ai-ex-note" class="input" value="${escapeHtml(exExp)}" placeholder="Hành động gặp bạn diễn ra tại ga dùng trợ từ で" />
          </div>
          <button type="submit" class="btn btn-primary">🤖 ${isEn ? 'Analyze Mistake' : 'Phân tích lỗi sai'}</button>
        </form>

        <div class="stack">
          ${exAnalysis ? `
            <div class="card stack" style="border-left:4px solid var(--indigo)">
              <div class="fw-700">${escapeHtml(exAnalysis.summary)}</div>
              <ul style="margin:0;padding-left:18px;font-size:13.5px;line-height:1.6">
                ${exAnalysis.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
              </ul>
              <button type="button" class="btn btn-secondary btn-sm" id="ai-ex-save-fc">＋ ${isEn ? 'Save correct answer to Flashcard' : 'Lưu câu này vào Flashcard'}</button>
            </div>
          ` : ''}
          <div class="card stack">
            <div class="text-xs fw-700 text-muted">${isEn ? 'Recent exam attempts' : 'Lịch sử thi thử gần đây'} (${results.length})</div>
            ${results.length ? results.map((r) => `
              <div class="row-between text-xs" style="padding:8px 10px;border:1px solid var(--border);border-radius:8px">
                <div><strong>${escapeHtml(r.title)}</strong> <span class="text-muted">(${escapeHtml(r.date)})</span></div>
                <span class="tag ${r.passed ? 'tag-matcha' : 'tag-danger'} mono">${r.pct}%</span>
              </div>
            `).join('') : `<div class="text-xs text-muted">${isEn ? 'Take a mock exam in Japan Academy to track mistakes here.' : 'Hãy làm 1 bài thi thử ở mục Japan Academy để theo dõi tiến độ tại đây.'}</div>`}
          </div>
        </div>
      </div>
    `;
  }

  function draw() {
    container.innerHTML = `
      ${header(
        isEn ? 'Japan Life · AI Assistant' : 'Cuộc sống Nhật · Trợ lý AI',
        isEn ? 'AI Assistant for Japan Life' : 'Trợ lý AI chuyên biệt cho cuộc sống Nhật',
        isEn
          ? 'Analyze Shiyakusho notices, practice Keigo roleplay Kaiwa, and dissect exam mistakes — works offline on-device.'
          : 'Dịch & giải thích giấy tờ hành chính Nhật, luyện phỏng vấn Kaiwa chấm điểm Keigo và phân tích câu sai thi thử.'
      )}
      <div class="chip-bar" style="margin-bottom:16px">
        <button type="button" class="chip ${tab === 'doc' ? 'active' : ''}" data-ai-tab="doc">📄 ${isEn ? 'Notice Analyzer (OCR)' : 'Giấy tờ hành chính (OCR)'}</button>
        <button type="button" class="chip ${tab === 'kaiwa' ? 'active' : ''}" data-ai-tab="kaiwa">🗣️ ${isEn ? 'Kaiwa & Keigo AI' : 'Luyện Kaiwa & Keigo'}</button>
        <button type="button" class="chip ${tab === 'exam' ? 'active' : ''}" data-ai-tab="exam">📝 ${isEn ? 'Exam Mistake Explainer' : 'Giải thích câu sai'}</button>
      </div>
      ${tab === 'doc' ? renderDocTab() : tab === 'kaiwa' ? renderKaiwaTab() : renderExamExplainTab()}
    `;

    container.querySelectorAll('[data-ai-tab]').forEach((b) => b.addEventListener('click', () => {
      tab = b.dataset.aiTab;
      draw();
    }));

    // Doc analyzer events
    container.querySelectorAll('[data-doc-sample]').forEach((b) => b.addEventListener('click', () => {
      const sp = DOC_SAMPLES.find((x) => x.id === b.dataset.docSample);
      if (!sp) return;
      docText = sp.text;
      docResult = analyzeJapaneseDocument(docText);
      draw();
    }));
    container.querySelector('#ai-doc-file')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        docImgDataUrl = String(reader.result || '');
        toast(isEn ? 'Image loaded — paste key Japanese text below for offline analysis.' : 'Đã tải ảnh! Dán dòng chữ chính trên giấy (hoặc chọn mẫu) để phân tích ngay.', 'info');
        draw();
      };
      reader.readAsDataURL(file);
    });
    container.querySelector('#ai-doc-analyze')?.addEventListener('click', () => {
      docText = String(container.querySelector('#ai-doc-text')?.value || '').trim();
      docResult = analyzeJapaneseDocument(docText);
      draw();
    });

    // Kaiwa events
    container.querySelectorAll('[data-sc]').forEach((b) => b.addEventListener('click', () => {
      initChat(b.dataset.sc);
      draw();
    }));
    container.querySelector('#ai-chat-reset')?.addEventListener('click', () => {
      initChat(scenarioId);
      draw();
    });
    container.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => speakJP(b.dataset.say, 0.9)));
    container.querySelector('#ai-chat-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = container.querySelector('#ai-chat-input');
      const text = String(input?.value || '').trim();
      if (!text) return;
      const sc = KAIWA_SCENARIOS.find((x) => x.id === scenarioId) || KAIWA_SCENARIOS[0];
      const keigo = evaluateKeigo(text);
      chatLog.push({ role: 'user', text, keigo });
      const reply = sc.replyPool[chatTurn % sc.replyPool.length];
      chatTurn += 1;
      chatLog.push({ role: 'ai', text: reply });
      draw();
      speakJP(reply, 0.9);
    });

    // Exam explainer events
    container.querySelector('#ai-ex-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      exQuestion = String(container.querySelector('#ai-ex-q')?.value || '').trim();
      exUserOpt = String(container.querySelector('#ai-ex-u')?.value || '').trim();
      exCorrectOpt = String(container.querySelector('#ai-ex-c')?.value || '').trim();
      exExp = String(container.querySelector('#ai-ex-note')?.value || '').trim();
      exAnalysis = explainWrongAnswer({ question: exQuestion, userOption: exUserOpt, correctOption: exCorrectOpt, explanation: exExp });
      draw();
    });
    container.querySelector('#ai-ex-save-fc')?.addEventListener('click', () => {
      if (!exQuestion || !exCorrectOpt) return;
      updateState((st) => {
        const deckId = st.flashcardDecks[0]?.id || 'deck-n5';
        st.flashcards.push({
          id: `fc-ai-${Date.now()}`,
          deckId,
          front: exQuestion,
          reading: '',
          meaning: `${exCorrectOpt}${exExp ? ` — ${exExp}` : ''}`,
          example: `Tránh nhầm với: ${exUserOpt}`,
          box: 1,
          reps: 0,
          intervalDays: 0,
          easeFactor: 2.5,
          lastReview: null,
          nextReview: getJSTTodayISO(),
        });
      });
      toast(isEn ? 'Saved to Flashcards!' : 'Đã lưu vào Flashcard!', 'success');
    });
  }

  draw();
}
