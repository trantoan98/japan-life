// Views: CUỘC SỐNG NHẬT BẢN (9 sub-modules)
import { getState, updateState, escapeHtml, toast, speakJP, logHistory } from '../store.js';
import {
  PLACES, MAP_STATIONS, WEATHER_CITIES, TRANSIT_STATIONS, TRANSIT_LINES,
  FX_BASE_RATES, FX_PROVIDERS, FX_HISTORY_30D, HOLIDAYS_JP,
  TRASH_WARDS, TRASH_LOOKUP, EMERGENCY_PHRASES, ADMIN_PROCEDURES,
} from '../data/life.js';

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

// 1. Tìm địa điểm gần đây
export function renderNearby(container, navigate) {
  let activeCat = 'Tất cả';
  let activeDistrict = 'Tất cả';
  let q = '';
  let onlyFav = false;
  const cats = ['Tất cả', ...new Set(PLACES.map((p) => p.category))];
  const districts = ['Tất cả', ...new Set(PLACES.map((p) => p.district))];

  function draw() {
    const s = getState();
    const list = PLACES.filter((p) => {
      if (activeCat !== 'Tất cả' && p.category !== activeCat) return false;
      if (activeDistrict !== 'Tất cả' && p.district !== activeDistrict) return false;
      if (onlyFav && !s.favoritesPlaces.includes(p.id)) return false;
      if (q && !(p.name + p.address + p.note).toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    }).sort((a, b) => a.distance - b.distance);

    container.innerHTML = `
      ${header('Cuộc sống Nhật Bản', 'Tìm địa điểm gần đây', 'Tra cứu siêu thị Việt, Konbini, Shiyakusho, nhà thuốc và phòng khám hỗ trợ người Việt.', `
        <button type="button" class="btn btn-sm ${onlyFav ? 'btn-primary' : 'btn-secondary'}" id="fav-filter-btn">♥ Đã lưu (${s.favoritesPlaces.length})</button>
        <button type="button" class="btn btn-sm btn-indigo" id="go-map-btn">Xem trên bản đồ</button>
      `)}
      <div class="toolbar">
        <div class="search-box">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input id="pl-search" type="search" placeholder="Tìm theo tên quán, ga, dịch vụ..." value="${escapeHtml(q)}" />
        </div>
        <select id="pl-district" class="select" style="width:auto;min-width:160px">
          ${districts.map((d) => `<option value="${escapeHtml(d)}" ${d === activeDistrict ? 'selected' : ''}>Khu vực: ${escapeHtml(d)}</option>`).join('')}
        </select>
      </div>
      <div class="chip-bar">
        ${cats.map((c) => `<button type="button" class="chip ${c === activeCat ? 'active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
      </div>
      <div class="grid-2">
        ${list.length ? list.map((p) => {
          const fav = s.favoritesPlaces.includes(p.id);
          return `
            <article class="card card-hover">
              <div class="row-between mb-1">
                <span class="tag tag-indigo">${escapeHtml(p.category)}</span>
                <span class="mono text-xs fw-600">${p.distance} km · ★ ${p.rating}</span>
              </div>
              <h3 style="margin:6px 0 4px;font-size:15.5px">${escapeHtml(p.name)}</h3>
              <div class="text-xs text-muted jp">${escapeHtml(p.address)}</div>
              <div class="text-xs text-muted mt-1">Giờ mở cửa: <strong>${escapeHtml(p.hours)}</strong></div>
              <p class="text-sm mt-2 mb-2" style="color:var(--ink-secondary)">${escapeHtml(p.note)}</p>
              <div class="row-between">
                <button type="button" class="btn btn-xs ${fav ? 'btn-primary' : 'btn-secondary'}" data-fav="${p.id}">${fav ? '♥ Đã lưu' : '♡ Lưu địa điểm'}</button>
                <button type="button" class="btn btn-xs btn-ghost" data-dir="${p.id}">Chỉ đường trên bản đồ →</button>
              </div>
            </article>
          `;
        }).join('') : '<div class="empty-state" style="grid-column:1/-1">Không tìm thấy địa điểm phù hợp bộ lọc.</div>'}
      </div>
    `;

    container.querySelector('#pl-search').addEventListener('input', (e) => { q = e.target.value; draw(); });
    container.querySelector('#pl-district').addEventListener('change', (e) => { activeDistrict = e.target.value; draw(); });
    container.querySelector('#fav-filter-btn').addEventListener('click', () => { onlyFav = !onlyFav; draw(); });
    container.querySelector('#go-map-btn').addEventListener('click', () => navigate('life-map'));
    container.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { activeCat = b.dataset.cat; draw(); }));
    container.querySelectorAll('[data-fav]').forEach((b) => b.addEventListener('click', () => {
      updateState((st) => {
        const id = b.dataset.fav;
        const i = st.favoritesPlaces.indexOf(id);
        if (i >= 0) st.favoritesPlaces.splice(i, 1);
        else st.favoritesPlaces.push(id);
      });
      draw();
    }));
    container.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => navigate('life-map', { focusPlace: b.dataset.dir })));
  }
  draw();
}

// 2. Bản đồ tương tác (Pan/Zoom SVG)
export function renderMap(container, _navigate, params = {}) {
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let activeLayer = 'Tất cả';
  let selected = PLACES.find((p) => p.id === params.focusPlace) || PLACES[0];
  let dragging = false;
  let start = { x: 0, y: 0 };

  const catColor = {
    'Siêu thị Á/Việt': '#2B6A4E',
    'Konbini': '#A85D0B',
    'Bệnh viện': '#C43A2B',
    'Hành chính': '#1F3B5C',
    'Ngân hàng / Bưu điện': '#5A6577',
    'Nhà thuốc': '#2B6A4E',
    'Ga tàu': '#1C1A17',
    'Quán Việt': '#C43A2B',
  };

  function draw() {
    const layers = ['Tất cả', 'Siêu thị Á/Việt', 'Bệnh viện', 'Hành chính', 'Konbini', 'Ngân hàng / Bưu điện'];
    const visiblePlaces = PLACES.filter((p) => activeLayer === 'Tất cả' || p.category === activeLayer);

    container.innerHTML = `
      ${header('Cuộc sống Nhật Bản', 'Bản đồ tiện ích Tokyo & Khu vực', 'Phóng to, kéo rê bản đồ và lọc lớp địa điểm thiết yếu quanh tuyến tàu vòng Yamanote.')}
      <div class="chip-bar">
        ${layers.map((l) => `<button type="button" class="chip ${l === activeLayer ? 'active' : ''}" data-layer="${escapeHtml(l)}">${escapeHtml(l)}</button>`).join('')}
      </div>
      <div class="grid-sidebar-right">
        <div class="map-container">
          <svg id="jp-map-svg" class="map-svg" viewBox="0 0 900 480" role="img" aria-label="Bản đồ tương tác Tokyo">
            <g id="map-viewport" transform="translate(${panX} ${panY}) scale(${zoom})">
              <!-- Park & River terrain -->
              <rect x="-200" y="-200" width="1300" height="880" fill="#F1EFEA"/>
              <path d="M-50 380 Q220 340 440 420 T960 360 L960 520 L-50 520 Z" fill="#D8E6EE"/>
              <path d="M680 -20 Q720 140 700 280 T760 520" stroke="#C8DDE9" stroke-width="26" fill="none"/>
              <rect x="200" y="275" width="76" height="58" rx="10" fill="#D9E6D6"/>
              <text x="238" y="308" font-size="11" fill="#466842" text-anchor="middle" font-weight="600">Yoyogi Park</text>
              <rect x="440" y="205" width="110" height="86" rx="14" fill="#D9E6D6"/>
              <text x="495" y="252" font-size="11" fill="#466842" text-anchor="middle" font-weight="600">Hoàng cung</text>
              <rect x="640" y="88" width="60" height="44" rx="8" fill="#D9E6D6"/>
              <!-- Major Roads -->
              <path d="M80 235 L820 265 M320 40 L280 440 M580 50 L605 440 M180 120 L740 160" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>
              <!-- JR Yamanote Loop -->
              <path d="M350 110 C470 70, 590 95, 620 130 C645 160, 635 230, 605 268 C580 340, 540 390, 495 400 C400 420, 310 400, 280 360 C255 320, 260 270, 290 235 C305 180, 315 130, 350 110 Z" fill="none" stroke="#6B9E38" stroke-width="5" stroke-dasharray="10 4"/>
              <!-- Stations -->
              ${MAP_STATIONS.map((st) => `
                <g transform="translate(${st.x}, ${st.y})">
                  <rect x="-7" y="-7" width="14" height="14" rx="3" fill="#fff" stroke="#1C1A17" stroke-width="2.5"/>
                  <text y="22" font-size="11.5" font-weight="700" fill="#1C1A17" text-anchor="middle">${st.name}</text>
                  <text y="34" font-size="9.5" fill="#676056" text-anchor="middle">${st.jp}</text>
                </g>
              `).join('')}
              <!-- Place markers -->
              ${visiblePlaces.map((p) => {
                const isSel = selected?.id === p.id;
                const col = catColor[p.category] || '#C43A2B';
                return `
                  <g class="map-pin" data-pid="${p.id}" transform="translate(${p.mapX}, ${p.mapY})" style="cursor:pointer">
                    ${isSel ? `<circle r="18" fill="${col}" opacity="0.22"/>` : ''}
                    <circle r="${isSel ? 11 : 8}" fill="${col}" stroke="#fff" stroke-width="2.5"/>
                    <text y="-16" font-size="11" font-weight="700" fill="#1C1A17" text-anchor="middle" style="paint-order:stroke;stroke:#F1EFEA;stroke-width:4px;stroke-linejoin:round">${isSel ? escapeHtml(p.name.length > 26 ? p.name.slice(0, 25) + '…' : p.name) : ''}</text>
                  </g>
                `;
              }).join('')}
            </g>
          </svg>
          <div class="map-controls">
            <button type="button" class="map-ctrl-btn" id="map-zoom-in" aria-label="Phóng to">+</button>
            <button type="button" class="map-ctrl-btn" id="map-zoom-out" aria-label="Thu nhỏ">−</button>
            <button type="button" class="map-ctrl-btn" id="map-reset" aria-label="Đặt lại" style="font-size:12px">↺</button>
          </div>
          <div class="map-legend">
            <span><strong style="color:#6B9E38">●</strong> Tuyến Yamanote</span>
            <span><strong style="color:#C43A2B">●</strong> Y tế / Quán Việt</span>
            <span><strong style="color:#2B6A4E">●</strong> Siêu thị</span>
            <span><strong style="color:#1F3B5C">●</strong> Hành chính</span>
          </div>
        </div>
        <aside class="card stack">
          <div>
            <span class="tag tag-indigo">${escapeHtml(selected.category)}</span>
            <h3 style="margin:8px 0 4px;font-size:17px">${escapeHtml(selected.name)}</h3>
            <div class="text-xs text-muted jp">${escapeHtml(selected.address)}</div>
          </div>
          <div style="font-size:13px;color:var(--ink-secondary)">${escapeHtml(selected.note)}</div>
          <div class="grid-2">
            <div style="padding:10px;border-radius:8px;background:var(--bg)">
              <div class="text-xs text-muted">Khoảng cách</div>
              <strong class="mono">${selected.distance} km</strong>
            </div>
            <div style="padding:10px;border-radius:8px;background:var(--bg)">
              <div class="text-xs text-muted">Đi bộ ước tính</div>
              <strong class="mono">${Math.max(3, Math.round(selected.distance * 12))} phút</strong>
            </div>
          </div>
          <div class="text-xs text-muted">Giờ mở cửa: <strong>${escapeHtml(selected.hours)}</strong></div>
          <button type="button" class="btn btn-primary btn-sm" id="copy-addr-btn">Sao chép địa chỉ tiếng Nhật</button>
          <hr class="divider" style="margin:6px 0"/>
          <div class="text-xs fw-700 text-muted">ĐIỂM NỔI BẬT KHÁC</div>
          <div class="stack" style="gap:6px;max-height:175px;overflow-y:auto">
            ${visiblePlaces.slice(0, 6).map((p) => `
              <button type="button" class="btn btn-ghost btn-xs" style="justify-content:space-between;text-align:left;padding:7px 8px" data-pick="${p.id}">
                <span style="overflow:hidden;text-overflow:ellipsis">${escapeHtml(p.name)}</span>
                <span class="mono text-muted">${p.distance}km</span>
              </button>
            `).join('')}
          </div>
        </aside>
      </div>
    `;

    container.querySelectorAll('[data-layer]').forEach((b) => b.addEventListener('click', () => { activeLayer = b.dataset.layer; draw(); }));
    container.querySelectorAll('[data-pid], [data-pick]').forEach((el) => el.addEventListener('click', () => {
      const id = el.dataset.pid || el.dataset.pick;
      selected = PLACES.find((p) => p.id === id) || selected;
      draw();
    }));
    container.querySelector('#map-zoom-in').addEventListener('click', () => { zoom = Math.min(2.2, +(zoom + 0.2).toFixed(2)); draw(); });
    container.querySelector('#map-zoom-out').addEventListener('click', () => { zoom = Math.max(0.7, +(zoom - 0.2).toFixed(2)); draw(); });
    container.querySelector('#map-reset').addEventListener('click', () => { zoom = 1; panX = 0; panY = 0; draw(); });
    container.querySelector('#copy-addr-btn').addEventListener('click', () => {
      navigator.clipboard?.writeText(selected.address).catch(() => {});
      toast('Đã sao chép địa chỉ: ' + selected.address, 'success');
    });

    const svg = container.querySelector('#jp-map-svg');
    svg.addEventListener('mousedown', (e) => {
      if (e.target.closest('.map-pin')) return;
      dragging = true;
      start = { x: e.clientX - panX, y: e.clientY - panY };
    });
    window.onmousemove = (e) => {
      if (!dragging) return;
      panX = e.clientX - start.x;
      panY = e.clientY - start.y;
      const vp = container.querySelector('#map-viewport');
      if (vp) vp.setAttribute('transform', `translate(${panX} ${panY}) scale(${zoom})`);
    };
    window.onmouseup = () => { dragging = false; };
  }
  draw();
}

// 3. Thời tiết
export function renderWeather(container) {
  let cityId = 'tokyo';
  function draw() {
    const c = WEATHER_CITIES.find((x) => x.id === cityId) || WEATHER_CITIES[0];
    const minT = Math.min(...c.hourly) - 2;
    const maxT = Math.max(...c.hourly) + 2;
    const w = 640, h = 150, pad = 28;
    const pts = c.hourly.map((t, i) => {
      const x = pad + (i * (w - pad * 2)) / (c.hourly.length - 1);
      const y = h - pad - ((t - minT) / Math.max(1, maxT - minT)) * (h - pad * 2);
      return [x, y, t, c.hours[i]];
    });
    const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

    container.innerHTML = `
      ${header('Cuộc sống Nhật Bản', 'Thời tiết các thành phố lớn', 'Dự báo nhiệt độ, mưa, gió và chỉ số sinh hoạt thực tế (giặt phơi, phấn hoa, mang ô).')}
      <div class="chip-bar">
        ${WEATHER_CITIES.map((x) => `<button type="button" class="chip ${x.id === cityId ? 'active' : ''}" data-city="${x.id}">${x.name} (${x.jp})</button>`).join('')}
      </div>
      <div class="grid-sidebar-right mb-3">
        <div class="card">
          <div class="row-between">
            <div>
              <div class="text-sm text-muted">${c.name} · ${c.jp}</div>
              <div style="font-size:44px;font-weight:800;letter-spacing:-0.03em;line-height:1.1">${c.icon} ${c.temp}°C</div>
              <div class="fw-600 mt-1">${escapeHtml(c.cond)}</div>
            </div>
            <div class="stack" style="gap:6px;text-align:right;font-size:13px;color:var(--ink-secondary)">
              <span>Cảm giác: <strong>${c.feels}°C</strong></span>
              <span>Độ ẩm: <strong>${c.humidity}%</strong></span>
              <span>Gió: <strong>${c.wind}</strong></span>
              <span>Tia UV: <strong>${c.uv}</strong></span>
            </div>
          </div>
          <hr class="divider"/>
          <div class="text-xs fw-700 text-muted mb-2">BIỂU ĐỒ NHIỆT ĐỘ THEO GIỜ</div>
          <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto">
            <path d="${pathD} L${pts[pts.length - 1][0]},${h - pad} L${pts[0][0]},${h - pad} Z" fill="rgba(196,58,43,0.08)"/>
            <path d="${pathD}" fill="none" stroke="#C43A2B" stroke-width="2.5" stroke-linecap="round"/>
            ${pts.map(([x, y, t, hr]) => `
              <circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="#C43A2B" stroke-width="2"/>
              <text x="${x}" y="${y - 10}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1C1A17">${t}°</text>
              <text x="${x}" y="${h - 6}" text-anchor="middle" font-size="11" fill="#70685E">${hr}</text>
            `).join('')}
          </svg>
        </div>
        <div class="card stack">
          <h3 style="margin:0;font-size:15px">Chỉ số sinh hoạt hôm nay</h3>
          <div style="padding:10px 12px;border-radius:8px;background:var(--bg)">
            <div class="text-xs text-muted">Mang ô</div>
            <strong>${escapeHtml(c.umbrella)}</strong>
          </div>
          <div style="padding:10px 12px;border-radius:8px;background:var(--bg)">
            <div class="text-xs text-muted">Giặt &amp; phơi đồ</div>
            <strong>${escapeHtml(c.laundry)}</strong>
          </div>
          <div style="padding:10px 12px;border-radius:8px;background:var(--bg)">
            <div class="text-xs text-muted">Cảnh báo phấn hoa (花粉)</div>
            <strong>${escapeHtml(c.pollen)}</strong>
          </div>
        </div>
      </div>
      <div class="card">
        <h3 style="margin:0 0 12px;font-size:15px">Dự báo 7 ngày tới</h3>
        <div class="table-wrap" style="border:0">
          <table class="data-table" style="min-width:460px">
            <thead><tr><th>Ngày</th><th>Tình trạng</th><th>Khả năng mưa</th><th>Thấp / Cao</th></tr></thead>
            <tbody>
              ${c.daily.map((d) => `
                <tr>
                  <td><strong>${d.d}</strong></td>
                  <td>${d.ic} ${escapeHtml(d.c)}</td>
                  <td class="mono">${d.r}%</td>
                  <td class="mono">${d.lo}°C / <strong>${d.hi}°C</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    container.querySelectorAll('[data-city]').forEach((b) => b.addEventListener('click', () => { cityId = b.dataset.city; draw(); }));
  }
  draw();
}

// 4. Giao thông
export function renderTransit(container) {
  let from = 'Shinjuku';
  let to = 'Tokyo';
  let result = null;

  function calcRoute(a, b) {
    if (a === b) return { same: true };
    const isAirport = a.includes('Airport') || b.includes('Airport');
    const isLong = ['Osaka', 'Kyoto'].includes(a) || ['Osaka', 'Kyoto'].includes(b);
    if (isLong) {
      return {
        routes: [
          { tag: 'Nhanh nhất', line: 'Tokaido Shinkansen (Nozomi)', mins: 145, fare: 14720, transfers: 0 },
          { tag: 'Tiết kiệm', line: 'Xe buýt đêm Willer Express', mins: 480, fare: 4800, transfers: 0 },
        ],
      };
    }
    if (isAirport) {
      return {
        routes: [
          { tag: 'Tiện lợi nhất', line: 'Narita Express / Keikyu Airport', mins: 52, fare: 3070, transfers: 0 },
          { tag: 'Tiết kiệm', line: 'Keisei Access / Tokyo Monorail', mins: 68, fare: 1330, transfers: 1 },
        ],
      };
    }
    return {
      routes: [
        { tag: 'Nhanh nhất', line: 'JR Chuo Rapid / Yamanote', mins: 14, fare: 210, transfers: 0 },
        { tag: 'Ít đông hơn', line: 'Tokyo Metro Marunouchi', mins: 19, fare: 209, transfers: 1 },
      ],
    };
  }
  result = calcRoute(from, to);

  function draw() {
    container.innerHTML = `
      ${header('Cuộc sống Nhật Bản', 'Giao thông & Tra cứu tàu điện', 'Tìm tuyến tàu nhanh/tiết kiệm, xem tình trạng vận hành các tuyến chính và hướng dẫn thẻ Suica / PASMO.')}
      <div class="card mb-3">
        <div class="grid-3" style="align-items:end">
          <div class="field"><label for="tr-from">Ga đi</label><select id="tr-from" class="select">${TRANSIT_STATIONS.map((s) => `<option ${s === from ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
          <div class="field"><label for="tr-to">Ga đến</label><select id="tr-to" class="select">${TRANSIT_STATIONS.map((s) => `<option ${s === to ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
          <div class="row"><button type="button" class="btn btn-primary" id="tr-search" style="flex:1">Tìm tuyến tàu</button><button type="button" class="btn btn-secondary" id="tr-swap" title="Đảo ga">⇄</button></div>
        </div>
        <div class="mt-3">
          ${result.same ? '<div class="tag tag-amber">Vui lòng chọn hai ga khác nhau để tính lộ trình.</div>' : `
            <div class="grid-2">
              ${result.routes.map((r) => `
                <div style="padding:14px;border:1px solid var(--border);border-radius:10px;background:var(--surface-warm)">
                  <div class="row-between mb-1">
                    <span class="tag tag-indigo">${r.tag}</span>
                    <strong class="mono" style="font-size:16px">¥${r.fare.toLocaleString()}</strong>
                  </div>
                  <div class="fw-700">${escapeHtml(from)} → ${escapeHtml(to)}</div>
                  <div class="text-sm text-muted mt-1">${escapeHtml(r.line)}</div>
                  <div class="text-xs text-muted mt-1">Thời gian: <strong>${r.mins} phút</strong> · Đổi tuyến: <strong>${r.transfers} lần</strong></div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
      <div class="grid-sidebar-right">
        <div class="card">
          <h3 style="margin:0 0 12px;font-size:15px">Tình trạng vận hành các tuyến lớn</h3>
          <div class="stack" style="gap:10px">
            ${TRANSIT_LINES.map((l) => `
              <div class="row-between" style="padding:10px 12px;border:1px solid var(--border);border-radius:8px">
                <div class="row">
                  <span style="width:10px;height:28px;border-radius:4px;background:${l.color}"></span>
                  <div>
                    <div class="fw-700">${escapeHtml(l.name)} <span class="text-xs text-muted jp">${l.jp}</span></div>
                    <div class="text-xs text-muted">${escapeHtml(l.note)}</div>
                  </div>
                </div>
                <span class="tag ${l.status === 'Bình thường' ? 'tag-matcha' : 'tag-amber'}">${escapeHtml(l.status)}</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="card stack">
          <h3 style="margin:0;font-size:15px">Mẹo đi tàu tại Nhật</h3>
          <p class="text-sm text-muted" style="margin:0">• Thêm thẻ <strong>Suica / PASMO</strong> vào Apple Wallet để quẹt nhanh bằng điện thoại.<br>• Giờ cao điểm sáng (07:30–09:00) tại Tokyo nên tránh mang vali lớn.<br>• Nếu trễ tàu do sự cố đường sắt, xin giấy <strong>遅延証明書</strong> ở cửa soát vé để nộp công ty/trường.</p>
        </div>
      </div>
    `;
    container.querySelector('#tr-from').addEventListener('change', (e) => { from = e.target.value; });
    container.querySelector('#tr-to').addEventListener('change', (e) => { to = e.target.value; });
    container.querySelector('#tr-swap').addEventListener('click', () => { [from, to] = [to, from]; result = calcRoute(from, to); draw(); });
    container.querySelector('#tr-search').addEventListener('click', () => { result = calcRoute(from, to); draw(); });
  }
  draw();
}

// 5. Tỷ giá tiền tệ
export function renderFx(container) {
  let amount = 100000;
  let pair = 'JPY_VND';

  function draw() {
    const s = getState();
    const rate = FX_BASE_RATES[pair];
    const [fromCur, toCur] = pair.split('_');
    const converted = amount * rate;

    const w = 600, h = 150, pad = 24;
    const minR = Math.min(...FX_HISTORY_30D) - 0.5;
    const maxR = Math.max(...FX_HISTORY_30D) + 0.5;
    const pts = FX_HISTORY_30D.map((v, i) => [
      pad + (i * (w - pad * 2)) / (FX_HISTORY_30D.length - 1),
      h - pad - ((v - minR) / (maxR - minR)) * (h - pad * 2),
    ]);
    const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

    container.innerHTML = `
      ${header('Cuộc sống Nhật Bản', 'Tỷ giá tiền tệ & So sánh chuyển tiền', 'Quy đổi nhanh JPY ↔ VND / USD / EUR, ước tính số tiền thực nhận sau phí qua các app phổ biến.')}
      <div class="grid-sidebar-right mb-3">
        <div class="card">
          <div class="grid-3 mb-2">
            <div class="field" style="grid-column:span 2"><label for="fx-amount">Số tiền gửi (${fromCur})</label><input id="fx-amount" class="input mono" type="number" min="0" step="1000" value="${amount}" /></div>
            <div class="field"><label for="fx-pair">Cặp tiền</label>
              <select id="fx-pair" class="select">
                <option value="JPY_VND" ${pair === 'JPY_VND' ? 'selected' : ''}>JPY → VND</option>
                <option value="JPY_USD" ${pair === 'JPY_USD' ? 'selected' : ''}>JPY → USD</option>
                <option value="JPY_EUR" ${pair === 'JPY_EUR' ? 'selected' : ''}>JPY → EUR</option>
              </select>
            </div>
          </div>
          <div style="padding:16px;border-radius:10px;background:var(--indigo-soft);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px">
            <div>
              <div class="text-xs text-muted">Ước tính quy đổi theo tỷ giá giữa thị trường</div>
              <div class="mono fw-700" style="font-size:28px;color:var(--indigo)">${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: pair === 'JPY_VND' ? 0 : 2 }).format(converted)} ${toCur}</div>
            </div>
            <span class="tag tag-indigo mono">1 ${fromCur} = ${rate} ${toCur}</span>
          </div>
          <hr class="divider"/>
          <div class="text-xs fw-700 text-muted mb-1">BIẾN ĐỘNG JPY/VND 30 NGÀY GẦN NHẤT</div>
          <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto">
            <path d="${pathD} L${pts[pts.length - 1][0]},${h - pad} L${pts[0][0]},${h - pad} Z" fill="rgba(31,59,92,0.08)"/>
            <path d="${pathD}" fill="none" stroke="#1F3B5C" stroke-width="2.5"/>
            <text x="${pad}" y="${h - 4}" font-size="10.5" fill="#70685E">30 ngày trước (${FX_HISTORY_30D[0]})</text>
            <text x="${w - pad}" y="${h - 4}" text-anchor="end" font-size="10.5" fill="#1F3B5C" font-weight="700">Hiện tại (${FX_HISTORY_30D[FX_HISTORY_30D.length - 1]})</text>
          </svg>
        </div>
        <div class="card stack">
          <h3 style="margin:0;font-size:15px">Đặt cảnh báo tỷ giá</h3>
          <div class="field"><label for="fx-alert-val">Báo khi 1 JPY ≥ (VND)</label><input id="fx-alert-val" class="input mono" type="number" step="0.5" value="170" /></div>
          <button type="button" class="btn btn-primary btn-sm" id="fx-alert-save">Lưu cảnh báo</button>
          <div class="stack" style="gap:6px">
            ${s.fxAlerts.map((a, i) => `
              <div class="row-between text-xs" style="padding:8px 10px;border:1px solid var(--border);border-radius:7px">
                <span class="mono fw-600">≥ ${a.targetRate}₫</span>
                <button type="button" class="btn btn-ghost btn-xs" data-del-alert="${i}">Xóa</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
      <div class="card">
        <h3 style="margin:0 0 12px;font-size:15px">So sánh phí chuyển tiền (${new Intl.NumberFormat('en-US').format(amount)} JPY → VND)</h3>
        <div class="table-wrap" style="border:0">
          <table class="data-table">
            <thead><tr><th>Đơn vị</th><th>Phí gửi</th><th>Tỷ giá áp dụng</th><th>Thực nhận ước tính</th><th>Tốc độ</th></tr></thead>
            <tbody>
              ${FX_PROVIDERS.map((p) => {
                const effRate = +(FX_BASE_RATES.JPY_VND + p.rateBoost).toFixed(2);
                const received = Math.max(0, (amount - p.feeYen) * effRate);
                return `
                  <tr>
                    <td><strong>${escapeHtml(p.name)}</strong><div class="text-xs text-muted">${escapeHtml(p.note)}</div></td>
                    <td class="mono">¥${p.feeYen.toLocaleString()}</td>
                    <td class="mono">${effRate}₫</td>
                    <td class="mono fw-700" style="color:var(--matcha)">${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(received)}₫</td>
                    <td class="text-xs">${escapeHtml(p.speed)}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    container.querySelector('#fx-amount').addEventListener('change', (e) => { amount = Math.max(0, Number(e.target.value) || 0); draw(); });
    container.querySelector('#fx-pair').addEventListener('change', (e) => { pair = e.target.value; draw(); });
    container.querySelector('#fx-alert-save').addEventListener('click', () => {
      const val = Number(container.querySelector('#fx-alert-val').value);
      if (!val) return;
      updateState((st) => st.fxAlerts.push({ targetRate: val, note: 'Cảnh báo tùy chỉnh' }));
      toast(`Đã lưu cảnh báo khi JPY ≥ ${val}₫`, 'success');
      draw();
    });
    container.querySelectorAll('[data-del-alert]').forEach((b) => b.addEventListener('click', () => {
      updateState((st) => st.fxAlerts.splice(Number(b.dataset.delAlert), 1));
      draw();
    }));
  }
  draw();
}

// 6. Lịch nghỉ lễ
export function renderHolidays(container) {
  let month = 4; // May 2026 (0-indexed: 4 = Tháng 5 Golden Week!)
  let year = 2026;
  let view = 'calendar';

  function draw() {
    const first = new Date(year, month, 1);
    const startDow = first.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startDow; i++) cells.push({ empty: true });
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const hol = HOLIDAYS_JP.find((h) => h.date === key);
      const dow = new Date(year, month, d).getDay();
      cells.push({ d, key, hol, dow, isToday: key === '2026-12-22' });
    }

    container.innerHTML = `
      ${header('Cuộc sống Nhật Bản', 'Lịch nghỉ lễ Nhật Bản 2026 – 2027', 'Theo dõi ngày lễ quốc gia (祝日), Golden Week, Obon và Silver Week để sắp xếp lịch làm việc & du lịch.', `
        <button type="button" class="btn btn-sm ${view === 'calendar' ? 'btn-primary' : 'btn-secondary'}" id="hol-v-cal">Lịch tháng</button>
        <button type="button" class="btn btn-sm ${view === 'list' ? 'btn-primary' : 'btn-secondary'}" id="hol-v-list">Danh sách năm</button>
      `)}
      ${view === 'calendar' ? `
        <div class="card">
          <div class="row-between mb-3">
            <button type="button" class="btn btn-secondary btn-sm" id="hol-prev">← Tháng trước</button>
            <h3 style="margin:0;font-size:17px">Tháng ${month + 1} / ${year}</h3>
            <button type="button" class="btn btn-secondary btn-sm" id="hol-next">Tháng sau →</button>
          </div>
          <div class="cal-grid mb-1">
            ${['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((w) => `<div class="cal-head">${w}</div>`).join('')}
          </div>
          <div class="cal-grid">
            ${cells.map((c) => {
              if (c.empty) return '<div class="cal-day muted"></div>';
              const cls = ['cal-day', c.dow === 0 ? 'sun' : c.dow === 6 ? 'sat' : '', c.hol ? 'holiday' : '', c.isToday ? 'today' : ''].join(' ');
              return `<div class="${cls}"><span class="cal-day-num">${c.d}</span>${c.hol ? `<span class="cal-badge">${escapeHtml(c.hol.name)}</span>` : ''}</div>`;
            }).join('')}
          </div>
        </div>
      ` : `
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Ngày</th><th>Tên ngày lễ</th><th>Tiếng Nhật</th><th>Nhóm</th><th>Lưu ý</th></tr></thead>
            <tbody>
              ${HOLIDAYS_JP.map((h) => `
                <tr>
                  <td class="mono fw-600">${h.date}</td>
                  <td><strong>${escapeHtml(h.name)}</strong></td>
                  <td class="jp">${escapeHtml(h.jp)}</td>
                  <td><span class="tag ${h.group === 'Golden Week' || h.group === 'Silver Week' ? 'tag-torii' : 'tag-indigo'}">${escapeHtml(h.group)}</span></td>
                  <td class="text-xs text-muted">${escapeHtml(h.note)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    `;

    container.querySelector('#hol-v-cal').addEventListener('click', () => { view = 'calendar'; draw(); });
    container.querySelector('#hol-v-list').addEventListener('click', () => { view = 'list'; draw(); });
    container.querySelector('#hol-prev')?.addEventListener('click', () => { month--; if (month < 0) { month = 11; year--; } draw(); });
    container.querySelector('#hol-next')?.addEventListener('click', () => { month++; if (month > 11) { month = 0; year++; } draw(); });
  }
  draw();
}

// 7. Lịch đổ rác
export function renderTrash(container) {
  let q = '';
  function draw() {
    const s = getState();
    const ward = TRASH_WARDS.find((w) => w.ward === s.selectedWard) || TRASH_WARDS[0];
    const items = TRASH_LOOKUP.filter((t) => !q || (t.item + t.type + t.tip).toLowerCase().includes(q.toLowerCase()));

    container.innerHTML = `
      ${header('Cuộc sống Nhật Bản', 'Lịch đổ rác & Tra cứu phân loại', 'Xem lịch thu gom theo quận và tra cứu nhanh cách bỏ từng loại rác đúng chuẩn Nhật Bản.')}
      <div class="card mb-3">
        <div class="row-between mb-2" style="flex-wrap:wrap;gap:12px">
          <div class="field" style="min-width:260px">
            <label for="trash-ward">Chọn quận / khu vực đang ở</label>
            <select id="trash-ward" class="select">
              ${TRASH_WARDS.map((w) => `<option value="${escapeHtml(w.ward)}" ${w.ward === ward.ward ? 'selected' : ''}>${escapeHtml(w.ward)}</option>`).join('')}
            </select>
          </div>
          <div class="text-xs text-muted">
            <div>Giờ mang rác ra: <strong>${escapeHtml(ward.time)}</strong></div>
            <div>Quy định túi: <strong>${escapeHtml(ward.bagRule)}</strong></div>
          </div>
        </div>
        <div class="grid-4" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">
          ${Object.entries(ward.schedule).map(([day, val]) => {
            const on = s.trashReminders.includes(day);
            return `
              <div style="padding:12px;border:1px solid ${on ? 'var(--matcha)' : 'var(--border)'};border-radius:10px;background:${on ? 'var(--matcha-soft)' : 'var(--surface-warm)'}">
                <div class="row-between mb-1">
                  <strong class="text-sm">${day}</strong>
                  <button type="button" class="btn btn-xs ${on ? 'btn-matcha' : 'btn-ghost'}" data-rem="${day}" title="Bật/tắt nhắc">${on ? '🔔' : '🔕'}</button>
                </div>
                <div class="text-xs" style="color:var(--ink-secondary)">${escapeHtml(val.join(', '))}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
      <div class="card">
        <div class="row-between mb-2" style="flex-wrap:wrap;gap:10px">
          <h3 style="margin:0;font-size:15px">Vứt món đồ này vào loại rác nào?</h3>
          <div class="search-box" style="max-width:300px">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input id="trash-q" type="search" placeholder="VD: pin, chảo, chai PET..." value="${escapeHtml(q)}" />
          </div>
        </div>
        <div class="grid-3">
          ${items.map((it) => `
            <div style="padding:12px 14px;border:1px solid var(--border);border-radius:9px">
              <span class="tag tag-${it.color} mb-1">${escapeHtml(it.type)}</span>
              <div class="fw-700 mt-1" style="font-size:13.5px">${escapeHtml(it.item)}</div>
              <p class="text-xs text-muted mt-1" style="margin-bottom:0">${escapeHtml(it.tip)}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    container.querySelector('#trash-ward').addEventListener('change', (e) => {
      updateState((st) => { st.selectedWard = e.target.value; });
      toast('Đã cập nhật khu vực lịch đổ rác', 'success');
      draw();
    });
    container.querySelector('#trash-q').addEventListener('input', (e) => { q = e.target.value; draw(); });
    container.querySelectorAll('[data-rem]').forEach((b) => b.addEventListener('click', () => {
      updateState((st) => {
        const d = b.dataset.rem;
        const idx = st.trashReminders.indexOf(d);
        if (idx >= 0) st.trashReminders.splice(idx, 1);
        else st.trashReminders.push(d);
      });
      draw();
    }));
  }
  draw();
}

// 8. Bệnh viện và cấp cứu
export function renderEmergency(container) {
  const clinics = PLACES.filter((p) => p.category === 'Bệnh viện');
  container.innerHTML = `
    ${header('Cuộc sống Nhật Bản', 'Bệnh viện và cấp cứu', 'Số điện thoại khẩn cấp toàn quốc, mẫu câu gọi 119/khám bệnh có phát âm và danh sách cơ sở y tế hỗ trợ người Việt.')}
    <div class="emergency-strip">
      <div class="sos-card"><div class="sos-num">119</div><div class="fw-700 mt-1">Xe cấp cứu / Cứu hỏa</div><div class="text-xs text-muted">Nói 「Kaji」 (cháy) hoặc 「Kyūkyū」 (cấp cứu)</div></div>
      <div class="sos-card"><div class="sos-num">110</div><div class="fw-700 mt-1">Cảnh sát khẩn cấp</div><div class="text-xs text-muted">Tai nạn, trộm cắp, mất an toàn</div></div>
      <div class="sos-card" style="border-color:var(--border-strong)"><div class="sos-num" style="color:var(--indigo)">#7119</div><div class="fw-700 mt-1">Tư vấn y tế 24/7</div><div class="text-xs text-muted">Chưa rõ có cần gọi xe cấp cứu không</div></div>
      <div class="sos-card" style="border-color:var(--border-strong)"><div class="sos-num" style="color:var(--matcha);font-size:20px">0570-000-911</div><div class="fw-700 mt-1">Đường dây hỗ trợ y tế</div><div class="text-xs text-muted">Tư vấn đa ngôn ngữ giờ hành chính</div></div>
    </div>
    <div class="grid-2">
      <section class="card">
        <h3 style="margin:0 0 12px;font-size:15.5px">Mẫu câu khẩn cấp &amp; đi khám (có phát âm)</h3>
        <div class="stack" style="gap:10px">
          ${EMERGENCY_PHRASES.map((p, i) => `
            <div style="padding:12px;border:1px solid var(--border);border-radius:9px;background:var(--surface-warm)">
              <div class="row-between mb-1">
                <span class="tag tag-torii">${escapeHtml(p.situation)}</span>
                <button type="button" class="btn btn-xs btn-secondary" data-speak="${i}">🔊 Nghe</button>
              </div>
              <div class="jp fw-700" style="font-size:15px">${escapeHtml(p.jp)}</div>
              <div class="text-xs mono text-muted mt-1">${escapeHtml(p.romaji)}</div>
              <div class="text-sm mt-1">${escapeHtml(p.vi)}</div>
            </div>
          `).join('')}
        </div>
      </section>
      <section class="stack">
        <div class="card">
          <h3 style="margin:0 0 12px;font-size:15.5px">Bệnh viện &amp; Phòng khám hỗ trợ tiếng Việt</h3>
          <div class="stack" style="gap:10px">
            ${clinics.map((c) => `
              <div style="padding:12px;border:1px solid var(--border);border-radius:9px">
                <div class="fw-700">${escapeHtml(c.name)}</div>
                <div class="text-xs text-muted jp mt-1">${escapeHtml(c.address)}</div>
                <div class="text-xs mt-1">Giờ khám: <strong>${escapeHtml(c.hours)}</strong></div>
                <div class="text-xs text-muted mt-1">${escapeHtml(c.note)}</div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="card">
          <h3 style="margin:0 0 8px;font-size:15px">Lưu ý thẻ bảo hiểm y tế (保険証 / MyNa)</h3>
          <p class="text-sm text-muted" style="margin:0">• Luôn mang thẻ bảo hiểm hoặc thẻ My Number đã liên kết y tế khi đi khám để chỉ phải trả <strong>30% chi phí</strong>.<br>• Mua thuốc tại nhà thuốc <strong>調剤薬局</strong> bằng đơn bác sĩ đưa trong vòng 4 ngày.<br>• Cấp cứu ban đêm hoặc ngày lễ chi phí cao hơn ngày thường.</p>
        </div>
      </section>
    </div>
  `;
  container.querySelectorAll('[data-speak]').forEach((b) => b.addEventListener('click', () => {
    speakJP(EMERGENCY_PHRASES[Number(b.dataset.speak)].jp, 0.85);
  }));
}

// 9. Thủ tục hành chính
export function renderAdminGuides(container) {
  let activeId = ADMIN_PROCEDURES[0].id;
  function draw() {
    const s = getState();
    const proc = ADMIN_PROCEDURES.find((p) => p.id === activeId) || ADMIN_PROCEDURES[0];
    const doneCount = proc.steps.filter((st) => s.checkedSteps.includes(st.id)).length;
    const pct = Math.round((doneCount / proc.steps.length) * 100);

    container.innerHTML = `
      ${header('Cuộc sống Nhật Bản', 'Thủ tục hành chính tại Nhật', 'Danh sách giấy tờ, thời hạn và checklist tự động lưu tiến độ cho mọi thủ tục quan trọng.')}
      <div class="grid-sidebar-left">
        <div class="card card-compact stack" style="gap:6px">
          ${ADMIN_PROCEDURES.map((p) => {
            const d = p.steps.filter((st) => s.checkedSteps.includes(st.id)).length;
            const act = p.id === activeId;
            return `
              <button type="button" class="btn btn-ghost" style="justify-content:space-between;text-align:left;padding:10px 12px;white-space:normal;background:${act ? 'var(--torii-soft)' : 'transparent'};color:${act ? 'var(--torii)' : 'var(--ink)'}" data-proc="${p.id}">
                <span class="fw-600" style="font-size:13px">${escapeHtml(p.title)}</span>
                <span class="mono text-xs">${d}/${p.steps.length}</span>
              </button>
            `;
          }).join('')}
        </div>
        <section class="card">
          <div class="row-between mb-2" style="flex-wrap:wrap;gap:10px">
            <h2 style="margin:0;font-size:20px">${escapeHtml(proc.title)}</h2>
            <span class="tag tag-matcha mono">Hoàn thành ${doneCount}/${proc.steps.length}</span>
          </div>
          <div class="progress-track mb-3"><div class="progress-fill" style="width:${pct}%"></div></div>
          <div class="grid-3 mb-3">
            <div style="padding:10px 12px;border-radius:8px;background:var(--bg)"><div class="text-xs text-muted">Thời hạn</div><strong class="text-sm">${escapeHtml(proc.deadline)}</strong></div>
            <div style="padding:10px 12px;border-radius:8px;background:var(--bg)"><div class="text-xs text-muted">Nơi làm</div><strong class="text-sm">${escapeHtml(proc.where)}</strong></div>
            <div style="padding:10px 12px;border-radius:8px;background:var(--bg)"><div class="text-xs text-muted">Lệ phí</div><strong class="text-sm">${escapeHtml(proc.fee)}</strong></div>
          </div>
          <h3 style="margin:0 0 8px;font-size:14.5px">Giấy tờ cần chuẩn bị</h3>
          <ul style="margin:0 0 18px;padding-left:20px;color:var(--ink-secondary)">
            ${proc.docs.map((doc) => `<li style="margin-bottom:4px">${escapeHtml(doc)}</li>`).join('')}
          </ul>
          <h3 style="margin:0 0 8px;font-size:14.5px">Các bước thực hiện (tick để lưu tiến độ)</h3>
          <div class="stack" style="gap:8px">
            ${proc.steps.map((step) => {
              const checked = s.checkedSteps.includes(step.id);
              return `
                <label class="check-row ${checked ? 'done' : ''}">
                  <input type="checkbox" data-step="${step.id}" ${checked ? 'checked' : ''} style="margin-top:3px;accent-color:var(--matcha)" />
                  <span class="check-text text-sm">${escapeHtml(step.text)}</span>
                </label>
              `;
            }).join('')}
          </div>
        </section>
      </div>
    `;

    container.querySelectorAll('[data-proc]').forEach((b) => b.addEventListener('click', () => { activeId = b.dataset.proc; draw(); }));
    container.querySelectorAll('[data-step]').forEach((cb) => cb.addEventListener('change', () => {
      updateState((st) => {
        const id = cb.dataset.step;
        if (cb.checked) {
          if (!st.checkedSteps.includes(id)) st.checkedSteps.push(id);
          logHistory('Thủ tục', `Hoàn thành bước trong: ${proc.title}`);
        } else {
          st.checkedSteps = st.checkedSteps.filter((x) => x !== id);
        }
      });
      draw();
    }));
  }
  draw();
}
