// Practical Japan Life Tools: Real-time Earthquake (P2PQuake), Take-home Salary Calc, Japanese Email Templates
import {
  getState,
  updateState,
  escapeHtml,
  toast,
  speakJP,
} from '../store.js';
import { DISASTER_CHECKLIST } from '../data/life.js';
import { getLocale } from '../i18n/index.js';
import { fetchLiveEarthquakes } from '../services/api.js';

function isEnLocale() {
  return getLocale() !== 'vi';
}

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

function copyTextSafe(text) {
  const str = String(text ?? '');
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard.writeText(str).catch(() => {});
  }
  return Promise.resolve();
}

// ============================================================================
// 1. REAL-TIME EARTHQUAKE INFO (P2PQuake API) & DISASTER BAG CHECKLIST
// ============================================================================
export function renderEarthquake(container, navigate) {
  const en = isEnLocale();
  let alive = true;
  let quakeData = { items: [], source: 'loading', updatedAt: null };

  const steps = en
    ? [
        { icon: '🛡️', title: 'Protect your head first', body: 'Drop under a sturdy table, hold on to the legs, stay away from glass and shelves.' },
        { icon: '🚪', title: 'Open a door slightly', body: 'After shaking stops, open the front door to keep an exit route clear.' },
        { icon: '🔥', title: 'Do not rush to gas stoves', body: 'Wait until shaking stops before turning off gas/heaters. Never use open flames.' },
        { icon: '🌊', title: 'Evacuate uphill if coastal', body: 'If a Tsunami Warning sounds or shaking lasts long near the sea, head to high ground immediately.' },
      ]
    : [
        { icon: '🛡️', title: 'Bảo vệ đầu ngay lập tức', body: 'Chui xuống gầm bàn chắc chắn, giữ chân bàn, tránh xa cửa kính và tủ cao.' },
        { icon: '🚪', title: 'Mở hé cửa ra vào', body: 'Khi rung lắc giảm bớt, mở cửa chính để tránh bị kẹt khung cửa nếu có dư chấn.' },
        { icon: '🔥', title: 'Tắt bếp gas & nguồn điện', body: 'Chỉ tắt bếp khi đã hết rung lắc mạnh; không bật lửa nếu ngửi thấy mùi gas.' },
        { icon: '🌊', title: 'Tránh xa bờ biển nếu có cảnh báo', body: 'Nếu rung mạnh kéo dài gần biển hoặc có còi 津波警報, chạy lên vùng đất cao ngay.' },
      ];

  function renderChecklistHtml() {
    const checks = getState().disasterChecks || {};
    const total = DISASTER_CHECKLIST.length;
    const done = DISASTER_CHECKLIST.filter((i) => checks[i.id]).length;
    const pct = total ? Math.round((done / total) * 100) : 0;

    return `
      <div class="card stack">
        <div class="row-between">
          <div>
            <h3 style="margin:0;font-size:16px">🎒 ${en ? 'Emergency Bag Checklist (防災バッグ)' : 'Túi khẩn cấp (防災バッグ)'}</h3>
            <p class="text-xs text-muted" style="margin:4px 0 0">${en ? `Prepared: ${done}/${total} items (${pct}%)` : `Đã chuẩn bị: ${done}/${total} món (${pct}%)`}</p>
          </div>
          <span class="badge ${pct === 100 ? 'badge-matcha' : 'badge-amber'}">${pct}%</span>
        </div>
        <div class="progress-bar"><span style="width:${pct}%"></span></div>
        <div class="stack" style="gap:6px;max-height:360px;overflow-y:auto">
          ${DISASTER_CHECKLIST.map((item) => {
            const checked = Boolean(checks[item.id]);
            const label = en ? (item.labelEn || item.label) : item.label;
            const qty = en ? (item.qtyEn || item.qty) : item.qty;
            return `
              <label class="row-between" style="padding:8px 10px;border-radius:8px;border:1px solid var(--border);cursor:pointer;background:${checked ? 'var(--matcha-bg)' : 'var(--bg-elevated)'}">
                <span class="row" style="gap:8px;flex:1;min-width:0">
                  <input type="checkbox" data-bag-id="${escapeHtml(item.id)}" ${checked ? 'checked' : ''} style="accent-color:var(--matcha)" />
                  <span class="text-sm" style="${checked ? 'text-decoration:line-through;opacity:0.75' : ''}">${escapeHtml(label)}</span>
                </span>
                <span class="text-xs text-muted mono" style="flex-shrink:0">${escapeHtml(qty || '')}</span>
              </label>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderQuakeListHtml() {
    if (quakeData.source === 'loading') {
      return `<div class="card text-sm text-muted" style="text-align:center;padding:32px">⏳ ${en ? 'Loading live earthquake reports from P2PQuake…' : 'Đang tải dữ liệu động đất thời gian thực từ P2PQuake…'}</div>`;
    }
    if (!quakeData.items.length) {
      return `
        <div class="card stack" style="text-align:center;padding:28px;align-items:center">
          <div style="font-size:32px">📡</div>
          <div class="fw-700">${en ? 'Unable to load live earthquake feed' : 'Chưa tải được dữ liệu động đất trực tiếp'}</div>
          <div class="text-xs text-muted">${en ? 'Check your internet connection and tap Refresh.' : 'Vui lòng kiểm tra kết nối mạng và bấm Làm mới.'}</div>
        </div>
      `;
    }

    return `
      <div class="stack" style="gap:10px">
        ${quakeData.items.map((q) => {
          const sc = q.scaleInfo;
          return `
            <div class="card" style="padding:14px 16px;border-left:4px solid ${escapeHtml(sc.color)}">
              <div class="row-between" style="align-items:flex-start;gap:12px">
                <div class="row" style="gap:12px;align-items:center;min-width:0;flex:1">
                  <div style="min-width:54px;height:54px;border-radius:12px;background:${escapeHtml(sc.color)};color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0;line-height:1.1">
                    <span style="font-size:9px;opacity:0.9">${en ? 'SHINDO' : '震度'}</span>
                    <strong style="font-size:20px">${escapeHtml(sc.label)}</strong>
                  </div>
                  <div style="min-width:0;flex:1">
                    <div class="fw-700 jp" style="font-size:15px">${escapeHtml(q.place)}</div>
                    <div class="text-xs text-muted mono" style="margin-top:2px">
                      ${escapeHtml(q.time)} · M${escapeHtml(q.magnitude)}${q.depthKm != null ? ` · ${en ? 'Depth' : 'Độ sâu'} ${q.depthKm} km` : ''}
                    </div>
                    <div class="text-xs" style="margin-top:5px;color:${q.tsunami.danger ? 'var(--danger)' : 'var(--ink-secondary)'};font-weight:${q.tsunami.danger ? '700' : '500'}">
                      ${q.tsunami.danger ? '⚠️ ' : '🌊 '}${escapeHtml(en ? q.tsunami.en : q.tsunami.vi)}
                    </div>
                  </div>
                </div>
                <span class="tag" style="background:${escapeHtml(sc.color)}1A;color:${escapeHtml(sc.color)};flex-shrink:0">${escapeHtml(sc.jp)}</span>
              </div>
              <div class="text-xs text-muted" style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--border)">
                ${escapeHtml(en ? sc.descEn : sc.descVi)}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function render() {
    if (!alive) return;
    const statusBadge = quakeData.source === 'live'
      ? `<span class="status-pill live">${en ? 'Live P2PQuake' : 'Trực tiếp P2PQuake'}</span>`
      : quakeData.source === 'cache'
        ? `<span class="status-pill cache">${en ? 'Cached' : 'Bộ nhớ đệm'}</span>`
        : `<span class="status-pill offline">${en ? 'Offline' : 'Ngoại tuyến'}</span>`;

    container.innerHTML = `
      ${header(
        en ? 'Japan Life · Safety' : 'Cuộc sống Nhật · An toàn',
        en ? 'Earthquake Info & Emergency Bag (地震情報)' : 'Cảnh báo động đất & Phòng chống thiên tai (地震情報)',
        en
          ? 'Real-time Japan earthquake reports from P2PQuake API with Shindo intensity guide and disaster bag checklist.'
          : 'Dữ liệu động đất thời gian thực từ P2PQuake API (miễn phí), thang độ Shindo (震度) và checklist túi khẩn cấp (防災バッグ).',
        `
          <button type="button" class="btn btn-secondary btn-sm" id="eq-refresh">↻ ${en ? 'Refresh' : 'Làm mới'}</button>
          <button type="button" class="btn btn-danger btn-sm" id="eq-sos">SOS 119</button>
        `
      )}

      <div class="row-between" style="margin-bottom:14px">
        <div class="row" style="gap:8px">${statusBadge}<span class="text-xs text-muted">${en ? 'Source: api.p2pquake.net' : 'Nguồn: api.p2pquake.net (JMA)'}</span></div>
        ${quakeData.updatedAt ? `<span class="text-xs text-muted mono">${new Date(quakeData.updatedAt).toLocaleTimeString('ja-JP')} JST</span>` : ''}
      </div>

      <div class="grid-sidebar-right">
        <div class="stack">
          ${renderQuakeListHtml()}
          <div class="card stack">
            <h3 style="margin:0;font-size:16px">🧭 ${en ? 'What to do during an earthquake' : '4 bước ứng phó khi có động đất'}</h3>
            <div class="grid-2" style="gap:10px">
              ${steps.map((s) => `
                <div style="padding:12px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border)">
                  <div class="fw-700 text-sm">${s.icon} ${escapeHtml(s.title)}</div>
                  <p class="text-xs text-muted" style="margin:4px 0 0;line-height:1.5">${escapeHtml(s.body)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
        <aside class="stack" id="eq-bag-wrap">
          ${renderChecklistHtml()}
        </aside>
      </div>
    `;

    container.querySelector('#eq-refresh')?.addEventListener('click', () => loadData(true));
    container.querySelector('#eq-sos')?.addEventListener('click', () => {
      if (typeof navigate === 'function') navigate('life-emergency');
    });
    container.querySelectorAll('[data-bag-id]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const id = chk.dataset.bagId;
        updateState((st) => {
          st.disasterChecks = { ...(st.disasterChecks || {}), [id]: chk.checked };
        });
        const wrap = container.querySelector('#eq-bag-wrap');
        if (wrap) {
          wrap.innerHTML = renderChecklistHtml();
          bindBagCheckboxes();
        }
      });
    });
  }

  function bindBagCheckboxes() {
    container.querySelectorAll('[data-bag-id]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const id = chk.dataset.bagId;
        updateState((st) => {
          st.disasterChecks = { ...(st.disasterChecks || {}), [id]: chk.checked };
        });
        const wrap = container.querySelector('#eq-bag-wrap');
        if (wrap) {
          wrap.innerHTML = renderChecklistHtml();
          bindBagCheckboxes();
        }
      });
    });
  }

  async function loadData(force = false) {
    quakeData = { ...quakeData, source: 'loading' };
    render();
    const res = await fetchLiveEarthquakes({ force, limit: 12 });
    if (!alive) return;
    quakeData = res;
    render();
  }

  loadData(false);
  return () => { alive = false; };
}

// ============================================================================
// 2. TAKE-HOME SALARY CALCULATOR (手取り計算) WITH 103 / 130 MAN WARNINGS
// ============================================================================
export function renderSalaryCalc(container) {
  const en = isEnLocale();
  let mode = 'monthly'; // 'monthly' | 'hourly'
  let monthlyGross = 250000;
  let bonusMonths = 2;
  let hourlyWage = 1200;
  let weeklyHours = 28;
  let weeksPerYear = 52;
  let isStudent = false;
  let hasSocialIns = true;

  function calcEmploymentDeduction(annual) {
    // Japan employment income deduction (給与所得控除) simplified standard brackets
    if (annual <= 1625000) return 550000;
    if (annual <= 1800000) return Math.round(annual * 0.4 - 100000);
    if (annual <= 3600000) return Math.round(annual * 0.3 + 80000);
    if (annual <= 6600000) return Math.round(annual * 0.2 + 440000);
    if (annual <= 8500000) return Math.round(annual * 0.1 + 1100000);
    return 1950000;
  }

  function calcIncomeTax(taxable) {
    if (taxable <= 0) return 0;
    const brackets = [
      [1950000, 0.05, 0],
      [3300000, 0.10, 97500],
      [6950000, 0.20, 427500],
      [9000000, 0.23, 636000],
      [18000000, 0.33, 1536000],
      [Infinity, 0.40, 2796000],
    ];
    for (const [limit, rate, deduct] of brackets) {
      if (taxable <= limit) return Math.max(0, Math.round((taxable * rate - deduct) * 1.021));
    }
    return 0;
  }

  function compute() {
    const annualGross = mode === 'monthly'
      ? Math.max(0, monthlyGross * (12 + bonusMonths))
      : Math.max(0, hourlyWage * weeklyHours * weeksPerYear);

    const avgMonthlyGross = annualGross / 12;

    // Social insurance estimate (approx. 15% employee share: Health ~5%, Pension 9.15%, Employment 0.6%)
    const applySocial = mode === 'monthly' ? hasSocialIns : (hasSocialIns && annualGross >= 1060000 && !isStudent);
    const healthIns = applySocial ? Math.round(annualGross * 0.05) : 0;
    const pension = applySocial ? Math.round(annualGross * 0.0915) : 0;
    const empIns = applySocial ? Math.round(annualGross * 0.006) : Math.round(annualGross * (annualGross > 0 && weeklyHours >= 20 ? 0.006 : 0));
    const socialTotal = healthIns + pension + empIns;

    const empDeduct = calcEmploymentDeduction(annualGross);
    const basicIncomeDeduct = 480000;
    const studentDeduct = isStudent && annualGross <= 1300000 ? 270000 : 0;
    const taxableIncome = Math.max(0, annualGross - empDeduct - basicIncomeDeduct - socialTotal - studentDeduct);
    const incomeTax = calcIncomeTax(taxableIncome);

    // Resident tax (住民税): ~10% of taxable (basic deduction 430,000) + 5,000 flat
    const taxableRes = Math.max(0, annualGross - empDeduct - 430000 - socialTotal - (isStudent && annualGross <= 1300000 ? 260000 : 0));
    const residentTax = annualGross > 1000000 ? Math.round(taxableRes * 0.10 + 5000) : 0;

    const totalDeduct = socialTotal + incomeTax + residentTax;
    const annualNet = Math.max(0, annualGross - totalDeduct);
    const monthlyNet = Math.round(annualNet / 12);
    const takeHomePct = annualGross > 0 ? Math.round((annualNet / annualGross) * 100) : 0;

    return {
      annualGross,
      avgMonthlyGross: Math.round(avgMonthlyGross),
      healthIns,
      pension,
      empIns,
      socialTotal,
      incomeTax,
      residentTax,
      totalDeduct,
      annualNet,
      monthlyNet,
      takeHomePct,
    };
  }

  function yen(n) {
    return `¥${Math.round(Number(n) || 0).toLocaleString('en-US')}`;
  }

  function buildWarnings(annualGross) {
    const warns = [];
    if (mode === 'hourly' && weeklyHours > 28) {
      warns.push({
        type: 'danger',
        text: en
          ? '⚠️ Over 28 hrs/week! Student visa holders are legally limited to 28 hours/week during term.'
          : '⚠️ Vượt quá 28 giờ/tuần! Du học sinh (資格外活動許可) chỉ được làm thêm tối đa 28 giờ/tuần.',
      });
    }
    if (annualGross >= 1300000) {
      warns.push({
        type: 'danger',
        text: en
          ? '🚨 Exceeds ¥1,300,000/yr (130 man wall): You must enroll in social insurance (社会保険) yourself.'
          : '🚨 Vượt ngưỡng 130 man (¥1,300,000/năm): Bạn mất tư cách phụ thuộc bảo hiểm xã hội và phải tự đóng Shakai Hoken.',
      });
    } else if (annualGross >= 1030000) {
      warns.push({
        type: 'amber',
        text: en
          ? '⚠️ Exceeds ¥1,030,000/yr (103 man wall): Income tax (所得税) begins to apply.'
          : '⚠️ Vượt ngưỡng 103 man (¥1,030,000/năm): Bắt đầu phát sinh thuế thu nhập (所得税). Nên lưu ý nếu đang làm người phụ thuộc.',
      });
    } else if (annualGross >= 1000000) {
      warns.push({
        type: 'amber',
        text: en
          ? 'ℹ️ Exceeds ¥1,000,000/yr: Municipal resident tax (住民税) may apply next year.'
          : 'ℹ️ Vượt 100 man: Có thể phát sinh thuế thị dân (住民税) vào năm sau tùy địa phương.',
      });
    }
    return warns;
  }

  function updateOutput() {
    const r = compute();
    const out = container.querySelector('#sal-output');
    if (!out) return;
    const warns = buildWarnings(r.annualGross);

    const bars = [
      { label: en ? 'Take-home (手取り)' : 'Thực nhận (手取り)', val: r.annualNet, color: 'var(--matcha)' },
      { label: en ? 'Health Ins. (健康保険)' : 'Bảo hiểm y tế (健康保険)', val: r.healthIns, color: '#2563EB' },
      { label: en ? 'Pension (厚生年金)' : 'Lương hưu (厚生年金)', val: r.pension, color: '#4F46E5' },
      { label: en ? 'Income Tax (所得税)' : 'Thuế thu nhập (所得税)', val: r.incomeTax, color: 'var(--amber)' },
      { label: en ? 'Resident Tax (住民税)' : 'Thuế thị dân (住民税)', val: r.residentTax, color: 'var(--torii)' },
      { label: en ? 'Employment Ins. (雇用保険)' : 'BH thất nghiệp (雇用保険)', val: r.empIns, color: '#64748B' },
    ];

    out.innerHTML = `
      <div class="card stack">
        <div class="row-between" style="align-items:flex-end">
          <div>
            <div class="text-xs text-muted">${en ? 'Estimated Monthly Take-home' : 'Ước tính thực nhận / tháng (手取り)'}</div>
            <div class="mono fw-700" style="font-size:32px;color:var(--matcha);line-height:1.15">${yen(r.monthlyNet)}</div>
          </div>
          <span class="badge badge-matcha">${r.takeHomePct}% ${en ? 'of gross' : 'lương gộp'}</span>
        </div>
        <div class="grid-2" style="gap:10px;padding-top:8px;border-top:1px solid var(--border)">
          <div>
            <div class="text-xs text-muted">${en ? 'Annual Gross' : 'Tổng thu nhập / năm (額面)'}</div>
            <div class="mono fw-700" style="font-size:16px">${yen(r.annualGross)}</div>
          </div>
          <div>
            <div class="text-xs text-muted">${en ? 'Annual Net' : 'Tổng thực nhận / năm'}</div>
            <div class="mono fw-700" style="font-size:16px;color:var(--matcha)">${yen(r.annualNet)}</div>
          </div>
          <div>
            <div class="text-xs text-muted">${en ? 'Total Deductions / yr' : 'Tổng thuế & BH / năm'}</div>
            <div class="mono fw-700" style="font-size:16px;color:var(--torii)">−${yen(r.totalDeduct)}</div>
          </div>
          <div>
            <div class="text-xs text-muted">${en ? 'Est. Monthly Deductions' : 'Khấu trừ TB / tháng'}</div>
            <div class="mono fw-700" style="font-size:16px">−${yen(r.totalDeduct / 12)}</div>
          </div>
        </div>
      </div>

      ${warns.map((w) => `
        <div class="card" style="padding:12px 14px;border-left:4px solid ${w.type === 'danger' ? 'var(--danger)' : 'var(--amber)'};background:${w.type === 'danger' ? 'var(--danger-bg, rgba(196,58,43,0.08))' : 'var(--amber-bg, rgba(217,119,6,0.08))'}">
          <div class="text-sm fw-700">${escapeHtml(w.text)}</div>
        </div>
      `).join('')}

      <div class="card stack">
        <h3 style="margin:0;font-size:15px">${en ? 'Annual Breakdown' : 'Chi tiết khấu trừ hằng năm'}</h3>
        ${bars.map((b) => {
          const pct = r.annualGross > 0 ? Math.min(100, Math.round((b.val / r.annualGross) * 100)) : 0;
          return `
            <div>
              <div class="row-between text-xs" style="margin-bottom:4px">
                <span>${escapeHtml(b.label)}</span>
                <span class="mono fw-700">${yen(b.val)} (${pct}%)</span>
              </div>
              <div class="progress-bar" style="height:8px"><span style="width:${pct}%;background:${b.color}"></span></div>
            </div>
          `;
        }).join('')}
        <p class="text-xs text-muted" style="margin:6px 0 0;line-height:1.5">
          ${en
            ? 'Note: Estimate only based on standard Japanese tax brackets and ~15% employee social insurance share. Actual figures vary by prefecture, age (40+ nursing care ins.), and dependents.'
            : 'Lưu ý: Kết quả mang tính ước tính theo biểu thuế Nhật Bản phổ thông (~15% bảo hiểm xã hội phần người lao động). Thực tế chênh lệch nhẹ theo tỉnh thành, tuổi (40+ thêm BH điều dưỡng) và người phụ thuộc.'}
        </p>
      </div>
    `;
  }

  function render() {
    container.innerHTML = `
      ${header(
        en ? 'Japan Life · Finance' : 'Cuộc sống Nhật · Tài chính',
        en ? 'Take-Home Salary Calculator (手取り計算)' : 'Tính lương thực nhận tại Nhật (手取り計算)',
        en
          ? 'Estimate income tax, resident tax, social insurance, and check 103 man / 130 man thresholds.'
          : 'Nhập lương tháng hoặc lương giờ baito → ước tính thuế thu nhập, thuế thị dân (住民税), BHXH (社会保険) và cảnh báo ngưỡng 103/130 man.'
      )}

      <div class="chip-bar" style="margin-bottom:14px">
        <button type="button" class="chip ${mode === 'monthly' ? 'active' : ''}" id="sal-mode-monthly">💼 ${en ? 'Monthly Salary (月給)' : 'Lương tháng (月給 / Nhân viên)'}</button>
        <button type="button" class="chip ${mode === 'hourly' ? 'active' : ''}" id="sal-mode-hourly">⏱️ ${en ? 'Hourly Baito (時給)' : 'Lương giờ (時給 / Baito)'}</button>
      </div>

      <div class="grid-2" style="align-items:start">
        <div class="card stack">
          ${mode === 'monthly' ? `
            <div class="field">
              <label for="sal-monthly">${en ? 'Gross Monthly Salary (JPY)' : 'Lương gộp hàng tháng (額面 · JPY)'}</label>
              <input id="sal-monthly" type="number" min="0" step="5000" class="input mono" value="${monthlyGross}" />
            </div>
            <div class="field">
              <label for="sal-bonus">${en ? 'Annual Bonus (months of salary)' : 'Thưởng năm (số tháng lương)'}</label>
              <input id="sal-bonus" type="number" min="0" max="12" step="0.5" class="input mono" value="${bonusMonths}" />
            </div>
          ` : `
            <div class="field">
              <label for="sal-hourly">${en ? 'Hourly Wage (JPY/hr)' : 'Lương giờ (時給 · JPY)'}</label>
              <input id="sal-hourly" type="number" min="0" step="10" class="input mono" value="${hourlyWage}" />
            </div>
            <div class="field">
              <label for="sal-hours">${en ? 'Hours per Week' : 'Số giờ làm / tuần'}</label>
              <input id="sal-hours" type="number" min="0" max="80" step="1" class="input mono" value="${weeklyHours}" />
            </div>
            <div class="field">
              <label for="sal-weeks">${en ? 'Working Weeks per Year' : 'Số tuần làm / năm'}</label>
              <input id="sal-weeks" type="number" min="1" max="52" step="1" class="input mono" value="${weeksPerYear}" />
            </div>
          `}
          <label class="row text-sm" style="cursor:pointer;gap:8px">
            <input type="checkbox" id="sal-social" ${hasSocialIns ? 'checked' : ''} style="accent-color:var(--torii)" />
            <span>${en ? 'Enrolled in Social Insurance (社会保険)' : 'Đóng bảo hiểm xã hội (社会保険)'}</span>
          </label>
          <label class="row text-sm" style="cursor:pointer;gap:8px">
            <input type="checkbox" id="sal-student" ${isStudent ? 'checked' : ''} style="accent-color:var(--torii)" />
            <span>${en ? 'Student status (勤労学生控除 / 28h limit check)' : 'Là du học sinh (kiểm tra giới hạn 28h/tuần)'}</span>
          </label>
        </div>

        <div class="stack" id="sal-output"></div>
      </div>
    `;

    container.querySelector('#sal-mode-monthly')?.addEventListener('click', () => { mode = 'monthly'; render(); });
    container.querySelector('#sal-mode-hourly')?.addEventListener('click', () => { mode = 'hourly'; render(); });

    container.querySelector('#sal-monthly')?.addEventListener('input', (e) => { monthlyGross = Number(e.target.value) || 0; updateOutput(); });
    container.querySelector('#sal-bonus')?.addEventListener('input', (e) => { bonusMonths = Number(e.target.value) || 0; updateOutput(); });
    container.querySelector('#sal-hourly')?.addEventListener('input', (e) => { hourlyWage = Number(e.target.value) || 0; updateOutput(); });
    container.querySelector('#sal-hours')?.addEventListener('input', (e) => { weeklyHours = Number(e.target.value) || 0; updateOutput(); });
    container.querySelector('#sal-weeks')?.addEventListener('input', (e) => { weeksPerYear = Number(e.target.value) || 52; updateOutput(); });
    container.querySelector('#sal-social')?.addEventListener('change', (e) => { hasSocialIns = e.target.checked; updateOutput(); });
    container.querySelector('#sal-student')?.addEventListener('change', (e) => { isStudent = e.target.checked; updateOutput(); });

    updateOutput();
  }

  render();
}

// ============================================================================
// 3. PRACTICAL JAPANESE EMAIL & MESSAGE TEMPLATES
// ============================================================================
const JP_TEMPLATES = [
  {
    id: 'tpl-sick',
    cat: 'work',
    catLabelVi: 'Công việc',
    catLabelEn: 'Work',
    titleVi: 'Xin nghỉ ốm đột xuất',
    titleEn: 'Calling in sick',
    subject: '【欠勤連絡】本日のお休みについて（グエン）',
    jp: `お疲れ様です。〇〇（Tên bạn）です。\n\n申し訳ございませんが、今朝より発熱（または体調不良）があるため、本日の勤務をお休みさせていただけますでしょうか。\n\n急なご連絡となり大変ご迷惑をおかけいたします。\n明日以降の出勤につきましては、回復状況を見て改めてご連絡いたします。\n\nよろしくお願いいたします。`,
    vi: 'Xin chào anh/chị. Tôi là [Tên bạn]. Thành thật xin lỗi vì sáng nay tôi bị sốt / không khỏe nên xin phép được nghỉ làm hôm nay. Xin lỗi vì báo gấp làm phiền mọi người. Tình hình ngày mai tôi sẽ cập nhật lại sau.',
  },
  {
    id: 'tpl-delay',
    cat: 'work',
    catLabelVi: 'Công việc',
    catLabelEn: 'Work',
    titleVi: 'Báo đi làm muộn do trễ tàu',
    titleEn: 'Train delay notice',
    subject: '【遅刻連絡】電車遅延による出社遅れについて（〇〇）',
    jp: `お疲れ様です。〇〇です。\n\nただいま利用している〇〇線が遅延しており、出社（または出勤）が15分ほど遅れる見込みです。\n到着後、遅延証明書を受け取ってまいります。\n\nご迷惑をおかけし申し訳ございません。\nよろしくお願いいたします。`,
    vi: 'Xin chào anh/chị. Tuyến tàu [tên tuyến] tôi đang đi bị chậm chuyến, dự kiến tôi sẽ đến muộn khoảng 15 phút. Tôi sẽ lấy giấy xác nhận trễ tàu (遅延証明書) sau khi xuống ga. Rất xin lỗi vì sự bất tiện này.',
  },
  {
    id: 'tpl-shift',
    cat: 'work',
    catLabelVi: 'Công việc',
    catLabelEn: 'Work',
    titleVi: 'Xin đổi ca làm thêm (baito)',
    titleEn: 'Request shift change',
    subject: 'シフト変更のお願い（〇〇）',
    jp: `店長、お疲れ様です。〇〇です。\n\n〇月〇日（〇）のシフトについてご相談があります。\n急用（学校の試験）が入ってしまったため、可能であれば〇月〇日に変更していただくことはできますでしょうか。\n\nお忙しいところ恐れ入りますが、ご確認よろしくお願いいたします。`,
    vi: 'Quản lý ơi, em là [Tên]. Em muốn trao đổi về ca làm ngày [ngày]. Do có việc gấp / lịch thi ở trường, nếu được anh/chị cho em đổi sang ngày [ngày mới] nhé ạ.',
  },
  {
    id: 'tpl-landlord',
    cat: 'housing',
    catLabelVi: 'Nhà ở',
    catLabelEn: 'Housing',
    titleVi: 'Hỏi chủ nhà / báo hỏng thiết bị',
    titleEn: 'Contact landlord / repair request',
    subject: '設備の不具合について（物件名 〇号室）',
    jp: `〇〇不動産 御中\n\nいつも大変お世話になっております。\n「〇〇マンション 〇号室」に入居しております〇〇と申します。\n\n昨日よりエアコン（または給湯器）の調子が悪く、電源を入れても正常に動作しない状態です。\nお手数ですが、ご確認・修理の手配をお願いできますでしょうか。\n\n連絡先：080-XXXX-XXXX\nよろしくお願いいたします。`,
    vi: 'Kính gửi công ty quản lý bất động sản. Tôi là [Tên], ở phòng [số phòng] tòa [tên nhà]. Từ hôm qua điều hòa / bình nóng lạnh bị trục trặc không hoạt động bình thường. Nhờ công ty kiểm tra và sắp xếp sửa chữa giúp tôi.',
  },
  {
    id: 'tpl-utility',
    cat: 'housing',
    catLabelVi: 'Nhà ở',
    catLabelEn: 'Housing',
    titleVi: 'Báo cắt điện / nước / gas khi chuyển nhà',
    titleEn: 'Cancel utilities when moving out',
    subject: '電気・水道・ガス解約のご連絡（〇月〇日退去）',
    jp: `ご担当者様\n\nいつもお世話になっております。\n転居に伴い、下記の通り契約の解約（停止）をお願いしたくご連絡いたしました。\n\n・契約者氏名：〇〇\n・住所：東京都〇〇区〇〇 〇-〇-〇 〇号室\n・停止希望日：202X年〇月〇日\n・お客様番号：XXXX-XXXX\n\n最終月の精算方法についてご案内いただけますと幸いです。\nよろしくお願いいたします。`,
    vi: 'Kính gửi bộ phận phụ trách. Do chuyển nhà nên tôi xin yêu cầu ngừng hợp đồng điện/nước/gas vào ngày [ngày trả nhà]. Kèm họ tên, địa chỉ phòng, mã khách hàng. Nhờ quý công ty hướng dẫn cách thanh toán hóa đơn tháng cuối.',
  },
  {
    id: 'tpl-delivery',
    cat: 'daily',
    catLabelVi: 'Đời sống',
    catLabelEn: 'Daily life',
    titleVi: 'Hẹn giao lại hàng Yamato / Sagawa (再配達)',
    titleEn: 'Parcel redelivery request',
    subject: '再配達のお願い（伝票番号：XXXX-XXXX-XXXX）',
    jp: `ヤマト運輸（または佐川急便） ご担当者様\n\nお世話になっております。\n不在票が入っておりましたので、下記の通り再配達をお願いいたします。\n\n・伝票番号：XXXX-XXXX-XXXX\n・希望日：〇月〇日（〇）\n・希望時間帯：19時〜21時\n・置き配希望：玄関前（または対面受け取り）\n\nよろしくお願いいたします。`,
    vi: 'Xin chào Yamato / Sagawa. Tôi nhận được phiếu vắng nhà (不在票), nhờ giao lại kiện hàng với mã vận đơn [số], ngày [ngày], khung giờ 19h–21h, để trước cửa hoặc nhận trực tiếp.',
  },
];

export function renderTemplates(container) {
  const en = isEnLocale();
  let activeCat = 'all';

  const cats = [
    { id: 'all', label: en ? 'All' : 'Tất cả' },
    { id: 'work', label: en ? 'Work & Baito' : 'Công việc / Baito' },
    { id: 'housing', label: en ? 'Housing & Moving' : 'Nhà ở / Chuyển nhà' },
    { id: 'daily', label: en ? 'Daily & Delivery' : 'Đời sống / Giao hàng' },
  ];

  function render() {
    const filtered = activeCat === 'all'
      ? JP_TEMPLATES
      : JP_TEMPLATES.filter((tpl) => tpl.cat === activeCat);

    container.innerHTML = `
      ${header(
        en ? 'Japan Life · Communication' : 'Cuộc sống Nhật · Giao tiếp',
        en ? 'Japanese Email & Message Templates' : 'Kho mẫu Email & Tin nhắn tiếng Nhật thực chiến',
        en
          ? 'Ready-to-use polite Japanese messages for sick leave, train delays, landlords, utility cancellations, and parcel redelivery.'
          : 'Mẫu câu chuẩn lịch sự (Keigo) cho xin nghỉ ốm, báo trễ tàu, hỏi chủ nhà, cắt điện/nước/gas và hẹn giao lại hàng Yamato/Sagawa (再配達).'
      )}

      <div class="chip-bar" style="margin-bottom:16px">
        ${cats.map((c) => `<button type="button" class="chip ${c.id === activeCat ? 'active' : ''}" data-tpl-cat="${c.id}">${escapeHtml(c.label)}</button>`).join('')}
      </div>

      <div class="stack" style="gap:14px">
        ${filtered.map((tpl) => `
          <div class="card stack">
            <div class="row-between" style="flex-wrap:wrap;gap:8px">
              <div>
                <span class="tag tag-indigo" style="margin-bottom:6px;display:inline-block">${escapeHtml(en ? tpl.catLabelEn : tpl.catLabelVi)}</span>
                <h3 style="margin:0;font-size:17px">${escapeHtml(en ? tpl.titleEn : tpl.titleVi)}</h3>
              </div>
              <div class="row" style="gap:6px;flex-wrap:wrap">
                <button type="button" class="btn btn-secondary btn-sm" data-tpl-speak="${tpl.id}">🔊 ${en ? 'Listen' : 'Nghe'}</button>
                <button type="button" class="btn btn-primary btn-sm" data-tpl-copy="${tpl.id}">📋 ${en ? 'Copy JP' : 'Sao chép'}</button>
                <a class="btn btn-secondary btn-sm" href="mailto:?subject=${encodeURIComponent(tpl.subject)}&body=${encodeURIComponent(tpl.jp)}">✉️ Mail</a>
              </div>
            </div>
            <div class="text-xs text-muted jp"><strong>${en ? 'Subject:' : 'Tiêu đề:'}</strong> ${escapeHtml(tpl.subject)}</div>
            <pre class="jp" style="margin:0;padding:12px 14px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border);white-space:pre-wrap;font-family:inherit;font-size:14px;line-height:1.7">${escapeHtml(tpl.jp)}</pre>
            <div class="text-xs text-muted" style="line-height:1.55"><strong>${en ? 'Meaning:' : 'Nghĩa tham khảo:'}</strong> ${escapeHtml(tpl.vi)}</div>
          </div>
        `).join('')}
      </div>
    `;

    container.querySelectorAll('[data-tpl-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.tplCat;
        render();
      });
    });

    container.querySelectorAll('[data-tpl-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tpl = JP_TEMPLATES.find((x) => x.id === btn.dataset.tplCopy);
        if (!tpl) return;
        copyTextSafe(tpl.jp).then(() => {
          toast(en ? 'Copied Japanese message!' : 'Đã sao chép mẫu tiếng Nhật!', 'success');
        });
      });
    });

    container.querySelectorAll('[data-tpl-speak]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tpl = JP_TEMPLATES.find((x) => x.id === btn.dataset.tplSpeak);
        if (tpl) speakJP(tpl.jp);
      });
    });
  }

  render();
}
