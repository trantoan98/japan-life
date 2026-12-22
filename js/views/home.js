// View: Trang chủ (JAPAN LIFE)
import { getState, escapeHtml, formatVND } from '../store.js';
import { HOLIDAYS_JP, FX_BASE_RATES, TRASH_WARDS, WEATHER_CITIES } from '../data/life.js';

export function renderHome(container, navigate) {
  const s = getState();
  const tokyo = WEATHER_CITIES[0];
  const ward = TRASH_WARDS.find((w) => w.ward === s.selectedWard) || TRASH_WARDS[0];
  const dayNames = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
  const todayDay = dayNames[new Date().getDay()];
  const todayTrash = ward.schedule[todayDay]?.[0] || 'Nghỉ thu gom';

  const nextHoliday = HOLIDAYS_JP.find((h) => h.date >= '2026-12-22') || HOLIDAYS_JP[0];
  const dueCards = s.flashcards.length;
  const vocabDone = s.learnedVocab.length;
  const grammarDone = s.learnedGrammar.length;
  const coursePct = Math.min(100, Math.round(((vocabDone + grammarDone + s.completedVideos.length * 2) / 30) * 100));

  const featuredCourses = s.courses.slice(0, 3);
  const nowJP = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', weekday: 'long', day: '2-digit', month: '2-digit' }).format(new Date());

  container.innerHTML = `
    <section class="hero-banner">
      <div class="hero-content">
        <span class="hero-kicker">Cẩm nang &amp; Học viện số tại Nhật Bản</span>
        <h1>Sống vững vàng tại Nhật, học tiếng Nhật mỗi ngày.</h1>
        <p>Xin chào <strong>${escapeHtml(s.profile.name)}</strong>. Tra cứu lịch đổ rác, tỷ giá, tàu điện, thủ tục hành chính, luyện thi JLPT / JFT-Basic / Tokutei Ginou — tất cả trong một không gian tối giản.</p>
        <div class="row-wrap mt-1">
          <button type="button" class="btn btn-primary" data-go="study-flashcard">Ôn ${dueCards} thẻ Flashcard</button>
          <button type="button" class="btn btn-indigo" data-go="academy-jlpt">Thi thử JLPT / JFT</button>
          <button type="button" class="btn btn-secondary" data-go="life-nearby">Tìm địa điểm gần đây</button>
        </div>
      </div>
      <div class="hero-media">
        <img src="./assets/hero_japan_life.jpg" alt="Phố cổ Yanaka Tokyo trong nắng sớm" />
        <span class="hero-media-caption">東京・谷中 · ${escapeHtml(nowJP)} (JST)</span>
      </div>
    </section>

    <section class="grid-4 mb-3">
      <div class="card card-compact card-hover" style="cursor:pointer" data-go="life-weather">
        <div class="kpi-label">Thời tiết Tokyo</div>
        <div class="kpi-value">${tokyo.icon} ${tokyo.temp}°C</div>
        <div class="kpi-note">${escapeHtml(tokyo.cond)} · ${escapeHtml(tokyo.umbrella)}</div>
      </div>
      <div class="card card-compact card-hover" style="cursor:pointer" data-go="life-fx">
        <div class="kpi-label">Tỷ giá tham khảo JPY → VND</div>
        <div class="kpi-value mono">¥1 = ${FX_BASE_RATES.JPY_VND}₫</div>
        <div class="kpi-note"><span class="kpi-delta-up">+0.8%</span> so với đầu tháng</div>
      </div>
      <div class="card card-compact card-hover" style="cursor:pointer" data-go="life-trash">
        <div class="kpi-label">Lịch đổ rác (${escapeHtml(todayDay)})</div>
        <div class="kpi-value" style="font-size:16px;margin:8px 0 4px;">${escapeHtml(todayTrash)}</div>
        <div class="kpi-note">${escapeHtml(ward.ward.split(' ')[0])} · Trước 08:00</div>
      </div>
      <div class="card card-compact card-hover" style="cursor:pointer" data-go="life-holidays">
        <div class="kpi-label">Ngày lễ sắp tới</div>
        <div class="kpi-value" style="font-size:17px;margin:8px 0 4px;">${escapeHtml(nextHoliday.name)}</div>
        <div class="kpi-note mono">${escapeHtml(nextHoliday.date)} · ${escapeHtml(nextHoliday.jp)}</div>
      </div>
    </section>

    <div class="grid-sidebar-right mb-3">
      <section class="card">
        <div class="row-between mb-2">
          <div>
            <h2 class="section-title">Lối tắt tiện ích cuộc sống</h2>
            <p class="text-sm text-muted" style="margin:2px 0 0">Truy cập nhanh các công cụ dùng hàng ngày tại Nhật Bản</p>
          </div>
          <button type="button" class="link-more" data-go="life-map">Mở bản đồ →</button>
        </div>
        <div class="grid-3">
          ${[
            { k: 'life-nearby', ic: '📍', t: 'Địa điểm gần đây', d: 'Siêu thị Việt, Konbini, Shiyakusho' },
            { k: 'life-transit', ic: '🚆', t: 'Giao thông', d: 'Tìm tuyến tàu & tình trạng JR' },
            { k: 'life-fx', ic: '💱', t: 'Chuyển tiền JPY–VND', d: 'So sánh Wise, Smiles, DCOM' },
            { k: 'life-trash', ic: '♻️', t: 'Phân loại rác', d: 'Tra cứu nhanh theo từng quận' },
            { k: 'life-emergency', ic: '🚑', t: 'Bệnh viện & 119', d: 'Mẫu câu gọi cấp cứu tiếng Nhật' },
            { k: 'life-admin', ic: '📄', t: 'Thủ tục hành chính', d: 'Visa, My Number, thuế cuối năm' },
          ].map((x) => `
            <button type="button" class="card card-compact card-hover" style="text-align:left;border:1px solid var(--border);background:var(--surface-warm)" data-go="${x.k}">
              <div style="font-size:19px;margin-bottom:6px">${x.ic}</div>
              <div class="fw-700" style="font-size:13.5px">${x.t}</div>
              <div class="text-xs text-muted mt-1">${x.d}</div>
            </button>
          `).join('')}
        </div>
      </section>

      <section class="card">
        <div class="row-between mb-2">
          <h2 class="section-title">Tiến độ học tập</h2>
          <span class="tag tag-matcha">${escapeHtml(s.profile.level)} → N3</span>
        </div>
        <div class="mb-2">
          <div class="row-between text-sm mb-1">
            <span>Mục tiêu: ${escapeHtml(s.profile.target)}</span>
            <strong class="mono">${coursePct}%</strong>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${coursePct}%"></div></div>
        </div>
        <div class="grid-2 mt-2 mb-2">
          <div style="padding:10px;border-radius:8px;background:var(--bg)">
            <div class="text-xs text-muted">Từ vựng đã thuộc</div>
            <div class="fw-700 mono" style="font-size:18px">${vocabDone} từ</div>
          </div>
          <div style="padding:10px;border-radius:8px;background:var(--bg)">
            <div class="text-xs text-muted">Bài thi đã làm</div>
            <div class="fw-700 mono" style="font-size:18px">${s.examResults.length} đề</div>
          </div>
        </div>
        <div class="row-wrap mt-2">
          <button type="button" class="btn btn-sm btn-secondary" data-go="study-kana">Bảng Kana</button>
          <button type="button" class="btn btn-sm btn-secondary" data-go="study-kanji">Viết Kanji</button>
          <button type="button" class="btn btn-sm btn-secondary" data-go="study-speaking">Luyện nói</button>
        </div>
      </section>
    </div>

    <div class="section-title-row">
      <h2 class="section-title">Khóa học nổi bật — Japan Academy</h2>
      <button type="button" class="link-more" data-go="academy-courses">Xem tất cả (${s.courses.length}) →</button>
    </div>
    <div class="grid-3">
      ${featuredCourses.map((c) => `
        <article class="card card-compact card-hover course-card">
          <img class="course-thumb" src="${escapeHtml(c.thumb)}" alt="${escapeHtml(c.title)}" />
          <div class="row-between mb-1">
            <span class="tag tag-indigo">${escapeHtml(c.category)}</span>
            <span class="text-xs text-muted">${escapeHtml(c.level)} · ${c.lessons} bài</span>
          </div>
          <h3 style="margin:4px 0 6px;font-size:15px;line-height:1.35">${escapeHtml(c.title)}</h3>
          <p class="text-xs text-muted" style="margin:0 0 12px">${escapeHtml(c.desc)}</p>
          <div class="course-card-footer">
            <strong class="mono" style="color:${c.price === 0 ? 'var(--matcha)' : 'var(--ink)'}">${formatVND(c.price)}</strong>
            <button type="button" class="btn btn-sm btn-secondary" data-go="academy-courses">Chi tiết</button>
          </div>
        </article>
      `).join('')}
    </div>
  `;

  container.querySelectorAll('[data-go]').forEach((el) => {
    el.addEventListener('click', () => navigate(el.dataset.go));
  });
}
