// Data module: CUỘC SỐNG NHẬT BẢN (9 sub-modules)

export const PLACES = [
  // Tokyo (11 existing places)
  {
    id: 'pl-1', cityId: 'tokyo', lat: 35.7013, lng: 139.6990,
    name: 'Siêu thị Việt Nam Tân Phát Shin-Okubo', nameEn: 'Tan Phat Vietnamese Market Shin-Okubo',
    category: 'Siêu thị Á/Việt', categoryEn: 'Asian / VN Market', district: 'Shinjuku',
    address: '東京都新宿区百人町2-10-8',
    hours: '09:30 – 21:30', hoursEn: '09:30 – 21:30',
    distance: 0.4, rating: 4.7,
    note: 'Đủ gia vị Việt, phở, nước mắm, rau tươi mỗi thứ 4 & thứ 7.',
    noteEn: 'Full stock of Vietnamese spices, pho, fish sauce, and fresh herbs every Wed & Sat.',
    mapX: 295, mapY: 210,
  },
  {
    id: 'pl-2', cityId: 'tokyo', lat: 35.6916, lng: 139.6978,
    name: '7-Eleven Shinjuku West Exit', nameEn: '7-Eleven Shinjuku West Exit',
    category: 'Konbini', categoryEn: 'Convenience Store', district: 'Shinjuku',
    address: '東京都新宿区西新宿1-14',
    hours: '24/7', hoursEn: '24/7',
    distance: 0.2, rating: 4.4,
    note: 'Có máy in tài liệu, ATM Seven Bank hỗ trợ thẻ Việt/JP, đóng hóa đơn.',
    noteEn: 'Document printer, Seven Bank ATM supporting foreign/JP cards, and utility bill payments.',
    mapX: 270, mapY: 245,
  },
  {
    id: 'pl-3', cityId: 'tokyo', lat: 35.7042, lng: 139.7186,
    name: 'Bệnh viện Đa khoa Quốc tế Tokyo (NCGM)', nameEn: 'National Center for Global Health & Medicine (NCGM)',
    category: 'Bệnh viện', categoryEn: 'Hospital', district: 'Shinjuku',
    address: '東京都新宿区戸山1-21-1',
    hours: '08:30 – 17:00 (Cấp cứu 24/7)', hoursEn: '08:30 – 17:00 (ER 24/7)',
    distance: 1.3, rating: 4.5,
    note: 'Có bộ phận phiên dịch tiếng Việt/Anh theo lịch hẹn.',
    noteEn: 'Vietnamese and English medical interpreters available by appointment.',
    mapX: 350, mapY: 185,
  },
  {
    id: 'pl-4', cityId: 'tokyo', lat: 35.6938, lng: 139.7034,
    name: 'Tòa thị chính Shinjuku (Shiyakusho)', nameEn: 'Shinjuku City Office (Shiyakusho)',
    category: 'Hành chính', categoryEn: 'City Hall / Admin', district: 'Shinjuku',
    address: '東京都新宿区歌舞伎町1-4-1',
    hours: '08:30 – 17:00 (Thứ 3 mở đến 19:00)', hoursEn: '08:30 – 17:00 (Tue until 19:00)',
    distance: 0.8, rating: 4.1,
    note: 'Đăng ký 住民票, My Number, Bảo hiểm y tế quốc dân.',
    noteEn: 'Register Resident Certificate (住民票), My Number, and National Health Insurance.',
    mapX: 330, mapY: 240,
  },
  {
    id: 'pl-5', cityId: 'tokyo', lat: 35.6908, lng: 139.6967,
    name: 'Bưu điện Shinjuku Yubin-kyoku', nameEn: 'Shinjuku Post Office (Yubin-kyoku)',
    category: 'Ngân hàng / Bưu điện', categoryEn: 'Bank / Post Office', district: 'Shinjuku',
    address: '東京都新宿区西新宿1-8-8',
    hours: '09:00 – 19:00 (ATM 24h)', hoursEn: '09:00 – 19:00 (24h ATM)',
    distance: 0.5, rating: 4.2,
    note: 'Gửi hàng JP Post, mở tài khoản Yucho Bank.',
    noteEn: 'Ship parcels via JP Post and open Japan Post Bank (Yucho) accounts.',
    mapX: 260, mapY: 270,
  },
  {
    id: 'pl-6', cityId: 'tokyo', lat: 35.6611, lng: 139.6987,
    name: 'Matsumoto Kiyoshi Shibuya', nameEn: 'Matsumoto Kiyoshi Shibuya',
    category: 'Nhà thuốc', categoryEn: 'Pharmacy / Drugstore', district: 'Shibuya',
    address: '東京都渋谷区宇田川町22-3',
    hours: '10:00 – 22:30', hoursEn: '10:00 – 22:30',
    distance: 0.3, rating: 4.6,
    note: 'Thuốc cảm, mỹ phẩm, có miễn thuế cho khách du lịch.',
    noteEn: 'Cold medicine, cosmetics, and tax-free shopping for visitors.',
    mapX: 280, mapY: 365,
  },
  {
    id: 'pl-7', cityId: 'tokyo', lat: 35.7302, lng: 139.7176,
    name: 'Gyomu Super Ikebukuro', nameEn: 'Gyomu Super Ikebukuro',
    category: 'Siêu thị Á/Việt', categoryEn: 'Asian / VN Market', district: 'Ikebukuro',
    address: '東京都豊島区東池袋1-25',
    hours: '09:00 – 21:00', hoursEn: '09:00 – 21:00',
    distance: 0.6, rating: 4.8,
    note: 'Rẻ nhất khu vực cho đồ đông lạnh, gạo, nước tương.',
    noteEn: 'Best-value neighborhood supermarket for frozen foods, rice, and seasonings.',
    mapX: 375, mapY: 115,
  },
  {
    id: 'pl-8', cityId: 'tokyo', lat: 35.6812, lng: 139.7671,
    name: 'Ga Tokyo (JR Central Hub)', nameEn: 'Tokyo Station (JR Central Hub)',
    category: 'Ga tàu', categoryEn: 'Train Station', district: 'Chiyoda',
    address: '東京都千代田区丸の内1-9-1',
    hours: '04:30 – 00:45', hoursEn: '04:30 – 00:45',
    distance: 3.1, rating: 4.7,
    note: 'Tuyến Shinkansen, Yamanote, Narita Express.',
    noteEn: 'Major hub for Tokaido Shinkansen, JR Yamanote Line, and Narita Express.',
    mapX: 605, mapY: 265,
  },
  {
    id: 'pl-9', cityId: 'tokyo', lat: 35.7313, lng: 139.7090,
    name: 'Phòng khám Việt-Nhật Sakura Ikebukuro', nameEn: 'Sakura Vietnam-Japan Clinic Ikebukuro',
    category: 'Bệnh viện', categoryEn: 'Hospital', district: 'Ikebukuro',
    address: '東京都豊島区西池袋1-18-2',
    hours: '09:30 – 18:30 (T2–T7)', hoursEn: '09:30 – 18:30 (Mon–Sat)',
    distance: 0.9, rating: 4.9,
    note: 'Bác sĩ tư vấn tiếng Việt, nhận bảo hiểm Hoken.',
    noteEn: 'Vietnamese-speaking consultation available; accepts Japanese health insurance.',
    mapX: 335, mapY: 135,
  },
  {
    id: 'pl-11', cityId: 'tokyo', lat: 35.6637, lng: 139.6979,
    name: 'Tòa thị chính Shibuya', nameEn: 'Shibuya City Office',
    category: 'Hành chính', categoryEn: 'City Hall / Admin', district: 'Shibuya',
    address: '東京都渋谷区宇田川町1-1',
    hours: '08:30 – 17:00', hoursEn: '08:30 – 17:00',
    distance: 0.7, rating: 4.3,
    note: 'Có hướng dẫn đa ngôn ngữ ở quầy tầng 1.',
    noteEn: 'Multilingual guidance desks available on the 1st floor.',
    mapX: 255, mapY: 340,
  },
  {
    id: 'pl-12', cityId: 'tokyo', lat: 35.7124, lng: 139.7782,
    name: 'FamilyMart Ueno Ekimae', nameEn: 'FamilyMart Ueno Ekimae',
    category: 'Konbini', categoryEn: 'Convenience Store', district: 'Ueno',
    address: '東京都台東区上野7-2-4',
    hours: '24/7', hoursEn: '24/7',
    distance: 0.2, rating: 4.3,
    note: 'Gần cửa JR Ueno, rút tiền thẻ quốc tế nhanh.',
    noteEn: 'Steps from JR Ueno exit with quick international ATM withdrawal.',
    mapX: 635, mapY: 145,
  },

  // Osaka (3 places including fixed pl-10)
  {
    id: 'pl-10', cityId: 'osaka', lat: 34.6669, lng: 135.5008,
    name: 'Quán Phở Hà Nội Namba', nameEn: 'Pho Ha Noi Namba',
    category: 'Quán Việt', categoryEn: 'Vietnamese Eatery', district: 'Osaka',
    address: '大阪市中央区難波2-3-11',
    hours: '11:00 – 22:00', hoursEn: '11:00 – 22:00',
    distance: 0.5, rating: 4.8,
    note: 'Phở bò, bún chả, bánh mì giòn đúng vị miền Bắc.',
    noteEn: 'Authentic northern-style beef pho, bun cha, and crispy banh mi near Namba Station.',
    mapX: 430, mapY: 315,
  },
  {
    id: 'pl-13', cityId: 'osaka', lat: 34.6940, lng: 135.5022,
    name: 'Tòa thị chính Osaka (大阪市役所)', nameEn: 'Osaka City Hall',
    category: 'Hành chính', categoryEn: 'City Hall / Admin', district: 'Osaka',
    address: '大阪市北区中之島1-3-20',
    hours: '09:00 – 17:30 (T2–T6)', hoursEn: '09:00 – 17:30 (Mon–Fri)',
    distance: 0.4, rating: 4.2,
    note: 'Hỗ trợ thủ tục cư trú, thuế địa phương và hướng dẫn đa ngôn ngữ khu Nakanoshima.',
    noteEn: 'Handles residency inquiries, municipal taxes, and multilingual resident support in Nakanoshima.',
    mapX: 440, mapY: 195,
  },
  {
    id: 'pl-14', cityId: 'osaka', lat: 34.6648, lng: 135.5065,
    name: 'Gyomu Super Nipponbashi', nameEn: 'Gyomu Super Nipponbashi',
    category: 'Siêu thị Á/Việt', categoryEn: 'Asian / VN Market', district: 'Osaka',
    address: '大阪市中央区日本橋2-4-12',
    hours: '09:00 – 21:00', hoursEn: '09:00 – 21:00',
    distance: 0.7, rating: 4.6,
    note: 'Giá tốt cho nguyên liệu nấu ăn hằng ngày, gần chợ Kuromon và ga Namba.',
    noteEn: 'Budget-friendly groceries and frozen goods near Kuromon Market and Namba.',
    mapX: 505, mapY: 330,
  },

  // Kyoto (2 places)
  {
    id: 'pl-15', cityId: 'kyoto', lat: 34.9858, lng: 135.7588,
    name: 'Ga Kyoto (JR Kyoto Station)', nameEn: 'Kyoto Station (JR Central)',
    category: 'Ga tàu', categoryEn: 'Train Station', district: 'Kyoto',
    address: '京都市下京区東塩小路釜殿町',
    hours: '04:30 – 00:30', hoursEn: '04:30 – 00:30',
    distance: 0.3, rating: 4.7,
    note: 'Cửa ngõ Shinkansen, tuyến JR Special Rapid đi Osaka và xe buýt nội đô.',
    noteEn: 'Main hub for Tokaido Shinkansen, JR Special Rapid to Osaka, and city buses.',
    mapX: 440, mapY: 340,
  },
  {
    id: 'pl-16', cityId: 'kyoto', lat: 35.0116, lng: 135.7681,
    name: 'Tòa thị chính Kyoto (京都市役所)', nameEn: 'Kyoto City Hall',
    category: 'Hành chính', categoryEn: 'City Hall / Admin', district: 'Kyoto',
    address: '京都市中京区寺町通御池上る上本能寺前町488',
    hours: '08:45 – 17:00 (T2–T6)', hoursEn: '08:45 – 17:00 (Mon–Fri)',
    distance: 0.6, rating: 4.3,
    note: 'Gần ga Kyotoshiyakusho-mae, thuận tiện làm giấy tờ cư trú và bảo hiểm.',
    noteEn: 'Convenient for municipal procedures, health insurance, and multilingual leaflets.',
    mapX: 505, mapY: 185,
  },

  // Nagoya (2 places)
  {
    id: 'pl-17', cityId: 'nagoya', lat: 35.1709, lng: 136.8815,
    name: 'Ga Nagoya (JR Nagoya Station)', nameEn: 'Nagoya Station (JR Central)',
    category: 'Ga tàu', categoryEn: 'Train Station', district: 'Nagoya',
    address: '名古屋市中村区名駅1-1-4',
    hours: '05:00 – 00:30', hoursEn: '05:00 – 00:30',
    distance: 0.2, rating: 4.6,
    note: 'Điểm trung chuyển Shinkansen giữa Tokyo – Osaka và tuyến Meitetsu đi sân bay Chubu.',
    noteEn: 'Key Shinkansen hub between Tokyo and Osaka, plus Meitetsu rail to Chubu Airport.',
    mapX: 280, mapY: 235,
  },
  {
    id: 'pl-18', cityId: 'nagoya', lat: 35.1588, lng: 136.9023,
    name: 'Siêu thị Á Đông Osu Ameyoko', nameEn: 'Osu Ameyoko Asian Grocery',
    category: 'Siêu thị Á/Việt', categoryEn: 'Asian / VN Market', district: 'Nagoya',
    address: '名古屋市中区大須3-30-60',
    hours: '10:00 – 20:00', hoursEn: '10:00 – 20:00',
    distance: 0.8, rating: 4.7,
    note: 'Nhiều gia vị Việt, Thái, Trung, gạo và thực phẩm đông lạnh giá phải chăng.',
    noteEn: 'Wide selection of Vietnamese, Thai, Chinese spices, rice, and affordable groceries.',
    mapX: 520, mapY: 315,
  },

  // Fukuoka (2 places)
  {
    id: 'pl-19', cityId: 'fukuoka', lat: 33.5902, lng: 130.4207,
    name: 'Ga Hakata (JR Hakata Station)', nameEn: 'Hakata Station (JR Kyushu)',
    category: 'Ga tàu', categoryEn: 'Train Station', district: 'Fukuoka',
    address: '福岡市博多区博多駅中央街1-1',
    hours: '05:00 – 00:30', hoursEn: '05:00 – 00:30',
    distance: 0.3, rating: 4.7,
    note: 'Chỉ cách sân bay Fukuoka 5 phút tàu điện ngầm Kuko Line.',
    noteEn: 'Only 5 minutes from Fukuoka Airport via the Kuko Subway Line.',
    mapX: 535, mapY: 265,
  },
  {
    id: 'pl-20', cityId: 'fukuoka', lat: 33.5904, lng: 130.4017,
    name: 'Tòa thị chính Fukuoka (Tenjin)', nameEn: 'Fukuoka City Hall (Tenjin)',
    category: 'Hành chính', categoryEn: 'City Hall / Admin', district: 'Fukuoka',
    address: '福岡市中央区天神1-8-1',
    hours: '08:45 – 17:15 (T2–T6)', hoursEn: '08:45 – 17:15 (Mon–Fri)',
    distance: 0.5, rating: 4.3,
    note: 'Ngay trung tâm Tenjin, có quầy hỗ trợ cư dân nước ngoài dễ tiếp cận.',
    noteEn: 'Located in central Tenjin with accessible consultation windows for foreign residents.',
    mapX: 330, mapY: 255,
  },

  // Sapporo (2 places)
  {
    id: 'pl-21', cityId: 'sapporo', lat: 43.0687, lng: 141.3508,
    name: 'Ga Sapporo (JR Sapporo Station)', nameEn: 'Sapporo Station (JR Hokkaido)',
    category: 'Ga tàu', categoryEn: 'Train Station', district: 'Sapporo',
    address: '札幌市北区北6条西4丁目',
    hours: '05:30 – 00:15', hoursEn: '05:30 – 00:15',
    distance: 0.3, rating: 4.6,
    note: 'Kết nối tuyến tàu Rapid Airport đi sân bay New Chitose và lối đi ngầm mùa tuyết.',
    noteEn: 'Connects to New Chitose Airport Rapid train and heated underground walkways in winter.',
    mapX: 435, mapY: 170,
  },
  {
    id: 'pl-22', cityId: 'sapporo', lat: 43.0621, lng: 141.3544,
    name: 'Tòa thị chính Sapporo (札幌市役所)', nameEn: 'Sapporo City Hall',
    category: 'Hành chính', categoryEn: 'City Hall / Admin', district: 'Sapporo',
    address: '札幌市中央区北1条西2丁目',
    hours: '08:45 – 17:15 (T2–T6)', hoursEn: '08:45 – 17:15 (Mon–Fri)',
    distance: 0.5, rating: 4.4,
    note: 'Gần công viên Odori, hỗ trợ hướng dẫn rác mùa đông và thông tin cư trú.',
    noteEn: 'Steps from Odori Park; offers resident services and multilingual winter living guides.',
    mapX: 465, mapY: 280,
  },
];

// Backward compatibility: Tokyo Yamanote stations
export const MAP_STATIONS = [
  { id: 'st-ike', name: 'Ikebukuro', jp: '池袋', x: 350, y: 110, line: 'Yamanote' },
  { id: 'st-ueno', name: 'Ueno', jp: '上野', x: 620, y: 130, line: 'Yamanote' },
  { id: 'st-akiba', name: 'Akihabara', jp: '秋葉原', x: 615, y: 205, line: 'Yamanote' },
  { id: 'st-shinjuku', name: 'Shinjuku', jp: '新宿', x: 290, y: 235, line: 'Yamanote' },
  { id: 'st-tokyo', name: 'Tokyo', jp: '東京', x: 605, y: 268, line: 'Yamanote' },
  { id: 'st-shibuya', name: 'Shibuya', jp: '渋谷', x: 280, y: 360, line: 'Yamanote' },
  { id: 'st-shinagawa', name: 'Shinagawa', jp: '品川', x: 495, y: 400, line: 'Yamanote' },
];

export const MAP_CITIES = [
  {
    id: 'tokyo', name: 'Tokyo', jp: '東京', lat: 35.6812, lng: 139.7671,
    lineName: 'JR Yamanote Line', lineColor: '#80C241',
    stations: MAP_STATIONS,
  },
  {
    id: 'osaka', name: 'Osaka', jp: '大阪', lat: 34.6937, lng: 135.5023,
    lineName: 'Osaka Loop / Midosuji', lineColor: '#E60012',
    stations: [
      { id: 'st-shinosaka', name: 'Shin-Osaka', jp: '新大阪', x: 435, y: 95, line: 'Midosuji / Shinkansen' },
      { id: 'st-umeda', name: 'Umeda / Osaka', jp: '梅田・大阪', x: 430, y: 165, line: 'Loop / Midosuji' },
      { id: 'st-kyobashi', name: 'Kyobashi', jp: '京橋', x: 610, y: 195, line: 'Osaka Loop' },
      { id: 'st-honmachi', name: 'Honmachi', jp: '本町', x: 430, y: 245, line: 'Midosuji' },
      { id: 'st-namba', name: 'Namba', jp: '難波', x: 430, y: 315, line: 'Midosuji' },
      { id: 'st-tennoji', name: 'Tennoji', jp: '天王寺', x: 560, y: 380, line: 'Osaka Loop' },
    ],
  },
  {
    id: 'kyoto', name: 'Kyoto', jp: '京都', lat: 35.0116, lng: 135.7681,
    lineName: 'Karasuma Subway', lineColor: '#2B6A4E',
    stations: [
      { id: 'st-kitayama', name: 'Imadegawa', jp: '今出川', x: 440, y: 110, line: 'Karasuma' },
      { id: 'st-sanjo', name: 'Sanjo / City Hall', jp: '市役所前', x: 530, y: 190, line: 'Tozai' },
      { id: 'st-karasuma', name: 'Shijo Karasuma', jp: '四条烏丸', x: 440, y: 235, line: 'Karasuma / Hankyu' },
      { id: 'st-kawaramachi', name: 'Kawaramachi', jp: '河原町', x: 565, y: 240, line: 'Hankyu' },
      { id: 'st-kyoto', name: 'Kyoto', jp: '京都', x: 440, y: 345, line: 'JR / Shinkansen' },
    ],
  },
  {
    id: 'nagoya', name: 'Nagoya', jp: '名古屋', lat: 35.1815, lng: 136.9066,
    lineName: 'Higashiyama Subway', lineColor: '#D97706',
    stations: [
      { id: 'st-nagoya', name: 'Nagoya', jp: '名古屋', x: 265, y: 235, line: 'JR / Higashiyama' },
      { id: 'st-fushimi', name: 'Fushimi', jp: '伏見', x: 405, y: 235, line: 'Higashiyama' },
      { id: 'st-sakae', name: 'Sakae', jp: '栄', x: 535, y: 235, line: 'Higashiyama / Meijo' },
      { id: 'st-osu', name: 'Osu Kannon', jp: '大須観音', x: 430, y: 325, line: 'Tsurumai' },
      { id: 'st-kanayama', name: 'Kanayama', jp: '金山', x: 430, y: 390, line: 'JR / Meitetsu' },
    ],
  },
  {
    id: 'fukuoka', name: 'Fukuoka', jp: '福岡', lat: 33.5902, lng: 130.4017,
    lineName: 'Kuko Subway Line', lineColor: '#F15A22',
    stations: [
      { id: 'st-nishijin', name: 'Nishijin', jp: '西新', x: 185, y: 245, line: 'Kuko Line' },
      { id: 'st-tenjin', name: 'Tenjin', jp: '天神', x: 335, y: 245, line: 'Kuko Line' },
      { id: 'st-nakasu', name: 'Nakasu-Kawabata', jp: '中洲川端', x: 435, y: 230, line: 'Kuko Line' },
      { id: 'st-hakata', name: 'Hakata', jp: '博多', x: 545, y: 265, line: 'JR / Kuko Line' },
      { id: 'st-fuk-air', name: 'Fukuoka Airport', jp: '福岡空港', x: 695, y: 295, line: 'Kuko Line' },
    ],
  },
  {
    id: 'sapporo', name: 'Sapporo', jp: '札幌', lat: 43.0618, lng: 141.3545,
    lineName: 'Namboku Subway', lineColor: '#2B6A4E',
    stations: [
      { id: 'st-kita18', name: 'Kita-18-Jo', jp: '北18条', x: 435, y: 105, line: 'Namboku' },
      { id: 'st-sapporo', name: 'Sapporo', jp: '札幌', x: 435, y: 170, line: 'JR / Namboku' },
      { id: 'st-odori', name: 'Odori', jp: '大通', x: 435, y: 270, line: 'All Subway Lines' },
      { id: 'st-susukino', name: 'Susukino', jp: 'すすきの', x: 435, y: 345, line: 'Namboku' },
      { id: 'st-nakajima', name: 'Nakajima Park', jp: '中島公園', x: 435, y: 400, line: 'Namboku' },
    ],
  },
];

export const WEATHER_CITIES = [
  {
    id: 'tokyo', name: 'Tokyo', jp: '東京', nameJa: '東京', lat: 35.6762, lng: 139.6503,
    temp: 10, feels: 8, cond: 'Nắng nhẹ, trời lạnh', condEn: 'Partly sunny, chilly', icon: '🌤️',
    humidity: 42, wind: '12 km/h',
    uv: 'Thấp (2)', uvEn: 'Low (2)',
    pollen: 'Thấp', pollenEn: 'Low',
    laundry: 'Phơi tốt (10–15h)', laundryEn: 'Good drying (10:00–15:00)',
    umbrella: 'Không cần mang ô', umbrellaEn: 'No umbrella needed',
    hourly: [7, 8, 10, 12, 13, 12, 10, 8], hours: ['07h', '09h', '11h', '13h', '15h', '17h', '19h', '21h'],
    daily: [
      { d: 'Hôm nay', dEn: 'Today', hi: 13, lo: 5, c: 'Nắng nhẹ', cEn: 'Partly sunny', ic: '🌤️', r: 10 },
      { d: 'Thứ 4', dEn: 'Wed', hi: 12, lo: 4, c: 'Nắng ráo', cEn: 'Clear & dry', ic: '☀️', r: 5 },
      { d: 'Thứ 5', dEn: 'Thu', hi: 10, lo: 3, c: 'Nhiều mây', cEn: 'Cloudy', ic: '☁️', r: 30 },
      { d: 'Thứ 6', dEn: 'Fri', hi: 9, lo: 4, c: 'Mưa phùn', cEn: 'Light drizzle', ic: '🌧️', r: 75 },
      { d: 'Thứ 7', dEn: 'Sat', hi: 11, lo: 3, c: 'Nắng lạnh', cEn: 'Crisp & sunny', ic: '🌤️', r: 15 },
      { d: 'CN', dEn: 'Sun', hi: 13, lo: 5, c: 'Trời quang', cEn: 'Clear sky', ic: '☀️', r: 5 },
      { d: 'Thứ 2', dEn: 'Mon', hi: 12, lo: 6, c: 'Ít mây', cEn: 'Partly cloudy', ic: '⛅', r: 20 },
    ],
  },
  {
    id: 'osaka', name: 'Osaka', jp: '大阪', nameJa: '大阪', lat: 34.6937, lng: 135.5023,
    temp: 11, feels: 9, cond: 'Nhiều mây', condEn: 'Mostly cloudy', icon: '⛅',
    humidity: 54, wind: '14 km/h',
    uv: 'Thấp (2)', uvEn: 'Low (2)',
    pollen: 'Thấp', pollenEn: 'Low',
    laundry: 'Phơi trong nhà', laundryEn: 'Dry indoors',
    umbrella: 'Khả năng mưa nhẹ chiều', umbrellaEn: 'Light shower possible PM',
    hourly: [8, 9, 11, 12, 13, 11, 10, 9], hours: ['07h', '09h', '11h', '13h', '15h', '17h', '19h', '21h'],
    daily: [
      { d: 'Hôm nay', dEn: 'Today', hi: 13, lo: 6, c: 'Nhiều mây', cEn: 'Mostly cloudy', ic: '⛅', r: 25 },
      { d: 'Thứ 4', dEn: 'Wed', hi: 14, lo: 6, c: 'Nắng nhẹ', cEn: 'Partly sunny', ic: '🌤️', r: 10 },
      { d: 'Thứ 5', dEn: 'Thu', hi: 11, lo: 5, c: 'Mưa rào', cEn: 'Rain showers', ic: '🌧️', r: 80 },
      { d: 'Thứ 6', dEn: 'Fri', hi: 10, lo: 4, c: 'Nắng ráo', cEn: 'Sunny & crisp', ic: '☀️', r: 10 },
      { d: 'Thứ 7', dEn: 'Sat', hi: 12, lo: 5, c: 'Ít mây', cEn: 'Mostly sunny', ic: '🌤️', r: 15 },
      { d: 'CN', dEn: 'Sun', hi: 13, lo: 6, c: 'Nắng đẹp', cEn: 'Bright sun', ic: '☀️', r: 0 },
      { d: 'Thứ 2', dEn: 'Mon', hi: 14, lo: 7, c: 'Nhiều mây', cEn: 'Cloudy', ic: '☁️', r: 30 },
    ],
  },
  {
    id: 'kyoto', name: 'Kyoto', jp: '京都', nameJa: '京都', lat: 35.0116, lng: 135.7681,
    temp: 8, feels: 6, cond: 'Lạnh, sương sớm', condEn: 'Cold, morning mist', icon: '🌫️',
    humidity: 60, wind: '8 km/h',
    uv: 'Thấp (1)', uvEn: 'Low (1)',
    pollen: 'Rất thấp', pollenEn: 'Very low',
    laundry: 'Nên sấy hoặc phơi trưa', laundryEn: 'Use dryer or dry at noon',
    umbrella: 'Không cần ô', umbrellaEn: 'No umbrella needed',
    hourly: [4, 6, 8, 10, 11, 9, 7, 5], hours: ['07h', '09h', '11h', '13h', '15h', '17h', '19h', '21h'],
    daily: [
      { d: 'Hôm nay', dEn: 'Today', hi: 11, lo: 2, c: 'Sương sớm', cEn: 'Morning mist', ic: '🌫️', r: 15 },
      { d: 'Thứ 4', dEn: 'Wed', hi: 11, lo: 3, c: 'Nắng nhẹ', cEn: 'Partly sunny', ic: '🌤️', r: 10 },
      { d: 'Thứ 5', dEn: 'Thu', hi: 9, lo: 2, c: 'Mưa lạnh', cEn: 'Cold rain', ic: '🌧️', r: 70 },
      { d: 'Thứ 6', dEn: 'Fri', hi: 8, lo: 1, c: 'Rất lạnh', cEn: 'Very cold', ic: '☁️', r: 25 },
      { d: 'Thứ 7', dEn: 'Sat', hi: 10, lo: 2, c: 'Nắng hanh', cEn: 'Sunny & dry', ic: '☀️', r: 5 },
      { d: 'CN', dEn: 'Sun', hi: 12, lo: 3, c: 'Trời quang', cEn: 'Clear sky', ic: '☀️', r: 5 },
      { d: 'Thứ 2', dEn: 'Mon', hi: 11, lo: 4, c: 'Nhiều mây', cEn: 'Cloudy', ic: '⛅', r: 20 },
    ],
  },
  {
    id: 'nagoya', name: 'Nagoya', jp: '名古屋', nameJa: '名古屋', lat: 35.1815, lng: 136.9066,
    temp: 10, feels: 8, cond: 'Nắng ráo', condEn: 'Clear & sunny', icon: '☀️',
    humidity: 46, wind: '10 km/h',
    uv: 'Trung bình (3)', uvEn: 'Moderate (3)',
    pollen: 'Thấp', pollenEn: 'Low',
    laundry: 'Rất tốt', laundryEn: 'Excellent',
    umbrella: 'Không cần ô', umbrellaEn: 'No umbrella needed',
    hourly: [6, 8, 10, 12, 13, 11, 9, 7], hours: ['07h', '09h', '11h', '13h', '15h', '17h', '19h', '21h'],
    daily: [
      { d: 'Hôm nay', dEn: 'Today', hi: 13, lo: 4, c: 'Nắng ráo', cEn: 'Clear & sunny', ic: '☀️', r: 5 },
      { d: 'Thứ 4', dEn: 'Wed', hi: 13, lo: 4, c: 'Nắng nhẹ', cEn: 'Partly sunny', ic: '🌤️', r: 10 },
      { d: 'Thứ 5', dEn: 'Thu', hi: 11, lo: 5, c: 'Mưa nhẹ', cEn: 'Light rain', ic: '🌧️', r: 60 },
      { d: 'Thứ 6', dEn: 'Fri', hi: 10, lo: 3, c: 'Nắng lạnh', cEn: 'Chilly sun', ic: '🌤️', r: 15 },
      { d: 'Thứ 7', dEn: 'Sat', hi: 12, lo: 4, c: 'Nắng đẹp', cEn: 'Bright sun', ic: '☀️', r: 5 },
      { d: 'CN', dEn: 'Sun', hi: 13, lo: 5, c: 'Ít mây', cEn: 'Partly cloudy', ic: '⛅', r: 15 },
      { d: 'Thứ 2', dEn: 'Mon', hi: 12, lo: 5, c: 'Nhiều mây', cEn: 'Cloudy', ic: '☁️', r: 25 },
    ],
  },
  {
    id: 'fukuoka', name: 'Fukuoka', jp: '福岡', nameJa: '福岡', lat: 33.5902, lng: 130.4017,
    temp: 12, feels: 10, cond: 'Gió biển nhẹ', condEn: 'Mild sea breeze', icon: '🌤️',
    humidity: 58, wind: '18 km/h',
    uv: 'Thấp (2)', uvEn: 'Low (2)',
    pollen: 'Thấp', pollenEn: 'Low',
    laundry: 'Khá tốt (buộc chắc)', laundryEn: 'Fair (secure clips)',
    umbrella: 'Gió mạnh gần biển', umbrellaEn: 'Breezy near the bay',
    hourly: [9, 10, 12, 13, 14, 13, 11, 10], hours: ['07h', '09h', '11h', '13h', '15h', '17h', '19h', '21h'],
    daily: [
      { d: 'Hôm nay', dEn: 'Today', hi: 14, lo: 7, c: 'Nắng gió', cEn: 'Sunny & breezy', ic: '🌤️', r: 20 },
      { d: 'Thứ 4', dEn: 'Wed', hi: 13, lo: 8, c: 'Mưa rải rác', cEn: 'Scattered showers', ic: '🌧️', r: 65 },
      { d: 'Thứ 5', dEn: 'Thu', hi: 12, lo: 6, c: 'Nhiều mây', cEn: 'Cloudy', ic: '☁️', r: 30 },
      { d: 'Thứ 6', dEn: 'Fri', hi: 13, lo: 5, c: 'Nắng đẹp', cEn: 'Sunny', ic: '☀️', r: 5 },
      { d: 'Thứ 7', dEn: 'Sat', hi: 15, lo: 7, c: 'Trời quang', cEn: 'Clear sky', ic: '☀️', r: 0 },
      { d: 'CN', dEn: 'Sun', hi: 14, lo: 8, c: 'Ít mây', cEn: 'Partly cloudy', ic: '⛅', r: 20 },
      { d: 'Thứ 2', dEn: 'Mon', hi: 12, lo: 6, c: 'Mưa nhẹ', cEn: 'Light rain', ic: '🌧️', r: 55 },
    ],
  },
  {
    id: 'sapporo', name: 'Sapporo', jp: '札幌', nameJa: '札幌', lat: 43.0618, lng: 141.3545,
    temp: -2, feels: -6, cond: 'Tuyết rơi nhẹ', condEn: 'Light snow', icon: '❄️',
    humidity: 76, wind: '15 km/h',
    uv: 'Rất thấp (1)', uvEn: 'Very low (1)',
    pollen: 'Không có', pollenEn: 'None',
    laundry: 'Phơi trong nhà', laundryEn: 'Dry indoors',
    umbrella: 'Đường trơn, đi giày chống trượt', umbrellaEn: 'Icy roads — wear non-slip boots',
    hourly: [-4, -3, -2, -1, -1, -2, -3, -4], hours: ['07h', '09h', '11h', '13h', '15h', '17h', '19h', '21h'],
    daily: [
      { d: 'Hôm nay', dEn: 'Today', hi: 0, lo: -6, c: 'Tuyết nhẹ', cEn: 'Light snow', ic: '❄️', r: 80 },
      { d: 'Thứ 4', dEn: 'Wed', hi: -1, lo: -7, c: 'Tuyết rơi', cEn: 'Snowfall', ic: '🌨️', r: 90 },
      { d: 'Thứ 5', dEn: 'Thu', hi: 1, lo: -5, c: 'Nhiều mây', cEn: 'Cloudy', ic: '☁️', r: 35 },
      { d: 'Thứ 6', dEn: 'Fri', hi: 0, lo: -6, c: 'Tuyết nhẹ', cEn: 'Light snow', ic: '❄️', r: 70 },
      { d: 'Thứ 7', dEn: 'Sat', hi: 2, lo: -4, c: 'Nắng tuyết', cEn: 'Sunny & snowy', ic: '🌤️', r: 20 },
      { d: 'CN', dEn: 'Sun', hi: 1, lo: -5, c: 'Ít mây', cEn: 'Partly cloudy', ic: '⛅', r: 25 },
      { d: 'Thứ 2', dEn: 'Mon', hi: -1, lo: -7, c: 'Tuyết dày', cEn: 'Heavy snow', ic: '🌨️', r: 85 },
    ],
  },
  ...[
    ['aomori', 'Aomori', '青森', 40.8246, 140.7406, 2],
    ['iwate', 'Iwate (Morioka)', '岩手・盛岡', 39.7036, 141.1527, 2],
    ['miyagi', 'Miyagi (Sendai)', '宮城・仙台', 38.2682, 140.8694, 7],
    ['akita', 'Akita', '秋田', 39.7186, 140.1024, 3],
    ['yamagata', 'Yamagata', '山形', 38.2404, 140.3633, 3],
    ['fukushima', 'Fukushima', '福島', 37.7503, 140.4676, 6],
    ['ibaraki', 'Ibaraki (Mito)', '茨城・水戸', 36.3418, 140.4468, 9],
    ['tochigi', 'Tochigi (Utsunomiya)', '栃木・宇都宮', 36.5658, 139.8836, 8],
    ['gunma', 'Gunma (Maebashi)', '群馬・前橋', 36.3911, 139.0608, 9],
    ['saitama', 'Saitama', '埼玉', 35.8617, 139.6455, 10],
    ['chiba', 'Chiba', '千葉', 35.6073, 140.1063, 11],
    ['kanagawa', 'Kanagawa (Yokohama)', '神奈川・横浜', 35.4437, 139.6380, 11],
    ['niigata', 'Niigata', '新潟', 37.9026, 139.0232, 6],
    ['toyama', 'Toyama', '富山', 36.6953, 137.2113, 6],
    ['ishikawa', 'Ishikawa (Kanazawa)', '石川・金沢', 36.5947, 136.6256, 7],
    ['fukui', 'Fukui', '福井', 36.0652, 136.2216, 7],
    ['yamanashi', 'Yamanashi (Kofu)', '山梨・甲府', 35.6642, 138.5684, 9],
    ['nagano', 'Nagano', '長野', 36.6513, 138.1810, 4],
    ['gifu', 'Gifu', '岐阜', 35.3912, 136.7223, 9],
    ['shizuoka', 'Shizuoka', '静岡', 34.9769, 138.3831, 12],
    ['mie', 'Mie (Tsu)', '三重・津', 34.7303, 136.5086, 10],
    ['shiga', 'Shiga (Otsu)', '滋賀・大津', 35.0045, 135.8686, 9],
    ['hyogo', 'Hyogo (Kobe)', '兵庫・神戸', 34.6901, 135.1955, 11],
    ['nara', 'Nara', '奈良', 34.6851, 135.8048, 9],
    ['wakayama', 'Wakayama', '和歌山', 34.2260, 135.1675, 12],
    ['tottori', 'Tottori', '鳥取', 35.5011, 134.2351, 8],
    ['shimane', 'Shimane (Matsue)', '島根・松江', 35.4723, 133.0505, 8],
    ['okayama', 'Okayama', '岡山', 34.6618, 133.9344, 10],
    ['hiroshima', 'Hiroshima', '広島', 34.3963, 132.4594, 11],
    ['yamaguchi', 'Yamaguchi', '山口', 34.1859, 131.4714, 10],
    ['tokushima', 'Tokushima', '徳島', 34.0658, 134.5593, 11],
    ['kagawa', 'Kagawa (Takamatsu)', '香川・高松', 34.3401, 134.0434, 11],
    ['ehime', 'Ehime (Matsuyama)', '愛媛・松山', 33.8416, 132.7657, 12],
    ['kochi', 'Kochi', '高知', 33.5597, 133.5311, 13],
    ['saga', 'Saga', '佐賀', 33.2494, 130.2988, 11],
    ['nagasaki', 'Nagasaki', '長崎', 32.7503, 129.8777, 12],
    ['kumamoto', 'Kumamoto', '熊本', 32.7898, 130.7417, 11],
    ['oita', 'Oita', '大分', 33.2382, 131.6126, 11],
    ['miyazaki', 'Miyazaki', '宮崎', 31.9111, 131.4239, 13],
    ['kagoshima', 'Kagoshima', '鹿児島', 31.5602, 130.5581, 14],
    ['okinawa', 'Okinawa (Naha)', '沖縄・那覇', 26.2124, 127.6809, 21],
  ].map(([id, name, jp, lat, lng, temp]) => ({
    id,
    name,
    jp,
    nameJa: jp,
    lat,
    lng,
    temp,
    feels: temp - 1,
    cond: 'Ít mây (dữ liệu dự phòng)',
    condEn: 'Partly cloudy (offline est.)',
    icon: '⛅',
    humidity: 55,
    wind: '10 km/h',
    uv: 'Thấp (2)',
    uvEn: 'Low (2)',
    pollen: 'Thấp',
    pollenEn: 'Low',
    laundry: 'Phơi tốt ngoài trời (10–15h)',
    laundryEn: 'Good drying (10:00–15:00)',
    umbrella: 'Không cần mang ô',
    umbrellaEn: 'No umbrella needed',
    hourly: [temp - 2, temp - 1, temp, temp + 2, temp + 3, temp + 1, temp, temp - 1],
    hours: ['07h', '09h', '11h', '13h', '15h', '17h', '19h', '21h'],
    daily: [
      { d: 'Hôm nay', dEn: 'Today', hi: temp + 3, lo: temp - 3, c: 'Ít mây', cEn: 'Partly cloudy', ic: '⛅', r: 20 },
      { d: 'Thứ 4', dEn: 'Wed', hi: temp + 2, lo: temp - 3, c: 'Nắng nhẹ', cEn: 'Partly sunny', ic: '🌤️', r: 10 },
      { d: 'Thứ 5', dEn: 'Thu', hi: temp + 1, lo: temp - 2, c: 'Nhiều mây', cEn: 'Cloudy', ic: '☁️', r: 30 },
      { d: 'Thứ 6', dEn: 'Fri', hi: temp, lo: temp - 2, c: 'Mưa nhẹ', cEn: 'Light rain', ic: '🌧️', r: 60 },
      { d: 'Thứ 7', dEn: 'Sat', hi: temp + 2, lo: temp - 3, c: 'Nắng ráo', cEn: 'Clear & dry', ic: '☀️', r: 10 },
      { d: 'CN', dEn: 'Sun', hi: temp + 3, lo: temp - 2, c: 'Trời quang', cEn: 'Clear sky', ic: '☀️', r: 5 },
      { d: 'Thứ 2', dEn: 'Mon', hi: temp + 2, lo: temp - 2, c: 'Ít mây', cEn: 'Partly cloudy', ic: '⛅', r: 15 },
    ],
  })),
];

export const TRANSIT_STATIONS = [
  'Shinjuku', 'Shibuya', 'Tokyo', 'Akihabara', 'Ueno', 'Ikebukuro', 'Shinagawa',
  'Narita Airport', 'Haneda Airport',
  'Osaka', 'Osaka (Namba)', 'Shin-Osaka', 'Kyoto',
];

export const TRANSIT_HUBS = [
  { id: 'Shinjuku', region: 'tokyo', jp: '新宿' },
  { id: 'Shibuya', region: 'tokyo', jp: '渋谷' },
  { id: 'Tokyo', region: 'tokyo', jp: '東京' },
  { id: 'Akihabara', region: 'tokyo', jp: '秋葉原' },
  { id: 'Ueno', region: 'tokyo', jp: '上野' },
  { id: 'Ikebukuro', region: 'tokyo', jp: '池袋' },
  { id: 'Shinagawa', region: 'tokyo', jp: '品川' },
  { id: 'Narita Airport', region: 'airport', jp: '成田空港' },
  { id: 'Haneda Airport', region: 'airport', jp: '羽田空港' },
  { id: 'Osaka', region: 'osaka', jp: '大阪 (梅田)' },
  { id: 'Osaka (Namba)', region: 'osaka', jp: '難波' },
  { id: 'Shin-Osaka', region: 'osaka', jp: '新大阪' },
  { id: 'Kyoto', region: 'kyoto', jp: '京都' },
];

const TOKYO_PAIRS = {
  'Akihabara|Ikebukuro': [20, 210, 'JR Yamanote Line', 'Tokyo Metro Marunouchi / Yurakucho', 24, 210, 1],
  'Akihabara|Shibuya': [29, 210, 'JR Yamanote Line', 'Tokyo Metro Ginza Line (via Suehirocho)', 26, 210, 0],
  'Akihabara|Shinagawa': [18, 210, 'JR Keihin-Tohoku / Yamanote', 'Tokyo Metro + Toei Asakusa Line', 24, 280, 1],
  'Akihabara|Shinjuku': [16, 180, 'JR Chuo-Sobu Line', 'Toei Shinjuku Line (Iwamotocho)', 21, 220, 0],
  'Akihabara|Tokyo': [4, 150, 'JR Yamanote / Keihin-Tohoku', 'Tokyo Metro Ginza / Marunouchi', 12, 180, 1],
  'Akihabara|Ueno': [4, 150, 'JR Yamanote / Keihin-Tohoku', 'Tokyo Metro Hibiya Line', 7, 180, 0],
  'Ikebukuro|Shibuya': [16, 180, 'JR Yamanote / Shonan-Shinjuku', 'Tokyo Metro Fukutoshin Line (Express)', 12, 210, 0],
  'Ikebukuro|Shinagawa': [29, 260, 'JR Yamanote Line', 'Tokyo Metro Marunouchi + JR', 32, 340, 1],
  'Ikebukuro|Shinjuku': [9, 170, 'JR Yamanote / Saikyo Line', 'Tokyo Metro Fukutoshin / Marunouchi', 14, 210, 1],
  'Ikebukuro|Tokyo': [24, 210, 'JR Yamanote Line', 'Tokyo Metro Marunouchi Line', 17, 210, 0],
  'Ikebukuro|Ueno': [16, 180, 'JR Yamanote Line', 'Tokyo Metro Yurakucho + Ginza', 24, 210, 1],
  'Shibuya|Shinagawa': [12, 180, 'JR Yamanote Line', 'Tokyo Metro Ginza + Toei Asakusa', 24, 280, 1],
  'Shibuya|Shinjuku': [7, 170, 'JR Yamanote / Shonan-Shinjuku', 'Tokyo Metro Fukutoshin Line', 11, 180, 1],
  'Shibuya|Tokyo': [24, 210, 'JR Yamanote Line', 'Tokyo Metro Ginza / Marunouchi', 20, 210, 1],
  'Shibuya|Ueno': [29, 210, 'JR Yamanote Line', 'Tokyo Metro Ginza Line', 27, 250, 0],
  'Shinagawa|Shinjuku': [19, 210, 'JR Yamanote Line', 'Toei Asakusa + Oedo Line', 27, 280, 1],
  'Shinagawa|Tokyo': [10, 180, 'JR Tokaido / Ueno-Tokyo Line', 'JR Yamanote / Keihin-Tohoku', 12, 180, 0],
  'Shinagawa|Ueno': [15, 180, 'JR Ueno-Tokyo Line', 'JR Yamanote Line', 20, 180, 0],
  'Shinjuku|Tokyo': [14, 210, 'JR Chuo Rapid Line', 'Tokyo Metro Marunouchi Line', 19, 210, 0],
  'Shinjuku|Ueno': [25, 210, 'JR Yamanote Line', 'JR Chuo + Ginza / Ueno-Tokyo', 26, 210, 1],
  'Tokyo|Ueno': [7, 170, 'JR Ueno-Tokyo / Yamanote', 'Tokyo Metro Ginza Line', 14, 180, 1],
};

const TAG_VI = {
  fastest: 'Nhanh nhất',
  cheapest: 'Tiết kiệm',
  convenient: 'Tiện lợi nhất',
  lessCrowded: 'Ít đông hơn',
};

export function calcTransitRoutes(from, to) {
  if (!from || !to || from === to) return { same: true, routes: [] };

  const tokyoSet = new Set(['Shinjuku', 'Shibuya', 'Tokyo', 'Akihabara', 'Ueno', 'Ikebukuro', 'Shinagawa']);
  const osakaSet = new Set(['Osaka', 'Osaka (Namba)', 'Shin-Osaka']);
  const isKyoto = (s) => s === 'Kyoto';
  const isKansai = (s) => osakaSet.has(s) || isKyoto(s);
  const isHaneda = (s) => s === 'Haneda Airport';
  const isNarita = (s) => s === 'Narita Airport';
  const isAirport = (s) => isHaneda(s) || isNarita(s);

  const pair = (a, b) => (from === a && to === b) || (from === b && to === a);
  const make = (tagKey, line, mins, fare, transfers) => ({
    tagKey, tag: TAG_VI[tagKey] || tagKey, line, mins, fare, transfers,
  });

  // 1. Narita <-> Haneda Airport
  if (isAirport(from) && isAirport(to)) {
    return {
      routes: [
        make('convenient', 'Airport Limousine Bus (Direct)', 90, 3200, 0),
        make('cheapest', 'Keisei Access Express / Asakusa / Keikyu Direct', 105, 1800, 0),
      ],
    };
  }

  // 2. Within Osaka hubs
  if (osakaSet.has(from) && osakaSet.has(to)) {
    if (pair('Osaka', 'Shin-Osaka')) {
      return {
        routes: [
          make('fastest', 'JR Kyoto Line', 4, 180, 0),
          make('lessCrowded', 'Osaka Metro Midosuji Line (Umeda – Shin-Osaka)', 6, 240, 0),
        ],
      };
    }
    if (pair('Osaka', 'Osaka (Namba)')) {
      return {
        routes: [
          make('fastest', 'Osaka Metro Midosuji Line (Umeda – Namba)', 9, 240, 0),
          make('cheapest', 'Osaka Metro Yotsubashi Line', 12, 240, 0),
        ],
      };
    }
    return {
      routes: [
        make('fastest', 'Osaka Metro Midosuji Line', 15, 290, 0),
        make('lessCrowded', 'JR Kyoto Line + Midosuji (via Umeda)', 20, 420, 1),
      ],
    };
  }

  // 3. Osaka <-> Kyoto (realistic Kansai routes, NOT Tokyo Shinkansen!)
  if ((osakaSet.has(from) && isKyoto(to)) || (isKyoto(from) && osakaSet.has(to))) {
    const other = osakaSet.has(from) ? from : to;
    if (other === 'Shin-Osaka') {
      return {
        routes: [
          make('fastest', 'Tokaido Shinkansen (Shin-Osaka – Kyoto)', 14, 1450, 0),
          make('cheapest', 'JR Special Rapid (新快速)', 24, 580, 0),
        ],
      };
    }
    if (other === 'Osaka (Namba)') {
      return {
        routes: [
          make('fastest', 'Midosuji Line + Tokaido Shinkansen (via Shin-Osaka)', 34, 1740, 1),
          make('cheapest', 'Midosuji + JR Special Rapid (via Osaka)', 42, 820, 1),
          make('lessCrowded', 'Osaka Metro + Hankyu Kyoto Line (via Umeda)', 54, 650, 1),
        ],
      };
    }
    return {
      routes: [
        make('fastest', 'JR Special Rapid (新快速)', 29, 580, 0),
        make('convenient', 'JR Kyoto + Tokaido Shinkansen (via Shin-Osaka)', 24, 1630, 1),
        make('cheapest', 'Hankyu Kyoto Line (Umeda – Kawaramachi)', 43, 410, 0),
      ],
    };
  }

  // 4. Haneda Airport <-> Tokyo stations
  if ((isHaneda(from) && tokyoSet.has(to)) || (isHaneda(to) && tokyoSet.has(from))) {
    const city = tokyoSet.has(from) ? from : to;
    const hndTable = {
      Shinagawa: [make('fastest', 'Keikyu Airport Express', 15, 330, 0), make('lessCrowded', 'Tokyo Monorail + JR Yamanote (via Hamamatsucho)', 29, 660, 1)],
      Tokyo: [make('fastest', 'Keikyu + JR Yamanote (via Shinagawa)', 28, 520, 1), make('convenient', 'Tokyo Monorail + JR (via Hamamatsucho)', 30, 660, 1)],
      Shinjuku: [make('fastest', 'Keikyu + JR Yamanote (via Shinagawa)', 35, 550, 1), make('convenient', 'Airport Limousine Bus', 45, 1400, 0)],
      Shibuya: [make('fastest', 'Keikyu + JR Yamanote (via Shinagawa)', 31, 520, 1), make('convenient', 'Airport Limousine Bus', 42, 1400, 0)],
      Ueno: [make('fastest', 'Keikyu + JR Keihin-Tohoku (via Shinagawa)', 35, 560, 1), make('cheapest', 'Tokyo Monorail + JR Yamanote', 38, 680, 1)],
      Akihabara: [make('fastest', 'Keikyu + JR Keihin-Tohoku (via Shinagawa)', 33, 550, 1), make('cheapest', 'Tokyo Monorail + JR Yamanote', 36, 660, 1)],
      Ikebukuro: [make('fastest', 'Keikyu + JR Yamanote (via Shinagawa)', 44, 610, 1), make('convenient', 'Airport Limousine Bus', 55, 1400, 0)],
    };
    return { routes: hndTable[city] };
  }

  // 5. Narita Airport <-> Tokyo stations
  if ((isNarita(from) && tokyoSet.has(to)) || (isNarita(to) && tokyoSet.has(from))) {
    const city = tokyoSet.has(from) ? from : to;
    const nrtTable = {
      Ueno: [make('fastest', 'Keisei Skyliner (Direct)', 41, 2580, 0), make('cheapest', 'Keisei Main / Access Express', 68, 1330, 0)],
      Tokyo: [make('fastest', "Narita Express (N'EX Direct)", 53, 3070, 0), make('cheapest', 'TYO-NRT Highway Bus', 65, 1500, 0)],
      Shinagawa: [make('fastest', "Narita Express (N'EX Direct)", 68, 3190, 0), make('cheapest', 'Keisei Access Express + Toei Asakusa', 82, 1580, 1)],
      Shinjuku: [make('fastest', 'Keisei Skyliner + JR Yamanote (via Nippori)', 62, 2790, 1), make('convenient', "Narita Express (N'EX Direct)", 85, 3250, 0)],
      Shibuya: [make('fastest', 'Keisei Skyliner + JR Yamanote (via Nippori)', 66, 2790, 1), make('convenient', "Narita Express (N'EX Direct)", 76, 3250, 0)],
      Akihabara: [make('fastest', 'Keisei Skyliner + JR Yamanote (via Ueno)', 52, 2740, 1), make('cheapest', 'Keisei Access Express + JR (via Ueno)', 76, 1490, 1)],
      Ikebukuro: [make('fastest', 'Keisei Skyliner + JR Yamanote (via Nippori)', 56, 2750, 1), make('cheapest', 'Keisei Access Express + JR (via Nippori)', 84, 1490, 1)],
    };
    return { routes: nrtTable[city] };
  }

  // 6. Airport <-> Kansai (via Tokaido Shinkansen transfer)
  if ((isAirport(from) && isKansai(to)) || (isAirport(to) && isKansai(from))) {
    const air = isAirport(from) ? from : to;
    const kansai = isKansai(from) ? from : to;
    const destLabel = kansai === 'Kyoto' ? 'Kyoto' : 'Shin-Osaka';
    const shinkMins = kansai === 'Kyoto' ? 135 : 145;
    const shinkFare = kansai === 'Kyoto' ? 14170 : 14720;
    if (air === 'Haneda Airport') {
      const localExtra = kansai === 'Osaka (Namba)' ? 290 : kansai === 'Osaka' ? 180 : 0;
      return {
        routes: [
          make('fastest', `Keikyu (Shinagawa) + Shinkansen Nozomi → ${destLabel}`, 17 + shinkMins + (localExtra ? 15 : 0), 330 + shinkFare + localExtra, localExtra ? 2 : 1),
          make('cheapest', 'Keikyu + Willer Express Night Bus', 540, 5200, 1),
        ],
      };
    }
    const localExtra = kansai === 'Osaka (Namba)' ? 290 : kansai === 'Osaka' ? 180 : 0;
    return {
      routes: [
        make('fastest', `N'EX (Tokyo) + Shinkansen Nozomi → ${destLabel}`, 60 + shinkMins + (localExtra ? 15 : 0), 3070 + shinkFare + localExtra, localExtra ? 2 : 1),
        make('cheapest', 'TYO-NRT Bus + Willer Express Night Bus', 575, 6300, 1),
      ],
    };
  }

  // 7. Tokyo area <-> Osaka / Kyoto
  if ((tokyoSet.has(from) && isKansai(to)) || (tokyoSet.has(to) && isKansai(from))) {
    const kansai = isKansai(from) ? from : to;
    if (kansai === 'Kyoto') {
      return {
        routes: [
          make('fastest', 'Tokaido Shinkansen (Nozomi)', 135, 14170, 0),
          make('cheapest', 'Willer Express Night Bus', 465, 4600, 0),
        ],
      };
    }
    const extraFare = kansai === 'Osaka (Namba)' ? 290 : 0;
    const extraMin = kansai === 'Osaka (Namba)' ? 15 : kansai === 'Osaka' ? 8 : 0;
    const xfers = kansai === 'Shin-Osaka' ? 0 : 1;
    return {
      routes: [
        make('fastest', 'Tokaido Shinkansen (Nozomi)', 145 + extraMin, 14720 + extraFare, xfers),
        make('cheapest', 'Willer Express Night Bus', 480, 4800, 0),
      ],
    };
  }

  // 8. Tokyo intra-city routes
  const key = [from, to].sort().join('|');
  const t = TOKYO_PAIRS[key];
  if (t) {
    return {
      routes: [
        make('fastest', t[2], t[0], t[1], 0),
        make('lessCrowded', t[3], t[4], t[5], t[6]),
      ],
    };
  }

  return {
    routes: [
      make('fastest', 'JR / Shinkansen Express', 45, 980, 1),
      make('cheapest', 'Local Rail / Metro', 60, 580, 1),
    ],
  };
}

export const TRANSIT_LINES = [
  { name: 'JR Yamanote Line', jp: '山手線', color: '#80C241', statusKey: 'normal', status: 'Bình thường', statusEn: 'Normal', note: 'Tần suất 3–5 phút/chuyến', noteEn: 'Every 3–5 mins' },
  { name: 'JR Chuo Rapid Line', jp: '中央線快速', color: '#F15A22', statusKey: 'delay', status: 'Chậm nhẹ 4 phút', statusEn: 'Minor delay (4 min)', note: 'Kiểm tra an toàn cửa tàu tại Mitaka', noteEn: 'Door safety check at Mitaka' },
  { name: 'Tokyo Metro Ginza', jp: '銀座線', color: '#FF9500', statusKey: 'normal', status: 'Bình thường', statusEn: 'Normal', note: 'Kết nối Asakusa – Shibuya', noteEn: 'Asakusa – Shibuya operating normally' },
  { name: 'Tokaido Shinkansen', jp: '東海道新幹線', color: '#005BAC', statusKey: 'normal', status: 'Bình thường', statusEn: 'Normal', note: 'Nozomi hoạt động đúng giờ', noteEn: 'Nozomi running on schedule' },
  { name: "Narita Express (N'EX)", jp: '成田エクスプレス', color: '#C43A2B', statusKey: 'normal', status: 'Bình thường', statusEn: 'Normal', note: 'Đặt trước ghế ngồi qua JR-EAST', noteEn: 'Reserve seats via JR-EAST' },
  { name: 'Osaka Loop Line', jp: '大阪環状線', color: '#E60012', statusKey: 'normal', status: 'Bình thường', statusEn: 'Normal', note: 'Đúng giờ toàn tuyến', noteEn: 'On time along entire loop' },
];

export const FX_CURRENCIES = [
  { code: 'JPY', symbol: '¥', name: 'Yên Nhật', nameEn: 'Japanese Yen', decimals: 0 },
  { code: 'VND', symbol: '₫', name: 'Đồng Việt Nam', nameEn: 'Vietnamese Dong', decimals: 0 },
  { code: 'USD', symbol: '$', name: 'Đô la Mỹ', nameEn: 'US Dollar', decimals: 2 },
  { code: 'EUR', symbol: '€', name: 'Euro', nameEn: 'Euro', decimals: 2 },
  { code: 'CNY', symbol: '¥', name: 'Nhân dân tệ', nameEn: 'Chinese Yuan', decimals: 2 },
  { code: 'KRW', symbol: '₩', name: 'Won Hàn Quốc', nameEn: 'Korean Won', decimals: 0 },
  { code: 'PHP', symbol: '₱', name: 'Peso Philippines', nameEn: 'Philippine Peso', decimals: 2 },
  { code: 'NPR', symbol: 'Rs', name: 'Rupee Nepal', nameEn: 'Nepalese Rupee', decimals: 2 },
  { code: 'IDR', symbol: 'Rp', name: 'Rupiah Indonesia', nameEn: 'Indonesian Rupiah', decimals: 0 },
  { code: 'MMK', symbol: 'K', name: 'Kyat Myanmar', nameEn: 'Myanmar Kyat', decimals: 0 },
  { code: 'BRL', symbol: 'R$', name: 'Real Brazil', nameEn: 'Brazilian Real', decimals: 2 },
];

export const FX_BASE_RATES = {
  JPY_VND: 168.5,
  JPY_USD: 0.00648,
  JPY_EUR: 0.00602,
  JPY_CNY: 0.047,
  JPY_KRW: 9.15,
  JPY_PHP: 0.375,
  JPY_NPR: 0.875,
  JPY_IDR: 104.5,
  JPY_MMK: 13.6,
  JPY_BRL: 0.037,
};

export const FX_PROVIDERS = [
  {
    name: 'Wise Japan', feeYen: 380, rateBoost: 0.0, spreadPct: 0,
    speed: '10 phút – 2 giờ', speedEn: '10 min – 2 hours',
    note: 'Tỷ giá thực giữa thị trường', noteEn: 'Real mid-market exchange rate',
    currencies: ['VND', 'USD', 'EUR', 'CNY', 'KRW', 'PHP', 'NPR', 'IDR', 'BRL'],
  },
  {
    name: 'Smiles Mobile Remittance', feeYen: 450, rateBoost: -0.4, spreadPct: 0.24,
    speed: '15 phút', speedEn: '15 min',
    note: 'App đa ngôn ngữ, hay có coupon', noteEn: 'Multilingual mobile app with frequent coupons',
    currencies: ['VND', 'PHP', 'IDR', 'NPR', 'MMK', 'USD'],
  },
  {
    name: 'SBI Remit', feeYen: 460, rateBoost: -0.5, spreadPct: 0.30,
    speed: '30 phút', speedEn: '30 min',
    note: 'Rút tiền mặt hoặc chuyển khoản ngân hàng', noteEn: 'Cash pickup or direct bank transfer',
    currencies: ['VND', 'USD', 'CNY', 'KRW', 'PHP', 'NPR', 'IDR', 'MMK', 'BRL'],
  },
  {
    name: 'DCOM Money Express', feeYen: 500, rateBoost: -0.3, spreadPct: 0.18,
    speed: '10–30 phút', speedEn: '10–30 min',
    note: 'Phổ biến cộng đồng Việt & Đông Nam Á tại Nhật', noteEn: 'Popular with Vietnamese & Southeast Asian residents',
    currencies: ['VND', 'PHP', 'IDR', 'NPR', 'MMK', 'BRL'],
  },
  {
    name: 'Yucho / Ngân hàng truyền thống', feeYen: 2500, rateBoost: -2.2, spreadPct: 1.30,
    speed: '1–3 ngày làm việc', speedEn: '1–3 business days',
    note: 'Phí cao, thủ tục tại quầy', noteEn: 'Higher fees and in-branch paperwork',
    currencies: ['VND', 'USD', 'EUR', 'CNY', 'KRW', 'PHP', 'NPR', 'IDR', 'MMK', 'BRL'],
  },
];

export const FX_HISTORY_30D = [164.2, 164.8, 165.1, 164.5, 165.7, 166.2, 165.9, 166.5, 167.0, 166.4, 167.2, 167.8, 167.5, 166.9, 167.3, 168.0, 168.4, 167.9, 168.1, 168.8, 168.3, 167.7, 168.2, 168.5];

export const HOLIDAYS_JP = [
  // 2026 (18 holidays)
  { date: '2026-01-01', name: 'Tết Dương lịch', nameEn: "New Year's Day", jp: '元日', group: 'Năm mới', note: 'Hầu hết công ty, ngân hàng nghỉ từ 29/12–3/1', noteEn: 'Most offices and banks close Dec 29 – Jan 3' },
  { date: '2026-01-12', name: 'Ngày Lễ Thành nhân', nameEn: 'Coming of Age Day', jp: '成人の日', group: 'Thường niên', note: 'Lễ dành cho người đủ tuổi trưởng thành', noteEn: 'Ceremony celebrating newly turned 20-year-olds' },
  { date: '2026-02-11', name: 'Ngày Quốc khánh (Lập quốc)', nameEn: 'National Foundation Day', jp: '建国記念の日', group: 'Thường niên', note: 'Cơ quan hành chính đóng cửa', noteEn: 'Government offices closed nationwide' },
  { date: '2026-02-23', name: 'Sinh nhật Nhật hoàng', nameEn: "Emperor's Birthday", jp: '天皇誕生日', group: 'Thường niên', note: 'Tàu đông khu vực Hoàng cung Tokyo', noteEn: 'Crowds expected around Tokyo Imperial Palace' },
  { date: '2026-03-20', name: 'Ngày Xuân phân', nameEn: 'Vernal Equinox Day', jp: '春分の日', group: 'Thường niên', note: 'Dịp tảo mộ mùa xuân (Ohigan)', noteEn: 'Traditional spring grave visits (Ohigan)' },
  { date: '2026-04-29', name: 'Ngày Showa', nameEn: 'Showa Day', jp: '昭和の日', group: 'Golden Week', note: 'Mở đầu Tuần lễ Vàng', noteEn: 'Start of Golden Week holiday period' },
  { date: '2026-05-03', name: 'Ngày Hiến pháp', nameEn: 'Constitution Memorial Day', jp: '憲法記念日', group: 'Golden Week', note: 'Cao điểm du lịch nội địa', noteEn: 'Peak domestic travel season' },
  { date: '2026-05-04', name: 'Ngày Xanh', nameEn: 'Greenery Day', jp: 'みどりの日', group: 'Golden Week', note: 'Một số công viên miễn phí vào cửa', noteEn: 'Free admission at select public gardens' },
  { date: '2026-05-05', name: 'Ngày Thiếu nhi', nameEn: "Children's Day", jp: 'こどもの日', group: 'Golden Week', note: 'Treo cờ cá chép Koinobori', noteEn: 'Families fly carp streamers (koinobori)' },
  { date: '2026-05-06', name: 'Nghỉ bù', nameEn: 'Substitute Holiday', jp: '振替休日', group: 'Golden Week', note: 'Nghỉ bù cho ngày 3/5 rơi vào Chủ nhật', noteEn: 'Observed for May 3 falling on Sunday' },
  { date: '2026-07-20', name: 'Ngày của Biển', nameEn: 'Marine Day', jp: '海の日', group: 'Mùa hè', note: 'Kỳ nghỉ 3 ngày liên tiếp giữa tháng 7', noteEn: '3-day weekend in mid-July' },
  { date: '2026-08-11', name: 'Ngày của Núi', nameEn: 'Mountain Day', jp: '山の日', group: 'Obon', note: 'Sát tuần lễ Obon (13–16/8)', noteEn: 'Precedes Obon summer travel (Aug 13–16)' },
  { date: '2026-09-21', name: 'Ngày Kính lão', nameEn: 'Respect for the Aged Day', jp: '敬老の日', group: 'Silver Week', note: 'Nghỉ liên tiếp 5 ngày (Silver Week)', noteEn: 'Forms a 5-day Silver Week break' },
  { date: '2026-09-22', name: 'Ngày nghỉ công dân', nameEn: "Citizens' Holiday", jp: '国民の休日', group: 'Silver Week', note: 'Kẹp giữa Kính lão & Thu phân', noteEn: 'Sandwiched between two national holidays' },
  { date: '2026-09-23', name: 'Ngày Thu phân', nameEn: 'Autumnal Equinox Day', jp: '秋分の日', group: 'Silver Week', note: 'Kết thúc kỳ nghỉ dài tháng 9', noteEn: 'Final day of September Silver Week' },
  { date: '2026-10-12', name: 'Ngày Thể thao', nameEn: 'Sports Day', jp: 'スポーツの日', group: 'Mùa thu', note: 'Nhiều trường học tổ chức hội thao', noteEn: 'School sports festivals across Japan' },
  { date: '2026-11-03', name: 'Ngày Văn hóa', nameEn: 'Culture Day', jp: '文化の日', group: 'Mùa thu', note: 'Nhiều bảo tàng mở cửa miễn phí', noteEn: 'Many national museums offer free entry' },
  { date: '2026-11-23', name: 'Ngày Cảm tạ Lao động', nameEn: 'Labor Thanksgiving Day', jp: '勤労感謝の日', group: 'Mùa thu', note: 'Ngân hàng & bưu điện quầy giao dịch nghỉ', noteEn: 'Bank and post office counters closed' },

  // 2027 (17 holidays)
  { date: '2027-01-01', name: 'Tết Dương lịch', nameEn: "New Year's Day", jp: '元日', group: 'Năm mới', note: 'Đi lễ chùa đầu năm Hatsumode', noteEn: 'Traditional first shrine visit (hatsumode)' },
  { date: '2027-01-11', name: 'Ngày Lễ Thành nhân', nameEn: 'Coming of Age Day', jp: '成人の日', group: 'Thường niên', note: 'Thứ 2 tuần thứ 2 tháng 1', noteEn: 'Second Monday of January' },
  { date: '2027-02-11', name: 'Ngày Quốc khánh (Lập quốc)', nameEn: 'National Foundation Day', jp: '建国記念の日', group: 'Thường niên', note: 'Cơ quan hành chính đóng cửa', noteEn: 'Government offices closed nationwide' },
  { date: '2027-02-23', name: 'Sinh nhật Nhật hoàng', nameEn: "Emperor's Birthday", jp: '天皇誕生日', group: 'Thường niên', note: 'Các ngân hàng quầy giao dịch nghỉ', noteEn: 'Bank counters closed nationwide' },
  { date: '2027-03-21', name: 'Ngày Xuân phân', nameEn: 'Vernal Equinox Day', jp: '春分の日', group: 'Thường niên', note: 'Rơi vào Chủ nhật nên có nghỉ bù thứ 2', noteEn: 'Falls on Sunday; substitute holiday on Mon Mar 22' },
  { date: '2027-03-22', name: 'Nghỉ bù', nameEn: 'Substitute Holiday', jp: '振替休日', group: 'Thường niên', note: 'Nghỉ bù cho Ngày Xuân phân (21/3)', noteEn: 'Observed for Vernal Equinox Day falling on Sunday' },
  { date: '2027-04-29', name: 'Ngày Showa', nameEn: 'Showa Day', jp: '昭和の日', group: 'Golden Week', note: 'Mở đầu Tuần lễ Vàng 2027', noteEn: 'Opening day of Golden Week 2027' },
  { date: '2027-05-03', name: 'Ngày Hiến pháp', nameEn: 'Constitution Memorial Day', jp: '憲法記念日', group: 'Golden Week', note: 'Kỳ nghỉ liên tiếp 3–5/5', noteEn: 'Consecutive holiday run May 3–5' },
  { date: '2027-05-04', name: 'Ngày Xanh', nameEn: 'Greenery Day', jp: 'みどりの日', group: 'Golden Week', note: 'Tôn vinh thiên nhiên & môi trường', noteEn: 'Celebrates nature and parks' },
  { date: '2027-05-05', name: 'Ngày Thiếu nhi', nameEn: "Children's Day", jp: 'こどもの日', group: 'Golden Week', note: 'Kết thúc Golden Week 2027', noteEn: 'Final day of Golden Week 2027' },
  { date: '2027-07-19', name: 'Ngày của Biển', nameEn: 'Marine Day', jp: '海の日', group: 'Mùa hè', note: 'Thứ 2 tuần thứ 3 tháng 7', noteEn: 'Third Monday of July' },
  { date: '2027-08-11', name: 'Ngày của Núi', nameEn: 'Mountain Day', jp: '山の日', group: 'Obon', note: 'Cao điểm đặt vé Shinkansen dịp Obon', noteEn: 'Book Shinkansen early ahead of Obon' },
  { date: '2027-09-20', name: 'Ngày Kính lão', nameEn: 'Respect for the Aged Day', jp: '敬老の日', group: 'Mùa thu', note: 'Nghỉ 3 ngày liên tiếp (18–20/9)', noteEn: '3-day weekend (Sep 18–20)' },
  { date: '2027-09-23', name: 'Ngày Thu phân', nameEn: 'Autumnal Equinox Day', jp: '秋分の日', group: 'Mùa thu', note: 'Lễ tảo mộ mùa thu Ohigan', noteEn: 'Autumn equinox and Ohigan observance' },
  { date: '2027-10-11', name: 'Ngày Thể thao', nameEn: 'Sports Day', jp: 'スポーツの日', group: 'Mùa thu', note: 'Thứ 2 tuần thứ 2 tháng 10', noteEn: 'Second Monday of October' },
  { date: '2027-11-03', name: 'Ngày Văn hóa', nameEn: 'Culture Day', jp: '文化の日', group: 'Mùa thu', note: 'Lễ trao huân chương văn hóa quốc gia', noteEn: 'Cultural events and museum open days' },
  { date: '2027-11-23', name: 'Ngày Cảm tạ Lao động', nameEn: 'Labor Thanksgiving Day', jp: '勤労感謝の日', group: 'Mùa thu', note: 'Ngày lễ quốc gia cuối cùng của năm', noteEn: 'Final national holiday of the year' },

  // 2028 (16 holidays)
  { date: '2028-01-01', name: 'Tết Dương lịch', nameEn: "New Year's Day", jp: '元日', group: 'Năm mới', note: 'Rơi vào Thứ 7, nghỉ Tết theo lịch công ty', noteEn: 'Falls on Saturday; company holidays vary' },
  { date: '2028-01-10', name: 'Ngày Lễ Thành nhân', nameEn: 'Coming of Age Day', jp: '成人の日', group: 'Thường niên', note: 'Thứ 2 tuần thứ 2 tháng 1', noteEn: 'Second Monday of January' },
  { date: '2028-02-11', name: 'Ngày Quốc khánh (Lập quốc)', nameEn: 'National Foundation Day', jp: '建国記念の日', group: 'Thường niên', note: 'Nghỉ 3 ngày liên tiếp (Thứ 6–CN)', noteEn: '3-day weekend (Fri–Sun)' },
  { date: '2028-02-23', name: 'Sinh nhật Nhật hoàng', nameEn: "Emperor's Birthday", jp: '天皇誕生日', group: 'Thường niên', note: 'Cơ quan hành chính và ngân hàng nghỉ', noteEn: 'City halls and bank counters closed' },
  { date: '2028-03-20', name: 'Ngày Xuân phân', nameEn: 'Vernal Equinox Day', jp: '春分の日', group: 'Thường niên', note: 'Năm nhuận 2028, rơi vào Thứ 2', noteEn: 'Leap year 2028 equinox on Monday' },
  { date: '2028-04-29', name: 'Ngày Showa', nameEn: 'Showa Day', jp: '昭和の日', group: 'Golden Week', note: 'Mở đầu Tuần lễ Vàng (rơi vào Thứ 7)', noteEn: 'Starts Golden Week (Saturday)' },
  { date: '2028-05-03', name: 'Ngày Hiến pháp', nameEn: 'Constitution Memorial Day', jp: '憲法記念日', group: 'Golden Week', note: 'Cao điểm đi lại toàn quốc', noteEn: 'Peak nationwide highway & rail traffic' },
  { date: '2028-05-04', name: 'Ngày Xanh', nameEn: 'Greenery Day', jp: 'みどりの日', group: 'Golden Week', note: 'Nhiều công viên quốc gia mở miễn phí', noteEn: 'Free entry at select national parks' },
  { date: '2028-05-05', name: 'Ngày Thiếu nhi', nameEn: "Children's Day", jp: 'こどもの日', group: 'Golden Week', note: 'Nối liền cuối tuần 5–7/5', noteEn: 'Connects with the May 6–7 weekend' },
  { date: '2028-07-17', name: 'Ngày của Biển', nameEn: 'Marine Day', jp: '海の日', group: 'Mùa hè', note: 'Thứ 2 tuần thứ 3 tháng 7', noteEn: 'Third Monday of July' },
  { date: '2028-08-11', name: 'Ngày của Núi', nameEn: 'Mountain Day', jp: '山の日', group: 'Obon', note: 'Nối liền cuối tuần trước Obon', noteEn: 'Friday long weekend heading into Obon' },
  { date: '2028-09-18', name: 'Ngày Kính lão', nameEn: 'Respect for the Aged Day', jp: '敬老の日', group: 'Mùa thu', note: 'Nghỉ 3 ngày liên tiếp (16–18/9)', noteEn: '3-day weekend (Sep 16–18)' },
  { date: '2028-09-22', name: 'Ngày Thu phân', nameEn: 'Autumnal Equinox Day', jp: '秋分の日', group: 'Mùa thu', note: 'Nghỉ 3 ngày liên tiếp (Thứ 6–CN)', noteEn: '3-day weekend (Fri–Sun)' },
  { date: '2028-10-09', name: 'Ngày Thể thao', nameEn: 'Sports Day', jp: 'スポーツの日', group: 'Mùa thu', note: 'Thứ 2 tuần thứ 2 tháng 10', noteEn: 'Second Monday of October' },
  { date: '2028-11-03', name: 'Ngày Văn hóa', nameEn: 'Culture Day', jp: '文化の日', group: 'Mùa thu', note: 'Nghỉ 3 ngày liên tiếp (Thứ 6–CN)', noteEn: '3-day weekend (Fri–Sun)' },
  { date: '2028-11-23', name: 'Ngày Cảm tạ Lao động', nameEn: 'Labor Thanksgiving Day', jp: '勤労感謝の日', group: 'Mùa thu', note: 'Cơ quan hành chính đóng cửa', noteEn: 'Public offices and banks closed' },
];

export const TRASH_WARDS = [
  {
    ward: 'Shinjuku-ku (新宿区)',
    wardEn: 'Shinjuku Ward, Tokyo (新宿区)',
    schedule: {
      'Thứ 2': ['Rác cháy được (燃やすごみ)'],
      'Thứ 3': ['Tái chế (資源: giấy, chai thủy tinh, lon)'],
      'Thứ 4': ['Nhựa / Bao bì (プラスチック)'],
      'Thứ 5': ['Rác cháy được (燃やすごみ)'],
      'Thứ 6': ['Kim loại / Gốm sứ (tuần 1 & 3)'],
      'Thứ 7': ['Nghỉ thu gom'],
      'CN': ['Nghỉ thu gom'],
    },
    scheduleEn: {
      'Thứ 2': ['Burnable (燃やすごみ)'],
      'Thứ 3': ['Recyclables (資源: paper, glass, cans)'],
      'Thứ 4': ['Plastics / Packaging (プラスチック)'],
      'Thứ 5': ['Burnable (燃やすごみ)'],
      'Thứ 6': ['Metal / Ceramics (1st & 3rd week)'],
      'Thứ 7': ['No collection'],
      'CN': ['No collection'],
    },
    time: 'Trước 08:00 sáng cùng ngày',
    timeEn: 'Before 08:00 on collection morning',
    bagRule: 'Dùng túi trong suốt hoặc bán trong suốt nhìn thấy bên trong.',
    bagRuleEn: 'Use clear or translucent bags so contents are visible.',
  },
  {
    ward: 'Shibuya-ku (渋谷区)',
    wardEn: 'Shibuya Ward, Tokyo (渋谷区)',
    schedule: {
      'Thứ 2': ['Rác cháy được (可燃)'],
      'Thứ 3': ['Rác không cháy (tuần 2 & 4)'],
      'Thứ 4': ['Tái chế: chai PET, lon, giấy báo'],
      'Thứ 5': ['Rác cháy được (可燃)'],
      'Thứ 6': ['Không có / Tái chế tùy khu'],
      'Thứ 7': ['Nghỉ thu gom'],
      'CN': ['Nghỉ thu gom'],
    },
    scheduleEn: {
      'Thứ 2': ['Burnable (可燃)'],
      'Thứ 3': ['Non-burnable (2nd & 4th week)'],
      'Thứ 4': ['Recyclables: PET, cans, newspapers'],
      'Thứ 5': ['Burnable (可燃)'],
      'Thứ 6': ['None / area-dependent recyclables'],
      'Thứ 7': ['No collection'],
      'CN': ['No collection'],
    },
    time: 'Trước 08:00 sáng (không để qua đêm)',
    timeEn: 'Before 08:00 AM (do not leave overnight)',
    bagRule: 'Túi có dán nhãn chữ rõ ràng hoặc túi có tay cầm trong suốt.',
    bagRuleEn: 'Use clearly visible clear/translucent bags with handles tied.',
  },
  {
    ward: 'Adachi-ku (足立区)',
    wardEn: 'Adachi Ward, Tokyo (足立区)',
    schedule: {
      'Thứ 2': ['Rác cháy được (燃やすごみ)'],
      'Thứ 3': ['Chai PET, Lon, Giấy (資源)'],
      'Thứ 4': ['Rác không cháy (tuần 1 & 3)'],
      'Thứ 5': ['Rác cháy được (燃やすごみ)'],
      'Thứ 6': ['Nhựa tái chế (プラスチック)'],
      'Thứ 7': ['Nghỉ thu gom'],
      'CN': ['Nghỉ thu gom'],
    },
    scheduleEn: {
      'Thứ 2': ['Burnable (燃やすごみ)'],
      'Thứ 3': ['PET bottles, cans, paper (資源)'],
      'Thứ 4': ['Non-burnable (1st & 3rd week)'],
      'Thứ 5': ['Burnable (燃やすごみ)'],
      'Thứ 6': ['Recyclable plastics (プラスチック)'],
      'Thứ 7': ['No collection'],
      'CN': ['No collection'],
    },
    time: 'Trước 08:00 sáng',
    timeEn: 'Before 08:00 AM',
    bagRule: 'Xả nước thừa trước khi bỏ hộp cơm hoặc rác bếp.',
    bagRuleEn: 'Drain excess water from kitchen scraps before tying the bag.',
  },
  {
    ward: 'Toshima-ku (豊島区)',
    wardEn: 'Toshima Ward, Tokyo (豊島区)',
    schedule: {
      'Thứ 2': ['Rác cháy được (燃やすごみ)'],
      'Thứ 3': ['Bao bì nhựa (容器包装プラスチック)'],
      'Thứ 4': ['Tái chế (資源: giấy, chai, lon)'],
      'Thứ 5': ['Rác cháy được (燃やすごみ)'],
      'Thứ 6': ['Kim loại / Thủy tinh / Gốm (tuần 2 & 4)'],
      'Thứ 7': ['Nghỉ thu gom'],
      'CN': ['Nghỉ thu gom'],
    },
    scheduleEn: {
      'Thứ 2': ['Burnable (燃やすごみ)'],
      'Thứ 3': ['Plastic packaging (容器包装プラスチック)'],
      'Thứ 4': ['Recyclables (資源: paper, bottles, cans)'],
      'Thứ 5': ['Burnable (燃やすごみ)'],
      'Thứ 6': ['Metal / Glass / Ceramics (2nd & 4th week)'],
      'Thứ 7': ['No collection'],
      'CN': ['No collection'],
    },
    time: 'Trước 08:00 sáng (khu vực Ikebukuro có thể khác)',
    timeEn: 'Before 08:00 AM (exact day varies by block)',
    bagRule: 'Túi nilon trắng mờ nhìn rõ vật bên trong; ghi chữ キケン cho vật sắc nhọn.',
    bagRuleEn: 'Translucent bags only; wrap sharp items in paper and mark キケン.',
  },
  {
    ward: 'Osaka Chuo-ku (大阪市中央区)',
    wardEn: 'Chuo Ward, Osaka (大阪市中央区)',
    schedule: {
      'Thứ 2': ['Rác thường (普通ごみ)'],
      'Thứ 3': ['Bao bì nhựa (容器包装プラスチック)'],
      'Thứ 4': ['Tái chế (資源ごみ)'],
      'Thứ 5': ['Rác thường (普通ごみ)'],
      'Thứ 6': ['Giấy vụn / Vải (古紙・衣類)'],
      'Thứ 7': ['Nghỉ thu gom'],
      'CN': ['Nghỉ thu gom'],
    },
    scheduleEn: {
      'Thứ 2': ['General waste (普通ごみ)'],
      'Thứ 3': ['Plastic packaging (容器包装プラスチック)'],
      'Thứ 4': ['Recyclables (資源ごみ)'],
      'Thứ 5': ['General waste (普通ごみ)'],
      'Thứ 6': ['Paper / Textiles (古紙・衣類)'],
      'Thứ 7': ['No collection'],
      'CN': ['No collection'],
    },
    time: 'Trước 08:30 sáng',
    timeEn: 'Before 08:30 AM',
    bagRule: 'Chú ý hộp cơm bẩn nặng xếp vào 普通ごみ thay vì nhựa.',
    bagRuleEn: 'Heavily oiled bento boxes go in general waste (普通ごみ), not plastics.',
  },
  {
    ward: 'Nagoya Naka-ku (名古屋市中区)',
    wardEn: 'Naka Ward, Nagoya (名古屋市中区)',
    schedule: {
      'Thứ 2': ['Rác cháy được (可燃ごみ)'],
      'Thứ 3': ['Nhựa tái chế (プラスチック資源)'],
      'Thứ 4': ['Chai PET, Lon, Thủy tinh (資源)'],
      'Thứ 5': ['Rác cháy được (可燃ごみ)'],
      'Thứ 6': ['Rác không cháy (tuần 1 & 3)'],
      'Thứ 7': ['Nghỉ thu gom'],
      'CN': ['Nghỉ thu gom'],
    },
    scheduleEn: {
      'Thứ 2': ['Burnable (可燃ごみ)'],
      'Thứ 3': ['Recyclable plastics (プラスチック資源)'],
      'Thứ 4': ['PET bottles, cans, glass (資源)'],
      'Thứ 5': ['Burnable (可燃ごみ)'],
      'Thứ 6': ['Non-burnable (1st & 3rd week)'],
      'Thứ 7': ['No collection'],
      'CN': ['No collection'],
    },
    time: 'Trước 08:00 sáng',
    timeEn: 'Before 08:00 AM',
    bagRule: 'Bắt buộc dùng túi quy định màu riêng của thành phố Nagoya (指定ごみ袋).',
    bagRuleEn: 'Official color-coded Nagoya city trash bags are mandatory.',
  },
  {
    ward: 'Fukuoka Hakata-ku (福岡市博多区)',
    wardEn: 'Hakata Ward, Fukuoka (福岡市博多区)',
    schedule: {
      'Thứ 2': ['Rác cháy được (燃えるごみ)'],
      'Thứ 3': ['Chai lọ / Chai PET (空きびん・ペットボトル)'],
      'Thứ 4': ['Rác không cháy (燃えないごみ - 1 lần/tháng)'],
      'Thứ 5': ['Rác cháy được (燃えるごみ)'],
      'Thứ 6': ['Nghỉ / Rác nhựa tùy khu'],
      'Thứ 7': ['Nghỉ thu gom'],
      'CN': ['Nghỉ thu gom'],
    },
    scheduleEn: {
      'Thứ 2': ['Burnable (燃えるごみ)'],
      'Thứ 3': ['Glass & PET bottles (空きびん・ペットボトル)'],
      'Thứ 4': ['Non-burnable (once monthly)'],
      'Thứ 5': ['Burnable (燃えるごみ)'],
      'Thứ 6': ['None / area-dependent'],
      'Thứ 7': ['No collection'],
      'CN': ['No collection'],
    },
    time: 'Từ hoàng hôn đến 24:00 (đặc thù thu gom ban đêm Fukuoka!)',
    timeEn: 'Sunset to midnight (Fukuoka uses night-time collection!)',
    bagRule: 'Bắt buộc mua túi màu đỏ/vàng/xanh chính thức của thành phố Fukuoka tại Konbini.',
    bagRuleEn: 'Official Fukuoka City designated bags sold at konbini/supermarkets are required.',
  },
  {
    ward: 'Sapporo Chuo-ku (札幌市中央区)',
    wardEn: 'Chuo Ward, Sapporo (札幌市中央区)',
    schedule: {
      'Thứ 2': ['Rác cháy được (燃やせるごみ)'],
      'Thứ 3': ['Bao bì nhựa (容器包装プラスチック)'],
      'Thứ 4': ['Chai lọ, Lon, PET (びん・缶・ペット)'],
      'Thứ 5': ['Rác cháy được (燃やせるごみ)'],
      'Thứ 6': ['Rác không cháy (tuần 2 & 4)'],
      'Thứ 7': ['Nghỉ thu gom'],
      'CN': ['Nghỉ thu gom'],
    },
    scheduleEn: {
      'Thứ 2': ['Burnable (燃やせるごみ)'],
      'Thứ 3': ['Plastic packaging (容器包装プラスチック)'],
      'Thứ 4': ['Bottles, cans & PET (びん・缶・ペット)'],
      'Thứ 5': ['Burnable (燃やせるごみ)'],
      'Thứ 6': ['Non-burnable (2nd & 4th week)'],
      'Thứ 7': ['No collection'],
      'CN': ['No collection'],
    },
    time: 'Trước 08:30 sáng (lưu ý ngày tuyết rơi dày)',
    timeEn: 'Before 08:30 AM (check delays during heavy snow)',
    bagRule: 'Dùng túi có thu phí của TP Sapporo (指定ごみ袋 màu vàng/xanh lá).',
    bagRuleEn: 'Official paid Sapporo designated garbage bags (yellow/green) are required.',
  },
];

export const TRASH_LOOKUP = [
  { item: 'Hộp cơm bento còn dính dầu mỡ', itemEn: 'Oily / dirty bento box', type: 'Rác cháy được (燃えるごみ)', typeEn: 'Burnable (燃えるごみ)', color: 'torii', tip: 'Nếu rửa sạch hoàn toàn thì bỏ Nhựa; còn dính dầu thì bỏ Rác cháy được.', tipEn: 'If washed completely clean, recycle as plastic; if oily, put in burnable trash.' },
  { item: 'Chai nước ngọt nhựa (PET)', itemEn: 'PET drink bottle', type: 'Chai PET / Tái chế', typeEn: 'PET / Recyclable', color: 'matcha', tip: 'Tháo nắp & nhãn giấy (cho vào Nhựa), tráng sạch nước và bóp dẹp.', tipEn: 'Remove cap and label (place in plastics), rinse lightly, and crush flat.' },
  { item: 'Pin AA / Pin sạc dự phòng', itemEn: 'AA batteries / Power banks', type: 'Rác nguy hại / Thu gom riêng', typeEn: 'Hazardous / Special drop-off', color: 'amber', tip: 'Tuyệt đối không bỏ rác thường! Bỏ thùng thu gom ở Konbini/siêu thị/Shiyakusho.', tipEn: 'Never put in regular trash! Drop in battery collection boxes at electronics stores or city halls.' },
  { item: 'Chảo hỏng / Nồi cơm điện nhỏ', itemEn: 'Frying pan / Small rice cooker', type: 'Rác không cháy / Cồng kềnh', typeEn: 'Non-burnable / Oversized', color: 'indigo', tip: 'Nếu cạnh dài > 30cm (tùy quận) phải đăng ký 粗大ごみ và dán tem lệ phí.', tipEn: 'If longer than 30cm (varies by ward), register as oversized trash (粗大ごみ) and attach a fee sticker.' },
  { item: 'Vỏ trứng, bã cà phê, rác bếp', itemEn: 'Eggshells, coffee grounds, food scraps', type: 'Rác cháy được (燃えるごみ)', typeEn: 'Burnable (燃えるごみ)', color: 'matcha', tip: 'Vắt ráo nước để tránh có mùi và nặng túi rác.', tipEn: 'Drain all liquid thoroughly to reduce odor and bag weight.' },
  { item: 'Lon bia, lon nước ngọt nhôm', itemEn: 'Aluminum beer / soda cans', type: 'Tái chế (資源・缶)', typeEn: 'Recyclable Cans (資源・缶)', color: 'matcha', tip: 'Tráng sạch bên trong, không cần bóp quá nát ở một số quận.', tipEn: 'Rinse inside cleanly; some wards prefer cans left uncrushed.' },
  { item: 'Ly sứ vỡ / Bóng đèn huỳnh quang', itemEn: 'Broken ceramics / Fluorescent tubes', type: 'Rác không cháy (不燃)', typeEn: 'Non-burnable (不燃)', color: 'indigo', tip: 'Gói kín bằng báo cũ, ghi chữ キケン (Nguy hiểm) bằng bút lông lên ngoài.', tipEn: 'Wrap tightly in newspaper and clearly write キケン (Danger) on the outside.' },
  { item: 'Vali, nệm, lò vi sóng', itemEn: 'Suitcase, mattress, microwave', type: 'Rác cồng kềnh (粗大ごみ)', typeEn: 'Oversized Trash (粗大ごみ)', color: 'amber', tip: 'Đặt lịch online/điện thoại trước 1–2 tuần, mua tem tại Konbini.', tipEn: 'Reserve pickup online or by phone 1–2 weeks ahead; buy fee sticker at a konbini.' },
  { item: 'Thùng carton Amazon', itemEn: 'Cardboard delivery boxes', type: 'Giấy tái chế (古紙・段ボール)', typeEn: 'Paper / Cardboard (段ボール)', color: 'matcha', tip: 'Gỡ băng keo, xếp phẳng và buộc dây chữ thập gọn gàng.', tipEn: 'Remove tape, flatten completely, and tie neatly in cross bundles.' },
  { item: 'Bình xịt gas mini / Chai xịt tóc', itemEn: 'Spray cans / Butane canisters', type: 'Rác nguy hại / Không cháy', typeEn: 'Hazardous / Non-burnable', color: 'torii', tip: 'Xả hết khí ngoài trời thoáng gió trước khi bỏ (chỉ đục lỗ nếu địa phương yêu cầu).', tipEn: 'Empty completely outdoors away from fire; only puncture if your city explicitly requires it.' },
  { item: 'Dầu ăn đã qua sử dụng', itemEn: 'Used cooking oil', type: 'Rác cháy được (đông cứng)', typeEn: 'Burnable (solidified)', color: 'amber', tip: 'Đổ bột đông dầu (固めるテンプル) hoặc thấm vào giấy báo rồi bỏ rác cháy được.', tipEn: 'Solidify with hardening powder or absorb into newspaper before throwing in burnable trash.' },
  { item: 'Quần áo cũ / Khăn bông', itemEn: 'Old clothes / Towels', type: 'Tái chế vải (古布・衣類)', typeEn: 'Textiles (古布・衣類)', color: 'matcha', tip: 'Giặt sạch, phơi khô, buộc túi trong suốt vào ngày tái chế vải (không mưa).', tipEn: 'Wash and dry, pack in clear bags on textile collection day (keep dry from rain).' },
  { item: 'Ô dù gãy (nhựa & kim loại)', itemEn: 'Broken umbrella', type: 'Rác không cháy (不燃)', typeEn: 'Non-burnable (不燃)', color: 'indigo', tip: 'Tùy quận có thể phải buộc gọn hoặc cắt bạt nilon ra bỏ riêng.', tipEn: 'Check ward rules: usually non-burnable, or separate vinyl fabric as burnable.' },
  { item: 'Vỉ thuốc / Gói bánh kẹo có logo プラ', itemEn: 'Snack wrappers with プラ mark', type: 'Nhựa bao bì (プラスチック)', typeEn: 'Plastic packaging (プラ)', color: 'matcha', tip: 'Tìm biểu tượng プラ trên bao bì; rửa sạch nếu dính vụn thức ăn.', tipEn: 'Look for the プラ symbol on packaging; wipe/rinse off food residue first.' },
  { item: 'Dao kéo cũ / Lưỡi dao cạo', itemEn: 'Old kitchen knives / Razor blades', type: 'Rác không cháy (Nguy hiểm)', typeEn: 'Non-burnable (Sharp hazard)', color: 'torii', tip: 'Quấn nhiều lớp bìa carton dày, dán băng keo và ghi chữ キケン rõ ràng.', tipEn: 'Wrap blade in thick cardboard, tape securely, and label キケン (Danger).' },
  { item: 'Túi sưởi dùng một lần (Kairo)', itemEn: 'Disposable hand warmers (Kairo)', type: 'Rác cháy được / Không cháy tùy quận', typeEn: 'Burnable / Non-burnable (varies)', color: 'indigo', tip: 'Chờ nguội hẳn rồi tra đúng quận (Tokyo đa số xếp Rác không cháy vì chứa bột sắt).', tipEn: 'Let cool completely first. Many wards classify kairo as non-burnable due to iron powder.' },
];

export const EMERGENCY_PHRASES = [
  { situation: 'Gọi xe cấp cứu (119)', situationEn: 'Call an ambulance (119)', jp: '救急車をお願いします。', romaji: 'Kyūkyūsha o onegai shimasu.', vi: 'Xin hãy cử xe cấp cứu giúp tôi.', en: 'Please send an ambulance.' },
  { situation: 'Báo địa chỉ', situationEn: 'Give your address', jp: '住所は新宿区西新宿1-14-5です。', romaji: 'Jūsho wa Shinjuku-ku Nishishinjuku 1-14-5 desu.', vi: 'Địa chỉ của tôi là... (đọc theo thẻ ngoại kiều).', en: 'My address is... (read from your Residence Card).' },
  { situation: 'Bị sốt cao & đau đầu', situationEn: 'High fever & headache', jp: '昨日から熱が39度あって、頭が痛いです。', romaji: 'Kinō kara netsu ga 39-do atte, atama ga itai desu.', vi: 'Từ hôm qua tôi sốt 39 độ và bị đau đầu.', en: 'I have had a 39°C fever and headache since yesterday.' },
  { situation: 'Dị ứng thuốc', situationEn: 'Medication allergy', jp: '薬のアレルギーがあります。', romaji: 'Kusuri no arerugī ga arimasu.', vi: 'Tôi bị dị ứng với thuốc.', en: 'I have a drug allergy.' },
  { situation: 'Cần người phiên dịch', situationEn: 'Request an interpreter', jp: 'ベトナム語の通訳をお願いできますか。', romaji: 'Betonamugo no tsūyaku o onegai dekimasu ka.', vi: 'Tôi có thể nhờ phiên dịch tiếng Việt được không?', en: 'Could I please have a Vietnamese/foreign-language interpreter?' },
  { situation: 'Báo mất ví / thẻ (110)', situationEn: 'Report lost wallet / ID (110)', jp: '財布を落としました。在留カードも入っています。', romaji: 'Saifu o otoshimashita. Zairyū kādo mo haitte imasu.', vi: 'Tôi làm rơi ví, bên trong có cả thẻ ngoại kiều.', en: 'I lost my wallet. My Residence Card is inside.' },
  { situation: 'Động đất lớn', situationEn: 'Earthquake alert', jp: '強い地震がありました。大丈夫ですか。助けてください。', romaji: 'Tsuyoi jishin ga arimashita. Daijōbu desu ka. Tasukete kudasai.', vi: 'Vừa có động đất mạnh. Bạn có ổn không? Xin hãy giúp tôi.', en: 'There was a strong earthquake. Are you okay? Please help.' },
  { situation: 'Tìm nơi trú ẩn (Evacuation)', situationEn: 'Evacuation shelter', jp: '一番近い避難所はどこですか。', romaji: 'Ichiban chikai hinanjo wa doko desu ka.', vi: 'Nơi trú ẩn sơ tán gần nhất ở đâu ạ?', en: 'Where is the nearest evacuation shelter?' },
  { situation: 'Mất điện / mất nước', situationEn: 'Power or water outage', jp: '停電と断水が発生しています。いつ復旧しますか。', romaji: 'Teiden to dansui ga hassei shite imasu. Itsu fukkyū shimasu ka.', vi: 'Đang bị mất điện và mất nước. Khi nào sẽ khôi phục ạ?', en: 'There is a power and water outage. When will service resume?' },
];

export const DISASTER_CHECKLIST = [
  { id: 'dc-1', title: 'Nước uống & Đồ ăn khô (3 ngày)', titleEn: 'Water & non-perishable food (3 days)', jp: '飲料水・非常食', desc: 'Tối thiểu 3L nước/người/ngày, lương khô, đồ hộp dễ mở.', descEn: 'At least 3L water per person per day, crackers, canned food.' },
  { id: 'dc-2', title: 'Đèn pin & Radio chạy pin', titleEn: 'Flashlight & battery-powered radio', jp: '懐中電灯・携帯ラジオ', desc: 'Nhận thông tin chính thống khi mất sóng di động hoặc mất điện.', descEn: 'Receive official disaster alerts when power or mobile networks fail.' },
  { id: 'dc-3', title: 'Bản sao giấy tờ & Tiền mặt', titleEn: 'ID copies & emergency cash', jp: '身分証コピー・現金', desc: 'Copy thẻ Zairyu, hộ chiếu, thẻ bảo hiểm và chuẩn bị tiền xu/tờ ¥1,000.', descEn: 'Copies of Residence Card, passport, health insurance, plus ¥1,000 bills & coins.' },
  { id: 'dc-4', title: 'Sạc dự phòng & Dây cáp', titleEn: 'Power bank & charging cables', jp: 'モバイルバッテリー', desc: 'Giữ sạc đầy dự phòng, ưu tiên loại có thêm năng lượng mặt trời/quay tay.', descEn: 'Keep fully charged; hand-crank or solar backup is a plus.' },
  { id: 'dc-5', title: 'Túi sơ cứu & Thuốc cá nhân', titleEn: 'First-aid kit & personal meds', jp: '救急セット・常備薬', desc: 'Băng gạc, sát trùng, thuốc hạ sốt và thuốc kê đơn dùng ít nhất 7 ngày.', descEn: 'Bandages, antiseptic, fever medicine, and 7-day prescription supply.' },
  { id: 'dc-6', title: 'Giày cứng, găng tay & còi', titleEn: 'Sturdy shoes, gloves & whistle', jp: '靴・軍手・ホイッスル', desc: 'Đặt cạnh giường để tránh mảnh kính vỡ khi động đất ban đêm.', descEn: 'Keep by your bed to protect feet from broken glass at night.' },
  { id: 'dc-7', title: 'Chăn giữ nhiệt & Áo mưa', titleEn: 'Thermal blanket & rain poncho', jp: 'アルミブランケット・雨具', desc: 'Chống hạ thân nhiệt trong mùa đông hoặc khi phải sơ tán ngoài trời.', descEn: 'Prevents hypothermia during winter evacuations or heavy rain.' },
  { id: 'dc-8', title: 'Tra trước bản đồ nơi trú ẩn', titleEn: 'Check nearest evacuation shelter', jp: 'ハザードマップ・避難場所', desc: 'Lưu sẵn tuyến đi bộ tới trường học/công viên gần nhà được chỉ định.', descEn: 'Save the walking route to your ward’s designated school or park shelter.' },
];

export const ADMIN_PROCEDURES = [
  {
    id: 'proc-jumin',
    title: 'Đăng ký địa chỉ cư trú (住民登録)',
    titleEn: 'Resident Address Registration (住民登録)',
    deadline: 'Trong 14 ngày sau khi nhập cảnh / chuyển nhà',
    deadlineEn: 'Within 14 days of arrival or moving',
    where: 'Tòa thị chính Quận/Thành phố (市区町村役場)',
    whereEn: 'Local Ward / City Office (市区町村役場)',
    fee: 'Miễn phí',
    feeEn: 'Free',
    officialUrl: 'https://www.city.shinjuku.lg.jp/',
    docs: ['Thẻ lưu trú (在留カード)', 'Hộ chiếu (パスポート)', 'Giấy chuyển ra 転出証明書 (nếu chuyển từ quận khác)'],
    docsEn: ['Residence Card (在留カード)', 'Passport', 'Moving-out certificate 転出証明書 (if moving from another ward)'],
    steps: [
      { id: 'pj-1', text: 'Chuẩn bị giấy tờ gốc và điền phiếu 住民異動届 tại quầy', textEn: 'Prepare original IDs and fill out the 住民異動届 moving form at the counter' },
      { id: 'pj-2', text: 'Nộp quầy để in địa chỉ mới lên mặt sau thẻ ngoại kiều', textEn: 'Submit documents to have your new address printed on the back of your Residence Card' },
      { id: 'pj-3', text: 'Xin luôn 1–2 bản 住民票 (Juminhyo) nếu cần mở ngân hàng hoặc SIM', textEn: 'Request 1–2 copies of 住民票 (Juminhyo) for bank or mobile SIM applications' },
      { id: 'pj-4', text: 'Đăng ký ngay Bảo hiểm y tế Quốc dân (nếu không theo công ty)', textEn: 'Enroll in National Health Insurance if not covered by your employer' },
    ],
  },
  {
    id: 'proc-mynumber',
    title: 'Làm thẻ My Number Card (マイナンバーカード)',
    titleEn: 'My Number Card Application (マイナンバーカード)',
    deadline: 'Khuyến nghị làm sớm',
    deadlineEn: 'Recommended soon after settling in',
    where: 'Online bằng mã QR hoặc tại quầy',
    whereEn: 'Online via QR code or at city office',
    fee: 'Miễn phí lần đầu',
    feeEn: 'Free (initial issuance)',
    officialUrl: 'https://www.kojinbango-card.go.jp/',
    docs: ['Giấy thông báo mã số cá nhân (個人番号通知書)', 'Thẻ lưu trú', 'Ảnh chân dung nền sáng chụp bằng điện thoại'],
    docsEn: ['Individual Number Notice (個人番号通知書)', 'Residence Card', 'Clear portrait photo taken on smartphone'],
    steps: [
      { id: 'pm-1', text: 'Quét mã QR trên tờ đăng ký gửi về nhà để tải ảnh', textEn: 'Scan the QR code on your mailed application slip and upload a photo' },
      { id: 'pm-2', text: 'Chờ 3–4 tuần để nhận giấy mời lên quận lấy thẻ', textEn: 'Wait 3–4 weeks to receive the pickup postcard from your ward office' },
      { id: 'pm-3', text: 'Mang giấy mời + thẻ ngoại kiều lên đặt mật khẩu PIN (4 số & 6–16 ký tự)', textEn: 'Bring the postcard + Residence Card to set your PINs (4-digit & 6–16 chars)' },
    ],
  },
  {
    id: 'proc-visa',
    title: 'Gia hạn tư cách lưu trú / Visa (在留期間更新)',
    titleEn: 'Visa / Period of Stay Extension (在留期間更新)',
    deadline: 'Trước khi hết hạn 3 tháng',
    deadlineEn: 'Up to 3 months before expiration',
    where: 'Cục Xuất nhập cảnh (出入国在留管理局)',
    whereEn: 'Immigration Services Agency (出入国在留管理局)',
    fee: '¥4,000 – ¥6,000 (tem bưu chính)',
    feeEn: '¥4,000 – ¥6,000 (revenue stamp)',
    officialUrl: 'https://www.moj.go.jp/isa/',
    docs: ['Đơn xin gia hạn theo đúng diện visa', 'Ảnh thẻ 4x3cm chụp trong 3 tháng', 'Thẻ lưu trú & Hộ chiếu', 'Giấy nộp thuế 納税証明書 & 課税証明書', 'Hợp đồng lao động / Giấy xác nhận đang học'],
    docsEn: ['Renewal application form for your visa category', '4×3cm ID photo taken within 3 months', 'Residence Card & Passport', 'Tax certificates (納税証明書 & 課税証明書)', 'Employment contract or enrollment certificate'],
    steps: [
      { id: 'pv-1', text: 'Xin giấy chứng nhận thuế tại Shiyakusho và giấy tờ từ công ty/trường', textEn: 'Obtain tax certificates at your city office and sponsor documents from work/school' },
      { id: 'pv-2', text: 'Nộp hồ sơ tại Nyukan hoặc qua cổng e-Application Online', textEn: 'Submit at Immigration or online through the e-Application portal' },
      { id: 'pv-3', text: 'Nhận bưu thiếp thông báo kết quả gửi về nhà', textEn: 'Receive the approval notification postcard by mail' },
      { id: 'pv-4', text: 'Mua tem lệ phí tại Konbini/bưu điện và lên đổi thẻ mới', textEn: 'Buy the revenue stamp at a post office/konbini and pick up your new Residence Card' },
    ],
  },
  {
    id: 'proc-bank',
    title: 'Mở tài khoản ngân hàng & Điện thoại SIM',
    titleEn: 'Bank Account & Mobile SIM Setup',
    deadline: 'Sau khi có địa chỉ & SĐT',
    deadlineEn: 'After registering address & phone number',
    where: 'Yucho Bank / Rakuten / SMBC / Cửa hàng SIM',
    whereEn: 'Japan Post Bank / Rakuten / SMBC / SIM stores',
    fee: 'Miễn phí mở tài khoản',
    feeEn: 'Free to open account',
    officialUrl: 'https://www.jp-bank.japanpost.jp/',
    docs: ['Thẻ lưu trú có ghi địa chỉ mới', 'Hộ chiếu', 'Thẻ học sinh hoặc thẻ nhân viên', 'Con dấu Hanko (một số ngân hàng không bắt buộc)'],
    docsEn: ['Residence Card with updated address', 'Passport', 'Student or employee ID card', 'Personal seal / hanko (optional at some banks)'],
    steps: [
      { id: 'pb-1', text: 'Đăng ký SIM nghe gọi (Rakuten Mobile, Povo, Linemo, IIJmio)', textEn: 'Apply for a voice+data SIM (Rakuten Mobile, Povo, Linemo, IIJmio)' },
      { id: 'pb-2', text: 'Mở tài khoản Yucho Bank (dễ nhất cho người mới sang dưới 6 tháng)', textEn: 'Open a Yucho (Japan Post) account — easiest within your first 6 months' },
      { id: 'pb-3', text: 'Cài đặt ứng dụng Yucho Direct / liên kết PayPay', textEn: 'Activate Yucho Direct mobile banking and link PayPay if needed' },
    ],
  },
  {
    id: 'proc-tax',
    title: 'Điều chỉnh thuế cuối năm (年末調整 / 確定申告)',
    titleEn: 'Year-End Tax Adjustment / Filing (年末調整・確定申告)',
    deadline: 'Tháng 11 (công ty) hoặc 16/2–15/3 (tự khai)',
    deadlineEn: 'Nov (employer) or Feb 16 – Mar 15 (self-filing)',
    where: 'Bộ phận nhân sự công ty hoặc Sở thuế (税務署)',
    whereEn: 'Company HR department or Tax Office (税務署)',
    fee: 'Miễn phí',
    feeEn: 'Free',
    officialUrl: 'https://www.nta.go.jp/',
    docs: ['Giấy 源泉徴収票 (Gensen Choshuhyo)', 'Hóa đơn bảo hiểm / gửi tiền về nước cho người phụ thuộc', 'Số My Number'],
    docsEn: ['Withholding slip (源泉徴収票)', 'Insurance receipts / overseas remittance records for dependents', 'My Number'],
    steps: [
      { id: 'pt-1', text: 'Thu thập biên lai chuyển tiền từng người phụ thuộc (nếu khai giảm trừ)', textEn: 'Collect individual remittance receipts if claiming overseas dependents' },
      { id: 'pt-2', text: 'Nộp tờ khai online qua e-Tax hoặc nộp HR công ty', textEn: 'Submit via e-Tax online or hand forms to your HR department' },
      { id: 'pt-3', text: 'Nhận tiền hoàn thuế (nếu có) qua lương tháng 12 hoặc tài khoản ngân hàng', textEn: 'Receive any tax refund via December payroll or direct bank deposit' },
    ],
  },
];
