// Data module: JAPAN ACADEMY, TÀI KHOẢN & QUẢN TRỊ

export const INITIAL_COURSES = [
  {
    id: 'crs-n5', title: 'JLPT N5 Cấp tốc cho người mới sang Nhật', category: 'JLPT', level: 'N5',
    instructor: 'Thầy Kenji Sato & Cô Thu Hà', price: 0, students: 2840, lessons: 24, hours: 18,
    thumb: './assets/course_jlpt.jpg', status: 'Đã xuất bản',
    desc: 'Xây nền tảng vững chắc bảng chữ cái, 800 từ vựng, ngữ pháp giao tiếp đời sống hằng ngày tại Nhật.',
    syllabus: ['Tuần 1: Hiragana, Katakana & Phát âm chuẩn', 'Tuần 2: Giới thiệu bản thân & Mua sắm', 'Tuần 3: Đi lại, nhà ga, hỏi đường', 'Tuần 4: Tổng ôn luyện đề thi thử JLPT N5'],
  },
  {
    id: 'crs-n3', title: 'JLPT N3 Toàn diện: Ngữ pháp, Đọc & Nghe 2026', category: 'JLPT', level: 'N3',
    instructor: 'Cô Mai Phương (JLPT N1)', price: 1490000, students: 1520, lessons: 48, hours: 42,
    thumb: './assets/course_jlpt.jpg', status: 'Đã xuất bản',
    desc: 'Lộ trình 12 tuần chinh phục N3 để mở rộng cơ hội việc làm, chuyển đổi visa Kỹ sư hoặc Tokutei.',
    syllabus: ['Phần 1: 180 mẫu ngữ pháp N3 trọng tâm', 'Phần 2: 600 Kanji thường dùng trong công việc', 'Phần 3: Chiến thuật Đọc hiểu trung văn & trường văn', 'Phần 4: 8 đề luyện thi sát cấu trúc mới'],
  },
  {
    id: 'crs-jft', title: 'Luyện thi JFT-Basic A2 đỗ ngay lần đầu', category: 'JFT-Basic', level: 'A2',
    instructor: 'Thầy Kazuki Tanaka', price: 890000, students: 960, lessons: 30, hours: 22,
    thumb: './assets/course_life_tokyo.jpg', status: 'Đã xuất bản',
    desc: 'Mô phỏng sát định dạng CBT trên máy tính của Japan Foundation, chú trọng nghe hiểu tình huống thực tế.',
    syllabus: ['Script & Vocabulary (Từ vựng – Chữ Hán)', 'Conversation & Expression (Hội thoại thực tế)', 'Listening Comprehension (Nghe hiểu nhanh)', '2 đề thi thử chấm thang điểm 250'],
  },
  {
    id: 'crs-tokutei-food', title: 'Tokutei Ginou: Ngành Nhà hàng & Thực phẩm (外食)', category: 'Tokutei Ginou', level: 'Kỹ năng',
    instructor: 'Cô Lan Anh (Chuyên gia OTAFF)', price: 1200000, students: 1180, lessons: 28, hours: 20,
    thumb: './assets/course_tokutei.jpg', status: 'Đã xuất bản',
    desc: 'Ôn trọn bộ HACCP vệ sinh an toàn thực phẩm, nghiệp vụ chế biến, phục vụ khách và tiếng Nhật chuyên ngành.',
    syllabus: ['Module 1: Quản lý vệ sinh HACCP & Rửa tay đúng chuẩn', 'Module 2: Nghi thức接客 (Omotenashi)', 'Module 3: Xử lý khiếu nại & dị ứng thực phẩm', 'Module 4: Bộ câu hỏi thực hành OTAFF'],
  },
  {
    id: 'crs-life', title: 'Cẩm nang định cư, Thuế & Keigo công sở', category: 'Đời sống', level: 'Mọi trình độ',
    instructor: 'Anh Hoàng Minh (Tokyo)', price: 590000, students: 730, lessons: 16, hours: 10,
    thumb: './assets/course_life_tokyo.jpg', status: 'Đã xuất bản',
    desc: 'Hiểu rõ bảng lương, bảo hiểm Shakai Hoken, nenmatsu chosei và kính ngữ email nơi công sở Nhật.',
    syllabus: ['Bài 1: Đọc hiểu phiếu lương & các khoản khấu trừ', 'Bài 2: Viết email Hou-Ren-So chuẩn Nhật', 'Bài 3: Thủ tục gia hạn visa & bảo lãnh người thân'],
  },
];

export const INITIAL_VIDEOS = [
  {
    id: 'vid-1', courseId: 'crs-n5', title: 'Bài 1: Mẹo nhớ nhanh 46 chữ Hiragana trong 1 buổi',
    duration: '14:25', views: 12450, status: 'Hiển thị', order: 1,
    slides: [
      { jp: 'あ・い・う・え・お', vi: '5 nguyên âm gốc trong tiếng Nhật — đọc rõ, ngắn, không ngân dài.' },
      { jp: 'か・き・く・け・こ', vi: 'Nhóm phụ âm K: gắn thêm chữ "k" vào trước nguyên âm.' },
      { jp: 'ありがとう ございます', vi: 'Luyện đọc ghép ngay từ vựng thật giúp nhớ lâu gấp 3 lần!' },
    ],
    transcript: 'Chào mừng các bạn đến với bài học đầu tiên của khóa N5 Cấp tốc. Hôm nay chúng ta học 5 nguyên âm gốc và quy tắc viết từ trái sang phải, từ trên xuống dưới.',
  },
  {
    id: 'vid-2', courseId: 'crs-n3', title: 'Bài 8: Phân biệt 〜おかげで và 〜せいで qua tình huống thật',
    duration: '18:40', views: 8320, status: 'Hiển thị', order: 2,
    slides: [
      { jp: '先生のおかげで、合格できました。', vi: 'Kết quả tích cực → dùng おかげで (Nhờ có...).' },
      { jp: '雨のせいで、電車が遅れました。', vi: 'Kết quả tiêu cực / bất mãn → dùng せいで (Tại vì...).' },
      { jp: 'Mẹo thi JLPT N3', vi: 'Luôn nhìn động từ/tính từ ở mệnh đề sau trước khi chọn đáp án!' },
    ],
    transcript: 'Rất nhiều bạn nhầm lẫn hai mẫu câu chỉ nguyên nhân này trong phần đọc hiểu JLPT N3. Quy tắc vàng là xét thái độ người nói với kết quả ở vế sau.',
  },
  {
    id: 'vid-3', courseId: 'crs-tokutei-food', title: 'Module 1: 7 nguyên tắc HACCP trong nhà hàng Nhật',
    duration: '21:10', views: 6190, status: 'Hiển thị', order: 3,
    slides: [
      { jp: 'HACCP（ハサップ）衛生管理', vi: 'Hệ thống kiểm soát vệ sinh an toàn thực phẩm bắt buộc từ 2021.' },
      { jp: '手洗い 30秒以上', vi: 'Rửa tay xà phòng tối thiểu 30 giây, chà kỹ kẽ ngón và móng tay.' },
      { jp: '75℃・1分間以上', vi: 'Nhiệt độ tâm thực phẩm để diệt khuẩn tối thiểu 75°C trong 1 phút.' },
    ],
    transcript: 'Câu hỏi về nhiệt độ nấu chín và quy trình rửa tay luôn chiếm 30–40% điểm thi lý thuyết Tokutei Ginou ngành thực phẩm và nhà hàng.',
  },
  {
    id: 'vid-4', courseId: 'crs-jft', title: 'Chiến thuật đạt trên 220/250 điểm JFT-Basic A2',
    duration: '16:05', views: 4880, status: 'Hiển thị', order: 4,
    slides: [
      { jp: 'JFT-Basic 合格基準: 200点 / 250点', vi: 'Thí sinh cần đạt tối thiểu 200 điểm trên thang 250 để đỗ chứng chỉ A2.' },
      { jp: 'Phân bổ 60 phút thi CBT', vi: 'Dành thời gian tối đa cho phần Đọc hiểu và kiểm tra âm thanh tai nghe trước giờ thi.' },
    ],
    transcript: 'Bài thi JFT-Basic làm trực tiếp trên máy tính nên thao tác nhanh và không dừng quá lâu ở một câu khó là yếu tố quyết định.',
  },
];

export const INITIAL_EXAMS = [
  {
    id: 'ex-jlpt-n5', type: 'JLPT', level: 'N5', title: 'Đề thi thử JLPT N5 — Đợt 1/2026', durationMin: 15, paid: false, price: 0,
    questions: [
      { q: '（　）に 適当な ものを 入れて ください：きのう ともだち と （　）へ いきました。', options: ['えいが', 'えいがかん', 'でんしゃ', 'みず'], ans: 1, exp: 'いきました (đi) kết hợp nơi chốn えいがかん (rạp chiếu phim).' },
      { q: 'Từ Kanji 「駅」 có cách đọc Hiragana là:', options: ['えき', 'はし', 'みち', 'いえ'], ans: 0, exp: '駅 = えき (nhà ga).' },
      { q: 'この かばん は たかいです（　）、とても いいです。', options: ['から', 'が', 'を', 'に'], ans: 1, exp: 'Liên từ が nối 2 vế tương phản "tuy đắt nhưng rất tốt".' },
      { q: '「毎日 7時に 起きます」 nghĩa là:', options: ['Mỗi ngày ngủ lúc 7 giờ', 'Mỗi ngày dậy lúc 7 giờ', 'Hôm nay đi làm lúc 7 giờ', 'Mỗi tuần nghỉ thứ 7'], ans: 1, exp: '起きます (okimasu) = thức dậy.' },
      { q: 'Chữ 「月曜日」 là thứ mấy?', options: ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Chủ Nhật'], ans: 0, exp: '月曜日 (getsuyōbi) = Thứ Hai.' },
    ],
  },
  {
    id: 'ex-jlpt-n3', type: 'JLPT', level: 'N3', title: 'Đề thi thử JLPT N3 — Trọng tâm 2026', durationMin: 20, paid: false, price: 0,
    questions: [
      { q: '手続きの 方法が 分からない（　）、市役所で 聞いてみます。', options: ['ために', 'ので', 'ように', 'のに'], ans: 1, exp: 'ので diễn tả nguyên nhân lịch sự, tự nhiên.' },
      { q: 'Từ 「確認」 đọc đúng là:', options: ['かくじん', 'かんにん', 'かくにん', 'こうにん'], ans: 2, exp: '確認 = かくにん (xác nhận).' },
      { q: '先生に 教えていただいた（　）、無事 合格できました。', options: ['せいで', 'おかげで', 'わりに', 'とおりに'], ans: 1, exp: 'おかげで dùng cho kết quả tốt đẹp nhờ người khác.' },
      { q: '会議は 午後2時（　）始まる 予定です。', options: ['から', 'まで', 'に', 'で'], ans: 0, exp: 'から chỉ thời điểm bắt đầu cuộc họp.' },
      { q: '「残業」 có nghĩa tiếng Việt là:', options: ['Nghỉ phép', 'Chuyển việc', 'Tăng ca / làm thêm giờ', 'Phỏng vấn'], ans: 2, exp: '残業 (zangyō) = làm thêm giờ.' },
    ],
  },
  {
    id: 'ex-jft-a2', type: 'JFT-Basic', level: 'A2', title: 'Đề mô phỏng JFT-Basic A2 (Thang 250 điểm)', durationMin: 18, paid: false, price: 0,
    questions: [
      { q: '【Biển báo】「本日定休日」 nghĩa là gì?', options: ['Hôm nay giảm giá', 'Hôm nay đóng cửa nghỉ định kỳ', 'Đang mở cửa 24h', 'Cấm chụp ảnh'], ans: 1, exp: '定休日 (teikyūbi) là ngày nghỉ định kỳ của cửa hàng.' },
      { q: 'Khi nhân viên hỏi:「袋はいりますか」— Bạn muốn trả lời "Không cần túi đâu":', options: ['はい、お願いします。', 'いいえ、大丈夫です。', 'すみません、わかりません。', 'おつりはいりません。'], ans: 1, exp: 'いいえ、大丈夫です (Không cần đâu, tôi ổn).' },
      { q: 'Tại nhà ga thấy chữ 「出口」 nghĩa là:', options: ['Lối vào', 'Cầu thang máy', 'Lối ra', 'Nhà vệ sinh'], ans: 2, exp: '出口 (deguchi) = lối ra.' },
      { q: 'Đi làm muộn do tàu trễ, câu nào phù hợp để nhắn quản lý?', options: ['電車が遅れているので、10分ほど遅刻します。', '今日休みます。じゃあね。', 'お腹が空いたので帰りません。', '駅はどこですか。'], ans: 0, exp: 'Báo rõ lý do + ước lượng thời gian đến trễ là chuẩn Hou-Ren-So.' },
      { q: 'Tìm từ chỉ hạn sử dụng thực phẩm trên nhãn:', options: ['賞味期限', '住所', '値段', '電話番号'], ans: 0, exp: '賞味期限 = hạn sử dụng ngon nhất.' },
    ],
  },
  {
    id: 'ex-tokutei-food', type: 'Tokutei Ginou', level: 'Thực phẩm / 外食', title: 'Thi thử Tokutei Ginou Ngành Thực phẩm & Nhà hàng', durationMin: 20, paid: false, price: 0,
    questions: [
      { q: 'Nhiệt độ tâm thực phẩm tối thiểu để tiêu diệt vi khuẩn (trừ hải sản đặc biệt) theo chuẩn HACCP Nhật là:', options: ['50°C trong 30 giây', '60°C trong 30 giây', '75°C trong 1 phút trở lên', '100°C trong 10 phút'], ans: 2, exp: 'Tiêu chuẩn vàng OTAFF: 75°C trở lên trong ít nhất 1 phút.' },
      { q: 'Trước khi vào khu vực chế biến, thứ tự đúng là:', options: ['Đeo găng tay trước rồi rửa tay', 'Bỏ trang sức → Rửa tay kỹ → Sát khuẩn', 'Chỉ lau tay bằng khăn ướt', 'Chải tóc ngay tại bếp'], ans: 1, exp: 'Bắt buộc tháo đồng hồ/nhẫn, rửa tay xà phòng và xịt cồn sát khuẩn.' },
      { q: 'Ba nguyên tắc phòng ngừa ngộ độc thực phẩm là:', options: ['Không dính vào – Không làm sinh sôi – Tiêu diệt', 'Mua rẻ – Nấu nhanh – Bán đắt', 'Phơi nắng – Đóng hộp – Bỏ tủ', 'Không có đáp án đúng'], ans: 0, exp: 'つけない (không bám), 増やさない (không nhân lên), やっつける (tiêu diệt).' },
      { q: 'Khi thấy dấu hiệu sốt hoặc tiêu chảy trước ca làm việc:', options: ['Cố đi làm không nói gì', 'Báo ngay cho quản lý ca để tạm nghỉ / điều chuyển', 'Uống thuốc xong vào bếp bình thường', 'Nhờ đồng nghiệp làm hộ không báo sếp'], ans: 1, exp: 'Để tránh lây nhiễm Norovirus, phải báo ngay cho người phụ trách.' },
    ],
  },
  {
    id: 'ex-paid-n2', type: 'Paid Exam', level: 'N2', title: 'Gói 10 đề JLPT N2 VIP sát đề thật 2026 + Giải chi tiết', durationMin: 30, paid: true, price: 490000,
    questions: [
      { q: '台風が近づいている（　）、飛行機が予定通り飛びそうだ。', options: ['にもかかわらず', 'につれて', 'ばかりか', 'かと思うと'], ans: 0, exp: 'にもかかわらず = bất chấp, mặc dù.' },
      { q: '新しい制度が導入されたことを（　）、業務の見直しが始まった。', options: ['きっかけに', 'めぐって', 'わりに', 'とおりに'], ans: 0, exp: '〜をきっかけに = lấy ~ làm cơ hội/khởi đầu.' },
      { q: 'Từ 「迅速」 có nghĩa là:', options: ['Chậm chạp', 'Nhanh chóng, kịp thời', 'Thận trọng', 'Rõ ràng'], ans: 1, exp: '迅速 (jinsoku) = nhanh chóng.' },
    ],
  },
  {
    id: 'ex-paid-tokutei', type: 'Paid Exam', level: 'Điều dưỡng / 介護', title: 'Bộ đề VIP Tokutei Ginou Điều dưỡng (Kaigo) có dịch Việt', durationMin: 25, paid: true, price: 390000,
    questions: [
      { q: 'Nguyên tắc cơ bản trong hỗ trợ chăm sóc người cao tuổi (自立支援) là:', options: ['Làm thay mọi việc thật nhanh', 'Hỗ trợ dựa trên khả năng còn lại để cụ tự lập', 'Khóa cửa không cho cụ đi lại', 'Nói lớn tiếng cho cụ sợ'], ans: 1, exp: '自立支援 (Jiritsu shien) tôn trọng phẩm giá và tối đa hóa khả năng tự làm của người cao tuổi.' },
      { q: '「車いすのブレーキ」 có nghĩa là gì?', options: ['Tay cầm xe lăn', 'Phanh xe lăn', 'Bàn đạp chân', 'Đệm tựa lưng'], ans: 1, exp: 'ブレーキ = phanh (luôn kiểm tra khóa phanh trước khi đỡ cụ ngồi/đứng!).' },
    ],
  },
];

export const PDF_RESOURCES = [
  { id: 'pdf-1', title: 'Sổ tay 214 Bộ thủ Kanji có âm Hán Việt', category: 'Kanji', pages: 32, free: true, size: '2.4 MB', preview: 'Tổng hợp 214 bộ thủ sắp xếp theo số nét từ 1 đến 17 kèm nghĩa gốc tiếng Việt và ví dụ Kanji N5–N2.' },
  { id: 'pdf-2', title: 'Handbook Sống tại Nhật cho người mới 2026', category: 'Đời sống', pages: 48, free: true, size: '4.1 MB', preview: 'Hướng dẫn từ A–Z: sân bay, thẻ Zairyu, mở Yucho Bank, phân loại rác, thuê nhà và số điện thoại khẩn cấp.' },
  { id: 'pdf-3', title: '800 Từ vựng JLPT N4 chia theo chủ đề công việc', category: 'JLPT', pages: 40, free: true, size: '3.2 MB', preview: 'Kèm Furigana, âm Hán Việt, câu ví dụ công sở và bài tập nối nghĩa nhanh.' },
  { id: 'pdf-4', title: '120 Mẫu câu Keigo & Email Hou-Ren-So chuẩn Nhật', category: 'Giao tiếp', pages: 28, free: false, size: '2.9 MB', preview: 'Template email xin nghỉ, báo trễ, cảm ơn khách hàng, từ chối khéo sếp Nhật.' },
  { id: 'pdf-5', title: 'Tổng hợp 50 thuật ngữ vệ sinh HACCP Tokutei Thực phẩm', category: 'Tokutei Ginou', pages: 22, free: true, size: '1.8 MB', preview: 'Song ngữ Nhật – Việt kèm hình minh họa quy trình rửa tay 6 bước.' },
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
