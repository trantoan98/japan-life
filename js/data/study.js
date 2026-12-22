// Data module: HỌC TIẾNG NHẬT (8 sub-modules)

export const KANA_ROWS = [
  ['あ', 'ア', 'a', 'Giống người dang tay đọc "a"', 3, '朝 (asa) — buổi sáng'],
  ['い', 'イ', 'i', 'Hai nét thẳng như chữ i nghiêng', 2, '犬 (inu) — con chó'],
  ['う', 'ウ', 'u', 'Hình như cái tai nghiêng', 2, '海 (umi) — biển'],
  ['え', 'エ', 'e', 'Giống chữ Z cách điệu', 2, '駅 (eki) — nhà ga'],
  ['お', 'オ', 'o', 'Có dấu chấm nhỏ phía phải', 3, 'お茶 (ocha) — trà'],
  ['か', 'カ', 'ka', 'Cắt đôi như kéo "ka"', 3, '傘 (kasa) — chiếc ô'],
  ['き', 'キ', 'ki', 'Chìa khóa (key)', 4, '木 (ki) — cái cây'],
  ['く', 'ク', 'ku', 'Mỏ chim cu kêu "ku"', 1, '車 (kuruma) — ô tô'],
  ['け', 'ケ', 'ke', 'Kệ sách thẳng đứng', 3, '池 (ike) — cái ao'],
  ['こ', 'コ', 'ko', 'Hai con giun song song', 2, '米 (kome) — gạo'],
  ['さ', 'サ', 'sa', 'Sóng vỗ lăn tăn', 3, '魚 (sakana) — cá'],
  ['し', 'シ', 'shi', 'Lưỡi câu chữ J', 1, '仕事 (shigoto) — công việc'],
  ['す', 'ス', 'su', 'Sợi dây xoắn ở giữa', 2, '寿司 (sushi) — sushi'],
  ['せ', 'セ', 'se', 'Thế giới "sekai"', 3, '先生 (sensei) — giáo viên'],
  ['そ', 'ソ', 'so', 'Đường khâu ngoằn ngoèo', 1, '空 (sora) — bầu trời'],
  ['た', 'タ', 'ta', 'Trông gần giống chữ ta', 4, '卵 (tamago) — trứng'],
  ['ち', 'チ', 'chi', 'Giống số 5', 2, '地下鉄 (chikatetsu) — tàu điện ngầm'],
  ['つ', 'ツ', 'tsu', 'Con sóng thần Tsunami', 1, '月 (tsuki) — mặt trăng'],
  ['て', 'テ', 'te', 'Bàn tay xòe ra', 1, '天気 (tenki) — thời tiết'],
  ['と', 'ト', 'to', 'Chiếc gai trên ngón chân', 2, '時計 (tokei) — đồng hồ'],
  ['な', 'ナ', 'na', 'Nút thắt thập tự', 4, '夏 (natsu) — mùa hè'],
  ['に', 'ニ', 'ni', 'Hai vạch bên phải', 3, '日本 (Nihon) — Nhật Bản'],
  ['ぬ', 'ヌ', 'nu', 'Sợi mì cuộn đuôi', 2, '布 (nuno) — tấm vải'],
  ['ね', 'ネ', 'ne', 'Đuôi mèo cuộn tròn', 2, '猫 (neko) — con mèo'],
  ['の', 'ノ', 'no', 'Biển cấm (NO)', 1, '飲み物 (nomimono) — đồ uống'],
  ['は', 'ハ', 'ha', 'Cười "ha ha" bên chữ H', 3, '花 (hana) — hoa'],
  ['ひ', 'ヒ', 'hi', 'Nụ cười tươi "hi"', 1, '人 (hito) — người'],
  ['ふ', 'フ', 'fu', 'Núi Phú Sĩ (Fuji)', 4, '冬 (fuyu) — mùa đông'],
  ['へ', 'ヘ', 'he', 'Ngọn núi nhỏ giống nhau cả 2 bảng', 1, '部屋 (heya) — căn phòng'],
  ['ほ', 'ホ', 'ho', 'Giống は thêm một gạch trên đầu', 4, '星 (hoshi) — ngôi sao'],
  ['ま', 'マ', 'ma', 'Cột buồm hai gạch ngang', 3, '町 (machi) — thị trấn'],
  ['み', 'ミ', 'mi', 'Giống số 21 viết liền', 2, '水 (mizu) — nước'],
  ['む', 'ム', 'mu', 'Chú bò kêu "mũ"', 3, '虫 (mushi) — côn trùng'],
  ['め', 'メ', 'me', 'Giống ぬ không có vòng đuôi', 2, '目 (me) — đôi mắt'],
  ['も', 'モ', 'mo', 'Lưỡi câu xuyên hai gạch', 3, '森 (mori) — rừng'],
  ['や', 'ヤ', 'ya', 'Đầu con bò yak', 3, '山 (yama) — núi'],
  ['', '', '', '', 0, ''],
  ['ゆ', 'ユ', 'yu', 'Con cá bơi dưới nước', 2, '雪 (yuki) — tuyết'],
  ['', '', '', '', 0, ''],
  ['よ', 'ヨ', 'yo', 'Móc khóa treo ngang', 2, '夜 (yoru) — ban đêm'],
  ['ら', 'ラ', 'ra', 'Số 5 cong mềm', 2, 'ラーメン (rāmen) — mì ramen'],
  ['り', 'リ', 'ri', 'Hai cành tre nghiêng', 2, 'りんご (ringo) — quả táo'],
  ['る', 'ル', 'ru', 'Số 3 có vòng tròn ở đuôi', 1, '留守 (rusu) — vắng nhà'],
  ['れ', 'レ', 're', 'Gốc cây vươn lên', 2, '歴史 (rekishi) — lịch sử'],
  ['ろ', 'ロ', 'ro', 'Số 3 không vòng tròn', 1, '六 (roku) — số 6'],
  ['わ', 'ワ', 'wa', 'Bướm đậu cánh cong', 2, '私 (watashi) — tôi'],
  ['', '', '', '', 0, ''],
  ['を', 'ヲ', 'o (wo)', 'Trợ từ tân ngữ', 3, '本を読む — đọc sách'],
  ['', '', '', '', 0, ''],
  ['ん', 'ン', 'n', 'Giống chữ n viết tay', 1, '新聞 (shinbun) — báo chí'],
];

export const KANA_DAKUTEN = [
  ['が', 'ガ', 'ga'], ['ぎ', 'ギ', 'gi'], ['ぐ', 'グ', 'gu'], ['げ', 'ゲ', 'ge'], ['ご', 'ゴ', 'go'],
  ['ざ', 'ザ', 'za'], ['じ', 'ジ', 'ji'], ['ず', 'ズ', 'zu'], ['ぜ', 'ゼ', 'ze'], ['ぞ', 'ゾ', 'zo'],
  ['だ', 'ダ', 'da'], ['ぢ', 'ヂ', 'ji'], ['づ', 'ヅ', 'zu'], ['で', 'デ', 'de'], ['ど', 'ド', 'do'],
  ['ば', 'バ', 'ba'], ['び', 'ビ', 'bi'], ['ぶ', 'ブ', 'bu'], ['べ', 'ベ', 'be'], ['ぼ', 'ボ', 'bo'],
  ['ぱ', 'パ', 'pa'], ['ぴ', 'ピ', 'pi'], ['ぷ', 'プ', 'pu'], ['ぺ', 'ペ', 'pe'], ['ぽ', 'ポ', 'po'],
];

export const VOCAB_LIST = [
  { id: 'v1', level: 'N5', topic: 'Đời sống', word: '電車', kana: 'でんしゃ', romaji: 'densha', meaning: 'Tàu điện', ex: '毎朝電車で会社へ行きます。', exVi: 'Mỗi sáng tôi đi công ty bằng tàu điện.' },
  { id: 'v2', level: 'N5', topic: 'Đời sống', word: '図書館', kana: 'としょかん', romaji: 'toshokan', meaning: 'Thư viện', ex: '図書館で本を借りました。', exVi: 'Tôi đã mượn sách ở thư viện.' },
  { id: 'v3', level: 'N5', topic: 'Ăn uống', word: '野菜', kana: 'やさい', romaji: 'yasai', meaning: 'Rau củ', ex: 'スーパーで安い野菜を買います。', exVi: 'Tôi mua rau rẻ ở siêu thị.' },
  { id: 'v4', level: 'N5', topic: 'Giao tiếp', word: '約束', kana: 'やくそく', romaji: 'yakusoku', meaning: 'Lời hứa / cuộc hẹn', ex: '友達と約束があります。', exVi: 'Tôi có hẹn với bạn.' },
  { id: 'v5', level: 'N4', topic: 'Công việc', word: '残業', kana: 'ざんぎょう', romaji: 'zangyō', meaning: 'Làm thêm giờ (tăng ca)', ex: '今日は二時間残業します。', exVi: 'Hôm nay tôi tăng ca 2 tiếng.' },
  { id: 'v6', level: 'N4', topic: 'Đời sống', word: '引っ越し', kana: 'ひっこし', romaji: 'hikkoshi', meaning: 'Chuyển nhà', ex: '来月大阪へ引っ越しします。', exVi: 'Tháng sau tôi chuyển nhà tới Osaka.' },
  { id: 'v7', level: 'N4', topic: 'Y tế', word: '具合', kana: 'ぐあい', romaji: 'guai', meaning: 'Tình trạng sức khỏe', ex: '具合が悪いですから、早退します。', exVi: 'Vì người không khỏe nên tôi xin về sớm.' },
  { id: 'v8', level: 'N4', topic: 'Hành chính', word: '住所', kana: 'じゅうしょ', romaji: 'jūsho', meaning: 'Địa chỉ', ex: 'ここに住所を書いてください。', exVi: 'Vui lòng ghi địa chỉ vào đây.' },
  { id: 'v9', level: 'N3', topic: 'Hành chính', word: '手続き', kana: 'てつづき', romaji: 'tetsuzuki', meaning: 'Thủ tục', ex: 'ビザの更新手続きが終わりました。', exVi: 'Tôi đã hoàn tất thủ tục gia hạn visa.' },
  { id: 'v10', level: 'N3', topic: 'Công việc', word: '確認', kana: 'かくにん', romaji: 'kakunin', meaning: 'Xác nhận, kiểm tra', ex: 'メールの内容を確認してください。', exVi: 'Vui lòng xác nhận nội dung email.' },
  { id: 'v11', level: 'N3', topic: 'Đời sống', word: '分別', kana: 'ぶんべつ', romaji: 'bunbetsu', meaning: 'Phân loại (rác)', ex: 'ゴミの分別ルールを守りましょう。', exVi: 'Hãy tuân thủ quy tắc phân loại rác.' },
  { id: 'v12', level: 'N2', topic: 'Kinh tế', word: '為替', kana: 'かわせ', romaji: 'kawase', meaning: 'Tỷ giá hối đoái', ex: '最近、為替の変動が大きいです。', exVi: 'Gần đây biến động tỷ giá khá lớn.' },
  { id: 'v13', level: 'N2', topic: 'Công việc', word: '効率', kana: 'こうりつ', romaji: 'kōritsu', meaning: 'Hiệu suất, hiệu quả', ex: '作業の効率を上げたいです。', exVi: 'Tôi muốn nâng cao hiệu suất công việc.' },
  { id: 'v14', level: 'N2', topic: 'Xã hội', word: '環境', kana: 'かんきょう', romaji: 'kankyō', meaning: 'Môi trường', ex: '働きやすい環境を整えています。', exVi: 'Công ty đang xây dựng môi trường dễ làm việc.' },
  { id: 'v15', level: 'N1', topic: 'Trang trọng', word: '迅速', kana: 'じんそく', romaji: 'jinsoku', meaning: 'Nhanh chóng, khẩn trương', ex: '迅速なご対応に感謝いたします。', exVi: 'Chân thành cảm ơn sự xử lý nhanh chóng của quý vị.' },
  { id: 'v16', level: 'N1', topic: 'Kinh doanh', word: '把握', kana: 'はあく', romaji: 'haaku', meaning: 'Nắm bắt rõ tình hình', ex: '現場の課題を正確に把握する。', exVi: 'Nắm bắt chính xác vấn đề tại hiện trường.' },
];

export const GRAMMAR_LIST = [
  {
    id: 'g1', level: 'N5', pattern: '〜てもいいですか', meaning: 'Có thể ~ được không? (Xin phép)',
    structure: 'Vて + もいいですか',
    ex: 'ここに座ってもいいですか。', exVi: 'Tôi ngồi ở đây được không?',
    note: 'Dùng hỏi ý kiến lịch sự. Trả lời từ chối nhẹ: すみません、ちょっと…',
    quizQ: 'Chọn dạng đúng: 写真を ( ) もいいですか。', options: ['撮る', '撮って', '撮った', '撮り'], ans: 1,
  },
  {
    id: 'g2', level: 'N5', pattern: '〜たいです', meaning: 'Muốn làm gì đó',
    structure: 'Vます (bỏ ます) + たいです',
    ex: '北海道で雪を見たいです。', exVi: 'Tôi muốn ngắm tuyết ở Hokkaido.',
    note: 'Chỉ dùng cho mong muốn của chính bản thân (ngôi 1) hoặc câu hỏi trực tiếp.',
    quizQ: '「Tôi muốn uống trà」 tiếng Nhật là:', options: ['お茶を飲みます', 'お茶を飲みたいです', 'お茶を飲んでください', 'お茶を飲まません'], ans: 1,
  },
  {
    id: 'g3', level: 'N4', pattern: '〜ようにします', meaning: 'Cố gắng duy trì thói quen ~',
    structure: 'Vる / Vない + ようにします',
    ex: '毎日30分日本語を勉強するようにしています。', exVi: 'Tôi cố gắng học tiếng Nhật 30 phút mỗi ngày.',
    note: 'Dùng 〜ようにしています để diễn tả thói quen đang tiếp diễn.',
    quizQ: '夜遅く食べ ( ) ようにしています。', options: ['る', 'ない', 'て', 'た'], ans: 1,
  },
  {
    id: 'g4', level: 'N4', pattern: '〜ておきます', meaning: 'Làm sẵn ~ để chuẩn bị',
    structure: 'Vて + おきます',
    ex: '会議の前に資料をコピーしておきます。', exVi: 'Tôi sẽ photo sẵn tài liệu trước cuộc họp.',
    note: 'Trong giao tiếp thân mật rút gọn thành 〜とく.',
    quizQ: 'Khách sắp đến, tôi dọn sẵn phòng:', options: ['掃除しておきます', '掃除してみます', '掃除してあります', '掃除してしまいます'], ans: 0,
  },
  {
    id: 'g5', level: 'N3', pattern: '〜おかげで / 〜せいで', meaning: 'Nhờ vào ~ / Tại vì ~',
    structure: 'Nの / V・A (thể thường) + おかげで・せいで',
    ex: '先生のおかげでN3に合格しました。', exVi: 'Nhờ thầy cô mà tôi đã đỗ N3.',
    note: 'おかげで dùng cho kết quả tốt; せいで dùng cho kết quả xấu hoặc đổ lỗi.',
    quizQ: '電車の事故の ( )、遅刻しました。', options: ['おかげで', 'せいで', 'ために', 'ように'], ans: 1,
  },
  {
    id: 'g6', level: 'N3', pattern: '〜ことにする', meaning: 'Quyết định (chủ quan)',
    structure: 'Vる / Vない + ことにする',
    ex: '健康のために、タバコをやめることにしました。', exVi: 'Vì sức khỏe, tôi quyết định bỏ thuốc lá.',
    note: 'Phân biệt với 〜ことになる (quyết định từ bên ngoài / hoàn cảnh).',
    quizQ: 'Tôi đã quyết định năm nay thi N2:', options: ['受けることにしました', '受けることになりました', '受けるようにしました', '受けるはずです'], ans: 0,
  },
  {
    id: 'g7', level: 'N2', pattern: '〜にもかかわらず', meaning: 'Mặc dù, bất chấp ~',
    structure: 'N / Na (bỏ な) / V・A (thể thường) + にもかかわらず',
    ex: '大雪にもかかわらず、電車は定刻通りに運行している。', exVi: 'Mặc dù tuyết rơi dày, tàu vẫn chạy đúng giờ.',
    note: 'Sắc thái trang trọng hơn 〜のに và hay xuất hiện trong bản tin, bài đọc N2.',
    quizQ: 'Từ đồng nghĩa trang trọng nhất với 〜のに:', options: ['〜ため', '〜にもかかわらず', '〜につれて', '〜うえで'], ans: 1,
  },
  {
    id: 'g8', level: 'N1', pattern: '〜を余儀なくされる', meaning: 'Bị buộc phải ~ (không còn lựa chọn)',
    structure: 'N + を余儀なくされる',
    ex: '台風の影響で、イベントの中止を余儀なくされた。', exVi: 'Do ảnh hưởng của bão, sự kiện buộc phải hủy bỏ.',
    note: 'Văn phong báo chí, kinh doanh cấp cao.',
    quizQ: 'Sau danh từ, mẫu câu diễn tả "bắt buộc phải":', options: ['〜を余儀なくされる', '〜にかかわらず', '〜にすぎない', '〜とは限らない'], ans: 0,
  },
];

export const KANJI_LIST = [
  { char: '日', level: 'N5', hanviet: 'NHẬT', meaning: 'Mặt trời, ngày', on: 'ニチ・ジツ', kun: 'ひ・か', strokes: 4, words: ['日本 (にほん) — Nhật Bản', '毎日 (まいにち) — mỗi ngày', '休日 (きゅうじつ) — ngày nghỉ'] },
  { char: '駅', level: 'N5', hanviet: 'DỊCH', meaning: 'Nhà ga', on: 'エキ', kun: '—', strokes: 14, words: ['駅前 (えきまえ) — trước ga', '東京駅 — ga Tokyo', '駅員 (えきいん) — nhân viên nhà ga'] },
  { char: '学', level: 'N5', hanviet: 'HỌC', meaning: 'Học tập', on: 'ガク', kun: 'まな.ぶ', strokes: 8, words: ['学生 (がくせい) — học sinh', '大学 (だいがく) — đại học', '留学 (りゅうがく) — du học'] },
  { char: '病', level: 'N4', hanviet: 'BỆNH', meaning: 'Ốm đau, bệnh tật', on: 'ビョウ', kun: 'や.む', strokes: 10, words: ['病院 (びょういん) — bệnh viện', '病気 (びょうき) — ốm bệnh', '急病 — bệnh đột xuất'] },
  { char: '仕', level: 'N4', hanviet: 'SĨ', meaning: 'Phục vụ, làm việc', on: 'シ', kun: 'つか.える', strokes: 5, words: ['仕事 (しごと) — công việc', '仕方 (しかた) — cách làm', '奉仕 (ほうし) — phụng sự'] },
  { char: '住', level: 'N4', hanviet: 'TRÚ', meaning: 'Cư trú, sinh sống', on: 'ジュウ', kun: 'す.む', strokes: 7, words: ['住所 (じゅうしょ) — địa chỉ', '住民票 — giấy cư trú', '住宅 (じゅうたく) — nhà ở'] },
  { char: '払', level: 'N3', hanviet: 'PHẤT', meaning: 'Chi trả, thanh toán', on: 'フツ', kun: 'はら.う', strokes: 5, words: ['支払う (しはらう) — thanh toán', '払い戻し — hoàn tiền', '前払い — trả trước'] },
  { char: '届', level: 'N3', hanviet: 'GIỚI', meaning: 'Gửi tới, khai báo', on: '—', kun: 'とど.く / とど.ける', strokes: 8, words: ['届出 (とどけで) — khai báo', '届く (とどく) — tới nơi', '届け先 — địa chỉ nhận'] },
  { char: '給', level: 'N3', hanviet: 'CẤP', meaning: 'Cung cấp, lương', on: 'キュウ', kun: '—', strokes: 12, words: ['給料 (きゅうりょう) — tiền lương', '時給 (じきゅう) — lương theo giờ', '有給休暇 — nghỉ phép có lương'] },
  { char: '証', level: 'N2', hanviet: 'CHỨNG', meaning: 'Chứng minh, bằng chứng', on: 'ショウ', kun: 'あかし', strokes: 12, words: ['証明書 (しょうめいしょ) — giấy chứng nhận', '保険証 — thẻ bảo hiểm', '運転免許証 — bằng lái xe'] },
  { char: '募', level: 'N2', hanviet: 'MỘ', meaning: 'Tuyển dụng, kêu gọi', on: 'ボ', kun: 'つの.る', strokes: 12, words: ['募集 (ぼしゅう) — tuyển dụng', '応募 (おうぼ) — ứng tuyển', '募金 (ぼきん) — quyên góp'] },
  { char: '契', level: 'N1', hanviet: 'KHẾ', meaning: 'Hợp đồng, giao ước', on: 'ケイ', kun: 'ちぎ.る', strokes: 9, words: ['契約書 (けいやくしょ) — hợp đồng', '更新契約 — gia hạn hợp đồng', '契約社員 — nhân viên hợp đồng'] },
];

export const LISTENING_EXERCISES = [
  {
    id: 'l1', level: 'N5', title: 'Hỏi giờ tàu chạy tại nhà ga', duration: '0:28',
    script: 'すみません、新宿行きの電車は何時ですか。次の電車は10時15分、2番線から出ます。ありがとうございます。',
    vi: 'Xin lỗi, tàu đi Shinjuku mấy giờ chạy ạ? Chuyến tiếp theo lúc 10:15, xuất phát từ đường ray số 2. Cảm ơn anh.',
    question: 'Tàu đi Shinjuku xuất phát lúc mấy giờ và ở đường ray nào?',
    options: ['10:15 – đường ray số 2', '10:50 – đường ray số 2', '10:15 – đường ray số 1', '11:15 – đường ray số 3'],
    ans: 0,
  },
  {
    id: 'l2', level: 'N4', title: 'Gọi điện đặt lịch khám bệnh', duration: '0:36',
    script: 'もしもし、さくらクリニックです。今日の午後、予約したいのですが。今日は3時からと4時半から空いています。では3時にお願いします。お名前をどうぞ。',
    vi: 'Alo, phòng khám Sakura nghe ạ. Chiều nay tôi muốn đặt lịch khám. Hôm nay còn trống lúc 3 giờ và 4 giờ rưỡi ạ. Vậy cho tôi đặt 3 giờ nhé. Xin hỏi tên của bạn ạ.',
    question: 'Người gọi điện đã chọn khung giờ khám nào?',
    options: ['14:00', '15:00', '16:30', 'Ngày mai 10:00'],
    ans: 1,
  },
  {
    id: 'l3', level: 'N3', title: 'Thông báo đổi ngày nộp báo cáo', duration: '0:42',
    script: '皆さんに連絡します。来週の会議で使う月次レポートですが、提出期限を金曜日から水曜日の夕方5時に変更します。間に合わない場合は早めに相談してください。',
    vi: 'Thông báo với mọi người. Báo cáo tháng dùng trong cuộc họp tuần sau sẽ đổi hạn nộp từ thứ Sáu sang 5 giờ chiều thứ Tư. Nếu không kịp hãy trao đổi sớm.',
    question: 'Hạn nộp báo cáo mới là khi nào?',
    options: ['Thứ Sáu 17:00', 'Thứ Tư 17:00', 'Thứ Hai 09:00', 'Thứ Năm 15:00'],
    ans: 1,
  },
];

export const READING_PASSAGES = [
  {
    id: 'r1', level: 'N5', title: 'Một ngày chủ nhật tại công viên Yoyogi',
    jp: '日曜日に、友達と代々木公園へ行きました。天気がとてもよかったです。公園でサンドイッチを食べたり、写真を撮ったりしました。午後から少し寒くなったので、駅前の喫茶店で温かいお茶を飲みました。',
    furigana: 'にちようびに、ともだちと よよぎこうえんへ いきました。てんきが とても よかったです。こうえんで サンドイッチを たべたり、しゃしんを とったり しました。ごごから すこし さむく なったので、えきまえの きっさてんで あたたかい おちゃを のみました。',
    vi: 'Vào chủ nhật, tôi đi công viên Yoyogi cùng bạn. Thời tiết rất đẹp. Ở công viên chúng tôi ăn sandwich và chụp ảnh. Từ chiều trời hơi lạnh nên chúng tôi vào quán trà trước ga uống trà nóng.',
    glossary: [['代々木公園', 'Công viên Yoyogi'], ['喫茶店', 'Quán cà phê / quán trà'], ['温かい', 'Ấm áp']],
    question: 'Vì sao hai người vào quán trà trước ga?',
    options: ['Vì trời mưa to', 'Vì từ chiều trời hơi lạnh', 'Vì hết sandwich', 'Vì tàu điện bị chậm'],
    ans: 1,
  },
  {
    id: 'r2', level: 'N3', title: 'Quy tắc phân loại rác và tái chế ở Nhật Bản',
    jp: '日本では、自治体によってゴミの分別ルールが異なります。多くの地域では、燃えるゴミ、燃えないゴミ、資源ゴミに分けられます。特にペットボトルはキャップとラベルを外し、中を軽く洗ってから出す必要があります。正しく分別することで、リサイクル率の向上と環境保護につながります。',
    furigana: 'にほんでは、じちたいによって ゴミの ぶんべつルールが ことなります。おおくの ちいきでは、もえるゴミ、もえないゴミ、しげんゴミに わけられます。とくに ペットボトルは キャップと ラベルを はずし、なかを かるく あらってから だす ひつようが あります。',
    vi: 'Ở Nhật, quy tắc phân loại rác khác nhau tùy từng địa phương. Tại đa số khu vực, rác được chia thành rác cháy được, không cháy và tài chế. Đặc biệt chai PET cần tháo nắp, bóc nhãn và tráng nhẹ bên trong trước khi vứt. Phân loại đúng giúp tăng tỷ lệ tái chế và bảo vệ môi trường.',
    glossary: [['自治体', 'Chính quyền địa phương'], ['異なる', 'Khác nhau'], ['リサイクル率', 'Tỷ lệ tái chế']],
    question: 'Trước khi vứt chai PET, người dân cần làm gì?',
    options: ['Gói kín vào giấy báo', 'Tháo nắp, bóc nhãn và tráng nhẹ', 'Đốt bỏ nhãn bên ngoài', 'Bỏ chung với rác không cháy'],
    ans: 1,
  },
];

export const SPEAKING_SCENARIOS = [
  {
    id: 'sp1', title: 'Thanh toán tại Konbini', level: 'N5',
    lines: [
      { role: 'Nhân viên', jp: 'いらっしゃいませ。お弁当は温めますか。', vi: 'Xin chào. Bạn có muốn hâm nóng cơm hộp không?' },
      { role: 'Bạn', jp: 'はい、お願いします。', vi: 'Có, nhờ anh/chị ạ.' },
      { role: 'Nhân viên', jp: 'レジ袋はご利用ですか。', vi: 'Bạn có cần túi nilon không?' },
      { role: 'Bạn', jp: 'いいえ、大丈夫です。PayPayで払います。', vi: 'Không cần đâu ạ. Tôi thanh toán bằng PayPay.' },
    ],
  },
  {
    id: 'sp2', title: 'Xin nghỉ phép vì ốm qua điện thoại', level: 'N4',
    lines: [
      { role: 'Bạn', jp: 'お疲れ様です。ミントゥアンと申します。', vi: 'Chào anh/chị. Tôi là Minh Tuấn ạ.' },
      { role: 'Bạn', jp: '申し訳ありませんが、今朝から熱があるため、本日はお休みさせていただけますか。', vi: 'Rất xin lỗi nhưng sáng nay tôi bị sốt nên hôm nay cho tôi xin phép nghỉ được không ạ?' },
      { role: 'Quản lý', jp: '分かりました。お大事にしてください。病院に行ったらまた連絡してください。', vi: 'Tôi hiểu rồi. Giữ gìn sức khỏe nhé. Khám xong báo lại tôi.' },
      { role: 'Bạn', jp: 'ありがとうございます。失礼いたします。', vi: 'Cảm ơn anh/chị. Tôi xin phép cúp máy.' },
    ],
  },
  {
    id: 'sp3', title: 'Phỏng vấn Tokutei Ginou / Part-time', level: 'N3',
    lines: [
      { role: 'Người phỏng vấn', jp: '自己紹介をお願いします。', vi: 'Xin mời bạn tự giới thiệu bản thân.' },
      { role: 'Bạn', jp: 'はじめまして。ベトナムから来ましたグエン・ミントゥアンです。明るく責任感がある性格です。', vi: 'Rất vui được gặp anh/chị. Tôi là Nguyễn Minh Tuấn đến từ Việt Nam. Tính cách tôi vui vẻ và có tinh thần trách nhiệm.' },
      { role: 'Người phỏng vấn', jp: '日本で働く理由は何ですか。', vi: 'Lý do bạn muốn làm việc tại Nhật là gì?' },
      { role: 'Bạn', jp: '日本の丁寧な接客と衛生管理を学び、将来に活かしたいからです。', vi: 'Vì tôi muốn học hỏi phong cách phục vụ tận tâm và quản lý vệ sinh của Nhật để áp dụng cho tương lai.' },
    ],
  },
];

export const INITIAL_FLASHCARD_DECKS = [
  { id: 'deck-n5', name: 'Từ vựng N5 thiết yếu', desc: 'Những từ hay dùng nhất trong đời sống' },
  { id: 'deck-work', name: 'Giao tiếp công sở & Baito', desc: 'Tăng ca, xác nhận, báo cáo, xin nghỉ' },
  { id: 'deck-custom', name: 'Thẻ tự tạo của tôi', desc: 'Từ vựng bạn tự thêm hoặc lưu từ bài học' },
];

export const INITIAL_FLASHCARDS = [
  { id: 'fc-1', deckId: 'deck-n5', front: '電車', reading: 'でんしゃ (densha)', meaning: 'Tàu điện', example: '毎日電車で通勤します。', box: 1, nextReview: '2026-12-22' },
  { id: 'fc-2', deckId: 'deck-n5', front: '野菜', reading: 'やさい (yasai)', meaning: 'Rau củ', example: '新鮮な野菜を買う。', box: 2, nextReview: '2026-12-22' },
  { id: 'fc-3', deckId: 'deck-n5', front: '薬局', reading: 'やっきょく (yakkyoku)', meaning: 'Nhà thuốc', example: '薬局で風邪薬を買う。', box: 1, nextReview: '2026-12-22' },
  { id: 'fc-4', deckId: 'deck-work', front: 'お疲れ様です', reading: 'おつかれさまです', meaning: 'Cảm ơn bạn đã vất vả', example: '今日も一日お疲れ様でした！', box: 3, nextReview: '2026-12-22' },
  { id: 'fc-5', deckId: 'deck-work', front: '確認', reading: 'かくにん (kakunin)', meaning: 'Xác nhận, kiểm tra', example: 'シフト表を確認しました。', box: 1, nextReview: '2026-12-22' },
  { id: 'fc-6', deckId: 'deck-work', front: '残業', reading: 'ざんぎょう (zangyō)', meaning: 'Làm thêm giờ', example: '来週は少し残業が多いです。', box: 1, nextReview: '2026-12-22' },
  { id: 'fc-7', deckId: 'deck-custom', front: '在留カード', reading: 'ざいりゅうカード', meaning: 'Thẻ cư trú ngoại kiều', example: 'いつも携帯する必要があります。', box: 2, nextReview: '2026-12-22' },
];
