// Data module: CUỘC SỐNG NHẬT BẢN (9 sub-modules)

export const PLACES = [
  { id: 'pl-1', name: 'Siêu thị Việt Nam Tân Phát Shin-Okubo', category: 'Siêu thị Á/Việt', district: 'Shinjuku', address: '東京都新宿区百人町2-10-8', hours: '09:30 – 21:30', distance: 0.4, rating: 4.7, note: 'Đủ gia vị Việt, phở, nước mắm, rau tươi mỗi thứ 4 & thứ 7.', mapX: 295, mapY: 210 },
  { id: 'pl-2', name: '7-Eleven Shinjuku West Exit', category: 'Konbini', district: 'Shinjuku', address: '東京都新宿区西新宿1-14', hours: '24/7', distance: 0.2, rating: 4.4, note: 'Có máy in tài liệu, ATM Seven Bank hỗ trợ thẻ Việt/JP, đóng hóa đơn.', mapX: 270, mapY: 245 },
  { id: 'pl-3', name: 'Bệnh viện Đa khoa Quốc tế Tokyo (NCGM)', category: 'Bệnh viện', district: 'Shinjuku', address: '東京都新宿区戸山1-21-1', hours: '08:30 – 17:00 (Cấp cứu 24/7)', distance: 1.3, rating: 4.5, note: 'Có bộ phận phiên dịch tiếng Việt/Anh theo lịch hẹn.', mapX: 350, mapY: 185 },
  { id: 'pl-4', name: 'Tòa thị chính Shinjuku (Shiyakusho)', category: 'Hành chính', district: 'Shinjuku', address: '東京都新宿区歌舞伎町1-4-1', hours: '08:30 – 17:00 (Thứ 3 mở đến 19:00)', distance: 0.8, rating: 4.1, note: 'Đăng ký 住民票, My Number, Bảo hiểm y tế quốc dân.', mapX: 330, mapY: 240 },
  { id: 'pl-5', name: 'Bưu điện Shinjuku Yubin-kyoku', category: 'Ngân hàng / Bưu điện', district: 'Shinjuku', address: '東京都新宿区西新宿1-8-8', hours: '09:00 – 19:00 (ATM 24h)', distance: 0.5, rating: 4.2, note: 'Gửi hàng JP Post, mở tài khoản Yucho Bank.', mapX: 260, mapY: 270 },
  { id: 'pl-6', name: 'Matsumoto Kiyoshi Shibuya', category: 'Nhà thuốc', district: 'Shibuya', address: '東京都渋谷区宇田川町22-3', hours: '10:00 – 22:30', distance: 0.3, rating: 4.6, note: 'Thuốc cảm, mỹ phẩm, có miễn thuế cho khách du lịch.', mapX: 280, mapY: 365 },
  { id: 'pl-7', name: 'Gyomu Super Ikebukuro', category: 'Siêu thị Á/Việt', district: 'Ikebukuro', address: '東京都豊島区東池袋1-25', hours: '09:00 – 21:00', distance: 0.6, rating: 4.8, note: 'Rẻ nhất khu vực cho đồ đông lạnh, gạo, nước tương.', mapX: 375, mapY: 115 },
  { id: 'pl-8', name: 'Ga Tokyo (JR Central Hub)', category: 'Ga tàu', district: 'Chiyoda', address: '東京都千代田区丸の内1-9-1', hours: '04:30 – 00:45', distance: 3.1, rating: 4.7, note: 'Tuyến Shinkansen, Yamanote, Narita Express.', mapX: 605, mapY: 265 },
  { id: 'pl-9', name: 'Phòng khám Việt-Nhật Sakura Ikebukuro', category: 'Bệnh viện', district: 'Ikebukuro', address: '東京都豊島区西池袋1-18-2', hours: '09:30 – 18:30 (T2–T7)', distance: 0.9, rating: 4.9, note: 'Bác sĩ tư vấn tiếng Việt, nhận bảo hiểm Hoken.', mapX: 335, mapY: 135 },
  { id: 'pl-10', name: 'Quán Phở Hà Nội Namba', category: 'Quán Việt', district: 'Osaka', address: '大阪市中央区難波2-3-11', hours: '11:00 – 22:00', distance: 0.5, rating: 4.8, note: 'Phở bò, bún chả, bánh mì giòn đúng vị miền Bắc.', mapX: 500, mapY: 335 },
  { id: 'pl-11', name: 'Tòa thị chính Shibuya', category: 'Hành chính', district: 'Shibuya', address: '東京都渋谷区宇田川町1-1', hours: '08:30 – 17:00', distance: 0.7, rating: 4.3, note: 'Có hướng dẫn đa ngôn ngữ ở quầy tầng 1.', mapX: 255, mapY: 340 },
  { id: 'pl-12', name: 'FamilyMart Ueno Ekimae', category: 'Konbini', district: 'Ueno', address: '東京都台東区上野7-2-4', hours: '24/7', distance: 0.2, rating: 4.3, note: 'Gần cửa JR Ueno, rút tiền thẻ quốc tế nhanh.', mapX: 635, mapY: 145 },
];

export const MAP_STATIONS = [
  { id: 'st-ike', name: 'Ikebukuro', jp: '池袋', x: 350, y: 110, line: 'Yamanote' },
  { id: 'st-ueno', name: 'Ueno', jp: '上野', x: 620, y: 130, line: 'Yamanote' },
  { id: 'st-akiba', name: 'Akihabara', jp: '秋葉原', x: 615, y: 205, line: 'Yamanote' },
  { id: 'st-shinjuku', name: 'Shinjuku', jp: '新宿', x: 290, y: 235, line: 'Yamanote' },
  { id: 'st-tokyo', name: 'Tokyo', jp: '東京', x: 605, y: 268, line: 'Yamanote' },
  { id: 'st-shibuya', name: 'Shibuya', jp: '渋谷', x: 280, y: 360, line: 'Yamanote' },
  { id: 'st-shinagawa', name: 'Shinagawa', jp: '品川', x: 495, y: 400, line: 'Yamanote' },
];

export const WEATHER_CITIES = [
  {
    id: 'tokyo', name: 'Tokyo', jp: '東京', temp: 10, feels: 8, cond: 'Nắng nhẹ, trời lạnh', icon: '🌤️',
    humidity: 42, wind: '12 km/h', uv: 'Thấp (2)', pollen: 'Thấp', laundry: 'Phơi tốt (10–15h)', umbrella: 'Không cần mang ô',
    hourly: [7, 8, 10, 12, 13, 12, 10, 8], hours: ['07h', '09h', '11h', '13h', '15h', '17h', '19h', '21h'],
    daily: [
      { d: 'Hôm nay', hi: 13, lo: 5, c: 'Nắng nhẹ', ic: '🌤️', r: 10 },
      { d: 'Thứ 4', hi: 12, lo: 4, c: 'Nắng ráo', ic: '☀️', r: 5 },
      { d: 'Thứ 5', hi: 10, lo: 3, c: 'Nhiều mây', ic: '☁️', r: 30 },
      { d: 'Thứ 6', hi: 9, lo: 4, c: 'Mưa phùn', ic: '🌧️', r: 75 },
      { d: 'Thứ 7', hi: 11, lo: 3, c: 'Nắng lạnh', ic: '🌤️', r: 15 },
      { d: 'CN', hi: 13, lo: 5, c: 'Trời quang', ic: '☀️', r: 5 },
      { d: 'Thứ 2', hi: 12, lo: 6, c: 'Ít mây', ic: '⛅', r: 20 },
    ],
  },
  {
    id: 'osaka', name: 'Osaka', jp: '大阪', temp: 11, feels: 9, cond: 'Nhiều mây', icon: '⛅',
    humidity: 54, wind: '14 km/h', uv: 'Thấp (2)', pollen: 'Thấp', laundry: 'Phơi trong nhà', umbrella: 'Khả năng mưa nhẹ chiều',
    hourly: [8, 9, 11, 12, 13, 11, 10, 9], hours: ['07h', '09h', '11h', '13h', '15h', '17h', '19h', '21h'],
    daily: [
      { d: 'Hôm nay', hi: 13, lo: 6, c: 'Nhiều mây', ic: '⛅', r: 25 },
      { d: 'Thứ 4', hi: 14, lo: 6, c: 'Nắng nhẹ', ic: '🌤️', r: 10 },
      { d: 'Thứ 5', hi: 11, lo: 5, c: 'Mưa rào', ic: '🌧️', r: 80 },
      { d: 'Thứ 6', hi: 10, lo: 4, c: 'Nắng ráo', ic: '☀️', r: 10 },
      { d: 'Thứ 7', hi: 12, lo: 5, c: 'Ít mây', ic: '🌤️', r: 15 },
      { d: 'CN', hi: 13, lo: 6, c: 'Nắng đẹp', ic: '☀️', r: 0 },
      { d: 'Thứ 2', hi: 14, lo: 7, c: 'Nhiều mây', ic: '☁️', r: 30 },
    ],
  },
  {
    id: 'kyoto', name: 'Kyoto', jp: '京都', temp: 8, feels: 6, cond: 'Lạnh, sương sớm', icon: '🌫️',
    humidity: 60, wind: '8 km/h', uv: 'Thấp (1)', pollen: 'Rất thấp', laundry: 'Nên sấy hoặc phơi trưa', umbrella: 'Không cần ô',
    hourly: [4, 6, 8, 10, 11, 9, 7, 5], hours: ['07h', '09h', '11h', '13h', '15h', '17h', '19h', '21h'],
    daily: [
      { d: 'Hôm nay', hi: 11, lo: 2, c: 'Sương sớm', ic: '🌫️', r: 15 },
      { d: 'Thứ 4', hi: 11, lo: 3, c: 'Nắng nhẹ', ic: '🌤️', r: 10 },
      { d: 'Thứ 5', hi: 9, lo: 2, c: 'Mưa lạnh', ic: '🌧️', r: 70 },
      { d: 'Thứ 6', hi: 8, lo: 1, c: 'Rất lạnh', ic: '☁️', r: 25 },
      { d: 'Thứ 7', hi: 10, lo: 2, c: 'Nắng hanh', ic: '☀️', r: 5 },
      { d: 'CN', hi: 12, lo: 3, c: 'Trời quang', ic: '☀️', r: 5 },
      { d: 'Thứ 2', hi: 11, lo: 4, c: 'Nhiều mây', ic: '⛅', r: 20 },
    ],
  },
  {
    id: 'nagoya', name: 'Nagoya', jp: '名古屋', temp: 10, feels: 8, cond: 'Nắng ráo', icon: '☀️',
    humidity: 46, wind: '10 km/h', uv: 'Trung bình (3)', pollen: 'Thấp', laundry: 'Rất tốt', umbrella: 'Không cần ô',
    hourly: [6, 8, 10, 12, 13, 11, 9, 7], hours: ['07h', '09h', '11h', '13h', '15h', '17h', '19h', '21h'],
    daily: [
      { d: 'Hôm nay', hi: 13, lo: 4, c: 'Nắng ráo', ic: '☀️', r: 5 },
      { d: 'Thứ 4', hi: 13, lo: 4, c: 'Nắng nhẹ', ic: '🌤️', r: 10 },
      { d: 'Thứ 5', hi: 11, lo: 5, c: 'Mưa nhẹ', ic: '🌧️', r: 60 },
      { d: 'Thứ 6', hi: 10, lo: 3, c: 'Nắng lạnh', ic: '🌤️', r: 15 },
      { d: 'Thứ 7', hi: 12, lo: 4, c: 'Nắng đẹp', ic: '☀️', r: 5 },
      { d: 'CN', hi: 13, lo: 5, c: 'Ít mây', ic: '⛅', r: 15 },
      { d: 'Thứ 2', hi: 12, lo: 5, c: 'Nhiều mây', ic: '☁️', r: 25 },
    ],
  },
  {
    id: 'fukuoka', name: 'Fukuoka', jp: '福岡', temp: 12, feels: 10, cond: 'Gió biển nhẹ', icon: '🌤️',
    humidity: 58, wind: '18 km/h', uv: 'Thấp (2)', pollen: 'Thấp', laundry: 'Khá tốt (buộc chắc)', umbrella: 'Gió mạnh gần biển',
    hourly: [9, 10, 12, 13, 14, 13, 11, 10], hours: ['07h', '09h', '11h', '13h', '15h', '17h', '19h', '21h'],
    daily: [
      { d: 'Hôm nay', hi: 14, lo: 7, c: 'Nắng gió', ic: '🌤️', r: 20 },
      { d: 'Thứ 4', hi: 13, lo: 8, c: 'Mưa rải rác', ic: '🌧️', r: 65 },
      { d: 'Thứ 5', hi: 12, lo: 6, c: 'Nhiều mây', ic: '☁️', r: 30 },
      { d: 'Thứ 6', hi: 13, lo: 5, c: 'Nắng đẹp', ic: '☀️', r: 5 },
      { d: 'Thứ 7', hi: 15, lo: 7, c: 'Trời quang', ic: '☀️', r: 0 },
      { d: 'CN', hi: 14, lo: 8, c: 'Ít mây', ic: '⛅', r: 20 },
      { d: 'Thứ 2', hi: 12, lo: 6, c: 'Mưa nhẹ', ic: '🌧️', r: 55 },
    ],
  },
  {
    id: 'sapporo', name: 'Sapporo', jp: '札幌', temp: -2, feels: -6, cond: 'Tuyết rơi nhẹ', icon: '❄️',
    humidity: 76, wind: '15 km/h', uv: 'Rất thấp (1)', pollen: 'Không có', laundry: 'Phơi trong nhà', umbrella: 'Đường trơn, đi giày chống trượt',
    hourly: [-4, -3, -2, -1, -1, -2, -3, -4], hours: ['07h', '09h', '11h', '13h', '15h', '17h', '19h', '21h'],
    daily: [
      { d: 'Hôm nay', hi: 0, lo: -6, c: 'Tuyết nhẹ', ic: '❄️', r: 80 },
      { d: 'Thứ 4', hi: -1, lo: -7, c: 'Tuyết rơi', ic: '🌨️', r: 90 },
      { d: 'Thứ 5', hi: 1, lo: -5, c: 'Nhiều mây', ic: '☁️', r: 35 },
      { d: 'Thứ 6', hi: 0, lo: -6, c: 'Tuyết nhẹ', ic: '❄️', r: 70 },
      { d: 'Thứ 7', hi: 2, lo: -4, c: 'Nắng tuyết', ic: '🌤️', r: 20 },
      { d: 'CN', hi: 1, lo: -5, c: 'Ít mây', ic: '⛅', r: 25 },
      { d: 'Thứ 2', hi: -1, lo: -7, c: 'Tuyết dày', ic: '🌨️', r: 85 },
    ],
  },
];

export const TRANSIT_STATIONS = ['Shinjuku', 'Shibuya', 'Tokyo', 'Akihabara', 'Ueno', 'Ikebukuro', 'Shinagawa', 'Narita Airport', 'Haneda Airport', 'Osaka', 'Kyoto'];

export const TRANSIT_LINES = [
  { name: 'JR Yamanote Line', jp: '山手線', color: '#80C241', status: 'Bình thường', note: 'Tần suất 3–5 phút/chuyến' },
  { name: 'JR Chuo Rapid Line', jp: '中央線快速', color: '#F15A22', status: 'Chậm nhẹ 4 phút', note: 'Kiểm tra an toàn cửa tàu tại Mitaka' },
  { name: 'Tokyo Metro Ginza', jp: '銀座線', color: '#FF9500', status: 'Bình thường', note: 'Kết nối Asakusa – Shibuya' },
  { name: 'Tokaido Shinkansen', jp: '東海道新幹線', color: '#005BAC', status: 'Bình thường', note: 'Nozomi hoạt động đúng giờ' },
  { name: 'Narita Express (N\'EX)', jp: '成田エクスプレス', color: '#C43A2B', status: 'Bình thường', note: 'Đặt trước ghế ngồi qua JR-EAST' },
  { name: 'Osaka Loop Line', jp: '大阪環状線', color: '#E60012', status: 'Bình thường', note: 'Đúng giờ toàn tuyến' },
];

export const FX_BASE_RATES = {
  JPY_VND: 168.5,
  JPY_USD: 0.00648,
  JPY_EUR: 0.00602,
};

export const FX_PROVIDERS = [
  { name: 'Wise Japan', feeYen: 380, rateBoost: 0.0, speed: '10 phút – 2 giờ', note: 'Tỷ giá thực giữa thị trường' },
  { name: 'Smiles Mobile Remittance', feeYen: 450, rateBoost: -0.4, speed: '15 phút', note: 'App tiếng Việt, hay có coupon' },
  { name: 'SBI Remit', feeYen: 460, rateBoost: -0.5, speed: '30 phút', note: 'Rút tiền mặt hoặc chuyển khoản VN' },
  { name: 'DCOM Money Express', feeYen: 500, rateBoost: -0.3, speed: '10–30 phút', note: 'Phổ biến cộng đồng Việt tại Nhật' },
  { name: 'Yucho / Ngân hàng truyền thống', feeYen: 2500, rateBoost: -2.2, speed: '1–3 ngày làm việc', note: 'Phí cao, thủ tục tại quầy' },
];

export const FX_HISTORY_30D = [164.2, 164.8, 165.1, 164.5, 165.7, 166.2, 165.9, 166.5, 167.0, 166.4, 167.2, 167.8, 167.5, 166.9, 167.3, 168.0, 168.4, 167.9, 168.1, 168.8, 168.3, 167.7, 168.2, 168.5];

export const HOLIDAYS_JP = [
  { date: '2026-01-01', name: 'Tết Dương lịch', jp: '元日', group: 'Năm mới', note: 'Hầu hết công ty, ngân hàng nghỉ từ 29/12–3/1' },
  { date: '2026-01-12', name: 'Ngày Lễ Thành nhân', jp: '成人の日', group: 'Thường niên', note: 'Lễ dành cho người đủ tuổi trưởng thành' },
  { date: '2026-02-11', name: 'Ngày Quốc khánh (Lập quốc)', jp: '建国記念の日', group: 'Thường niên', note: 'Cơ quan hành chính đóng cửa' },
  { date: '2026-02-23', name: 'Sinh nhật Nhật hoàng', jp: '天皇誕生日', group: 'Thường niên', note: 'Tàu đông khu vực Hoàng cung Tokyo' },
  { date: '2026-03-20', name: 'Ngày Xuân phân', jp: '春分の日', group: 'Thường niên', note: 'Dịp tảo mộ mùa xuân (Ohigan)' },
  { date: '2026-04-29', name: 'Ngày Showa', jp: '昭和の日', group: 'Golden Week', note: 'Mở đầu Tuần lễ Vàng' },
  { date: '2026-05-03', name: 'Ngày Hiến pháp', jp: '憲法記念日', group: 'Golden Week', note: 'Cao điểm du lịch nội địa' },
  { date: '2026-05-04', name: 'Ngày Xanh', jp: 'みどりの日', group: 'Golden Week', note: 'Một số công viên miễn phí vào cửa' },
  { date: '2026-05-05', name: 'Ngày Thiếu nhi', jp: 'こどもの日', group: 'Golden Week', note: 'Treo cờ cá chép Koinobori' },
  { date: '2026-05-06', name: 'Nghỉ bù', jp: '振替休日', group: 'Golden Week', note: 'Nghỉ bù cho ngày 3/5 rơi vào Chủ nhật' },
  { date: '2026-07-20', name: 'Ngày của Biển', jp: '海の日', group: 'Mùa hè', note: 'Kỳ nghỉ 3 ngày liên tiếp giữa tháng 7' },
  { date: '2026-08-11', name: 'Ngày của Núi', jp: '山の日', group: 'Obon', note: 'Sát tuần lễ Obon (13–16/8)' },
  { date: '2026-09-21', name: 'Ngày Kính lão', jp: '敬老の日', group: 'Silver Week', note: 'Nghỉ liên tiếp 5 ngày (Silver Week)' },
  { date: '2026-09-22', name: 'Ngày nghỉ công dân', jp: '国民の休日', group: 'Silver Week', note: 'Kẹp giữa Kính lão & Thu phân' },
  { date: '2026-09-23', name: 'Ngày Thu phân', jp: '秋分の日', group: 'Silver Week', note: 'Kết thúc kỳ nghỉ dài tháng 9' },
  { date: '2026-10-12', name: 'Ngày Thể thao', jp: 'スポーツの日', group: 'Mùa thu', note: 'Nhiều trường học tổ chức hội thao' },
  { date: '2026-11-03', name: 'Ngày Văn hóa', jp: '文化の日', group: 'Mùa thu', note: 'Nhiều bảo tàng mở cửa miễn phí' },
  { date: '2026-11-23', name: 'Ngày Cảm tạ Lao động', jp: '勤労感謝の日', group: 'Mùa thu', note: 'Ngân hàng & bưu điện quầy giao dịch nghỉ' },
  { date: '2027-01-01', name: 'Tết Dương lịch 2027', jp: '元日', group: 'Năm mới', note: 'Đi lễ chùa đầu năm Hatsumode' },
  { date: '2027-01-11', name: 'Ngày Lễ Thành nhân 2027', jp: '成人の日', group: 'Thường niên', note: 'Thứ 2 tuần thứ 2 tháng 1' },
];

export const TRASH_WARDS = [
  {
    ward: 'Shinjuku-ku (新宿区)',
    schedule: {
      'Thứ 2': ['Rác cháy được (燃やすごみ)'],
      'Thứ 3': ['Tái chế (資源: giấy, chai thủy tinh, lon)'],
      'Thứ 4': ['Nhựa / Bao bì (プラスチック)'],
      'Thứ 5': ['Rác cháy được (燃やすごみ)'],
      'Thứ 6': ['Kim loại / Gốm sứ (tuần 1 & 3)'],
      'Thứ 7': ['Nghỉ thu gom'],
      'CN': ['Nghỉ thu gom'],
    },
    time: 'Trước 08:00 sáng cùng ngày',
    bagRule: 'Dùng túi trong suốt hoặc bán trong suốt nhìn thấy bên trong.',
  },
  {
    ward: 'Shibuya-ku (渋谷区)',
    schedule: {
      'Thứ 2': ['Rác cháy được (可燃)'],
      'Thứ 3': ['Rác không cháy (tuần 2 & 4)'],
      'Thứ 4': ['Tái chế: chai PET, lon, giấy báo'],
      'Thứ 5': ['Rác cháy được (可燃)'],
      'Thứ 6': ['Không có / Tái chế tùy khu'],
      'Thứ 7': ['Nghỉ thu gom'],
      'CN': ['Nghỉ thu gom'],
    },
    time: 'Trước 08:00 sáng (không để qua đêm)',
    bagRule: 'Túi có dán nhãn chữ rõ ràng hoặc túi có tay cầm trong suốt.',
  },
  {
    ward: 'Adachi-ku (足立区)',
    schedule: {
      'Thứ 2': ['Rác cháy được'],
      'Thứ 3': ['Chai PET, Lon, Giấy'],
      'Thứ 4': ['Rác không cháy (tuần 1 & 3)'],
      'Thứ 5': ['Rác cháy được'],
      'Thứ 6': ['Nhựa tái chế'],
      'Thứ 7': ['Nghỉ thu gom'],
      'CN': ['Nghỉ thu gom'],
    },
    time: 'Trước 08:00 sáng',
    bagRule: 'Xả nước thừa trước khi bỏ hộp cơm hoặc rác bếp.',
  },
  {
    ward: 'Osaka Chuo-ku (大阪市中央区)',
    schedule: {
      'Thứ 2': ['Rác thường (普通ごみ)'],
      'Thứ 3': ['Bao bì nhựa (容器包装プラスチック)'],
      'Thứ 4': ['Tái chế (資源ごみ)'],
      'Thứ 5': ['Rác thường (普通ごみ)'],
      'Thứ 6': ['Giấy vụn / Vải (古紙・衣類)'],
      'Thứ 7': ['Nghỉ thu gom'],
      'CN': ['Nghỉ thu gom'],
    },
    time: 'Trước 08:30 sáng',
    bagRule: 'Chú ý hộp cơm bẩn nặng xếp vào 普通ごみ thay vì nhựa.',
  },
];

export const TRASH_LOOKUP = [
  { item: 'Hộp cơm bento còn dính dầu mỡ', type: 'Rác cháy được (燃えるごみ)', color: 'torii', tip: 'Nếu rửa sạch hoàn toàn thì bỏ Nhựa; còn dính dầu thì bỏ Rác cháy được.' },
  { item: 'Chai nước ngọt nhựa (PET)', type: 'Chai PET / Tái chế', color: 'matcha', tip: 'Tháo nắp & nhãn giấy (cho vào Nhựa), tráng sạch nước và bóp dẹp.' },
  { item: 'Pin AA / Pin sạc dự phòng', type: 'Rác nguy hại / Thu gom riêng', color: 'amber', tip: 'Tuyệt đối không bỏ rác thường! Bỏ thùng thu gom ở Konbini/siêu thị/Shiyakusho.' },
  { item: 'Chảo hỏng / Nồi cơm điện nhỏ', type: 'Rác không cháy / Cồng kềnh', color: 'indigo', tip: 'Nếu cạnh dài > 30cm (tùy quận) phải đăng ký 粗大ごみ và dán tem lệ phí.' },
  { item: 'Vỏ trứng, bã cà phê, rác bếp', type: 'Rác cháy được (燃えるごみ)', color: 'matcha', tip: 'Vắt ráo nước để tránh có mùi và nặng túi rác.' },
  { item: 'Lon bia, lon nước ngọt nhôm', type: 'Tái chế (資源・缶)', color: 'matcha', tip: 'Tráng sạch bên trong, không cần bóp quá nát ở một số quận.' },
  { item: 'Ly sứ vỡ / Bóng đèn huỳnh quang', type: 'Rác không cháy (不燃)', color: 'indigo', tip: 'Gói kín bằng báo cũ, ghi chữ キケン (Nguy hiểm) bằng bút lông lên ngoài.' },
  { item: 'Vali, nệm, lò vi sóng', type: 'Rác cồng kềnh (粗大ごみ)', color: 'amber', tip: 'Đặt lịch online/điện thoại trước 1–2 tuần, mua tem tại Konbini.' },
  { item: 'Thùng carton Amazon', type: 'Giấy tái chế (古紙・段ボール)', color: 'matcha', tip: 'Gỡ băng keo, xếp phẳng và buộc dây chữ thập gọn gàng.' },
];

export const EMERGENCY_PHRASES = [
  { situation: 'Gọi xe cấp cứu (119)', jp: '救急車をお願いします。', romaji: 'Kyūkyūsha o onegai shimasu.', vi: 'Xin hãy cử xe cấp cứu giúp tôi.' },
  { situation: 'Báo địa chỉ', jp: '住所は新宿区西新宿1-14-5です。', romaji: 'Jūsho wa Shinjuku-ku Nishishinjuku 1-14-5 desu.', vi: 'Địa chỉ của tôi là... (đọc theo thẻ ngoại kiều).' },
  { situation: 'Bị sốt cao & đau đầu', jp: '昨日から熱が39度あって、頭が痛いです。', romaji: 'Kinō kara netsu ga 39-do atte, atama ga itai desu.', vi: 'Từ hôm qua tôi sốt 39 độ và bị đau đầu.' },
  { situation: 'Dị ứng thuốc', jp: '薬のアレルギーがあります。', romaji: 'Kusuri no arerugī ga arimasu.', vi: 'Tôi bị dị ứng với thuốc.' },
  { situation: 'Cần người hỗ trợ tiếng Việt', jp: 'ベトナム語の通訳をお願いできますか。', romaji: 'Betonamugo no tsūyaku o onegai dekimasu ka.', vi: 'Tôi có thể nhờ phiên dịch tiếng Việt được không?' },
  { situation: 'Báo mất ví / thẻ (110)', jp: '財布を落としました。在留カードも入っています。', romaji: 'Saifu o otoshimashita. Zairyū kādo mo haitte imasu.', vi: 'Tôi làm rơi ví, bên trong có cả thẻ ngoại kiều.' },
];

export const ADMIN_PROCEDURES = [
  {
    id: 'proc-jumin', title: 'Đăng ký địa chỉ cư trú (住民登録)', deadline: 'Trong 14 ngày sau khi nhập cảnh / chuyển nhà',
    where: 'Tòa thị chính Quận/Thành phố (市区町村役場)', fee: 'Miễn phí',
    docs: ['Thẻ lưu trú (在留カード)', 'Hộ chiếu (パスポート)', 'Giấy chuyển ra 転出証明書 (nếu chuyển từ quận khác)'],
    steps: [
      { id: 'pj-1', text: 'Chuẩn bị giấy tờ gốc và điền phiếu 住民異動届 tại quầy' },
      { id: 'pj-2', text: 'Nộp quầy để in địa chỉ mới lên mặt sau thẻ ngoại kiều' },
      { id: 'pj-3', text: 'Xin luôn 1–2 bản 住民票 (Juminhyo) nếu cần mở ngân hàng hoặc SIM' },
      { id: 'pj-4', text: 'Đăng ký ngay Bảo hiểm y tế Quốc dân (nếu không theo công ty)' },
    ],
  },
  {
    id: 'proc-mynumber', title: 'Làm thẻ My Number Card (マイナンバーカード)', deadline: 'Khuyến nghị làm sớm',
    where: 'Online bằng mã QR hoặc tại quầy', fee: 'Miễn phí lần đầu',
    docs: ['Giấy thông báo mã số cá nhân (個人番号通知書)', 'Thẻ lưu trú', 'Ảnh chân dung nền sáng chụp bằng điện thoại'],
    steps: [
      { id: 'pm-1', text: 'Quét mã QR trên tờ đăng ký gửi về nhà để tải ảnh' },
      { id: 'pm-2', text: 'Chờ 3–4 tuần để nhận giấy mời lên quận lấy thẻ' },
      { id: 'pm-3', text: 'Mang giấy mời + thẻ ngoại kiều lên đặt mật khẩu PIN (4 số & 6–16 ký tự)' },
    ],
  },
  {
    id: 'proc-visa', title: 'Gia hạn tư cách lưu trú / Visa (在留期間更新)', deadline: 'Trước khi hết hạn 3 tháng',
    where: 'Cục Xuất nhập cảnh (出入国在留管理局)', fee: '¥4,000 – ¥6,000 (tem bưu chính)',
    docs: ['Đơn xin gia hạn theo đúng diện visa', 'Ảnh thẻ 4x3cm chụp trong 3 tháng', 'Thẻ lưu trú & Hộ chiếu', 'Giấy nộp thuế 納税証明書 & 課税証明書', 'Hợp đồng lao động / Giấy xác nhận đang học'],
    steps: [
      { id: 'pv-1', text: 'Xin giấy chứng nhận thuế tại Shiyakusho và giấy tờ từ công ty/trường' },
      { id: 'pv-2', text: 'Nộp hồ sơ tại Nyukan hoặc qua cổng e-Application Online' },
      { id: 'pv-3', text: 'Nhận bưu thiếp thông báo kết quả gửi về nhà' },
      { id: 'pv-4', text: 'Mua tem lệ phí tại Konbini/bưu điện và lên đổi thẻ mới' },
    ],
  },
  {
    id: 'proc-bank', title: 'Mở tài khoản ngân hàng & Điện thoại SIM', deadline: 'Sau khi có địa chỉ & SĐT',
    where: 'Yucho Bank / Rakuten / SMBC / Cửa hàng SIM', fee: 'Miễn phí mở tài khoản',
    docs: ['Thẻ lưu trú có ghi địa chỉ mới', 'Hộ chiếu', 'Thẻ học sinh hoặc thẻ nhân viên', 'Con dấu Hanko (một số ngân hàng không bắt buộc)'],
    steps: [
      { id: 'pb-1', text: 'Đăng ký SIM nghe gọi (Rakuten Mobile, Povo, Linemo, IIJmio)' },
      { id: 'pb-2', text: 'Mở tài khoản Yucho Bank (dễ nhất cho người mới sang dưới 6 tháng)' },
      { id: 'pb-3', text: 'Cài đặt ứng dụng Yucho Direct / liên kết PayPay' },
    ],
  },
  {
    id: 'proc-tax', title: 'Điều chỉnh thuế cuối năm (年末調整 / 確定申告)', deadline: 'Tháng 11 (công ty) hoặc 16/2–15/3 (tự khai)',
    where: 'Bộ phận nhân sự công ty hoặc Sở thuế (税務署)', fee: 'Miễn phí',
    docs: ['Giấy 源泉徴収票 (Gensen Choshuhyo)', 'Hóa đơn bảo hiểm / gửi tiền về nước cho người phụ thuộc', 'Số My Number'],
    steps: [
      { id: 'pt-1', text: 'Thu thập biên lai chuyển tiền từng người phụ thuộc (nếu khai giảm trừ)' },
      { id: 'pt-2', text: 'Nộp tờ khai online qua e-Tax hoặc nộp HR công ty' },
      { id: 'pt-3', text: 'Nhận tiền hoàn thuế (nếu có) qua lương tháng 12 hoặc tài khoản ngân hàng' },
    ],
  },
];
