// Views: JAPAN ACADEMY (7 sub-modules)
import {
  getState,
  updateState,
  escapeHtml,
  formatVND,
  toast,
  openModal,
  addToCart,
  recordStudyActivity,
  exportDocument,
  sanitizeLocalAssetPath,
  speakJP,
} from '../store.js';
import { setLeaveGuard } from '../shell.js';
import { t, tData, getLocale } from '../i18n/index.js';
import { getJSTTodayISO } from '../utils/date.js';
import {
  evaluateExamSections,
  inferQuestionSection,
  sanitizeVideoEmbedUrl,
  downloadCertificatePng,
} from '../utils/academy.js';
import {
  getBillingMode,
  hasEntitlement,
  findSkuForItem,
  purchaseProduct,
} from '../services/iap.js';
import { PDF_RESOURCES } from '../data/academy.js';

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

// Slide entries carry `.jp`, so project subtitle fields without `.jp` to avoid
// Japanese locale repeating the main slide headline as the subtitle.
function slideSubtitle(slide) {
  if (!slide) return '';
  return tData(
    {
      sub: slide.vi,
      subEn: slide.en,
      subJa: slide.ja,
      sub_i18n: slide.sub_i18n,
    },
    'sub'
  );
}

function isVideoVisible(v) {
  return v && (v.status === 'Hiển thị' || v.status === 'visible');
}

function grantEntitlement(st, item) {
  if (!item) return;
  if (item.itemType === 'course' && !st.enrolledCourses.includes(item.itemId)) {
    st.enrolledCourses.push(item.itemId);
  } else if (item.itemType === 'exam' && !st.unlockedExams.includes(item.itemId)) {
    st.unlockedExams.push(item.itemId);
  } else if (item.itemType === 'pdf' && !st.unlockedPdfs.includes(item.itemId)) {
    st.unlockedPdfs.push(item.itemId);
  }
}

// 1. Video Lessons
export function renderVideos(container, _navigate, params = {}) {
  const s0 = getState();
  const initialVisible = (Array.isArray(s0.videos) ? s0.videos : []).filter(isVideoVisible);

  let courseFilter = 'ALL';
  let activeId = null;

  if (params.videoId) {
    const matchedVid = initialVisible.find((v) => v.id === params.videoId);
    if (matchedVid) {
      activeId = matchedVid.id;
    }
  } else if (params.courseId) {
    const courseVid = initialVisible.find((v) => v.courseId === params.courseId);
    if (courseVid) {
      courseFilter = params.courseId;
      activeId = courseVid.id;
    }
  }
  if (!activeId) {
    activeId = initialVisible[0]?.id || null;
  }

  let slideIdx = 0;
  let playing = false;
  let timer = null;
  let disposed = false;

  function stopPlay() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    playing = false;
  }

  function draw() {
    const s = getState();
    const allVisible = (Array.isArray(s.videos) ? s.videos : []).filter(isVideoVisible);
    const courseIdsWithVideos = new Set(allVisible.map((v) => v.courseId));
    const filterCourses = (Array.isArray(s.courses) ? s.courses : []).filter((c) => courseIdsWithVideos.has(c.id));

    const list = courseFilter === 'ALL'
      ? allVisible
      : allVisible.filter((v) => v.courseId === courseFilter);

    const filterBarHtml = filterCourses.length > 0 ? `
      <div class="chip-bar">
        <button type="button" class="chip ${courseFilter === 'ALL' ? 'active' : ''}" data-vcourse="ALL">${escapeHtml(t('academy.videos.filterAll'))}</button>
        ${filterCourses.map((c) => `
          <button type="button" class="chip ${courseFilter === c.id ? 'active' : ''}" data-vcourse="${escapeHtml(c.id)}">${escapeHtml(tData(c, 'title'))}</button>
        `).join('')}
      </div>
    ` : '';

    const vid = list.find((v) => v.id === activeId) || list[0];
    if (!vid) {
      stopPlay();
      container.innerHTML = `
        ${header(t('nav.academy'), t('academy.videos.title'), t('academy.videos.subtitle'))}
        ${filterBarHtml}
        <div class="empty-state">${escapeHtml(t('academy.videos.empty'))}</div>
      `;
      container.querySelectorAll('[data-vcourse]').forEach((b) => b.addEventListener('click', () => {
        courseFilter = b.dataset.vcourse;
        activeId = null;
        slideIdx = 0;
        draw();
      }));
      return;
    }

    activeId = vid.id;
    const vidTitle = tData(vid, 'title');
    const vidTranscript = tData(vid, 'transcript');
    const slides = Array.isArray(vid.slides) && vid.slides.length
      ? vid.slides
      : [{ jp: vidTitle, vi: vidTranscript || '', en: vidTranscript || '' }];
    if (slideIdx >= slides.length) slideIdx = 0;
    const curSlide = slides[slideIdx];
    const course = s.courses.find((c) => c.id === vid.courseId);
    const done = s.completedVideos.includes(vid.id);
    const pct = Math.round(((slideIdx + 1) / slides.length) * 100);
    const slideLabel = t('academy.videos.slideLabel', { current: slideIdx + 1, total: slides.length });
    const safeEmbed = sanitizeVideoEmbedUrl(vid.embedUrl);
    const allNotes = (s.videoNotes && typeof s.videoNotes === 'object') ? s.videoNotes : {};
    const vidNotes = Array.isArray(allNotes[vid.id]) ? allNotes[vid.id] : [];
    const isEnVid = getLocale() !== 'vi';

    container.innerHTML = `
      ${header(t('nav.academy'), t('academy.videos.title'), t('academy.videos.subtitle'))}
      ${filterBarHtml}
      <div class="grid-sidebar-right">
        <div class="stack">
          ${safeEmbed ? `
            <div style="position:relative;width:100%;aspect-ratio:16/9;border-radius:12px;overflow:hidden;background:#000">
              <iframe src="${escapeHtml(safeEmbed)}" title="${escapeHtml(vidTitle)}" style="border:0;width:100%;height:100%" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
            </div>
          ` : `
            <div class="video-stage">
              <div class="row-between text-xs" style="opacity:0.84">
                <span>${escapeHtml(course ? tData(course, 'title') : 'Japan Academy')}</span>
                <span class="mono">${escapeHtml(slideLabel)} · ${escapeHtml(vid.duration)}</span>
              </div>
              <div class="video-stage-slide">
                <div class="video-slide-jp">${escapeHtml(curSlide.jp || '')}</div>
                <div class="video-slide-sub">${escapeHtml(slideSubtitle(curSlide))}</div>
              </div>
              <div class="video-controls">
                <button type="button" class="btn btn-xs btn-primary" id="vid-play">${escapeHtml(playing ? `❚❚ ${t('academy.videos.pause')}` : `▶ ${t('academy.videos.play')}`)}</button>
                <button type="button" class="btn btn-xs btn-ghost" style="color:#fff" id="vid-prev" aria-label="${escapeHtml(t('common.prev'))}">⟨</button>
                <div class="video-scrubber" id="vid-scrub" role="slider" tabindex="0" aria-valuemin="1" aria-valuemax="${slides.length}" aria-valuenow="${slideIdx + 1}" aria-label="${escapeHtml(slideLabel)}" style="height:8px">
                  <div class="video-scrubber-fill" style="width:${pct}%"></div>
                </div>
                <button type="button" class="btn btn-xs btn-ghost" style="color:#fff" id="vid-next" aria-label="${escapeHtml(t('common.next'))}">⟩</button>
              </div>
            </div>
          `}
          <div class="card">
            <div class="row-between mb-2" style="flex-wrap:wrap;gap:10px">
              <div>
                <h2 style="margin:0;font-size:19px">${escapeHtml(vidTitle)}</h2>
                <div class="text-xs text-muted mt-1">
                  ${escapeHtml(t('academy.videos.views', { count: Number(vid.views || 0).toLocaleString() }))}
                  · ${escapeHtml(course?.instructor || 'Japan Academy')}
                </div>
              </div>
              <div class="row" style="gap:6px;flex-wrap:wrap">
                <button type="button" class="btn btn-sm btn-secondary" id="vid-cert">🎓 ${isEnVid ? 'Certificate PNG' : 'Chứng chỉ PNG'}</button>
                <button type="button" class="btn btn-sm ${done ? 'btn-matcha' : 'btn-indigo'}" id="vid-complete">${escapeHtml(done ? `✓ ${t('academy.videos.completed')}` : t('academy.videos.markDone'))}</button>
              </div>
            </div>
            <hr class="divider" style="margin:12px 0"/>
            <div class="text-xs fw-700 text-muted mb-1">${escapeHtml(t('academy.videos.contentTitle'))}</div>
            <p class="text-sm" style="margin:0;color:var(--ink-secondary)">${escapeHtml(vidTranscript)}</p>
          </div>
          <div class="card stack" style="gap:10px">
            <h3 style="margin:0;font-size:15px">📝 ${isEnVid ? 'Timestamp Notes' : 'Ghi chú theo mốc thời gian'} (${vidNotes.length})</h3>
            <form id="vid-note-form" class="row" style="gap:8px;flex-wrap:wrap">
              <input id="vid-note-ts" class="input mono" placeholder="01:25" style="width:90px" maxlength="8" aria-label="Timestamp" />
              <input id="vid-note-text" class="input" placeholder="${isEnVid ? 'Write a quick note…' : 'Nhập ghi chú bài học…'}" style="flex:1;min-width:180px" required />
              <button type="submit" class="btn btn-primary btn-sm">＋ ${isEnVid ? 'Add' : 'Lưu'}</button>
            </form>
            ${vidNotes.length ? `
              <div class="stack" style="gap:6px">
                ${vidNotes.map((n, ni) => `
                  <div class="row-between" style="padding:8px 10px;border-radius:8px;border:1px solid var(--border);background:var(--bg)">
                    <div class="text-sm"><span class="tag tag-indigo mono" style="margin-right:6px">${escapeHtml(n.ts || '00:00')}</span>${escapeHtml(n.text)}</div>
                    <button type="button" class="btn btn-xs btn-ghost" style="color:var(--danger)" data-del-note="${ni}">✕</button>
                  </div>
                `).join('')}
              </div>
            ` : `<div class="text-xs text-muted">${isEnVid ? 'No notes yet for this lesson.' : 'Chưa có ghi chú nào cho bài học này.'}</div>`}
          </div>
        </div>
        <aside class="card card-compact stack" style="gap:8px">
          <div class="text-xs fw-700 text-muted" style="padding:4px 6px">${escapeHtml(t('academy.videos.playlistTitle'))} (${list.length})</div>
          ${list.map((v) => {
            const isAct = v.id === vid.id;
            const isDone = s.completedVideos.includes(v.id);
            return `
              <button type="button" class="btn btn-ghost" style="justify-content:space-between;text-align:left;white-space:normal;padding:10px;background:${isAct ? 'var(--indigo-soft)' : 'transparent'}" data-vid="${escapeHtml(v.id)}">
                <div>
                  <div class="fw-600 text-sm">${isDone ? '✓ ' : ''}${escapeHtml(tData(v, 'title'))}</div>
                  <div class="text-xs text-muted mono mt-1">${escapeHtml(v.duration)}</div>
                </div>
              </button>
            `;
          }).join('')}
        </aside>
      </div>
    `;

    container.querySelector('#vid-cert')?.addEventListener('click', () => {
      const st = getState();
      const studentName = st.profile?.name || 'Học viên JAPAN LIFE';
      const courseTitle = course ? tData(course, 'title') : vidTitle;
      downloadCertificatePng({ studentName, courseTitle, dateISO: getJSTTodayISO() });
      toast(isEnVid ? 'Downloaded completion certificate PNG!' : 'Đã tải chứng chỉ hoàn thành (PNG)!', 'success');
    });

    container.querySelector('#vid-note-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const ts = String(container.querySelector('#vid-note-ts')?.value || '').trim() || `${String(slideIdx).padStart(2, '0')}:00`;
      const text = String(container.querySelector('#vid-note-text')?.value || '').trim();
      if (!text) return;
      updateState((st) => {
        if (!st.videoNotes || typeof st.videoNotes !== 'object') st.videoNotes = {};
        if (!Array.isArray(st.videoNotes[vid.id])) st.videoNotes[vid.id] = [];
        st.videoNotes[vid.id].unshift({ ts, text });
      });
      toast(isEnVid ? 'Saved note!' : 'Đã lưu ghi chú!', 'success');
      draw();
    });

    container.querySelectorAll('[data-del-note]').forEach((b) => b.addEventListener('click', () => {
      const ni = Number(b.dataset.delNote);
      updateState((st) => {
        if (Array.isArray(st.videoNotes?.[vid.id])) {
          st.videoNotes[vid.id].splice(ni, 1);
        }
      });
      draw();
    }));

    container.querySelectorAll('[data-vcourse]').forEach((b) => b.addEventListener('click', () => {
      stopPlay();
      courseFilter = b.dataset.vcourse;
      activeId = null;
      slideIdx = 0;
      draw();
    }));

    container.querySelectorAll('[data-vid]').forEach((b) => b.addEventListener('click', () => {
      stopPlay();
      activeId = b.dataset.vid;
      slideIdx = 0;
      draw();
    }));

    container.querySelector('#vid-prev')?.addEventListener('click', () => {
      slideIdx = (slideIdx - 1 + slides.length) % slides.length;
      draw();
    });

    container.querySelector('#vid-next')?.addEventListener('click', () => {
      slideIdx = (slideIdx + 1) % slides.length;
      draw();
    });

    const scrubEl = container.querySelector('#vid-scrub');
    scrubEl?.addEventListener('click', (e) => {
      const rect = scrubEl.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const target = Math.min(slides.length - 1, Math.floor(ratio * slides.length));
      if (target !== slideIdx) {
        slideIdx = target;
        draw();
      }
    });
    scrubEl?.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        slideIdx = Math.min(slides.length - 1, slideIdx + 1);
        draw();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        slideIdx = Math.max(0, slideIdx - 1);
        draw();
      }
    });

    container.querySelector('#vid-play')?.addEventListener('click', () => {
      if (playing) {
        stopPlay();
      } else {
        playing = true;
        timer = setInterval(() => {
          if (disposed || !container.querySelector('#vid-play')) {
            stopPlay();
            return;
          }
          slideIdx = (slideIdx + 1) % slides.length;
          draw();
        }, 3200);
      }
      draw();
    });

    container.querySelector('#vid-complete')?.addEventListener('click', () => {
      const wasDone = s.completedVideos.includes(vid.id);
      updateState((st) => {
        if (st.completedVideos.includes(vid.id)) {
          st.completedVideos = st.completedVideos.filter((x) => x !== vid.id);
        } else {
          st.completedVideos.push(vid.id);
          recordStudyActivity(t('nav.videos'), vidTitle);
        }
      });
      toast(wasDone ? t('common.saved') : t('academy.videos.completed'), 'success');
      draw();
    });
  }

  draw();

  return () => {
    disposed = true;
    stopPlay();
  };
}

// 2. Courses Catalog
export function renderCourses(container, navigate) {
  let activeCat = 'ALL';

  function draw() {
    const s = getState();
    const billingMode = getBillingMode();
    const courses = Array.isArray(s.courses) ? s.courses : [];
    const catKeys = ['ALL', ...new Set(courses.map((c) => c.category))];
    const list = courses.filter((c) => activeCat === 'ALL' || c.category === activeCat);

    container.innerHTML = `
      ${header(t('nav.academy'), t('academy.courses.title'), t('academy.courses.subtitle'))}
      ${billingMode === 'v1_free' ? `
        <div class="card card-compact mb-3" style="background:var(--matcha-soft);border-color:var(--matcha);font-size:13px">
          🎁 <strong>${escapeHtml(t('academy.courses.freeV1Note'))}</strong>
        </div>
      ` : ''}
      <div class="chip-bar">
        ${catKeys.map((cat) => {
          const sample = courses.find((c) => c.category === cat);
          const label = cat === 'ALL' ? t('common.all') : tData(sample, 'category');
          return `<button type="button" class="chip ${cat === activeCat ? 'active' : ''}" data-ccat="${escapeHtml(cat)}">${escapeHtml(label)}</button>`;
        }).join('')}
      </div>
      <div class="grid-3">
        ${list.map((c) => {
          const cTitle = tData(c, 'title');
          const cCat = tData(c, 'category');
          const cDesc = tData(c, 'desc');
          const entitled = hasEntitlement(s, 'course', c.id);
          const isFreeOrV1 = billingMode === 'v1_free' || !c.price;
          const priceLabel = isFreeOrV1
            ? t('common.free')
            : (entitled ? t('common.unlocked') : formatVND(c.price));

          let actionHtml = '';
          if (entitled) {
            actionHtml = `<button type="button" class="btn btn-xs btn-matcha" data-open="${escapeHtml(c.id)}">${escapeHtml(t('academy.courses.enterBtn'))}</button>`;
          } else if (billingMode === 'iap') {
            actionHtml = `<button type="button" class="btn btn-xs btn-primary" data-iap="${escapeHtml(c.id)}">${escapeHtml(t('academy.exams.buyBtn'))}</button>`;
          } else {
            actionHtml = `<button type="button" class="btn btn-xs btn-primary" data-buy="${escapeHtml(c.id)}">+ ${escapeHtml(t('academy.courses.addCartBtn'))}</button>`;
          }

          const thumbJpg = sanitizeLocalAssetPath(c.thumb || './assets/course_jlpt.jpg');
          const rawWebp = c.thumbWebp || (typeof c.thumb === 'string' && c.thumb.endsWith('.jpg') ? c.thumb.replace(/\.jpg$/i, '.webp') : '');
          const thumbWebp = rawWebp ? sanitizeLocalAssetPath(rawWebp, '') : '';

          return `
            <article class="card card-compact card-hover course-card">
              <picture>
                ${thumbWebp ? `<source srcset="${escapeHtml(thumbWebp)}" type="image/webp" />` : ''}
                <img class="course-thumb" src="${escapeHtml(thumbJpg)}" alt="${escapeHtml(cTitle)}" loading="lazy" />
              </picture>
              <div class="row-between mb-1">
                <span class="tag tag-indigo">${escapeHtml(cCat)}</span>
                <span class="text-xs text-muted">${escapeHtml(c.level)} · ${escapeHtml(t('academy.courses.lessons', { count: c.lessons }))} · ${escapeHtml(t('academy.courses.hours', { hours: c.hours }))}</span>
              </div>
              <h3 style="margin:6px 0 6px;font-size:15.5px;line-height:1.35">${escapeHtml(cTitle)}</h3>
              <div class="text-xs text-muted mb-2">${escapeHtml(c.instructor)} · ${escapeHtml(t('academy.courses.students', { count: Number(c.students || 0).toLocaleString() }))}</div>
              <p class="text-xs" style="color:var(--ink-secondary);margin:0 0 12px">${escapeHtml(cDesc)}</p>
              <div class="course-card-footer">
                <strong class="mono" style="color:${(isFreeOrV1 || entitled) ? 'var(--matcha)' : 'var(--ink)'}">${escapeHtml(priceLabel)}</strong>
                <div class="row" style="gap:6px">
                  <button type="button" class="btn btn-xs btn-secondary" data-syl="${escapeHtml(c.id)}">${escapeHtml(t('academy.courses.syllabus'))}</button>
                  ${actionHtml}
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    container.querySelectorAll('[data-ccat]').forEach((b) => b.addEventListener('click', () => {
      activeCat = b.dataset.ccat;
      draw();
    }));

    container.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => {
      const courseId = b.dataset.open;
      navigate('academy-videos', { courseId });
    }));

    container.querySelectorAll('[data-iap]').forEach((b) => b.addEventListener('click', async () => {
      const c = courses.find((x) => x.id === b.dataset.iap);
      const skuEntry = c ? findSkuForItem('course', c.id) : null;
      if (!c || !skuEntry) {
        toast(t('common.error'), 'error');
        return;
      }
      b.disabled = true;
      const res = await purchaseProduct(skuEntry.sku);
      b.disabled = false;
      if (res.ok) {
        updateState((st) => grantEntitlement(st, skuEntry));
        toast(t('academy.courses.enrolledToast'), 'success');
        draw();
      } else {
        toast(`${t('common.error')} (${res.reason || 'failed'})`, 'error');
      }
    }));

    container.querySelectorAll('[data-buy]').forEach((b) => b.addEventListener('click', () => {
      const c = courses.find((x) => x.id === b.dataset.buy);
      if (c) {
        addToCart({ type: 'course', id: c.id, title: tData(c, 'title'), price: c.price });
      }
    }));

    container.querySelectorAll('[data-syl]').forEach((b) => b.addEventListener('click', () => {
      const c = courses.find((x) => x.id === b.dataset.syl);
      if (!c) return;
      const syllabus = tArray(c, 'syllabus');
      openModal({
        title: tData(c, 'title'),
        bodyHtml: `
          <div class="row-wrap mb-2">
            <span class="tag tag-indigo">${escapeHtml(tData(c, 'category'))}</span>
            <span class="tag">${escapeHtml(c.level)}</span>
            <span class="tag">${escapeHtml(t('academy.courses.lessons', { count: c.lessons }))}</span>
          </div>
          <p class="text-sm">${escapeHtml(tData(c, 'desc'))}</p>
          <h3 style="font-size:14px;margin:14px 0 8px">${escapeHtml(t('academy.courses.syllabusTitle'))}</h3>
          <ol style="padding-left:20px;margin:0" class="stack">
            ${syllabus.map((item) => `<li class="text-sm">${escapeHtml(item)}</li>`).join('')}
          </ol>
        `,
      });
    }));
  }

  draw();
}

// Reusable Interactive Exam Runner for JLPT / JFT-Basic / Tokutei / Paid Exams
function renderExamHub(container, navigate, { type, eyebrowKey, titleKey, subtitleKey, isPaidView = false }) {
  let activeExam = null;
  let qIdx = 0;
  let answers = {};
  let flagged = new Set();
  let playedAudio = new Set();
  let submitted = false;
  let secsLeft = 0;
  let timer = null;
  let disposed = false;

  function stopTimer() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function clearGuard() {
    setLeaveGuard(null);
  }

  function formatClock(sec) {
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    return `⏱ ${mm}:${ss}`;
  }

  function startExam(ex) {
    const qs = Array.isArray(ex?.questions) ? ex.questions : [];
    if (qs.length === 0) {
      toast(t('academy.exams.noQuestions'), 'default');
      return;
    }
    stopTimer();
    activeExam = ex;
    qIdx = 0;
    answers = {};
    flagged = new Set();
    playedAudio = new Set();
    submitted = false;
    secsLeft = (ex.durationMin || 15) * 60;
    setLeaveGuard(() => window.confirm(t('academy.exams.leaveConfirm')));
    timer = setInterval(() => {
      if (disposed) {
        stopTimer();
        clearGuard();
        return;
      }
      secsLeft = Math.max(0, secsLeft - 1);
      const clock = container.querySelector('#ex-clock');
      if (!clock) {
        stopTimer();
        return;
      }
      clock.textContent = formatClock(secsLeft);
      if (secsLeft === 0) finishExam();
    }, 1000);
    draw();
  }

  function finishExam() {
    stopTimer();
    clearGuard();
    if (submitted || !activeExam) return;

    const qs = Array.isArray(activeExam.questions) ? activeExam.questions : [];
    const total = qs.length;
    if (total === 0) {
      toast(t('academy.exams.noQuestions'), 'default');
      activeExam = null;
      draw();
      return;
    }

    submitted = true;
    const evalRes = evaluateExamSections(qs, answers, activeExam.type);
    const { score, pct, scaled, passed } = evalRes;
    const usedSec = Math.max(0, (activeExam.durationMin || 15) * 60 - secsLeft);
    const exTitle = tData(activeExam, 'title');

    updateState((st) => {
      st.examResults.unshift({
        id: `res-${Date.now()}`,
        date: getJSTTodayISO(),
        examId: activeExam.id,
        title: exTitle,
        type: activeExam.type,
        score,
        total,
        pct,
        scaled: scaled !== null ? scaled : undefined,
        passed,
        failedSection: evalRes.failedSection,
        sections: evalRes.sections,
        timeSec: usedSec,
      });
      recordStudyActivity(
        t('nav.academy'),
        `${exTitle} (${pct}% — ${passed ? t('academy.exams.passLabel') : t('academy.exams.failLabel')})`
      );
    });
    draw();
  }

  function draw() {
    const s = getState();
    const billingMode = getBillingMode();
    const allExams = Array.isArray(s.exams) ? s.exams : [];
    const exams = allExams.filter((e) => (isPaidView ? e.paid : e.type === type));
    const eyebrow = t(eyebrowKey);
    const title = t(titleKey);
    const subtitle = t(subtitleKey);

    if (activeExam) {
      const qs = Array.isArray(activeExam.questions) ? activeExam.questions : [];
      const exTitle = tData(activeExam, 'title');

      if (qs.length === 0) {
        stopTimer();
        clearGuard();
        container.innerHTML = `
          ${header(eyebrow, exTitle, t('academy.exams.noQuestions'), `
            <button type="button" class="btn btn-secondary btn-sm" id="ex-back">← ${escapeHtml(t('academy.exams.backToList'))}</button>
          `)}
          <div class="empty-state">${escapeHtml(t('academy.exams.noQuestions'))}</div>
        `;
        container.querySelector('#ex-back')?.addEventListener('click', () => {
          activeExam = null;
          draw();
        });
        return;
      }

      const cur = qs[qIdx];
      const curOpts = tArray(cur, 'options');

      if (submitted) {
        const evalRes = evaluateExamSections(qs, answers, activeExam.type);
        const { score, pct, scaled, passed, failedSection, sections } = evalRes;
        const isEnEx = getLocale() !== 'vi';

        container.innerHTML = `
          ${header(
            eyebrow,
            `${t('academy.exams.resultTitle')}: ${exTitle}`,
            t('academy.exams.resultSub'),
            `
              <button type="button" class="btn btn-secondary btn-sm" id="ex-back">← ${escapeHtml(t('academy.exams.backToList'))}</button>
              <button type="button" class="btn btn-indigo btn-sm" id="ex-history">${escapeHtml(t('academy.exams.viewHistory'))}</button>
            `
          )}
          <div class="card mb-3" style="text-align:center">
            <span class="tag ${passed ? 'tag-matcha' : 'tag-danger'}" style="font-size:13px;padding:5px 14px">${escapeHtml(passed ? t('academy.exams.passedBadge') : t('academy.exams.retryBadge'))}</span>
            <div style="font-size:44px;font-weight:800;margin:10px 0 4px" class="mono">${scaled !== null ? `${scaled}/250` : `${score}/${qs.length}`}</div>
            <div class="text-sm text-muted">${escapeHtml(t('academy.exams.accuracy'))}: <strong>${pct}%</strong></div>
            ${failedSection ? `<div class="text-xs fw-700 mt-2" style="color:var(--danger)">⚠️ ${isEnEx ? 'Failed sectional minimum (基準点 ≥ 33%) in one or more sections.' : 'Bị điểm liệt (基準点 < 33%) ở ít nhất 1 phần thi — chưa đạt chuẩn JLPT.'}</div>` : ''}
            <div class="grid-3 mt-3" style="gap:10px;text-align:left">
              ${sections.filter((sec) => sec.total > 0).map((sec) => `
                <div style="padding:10px 12px;border-radius:10px;border:1px solid ${sec.passed ? 'var(--matcha)' : 'var(--danger)'};background:var(--bg)">
                  <div class="row-between text-xs fw-700 mb-1">
                    <span>${escapeHtml(isEnEx ? sec.labelEn : sec.labelVi)}</span>
                    <span class="mono" style="color:${sec.passed ? 'var(--matcha)' : 'var(--danger)'}">${sec.pct}%</span>
                  </div>
                  <div class="progress-bar" style="height:6px"><span style="width:${sec.pct}%;background:${sec.passed ? 'var(--matcha)' : 'var(--danger)'}"></span></div>
                  <div class="text-xs text-muted mt-1 mono">${sec.score}/${sec.total} · ${sec.passed ? (isEnEx ? 'Pass' : 'Đạt 基準点') : (isEnEx ? 'Below min' : 'Điểm liệt (<33%)')}</div>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="stack">
            ${qs.map((q, i) => {
              const ok = answers[i] === q.ans;
              const qOpts = tArray(q, 'options');
              const correctOpt = qOpts[q.ans] ?? '';
              const pickedOpt = answers[i] !== undefined ? (qOpts[answers[i]] ?? '') : '';
              return `
                <div class="card card-compact">
                  <div class="row-between mb-1">
                    <strong>${escapeHtml(t('academy.exams.questionNum', { current: i + 1, total: qs.length }))}</strong>
                    <span class="tag ${ok ? 'tag-matcha' : 'tag-danger'}">${escapeHtml(ok ? t('academy.exams.passLabel') : t('academy.exams.failLabel'))}</span>
                  </div>
                  <div class="jp fw-600 mb-1">${escapeHtml(tData(q, 'q'))}</div>
                  <div class="text-sm">
                    ${escapeHtml(t('academy.exams.correctAnswer'))}: <strong style="color:var(--matcha)">${escapeHtml(correctOpt)}</strong>
                    ${answers[i] !== undefined && !ok ? `· ${escapeHtml(t('academy.exams.yourAnswer'))}: <span style="color:var(--danger)">${escapeHtml(pickedOpt)}</span>` : ''}
                  </div>
                  <div class="text-xs text-muted mt-1">${escapeHtml(t('academy.exams.explanation'))}: ${escapeHtml(tData(q, 'exp'))}</div>
                  ${!ok ? `<div class="mt-2"><button type="button" class="btn btn-xs btn-secondary" data-ai-explain="${i}">🤖 ${isEnEx ? 'Explain with AI' : 'Phân tích câu sai bằng AI'}</button></div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        `;
        container.querySelector('#ex-back')?.addEventListener('click', () => {
          activeExam = null;
          draw();
        });
        container.querySelector('#ex-history')?.addEventListener('click', () => navigate('account-results'));
        container.querySelectorAll('[data-ai-explain]').forEach((btn) => btn.addEventListener('click', () => {
          const qi = Number(btn.dataset.aiExplain);
          const q = qs[qi];
          if (!q) return;
          const qOpts = tArray(q, 'options');
          navigate('life-ai', {
            tab: 'exam',
            question: tData(q, 'q'),
            userOption: answers[qi] !== undefined ? (qOpts[answers[qi]] ?? '') : '',
            correctOption: qOpts[q.ans] ?? '',
            explanation: tData(q, 'exp'),
          });
        }));
        return;
      }

      const curSec = inferQuestionSection(cur, qIdx, qs.length);
      const isEnLive = getLocale() !== 'vi';
      const secBadgeLabel = curSec === 'vocab'
        ? (isEnLive ? 'Vocabulary & Kanji' : 'Từ vựng – Chữ Hán')
        : curSec === 'grammar_reading'
          ? (isEnLive ? 'Grammar & Reading' : 'Ngữ pháp – Đọc hiểu')
          : (isEnLive ? 'Listening (1 play only)' : 'Nghe hiểu (chỉ nghe 1 lần)');
      const alreadyPlayed = playedAudio.has(qIdx);

      container.innerHTML = `
        <div class="row-between mb-3" style="flex-wrap:wrap;gap:12px">
          <div>
            <button type="button" class="btn btn-ghost btn-xs mb-1" id="ex-quit">← ${escapeHtml(t('academy.exams.quitBtn'))}</button>
            <h1 class="page-title" style="font-size:21px">${escapeHtml(exTitle)}</h1>
          </div>
          <div class="row">
            <span class="tag tag-torii mono" style="font-size:15px;padding:6px 12px" id="ex-clock">${escapeHtml(formatClock(secsLeft))}</span>
            <button type="button" class="btn btn-primary btn-sm" id="ex-submit" ${qs.length === 0 ? 'disabled' : ''}>${escapeHtml(t('academy.exams.submitBtn'))}</button>
          </div>
        </div>
        <div class="grid-sidebar-right">
          <section class="card stack">
            <div class="row-between" style="flex-wrap:wrap;gap:8px">
              <div class="row" style="gap:6px;flex-wrap:wrap">
                <span class="tag tag-indigo mono">${escapeHtml(t('academy.exams.questionNum', { current: qIdx + 1, total: qs.length }))}</span>
                <span class="tag ${curSec === 'listening' ? 'tag-amber' : 'tag-matcha'}">${escapeHtml(secBadgeLabel)}</span>
              </div>
              <button type="button" class="btn btn-xs ${flagged.has(qIdx) ? 'btn-primary' : 'btn-secondary'}" id="ex-flag">${escapeHtml(flagged.has(qIdx) ? `⚑ ${t('academy.exams.flaggedBtn')}` : `⚐ ${t('academy.exams.flagBtn')}`)}</button>
            </div>
            ${curSec === 'listening' ? `
              <div class="row" style="padding:10px 12px;border-radius:10px;background:var(--surface-warm);border:1px solid var(--border);gap:10px;align-items:center">
                <button type="button" class="btn btn-sm ${alreadyPlayed ? 'btn-secondary' : 'btn-primary'}" id="ex-play-once" ${alreadyPlayed ? 'disabled' : ''}>
                  ${alreadyPlayed
                    ? (isEnLive ? '✓ Played (1/1)' : '✓ Đã phát (1/1)')
                    : (isEnLive ? '▶ Play Audio (1 time)' : '▶ Nghe câu hỏi (chỉ 1 lần)')}
                </button>
                <span class="text-xs text-muted">${isEnLive ? 'JLPT Choukai rule: audio plays once only.' : 'Quy chế Choukai JLPT: chỉ phát âm thanh 1 lần duy nhất.'}</span>
              </div>
            ` : ''}
            <div class="jp fw-600" style="font-size:18px;line-height:1.6">${escapeHtml(tData(cur, 'q'))}</div>
            <div class="stack" style="gap:9px">
              ${curOpts.map((opt, oi) => `
                <button type="button" class="option-item ${answers[qIdx] === oi ? 'selected' : ''}" data-pick="${oi}">
                  <span class="option-key">${String.fromCharCode(65 + oi)}</span>
                  <span class="jp">${escapeHtml(opt)}</span>
                </button>
              `).join('')}
            </div>
            <div class="row-between mt-1">
              <button type="button" class="btn btn-secondary btn-sm" id="ex-prev" ${qIdx === 0 ? 'disabled' : ''}>← ${escapeHtml(t('academy.exams.prevBtn'))}</button>
              <button type="button" class="btn btn-indigo btn-sm" id="ex-next" ${qIdx === qs.length - 1 ? 'disabled' : ''}>${escapeHtml(t('academy.exams.nextBtn'))} →</button>
            </div>
          </section>
          <aside class="card">
            <div class="text-xs fw-700 text-muted mb-2">${escapeHtml(t('academy.exams.questionList'))}</div>
            <div class="exam-palette">
              ${qs.map((_, i) => {
                const cls = [
                  'exam-q-btn',
                  i === qIdx ? 'current' : '',
                  answers[i] !== undefined ? 'answered' : '',
                  flagged.has(i) ? 'flagged' : '',
                ].filter(Boolean).join(' ');
                return `<button type="button" class="${cls}" data-jump="${i}">${i + 1}</button>`;
              }).join('')}
            </div>
            <div class="text-xs text-muted mt-3">${escapeHtml(t('academy.exams.answered', { done: Object.keys(answers).length, total: qs.length }))}</div>
          </aside>
        </div>
      `;

      container.querySelector('#ex-play-once')?.addEventListener('click', () => {
        if (playedAudio.has(qIdx)) return;
        playedAudio.add(qIdx);
        if (cur.audioUrl && typeof Audio === 'function') {
          const a = new Audio(cur.audioUrl);
          a.play().catch(() => speakJP(cur.audioScript || tData(cur, 'q'), 0.9));
        } else {
          speakJP(cur.audioScript || tData(cur, 'q'), 0.9);
        }
        draw();
      });

      container.querySelector('#ex-quit')?.addEventListener('click', () => {
        if (!window.confirm(t('academy.exams.leaveConfirm'))) return;
        stopTimer();
        clearGuard();
        activeExam = null;
        draw();
      });
      container.querySelector('#ex-submit')?.addEventListener('click', finishExam);
      container.querySelector('#ex-flag')?.addEventListener('click', () => {
        if (flagged.has(qIdx)) flagged.delete(qIdx);
        else flagged.add(qIdx);
        draw();
      });
      container.querySelector('#ex-prev')?.addEventListener('click', () => {
        if (qIdx > 0) {
          qIdx -= 1;
          draw();
        }
      });
      container.querySelector('#ex-next')?.addEventListener('click', () => {
        if (qIdx < qs.length - 1) {
          qIdx += 1;
          draw();
        }
      });
      container.querySelectorAll('[data-jump]').forEach((b) => b.addEventListener('click', () => {
        qIdx = Number(b.dataset.jump);
        draw();
      }));
      container.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => {
        answers[qIdx] = Number(b.dataset.pick);
        draw();
      }));
      return;
    }

    container.innerHTML = `
      ${header(eyebrow, title, subtitle)}
      ${billingMode === 'v1_free' && isPaidView ? `
        <div class="card card-compact mb-3" style="background:var(--matcha-soft);border-color:var(--matcha);font-size:13px">
          🎁 <strong>${escapeHtml(t('academy.courses.freeV1Note'))}</strong>
        </div>
      ` : ''}
      <div class="grid-2">
        ${exams.length ? exams.map((ex) => {
          const qCount = Array.isArray(ex.questions) ? ex.questions.length : 0;
          const entitled = hasEntitlement(s, 'exam', ex.id);
          const isFreeOrV1 = !ex.paid || billingMode === 'v1_free';
          const priceLabel = isFreeOrV1
            ? t('academy.exams.freeLabel')
            : (entitled ? t('academy.exams.unlockedLabel') : formatVND(ex.price));

          let actionHtml = '';
          if (entitled) {
            actionHtml = `<button type="button" class="btn btn-primary btn-sm" data-start="${escapeHtml(ex.id)}" ${qCount === 0 ? 'disabled' : ''}>${escapeHtml(t('academy.exams.startBtn'))} →</button>`;
          } else {
            actionHtml = `
              <div class="row" style="gap:6px">
                <button type="button" class="btn btn-secondary btn-sm" data-preview="${escapeHtml(ex.id)}">${escapeHtml(t('academy.exams.previewBtn'))}</button>
                <button type="button" class="btn btn-primary btn-sm" data-buyex="${escapeHtml(ex.id)}">${escapeHtml(t('academy.exams.buyBtn'))}</button>
              </div>
            `;
          }

          return `
            <article class="card card-hover stack">
              <div class="row-between">
                <span class="tag ${ex.paid ? 'tag-amber' : 'tag-indigo'}">${escapeHtml(ex.type)} · ${escapeHtml(ex.level)}</span>
                <span class="mono text-xs text-muted">${escapeHtml(t('academy.exams.minutesLabel', { minutes: ex.durationMin }))} · ${escapeHtml(t('academy.exams.questionsLabel', { count: qCount }))}</span>
              </div>
              <h3 style="margin:0;font-size:17px">${escapeHtml(tData(ex, 'title'))}</h3>
              ${qCount === 0 ? `<div class="text-xs text-muted">${escapeHtml(t('academy.exams.noQuestions'))}</div>` : ''}
              <div class="row-between mt-1">
                <strong class="mono" style="color:${(isFreeOrV1 || entitled) ? 'var(--matcha)' : 'var(--ink)'}">${escapeHtml(priceLabel)}</strong>
                ${actionHtml}
              </div>
            </article>
          `;
        }).join('') : `<div class="empty-state" style="grid-column:1/-1">${escapeHtml(t('academy.exams.emptyExams'))}</div>`}
      </div>
    `;

    container.querySelectorAll('[data-start]').forEach((b) => b.addEventListener('click', () => {
      const ex = exams.find((x) => x.id === b.dataset.start);
      if (ex) startExam(ex);
    }));

    container.querySelectorAll('[data-buyex]').forEach((b) => b.addEventListener('click', async () => {
      const ex = exams.find((x) => x.id === b.dataset.buyex);
      if (!ex) return;
      if (billingMode === 'iap') {
        const skuEntry = findSkuForItem('exam', ex.id);
        if (!skuEntry) {
          toast(t('common.error'), 'error');
          return;
        }
        b.disabled = true;
        const res = await purchaseProduct(skuEntry.sku);
        b.disabled = false;
        if (res.ok) {
          updateState((st) => grantEntitlement(st, skuEntry));
          toast(t('academy.exams.unlockedLabel'), 'success');
          draw();
        } else {
          toast(`${t('common.error')} (${res.reason || 'failed'})`, 'error');
        }
      } else {
        addToCart({ type: 'exam', id: ex.id, title: tData(ex, 'title'), price: ex.price });
      }
    }));

    container.querySelectorAll('[data-preview]').forEach((b) => b.addEventListener('click', () => {
      const ex = exams.find((x) => x.id === b.dataset.preview);
      if (!ex) return;
      const q0 = Array.isArray(ex.questions) ? ex.questions[0] : null;
      if (!q0) {
        openModal({
          title: `${t('academy.exams.previewTitle')} — ${tData(ex, 'title')}`,
          bodyHtml: `<p class="text-sm text-muted">${escapeHtml(t('academy.exams.noQuestions'))}</p>`,
        });
        return;
      }
      const q0Opts = tArray(q0, 'options');
      openModal({
        title: `${t('academy.exams.previewTitle')} — ${tData(ex, 'title')}`,
        bodyHtml: `
          <p class="jp fw-600" style="font-size:16px">${escapeHtml(tData(q0, 'q'))}</p>
          <ul style="padding-left:20px">${q0Opts.map((o) => `<li class="jp">${escapeHtml(o)}</li>`).join('')}</ul>
          <p class="text-xs text-muted mt-2">${escapeHtml(t('academy.exams.previewNote'))}</p>
        `,
      });
    }));
  }

  draw();

  return () => {
    disposed = true;
    stopTimer();
    clearGuard();
  };
}

export const renderJLPT = (c, n) => renderExamHub(c, n, {
  type: 'JLPT',
  eyebrowKey: 'nav.academy',
  titleKey: 'academy.exams.jlptTitle',
  subtitleKey: 'academy.exams.jlptSub',
});

export const renderJFT = (c, n) => renderExamHub(c, n, {
  type: 'JFT-Basic',
  eyebrowKey: 'nav.academy',
  titleKey: 'academy.exams.jftTitle',
  subtitleKey: 'academy.exams.jftSub',
});

export const renderTokutei = (c, n) => renderExamHub(c, n, {
  type: 'Tokutei Ginou',
  eyebrowKey: 'nav.academy',
  titleKey: 'academy.exams.tokuteiTitle',
  subtitleKey: 'academy.exams.tokuteiSub',
});

export const renderPaidExams = (c, n) => renderExamHub(c, n, {
  type: 'Paid Exam',
  isPaidView: true,
  eyebrowKey: 'nav.academy',
  titleKey: 'academy.exams.paidTitle',
  subtitleKey: 'academy.exams.paidSub',
});

// 7. PDF Guides Library
export function renderPDFs(container) {
  let cat = 'ALL';

  function draw() {
    const s = getState();
    const billingMode = getBillingMode();
    const catKeys = ['ALL', ...new Set(PDF_RESOURCES.map((p) => p.category))];
    const list = PDF_RESOURCES.filter((p) => cat === 'ALL' || p.category === cat);

    container.innerHTML = `
      ${header(t('nav.academy'), t('academy.pdfs.title'), t('academy.pdfs.subtitle'))}
      <div class="chip-bar">
        ${catKeys.map((c) => {
          const sample = PDF_RESOURCES.find((p) => p.category === c);
          const label = c === 'ALL' ? t('common.all') : tData(sample, 'category');
          return `<button type="button" class="chip ${c === cat ? 'active' : ''}" data-pcat="${escapeHtml(c)}">${escapeHtml(label)}</button>`;
        }).join('')}
      </div>
      <div class="grid-3">
        ${list.map((p) => {
          const pTitle = tData(p, 'title');
          const pPreview = tData(p, 'preview');
          const entitled = hasEntitlement(s, 'pdf', p.id);
          const badgeClass = (p.free || entitled) ? 'tag-matcha' : 'tag-amber';
          const badgeText = p.free
            ? t('common.free')
            : (entitled ? `✓ ${t('academy.pdfs.unlockedBadge')}` : `🔒 ${t('common.vip')}`);

          return `
            <article class="card card-hover stack">
              <div class="row-between">
                <span class="tag ${badgeClass}">${escapeHtml(badgeText)}</span>
                <span class="mono text-xs text-muted">${escapeHtml(t('academy.pdfs.pages', { count: p.pages }))} · ${escapeHtml(p.size)}</span>
              </div>
              <h3 style="margin:0;font-size:15.5px">${escapeHtml(pTitle)}</h3>
              <p class="text-xs text-muted" style="margin:0">${escapeHtml(pPreview)}</p>
              ${!entitled ? `<div class="text-xs" style="color:var(--amber)">${escapeHtml(t('academy.pdfs.lockedMsg'))}</div>` : ''}
              <div class="row-wrap mt-1" style="margin-top:auto;gap:6px">
                <button type="button" class="btn btn-xs btn-secondary" data-pview="${escapeHtml(p.id)}">${escapeHtml(t('academy.pdfs.previewBtn'))}</button>
                ${entitled
                  ? `<button type="button" class="btn btn-xs btn-primary" data-pdl="${escapeHtml(p.id)}">${escapeHtml(t('academy.pdfs.exportBtn'))}</button>`
                  : `<button type="button" class="btn btn-xs btn-secondary" disabled aria-disabled="true">${escapeHtml(t('academy.pdfs.exportBtn'))}</button>
                     <button type="button" class="btn btn-xs btn-primary" data-punlock="${escapeHtml(p.id)}">${escapeHtml(t('academy.pdfs.unlockBtn'))}</button>`
                }
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    container.querySelectorAll('[data-pcat]').forEach((b) => b.addEventListener('click', () => {
      cat = b.dataset.pcat;
      draw();
    }));

    container.querySelectorAll('[data-pview]').forEach((b) => b.addEventListener('click', () => {
      const p = PDF_RESOURCES.find((x) => x.id === b.dataset.pview);
      if (!p) return;
      const pTitle = tData(p, 'title');
      const pCat = tData(p, 'category');
      const pPreview = tData(p, 'preview');
      openModal({
        title: pTitle,
        bodyHtml: `
          <div class="text-xs text-muted mb-2">${escapeHtml(pCat)} · ${escapeHtml(t('academy.pdfs.pages', { count: p.pages }))} · ${escapeHtml(p.size)}</div>
          <div style="padding:18px;border:1px solid var(--border);border-radius:10px;background:var(--surface-warm)">
            <h3 style="margin:0 0 8px">${escapeHtml(pTitle)}</h3>
            <p class="text-sm">${escapeHtml(pPreview)}</p>
            <hr class="divider"/>
            <div class="text-xs text-muted">${escapeHtml(t('academy.pdfs.previewSample'))}</div>
            <p class="text-xs text-muted mt-2" style="margin-bottom:0">${escapeHtml(t('academy.pdfs.exportNote'))}</p>
          </div>
        `,
      });
    }));

    container.querySelectorAll('[data-pdl]').forEach((b) => b.addEventListener('click', () => {
      const p = PDF_RESOURCES.find((x) => x.id === b.dataset.pdl);
      if (!p || !hasEntitlement(getState(), 'pdf', p.id)) return;
      const pTitle = tData(p, 'title');
      const pCat = tData(p, 'category');
      const pPreview = tData(p, 'preview');
      exportDocument({
        title: pTitle,
        filename: `${p.id}.html`,
        htmlContent: `<h1>${escapeHtml(pTitle)}</h1><p><strong>${escapeHtml(pCat)}</strong> · ${escapeHtml(t('academy.pdfs.pages', { count: p.pages }))} · ${escapeHtml(p.size)}</p><p>${escapeHtml(pPreview)}</p><p style="margin-top:24px;color:#666">${escapeHtml(t('academy.pdfs.exportNote'))}</p>`,
      });
      toast(t('academy.pdfs.exportNote'), 'success');
    }));

    container.querySelectorAll('[data-punlock]').forEach((b) => b.addEventListener('click', async () => {
      const p = PDF_RESOURCES.find((x) => x.id === b.dataset.punlock);
      if (!p) return;
      const skuEntry = findSkuForItem('pdf', p.id);
      if (billingMode === 'iap') {
        if (!skuEntry) {
          toast(t('common.error'), 'error');
          return;
        }
        b.disabled = true;
        const res = await purchaseProduct(skuEntry.sku);
        b.disabled = false;
        if (res.ok) {
          updateState((st) => grantEntitlement(st, skuEntry));
          toast(t('academy.pdfs.unlockedBadge'), 'success');
          draw();
        } else {
          toast(`${t('common.error')} (${res.reason || 'failed'})`, 'error');
        }
      } else {
        addToCart({
          type: 'pdf',
          id: p.id,
          title: tData(p, 'title'),
          price: skuEntry?.priceVndRef || 99000,
        });
      }
    }));
  }

  draw();
}
