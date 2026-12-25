// Views: ADMIN (6 dev-only sub-modules with live shared CRUD)
import {
  getState,
  updateState,
  escapeHtml,
  formatVND,
  toast,
  openModal,
  closeModal,
  downloadTextFile,
  isAdminMode,
} from '../store.js';
import { REVENUE_SERIES_12M } from '../data/academy.js';
import { t, tData, getLocaleMeta } from '../i18n/index.js';
import { getJSTTodayISO, getJSTDateParts } from '../utils/date.js';

const JLPT_LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'];
const ROLE_OPTIONS = [
  { value: 'Học viên', labelKey: 'app.roleStudent' },
  { value: 'Giảng viên', label: 'Giảng viên' },
  { value: 'Quản trị viên', labelKey: 'app.roleAdmin' },
];
const PLAN_OPTIONS = ['Free', 'Pro', 'VIP'];
const COURSE_CATEGORIES = ['JLPT', 'JFT-Basic', 'Tokutei Ginou', 'Đời sống'];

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

function guardAdmin(container) {
  if (isAdminMode()) return true;
  container.innerHTML = `
    <div class="empty-state">
      <div class="fw-700 mb-1">${escapeHtml(t('common.warning'))}</div>
      <div class="text-sm text-muted">${escapeHtml(t('common.locked'))}</div>
    </div>
  `;
  return false;
}

function confirmDelete(onConfirm) {
  openModal({
    title: t('common.warning'),
    bodyHtml: `<p class="text-sm" style="margin:0;color:var(--ink-secondary);line-height:1.6">${escapeHtml(t('admin.deleteConfirm'))}</p>`,
    footerHtml: `
      <button type="button" class="btn btn-secondary btn-sm" id="adm-del-cancel">${escapeHtml(t('common.cancel'))}</button>
      <button type="button" class="btn btn-danger btn-sm" id="adm-del-ok">${escapeHtml(t('common.delete'))}</button>
    `,
    onMount: (_bodyEl, footerEl) => {
      footerEl.querySelector('#adm-del-cancel')?.addEventListener('click', closeModal);
      footerEl.querySelector('#adm-del-ok')?.addEventListener('click', () => {
        closeModal();
        onConfirm();
      });
    },
  });
}

function localizeRole(role) {
  if (role === 'Học viên') return t('app.roleStudent');
  if (role === 'Quản trị viên') return t('app.roleAdmin');
  return role || '';
}

function localizeUserStatus(status) {
  return status === 'Hoạt động' ? t('status.active') : t('status.locked');
}

function localizeVideoStatus(status) {
  return status === 'Hiển thị' ? t('status.visible') : t('status.hidden');
}

function localizeCourseStatus(status) {
  return status === 'Đã xuất bản' ? t('status.published') : (status || t('status.published'));
}

function localizePaymentStatus(status) {
  return status === 'Hoàn tất' ? t('status.completed') : t('status.pending');
}

function csvCell(val) {
  let str = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

// 1. Manage Users (split static toolbar from dynamic #au-tbody to preserve search focus)
export function renderAdminUsers(container) {
  if (!guardAdmin(container)) return;

  let q = '';
  let roleFilter = '';

  container.innerHTML = `
    ${header(
      t('admin.eyebrow'),
      t('admin.usersTitle'),
      t('admin.usersSub'),
      `<button type="button" class="btn btn-primary btn-sm" id="adm-add-user">${escapeHtml(t('admin.addUser'))}</button>`
    )}
    <div class="toolbar">
      <div class="search-box">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input id="au-q" type="search" placeholder="${escapeHtml(t('common.search'))}..." aria-label="${escapeHtml(t('common.search'))}" value="${escapeHtml(q)}" />
      </div>
      <select id="au-role" class="select" style="width:auto;min-width:160px" aria-label="${escapeHtml(t('common.filter'))}">
        <option value="">${escapeHtml(t('common.all'))}</option>
        ${ROLE_OPTIONS.map((r) => `<option value="${escapeHtml(r.value)}">${escapeHtml(r.labelKey ? t(r.labelKey) : r.label)}</option>`).join('')}
      </select>
    </div>
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>${escapeHtml(t('account.profile.name'))}</th>
            <th>${escapeHtml(t('app.roleStudent'))} / ${escapeHtml(t('app.roleAdmin'))}</th>
            <th>${escapeHtml(t('common.vip'))}</th>
            <th>${escapeHtml(t('account.profile.prefecture'))} / ${escapeHtml(t('account.profile.level'))}</th>
            <th>${escapeHtml(t('account.orders.colDate'))}</th>
            <th>${escapeHtml(t('account.orders.colStatus'))}</th>
            <th>${escapeHtml(t('account.orders.colAction'))}</th>
          </tr>
        </thead>
        <tbody id="au-tbody"></tbody>
      </table>
    </div>
  `;

  const tbody = container.querySelector('#au-tbody');

  function renderRows() {
    if (!tbody) return;
    const s = getState();
    const query = q.trim().toLowerCase();
    const list = s.users.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (query && !`${u.name || ''} ${u.email || ''} ${u.prefecture || ''}`.toLowerCase().includes(query)) return false;
      return true;
    });

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:24px" class="text-muted">${escapeHtml(t('common.empty'))}</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map((u) => `
      <tr>
        <td><strong>${escapeHtml(u.name)}</strong><div class="text-xs text-muted">${escapeHtml(u.email)}</div></td>
        <td><span class="tag tag-indigo">${escapeHtml(localizeRole(u.role))}</span></td>
        <td><span class="tag">${escapeHtml(u.plan)}</span></td>
        <td class="text-xs">${escapeHtml(u.prefecture)} · <strong>${escapeHtml(u.level)}</strong></td>
        <td class="mono text-xs">${escapeHtml(u.joined)}</td>
        <td><span class="tag ${u.status === 'Hoạt động' ? 'tag-matcha' : 'tag-danger'}">${escapeHtml(localizeUserStatus(u.status))}</span></td>
        <td>
          <div class="row" style="gap:5px">
            <button type="button" class="btn btn-xs btn-secondary" data-utog="${escapeHtml(u.id)}">${escapeHtml(u.status === 'Hoạt động' ? t('admin.lock') : t('admin.unlock'))}</button>
            <button type="button" class="btn btn-xs btn-danger" data-udel="${escapeHtml(u.id)}">${escapeHtml(t('common.delete'))}</button>
          </div>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-utog]').forEach((b) => {
      b.addEventListener('click', () => {
        updateState((st) => {
          const u = st.users.find((x) => x.id === b.dataset.utog);
          if (u) u.status = u.status === 'Hoạt động' ? 'Tạm khóa' : 'Hoạt động';
        });
        toast(t('common.saved'), 'success');
        renderRows();
      });
    });

    tbody.querySelectorAll('[data-udel]').forEach((b) => {
      b.addEventListener('click', () => {
        const targetId = b.dataset.udel;
        confirmDelete(() => {
          updateState((st) => {
            st.users = st.users.filter((x) => x.id !== targetId);
          });
          toast(t('common.success'), 'success');
          renderRows();
        });
      });
    });
  }

  container.querySelector('#au-q')?.addEventListener('input', (e) => {
    q = e.target.value;
    renderRows();
  });

  container.querySelector('#au-role')?.addEventListener('change', (e) => {
    roleFilter = e.target.value;
    renderRows();
  });

  container.querySelector('#adm-add-user')?.addEventListener('click', () => {
    openModal({
      title: t('admin.addUser'),
      bodyHtml: `
        <form id="new-user-form" class="stack">
          <div class="field"><label for="nu-name">${escapeHtml(t('account.profile.name'))} *</label><input id="nu-name" name="name" class="input" required /></div>
          <div class="field"><label for="nu-email">${escapeHtml(t('account.profile.email'))} *</label><input id="nu-email" name="email" type="email" class="input" required /></div>
          <div class="grid-2">
            <div class="field">
              <label for="nu-role">${escapeHtml(t('app.roleStudent'))} / ${escapeHtml(t('app.roleAdmin'))}</label>
              <select id="nu-role" name="role" class="select">
                ${ROLE_OPTIONS.map((r) => `<option value="${escapeHtml(r.value)}">${escapeHtml(r.labelKey ? t(r.labelKey) : r.label)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="nu-plan">${escapeHtml(t('common.vip'))}</label>
              <select id="nu-plan" name="plan" class="select">
                ${PLAN_OPTIONS.map((pl) => `<option value="${pl}">${pl}</option>`).join('')}
              </select>
            </div>
            <div class="field"><label for="nu-pref">${escapeHtml(t('account.profile.prefecture'))}</label><input id="nu-pref" name="prefecture" class="input" value="Tokyo" /></div>
            <div class="field">
              <label for="nu-lvl">${escapeHtml(t('account.profile.level'))}</label>
              <select id="nu-lvl" name="level" class="select">
                ${JLPT_LEVELS.map((l) => `<option value="${l}">${l}</option>`).join('')}
              </select>
            </div>
          </div>
          <button type="submit" class="btn btn-primary">${escapeHtml(t('common.save'))}</button>
        </form>
      `,
      onMount: (el) => {
        el.querySelector('#new-user-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          updateState((st) => {
            st.users.unshift({
              id: `u-${Date.now()}`,
              name: String(fd.get('name') ?? '').trim(),
              email: String(fd.get('email') ?? '').trim(),
              role: String(fd.get('role') ?? 'Học viên'),
              plan: String(fd.get('plan') ?? 'Free'),
              status: 'Hoạt động',
              joined: getJSTTodayISO(),
              prefecture: String(fd.get('prefecture') ?? 'Tokyo').trim(),
              level: String(fd.get('level') ?? 'N5'),
            });
          });
          closeModal();
          toast(t('common.saved'), 'success');
          renderRows();
        });
      },
    });
  });

  renderRows();
}

// 2. Manage Courses
export function renderAdminCourses(container) {
  if (!guardAdmin(container)) return;

  function draw() {
    const s = getState();
    container.innerHTML = `
      ${header(
        t('admin.eyebrow'),
        t('admin.coursesTitle'),
        t('admin.coursesSub'),
        `<button type="button" class="btn btn-primary btn-sm" id="ac-add">${escapeHtml(t('admin.addCourse'))}</button>`
      )}
      ${s.courses.length ? `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${escapeHtml(t('nav.courses'))}</th>
                <th>${escapeHtml(t('account.results.colType'))}</th>
                <th>${escapeHtml(t('account.profile.level'))}</th>
                <th>${escapeHtml(t('account.orders.colAmount'))}</th>
                <th>${escapeHtml(t('app.roleStudent'))}</th>
                <th>${escapeHtml(t('account.orders.colStatus'))}</th>
                <th>${escapeHtml(t('account.orders.colAction'))}</th>
              </tr>
            </thead>
            <tbody>
              ${s.courses.map((c) => `
                <tr>
                  <td><strong>${escapeHtml(tData(c, 'title'))}</strong><div class="text-xs text-muted">${escapeHtml(c.instructor || '')}</div></td>
                  <td><span class="tag tag-indigo">${escapeHtml(tData(c, 'category'))}</span></td>
                  <td>${escapeHtml(c.level || '')}</td>
                  <td class="mono fw-600">${escapeHtml(formatVND(c.price))}</td>
                  <td class="mono">${Number(c.students || 0).toLocaleString(getLocaleMeta().htmlLang)}</td>
                  <td><span class="tag tag-matcha">${escapeHtml(localizeCourseStatus(c.status))}</span></td>
                  <td><button type="button" class="btn btn-xs btn-danger" data-cdel="${escapeHtml(c.id)}">${escapeHtml(t('common.delete'))}</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : `<div class="empty-state">${escapeHtml(t('common.empty'))}</div>`}
    `;

    container.querySelectorAll('[data-cdel]').forEach((b) => {
      b.addEventListener('click', () => {
        const targetId = b.dataset.cdel;
        confirmDelete(() => {
          updateState((st) => {
            st.courses = st.courses.filter((x) => x.id !== targetId);
          });
          toast(t('common.success'), 'success');
          draw();
        });
      });
    });

    container.querySelector('#ac-add')?.addEventListener('click', () => {
      openModal({
        title: t('admin.addCourse'),
        bodyHtml: `
          <form id="new-crs-form" class="stack">
            <div class="field"><label for="nc-title">${escapeHtml(t('nav.courses'))} *</label><input id="nc-title" name="title" class="input" required /></div>
            <div class="grid-2">
              <div class="field">
                <label for="nc-cat">${escapeHtml(t('account.results.colType'))}</label>
                <select id="nc-cat" name="category" class="select">
                  ${COURSE_CATEGORIES.map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join('')}
                </select>
              </div>
              <div class="field"><label for="nc-lvl">${escapeHtml(t('account.profile.level'))}</label><input id="nc-lvl" name="level" class="input" value="N3" /></div>
              <div class="field"><label for="nc-inst">${escapeHtml(t('account.profile.name'))}</label><input id="nc-inst" name="instructor" class="input" value="Japan Academy" /></div>
              <div class="field"><label for="nc-price">${escapeHtml(t('account.orders.colAmount'))} (VND)</label><input id="nc-price" name="price" type="number" min="0" class="input mono" value="990000" /></div>
            </div>
            <div class="field"><label for="nc-desc">${escapeHtml(t('common.details'))}</label><textarea id="nc-desc" name="desc" class="textarea" required></textarea></div>
            <button type="submit" class="btn btn-primary">${escapeHtml(t('common.save'))}</button>
          </form>
        `,
        onMount: (el) => {
          el.querySelector('#new-crs-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const titleVal = String(fd.get('title') ?? '').trim();
            const descVal = String(fd.get('desc') ?? '').trim();
            updateState((st) => {
              st.courses.unshift({
                id: `crs-${Date.now()}`,
                title: titleVal,
                titleEn: titleVal,
                category: String(fd.get('category') ?? 'JLPT'),
                level: String(fd.get('level') ?? 'N3').trim(),
                instructor: String(fd.get('instructor') ?? 'Japan Academy').trim(),
                price: Math.max(0, Number(fd.get('price')) || 0),
                students: 0,
                lessons: 12,
                hours: 10,
                thumb: './assets/course_jlpt.jpg',
                thumbWebp: './assets/course_jlpt.webp',
                status: 'Đã xuất bản',
                desc: descVal,
                descEn: descVal,
                syllabus: [],
              });
            });
            closeModal();
            toast(t('common.saved'), 'success');
            draw();
          });
        },
      });
    });
  }

  draw();
}

// 3. Manage Videos
export function renderAdminVideos(container) {
  if (!guardAdmin(container)) return;

  function draw() {
    const s = getState();
    container.innerHTML = `
      ${header(
        t('admin.eyebrow'),
        t('admin.videosTitle'),
        t('admin.videosSub'),
        `<button type="button" class="btn btn-primary btn-sm" id="av-add">${escapeHtml(t('admin.addVideo'))}</button>`
      )}
      ${s.videos.length ? `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${escapeHtml(t('nav.videos'))}</th>
                <th>${escapeHtml(t('nav.courses'))}</th>
                <th>${escapeHtml(t('account.results.colTime'))}</th>
                <th>${escapeHtml(t('common.show'))}</th>
                <th>${escapeHtml(t('account.orders.colStatus'))}</th>
                <th>${escapeHtml(t('account.orders.colAction'))}</th>
              </tr>
            </thead>
            <tbody>
              ${s.videos.map((v) => {
                const crs = s.courses.find((c) => c.id === v.courseId);
                const visible = v.status === 'Hiển thị';
                return `
                  <tr>
                    <td><strong>${escapeHtml(tData(v, 'title'))}</strong></td>
                    <td class="text-xs">${escapeHtml(crs ? tData(crs, 'title') : v.courseId)}</td>
                    <td class="mono">${escapeHtml(v.duration)}</td>
                    <td class="mono">${Number(v.views || 0).toLocaleString(getLocaleMeta().htmlLang)}</td>
                    <td><span class="tag ${visible ? 'tag-matcha' : 'tag-amber'}">${escapeHtml(localizeVideoStatus(v.status))}</span></td>
                    <td>
                      <div class="row" style="gap:5px">
                        <button type="button" class="btn btn-xs btn-secondary" data-vtog="${escapeHtml(v.id)}">${escapeHtml(visible ? t('common.hide') : t('common.show'))}</button>
                        <button type="button" class="btn btn-xs btn-danger" data-vdel="${escapeHtml(v.id)}">${escapeHtml(t('common.delete'))}</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : `<div class="empty-state">${escapeHtml(t('common.empty'))}</div>`}
    `;

    container.querySelectorAll('[data-vtog]').forEach((b) => {
      b.addEventListener('click', () => {
        updateState((st) => {
          const v = st.videos.find((x) => x.id === b.dataset.vtog);
          if (v) v.status = v.status === 'Hiển thị' ? 'Đang ẩn' : 'Hiển thị';
        });
        toast(t('common.saved'), 'success');
        draw();
      });
    });

    container.querySelectorAll('[data-vdel]').forEach((b) => {
      b.addEventListener('click', () => {
        const targetId = b.dataset.vdel;
        confirmDelete(() => {
          updateState((st) => {
            st.videos = st.videos.filter((x) => x.id !== targetId);
          });
          toast(t('common.success'), 'success');
          draw();
        });
      });
    });

    container.querySelector('#av-add')?.addEventListener('click', () => {
      openModal({
        title: t('admin.addVideo'),
        bodyHtml: `
          <form id="new-vid-form" class="stack">
            <div class="field"><label for="nv-title">${escapeHtml(t('nav.videos'))} *</label><input id="nv-title" name="title" class="input" required /></div>
            <div class="grid-2">
              <div class="field">
                <label for="nv-course">${escapeHtml(t('nav.courses'))}</label>
                <select id="nv-course" name="courseId" class="select">
                  ${s.courses.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(tData(c, 'title'))}</option>`).join('')}
                </select>
              </div>
              <div class="field"><label for="nv-dur">${escapeHtml(t('account.results.colTime'))}</label><input id="nv-dur" name="duration" class="input mono" value="15:00" /></div>
            </div>
            <div class="field"><label for="nv-trans">${escapeHtml(t('academy.videos.contentTitle'))}</label><textarea id="nv-trans" name="transcript" class="textarea" required></textarea></div>
            <button type="submit" class="btn btn-primary">${escapeHtml(t('common.save'))}</button>
          </form>
        `,
        onMount: (el) => {
          el.querySelector('#new-vid-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const titleVal = String(fd.get('title') ?? '').trim();
            const transcriptVal = String(fd.get('transcript') ?? '').trim();
            updateState((st) => {
              st.videos.push({
                id: `vid-${Date.now()}`,
                courseId: String(fd.get('courseId') ?? ''),
                title: titleVal,
                titleEn: titleVal,
                duration: String(fd.get('duration') ?? '15:00').trim(),
                views: 0,
                status: 'Hiển thị',
                order: st.videos.length + 1,
                slides: [{ jp: titleVal, vi: transcriptVal, en: transcriptVal }],
                transcript: transcriptVal,
                transcriptEn: transcriptVal,
              });
            });
            closeModal();
            toast(t('common.saved'), 'success');
            draw();
          });
        },
      });
    });
  }

  draw();
}

// 4. Manage Exams (+ Question Builder)
export function renderAdminExams(container) {
  if (!guardAdmin(container)) return;

  function draw() {
    const s = getState();
    container.innerHTML = `
      ${header(t('admin.eyebrow'), t('admin.examsTitle'), t('admin.examsSub'))}
      ${s.exams.length ? `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${escapeHtml(t('account.results.colExam'))}</th>
                <th>${escapeHtml(t('account.results.colType'))}</th>
                <th>${escapeHtml(t('account.results.colTime'))}</th>
                <th>${escapeHtml(t('common.items'))}</th>
                <th>${escapeHtml(t('account.orders.colAmount'))}</th>
                <th>${escapeHtml(t('account.orders.colAction'))}</th>
              </tr>
            </thead>
            <tbody>
              ${s.exams.map((ex) => `
                <tr>
                  <td><strong>${escapeHtml(tData(ex, 'title'))}</strong></td>
                  <td><span class="tag tag-indigo">${escapeHtml(ex.type)} · ${escapeHtml(ex.level)}</span></td>
                  <td class="mono">${escapeHtml(t('academy.exams.minutesLabel', { minutes: ex.durationMin }))}</td>
                  <td class="mono fw-700">${escapeHtml(t('academy.exams.questionsLabel', { count: ex.questions.length }))}</td>
                  <td class="mono">${escapeHtml(ex.paid ? formatVND(ex.price) : t('common.free'))}</td>
                  <td><button type="button" class="btn btn-xs btn-primary" data-addq="${escapeHtml(ex.id)}">+ ${escapeHtml(t('common.add'))}</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : `<div class="empty-state">${escapeHtml(t('common.empty'))}</div>`}
    `;

    container.querySelectorAll('[data-addq]').forEach((b) => {
      b.addEventListener('click', () => {
        const ex = s.exams.find((x) => x.id === b.dataset.addq);
        if (!ex) return;
        openModal({
          title: `${t('common.add')} — ${tData(ex, 'title')}`,
          bodyHtml: `
            <form id="new-q-form" class="stack">
              <div class="field"><label for="nq-q">${escapeHtml(t('account.results.colExam'))} *</label><textarea id="nq-q" name="q" class="textarea jp" required></textarea></div>
              <div class="grid-2">
                <div class="field"><label for="nq-o0">A *</label><input id="nq-o0" name="o0" class="input" required /></div>
                <div class="field"><label for="nq-o1">B *</label><input id="nq-o1" name="o1" class="input" required /></div>
                <div class="field"><label for="nq-o2">C *</label><input id="nq-o2" name="o2" class="input" required /></div>
                <div class="field"><label for="nq-o3">D *</label><input id="nq-o3" name="o3" class="input" required /></div>
              </div>
              <div class="grid-2">
                <div class="field">
                  <label for="nq-ans">${escapeHtml(t('academy.exams.correctAnswer'))}</label>
                  <select id="nq-ans" name="ans" class="select">
                    <option value="0">A</option>
                    <option value="1">B</option>
                    <option value="2">C</option>
                    <option value="3">D</option>
                  </select>
                </div>
                <div class="field"><label for="nq-exp">${escapeHtml(t('academy.exams.explanation'))}</label><input id="nq-exp" name="exp" class="input" /></div>
              </div>
              <button type="submit" class="btn btn-primary">${escapeHtml(t('common.save'))}</button>
            </form>
          `,
          onMount: (el) => {
            el.querySelector('#new-q-form')?.addEventListener('submit', (e) => {
              e.preventDefault();
              const fd = new FormData(e.target);
              const qVal = String(fd.get('q') ?? '').trim();
              const expVal = String(fd.get('exp') ?? '').trim();
              updateState((st) => {
                const target = st.exams.find((x) => x.id === ex.id);
                if (target) {
                  target.questions.push({
                    q: qVal,
                    qEn: qVal,
                    options: [fd.get('o0'), fd.get('o1'), fd.get('o2'), fd.get('o3')].map((v) => String(v ?? '').trim()),
                    ans: Number(fd.get('ans')),
                    exp: expVal,
                    expEn: expVal,
                  });
                }
              });
              closeModal();
              toast(t('common.saved'), 'success');
              draw();
            });
          },
        });
      });
    });
  }

  draw();
}

// 5. Manage Payments
export function renderAdminPayments(container) {
  if (!guardAdmin(container)) return;

  let statusFilter = 'all';

  container.innerHTML = `
    ${header(
      t('admin.eyebrow'),
      t('admin.paymentsTitle'),
      t('admin.paymentsSub'),
      `<button type="button" class="btn btn-secondary btn-sm" id="ap-csv">${escapeHtml(t('admin.exportCsv'))}</button>`
    )}
    <div class="grid-3 mb-3">
      <div class="card card-compact"><div class="kpi-label">${escapeHtml(t('admin.totalOrders'))}</div><div class="kpi-value mono" id="ap-kpi-total">0</div></div>
      <div class="card card-compact"><div class="kpi-label">${escapeHtml(t('status.pending'))}</div><div class="kpi-value mono" id="ap-kpi-pending" style="color:var(--amber)">0</div></div>
      <div class="card card-compact"><div class="kpi-label">${escapeHtml(t('admin.totalRevenue'))}</div><div class="kpi-value mono" id="ap-kpi-rev" style="color:var(--matcha)">0</div></div>
    </div>
    <div class="chip-bar" id="ap-chips">
      ${[
        { value: 'all', labelKey: 'common.all' },
        { value: 'Hoàn tất', labelKey: 'status.completed' },
        { value: 'Chờ duyệt', labelKey: 'status.pending' },
      ].map((st) => `<button type="button" class="chip ${st.value === statusFilter ? 'active' : ''}" data-sf="${escapeHtml(st.value)}">${escapeHtml(t(st.labelKey))}</button>`).join('')}
    </div>
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>${escapeHtml(t('account.orders.colId'))}</th>
            <th>${escapeHtml(t('account.orders.colDate'))}</th>
            <th>${escapeHtml(t('app.roleStudent'))}</th>
            <th>${escapeHtml(t('account.orders.colItem'))}</th>
            <th>${escapeHtml(t('account.orders.colMethod'))}</th>
            <th>${escapeHtml(t('account.orders.colAmount'))}</th>
            <th>${escapeHtml(t('account.orders.colStatus'))}</th>
            <th>${escapeHtml(t('account.orders.colAction'))}</th>
          </tr>
        </thead>
        <tbody id="ap-tbody"></tbody>
      </table>
    </div>
  `;

  function updateView() {
    const s = getState();
    const list = s.payments.filter((p) => statusFilter === 'all' || p.status === statusFilter);
    const pendingCount = s.payments.filter((p) => p.status === 'Chờ duyệt').length;
    const completedTotal = s.payments
      .filter((p) => p.status === 'Hoàn tất')
      .reduce((a, b) => a + (Number(b.amount) || 0), 0);

    const kpiTotal = container.querySelector('#ap-kpi-total');
    const kpiPending = container.querySelector('#ap-kpi-pending');
    const kpiRev = container.querySelector('#ap-kpi-rev');
    if (kpiTotal) kpiTotal.textContent = String(s.payments.length);
    if (kpiPending) kpiPending.textContent = String(pendingCount);
    if (kpiRev) kpiRev.textContent = formatVND(completedTotal);

    container.querySelectorAll('#ap-chips [data-sf]').forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.sf === statusFilter);
    });

    const tbody = container.querySelector('#ap-tbody');
    if (!tbody) return;

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:24px" class="text-muted">${escapeHtml(t('common.empty'))}</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map((p) => `
      <tr>
        <td class="mono fw-600">${escapeHtml(p.id)}<div class="text-xs text-muted">${escapeHtml(p.orderId)}</div></td>
        <td class="mono text-xs">${escapeHtml(p.date || '')}</td>
        <td>${escapeHtml(p.user)}</td>
        <td class="text-xs fw-600">${escapeHtml(p.item)}</td>
        <td class="text-xs">${escapeHtml(p.method)}</td>
        <td class="mono fw-700">${escapeHtml(formatVND(p.amount))}</td>
        <td><span class="tag ${p.status === 'Hoàn tất' ? 'tag-matcha' : 'tag-amber'}">${escapeHtml(localizePaymentStatus(p.status))}</span></td>
        <td>${p.status === 'Chờ duyệt' ? `<button type="button" class="btn btn-xs btn-matcha" data-app="${escapeHtml(p.id)}">${escapeHtml(t('common.confirm'))}</button>` : '—'}</td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-app]').forEach((b) => {
      b.addEventListener('click', () => {
        updateState((st) => {
          const pay = st.payments.find((x) => x.id === b.dataset.app);
          if (!pay) return;
          pay.status = 'Hoàn tất';
          pay.date = getJSTTodayISO();
          const ord = st.orders.find((o) => o.id === pay.orderId);
          if (ord) {
            ord.status = 'Đã thanh toán';
            if (ord.itemType === 'course' && ord.itemId && !st.enrolledCourses.includes(ord.itemId)) st.enrolledCourses.push(ord.itemId);
            if (ord.itemType === 'exam' && ord.itemId && !st.unlockedExams.includes(ord.itemId)) st.unlockedExams.push(ord.itemId);
            if (ord.itemType === 'pdf' && ord.itemId && !st.unlockedPdfs.includes(ord.itemId)) st.unlockedPdfs.push(ord.itemId);
          }
        });
        toast(t('common.success'), 'success');
        updateView();
      });
    });
  }

  container.querySelectorAll('#ap-chips [data-sf]').forEach((b) => {
    b.addEventListener('click', () => {
      statusFilter = b.dataset.sf;
      updateView();
    });
  });

  container.querySelector('#ap-csv')?.addEventListener('click', () => {
    const s = getState();
    const rows = [
      ['PaymentID', 'OrderID', 'Date', 'User', 'Item', 'Method', 'Amount', 'Status'].map(csvCell).join(','),
      ...s.payments.map((p) => [p.id, p.orderId, p.date, p.user, p.item, p.method, p.amount, p.status].map(csvCell).join(',')),
    ].join('\n');
    downloadTextFile(`japan-life-payments-${getJSTTodayISO()}.csv`, rows, 'text/csv;charset=utf-8');
    toast(t('common.success'), 'success');
  });

  updateView();
}

// 6. Revenue Analytics (theme-friendly SVG chart & dynamic JST year)
export function renderAdminRevenue(container) {
  if (!guardAdmin(container)) return;

  const s = getState();
  const year = getJSTDateParts().year;
  const localeTag = getLocaleMeta().htmlLang;
  const annual = REVENUE_SERIES_12M.reduce((a, b) => a + b.rev, 0);
  const latestRev = REVENUE_SERIES_12M[REVENUE_SERIES_12M.length - 1]?.rev ?? 0;
  const prevRev = REVENUE_SERIES_12M[REVENUE_SERIES_12M.length - 2]?.rev ?? latestRev;
  const momPct = prevRev > 0 ? (((latestRev - prevRev) / prevRev) * 100).toFixed(1) : '0.0';
  const activeUsersCount = s.users.filter((u) => u.status === 'Hoạt động').length * 1420;

  const w = 680;
  const h = 210;
  const pad = 34;
  const maxV = Math.max(100, ...REVENUE_SERIES_12M.map((d) => d.rev));
  const slotW = (w - pad * 2) / REVENUE_SERIES_12M.length;
  const barW = slotW - 8;

  container.innerHTML = `
    ${header(
      t('admin.eyebrow'),
      t('admin.revenueTitle'),
      t('admin.revenueSub'),
      `<button type="button" class="btn btn-secondary btn-sm" id="rev-csv">${escapeHtml(t('admin.exportCsv'))}</button>`
    )}
    <div class="grid-4 mb-3">
      <div class="card card-compact">
        <div class="kpi-label">${escapeHtml(t('admin.totalRevenue'))} (${year})</div>
        <div class="kpi-value mono">${annual}M</div>
        <div class="kpi-note"><span class="kpi-delta-up">+28.4%</span> YoY</div>
      </div>
      <div class="card card-compact">
        <div class="kpi-label">${escapeHtml(t('admin.monthlyRevenue'))}</div>
        <div class="kpi-value mono">${latestRev}M</div>
        <div class="kpi-note"><span class="${Number(momPct) >= 0 ? 'kpi-delta-up' : 'kpi-delta-down'}">${Number(momPct) >= 0 ? '+' : ''}${momPct}%</span> MoM</div>
      </div>
      <div class="card card-compact">
        <div class="kpi-label">${escapeHtml(t('admin.activeUsers'))}</div>
        <div class="kpi-value mono">${activeUsersCount.toLocaleString(localeTag)}</div>
        <div class="kpi-note">${escapeHtml(t('status.active'))}</div>
      </div>
      <div class="card card-compact">
        <div class="kpi-label">${escapeHtml(t('admin.totalOrders'))}</div>
        <div class="kpi-value mono">${s.orders.length}</div>
        <div class="kpi-note">${escapeHtml(t('status.completed'))}: ${s.payments.filter((p) => p.status === 'Hoàn tất').length}</div>
      </div>
    </div>
    <div class="grid-sidebar-right">
      <div class="card">
        <h3 style="margin:0 0 14px;font-size:15.5px">${escapeHtml(t('admin.revenueTitle'))} — ${year}</h3>
        <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto" role="img" aria-label="${escapeHtml(t('admin.revenueTitle'))}">
          ${[0, 25, 50, 75, 100].map((tick) => {
            const y = h - pad - (tick / maxV) * (h - pad * 2);
            return `<line x1="${pad}" y1="${y}" x2="${w - pad}" y2="${y}" stroke="var(--border)" stroke-dasharray="3 3"/><text x="${pad - 6}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="var(--muted)">${tick}</text>`;
          }).join('')}
          ${REVENUE_SERIES_12M.map((d, i) => {
            const x = pad + i * slotW + 4;
            const bh = (d.rev / maxV) * (h - pad * 2);
            const y = h - pad - bh;
            const isLatest = i === REVENUE_SERIES_12M.length - 1;
            const fill = isLatest ? 'var(--torii)' : 'var(--indigo)';
            return `<g><rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="4" fill="${fill}"><title>${escapeHtml(d.m)}: ${d.rev}M</title></rect><text class="dark-chart-label" x="${x + barW / 2}" y="${y - 5}" text-anchor="middle" font-size="10" font-weight="600">${d.rev}</text><text x="${x + barW / 2}" y="${h - 12}" text-anchor="middle" font-size="11" fill="var(--muted)">${escapeHtml(d.m)}</text></g>`;
          }).join('')}
        </svg>
      </div>
      <div class="card stack">
        <h3 style="margin:0;font-size:15.5px">${escapeHtml(t('admin.totalRevenue'))}</h3>
        ${[
          { label: `JLPT (N5–N2)`, pct: 46, color: 'indigo' },
          { label: `Tokutei Ginou`, pct: 27, color: 'torii' },
          { label: t('nav.paidExams'), pct: 16, color: '' },
          { label: t('nav.jft'), pct: 11, color: 'indigo' },
        ].map((x) => `
          <div>
            <div class="row-between text-xs mb-1"><span>${escapeHtml(x.label)}</span><strong class="mono">${x.pct}%</strong></div>
            <div class="progress-track"><div class="progress-fill ${x.color}" style="width:${x.pct}%"></div></div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelector('#rev-csv')?.addEventListener('click', () => {
    const csv = [
      ['Month', `Revenue_${year}_MillionVND`].map(csvCell).join(','),
      ...REVENUE_SERIES_12M.map((r) => [r.m, r.rev].map(csvCell).join(',')),
    ].join('\n');
    downloadTextFile(`japan-life-revenue-${year}.csv`, csv, 'text/csv;charset=utf-8');
    toast(t('common.success'), 'success');
  });
}
