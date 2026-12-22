// Views: TÀI KHOẢN (6 sub-modules)
import { getState, updateState, escapeHtml, formatVND, toast, openModal, logHistory, resetDemoState } from '../store.js';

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

// 1. Hồ sơ cá nhân
export function renderProfile(container) {
  const s = getState();
  const p = s.profile;
  const daysLeft = Math.max(0, Math.ceil((new Date(p.targetDate) - new Date()) / 86400000));

  container.innerHTML = `
    ${header('Tài khoản', 'Hồ sơ cá nhân', 'Quản lý thông tin cư trú tại Nhật, mục tiêu thi JLPT và tùy chọn thông báo.', `
      <button type="button" class="btn btn-secondary btn-sm" id="pf-reset">Khôi phục dữ liệu mẫu</button>
    `)}
    <div class="grid-sidebar-left">
      <div class="card stack" style="text-align:center;align-items:center">
        <div style="width:76px;height:76px;border-radius:50%;background:var(--indigo);color:#fff;display:grid;place-items:center;font-size:26px;font-weight:800">
          ${escapeHtml((p.name || 'JL').split(' ').slice(-2).map((x) => x[0]).join(''))}
        </div>
        <div>
          <h2 style="margin:0;font-size:19px">${escapeHtml(p.name)}</h2>
          <div class="text-xs text-muted">${escapeHtml(p.email)}</div>
        </div>
        <span class="tag tag-indigo">${escapeHtml(s.role)} · Trình độ ${escapeHtml(p.level)}</span>
        <hr class="divider" style="width:100%;margin:4px 0"/>
        <div style="width:100%;text-align:left" class="stack">
          <div class="row-between text-xs"><span class="text-muted">Mục tiêu thi</span><strong class="mono">Còn ${daysLeft} ngày</strong></div>
          <div class="row-between text-xs"><span class="text-muted">Chuỗi học</span><strong>🔥 ${p.streak} ngày</strong></div>
          <div class="row-between text-xs"><span class="text-muted">Khóa học</span><strong>${s.enrolledCourses.length} khóa</strong></div>
        </div>
      </div>

      <form id="pf-form" class="card stack">
        <h3 style="margin:0;font-size:16px">Thông tin cá nhân &amp; Mục tiêu học</h3>
        <div class="grid-2">
          <div class="field"><label>Họ và tên</label><input name="name" class="input" value="${escapeHtml(p.name)}" required /></div>
          <div class="field"><label>Email</label><input name="email" class="input" type="email" value="${escapeHtml(p.email)}" required /></div>
          <div class="field"><label>Số điện thoại Nhật</label><input name="phone" class="input mono" value="${escapeHtml(p.phone)}" /></div>
          <div class="field"><label>Khu vực cư trú</label><input name="prefecture" class="input" value="${escapeHtml(p.prefecture)}" /></div>
          <div class="field"><label>Diện Visa hiện tại</label><input name="visa" class="input" value="${escapeHtml(p.visa)}" /></div>
          <div class="field"><label>Trình độ tiếng Nhật</label>
            <select name="level" class="select">
              ${['N5', 'N4', 'N3', 'N2', 'N1'].map((l) => `<option ${l === p.level ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
          </div>
          <div class="field"><label>Mục tiêu học tập</label><input name="target" class="input" value="${escapeHtml(p.target)}" /></div>
          <div class="field"><label>Ngày thi dự kiến</label><input name="targetDate" class="input mono" type="date" value="${escapeHtml(p.targetDate)}" /></div>
        </div>
        <hr class="divider" style="margin:4px 0"/>
        <div class="stack" style="gap:8px">
          <label class="row text-sm"><input type="checkbox" name="notifyTrash" ${p.notifyTrash ? 'checked' : ''} style="accent-color:var(--torii)"/> Nhắc lịch đổ rác buổi tối trước 20:00</label>
          <label class="row text-sm"><input type="checkbox" name="notifyExam" ${p.notifyExam ? 'checked' : ''} style="accent-color:var(--torii)"/> Nhắc lịch đăng ký thi JLPT / JFT-Basic</label>
          <label class="row text-sm"><input type="checkbox" name="notifyFx" ${p.notifyFx ? 'checked' : ''} style="accent-color:var(--torii)"/> Cảnh báo biến động tỷ giá JPY/VND</label>
        </div>
        <div class="row" style="justify-content:flex-end">
          <button type="submit" class="btn btn-primary">Lưu thay đổi</button>
        </div>
      </form>
    </div>
  `;

  container.querySelector('#pf-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    updateState((st) => {
      st.profile.name = String(fd.get('name')).trim();
      st.profile.email = String(fd.get('email')).trim();
      st.profile.phone = String(fd.get('phone')).trim();
      st.profile.prefecture = String(fd.get('prefecture')).trim();
      st.profile.visa = String(fd.get('visa')).trim();
      st.profile.level = String(fd.get('level'));
      st.profile.target = String(fd.get('target')).trim();
      st.profile.targetDate = String(fd.get('targetDate'));
      st.profile.notifyTrash = fd.get('notifyTrash') === 'on';
      st.profile.notifyExam = fd.get('notifyExam') === 'on';
      st.profile.notifyFx = fd.get('notifyFx') === 'on';
    });
    toast('Đã lưu thông tin hồ sơ cá nhân', 'success');
  });
  container.querySelector('#pf-reset').addEventListener('click', () => {
    resetDemoState();
    renderProfile(container);
  });
}

// 2. Khóa học của tôi
export function renderMyCourses(container, navigate) {
  const s = getState();
  const mine = s.courses.filter((c) => s.enrolledCourses.includes(c.id));

  container.innerHTML = `
    ${header('Tài khoản', 'Khóa học của tôi', 'Tiếp tục bài giảng đang dở và theo dõi tiến độ từng khóa đã đăng ký.', `
      <button type="button" class="btn btn-indigo btn-sm" id="mc-browse">Khám phá thêm khóa học</button>
    `)}
    ${mine.length ? `
      <div class="grid-3">
        ${mine.map((c, idx) => {
          const pct = idx === 0 ? 64 : 28;
          return `
            <article class="card card-compact course-card">
              <img class="course-thumb" src="${escapeHtml(c.thumb)}" alt="${escapeHtml(c.title)}" />
              <span class="tag tag-matcha mb-1" style="width:fit-content">Đang học</span>
              <h3 style="margin:6px 0;font-size:15.5px">${escapeHtml(c.title)}</h3>
              <div class="text-xs text-muted mb-2">${escapeHtml(c.instructor)}</div>
              <div class="row-between text-xs mb-1"><span>Tiến độ</span><strong class="mono">${pct}%</strong></div>
              <div class="progress-track mb-3"><div class="progress-fill" style="width:${pct}%"></div></div>
              <div class="course-card-footer">
                <button type="button" class="btn btn-primary btn-sm" style="width:100%" data-resume="${c.id}">Tiếp tục học →</button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    ` : '<div class="empty-state">Bạn chưa đăng ký khóa học nào.</div>'}
  `;
  container.querySelector('#mc-browse').addEventListener('click', () => navigate('academy-courses'));
  container.querySelectorAll('[data-resume]').forEach((b) => b.addEventListener('click', () => navigate('academy-videos')));
}

// 3. Lịch sử học tập
export function renderHistory(container) {
  const s = getState();
  const cells = Array.from({ length: 48 }, (_, i) => {
    const level = (i * 7 + s.historyLog.length) % 5;
    return `<div class="hm-cell ${level ? 'hm-l' + level : ''}" title="Ngày hoạt động mức ${level}"></div>`;
  }).join('');

  container.innerHTML = `
    ${header('Tài khoản', 'Lịch sử học tập', 'Nhật ký tự động ghi lại mọi bài học, thẻ Flashcard, thủ tục và bài thi bạn hoàn thành.')}
    <div class="grid-sidebar-left">
      <div class="card stack">
        <div class="kpi-label">Biểu đồ duy trì 8 tuần</div>
        <div class="heatmap" style="grid-template-columns:repeat(12,1fr)">${cells}</div>
        <div class="row-between text-xs text-muted"><span>Ít</span><span>Nhiều</span></div>
        <hr class="divider" style="margin:4px 0"/>
        <div class="row-between text-sm"><span>Từ vựng đã thuộc</span><strong class="mono">${s.learnedVocab.length}</strong></div>
        <div class="row-between text-sm"><span>Ngữ pháp đã học</span><strong class="mono">${s.learnedGrammar.length}</strong></div>
        <div class="row-between text-sm"><span>Video hoàn thành</span><strong class="mono">${s.completedVideos.length}</strong></div>
      </div>
      <div class="card">
        <h3 style="margin:0 0 12px;font-size:15.5px">Hoạt động gần đây (${s.historyLog.length})</h3>
        <div class="stack" style="gap:8px">
          ${s.historyLog.map((h) => `
            <div class="row-between" style="padding:10px 12px;border:1px solid var(--border);border-radius:8px;flex-wrap:wrap;gap:6px">
              <div>
                <span class="tag tag-indigo">${escapeHtml(h.category)}</span>
                <span class="text-sm fw-600" style="margin-left:8px">${escapeHtml(h.text)}</span>
              </div>
              <span class="mono text-xs text-muted">${escapeHtml(h.date)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

// 4. Kết quả thi
export function renderResults(container) {
  const s = getState();
  const avg = s.examResults.length ? Math.round(s.examResults.reduce((a, b) => a + b.pct, 0) / s.examResults.length) : 0;
  const passCount = s.examResults.filter((r) => r.passed).length;

  container.innerHTML = `
    ${header('Tài khoản', 'Kết quả thi thử', 'Theo dõi điểm số các lần thi thử JLPT, JFT-Basic và Tokutei Ginou.')}
    <div class="grid-3 mb-3">
      <div class="card card-compact"><div class="kpi-label">Tổng số bài thi</div><div class="kpi-value mono">${s.examResults.length}</div></div>
      <div class="card card-compact"><div class="kpi-label">Số bài đạt chuẩn</div><div class="kpi-value mono" style="color:var(--matcha)">${passCount}</div></div>
      <div class="card card-compact"><div class="kpi-label">Điểm trung bình</div><div class="kpi-value mono" style="color:var(--indigo)">${avg}%</div></div>
    </div>
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Ngày thi</th><th>Đề thi</th><th>Phân loại</th><th>Điểm số</th><th>Thời gian</th><th>Kết quả</th></tr></thead>
        <tbody>
          ${s.examResults.map((r) => `
            <tr>
              <td class="mono">${escapeHtml(r.date)}</td>
              <td><strong>${escapeHtml(r.title)}</strong></td>
              <td><span class="tag tag-indigo">${escapeHtml(r.type)}</span></td>
              <td class="mono fw-700">${r.scaled ? `${r.scaled}/250` : `${r.score}/${r.total}`} (${r.pct}%)</td>
              <td class="mono text-xs">${Math.floor((r.timeSec || 0) / 60)}p ${(r.timeSec || 0) % 60}s</td>
              <td><span class="tag ${r.passed ? 'tag-matcha' : 'tag-danger'}">${r.passed ? 'ĐỖ' : 'CHƯA ĐẠT'}</span></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

// 5. Đơn hàng
export function renderOrders(container, navigate) {
  const s = getState();
  container.innerHTML = `
    ${header('Tài khoản', 'Đơn hàng của tôi', 'Tra cứu lịch sử mua khóa học, bộ đề VIP và tải biên lai điện tử.')}
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Mã đơn</th><th>Ngày</th><th>Sản phẩm</th><th>Thanh toán</th><th>Số tiền</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
        <tbody>
          ${s.orders.map((o) => `
            <tr>
              <td class="mono fw-600">${escapeHtml(o.id)}</td>
              <td class="mono text-xs">${escapeHtml(o.date)}</td>
              <td><strong>${escapeHtml(o.item)}</strong></td>
              <td class="text-xs">${escapeHtml(o.method)}</td>
              <td class="mono fw-700">${formatVND(o.amount)}</td>
              <td><span class="tag ${o.status === 'Đã thanh toán' ? 'tag-matcha' : o.status === 'Chờ thanh toán' ? 'tag-amber' : 'tag-danger'}">${escapeHtml(o.status)}</span></td>
              <td>
                ${o.status === 'Chờ thanh toán'
                  ? `<button type="button" class="btn btn-xs btn-primary" data-payord="${o.id}">Thanh toán ngay</button>`
                  : `<button type="button" class="btn btn-xs btn-secondary" data-inv="${o.id}">Hóa đơn</button>`
                }
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
  container.querySelectorAll('[data-inv]').forEach((b) => b.addEventListener('click', () => {
    const o = s.orders.find((x) => x.id === b.dataset.inv);
    openModal({
      title: `Hóa đơn ${o.id}`,
      bodyHtml: `<div class="stack"><div class="row-between"><span>Ngày lập</span><strong class="mono">${o.date}</strong></div><div class="row-between"><span>Nội dung</span><strong>${escapeHtml(o.item)}</strong></div><div class="row-between"><span>Phương thức</span><span>${escapeHtml(o.method)}</span></div><hr class="divider"/><div class="row-between"><strong>Tổng cộng</strong><strong class="mono" style="font-size:18px;color:var(--torii)">${formatVND(o.amount)}</strong></div></div>`,
    });
  }));
  container.querySelectorAll('[data-payord]').forEach((b) => b.addEventListener('click', () => {
    const o = s.orders.find((x) => x.id === b.dataset.payord);
    updateState((st) => {
      const target = st.orders.find((x) => x.id === o.id);
      if (target) target.status = 'Đã thanh toán';
      if (o.itemType === 'course' && !st.enrolledCourses.includes(o.itemId)) st.enrolledCourses.push(o.itemId);
      if (o.itemType === 'exam' && !st.unlockedExams.includes(o.itemId)) st.unlockedExams.push(o.itemId);
      st.payments.unshift({ id: `PAY-${Math.floor(9100 + Math.random() * 800)}`, orderId: o.id, user: st.profile.name, item: o.item, amount: o.amount, method: o.method, date: new Date().toISOString().slice(0, 10), status: 'Hoàn tất' });
      logHistory('Thanh toán', `Hoàn tất đơn hàng ${o.id}`);
    });
    toast('Thanh toán thành công! Đã mở khóa sản phẩm.', 'success');
    renderOrders(container, navigate);
  }));
}

// 6. Thanh toán & Giỏ hàng
export function renderBilling(container, navigate) {
  let method = 'PayPay';
  let promoInput = '';
  let discountPct = 0;

  function draw() {
    const s = getState();
    const subtotal = s.cart.reduce((sum, item) => sum + item.price, 0);
    const discount = Math.round((subtotal * discountPct) / 100);
    const total = Math.max(0, subtotal - discount);

    container.innerHTML = `
      ${header('Tài khoản', 'Giỏ hàng & Thanh toán', 'Hỗ trợ PayPay, Konbini Pay, Visa/JCB và chuyển khoản ngân hàng JP/VN. Mã giảm giá thử nghiệm: JAPAN2026.')}
      <div class="grid-sidebar-right">
        <div class="card stack">
          <h3 style="margin:0;font-size:16px">Giỏ hàng hiện tại (${s.cart.length})</h3>
          ${s.cart.length ? `
            <div class="stack" style="gap:8px">
              ${s.cart.map((item, idx) => `
                <div class="row-between" style="padding:12px;border:1px solid var(--border);border-radius:9px">
                  <div>
                    <span class="tag tag-indigo">${item.type === 'course' ? 'Khóa học' : 'Bộ đề VIP'}</span>
                    <div class="fw-700 mt-1">${escapeHtml(item.title)}</div>
                  </div>
                  <div class="row">
                    <strong class="mono">${formatVND(item.price)}</strong>
                    <button type="button" class="btn btn-xs btn-ghost" data-rm="${idx}">✕</button>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="empty-state">
              Giỏ hàng đang trống.
              <div class="mt-2"><button type="button" class="btn btn-sm btn-indigo" id="bl-shop">Xem khóa học &amp; đề thi</button></div>
            </div>
          `}
          <hr class="divider"/>
          <h3 style="margin:0;font-size:15px">Chọn phương thức thanh toán</h3>
          <div class="grid-2">
            ${['PayPay', 'Konbini Pay', 'Thẻ Visa / JCB', 'Chuyển khoản JP/VN'].map((m) => `
              <button type="button" class="option-item ${m === method ? 'selected' : ''}" data-meth="${escapeHtml(m)}">
                <span class="option-key">${m === method ? '✓' : '○'}</span>
                <strong>${escapeHtml(m)}</strong>
              </button>
            `).join('')}
          </div>
        </div>
        <aside class="card stack">
          <h3 style="margin:0;font-size:15.5px">Tóm tắt đơn hàng</h3>
          <div class="row">
            <input id="bl-promo" class="input mono" placeholder="Mã giảm: JAPAN2026" value="${escapeHtml(promoInput)}" />
            <button type="button" class="btn btn-secondary btn-sm" id="bl-apply">Áp dụng</button>
          </div>
          <div class="row-between text-sm"><span>Tạm tính</span><span class="mono">${subtotal === 0 ? '0₫' : formatVND(subtotal)}</span></div>
          <div class="row-between text-sm"><span>Giảm giá (${discountPct}%)</span><span class="mono" style="color:var(--matcha)">${discount > 0 ? '−' + formatVND(discount) : '0₫'}</span></div>
          <hr class="divider" style="margin:4px 0"/>
          <div class="row-between"><strong>Thanh toán</strong><strong class="mono" style="font-size:20px;color:var(--torii)">${total === 0 ? '0₫' : formatVND(total)}</strong></div>
          <button type="button" class="btn btn-primary" id="bl-checkout" ${s.cart.length === 0 ? 'disabled' : ''}>Xác nhận thanh toán</button>
          <p class="text-xs text-muted" style="margin:0">Đây là giao diện mô phỏng thanh toán cục bộ; khóa học/đề thi sẽ mở khóa tức thì sau khi xác nhận.</p>
        </aside>
      </div>
    `;

    container.querySelector('#bl-shop')?.addEventListener('click', () => navigate('academy-courses'));
    container.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => {
      updateState((st) => st.cart.splice(Number(b.dataset.rm), 1));
      draw();
    }));
    container.querySelectorAll('[data-meth]').forEach((b) => b.addEventListener('click', () => { method = b.dataset.meth; draw(); }));
    container.querySelector('#bl-apply').addEventListener('click', () => {
      promoInput = container.querySelector('#bl-promo').value.trim().toUpperCase();
      if (promoInput === 'JAPAN2026') { discountPct = 20; toast('Đã áp dụng giảm 20%!', 'success'); }
      else { discountPct = 0; toast('Mã giảm giá không hợp lệ (thử JAPAN2026)', 'error'); }
      draw();
    });
    container.querySelector('#bl-checkout').addEventListener('click', () => {
      if (!s.cart.length) return;
      updateState((st) => {
        const now = new Date().toISOString().slice(0, 10);
        st.cart.forEach((item, i) => {
          const itemAmt = Math.round(item.price * (1 - discountPct / 100));
          const oid = `ORD-2026-${Math.floor(200 + Math.random() * 700)}${i}`;
          st.orders.unshift({ id: oid, date: now, item: item.title, itemType: item.type, itemId: item.id, amount: itemAmt, method, status: 'Đã thanh toán' });
          st.payments.unshift({ id: `PAY-${Math.floor(9200 + Math.random() * 700)}${i}`, orderId: oid, user: st.profile.name, item: item.title, amount: itemAmt, method, date: now, status: 'Hoàn tất' });
          if (item.type === 'course' && !st.enrolledCourses.includes(item.id)) st.enrolledCourses.push(item.id);
          if (item.type === 'exam' && !st.unlockedExams.includes(item.id)) st.unlockedExams.push(item.id);
        });
        st.cart = [];
        logHistory('Thanh toán', `Hoàn tất thanh toán qua ${method}`);
      });
      toast('Thanh toán thành công! Đã mở khóa nội dung.', 'success');
      navigate('account-orders');
    });
  }
  draw();
}
