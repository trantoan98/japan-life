// Views: QUẢN TRỊ (6 sub-modules with live shared CRUD)
import { getState, updateState, escapeHtml, formatVND, toast, openModal, closeModal, downloadTextFile } from '../store.js';
import { REVENUE_SERIES_12M } from '../data/academy.js';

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

// 1. Quản lý người dùng
export function renderAdminUsers(container) {
  let q = '';
  let roleFilter = 'Tất cả';

  function draw() {
    const s = getState();
    const list = s.users.filter((u) => {
      if (roleFilter !== 'Tất cả' && u.role !== roleFilter) return false;
      if (q && !(u.name + u.email + u.prefecture).toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });

    container.innerHTML = `
      ${header('Quản trị', 'Quản lý người dùng', 'Thêm mới, phân quyền, khóa/mở tài khoản học viên và giảng viên trên hệ thống.', `
        <button type="button" class="btn btn-primary btn-sm" id="adm-add-user">+ Thêm người dùng</button>
      `)}
      <div class="toolbar">
        <div class="search-box">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="au-q" type="search" placeholder="Tìm theo tên, email, tỉnh..." value="${escapeHtml(q)}" />
        </div>
        <select id="au-role" class="select" style="width:auto;min-width:150px">
          ${['Tất cả', 'Học viên', 'Giảng viên', 'Quản trị viên'].map((r) => `<option ${r === roleFilter ? 'selected' : ''}>${r}</option>`).join('')}
        </select>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Họ tên</th><th>Vai trò</th><th>Gói</th><th>Khu vực / Trình độ</th><th>Ngày tham gia</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
          <tbody>
            ${list.map((u) => `
              <tr>
                <td><strong>${escapeHtml(u.name)}</strong><div class="text-xs text-muted">${escapeHtml(u.email)}</div></td>
                <td><span class="tag tag-indigo">${escapeHtml(u.role)}</span></td>
                <td><span class="tag">${escapeHtml(u.plan)}</span></td>
                <td class="text-xs">${escapeHtml(u.prefecture)} · <strong>${escapeHtml(u.level)}</strong></td>
                <td class="mono text-xs">${escapeHtml(u.joined)}</td>
                <td><span class="tag ${u.status === 'Hoạt động' ? 'tag-matcha' : 'tag-danger'}">${escapeHtml(u.status)}</span></td>
                <td>
                  <div class="row" style="gap:5px">
                    <button type="button" class="btn btn-xs btn-secondary" data-utog="${u.id}">${u.status === 'Hoạt động' ? 'Khóa' : 'Mở'}</button>
                    <button type="button" class="btn btn-xs btn-danger" data-udel="${u.id}">Xóa</button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    container.querySelector('#au-q').addEventListener('input', (e) => { q = e.target.value; draw(); });
    container.querySelector('#au-role').addEventListener('change', (e) => { roleFilter = e.target.value; draw(); });
    container.querySelectorAll('[data-utog]').forEach((b) => b.addEventListener('click', () => {
      updateState((st) => {
        const u = st.users.find((x) => x.id === b.dataset.utog);
        if (u) u.status = u.status === 'Hoạt động' ? 'Tạm khóa' : 'Hoạt động';
      });
      draw();
    }));
    container.querySelectorAll('[data-udel]').forEach((b) => b.addEventListener('click', () => {
      updateState((st) => { st.users = st.users.filter((x) => x.id !== b.dataset.udel); });
      toast('Đã xóa tài khoản', 'success');
      draw();
    }));
    container.querySelector('#adm-add-user').addEventListener('click', () => {
      openModal({
        title: 'Thêm người dùng mới',
        bodyHtml: `
          <form id="new-user-form" class="stack">
            <div class="field"><label>Họ và tên *</label><input name="name" class="input" required /></div>
            <div class="field"><label>Email *</label><input name="email" type="email" class="input" required /></div>
            <div class="grid-2">
              <div class="field"><label>Vai trò</label><select name="role" class="select"><option>Học viên</option><option>Giảng viên</option><option>Quản trị viên</option></select></div>
              <div class="field"><label>Gói</label><select name="plan" class="select"><option>Free</option><option>Pro</option><option>VIP</option></select></div>
              <div class="field"><label>Tỉnh/TP</label><input name="prefecture" class="input" value="Tokyo" /></div>
              <div class="field"><label>Trình độ</label><select name="level" class="select"><option>N5</option><option>N4</option><option>N3</option><option>N2</option><option>N1</option></select></div>
            </div>
            <button type="submit" class="btn btn-primary">Lưu người dùng</button>
          </form>
        `,
        onMount: (el) => {
          el.querySelector('#new-user-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            updateState((st) => st.users.unshift({
              id: `u-${Date.now()}`, name: String(fd.get('name')), email: String(fd.get('email')),
              role: String(fd.get('role')), plan: String(fd.get('plan')), status: 'Hoạt động',
              joined: new Date().toISOString().slice(0, 10), prefecture: String(fd.get('prefecture')), level: String(fd.get('level')),
            }));
            closeModal(); toast('Đã thêm người dùng mới', 'success'); draw();
          });
        },
      });
    });
  }
  draw();
}

// 2. Quản lý khóa học
export function renderAdminCourses(container) {
  function draw() {
    const s = getState();
    container.innerHTML = `
      ${header('Quản trị', 'Quản lý khóa học', 'Khóa học tạo hoặc xóa ở đây đồng bộ trực tiếp với danh mục Japan Academy → Khóa học.', `
        <button type="button" class="btn btn-primary btn-sm" id="ac-add">+ Tạo khóa học</button>
      `)}
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Khóa học</th><th>Phân loại</th><th>Cấp độ</th><th>Học phí</th><th>Học viên</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
          <tbody>
            ${s.courses.map((c) => `
              <tr>
                <td><strong>${escapeHtml(c.title)}</strong><div class="text-xs text-muted">${escapeHtml(c.instructor)}</div></td>
                <td><span class="tag tag-indigo">${escapeHtml(c.category)}</span></td>
                <td>${escapeHtml(c.level)}</td>
                <td class="mono fw-600">${formatVND(c.price)}</td>
                <td class="mono">${c.students.toLocaleString()}</td>
                <td><span class="tag tag-matcha">${escapeHtml(c.status)}</span></td>
                <td><button type="button" class="btn btn-xs btn-danger" data-cdel="${c.id}">Xóa</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    container.querySelectorAll('[data-cdel]').forEach((b) => b.addEventListener('click', () => {
      updateState((st) => { st.courses = st.courses.filter((x) => x.id !== b.dataset.cdel); });
      toast('Đã xóa khóa học', 'success'); draw();
    }));
    container.querySelector('#ac-add').addEventListener('click', () => {
      openModal({
        title: 'Tạo khóa học mới',
        bodyHtml: `
          <form id="new-crs-form" class="stack">
            <div class="field"><label>Tên khóa học *</label><input name="title" class="input" required placeholder="VD: JLPT N2 Luyện đọc thần tốc" /></div>
            <div class="grid-2">
              <div class="field"><label>Danh mục</label><select name="category" class="select"><option>JLPT</option><option>JFT-Basic</option><option>Tokutei Ginou</option><option>Đời sống</option></select></div>
              <div class="field"><label>Cấp độ</label><input name="level" class="input" value="N3" /></div>
              <div class="field"><label>Giảng viên</label><input name="instructor" class="input" value="Cô Thu Hà" /></div>
              <div class="field"><label>Học phí (VND)</label><input name="price" type="number" class="input mono" value="990000" /></div>
            </div>
            <div class="field"><label>Mô tả ngắn</label><textarea name="desc" class="textarea" required>Khóa học thực chiến dành cho người Việt tại Nhật.</textarea></div>
            <button type="submit" class="btn btn-primary">Xuất bản khóa học</button>
          </form>
        `,
        onMount: (el) => {
          el.querySelector('#new-crs-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            updateState((st) => st.courses.unshift({
              id: `crs-${Date.now()}`, title: String(fd.get('title')), category: String(fd.get('category')),
              level: String(fd.get('level')), instructor: String(fd.get('instructor')), price: Number(fd.get('price')) || 0,
              students: 0, lessons: 12, hours: 10, thumb: './assets/course_jlpt.jpg', status: 'Đã xuất bản',
              desc: String(fd.get('desc')), syllabus: ['Tuần 1: Tổng quan & Từ vựng', 'Tuần 2: Ngữ pháp trọng tâm', 'Tuần 3: Luyện đề thực tế'],
            }));
            closeModal(); toast('Đã tạo khóa học mới (hiển thị ngay ở Japan Academy!)', 'success'); draw();
          });
        },
      });
    });
  }
  draw();
}

// 3. Quản lý video
export function renderAdminVideos(container) {
  function draw() {
    const s = getState();
    container.innerHTML = `
      ${header('Quản trị', 'Quản lý video bài giảng', 'Ẩn/hiện hoặc thêm video mới — đồng bộ trực tiếp sang Japan Academy → Video bài giảng.', `
        <button type="button" class="btn btn-primary btn-sm" id="av-add">+ Thêm video</button>
      `)}
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Tiêu đề video</th><th>Thuộc khóa</th><th>Thời lượng</th><th>Lượt xem</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
          <tbody>
            ${s.videos.map((v) => {
              const crs = s.courses.find((c) => c.id === v.courseId);
              return `
                <tr>
                  <td><strong>${escapeHtml(v.title)}</strong></td>
                  <td class="text-xs">${escapeHtml(crs?.title || v.courseId)}</td>
                  <td class="mono">${escapeHtml(v.duration)}</td>
                  <td class="mono">${v.views.toLocaleString()}</td>
                  <td><span class="tag ${v.status === 'Hiển thị' ? 'tag-matcha' : 'tag-amber'}">${escapeHtml(v.status)}</span></td>
                  <td>
                    <div class="row" style="gap:5px">
                      <button type="button" class="btn btn-xs btn-secondary" data-vtog="${v.id}">${v.status === 'Hiển thị' ? 'Ẩn' : 'Hiện'}</button>
                      <button type="button" class="btn btn-xs btn-danger" data-vdel="${v.id}">Xóa</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
    container.querySelectorAll('[data-vtog]').forEach((b) => b.addEventListener('click', () => {
      updateState((st) => {
        const v = st.videos.find((x) => x.id === b.dataset.vtog);
        if (v) v.status = v.status === 'Hiển thị' ? 'Đang ẩn' : 'Hiển thị';
      });
      draw();
    }));
    container.querySelectorAll('[data-vdel]').forEach((b) => b.addEventListener('click', () => {
      updateState((st) => { st.videos = st.videos.filter((x) => x.id !== b.dataset.vdel); });
      draw();
    }));
    container.querySelector('#av-add').addEventListener('click', () => {
      openModal({
        title: 'Thêm video bài giảng',
        bodyHtml: `
          <form id="new-vid-form" class="stack">
            <div class="field"><label>Tiêu đề video *</label><input name="title" class="input" required /></div>
            <div class="grid-2">
              <div class="field"><label>Khóa học</label><select name="courseId" class="select">${s.courses.map((c) => `<option value="${c.id}">${escapeHtml(c.title)}</option>`).join('')}</select></div>
              <div class="field"><label>Thời lượng</label><input name="duration" class="input mono" value="15:00" /></div>
            </div>
            <div class="field"><label>Nội dung tóm tắt / Transcript</label><textarea name="transcript" class="textarea" required></textarea></div>
            <button type="submit" class="btn btn-primary">Lưu video</button>
          </form>
        `,
        onMount: (el) => {
          el.querySelector('#new-vid-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            updateState((st) => st.videos.push({
              id: `vid-${Date.now()}`, courseId: String(fd.get('courseId')), title: String(fd.get('title')),
              duration: String(fd.get('duration')), views: 0, status: 'Hiển thị', order: st.videos.length + 1,
              slides: [{ jp: String(fd.get('title')), vi: String(fd.get('transcript')) }],
              transcript: String(fd.get('transcript')),
            }));
            closeModal(); toast('Đã thêm video mới', 'success'); draw();
          });
        },
      });
    });
  }
  draw();
}

// 4. Quản lý đề thi (+ Question Builder)
export function renderAdminExams(container) {
  function draw() {
    const s = getState();
    container.innerHTML = `
      ${header('Quản trị', 'Quản lý đề thi & Ngân hàng câu hỏi', 'Thêm câu hỏi mới trực tiếp vào bất kỳ bộ đề JLPT, JFT-Basic hoặc Tokutei Ginou nào.')}
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Tên bộ đề</th><th>Loại / Cấp</th><th>Thời lượng</th><th>Số câu</th><th>Giá bán</th><th>Thao tác</th></tr></thead>
          <tbody>
            ${s.exams.map((ex) => `
              <tr>
                <td><strong>${escapeHtml(ex.title)}</strong></td>
                <td><span class="tag tag-indigo">${escapeHtml(ex.type)} · ${escapeHtml(ex.level)}</span></td>
                <td class="mono">${ex.durationMin} phút</td>
                <td class="mono fw-700">${ex.questions.length} câu</td>
                <td class="mono">${ex.paid ? formatVND(ex.price) : 'Miễn phí'}</td>
                <td><button type="button" class="btn btn-xs btn-primary" data-addq="${ex.id}">+ Thêm câu hỏi</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    container.querySelectorAll('[data-addq]').forEach((b) => b.addEventListener('click', () => {
      const ex = s.exams.find((x) => x.id === b.dataset.addq);
      openModal({
        title: `Thêm câu hỏi — ${ex.title}`,
        bodyHtml: `
          <form id="new-q-form" class="stack">
            <div class="field"><label>Nội dung câu hỏi *</label><textarea name="q" class="textarea jp" required placeholder="VD: 「病院」の意味は？"></textarea></div>
            <div class="grid-2">
              <div class="field"><label>Đáp án A *</label><input name="o0" class="input" required /></div>
              <div class="field"><label>Đáp án B *</label><input name="o1" class="input" required /></div>
              <div class="field"><label>Đáp án C *</label><input name="o2" class="input" required /></div>
              <div class="field"><label>Đáp án D *</label><input name="o3" class="input" required /></div>
            </div>
            <div class="grid-2">
              <div class="field"><label>Đáp án đúng</label><select name="ans" class="select"><option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="3">D</option></select></div>
              <div class="field"><label>Giải thích ngắn</label><input name="exp" class="input" /></div>
            </div>
            <button type="submit" class="btn btn-primary">Thêm vào đề thi</button>
          </form>
        `,
        onMount: (el) => {
          el.querySelector('#new-q-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            updateState((st) => {
              const target = st.exams.find((x) => x.id === ex.id);
              if (target) target.questions.push({
                q: String(fd.get('q')),
                options: [fd.get('o0'), fd.get('o1'), fd.get('o2'), fd.get('o3')].map(String),
                ans: Number(fd.get('ans')),
                exp: String(fd.get('exp')),
              });
            });
            closeModal(); toast('Đã thêm câu hỏi vào đề thi!', 'success'); draw();
          });
        },
      });
    }));
  }
  draw();
}

// 5. Quản lý thanh toán
export function renderAdminPayments(container) {
  let statusFilter = 'Tất cả';
  function draw() {
    const s = getState();
    const list = s.payments.filter((p) => statusFilter === 'Tất cả' || p.status === statusFilter);
    const completedTotal = s.payments.filter((p) => p.status === 'Hoàn tất').reduce((a, b) => a + b.amount, 0);

    container.innerHTML = `
      ${header('Quản trị', 'Quản lý giao dịch thanh toán', 'Duyệt các giao dịch chuyển khoản / Konbini Pay để tự động kích hoạt khóa học cho học viên.')}
      <div class="grid-3 mb-3">
        <div class="card card-compact"><div class="kpi-label">Tổng giao dịch</div><div class="kpi-value mono">${s.payments.length}</div></div>
        <div class="card card-compact"><div class="kpi-label">Chờ duyệt</div><div class="kpi-value mono" style="color:var(--amber)">${s.payments.filter((p) => p.status === 'Chờ duyệt').length}</div></div>
        <div class="card card-compact"><div class="kpi-label">Doanh thu đã xác nhận</div><div class="kpi-value mono" style="color:var(--matcha)">${formatVND(completedTotal)}</div></div>
      </div>
      <div class="chip-bar">
        ${['Tất cả', 'Hoàn tất', 'Chờ duyệt'].map((st) => `<button type="button" class="chip ${st === statusFilter ? 'active' : ''}" data-sf="${st}">${st}</button>`).join('')}
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Mã GD</th><th>Mã đơn</th><th>Học viên</th><th>Sản phẩm</th><th>Phương thức</th><th>Số tiền</th><th>Trạng thái</th><th>Duyệt</th></tr></thead>
          <tbody>
            ${list.map((p) => `
              <tr>
                <td class="mono fw-600">${escapeHtml(p.id)}</td>
                <td class="mono text-xs">${escapeHtml(p.orderId)}</td>
                <td>${escapeHtml(p.user)}</td>
                <td class="text-xs fw-600">${escapeHtml(p.item)}</td>
                <td class="text-xs">${escapeHtml(p.method)}</td>
                <td class="mono fw-700">${formatVND(p.amount)}</td>
                <td><span class="tag ${p.status === 'Hoàn tất' ? 'tag-matcha' : 'tag-amber'}">${escapeHtml(p.status)}</span></td>
                <td>${p.status === 'Chờ duyệt' ? `<button type="button" class="btn btn-xs btn-matcha" data-app="${p.id}">Duyệt</button>` : '—'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    container.querySelectorAll('[data-sf]').forEach((b) => b.addEventListener('click', () => { statusFilter = b.dataset.sf; draw(); }));
    container.querySelectorAll('[data-app]').forEach((b) => b.addEventListener('click', () => {
      updateState((st) => {
        const pay = st.payments.find((x) => x.id === b.dataset.app);
        if (!pay) return;
        pay.status = 'Hoàn tất';
        const ord = st.orders.find((o) => o.id === pay.orderId);
        if (ord) {
          ord.status = 'Đã thanh toán';
          if (ord.itemType === 'course' && !st.enrolledCourses.includes(ord.itemId)) st.enrolledCourses.push(ord.itemId);
          if (ord.itemType === 'exam' && !st.unlockedExams.includes(ord.itemId)) st.unlockedExams.push(ord.itemId);
        }
      });
      toast('Đã duyệt thanh toán & kích hoạt nội dung!', 'success'); draw();
    }));
  }
  draw();
}

// 6. Thống kê doanh thu
export function renderAdminRevenue(container) {
  const s = getState();
  const annual = REVENUE_SERIES_12M.reduce((a, b) => a + b.rev, 0);
  const w = 680, h = 210, pad = 34;
  const maxV = 100;
  const barW = (w - pad * 2) / REVENUE_SERIES_12M.length - 8;

  container.innerHTML = `
    ${header('Quản trị', 'Thống kê doanh thu', 'Báo cáo tăng trưởng doanh thu theo tháng (đơn vị: triệu đồng) và cơ cấu theo sản phẩm.', `
      <button type="button" class="btn btn-secondary btn-sm" id="rev-csv">Xuất file CSV</button>
    `)}
    <div class="grid-4 mb-3">
      <div class="card card-compact"><div class="kpi-label">Tổng doanh thu năm 2026</div><div class="kpi-value">${annual} tr₫</div><div class="kpi-note"><span class="kpi-delta-up">+28.4%</span> YoY</div></div>
      <div class="card card-compact"><div class="kpi-label">Doanh thu tháng 12</div><div class="kpi-value">92 tr₫</div><div class="kpi-note"><span class="kpi-delta-up">+13.6%</span> so với T11</div></div>
      <div class="card card-compact"><div class="kpi-label">Tổng học viên</div><div class="kpi-value">${(s.users.length * 1420).toLocaleString('vi-VN')}</div><div class="kpi-note">Tăng trưởng ổn định</div></div>
      <div class="card card-compact"><div class="kpi-label">Giá trị đơn TB (ARPU)</div><div class="kpi-value">1.08 tr₫</div><div class="kpi-note">Tỷ lệ hoàn tất 94%</div></div>
    </div>
    <div class="grid-sidebar-right">
      <div class="card">
        <h3 style="margin:0 0 14px;font-size:15.5px">Doanh thu 12 tháng năm 2026 (triệu VND)</h3>
        <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto">
          ${[0, 25, 50, 75, 100].map((tick) => {
            const y = h - pad - (tick / maxV) * (h - pad * 2);
            return `<line x1="${pad}" y1="${y}" x2="${w - pad}" y2="${y}" stroke="#E6E0D6" stroke-dasharray="3 3"/><text x="${pad - 6}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="#70685E">${tick}</text>`;
          }).join('')}
          ${REVENUE_SERIES_12M.map((d, i) => {
            const x = pad + i * ((w - pad * 2) / REVENUE_SERIES_12M.length) + 4;
            const bh = (d.rev / maxV) * (h - pad * 2);
            const y = h - pad - bh;
            return `<rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="4" fill="${i === 11 ? '#C43A2B' : '#1F3B5C'}"/><text x="${x + barW / 2}" y="${y - 5}" text-anchor="middle" font-size="10" font-weight="600" fill="#1C1A17">${d.rev}</text><text x="${x + barW / 2}" y="${h - 12}" text-anchor="middle" font-size="11" fill="#70685E">${d.m}</text>`;
          }).join('')}
        </svg>
      </div>
      <div class="card stack">
        <h3 style="margin:0;font-size:15.5px">Cơ cấu doanh thu</h3>
        ${[
          { name: 'Khóa học JLPT (N5–N2)', pct: 46, color: 'indigo' },
          { name: 'Khóa học Tokutei Ginou', pct: 27, color: 'torii' },
          { name: 'Đề thi VIP có trả phí', pct: 16, color: '' },
          { name: 'JFT-Basic & Cẩm nang', pct: 11, color: 'indigo' },
        ].map((x) => `
          <div>
            <div class="row-between text-xs mb-1"><span>${x.name}</span><strong class="mono">${x.pct}%</strong></div>
            <div class="progress-track"><div class="progress-fill ${x.color}" style="width:${x.pct}%"></div></div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelector('#rev-csv').addEventListener('click', () => {
    const csv = ['Thang,DoanhThu_TrieuVND', ...REVENUE_SERIES_12M.map((r) => `${r.m},${r.rev}`)].join('\n');
    downloadTextFile('japan-life-revenue-2026.csv', csv, 'text/csv;charset=utf-8');
    toast('Đã xuất báo cáo doanh thu CSV', 'success');
  });
}
