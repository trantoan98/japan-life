// Views: JAPAN ACADEMY (7 sub-modules)
import { getState, updateState, escapeHtml, formatVND, toast, openModal, addToCart, logHistory, openPrintableDoc } from '../store.js';
import { PDF_RESOURCES } from '../data/academy.js';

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

// 1. Video bài giảng
export function renderVideos(container, _navigate, params = {}) {
  const s0 = getState();
  const visible = s0.videos.filter((v) => v.status === 'Hiển thị');
  let activeId = params.videoId || visible[0]?.id;
  let slideIdx = 0;
  let playing = false;
  let timer = null;

  function stopPlay() { if (timer) { clearInterval(timer); timer = null; } playing = false; }

  function draw() {
    const s = getState();
    const list = s.videos.filter((v) => v.status === 'Hiển thị');
    const vid = list.find((v) => v.id === activeId) || list[0];
    if (!vid) { container.innerHTML = '<div class="empty-state">Chưa có video nào được xuất bản.</div>'; return; }
    const slides = vid.slides && vid.slides.length ? vid.slides : [{ jp: vid.title, vi: vid.transcript || 'Bài giảng Japan Academy' }];
    if (slideIdx >= slides.length) slideIdx = 0;
    const curSlide = slides[slideIdx];
    const course = s.courses.find((c) => c.id === vid.courseId);
    const done = s.completedVideos.includes(vid.id);
    const pct = Math.round(((slideIdx + 1) / slides.length) * 100);

    container.innerHTML = `
      ${header('Japan Academy', 'Video bài giảng', 'Trình phát bài giảng theo từng slide kiến thức, ghi chú nhanh và đánh dấu hoàn thành khóa học.')}
      <div class="grid-sidebar-right">
        <div class="stack">
          <div class="video-stage">
            <div class="row-between text-xs" style="opacity:0.8">
              <span>${escapeHtml(course?.title || 'Japan Academy')}</span>
              <span class="mono">Slide ${slideIdx + 1}/${slides.length} · ${escapeHtml(vid.duration)}</span>
            </div>
            <div class="video-stage-slide">
              <div class="video-slide-jp">${escapeHtml(curSlide.jp)}</div>
              <div class="video-slide-sub">${escapeHtml(curSlide.vi)}</div>
            </div>
            <div class="video-controls">
              <button type="button" class="btn btn-xs btn-primary" id="vid-play">${playing ? '❚❚ Tạm dừng' : '▶ Phát slide'}</button>
              <button type="button" class="btn btn-xs btn-ghost" style="color:#fff" id="vid-prev">⟨</button>
              <div class="video-scrubber" id="vid-scrub"><div class="video-scrubber-fill" style="width:${pct}%"></div></div>
              <button type="button" class="btn btn-xs btn-ghost" style="color:#fff" id="vid-next">⟩</button>
            </div>
          </div>
          <div class="card">
            <div class="row-between mb-2" style="flex-wrap:wrap;gap:10px">
              <div>
                <h2 style="margin:0;font-size:19px">${escapeHtml(vid.title)}</h2>
                <div class="text-xs text-muted mt-1">${vid.views.toLocaleString()} lượt xem · ${escapeHtml(course?.instructor || 'Japan Academy')}</div>
              </div>
              <button type="button" class="btn btn-sm ${done ? 'btn-matcha' : 'btn-indigo'}" id="vid-complete">${done ? '✓ Đã hoàn thành' : 'Đánh dấu hoàn thành'}</button>
            </div>
            <hr class="divider" style="margin:12px 0"/>
            <div class="text-xs fw-700 text-muted mb-1">NỘI DUNG BÀI GIẢNG</div>
            <p class="text-sm" style="margin:0;color:var(--ink-secondary)">${escapeHtml(vid.transcript || 'Bài giảng hướng dẫn trực quan từng ví dụ thực tế.')}</p>
          </div>
        </div>
        <aside class="card card-compact stack" style="gap:8px">
          <div class="text-xs fw-700 text-muted" style="padding:4px 6px">DANH SÁCH BÀI GIẢNG (${list.length})</div>
          ${list.map((v) => {
            const isAct = v.id === vid.id;
            const isDone = s.completedVideos.includes(v.id);
            return `
              <button type="button" class="btn btn-ghost" style="justify-content:space-between;text-align:left;white-space:normal;padding:10px;background:${isAct ? 'var(--indigo-soft)' : 'transparent'}" data-vid="${v.id}">
                <div>
                  <div class="fw-600 text-sm">${isDone ? '✓ ' : ''}${escapeHtml(v.title)}</div>
                  <div class="text-xs text-muted mono mt-1">${escapeHtml(v.duration)}</div>
                </div>
              </button>
            `;
          }).join('')}
        </aside>
      </div>
    `;

    container.querySelectorAll('[data-vid]').forEach((b) => b.addEventListener('click', () => { stopPlay(); activeId = b.dataset.vid; slideIdx = 0; draw(); }));
    container.querySelector('#vid-prev').addEventListener('click', () => { slideIdx = (slideIdx - 1 + slides.length) % slides.length; draw(); });
    container.querySelector('#vid-next').addEventListener('click', () => { slideIdx = (slideIdx + 1) % slides.length; draw(); });
    container.querySelector('#vid-play').addEventListener('click', () => {
      if (playing) stopPlay();
      else {
        playing = true;
        timer = setInterval(() => {
          slideIdx = (slideIdx + 1) % slides.length;
          if (!container.querySelector('#vid-play')) { stopPlay(); return; }
          draw();
        }, 3200);
      }
      draw();
    });
    container.querySelector('#vid-complete').addEventListener('click', () => {
      updateState((st) => {
        if (st.completedVideos.includes(vid.id)) st.completedVideos = st.completedVideos.filter((x) => x !== vid.id);
        else { st.completedVideos.push(vid.id); logHistory('Video bài giảng', `Hoàn thành: ${vid.title}`); }
      });
      toast(done ? 'Đã bỏ đánh dấu' : 'Tuyệt vời! Đã ghi nhận hoàn thành bài học', 'success');
      draw();
    });
  }
  draw();
}

// 2. Khóa học
export function renderCourses(container, navigate) {
  let activeCat = 'Tất cả';
  function draw() {
    const s = getState();
    const cats = ['Tất cả', ...new Set(s.courses.map((c) => c.category))];
    const list = s.courses.filter((c) => activeCat === 'Tất cả' || c.category === activeCat);

    container.innerHTML = `
      ${header('Japan Academy', 'Danh mục khóa học', 'Khóa học bài bản từ JLPT N5 đến N2, JFT-Basic A2 và Tokutei Ginou cập nhật mới nhất 2026.')}
      <div class="chip-bar">
        ${cats.map((c) => `<button type="button" class="chip ${c === activeCat ? 'active' : ''}" data-ccat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
      </div>
      <div class="grid-3">
        ${list.map((c) => {
          const owned = s.enrolledCourses.includes(c.id);
          return `
            <article class="card card-compact card-hover course-card">
              <img class="course-thumb" src="${escapeHtml(c.thumb)}" alt="${escapeHtml(c.title)}" />
              <div class="row-between mb-1">
                <span class="tag tag-indigo">${escapeHtml(c.category)}</span>
                <span class="text-xs text-muted">${escapeHtml(c.level)} · ${c.lessons} bài · ${c.hours}h</span>
              </div>
              <h3 style="margin:6px 0 6px;font-size:15.5px;line-height:1.35">${escapeHtml(c.title)}</h3>
              <div class="text-xs text-muted mb-2">${escapeHtml(c.instructor)} · ${c.students.toLocaleString()} học viên</div>
              <p class="text-xs" style="color:var(--ink-secondary);margin:0 0 12px">${escapeHtml(c.desc)}</p>
              <div class="course-card-footer">
                <strong class="mono" style="color:${c.price === 0 ? 'var(--matcha)' : 'var(--ink)'}">${formatVND(c.price)}</strong>
                <div class="row" style="gap:6px">
                  <button type="button" class="btn btn-xs btn-secondary" data-syl="${c.id}">Lộ trình</button>
                  ${owned
                    ? `<button type="button" class="btn btn-xs btn-matcha" data-open="${c.id}">Vào học</button>`
                    : c.price === 0
                      ? `<button type="button" class="btn btn-xs btn-primary" data-free="${c.id}">Đăng ký</button>`
                      : `<button type="button" class="btn btn-xs btn-primary" data-buy="${c.id}">+ Giỏ</button>`
                  }
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    container.querySelectorAll('[data-ccat]').forEach((b) => b.addEventListener('click', () => { activeCat = b.dataset.ccat; draw(); }));
    container.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => navigate('academy-videos')));
    container.querySelectorAll('[data-free]').forEach((b) => b.addEventListener('click', () => {
      const c = s.courses.find((x) => x.id === b.dataset.free);
      updateState((st) => {
        if (!st.enrolledCourses.includes(c.id)) st.enrolledCourses.push(c.id);
        logHistory('Khóa học', `Đăng ký khóa miễn phí: ${c.title}`);
      });
      toast(`Đã đăng ký "${c.title}"!`, 'success');
      draw();
    }));
    container.querySelectorAll('[data-buy]').forEach((b) => b.addEventListener('click', () => {
      const c = s.courses.find((x) => x.id === b.dataset.buy);
      addToCart({ type: 'course', id: c.id, title: c.title, price: c.price });
    }));
    container.querySelectorAll('[data-syl]').forEach((b) => b.addEventListener('click', () => {
      const c = s.courses.find((x) => x.id === b.dataset.syl);
      openModal({
        title: c.title,
        bodyHtml: `
          <div class="row-wrap mb-2"><span class="tag tag-indigo">${escapeHtml(c.category)}</span><span class="tag">${escapeHtml(c.level)}</span><span class="tag">${c.lessons} bài giảng</span></div>
          <p class="text-sm">${escapeHtml(c.desc)}</p>
          <h3 style="font-size:14px;margin:14px 0 8px">Đề cương khóa học</h3>
          <ol style="padding-left:20px;margin:0" class="stack">
            ${(c.syllabus || ['Phần tổng quan & mục tiêu', 'Lý thuyết trọng tâm & bài tập', 'Đề thi thử & giải đáp']).map((item) => `<li class="text-sm">${escapeHtml(item)}</li>`).join('')}
          </ol>
        `,
      });
    }));
  }
  draw();
}

// Reusable Interactive Exam Runner for JLPT / JFT-Basic / Tokutei / Paid Exams
function renderExamHub(container, navigate, { type, eyebrow, title, subtitle, isPaidView = false }) {
  let activeExam = null;
  let qIdx = 0;
  let answers = {};
  let flagged = new Set();
  let submitted = false;
  let secsLeft = 0;
  let timer = null;

  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  function startExam(ex) {
    stopTimer();
    activeExam = ex;
    qIdx = 0;
    answers = {};
    flagged = new Set();
    submitted = false;
    secsLeft = (ex.durationMin || 15) * 60;
    timer = setInterval(() => {
      secsLeft = Math.max(0, secsLeft - 1);
      const clock = container.querySelector('#ex-clock');
      if (!clock) { stopTimer(); return; }
      clock.textContent = `${String(Math.floor(secsLeft / 60)).padStart(2, '0')}:${String(secsLeft % 60).padStart(2, '0')}`;
      if (secsLeft === 0) finishExam();
    }, 1000);
    draw();
  }

  function finishExam() {
    stopTimer();
    if (submitted || !activeExam) return;
    submitted = true;
    const total = activeExam.questions.length;
    let score = 0;
    activeExam.questions.forEach((q, i) => { if (answers[i] === q.ans) score++; });
    const pct = Math.round((score / total) * 100);
    const scaled = activeExam.type === 'JFT-Basic' ? Math.round(pct * 2.5) : undefined;
    const passed = activeExam.type === 'JFT-Basic' ? scaled >= 200 : pct >= 60;
    const usedSec = (activeExam.durationMin || 15) * 60 - secsLeft;

    updateState((st) => {
      st.examResults.unshift({
        id: `res-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        examId: activeExam.id,
        title: activeExam.title,
        type: activeExam.type,
        score, total, pct, scaled, passed, timeSec: usedSec,
      });
      logHistory('Thi thử', `Nộp bài: ${activeExam.title} (${pct}% — ${passed ? 'ĐỖ' : 'CHƯA ĐẠT'})`);
    });
    draw();
  }

  function draw() {
    const s = getState();
    const exams = s.exams.filter((e) => isPaidView ? e.paid : e.type === type);

    if (activeExam) {
      const qs = activeExam.questions;
      const cur = qs[qIdx];
      const mm = String(Math.floor(secsLeft / 60)).padStart(2, '0');
      const ss = String(secsLeft % 60).padStart(2, '0');

      if (submitted) {
        const score = qs.reduce((acc, q, i) => acc + (answers[i] === q.ans ? 1 : 0), 0);
        const pct = Math.round((score / qs.length) * 100);
        const scaled = activeExam.type === 'JFT-Basic' ? Math.round(pct * 2.5) : null;
        const passed = scaled !== null ? scaled >= 200 : pct >= 60;
        container.innerHTML = `
          ${header(eyebrow, `Kết quả: ${escapeHtml(activeExam.title)}`, 'Kết quả đã được lưu tự động vào mục Tài khoản → Kết quả thi.', `
            <button type="button" class="btn btn-secondary btn-sm" id="ex-back">← Chọn đề khác</button>
            <button type="button" class="btn btn-indigo btn-sm" id="ex-history">Xem lịch sử thi</button>
          `)}
          <div class="card mb-3" style="text-align:center">
            <span class="tag ${passed ? 'tag-matcha' : 'tag-danger'}" style="font-size:13px;padding:5px 14px">${passed ? 'CHÚC MỪNG — ĐẠT CHUẨN' : 'CẦN ÔN TẬP THÊM'}</span>
            <div style="font-size:44px;font-weight:800;margin:10px 0 4px" class="mono">${scaled !== null ? `${scaled}/250` : `${score}/${qs.length}`}</div>
            <div class="text-sm text-muted">Tỷ lệ chính xác: <strong>${pct}%</strong></div>
          </div>
          <div class="stack">
            ${qs.map((q, i) => {
              const ok = answers[i] === q.ans;
              return `
                <div class="card card-compact">
                  <div class="row-between mb-1">
                    <strong>Câu ${i + 1}</strong>
                    <span class="tag ${ok ? 'tag-matcha' : 'tag-danger'}">${ok ? 'Đúng' : 'Sai'}</span>
                  </div>
                  <div class="jp fw-600 mb-1">${escapeHtml(q.q)}</div>
                  <div class="text-sm">Đáp án đúng: <strong style="color:var(--matcha)">${escapeHtml(q.options[q.ans])}</strong> ${answers[i] !== undefined && !ok ? `· Bạn chọn: <span style="color:var(--danger)">${escapeHtml(q.options[answers[i]])}</span>` : ''}</div>
                  <div class="text-xs text-muted mt-1">Giải thích: ${escapeHtml(q.exp || 'Xem lại từ vựng và cấu trúc ngữ pháp liên quan.')}</div>
                </div>
              `;
            }).join('')}
          </div>
        `;
        container.querySelector('#ex-back').addEventListener('click', () => { activeExam = null; draw(); });
        container.querySelector('#ex-history').addEventListener('click', () => navigate('account-results'));
        return;
      }

      container.innerHTML = `
        <div class="row-between mb-3" style="flex-wrap:wrap;gap:12px">
          <div>
            <button type="button" class="btn btn-ghost btn-xs mb-1" id="ex-quit">← Thoát bài thi</button>
            <h1 class="page-title" style="font-size:21px">${escapeHtml(activeExam.title)}</h1>
          </div>
          <div class="row">
            <span class="tag tag-torii mono" style="font-size:15px;padding:6px 12px" id="ex-clock">⏱ ${mm}:${ss}</span>
            <button type="button" class="btn btn-primary btn-sm" id="ex-submit">Nộp bài</button>
          </div>
        </div>
        <div class="grid-sidebar-right">
          <section class="card stack">
            <div class="row-between">
              <span class="tag tag-indigo mono">Câu ${qIdx + 1} / ${qs.length}</span>
              <button type="button" class="btn btn-xs ${flagged.has(qIdx) ? 'btn-primary' : 'btn-secondary'}" id="ex-flag">${flagged.has(qIdx) ? '⚑ Đã gắn cờ' : '⚐ Gắn cờ xem lại'}</button>
            </div>
            <div class="jp fw-600" style="font-size:18px;line-height:1.6">${escapeHtml(cur.q)}</div>
            <div class="stack" style="gap:9px">
              ${cur.options.map((opt, oi) => `
                <button type="button" class="option-item ${answers[qIdx] === oi ? 'selected' : ''}" data-pick="${oi}">
                  <span class="option-key">${String.fromCharCode(65 + oi)}</span>
                  <span class="jp">${escapeHtml(opt)}</span>
                </button>
              `).join('')}
            </div>
            <div class="row-between mt-1">
              <button type="button" class="btn btn-secondary btn-sm" id="ex-prev" ${qIdx === 0 ? 'disabled' : ''}>← Câu trước</button>
              <button type="button" class="btn btn-indigo btn-sm" id="ex-next" ${qIdx === qs.length - 1 ? 'disabled' : ''}>Câu tiếp →</button>
            </div>
          </section>
          <aside class="card">
            <div class="text-xs fw-700 text-muted mb-2">DANH SÁCH CÂU HỎI</div>
            <div class="exam-palette">
              ${qs.map((_, i) => {
                const cls = ['exam-q-btn', i === qIdx ? 'current' : '', answers[i] !== undefined ? 'answered' : '', flagged.has(i) ? 'flagged' : ''].join(' ');
                return `<button type="button" class="${cls}" data-jump="${i}">${i + 1}</button>`;
              }).join('')}
            </div>
            <div class="text-xs text-muted mt-3">Đã trả lời: <strong class="mono">${Object.keys(answers).length}/${qs.length}</strong></div>
          </aside>
        </div>
      `;

      container.querySelector('#ex-quit').addEventListener('click', () => { stopTimer(); activeExam = null; draw(); });
      container.querySelector('#ex-submit').addEventListener('click', finishExam);
      container.querySelector('#ex-flag').addEventListener('click', () => {
        if (flagged.has(qIdx)) flagged.delete(qIdx); else flagged.add(qIdx);
        draw();
      });
      container.querySelector('#ex-prev').addEventListener('click', () => { if (qIdx > 0) { qIdx--; draw(); } });
      container.querySelector('#ex-next').addEventListener('click', () => { if (qIdx < qs.length - 1) { qIdx++; draw(); } });
      container.querySelectorAll('[data-jump]').forEach((b) => b.addEventListener('click', () => { qIdx = Number(b.dataset.jump); draw(); }));
      container.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => { answers[qIdx] = Number(b.dataset.pick); draw(); }));
      return;
    }

    container.innerHTML = `
      ${header(eyebrow, title, subtitle)}
      <div class="grid-2">
        ${exams.length ? exams.map((ex) => {
          const unlocked = !ex.paid || s.unlockedExams.includes(ex.id);
          return `
            <article class="card card-hover stack">
              <div class="row-between">
                <span class="tag ${ex.paid ? 'tag-amber' : 'tag-indigo'}">${escapeHtml(ex.type)} · ${escapeHtml(ex.level)}</span>
                <span class="mono text-xs text-muted">${ex.durationMin} phút · ${ex.questions.length} câu</span>
              </div>
              <h3 style="margin:0;font-size:17px">${escapeHtml(ex.title)}</h3>
              <div class="row-between mt-1">
                <strong class="mono" style="color:${ex.paid ? 'var(--ink)' : 'var(--matcha)'}">${ex.paid ? (unlocked ? 'Đã mở khóa' : formatVND(ex.price)) : 'Miễn phí'}</strong>
                ${unlocked
                  ? `<button type="button" class="btn btn-primary btn-sm" data-start="${ex.id}">Bắt đầu làm bài →</button>`
                  : `<div class="row" style="gap:6px"><button type="button" class="btn btn-secondary btn-sm" data-preview="${ex.id}">Xem thử</button><button type="button" class="btn btn-primary btn-sm" data-buyex="${ex.id}">Mua gói đề</button></div>`
                }
              </div>
            </article>
          `;
        }).join('') : '<div class="empty-state" style="grid-column:1/-1">Chưa có đề thi cho mục này. Quản trị viên có thể tạo mới trong mục Quản trị → Quản lý đề thi.</div>'}
      </div>
    `;

    container.querySelectorAll('[data-start]').forEach((b) => b.addEventListener('click', () => {
      const ex = exams.find((x) => x.id === b.dataset.start);
      if (ex) startExam(ex);
    }));
    container.querySelectorAll('[data-buyex]').forEach((b) => b.addEventListener('click', () => {
      const ex = exams.find((x) => x.id === b.dataset.buyex);
      if (ex) addToCart({ type: 'exam', id: ex.id, title: ex.title, price: ex.price });
    }));
    container.querySelectorAll('[data-preview]').forEach((b) => b.addEventListener('click', () => {
      const ex = exams.find((x) => x.id === b.dataset.preview);
      const q0 = ex.questions[0];
      openModal({
        title: `Câu hỏi xem trước — ${ex.title}`,
        bodyHtml: `
          <p class="jp fw-600" style="font-size:16px">${escapeHtml(q0.q)}</p>
          <ul style="padding-left:20px">${q0.options.map((o) => `<li class="jp">${escapeHtml(o)}</li>`).join('')}</ul>
          <p class="text-xs text-muted mt-2">Mua gói đề để mở khóa toàn bộ câu hỏi, bộ đếm giờ thi thật và giải thích chi tiết.</p>
        `,
      });
    }));
  }
  draw();
}

export const renderJLPT = (c, n) => renderExamHub(c, n, {
  type: 'JLPT', eyebrow: 'Japan Academy', title: 'Thi thử JLPT',
  subtitle: 'Phòng thi mô phỏng có đếm giờ, đánh dấu câu khó và giải thích chi tiết ngay sau khi nộp bài.',
});

export const renderJFT = (c, n) => renderExamHub(c, n, {
  type: 'JFT-Basic', eyebrow: 'Japan Academy', title: 'Thi thử JFT-Basic A2',
  subtitle: 'Bài thi giao diện CBT quy đổi thang điểm 250 (đạt từ 200 điểm trở lên).',
});

export const renderTokutei = (c, n) => renderExamHub(c, n, {
  type: 'Tokutei Ginou', eyebrow: 'Japan Academy', title: 'Thi thử Tokutei Ginou (Kỹ năng đặc định)',
  subtitle: 'Ôn luyện đề thi lý thuyết HACCP, an toàn vệ sinh & nghiệp vụ sát định dạng OTAFF.',
});

export const renderPaidExams = (c, n) => renderExamHub(c, n, {
  type: 'Paid Exam', isPaidView: true, eyebrow: 'Japan Academy', title: 'Đề thi có trả phí (VIP)',
  subtitle: 'Các bộ đề chọn lọc sát đề thi thật 2026 kèm đáp án giải chi tiết — mở khóa ngay sau thanh toán.',
});

// 7. Tài liệu PDF
export function renderPDFs(container) {
  let cat = 'Tất cả';
  function draw() {
    const cats = ['Tất cả', ...new Set(PDF_RESOURCES.map((p) => p.category))];
    const list = PDF_RESOURCES.filter((p) => cat === 'Tất cả' || p.category === cat);
    container.innerHTML = `
      ${header('Japan Academy', 'Thư viện tài liệu PDF', 'Xem trước nội dung và xuất bản in / lưu tệp PDF sắc nét (đầy đủ chữ Kanji & tiếng Việt).')}
      <div class="chip-bar">
        ${cats.map((c) => `<button type="button" class="chip ${c === cat ? 'active' : ''}" data-pcat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
      </div>
      <div class="grid-3">
        ${list.map((p) => `
          <article class="card card-hover stack">
            <div class="row-between">
              <span class="tag ${p.free ? 'tag-matcha' : 'tag-amber'}">${p.free ? 'Miễn phí' : 'VIP'}</span>
              <span class="mono text-xs text-muted">${p.pages} trang · ${p.size}</span>
            </div>
            <h3 style="margin:0;font-size:15.5px">${escapeHtml(p.title)}</h3>
            <p class="text-xs text-muted" style="margin:0">${escapeHtml(p.preview)}</p>
            <div class="row mt-1" style="margin-top:auto">
              <button type="button" class="btn btn-xs btn-secondary" data-pview="${p.id}">Xem trước</button>
              <button type="button" class="btn btn-xs btn-primary" data-pdl="${p.id}">Xuất / Tải PDF</button>
            </div>
          </article>
        `).join('')}
      </div>
    `;
    container.querySelectorAll('[data-pcat]').forEach((b) => b.addEventListener('click', () => { cat = b.dataset.pcat; draw(); }));
    container.querySelectorAll('[data-pview]').forEach((b) => b.addEventListener('click', () => {
      const p = PDF_RESOURCES.find((x) => x.id === b.dataset.pview);
      openModal({
        title: p.title,
        bodyHtml: `
          <div class="text-xs text-muted mb-2">Chuyên mục: ${escapeHtml(p.category)} · ${p.pages} trang · ${p.size}</div>
          <div style="padding:18px;border:1px solid var(--border);border-radius:10px;background:#fff">
            <h3 style="margin:0 0 8px">${escapeHtml(p.title)}</h3>
            <p class="text-sm">${escapeHtml(p.preview)}</p>
            <hr class="divider"/>
            <div class="text-xs text-muted">Trang 1 (Trích đoạn mẫu)</div>
            <ul class="text-sm" style="padding-left:20px">
              <li>Mục 1: Tổng quan &amp; cách học hiệu quả nhất.</li>
              <li>Mục 2: Bảng tra cứu song ngữ Nhật – Việt rõ ràng.</li>
              <li>Mục 3: Bài tập thực hành tự kiểm tra kèm đáp án.</li>
            </ul>
          </div>
        `,
      });
    }));
    container.querySelectorAll('[data-pdl]').forEach((b) => b.addEventListener('click', () => {
      const p = PDF_RESOURCES.find((x) => x.id === b.dataset.pdl);
      openPrintableDoc(p.title, `<h1>${escapeHtml(p.title)}</h1><p><strong>Chuyên mục:</strong> ${escapeHtml(p.category)} · ${p.pages} trang</p><p>${escapeHtml(p.preview)}</p><h2>Nội dung tóm tắt</h2><ul><li>Tổng hợp trọng tâm theo chuẩn Japan Academy 2026</li><li>Áp dụng trực tiếp cho cuộc sống và kỳ thi tại Nhật Bản</li></ul><p style="margin-top:24px;color:#666">Chọn <strong>Save as PDF / Lưu dưới dạng PDF</strong> trong hộp thoại in để lưu tệp PDF hoàn chỉnh.</p>`);
    }));
  }
  draw();
}
