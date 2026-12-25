// Pure, offline-first AI helper logic for Japanese Life Assistant
// (Document analyzer, Keigo naturalness scorer, Exam wrong-answer explainer)

const DOC_RULES = [
  {
    id: 'resident_tax',
    keywords: ['住民税', '市県民税', '納税通知書', '特別区民税'],
    titleVi: 'Giấy báo thuế thị dân (住民税)',
    titleEn: 'Resident Tax Notice (住民税)',
    requiresPayment: true,
    urgency: 'high',
    summaryVi: 'Đây là thông báo đóng thuế thị dân (住民税) dựa trên thu nhập năm trước.',
    summaryEn: 'This is a municipal resident tax notice based on your prior year income.',
    actionsVi: [
      'Kiểm tra số tiền phải đóng theo từng kỳ (期別) hoặc cả năm (一括).',
      'Đem phiếu có mã vạch ra Konbini (7-Eleven, FamilyMart, Lawson) hoặc đóng qua PayPay/ngân hàng trước hạn.',
      'Giữ lại biên lai đóng thuế để dùng khi gia hạn Visa (在留期間更新).',
    ],
  },
  {
    id: 'health_insurance',
    keywords: ['国民健康保険', '国保', '保険料', '保険証'],
    titleVi: 'Bảo hiểm y tế quốc dân (国民健康保険)',
    titleEn: 'National Health Insurance (国民健康保険)',
    requiresPayment: true,
    urgency: 'high',
    summaryVi: 'Thông báo phí hoặc giấy tờ liên quan đến Bảo hiểm y tế quốc dân (Kokumin Kenko Hoken).',
    summaryEn: 'Notice regarding National Health Insurance premiums or coverage.',
    actionsVi: [
      'Kiểm tra hạn đóng trên từng tờ phiếu thanh toán (納期限).',
      'Nếu bạn đã chuyển sang bảo hiểm công ty (社会保険), hãy mang cả 2 thẻ ra Shiyakusho để hủy Kokuhou.',
      'Nộp đúng hạn để tránh mất quyền chi trả 70% chi phí y tế.',
    ],
  },
  {
    id: 'pension',
    keywords: ['国民年金', '基礎年金', '日本年金機構', 'ねんきん'],
    titleVi: 'Lương hưu quốc dân (国民年金)',
    titleEn: 'National Pension Notice (国民年金)',
    requiresPayment: true,
    urgency: 'medium',
    summaryVi: 'Thư từ Cơ quan Lương hưu Nhật Bản (Nenkin) về đóng phí hoặc miễn giảm.',
    summaryEn: 'Letter from the Japan Pension Service regarding payments or exemptions.',
    actionsVi: [
      'Nếu là du học sinh: nộp đơn xin miễn đóng (学生納付特例) tại Shiyakusho thay vì bỏ mặc.',
      'Nếu đang đi làm công ty: kiểm tra xem công ty đã đóng 厚生年金 chưa.',
      'Giữ lại giấy tờ có mã số Nenkin (基礎年金番号) để sau này nhận tiền hoàn (脱退一時金) nếu về nước.',
    ],
  },
  {
    id: 'immigration',
    keywords: ['在留資格', '在留期間', '出入国', '入管', '更新'],
    titleVi: 'Thông báo từ Cục Xuất nhập cảnh (入管)',
    titleEn: 'Immigration Bureau Notice (入管)',
    requiresPayment: false,
    urgency: 'high',
    summaryVi: 'Giấy tờ liên quan đến tư cách lưu trú, gia hạn Visa hoặc bổ sung hồ sơ (追加資料).',
    summaryEn: 'Official notice regarding your residence status or visa renewal.',
    actionsVi: [
      'Đọc kỹ hạn nộp bổ sung (提出期限) — thường chỉ có 1–2 tuần.',
      'Chuẩn bị đầy đủ giấy tờ được yêu cầu (住民票, 課税証明書, 在職証明書...).',
      'Nếu không chắc, nhờ bộ phận hành chính công ty / trường học xem giúp ngay.',
    ],
  },
  {
    id: 'utility',
    keywords: ['電気', 'ガス', '水道', '検針', '請求書', 'お支払い'],
    titleVi: 'Hóa đơn Điện / Nước / Gas',
    titleEn: 'Utility Bill (Electricity / Gas / Water)',
    requiresPayment: true,
    urgency: 'medium',
    summaryVi: 'Hóa đơn sử dụng tiện ích sinh hoạt (điện, gas hoặc nước).',
    summaryEn: 'Monthly utility billing statement or payment slip.',
    actionsVi: [
      'Kiểm tra xem đã đăng ký tự động trừ tiền (口座振替 / クレジットカード) chưa để tránh đóng trùng.',
      'Nếu là phiếu giấy (払込票), đóng tại Konbini trước ngày ghi ở mục 支払期限.',
    ],
  },
  {
    id: 'rental',
    keywords: ['賃貸', '契約', '家賃', '更新料', '退去', '不動産'],
    titleVi: 'Hợp đồng / Thông báo thuê nhà',
    titleEn: 'Rental Lease / Housing Notice',
    requiresPayment: false,
    urgency: 'medium',
    summaryVi: 'Thông báo từ chủ nhà hoặc công ty quản lý bất động sản (gia hạn hợp đồng, tiền nhà hoặc trả phòng).',
    summaryEn: 'Notice from landlord or property management regarding lease or rent.',
    actionsVi: [
      'Kiểm tra mục 更新料 (phí gia hạn) và thời hạn thông báo nếu muốn chuyển nhà (thường báo trước 1 tháng).',
      'Liên hệ công ty quản lý (管理会社) nếu cần hỏi chi tiết.',
    ],
  },
  {
    id: 'mynumber',
    keywords: ['マイナンバー', '個人番号', '通知カード'],
    titleVi: 'Thông báo thẻ My Number (マイナンバー)',
    titleEn: 'My Number Card Notice',
    requiresPayment: false,
    urgency: 'low',
    summaryVi: 'Thư hướng dẫn liên quan đến thẻ cá nhân My Number (làm mới, cấp lại hoặc cập nhật thông tin).',
    summaryEn: 'Notice regarding your My Number card issuance or renewal.',
    actionsVi: [
      'Tuyệt đối không gửi ảnh mặt sau (mã số 12 chữ số) lên mạng xã hội.',
      'Đặt lịch đến quầy Shiyakusho nếu cần nhận thẻ hoặc gia hạn chữ ký số.',
    ],
  },
];

/**
 * Extracts payment amounts (JPY) from Japanese text.
 */
export function extractYenAmounts(text) {
  const src = String(text || '');
  const matches = [];
  const re = /(?:¥|￥)\s*([\d,]+)|([\d,]+)\s*円/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    const raw = (m[1] || m[2] || '').replace(/,/g, '');
    const val = Number(raw);
    if (Number.isFinite(val) && val > 0 && !matches.includes(val)) {
      matches.push(val);
    }
  }
  return matches.sort((a, b) => b - a).slice(0, 5);
}

/**
 * Extracts deadline dates from Japanese text (Western or Reiwa era).
 */
export function extractJpDates(text) {
  const src = String(text || '');
  const dates = [];
  const reWest = /(20\d{2})\s*[年/.-]\s*(\d{1,2})\s*[月/.-]\s*(\d{1,2})\s*日?/g;
  let m;
  while ((m = reWest.exec(src)) !== null) {
    dates.push(`${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}`);
  }
  const reReiwa = /令和\s*(\d{1,2}|元)\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/g;
  while ((m = reReiwa.exec(src)) !== null) {
    const ry = m[1] === '元' ? 1 : Number(m[1]);
    const year = 2018 + ry;
    dates.push(`${year}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}`);
  }
  return [...new Set(dates)].slice(0, 5);
}

/**
 * Offline rule-based Japanese administrative document analyzer.
 */
export function analyzeJapaneseDocument(rawText) {
  const text = String(rawText || '').trim();
  if (!text) {
    return {
      ok: false,
      titleVi: 'Chưa có nội dung văn bản',
      titleEn: 'No document text provided',
      requiresPayment: false,
      urgency: 'low',
      amounts: [],
      deadlines: [],
      summaryVi: 'Hãy dán nội dung chữ Nhật từ bức thư hoặc chọn ảnh mẫu để phân tích.',
      actionsVi: [],
    };
  }

  const amounts = extractYenAmounts(text);
  const deadlines = extractJpDates(text);
  const matched = DOC_RULES.find((r) => r.keywords.some((kw) => text.includes(kw)));

  const hasPaymentWord = /納付|支払い|支払|請求|振り込み|振込|更新料|金額/.test(text) || amounts.length > 0;

  if (matched) {
    return {
      ok: true,
      id: matched.id,
      titleVi: matched.titleVi,
      titleEn: matched.titleEn,
      requiresPayment: matched.requiresPayment || hasPaymentWord,
      urgency: deadlines.length > 0 ? 'high' : matched.urgency,
      amounts,
      deadlines,
      summaryVi: matched.summaryVi,
      actionsVi: matched.actionsVi,
    };
  }

  return {
    ok: true,
    id: 'general',
    titleVi: 'Thông báo / Giấy tờ tiếng Nhật tổng quát',
    titleEn: 'General Japanese Notice',
    requiresPayment: hasPaymentWord,
    urgency: deadlines.length > 0 ? 'high' : 'medium',
    amounts,
    deadlines,
    summaryVi: hasPaymentWord
      ? 'Văn bản có đề cập đến khoản tiền hoặc yêu cầu thanh toán. Hãy kiểm tra kỹ hạn đóng và đơn vị gửi.'
      : 'Chưa nhận diện rõ loại giấy tờ cụ thể. Hãy kiểm tra ngày hạn, người gửi và chụp rõ hơn nếu cần.',
    actionsVi: [
      'Kiểm tra tên cơ quan gửi ở đầu hoặc cuối thư.',
      deadlines.length ? `Chú ý các mốc ngày: ${deadlines.join(', ')}.` : 'Tìm mục 期限 (hạn chót) trên giấy.',
      amounts.length ? `Chú ý số tiền: ¥${amounts[0].toLocaleString('en-US')}.` : 'Xác nhận xem có phiếu thanh toán mã vạch đi kèm hay không.',
    ],
  };
}

/**
 * Scores Keigo (polite Japanese) naturalness for roleplay Kaiwa replies (0-100).
 */
export function evaluateKeigo(input) {
  const text = String(input || '').trim();
  if (!text) {
    return { score: 0, level: 'low', feedbackVi: 'Hãy nhập câu tiếng Nhật để được chấm điểm Keigo.' };
  }

  let score = 35;
  const tips = [];

  const politeEnding = /(です|ます|ました|ません|でした)[。！!？?]*$/.test(text);
  const keigoMarkers = [
    ['ございます', 18, 'Dùng thể lịch sự cao ございます rất chuẩn!'],
    ['いたします', 16, 'Dùng khiêm nhường ngữ いたします tự nhiên.'],
    ['いただけますか', 18, 'Mẫu xin phép いただけますか rất lịch sự.'],
    ['お願い', 12, 'Có cụm お願い thể hiện thái độ nhã nhặn.'],
    ['申し訳', 18, 'Dùng lời xin lỗi trang trọng 申し訳ございません.'],
    ['かしこまりました', 20, 'Câu đáp chuẩn nhân viên Nhật (かしこまりました).'],
    ['承知いたしました', 20, 'Rất chuẩn môi trường công sở (承知いたしました).'],
    ['失礼', 14, 'Biết dùng 失礼いたします/します đúng ngữ cảnh.'],
    ['でしょうか', 12, 'Câu hỏi でしょうか mềm mại và lịch sự.'],
    ['ください', 8, 'Có cụm ください lịch sự.'],
  ];

  if (politeEnding) {
    score += 20;
    tips.push('Đuôi câu dùng thể です/ます đúng chuẩn lịch sự.');
  } else {
    tips.push('Nên kết thúc câu bằng です/ます hoặc ございます để tự nhiên hơn khi giao tiếp với người Nhật.');
  }

  for (const [marker, bonus, tip] of keigoMarkers) {
    if (text.includes(marker)) {
      score += bonus;
      tips.push(tip);
    }
  }

  // Slight penalty for casual-only endings
  if (/(だ|だよ|だね|じゃない|くれる|ちょうだい)[。！!？?]*$/.test(text)) {
    score -= 20;
    tips.push('Phát hiện đuôi câu thân mật (thể thường) — tránh dùng với khách hàng/cấp trên/bác sĩ.');
  }

  score = Math.max(10, Math.min(100, score));
  const level = score >= 80 ? 'excellent' : score >= 60 ? 'good' : 'needs_work';
  return {
    score,
    level,
    feedbackVi: tips.slice(0, 3).join(' '),
  };
}

/**
 * Generates a structured explanation for a wrong exam answer.
 */
export function explainWrongAnswer({ question, userOption, correctOption, explanation }) {
  const tips = [];
  if (explanation) {
    tips.push(`Giải thích gốc: ${explanation}`);
  }
  const q = String(question || '');
  if (/(は|が|を|に|で|へ|と|から|まで)/.test(q)) {
    tips.push('Lưu ý ngữ pháp trợ từ: kiểm tra vai trò chủ ngữ (は/が), tân ngữ (を), địa điểm hành động (で) hay điểm đến (に/へ).');
  }
  if (/[\u4E00-\u9FAF]/.test(String(correctOption || ''))) {
    tips.push('Đáp án đúng chứa Kanji — hãy chú ý âm Hán Việt, cách đọc trường âm/xúc âm và nét dễ nhầm.');
  }
  if (!tips.length) {
    tips.push('Hãy so sánh ngữ cảnh của câu hỏi với từ loại và sắc thái nghĩa của 2 phương án.');
  }
  return {
    summary: `Bạn chọn "${userOption || '—'}" nhưng đáp án đúng là "${correctOption || '—'}".`,
    tips,
  };
}
