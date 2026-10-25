# Tasksrequiring.md — Human Production Cutover Checklist (Task Requirement #6)

All development, automated testing, brand sanitization (`com.nextai.technology.arrowpuzzle`), and local Backend/Android/WebGame builds are **100% complete** using official Google AdMob Test IDs and local development secrets. Before publishing to Google Play Production, a human operator must replace the following test credentials with live production credentials:

---

## 1. Google AdMob Production Ad Unit IDs
Currently configured with **Official Google AdMob Test IDs** (Requirement #3):
- **Files to update**:
  1. [`CONVERT/apps/android/build.gradle`](./apps/android/build.gradle) (`lines 17-21`)
  2. [`CONVERT/apps/android/src/main/AndroidManifest.xml`](./apps/android/src/main/AndroidManifest.xml) (`lines 16-18`)
  3. [`CONVERT/apps/android/src/main/res/values/strings.xml`](./apps/android/src/main/res/values/strings.xml) (`lines 4-8`)
  4. [`CONVERT/Backend/src/server.ts`](./Backend/src/server.ts) (`/api/v2/init` response block)

| Placement | Current Google Test ID | Action Required for Production |
|---|---|---|
| `ADMOB_TEST_APP_ID` | `ca-app-pub-3940256099942544~3347511713` | Replace with live NextAI AdMob App ID |
| `ADMOB_TEST_BANNER_ID` | `ca-app-pub-3940256099942544/6300978111` | Replace with live Banner Ad Unit ID (`game_screen`) |
| `ADMOB_TEST_INTERSTITIAL_ID` | `ca-app-pub-3940256099942544/1033173712` | Replace with live Interstitial Ad Unit ID (`game_start`, `game_continue`, `game_finish`) |
| `ADMOB_TEST_NATIVE_ID` | `ca-app-pub-3940256099942544/2247696110` | Replace with live Native Ad Unit ID |
| `ADMOB_TEST_REWARDED_ID` | `ca-app-pub-3940256099942544/5224354917` | Replace with live Rewarded Ad Unit ID (`second_chance`, `game_hint`, `game_eraser`, `game_magicstick`, `game_grid`) |

---

## 2. Google Play Billing License Key & Merchant Server Credentials
- **Files to update**:
  1. [`CONVERT/Backend/src/server.ts`](./Backend/src/server.ts) (`POST /api/v1/store/validator`)
  2. [`CONVERT/apps/android/src/main/java/com/nextai/technology/arrowpuzzle/services/NextAiPlatformServices.kt`](./apps/android/src/main/java/com/nextai/technology/arrowpuzzle/services/NextAiPlatformServices.kt) (`NextAiStoreBillingClient.CATALOG`)
- **Action Required**:
  - Register the 16 sanitized SKUs (`com.nextai.technology.arrowpuzzle.noads`, `coins_1000` .. `cyber_monday`) in Google Play Console -> Monetize -> Products -> In-app products.
  - Provide the Google Play Developer API Service Account JSON key to `CONVERT/Backend` for live Google Play Receipt Verification in `/api/v1/store/validator`.

---

## 3. Production Backend Domain & HMAC Secret
- **Files to update**:
  1. [`CONVERT/apps/android/build.gradle`](./apps/android/build.gradle) (`NEXTAI_DEFAULT_BACKEND_URL` & `NEXTAI_HMAC_SECRET`)
  2. [`CONVERT/.env.example`](./.env.example) -> `.env` on production host
- **Action Required**:
  - Point `NEXTAI_DEFAULT_BACKEND_URL` from `http://127.0.0.1:3480` to your production HTTPS domain (e.g., `https://api.arrowpuzzle.nextai.technology`).
  - Rotate `NEXTAI_HMAC_SECRET` using a 256-bit secret in your secret manager.

---

## 4. Android Release Keystore Signing (`upload-keystore.jks`)
- **File to update**:
  - [`CONVERT/apps/android/build.gradle`](./apps/android/build.gradle) (`signingConfigs.release`)
- **Action Required**:
  - Configure your production `upload-keystore.jks` credentials via environment variables (`KEYSTORE_PATH`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`) before running `:apps:android:bundleRelease`.
