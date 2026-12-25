// Data module: JAPAN ACADEMY, TÀI KHOẢN & QUẢN TRỊ

export const INITIAL_COURSES = [
  {
    id: 'crs-n5', title: 'JLPT N5 Cấp tốc cho người mới sang Nhật', titleEn: 'Fast-Track JLPT N5 for New Arrivals',
    category: 'JLPT', categoryEn: 'JLPT', level: 'N5',
    instructor: 'Thầy Kenji Sato & Cô Thu Hà', price: 0, students: 2840, lessons: 24, hours: 18,
    thumb: './assets/course_jlpt.jpg', thumbWebp: './assets/course_jlpt.webp', status: 'Đã xuất bản',
    desc: 'Xây nền tảng vững chắc bảng chữ cái, 800 từ vựng, ngữ pháp giao tiếp đời sống hằng ngày tại Nhật.',
    descEn: 'Build a solid foundation in Kana, 800 core words, and everyday conversation grammar for living in Japan.',
    syllabus: ['Tuần 1: Hiragana, Katakana & Phát âm chuẩn', 'Tuần 2: Giới thiệu bản thân & Mua sắm', 'Tuần 3: Đi lại, nhà ga, hỏi đường', 'Tuần 4: Tổng ôn luyện đề thi thử JLPT N5'],
    syllabusEn: ['Week 1: Hiragana, Katakana & accurate pronunciation', 'Week 2: Self-introductions & daily shopping', 'Week 3: Transit, stations & asking directions', 'Week 4: Full review & JLPT N5 mock exam'],
  },
  {
    id: 'crs-n3', title: 'JLPT N3 Toàn diện: Ngữ pháp, Đọc & Nghe 2026', titleEn: 'Complete JLPT N3: Grammar, Reading & Listening 2026',
    category: 'JLPT', categoryEn: 'JLPT', level: 'N3',
    instructor: 'Cô Mai Phương (JLPT N1)', price: 1490000, students: 1520, lessons: 48, hours: 42,
    thumb: './assets/course_jlpt.jpg', thumbWebp: './assets/course_jlpt.webp', status: 'Đã xuất bản',
    desc: 'Lộ trình 12 tuần chinh phục N3 để mở rộng cơ hội việc làm, chuyển đổi visa Kỹ sư hoặc Tokutei.',
    descEn: 'A 12-week roadmap to pass JLPT N3 and unlock stronger job prospects and visa upgrades in Japan.',
    syllabus: ['Phần 1: 180 mẫu ngữ pháp N3 trọng tâm', 'Phần 2: 600 Kanji thường dùng trong công việc', 'Phần 3: Chiến thuật Đọc hiểu trung văn & trường văn', 'Phần 4: 8 đề luyện thi sát cấu trúc mới'],
    syllabusEn: ['Part 1: 180 core JLPT N3 grammar patterns', 'Part 2: 600 workplace-essential Kanji', 'Part 3: Mid & long-passage reading strategies', 'Part 4: 8 realistic mock exams'],
  },
  {
    id: 'crs-jft', title: 'Luyện thi JFT-Basic A2 đỗ ngay lần đầu', titleEn: 'Pass JFT-Basic A2 on Your First Attempt',
    category: 'JFT-Basic', categoryEn: 'JFT-Basic', level: 'A2',
    instructor: 'Thầy Kazuki Tanaka', price: 890000, students: 960, lessons: 30, hours: 22,
    thumb: './assets/course_life_tokyo.jpg', thumbWebp: './assets/course_life_tokyo.webp', status: 'Đã xuất bản',
    desc: 'Mô phỏng sát định dạng CBT trên máy tính của Japan Foundation, chú trọng nghe hiểu tình huống thực tế.',
    descEn: 'Simulates the Japan Foundation computer-based (CBT) test with focus on practical daily listening.',
    syllabus: ['Script & Vocabulary (Từ vựng – Chữ Hán)', 'Conversation & Expression (Hội thoại thực tế)', 'Listening Comprehension (Nghe hiểu nhanh)', '2 đề thi thử chấm thang điểm 250'],
    syllabusEn: ['Script & Vocabulary (Kanji & words)', 'Conversation & Expression (Real scenarios)', 'Listening Comprehension (Quick response)', '2 full mock tests scored out of 250'],
  },
  {
    id: 'crs-tokutei-food', title: 'Tokutei Ginou: Ngành Nhà hàng & Thực phẩm (外食)', titleEn: 'Tokutei Ginou: Food Service & Restaurant (外食)',
    category: 'Tokutei Ginou', categoryEn: 'Specified Skilled Worker', level: 'Kỹ năng',
    instructor: 'Cô Lan Anh (Chuyên gia OTAFF)', price: 1200000, students: 1180, lessons: 28, hours: 20,
    thumb: './assets/course_tokutei.jpg', thumbWebp: './assets/course_tokutei.webp', status: 'Đã xuất bản',
    desc: 'Ôn trọn bộ HACCP vệ sinh an toàn thực phẩm, nghiệp vụ chế biến, phục vụ khách và tiếng Nhật chuyên ngành.',
    descEn: 'Master HACCP food hygiene, kitchen operations, omotenashi table service, and industry Japanese.',
    syllabus: ['Module 1: Quản lý vệ sinh HACCP & Rửa tay đúng chuẩn', 'Module 2: Nghi thức接客 (Omotenashi)', 'Module 3: Xử lý khiếu nại & dị ứng thực phẩm', 'Module 4: Bộ câu hỏi thực hành OTAFF'],
    syllabusEn: ['Module 1: HACCP hygiene & proper handwashing', 'Module 2: Customer service etiquette (Omotenashi)', 'Module 3: Handling complaints & food allergies', 'Module 4: OTAFF practice question bank'],
  },
  {
    id: 'crs-life', title: 'Cẩm nang định cư, Thuế & Keigo công sở', titleEn: 'Japan Residency, Taxes & Business Keigo Guide',
    category: 'Đời sống', categoryEn: 'Daily Life', level: 'Mọi trình độ',
    instructor: 'Anh Hoàng Minh (Tokyo)', price: 590000, students: 730, lessons: 16, hours: 10,
    thumb: './assets/course_life_tokyo.jpg', thumbWebp: './assets/course_life_tokyo.webp', status: 'Đã xuất bản',
    desc: 'Hiểu rõ bảng lương, bảo hiểm Shakai Hoken, nenmatsu chosei và kính ngữ email nơi công sở Nhật.',
    descEn: 'Understand payslips, Shakai Hoken insurance, year-end tax filing, and polite Japanese business emails.',
    syllabus: ['Bài 1: Đọc hiểu phiếu lương & các khoản khấu trừ', 'Bài 2: Viết email Hou-Ren-So chuẩn Nhật', 'Bài 3: Thủ tục gia hạn visa & bảo lãnh người thân'],
    syllabusEn: ['Lesson 1: Reading payslips & tax deductions', 'Lesson 2: Writing Hou-Ren-So business emails', 'Lesson 3: Visa renewals & dependent sponsorship'],
  },
];

export const INITIAL_VIDEOS = [
  {
    id: 'vid-1', courseId: 'crs-n5',
    title: 'Bài 1: Mẹo nhớ nhanh 46 chữ Hiragana trong 1 buổi',
    titleEn: 'Lesson 1: Memorize 46 Hiragana Quickly in One Session',
    duration: '14:25', views: 12450, status: 'Hiển thị', order: 1,
    slides: [
      { jp: 'あ・い・う・え・お', vi: '5 nguyên âm gốc trong tiếng Nhật — đọc rõ, ngắn, không ngân dài.', en: '5 core Japanese vowels — pronounce crisply and evenly.' },
      { jp: 'か・き・く・け・こ', vi: 'Nhóm phụ âm K: gắn thêm chữ "k" vào trước nguyên âm.', en: 'K-row consonants: pair the "k" sound before each vowel.' },
      { jp: 'ありがとう ございます', vi: 'Luyện đọc ghép ngay từ vựng thật giúp nhớ lâu gấp 3 lần!', en: 'Reading real words right away boosts retention 3×.' },
    ],
    transcript: 'Chào mừng các bạn đến với bài học đầu tiên của khóa N5 Cấp tốc. Hôm nay chúng ta học 5 nguyên âm gốc và quy tắc viết từ trái sang phải, từ trên xuống dưới.',
    transcriptEn: 'Welcome to Lesson 1 of Fast-Track N5. Today we cover the 5 core vowels and standard stroke order from left to right and top to bottom.',
  },
  {
    id: 'vid-2', courseId: 'crs-n3',
    title: 'Bài 8: Phân biệt 〜おかげで và 〜せいで qua tình huống thật',
    titleEn: 'Lesson 8: 〜おかげで vs 〜せいで Through Real Scenarios',
    duration: '18:40', views: 8320, status: 'Hiển thị', order: 2,
    slides: [
      { jp: '先生のおかげで、合格できました。', vi: 'Kết quả tích cực → dùng おかげで (Nhờ có...).', en: 'Positive outcome → use おかげで ("thanks to...").' },
      { jp: '雨のせいで、電車が遅れました。', vi: 'Kết quả tiêu cực / bất mãn → dùng せいで (Tại vì...).', en: 'Negative outcome → use せいで ("because of / blame...").' },
      { jp: 'Mẹo thi JLPT N3', vi: 'Luôn nhìn động từ/tính từ ở mệnh đề sau trước khi chọn đáp án!', en: 'Always check the tone of the final clause before choosing!' },
    ],
    transcript: 'Rất nhiều bạn nhầm lẫn hai mẫu câu chỉ nguyên nhân này trong phần đọc hiểu JLPT N3. Quy tắc vàng là xét thái độ người nói với kết quả ở vế sau.',
    transcriptEn: 'Many learners confuse these two causal patterns on JLPT N3. The golden rule is checking whether the speaker views the result positively or negatively.',
  },
  {
    id: 'vid-3', courseId: 'crs-tokutei-food',
    title: 'Module 1: 7 nguyên tắc HACCP trong nhà hàng Nhật',
    titleEn: 'Module 1: 7 HACCP Principles for Restaurants in Japan',
    duration: '21:10', views: 6190, status: 'Hiển thị', order: 3,
    slides: [
      { jp: 'HACCP（ハサップ）衛生管理', vi: 'Hệ thống kiểm soát vệ sinh an toàn thực phẩm bắt buộc từ 2021.', en: 'Mandatory food safety hygiene management system since 2021.' },
      { jp: '手洗い 30秒以上', vi: 'Rửa tay xà phòng tối thiểu 30 giây, chà kỹ kẽ ngón và móng tay.', en: 'Scrub with soap for at least 30 seconds including fingers and nails.' },
      { jp: '75℃・1分間以上', vi: 'Nhiệt độ tâm thực phẩm để diệt khuẩn tối thiểu 75°C trong 1 phút.', en: 'Heat core food temperature to at least 75°C for 1+ minute.' },
    ],
    transcript: 'Câu hỏi về nhiệt độ nấu chín và quy trình rửa tay luôn chiếm 30–40% điểm thi lý thuyết Tokutei Ginou ngành thực phẩm và nhà hàng.',
    transcriptEn: 'Questions on cooking temperatures and handwashing consistently account for 30–40% of the Tokutei Ginou food service theory exam.',
  },
  {
    id: 'vid-4', courseId: 'crs-jft',
    title: 'Chiến thuật đạt trên 220/250 điểm JFT-Basic A2',
    titleEn: 'Strategy to Score 220+/250 on JFT-Basic A2',
    duration: '16:05', views: 4880, status: 'Hiển thị', order: 4,
    slides: [
      { jp: 'JFT-Basic 合格基準: 200点 / 250点', vi: 'Thí sinh cần đạt tối thiểu 200 điểm trên thang 250 để đỗ chứng chỉ A2.', en: 'Passing threshold is 200 points out of 250 for A2 certification.' },
      { jp: 'Phân bổ 60 phút thi CBT', vi: 'Dành thời gian tối đa cho phần Đọc hiểu và kiểm tra âm thanh tai nghe trước giờ thi.', en: 'Pace your 60-minute CBT session and check headset audio early.' },
    ],
    transcript: 'Bài thi JFT-Basic làm trực tiếp trên máy tính nên thao tác nhanh và không dừng quá lâu ở một câu khó là yếu tố quyết định.',
    transcriptEn: 'Because JFT-Basic is computer-based, steady pacing and not stalling on a single tough item are decisive factors.',
  },
];

export const INITIAL_EXAMS = [
  {
    id: 'ex-jlpt-n5', type: 'JLPT', level: 'N5',
    title: 'Đề thi thử JLPT N5 — Đợt 1/2026', titleEn: 'JLPT N5 Mock Exam — Session 1/2026',
    durationMin: 15, paid: false, price: 0,
    questions: [
      { q: '（　）に 適当な ものを 入れて ください：きのう ともだち と （　）へ いきました。', options: ['えいが', 'えいがかん', 'でんしゃ', 'みず'], ans: 1, exp: 'いきました (đi) kết hợp nơi chốn えいがかん (rạp chiếu phim).', expEn: 'いきました (went) pairs with a place: えいがかん (movie theater).' },
      { q: 'Từ Kanji 「駅」 có cách đọc Hiragana là:', qEn: 'What is the Hiragana reading of Kanji 「駅」?', options: ['えき', 'はし', 'みち', 'いえ'], ans: 0, exp: '駅 = えき (nhà ga).', expEn: '駅 = えき (train station).' },
      { q: 'この かばん は たかいです（　）、とても いいです。', options: ['から', 'が', 'を', 'に'], ans: 1, exp: 'Liên từ が nối 2 vế tương phản "tuy đắt nhưng rất tốt".', expEn: 'Conjunction が connects contrasting clauses ("expensive, but very good").' },
      { q: '「毎日 7時に 起きます」 nghĩa là:', qEn: 'What does 「毎日 7時に 起きます」 mean?', options: ['Mỗi ngày ngủ lúc 7 giờ', 'Mỗi ngày dậy lúc 7 giờ', 'Hôm nay đi làm lúc 7 giờ', 'Mỗi tuần nghỉ thứ 7'], optionsEn: ['Sleep at 7 every day', 'Wake up at 7 every day', 'Go to work at 7 today', 'Off every Saturday'], ans: 1, exp: '起きます (okimasu) = thức dậy.', expEn: '起きます (okimasu) means to wake up.' },
      { q: 'Chữ 「月曜日」 là thứ mấy?', qEn: 'Which day of the week is 「月曜日」?', options: ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Chủ Nhật'], optionsEn: ['Monday', 'Tuesday', 'Wednesday', 'Sunday'], ans: 0, exp: '月曜日 (getsuyōbi) = Thứ Hai.', expEn: '月曜日 (getsuyōbi) = Monday.' },
    ],
  },
  {
    id: 'ex-jlpt-n3', type: 'JLPT', level: 'N3',
    title: 'Đề thi thử JLPT N3 — Trọng tâm 2026', titleEn: 'JLPT N3 Mock Exam — 2026 Core Focus',
    durationMin: 20, paid: false, price: 0,
    questions: [
      { q: '手続きの 方法が 分からない（　）、市役所で 聞いてみます。', options: ['ために', 'ので', 'ように', 'のに'], ans: 1, exp: 'ので diễn tả nguyên nhân lịch sự, tự nhiên.', expEn: 'ので expresses a natural, polite reason ("since / because").' },
      { q: 'Từ 「確認」 đọc đúng là:', qEn: 'Select the correct reading for 「確認」:', options: ['かくじん', 'かんにん', 'かくにん', 'こうにん'], ans: 2, exp: '確認 = かくにん (xác nhận).', expEn: '確認 = かくにん (confirmation).' },
      { q: '先生に 教えていただいた（　）、無事 合格できました。', options: ['せいで', 'おかげで', 'わりに', 'とおりに'], ans: 1, exp: 'おかげで dùng cho kết quả tốt đẹp nhờ người khác.', expEn: 'おかげで is used for positive results thanks to someone.' },
      { q: '会議は 午後2時（　）始まる 予定です。', options: ['から', 'まで', 'に', 'で'], ans: 0, exp: 'から chỉ thời điểm bắt đầu cuộc họp.', expEn: 'から indicates the starting time of the meeting.' },
      { q: '「残業」 có nghĩa tiếng Việt là:', qEn: 'What does 「残業」 mean?', options: ['Nghỉ phép', 'Chuyển việc', 'Tăng ca / làm thêm giờ', 'Phỏng vấn'], optionsEn: ['Paid leave', 'Job change', 'Overtime work', 'Job interview'], ans: 2, exp: '残業 (zangyō) = làm thêm giờ.', expEn: '残業 (zangyō) = overtime work.' },
    ],
  },
  {
    id: 'ex-jft-a2', type: 'JFT-Basic', level: 'A2',
    title: 'Đề mô phỏng JFT-Basic A2 (Thang 250 điểm)', titleEn: 'JFT-Basic A2 Simulation (250-Point Scale)',
    durationMin: 18, paid: false, price: 0,
    questions: [
      { q: '【Biển báo】「本日定休日」 nghĩa là gì?', qEn: '[Sign] What does 「本日定休日」 mean?', options: ['Hôm nay giảm giá', 'Hôm nay đóng cửa nghỉ định kỳ', 'Đang mở cửa 24h', 'Cấm chụp ảnh'], optionsEn: ['On sale today', 'Regularly closed today', 'Open 24 hours', 'No photography'], ans: 1, exp: '定休日 (teikyūbi) là ngày nghỉ định kỳ của cửa hàng.', expEn: '定休日 (teikyūbi) means a shop’s regular closing day.' },
      { q: 'Khi nhân viên hỏi:「袋はいりますか」— Bạn muốn trả lời "Không cần túi đâu":', qEn: 'Staff asks 「袋はいりますか」. How do you decline politely?', options: ['はい、お願いします。', 'いいえ、大丈夫です。', 'すみません、わかりません。', 'おつりはいりません。'], ans: 1, exp: 'いいえ、大丈夫です (Không cần đâu, tôi ổn).', expEn: 'いいえ、大丈夫です means "No, thank you, I am fine."' },
      { q: 'Tại nhà ga thấy chữ 「出口」 nghĩa là:', qEn: 'What does 「出口」 mean at a train station?', options: ['Lối vào', 'Cầu thang máy', 'Lối ra', 'Nhà vệ sinh'], optionsEn: ['Entrance', 'Elevator', 'Exit', 'Restroom'], ans: 2, exp: '出口 (deguchi) = lối ra.', expEn: '出口 (deguchi) = exit.' },
      { q: 'Đi làm muộn do tàu trễ, câu nào phù hợp để nhắn quản lý?', qEn: 'You are late due to a train delay. Which message is best for your manager?', options: ['電車が遅れているので、10分ほど遅刻します。', '今日休みます。じゃあね。', 'お腹が空いたので帰りません。', '駅はどこですか。'], ans: 0, exp: 'Báo rõ lý do + ước lượng thời gian đến trễ là chuẩn Hou-Ren-So.', expEn: 'State the reason plus estimated delay clearly (Hou-Ren-So etiquette).' },
      { q: 'Tìm từ chỉ hạn sử dụng thực phẩm trên nhãn:', qEn: 'Which term indicates a food expiration / best-before date?', options: ['賞味期限', '住所', '値段', '電話番号'], ans: 0, exp: '賞味期限 = hạn sử dụng ngon nhất.', expEn: '賞味期限 = best-before date.' },
    ],
  },
  {
    id: 'ex-tokutei-food', type: 'Tokutei Ginou', level: 'Thực phẩm / 外食',
    title: 'Thi thử Tokutei Ginou Ngành Thực phẩm & Nhà hàng', titleEn: 'Tokutei Ginou Mock Exam — Food Service & Hygiene',
    durationMin: 20, paid: false, price: 0,
    questions: [
      { q: 'Nhiệt độ tâm thực phẩm tối thiểu để tiêu diệt vi khuẩn (trừ hải sản đặc biệt) theo chuẩn HACCP Nhật là:', qEn: 'What is the minimum core food temperature required by Japanese HACCP guidelines?', options: ['50°C trong 30 giây', '60°C trong 30 giây', '75°C trong 1 phút trở lên', '100°C trong 10 phút'], optionsEn: ['50°C for 30 sec', '60°C for 30 sec', '75°C for 1 min or longer', '100°C for 10 min'], ans: 2, exp: 'Tiêu chuẩn vàng OTAFF: 75°C trở lên trong ít nhất 1 phút.', expEn: 'OTAFF standard: core temperature of 75°C+ for at least 1 minute.' },
      { q: 'Trước khi vào khu vực chế biến, thứ tự đúng là:', qEn: 'What is the correct order before entering a food prep area?', options: ['Đeo găng tay trước rồi rửa tay', 'Bỏ trang sức → Rửa tay kỹ → Sát khuẩn', 'Chỉ lau tay bằng khăn ướt', 'Chải tóc ngay tại bếp'], optionsEn: ['Put gloves on then wash hands', 'Remove jewelry → Wash thoroughly → Sanitize', 'Wipe hands with a damp towel only', 'Brush hair in the kitchen'], ans: 1, exp: 'Bắt buộc tháo đồng hồ/nhẫn, rửa tay xà phòng và xịt cồn sát khuẩn.', expEn: 'Always remove watches/rings, wash with soap, and apply alcohol sanitizer.' },
      { q: 'Ba nguyên tắc phòng ngừa ngộ độc thực phẩm là:', qEn: 'What are the 3 core principles of food poisoning prevention?', options: ['Không dính vào – Không làm sinh sôi – Tiêu diệt', 'Mua rẻ – Nấu nhanh – Bán đắt', 'Phơi nắng – Đóng hộp – Bỏ tủ', 'Không có đáp án đúng'], optionsEn: ['Do not contaminate – Prevent growth – Destroy bacteria', 'Buy cheap – Cook fast – Sell high', 'Sun dry – Box – Refrigerate', 'None of the above'], ans: 0, exp: 'つけない (không bám), 増やさない (không nhân lên), やっつける (tiêu diệt).', expEn: 'つけない (keep off), 増やさない (stop growth), やっつける (kill by heat).' },
      { q: 'Khi thấy dấu hiệu sốt hoặc tiêu chảy trước ca làm việc:', qEn: 'What should you do if you have a fever or diarrhea before a shift?', options: ['Cố đi làm không nói gì', 'Báo ngay cho quản lý ca để tạm nghỉ / điều chuyển', 'Uống thuốc xong vào bếp bình thường', 'Nhờ đồng nghiệp làm hộ không báo sếp'], optionsEn: ['Work quietly without telling anyone', 'Report immediately to your manager for leave/reassignment', 'Take medicine and enter the kitchen normally', 'Ask a coworker to cover without informing the manager'], ans: 1, exp: 'Để tránh lây nhiễm Norovirus, phải báo ngay cho người phụ trách.', expEn: 'Report immediately to prevent Norovirus contamination.' },
    ],
  },
  {
    id: 'ex-paid-n2', type: 'Paid Exam', level: 'N2',
    title: 'Gói 10 đề JLPT N2 VIP sát đề thật 2026 + Giải chi tiết', titleEn: 'VIP Pack: 10 Realistic JLPT N2 Mock Exams + Explanations',
    durationMin: 30, paid: true, price: 490000,
    questions: [
      { q: '台風が近づいている（　）、飛行機が予定通り飛びそうだ。', options: ['にもかかわらず', 'につれて', 'ばかりか', 'かと思うと'], ans: 0, exp: 'にもかかわらず = bất chấp, mặc dù.', expEn: 'にもかかわらず means "despite / in spite of".' },
      { q: '新しい制度が導入されたことを（　）、業務の見直しが始まった。', options: ['きっかけに', 'めぐって', 'わりに', 'とおりに'], ans: 0, exp: '〜をきっかけに = lấy ~ làm cơ hội/khởi đầu.', expEn: '〜をきっかけに means "triggered by / prompted by".' },
      { q: 'Từ 「迅速」 có nghĩa là:', qEn: 'What does 「迅速」 mean?', options: ['Chậm chạp', 'Nhanh chóng, kịp thời', 'Thận trọng', 'Rõ ràng'], optionsEn: ['Slow', 'Swift / Prompt', 'Cautious', 'Clear'], ans: 1, exp: '迅速 (jinsoku) = nhanh chóng.', expEn: '迅速 (jinsoku) means swift or prompt.' },
    ],
  },
  {
    id: 'ex-paid-tokutei', type: 'Paid Exam', level: 'Điều dưỡng / 介護',
    title: 'Bộ đề VIP Tokutei Ginou Điều dưỡng (Kaigo) có dịch Việt', titleEn: 'VIP Tokutei Ginou Nursing Care (Kaigo) Exam Pack',
    durationMin: 25, paid: true, price: 390000,
    questions: [
      { q: 'Nguyên tắc cơ bản trong hỗ trợ chăm sóc người cao tuổi (自立支援) là:', qEn: 'What is the core principle of elderly care (自立支援)?', options: ['Làm thay mọi việc thật nhanh', 'Hỗ trợ dựa trên khả năng còn lại để cụ tự lập', 'Khóa cửa không cho cụ đi lại', 'Nói lớn tiếng cho cụ sợ'], optionsEn: ['Do everything quickly for the resident', 'Support remaining abilities to preserve independence', 'Lock doors to stop movement', 'Speak loudly to scare residents'], ans: 1, exp: '自立支援 (Jiritsu shien) tôn trọng phẩm giá và tối đa hóa khả năng tự làm của người cao tuổi.', expEn: '自立支援 (independence support) honors dignity and utilizes remaining abilities.' },
      { q: '「車いすのブレーキ」 có nghĩa là gì?', qEn: 'What does 「車いすのブレーキ」 mean?', options: ['Tay cầm xe lăn', 'Phanh xe lăn', 'Bàn đạp chân', 'Đệm tựa lưng'], optionsEn: ['Wheelchair handle', 'Wheelchair brake', 'Footrest', 'Back cushion'], ans: 1, exp: 'ブレーキ = phanh (luôn kiểm tra khóa phanh trước khi đỡ cụ ngồi/đứng!).', expEn: 'ブレーキ = brake (always lock brakes before transfers!).' },
    ],
  },
];

export const PDF_RESOURCES = [
  { id: 'pdf-1', title: 'Sổ tay 214 Bộ thủ Kanji có âm Hán Việt', titleEn: '214 Kanji Radicals Pocket Handbook', category: 'Kanji', categoryEn: 'Kanji', pages: 32, free: true, size: '2.4 MB', preview: 'Tổng hợp 214 bộ thủ sắp xếp theo số nét từ 1 đến 17 kèm nghĩa gốc tiếng Việt và ví dụ Kanji N5–N2.', previewEn: 'Complete 214 radicals sorted by stroke count (1–17) with meanings and N5–N2 Kanji examples.' },
  { id: 'pdf-2', title: 'Handbook Sống tại Nhật cho người mới 2026', titleEn: 'Newcomer Living in Japan Handbook 2026', category: 'Đời sống', categoryEn: 'Daily Life', pages: 48, free: true, size: '4.1 MB', preview: 'Hướng dẫn từ A–Z: sân bay, thẻ Zairyu, mở Yucho Bank, phân loại rác, thuê nhà và số điện thoại khẩn cấp.', previewEn: 'A–Z guide: airport arrival, Zairyu Card, Yucho Bank, trash sorting, renting, and emergency numbers.' },
  { id: 'pdf-3', title: '800 Từ vựng JLPT N4 chia theo chủ đề công việc', titleEn: '800 JLPT N4 Workplace Vocabulary Guide', category: 'JLPT', categoryEn: 'JLPT', pages: 40, free: true, size: '3.2 MB', preview: 'Kèm Furigana, âm Hán Việt, câu ví dụ công sở và bài tập nối nghĩa nhanh.', previewEn: 'Includes Furigana, workplace example sentences, and quick matching exercises.' },
  { id: 'pdf-4', title: '120 Mẫu câu Keigo & Email Hou-Ren-So chuẩn Nhật', titleEn: '120 Keigo Phrases & Hou-Ren-So Email Templates', category: 'Giao tiếp', categoryEn: 'Communication', pages: 28, free: false, size: '2.9 MB', preview: 'Template email xin nghỉ, báo trễ, cảm ơn khách hàng, từ chối khéo sếp Nhật.', previewEn: 'Ready-to-use templates for sick leave, tardiness notice, client thanks, and polite declines.' },
  { id: 'pdf-5', title: 'Tổng hợp 50 thuật ngữ vệ sinh HACCP Tokutei Thực phẩm', titleEn: '50 Essential HACCP Hygiene Terms (Food Service)', category: 'Tokutei Ginou', categoryEn: 'Tokutei Ginou', pages: 22, free: true, size: '1.8 MB', preview: 'Song ngữ Nhật – Việt kèm hình minh họa quy trình rửa tay 6 bước.', previewEn: 'Bilingual terminology list with illustrated 6-step handwashing standards.' },
];

export const INITIAL_USERS = [
  { id: 'u-1', name: 'Nguyễn Minh Tuấn', email: 'minhtuan@japanlife.vn', role: 'Học viên', plan: 'Pro', status: 'Hoạt động', joined: '2026-08-12', prefecture: 'Tokyo', level: 'N4' },
  { id: 'u-2', name: 'Trần Thị Thu Thảo', email: 'thuthao.jp@gmail.com', role: 'Học viên', plan: 'Free', status: 'Hoạt động', joined: '2026-09-05', prefecture: 'Osaka', level: 'N5' },
  { id: 'u-3', name: 'Lê Hoàng Nam', email: 'nam.tokutei@gmail.com', role: 'Học viên', plan: 'VIP', status: 'Hoạt động', joined: '2026-07-20', prefecture: 'Aichi (Nagoya)', level: 'N3' },
  { id: 'u-4', name: 'Phạm Khánh Linh', email: 'linh.pham@japanlife.vn', role: 'Giảng viên', plan: 'Pro', status: 'Hoạt động', joined: '2026-02-14', prefecture: 'Tokyo', level: 'N1' },
  { id: 'u-5', name: 'Đỗ Văn Hùng', email: 'hung.do.jp@gmail.com', role: 'Học viên', plan: 'Free', status: 'Tạm khóa', joined: '2026-10-02', prefecture: 'Fukuoka', level: 'N5' },
];

export const INITIAL_ORDERS = [
  { id: 'ORD-2026-081', date: '2026-11-18', item: 'Tokutei Ginou: Ngành Nhà hàng & Thực phẩm (外食)', itemType: 'course', itemId: 'crs-tokutei-food', amount: 1200000, method: 'PayPay', status: 'Đã thanh toán' },
  { id: 'ORD-2026-094', date: '2026-12-09', item: 'JLPT N3 Toàn diện: Ngữ pháp, Đọc & Nghe 2026', itemType: 'course', itemId: 'crs-n3', amount: 1490000, method: 'Konbini Pay', status: 'Chờ thanh toán' },
  { id: 'ORD-2026-102', date: '2026-12-16', item: 'Gói 10 đề JLPT N2 VIP sát đề thật 2026', itemType: 'exam', itemId: 'ex-paid-n2', amount: 490000, method: 'Visa •••• 4821', status: 'Đã thanh toán' },
];

export const INITIAL_PAYMENTS = [
  { id: 'PAY-9012', orderId: 'ORD-2026-081', user: 'Nguyễn Minh Tuấn', item: 'Tokutei Thực phẩm', amount: 1200000, method: 'PayPay', date: '2026-11-18', status: 'Hoàn tất' },
  { id: 'PAY-9018', orderId: 'ORD-2026-094', user: 'Nguyễn Minh Tuấn', item: 'JLPT N3 Toàn diện', amount: 1490000, method: 'Konbini Pay', date: '2026-12-09', status: 'Chờ duyệt' },
  { id: 'PAY-9025', orderId: 'ORD-2026-098', user: 'Lê Hoàng Nam', item: 'JFT-Basic A2', amount: 890000, method: 'Thẻ tín dụng', date: '2026-12-12', status: 'Hoàn tất' },
  { id: 'PAY-9031', orderId: 'ORD-2026-102', user: 'Nguyễn Minh Tuấn', item: 'Gói 10 đề JLPT N2 VIP', amount: 490000, method: 'Thẻ tín dụng', date: '2026-12-16', status: 'Hoàn tất' },
  { id: 'PAY-9038', orderId: 'ORD-2026-107', user: 'Trần Thị Thu Thảo', item: 'Bộ đề Kaigo VIP', amount: 390000, method: 'Chuyển khoản', date: '2026-12-20', status: 'Chờ duyệt' },
];

export const REVENUE_SERIES_12M = [
  { m: 'T1', rev: 28 }, { m: 'T2', rev: 34 }, { m: 'T3', rev: 41 }, { m: 'T4', rev: 39 },
  { m: 'T5', rev: 48 }, { m: 'T6', rev: 55 }, { m: 'T7', rev: 62 }, { m: 'T8', rev: 58 },
  { m: 'T9', rev: 67 }, { m: 'T10', rev: 74 }, { m: 'T11', rev: 81 }, { m: 'T12', rev: 92 },
];
