# Store Submission Checklist — JAPAN LIFE (`jp.japanlife.app`)

Complete operational guide for publishing **JAPAN LIFE v1.0.0 (`versionCode 1`)** to **Google Play Console** and **Apple App Store Connect**.

---

## 1. Release Identity & Technical Targets

| Field | Value |
| --- | --- |
| App Name | `JAPAN LIFE` |
| Bundle ID / Package Name | `jp.japanlife.app` |
| Marketing Version | `1.0.0` |
| Build / Version Code | `1` |
| Android SDK | `minSdk 24` · `compileSdk 35` · `targetSdk 35` |
| Java / AGP | JDK 21 · Android Gradle Plugin `8.7.2` |
| Capacitor | v7 (`@capacitor/* ^7.0.0`) |
| Runtime Config (Mobile) | `mobileBuild: true`, `enableAdmin: false`, `billingMode: 'v1_free'` |
| Supported Locales (10) | `vi`, `ja`, `en`, `zh-CN` (`zh-rCN`/`zh-Hans`), `ko`, `fil`, `ne`, `id` (`in`), `my`, `pt-BR` (`pt-rBR`) |

---

## 2. Pre-Submission Verification (Local / CI)

Run on a machine with Node 22 + Python 3 (and `npm install` on a networked machine before Capacitor sync):

```bash
# 1. Regenerate WebP assets, PWA icons, Android mipmaps, iOS opaque RGB AppIcons, splashes
python3 scripts/generate-assets.py

# 2. Syntax check, unit tests, and mobile production bundle
npm run lint
node --test
node scripts/build-web.mjs --mobile

# 3. Install Capacitor dependencies & sync native platforms (networked machine / CI)
npm install
npx cap sync android
npx cap sync ios
```

> **Note:** Verify `dist/index.html` contains `mobileBuild: true`, `enableAdmin: false`, and `billingMode: 'v1_free'` (never `web_demo` on store submissions!).

---

## 3. Google Play Console Checklist

### 3.1 Generate Upload Keystore (Run ONCE — Store Backups Safely!)
```bash
keytool -genkeypair -v \
  -keystore japan-life-upload.keystore \
  -alias japan-life-upload \
  -keyalg RSA -keysize 2048 -validity 10000
```
Encode to base64 for GitHub Actions secret:
```bash
base64 -w 0 japan-life-upload.keystore
```
Configure GitHub Repository Secrets:
- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Run **GitHub Actions → Android Release** to produce the signed `.aab` (`app-release.aab`) and `.apk`.

### 3.2 Play Console Declarations
- **Play App Signing:** Enable (recommended; upload keystore signs the upload bundle).
- **Target API Level:** `35` (Android 15) — compliant with current Play policy.
- **Permissions Justification:**
  - `INTERNET` / `ACCESS_NETWORK_STATE`: public weather & JPY FX rate requests.
  - `ACCESS_COARSE_LOCATION` / `ACCESS_FINE_LOCATION`: optional foreground-only lookup for local Japan weather and nearby essential places (marked `uses-feature required="false"`).
  - `POST_NOTIFICATIONS`: optional local reminders (trash schedule, SRS review, visa renewal).
  - `VIBRATE`: tactile haptics.
- **Data Safety Form:**
  - *Does your app collect or share any of the required user data types?* → **Yes** (only if declaring optional ephemeral Location coordinates sent to Open-Meteo API for weather; **not** linked to identity, **not** used for advertising, processed ephemerally).
  - *Data encrypted in transit?* → **Yes** (HTTPS only, `usesCleartextTraffic="false"`).
  - *Do you provide a way for users to request data deletion?* → **Yes** (in-app local data reset + uninstall; no server accounts in v1.0).
  - *Tracking / Ads?* → **No ads**, **No tracking SDKs**.
- **Content Rating (IARC):** Complete questionnaire → **Everyone / PEGI 3 / 3+**.
- **Government Apps Declaration:** Select **No** (informational companion; clearly cites official links without pretending to be a government agency).
- **Financial Features:** Select **No** (currency converter is read-only informational reference; no banking/payments/loans in v1.0).
- **Store Listing Localization:** Paste entries from [`store-metadata/locales.json`](../store-metadata/locales.json) for all 10 languages.
- **Visual Assets Required:**
  - App Icon `512×512` PNG (use `assets/icons/icon-512-maskable.png` or `icon-512.png`).
  - Feature Graphic `1024×500` PNG.
  - Phone screenshots (min 2, ideally 4–8 per locale, e.g., `1080×1920`).
- **Privacy Policy URL:** Host `docs/PRIVACY_POLICY.md` publicly (e.g., GitHub Pages or your domain) and paste the HTTPS URL.

---

## 4. Apple App Store Connect Checklist

### 4.1 macOS / Xcode Setup & Signing
On macOS (or via **GitHub Actions → iOS Release** on `macos-15`):
1. Ensure Xcode 16+ is installed.
2. Run `npm install && node scripts/build-web.mjs --mobile && npx cap add ios` (only once if `ios/App/App.xcworkspace` has not been generated yet by Capacitor CLI) followed by `npx cap sync ios`.
   - Preserve our customized `ios/App/App/Info.plist`, `PrivacyInfo.xcprivacy`, `Assets.xcassets/AppIcon.appiconset`, and 10 `*.lproj/InfoPlist.strings`.
3. Open `ios/App/App.xcworkspace` in Xcode:
   - Confirm Bundle ID = `jp.japanlife.app`, Version = `1.0.0`, Build = `1`.
   - Confirm all 10 localizations are listed in Project → Info → Localizations.
   - Confirm `PrivacyInfo.xcprivacy` is included in the **App** target's *Copy Bundle Resources*.
   - Confirm all iOS icons in `AppIcon.appiconset` are opaque RGB (no alpha channel — already verified by `scripts/generate-assets.py`!).
4. Configure GitHub Secrets for CI release:
   - `APPLE_CERT_BASE64`, `APPLE_CERT_PASSWORD`
   - `APPLE_PROVISIONING_PROFILE_BASE64`, `KEYCHAIN_PASSWORD`
   - `APPLE_TEAM_ID`
   - `APP_STORE_CONNECT_API_KEY_ID`, `APP_STORE_CONNECT_API_ISSUER_ID`, `APP_STORE_CONNECT_API_KEY_BASE64`

### 4.2 App Store Connect Declarations
- **App Privacy ("Nutrition Labels"):**
  - *Location → Coarse Location*: App Functionality only, **Not Linked to You**, **Not Used for Tracking** (matches `PrivacyInfo.xcprivacy`).
  - *All other data types*: **Data Not Collected**.
- **Export Compliance:** `ITSAppUsesNonExemptEncryption = false` (already declared in `Info.plist`).
- **Age Rating:** `4+` (educational & lifestyle; no mature/gambling/UGC content).
- **Primary / Secondary Categories:** Primary: **Education** · Secondary: **Lifestyle** (or **Reference**).
- **Screenshots:** Required iPhone `6.9"` (`1320×2868`) or `6.5"` (`1284×2778` / `1242×2688`), plus iPad `13"` if supporting iPad.
- **Metadata:** Paste localized Title (<= 30), Subtitle/Short Description, Keywords (<= 100), Description, and Release Notes from [`store-metadata/locales.json`](../store-metadata/locales.json).

### 4.3 Suggested App Review Notes (Prevent Rejections!)
Paste into App Store Connect → **App Review Information → Notes**:

> **App Summary & Native Functionality (Guideline 4.2):**  
> JAPAN LIFE is an offline-first multilingual companion (10 languages) for residents, students, and workers in Japan combining daily-life tools (trash calendar, visa reminders, emergency phrasebook with direct `tel:` dialing to 119/110, weather & JPY currency converter with offline cache) and Japanese study tools (SRS flashcards, JLPT/JFT-Basic/Tokutei Ginou practice quizzes). Native integrations include local notifications, geolocation (foreground when-in-use), haptics, native share/file export, Capacitor Preferences persistence, system status bar/splash handling, and native Maps/Browser links.
>
> **No Account Required & Data Deletion (Guideline 5.1.1(v)):**  
> Version 1.0.0 stores all user preferences and study progress locally on the device with no remote user accounts or cloud tracking. Users can export their data and permanently erase/reset all local data inside **Account → Data Management** at any time.
>
> **Billing & In-App Purchase (Guideline 3.1.1):**  
> Version 1.0.0 launches completely free (`billingMode: 'v1_free'`) with all courses and mock exams unlocked and zero external payment links or web checkout UI shown inside the mobile app. Any future paid digital content will use native Apple StoreKit In-App Purchase.
>
> **Safety, Medical & Government Disclaimer (Guideline 1.4.1):**  
> All emergency, healthcare, visa, and tax content is educational/informational only and links directly to official Japanese government agencies (`moj.go.jp`, `digital.go.jp`, `nta.go.jp`). No affiliation with the Government of Japan is claimed. Emergency dialing confirms before opening the system dialer for 119/110.
>
> **Permissions (Guideline 5.1.1(ii)):**  
> `NSLocationWhenInUseUsageDescription` is triggered only on user tap for local weather/nearby places. `NSMicrophoneUsageDescription` and `NSSpeechRecognitionUsageDescription` are reserved strictly for optional pronunciation practice. All purpose strings are localized into all 10 supported languages. No App Tracking Transparency prompt is needed because no tracking occurs.

---

## 5. Future Transition to Paid IAP (`--billing=iap`)

When ready to monetize:
1. Register matching product SKUs in App Store Connect and Google Play Console.
2. Integrate native StoreKit 2 / Google Play Billing plugin inside `js/services/iap.js`.
3. Rebuild mobile artifacts with `node scripts/build-web.mjs --mobile --billing=iap` (or choose `billing_mode: iap` in GitHub Actions `workflow_dispatch`).
4. Update `docs/PRIVACY_POLICY.md`, `docs/TERMS_OF_SERVICE.md`, Play Data Safety, and Apple Privacy Labels for Purchase History.
