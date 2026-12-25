# JAPAN LIFE

Ứng dụng đa nền tảng (Web / PWA / Android / iOS qua Capacitor) hỗ trợ người nước ngoài sinh sống, học tập và làm việc tại Nhật Bản — **v1.0.0** (`jp.japanlife.app`).

## Hỗ trợ 10 ngôn ngữ

| Mã | Ngôn ngữ | Tiền tệ mặc định |
| --- | --- | --- |
| `vi` | Tiếng Việt | `VND` |
| `ja` | 日本語 (Tiếng Nhật) | `JPY` |
| `en` | English (Tiếng Anh) | `USD` |
| `zh-CN` | 简体中文 (Tiếng Trung giản thể) | `CNY` |
| `ko` | 한국어 (Tiếng Hàn) | `KRW` |
| `fil` | Filipino (dựa trên tiếng Tagalog) | `PHP` |
| `ne` | नेपाली (Tiếng Nepal) | `NPR` |
| `id` | Bahasa Indonesia (Tiếng Indonesia) | `IDR` |
| `my` | မြန်မာဘာသာ (Tiếng Myanmar Unicode) | `MMK` |
| `pt-BR` | Português (Brasil) | `BRL` |

Toàn bộ 10 từ điển nằm trong `js/i18n/locales/` với **681 khóa đồng bộ 100%** (0 thiếu, 0 rỗng, 0 Zawgyi).

## Tính năng chính

- **Giao diện Mobile-first & PWA Offline-first**: Thanh điều hướng dưới cùng 5 tab (`Bottom Tab Bar`), hỗ trợ Safe Area tai thỏ/Home indicator, chế độ **Sáng / Tối / Theo hệ thống**, bộ chọn 10 ngôn ngữ, tối ưu ảnh WebP (-89.9% dung lượng), Service Worker precache toàn bộ module JS/asset cho ngoại tuyến.
- **Cuộc sống Nhật Bản (9 phân hệ)**:
  - Tìm địa điểm gần đây (22 địa điểm 6 thành phố, định vị GPS Haversine, mở Apple/Google Maps).
  - Bản đồ tương tác đa thành phố (Tokyo, Osaka, Kyoto, Nagoya, Fukuoka, Sapporo) hỗ trợ kéo/phóng 2 ngón (Pointer Events).
  - Thời tiết trực tiếp (**Open-Meteo API** có cache offline) & chỉ số sinh hoạt.
  - Giao thông (lộ trình chuẩn xác Tokyo, Osaka ↔ Kyoto, Haneda/Narita tách biệt).
  - Tỷ giá tiền tệ trực tiếp (**ExchangeRate-API**, **10 cặp tiền tệ JPY**, cập nhật tức thì & so sánh phí chuyển tiền).
  - Lịch nghỉ lễ Nhật Bản **2026–2028** (51 ngày lễ, chạm xem chi tiết trên mobile).
  - Lịch đổ rác (**8 quận/thành phố**, nhắc nhở Local Notifications, tra cứu 16 món).
  - Bệnh viện & Cấp cứu (`119` / `110` / `#7119` / `0570-000-911` có xác nhận gọi, **Thẻ Y tế ICE song ngữ toàn màn hình**, checklist động đất/thiên tai, phát âm mẫu câu).
  - Thủ tục hành chính (bộ đếm ngược hạn **Visa / Zairyu**, liên kết chính phủ Nhật chính thức).
- **Học tiếng Nhật (8 phân hệ)**: Hiragana/Katakana + Quiz, Từ vựng N5–N1, Ngữ pháp N5–N1, Kanji + bảng vẽ luyện viết tay HiDPI Pointer Events, Luyện nghe, Luyện đọc, Luyện nói Shadowing (nhận diện giọng nói thật / tự kiểm tra trung thực), **Flashcard SRS thuật toán SM-2 thật**.
- **Japan Academy (7 phân hệ)**: Video bài giảng có thanh tua tương tác, Khóa học (tiến độ tính thật theo video đã học), Phòng thi thử JLPT / JFT-Basic / Tokutei Ginou / VIP (bảo vệ rời bài thi `leaveGuard`, giữ nguyên icon `⏱`), Thư viện PDF (kiểm tra quyền, xuất file an toàn không dùng `document.write`).
- **Tài khoản, Cài đặt & Pháp lý**: Hồ sơ cá nhân + Thẻ ICE/hạn Visa, Khóa học của tôi, Lịch sử học tập (heatmap 56 ngày JST thật), Kết quả thi, Đơn hàng (chống trùng giao dịch), Cài đặt (10 ngôn ngữ, Theme, Thông báo, **Sao lưu/Khôi phục JSON**, **Xóa toàn bộ dữ liệu 2 bước**), Pháp lý 4 tab (Quyền riêng tư, Điều khoản, Miễn trừ y tế, Nguồn dữ liệu chính thức).

## Bảo mật & Tuân thủ Store (Google Play / Apple App Store)

- **Content-Security-Policy (CSP)** nghiêm ngặt trong `index.html`, zero inline `<script>`, cấu hình runtime khóa cứng `Object.freeze` trong `js/config.js`.
- **Phân quyền Admin tách biệt**: Bản build mobile (`--mobile`) loại bỏ hoàn toàn mã nguồn `admin.js` (thay bằng stub khóa truy cập), khóa cứng `enableAdmin: false`.
- **Thanh toán tuân thủ Store 3.1.1 / Play Payments**: Mặc định chế độ `v1_free` (miễn phí trải nghiệm 100%, không hiển thị thanh toán ngoài PayPay/Visa/Konbini trên bản mobile); khung **In-App Purchase (`js/services/iap.js`)** đã sẵn sàng cho bản trả phí (`--billing=iap`).
- **Bảo vệ dữ liệu & XSS**: `escapeHtml()`, `sanitizeUrl()`, `sanitizeLocalAssetPath()`, chặn prototype pollution & giới hạn 2 MB khi nhập JSON backup, xóa dữ liệu trả về hồ sơ trắng (không giữ PII).
- **Android**: `compileSdk/targetSdk 35`, `minSdk 24`, `allowBackup="false"`, HTTPS-only, `FileProvider` thu hẹp vào `exports/`, 11 `strings.xml`.
- **iOS**: `Info.plist` (`arm64`, 10 `CFBundleLocalizations`), `PrivacyInfo.xcprivacy` (`NSPrivacyTracking = false`), 10 `*.lproj/InfoPlist.strings`, 15 AppIcons RGB không alpha.

## Lệnh phát triển, kiểm thử & đóng gói

```bash
# Chạy cục bộ (Web Zero-build)
python3 -m http.server 4173

# Build bản phát hành mobile (dist/)
node scripts/build-web.mjs --mobile
# hoặc npm run build:mobile

# Tạo lại ảnh WebP, Icons & Splash (cần Python 3 + Pillow)
python3 scripts/generate-assets.py

# Kiểm thử tự động (46 tests)
node --test tests/*.test.mjs

# Kiểm tra cú pháp & Lint
find js scripts tests -name '*.js' -o -name '*.mjs' | sort | xargs -n1 node --check && node --check sw.js
eslint js/ scripts/ tests/ sw.js
```

## Đóng gói Native & Nộp Store

Trên máy có Internet (hoặc qua GitHub Actions workflows trong `.github/workflows/`):

```bash
npm install
npm run build:mobile
npx cap sync android   # mở bằng Android Studio để xuất AAB/APK đã ký
npx cap sync ios       # trên macOS: mở bằng Xcode để archive & đẩy TestFlight
```

Xem chi tiết hướng dẫn phát hành & tài liệu pháp lý tại:
- [docs/STORE_SUBMISSION.md](./docs/STORE_SUBMISSION.md)
- [docs/PRIVACY_POLICY.md](./docs/PRIVACY_POLICY.md)
- [docs/TERMS_OF_SERVICE.md](./docs/TERMS_OF_SERVICE.md)
- [store-metadata/locales.json](./store-metadata/locales.json)
