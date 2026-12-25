# Chính sách Quyền riêng tư / Privacy Policy — JAPAN LIFE

**Ứng dụng / App:** JAPAN LIFE (`jp.japanlife.app`)  
**Phiên bản / Version:** 1.0.0  
**Cập nhật lần cuối / Last updated:** 2026-12-25  
**Liên hệ hỗ trợ / Contact:** `privacy@japanlife.app` *(thay bằng email hỗ trợ chính thức trước khi xuất bản / replace with production support email before publishing)*

---

## PHẦN 1: TIẾNG VIỆT

### 1. Tổng quan & Nguyên tắc "Lưu trữ cục bộ" (Local-First)
**JAPAN LIFE** được thiết kế ưu tiên hoạt động ngoại tuyến (offline-first). Trong phiên bản `1.0.0`:
- Ứng dụng **không** yêu cầu đăng ký tài khoản đám mây.
- Ứng dụng **không** bán, chia sẻ hay thu thập dữ liệu cá nhân cho mục đích quảng cáo.
- Ứng dụng **không** tích hợp SDK theo dõi (no ad tracking, no cross-app tracking, no IDFA/GAID advertising identifiers).

### 2. Dữ liệu được lưu trữ trên thiết bị của bạn
Trong phiên bản `1.0.0`, tất cả thông tin bạn nhập hoặc tạo trong ứng dụng được lưu **cục bộ trên thiết bị** thông qua `localStorage` của trình duyệt/WebView (trên Web/PWA và bản đóng gói Android/iOS; `Capacitor Preferences` đã được chuẩn bị sẵn cho nâng cấp lưu trữ gốc trên thiết bị di động ở phiên bản sau):
- Tùy chọn ngôn ngữ (10 ngôn ngữ), giao diện Sáng/Tối, tỉnh/thành phố mặc định.
- Tên hiển thị hồ sơ cục bộ, cấp độ mục tiêu JLPT, ghi chú, lịch nhắc rác, mốc gia hạn visa.
- Tiến độ học tập, chuỗi ngày học (streak), lịch ôn thẻ nhớ SRS (flashcards), điểm thi thử.
- Bộ nhớ đệm (cache) có thời hạn cho dự báo thời tiết và tỷ giá quy đổi Yên Nhật (JPY).

### 3. Yêu cầu mạng bên ngoài (Chỉ đọc / Read-Only)
Khi thiết bị có kết nối Internet và bạn mở các tính năng liên quan, ứng dụng thực hiện yêu cầu HTTPS trực tiếp tới các dịch vụ công khai:
- **Open-Meteo (`https://api.open-meteo.com`)**: gửi tọa độ khu vực (thành phố bạn chọn hoặc GPS nếu bạn cấp quyền) để nhận dữ liệu thời tiết 7 ngày. Không kèm định danh cá nhân.
- **ExchangeRate-API Open Access (`https://open.er-api.com`)**: lấy bảng tỷ giá JPY tham khảo. Không gửi dữ liệu cá nhân.
- **Google Fonts (`https://fonts.googleapis.com`, `https://fonts.gstatic.com`)**: khi có kết nối Internet, ứng dụng tải bộ phông chữ đa ngôn ngữ để tối ưu hiển thị (có thể gửi thông tin yêu cầu tiêu chuẩn như địa chỉ IP và user-agent tới Google để phục vụ tệp phông chữ). Khi ngoại tuyến, ứng dụng tự động dự phòng về phông chữ hệ thống cục bộ trên thiết bị.
- **Liên kết chính thức bên ngoài**: khi bạn chủ động nhấn mở bản đồ (Google Maps / Apple Maps) hoặc trang web cơ quan Nhật Bản (`moj.go.jp`, `digital.go.jp`, `nta.go.jp`), trình duyệt hệ thống sẽ mở liên kết đó theo chính sách riêng tư của đơn vị đích.

### 4. Quyền truy cập thiết bị (Tùy chọn)
Bạn có thể sử dụng phần lớn tính năng mà không cần cấp bất kỳ quyền nhạy cảm nào:
- **Vị trí (Location — When In Use):** chỉ yêu cầu khi bạn chủ động nhấn lấy thời tiết tại vị trí hiện tại hoặc tìm tiện ích gần bạn. Tọa độ không được lưu trữ trên máy chủ của chúng tôi.
- **Thông báo cục bộ (Local Notifications / `POST_NOTIFICATIONS`):** chỉ dùng để hẹn nhắc lịch vứt rác, lịch ôn SRS và mốc thủ tục visa ngay trên thiết bị.
- **Micro & Nhận diện giọng nói (iOS purpose strings):** dự phòng cho bài luyện phát âm/hội thoại tiếng Nhật khi bạn chủ động kích hoạt.
- **Rung phản hồi (Vibrate / Haptics):** phản hồi chạm nhẹ.

### 5. Xuất dữ liệu & Xóa dữ liệu hoàn toàn
Bạn toàn quyền kiểm soát dữ liệu của mình ngay trong mục **Tài khoản / Cài đặt**:
- **Xuất dữ liệu (Export):** xuất bản sao lưu JSON về thiết bị hoặc qua menu Chia sẻ hệ thống.
- **Xóa dữ liệu (Delete / Reset):** xóa vĩnh viễn toàn bộ hồ sơ cục bộ, lịch sử học, ghi chú, bộ nhớ đệm và đặt lại ứng dụng về trạng thái ban đầu bất kỳ lúc nào (hoặc gỡ cài đặt ứng dụng).

### 6. Quyền riêng tư của trẻ em
Ứng dụng không hướng riêng tới trẻ em dưới 13 tuổi và không cố ý thu thập dữ liệu cá nhân từ trẻ em.

### 7. Thay đổi chính sách
Khi chúng tôi bổ sung tính năng mới (ví dụ: đồng bộ đám mây hoặc thanh toán In-App Purchase ở các phiên bản sau), Chính sách Quyền riêng tư này sẽ được cập nhật rõ ràng trước khi phát hành.

---

## PART 2: ENGLISH

### 1. Overview & Local-First Commitment
**JAPAN LIFE** is built as an offline-first educational and daily-life companion for residents, students, and workers in Japan. In version `1.0.0`:
- No cloud account registration is required.
- We do **not** sell, rent, or monetize personal data.
- We do **not** include third-party advertising SDKs, analytics trackers, or cross-app tracking (no IDFA/AAID collection).

### 2. Data Stored Locally on Your Device
In version `1.0.0`, all preferences and study records stay **on your device** via browser/WebView `localStorage` (for Web/PWA and packaged Android/iOS builds; `Capacitor Preferences` is prepared for future native storage enhancement):
- Selected interface language (10 supported languages), Light/Dark theme, and chosen city/prefecture.
- Local profile display name, JLPT study target, personal notes, trash schedules, and visa reminder dates.
- Learning progress, study streaks, Spaced Repetition (SRS) review history, and mock exam scores.
- Time-limited cached weather forecasts and JPY foreign-exchange reference rates.

### 3. External Read-Only API Requests
When connected to the internet and using live utility widgets, the app sends direct HTTPS GET requests to public APIs:
- **Open-Meteo (`https://api.open-meteo.com`)**: receives latitude/longitude of your selected city (or device GPS if you opt in) to return a 7-day forecast. No user identifier is attached.
- **ExchangeRate-API Open Access (`https://open.er-api.com`)**: retrieves JPY exchange rates. No personal data is transmitted.
- **Google Fonts (`https://fonts.googleapis.com`, `https://fonts.gstatic.com`)**: when online, the app loads multilingual webfonts to improve typography (standard HTTP request metadata such as IP address and user-agent may be processed by Google when serving font files). When offline, the app falls back to local system fonts on your device.
- **External Official Links**: tapping Maps (Apple Maps / Google Maps), emergency dialer (`tel:`), or Japanese government portals (`moj.go.jp`, `digital.go.jp`, `nta.go.jp`) opens the respective system app or browser governed by its own privacy policy.

### 4. Optional Device Permissions
Most features work completely offline without granting optional permissions:
- **Location (When In Use / Approximate & Precise):** requested only when you tap to fetch local weather or nearby essential places. Coordinates are never uploaded to a JAPAN LIFE backend.
- **Local Notifications (`POST_NOTIFICATIONS`):** schedules on-device reminders for trash collection days, SRS study reviews, and visa deadlines.
- **Microphone & Speech Recognition (iOS declarations):** reserved strictly for optional Japanese pronunciation and speaking practice when initiated by you.
- **Vibration / Haptics:** subtle tactile UI feedback.

### 5. Data Export & Permanent Deletion
You maintain full control inside **Account / Settings**:
- **Export:** save a local JSON backup of your settings and study records via download or the native Share sheet.
- **Delete / Reset:** permanently erase all local profile data, progress, notes, reminders, and caches in-app at any time, or by uninstalling the app.

### 6. Children's Privacy
JAPAN LIFE is not directed to children under 13 and does not knowingly collect personal information from children.

### 7. Updates to This Policy
If future versions introduce optional cloud sync or native In-App Purchases, this Privacy Policy will be updated and disclosed prior to release.
