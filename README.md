# JAPAN LIFE

Ứng dụng web toàn diện dành cho người Việt sinh sống, học tập và làm việc tại Nhật Bản — xây dựng bằng HTML5, Vanilla CSS và ES Modules (không cần build step, tương thích trực tiếp GitHub Pages).

## Tính năng chính

### 1. Trang chủ
- Tổng quan giờ Nhật Bản (JST), thời tiết Tokyo, tỷ giá JPY → VND, lịch đổ rác hôm nay, ngày lễ sắp tới, tiến độ học tập và khóa học nổi bật.

### 2. Cuộc sống Nhật Bản
- **Tìm địa điểm gần đây**: lọc theo danh mục, khu vực, lưu yêu thích.
- **Bản đồ**: bản đồ SVG tương tác tuyến vòng Yamanote (phóng to/thu nhỏ, kéo rê, lọc lớp địa điểm).
- **Thời tiết**: biểu đồ nhiệt độ theo giờ, dự báo 7 ngày và chỉ số sinh hoạt.
- **Giao thông**: tra tuyến tàu giữa các ga lớn & tình trạng vận hành.
- **Tỷ giá tiền tệ**: quy đổi JPY ↔ VND/USD/EUR, biểu đồ 30 ngày, so sánh phí Wise / Smiles / SBI Remit / DCOM và cảnh báo tỷ giá.
- **Lịch nghỉ lễ**: lịch ngày lễ Nhật Bản 2026–2027 (chế độ lịch tháng & danh sách).
- **Lịch đổ rác**: lịch thu gom theo quận, tra cứu phân loại rác và nhắc nhở.
- **Bệnh viện và cấp cứu**: hotline 119 / 110 / #7119 và mẫu câu tiếng Nhật có phát âm.
- **Thủ tục hành chính**: checklist tương tác cho đăng ký địa chỉ, My Number, gia hạn visa, mở ngân hàng/SIM và thuế cuối năm.

### 3. Học tiếng Nhật
- **Hiragana / Katakana** (gồm âm đục + Quiz nhanh)
- **Từ vựng N5 → N1** (thêm thẳng vào Flashcard)
- **Ngữ pháp N5 → N1** (kèm câu hỏi luyện nhanh)
- **Kanji** (Âm Hán Việt + bảng canvas luyện viết tay)
- **Luyện nghe**, **Luyện đọc** (bật/tắt Furigana & dịch), **Luyện nói** (shadowing)
- **Flashcard 3D** (lặp lại ngắt quãng SRS, tự tạo thẻ mới)

### 4. Japan Academy
- Video bài giảng (slide player), danh mục Khóa học, phòng thi thử có đếm giờ cho **JLPT**, **JFT-Basic**, **Tokutei Ginou**, **Đề thi có trả phí** và thư viện **Tài liệu PDF**.

### 5. Tài khoản
- Hồ sơ cá nhân, Khóa học của tôi, Lịch sử học tập (heatmap), Kết quả thi, Đơn hàng và Thanh toán (mã giảm giá thử nghiệm: `JAPAN2026`).

### 6. Quản trị
- Quản lý người dùng, Quản lý khóa học, Quản lý video, Quản lý đề thi (thêm câu hỏi), Quản lý thanh toán (duyệt đơn mở khóa nội dung) và Thống kê doanh thu (biểu đồ cột SVG 12 tháng + xuất CSV).

## Chạy cục bộ

```bash
cd japan-life
python3 -m http.server 4173
```

Sau đó mở `http://localhost:4173` trên trình duyệt.

## Lưu ý
- Dữ liệu hiện tại là dữ liệu mẫu lưu cục bộ trên trình duyệt (`localStorage`).
- Phát âm tiếng Nhật sử dụng `Web Speech API (ja-JP)` tích hợp của trình duyệt.
