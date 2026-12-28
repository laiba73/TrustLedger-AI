# TrustLedger AI

[![Open in Bolt](https://bolt.new/static/open-in-bolt.svg)](https://bolt.new/~/sb1-ezmnkrma)

Udhaar (credit) ledger for small shopkeepers: voice or manual entry, rule-based risk colours, WhatsApp reminder texts, CSV/PDF export, packaged for Android with Capacitor 9.

> **Honest note about the name:** the "AI" refers to the voice-entry and risk-flagging experience. **The risk status is a deterministic, rule-based heuristic — not a trained machine-learning model and not an LLM.** Paid plans are simulated demos; no real payment is processed.

## Current status at a glance

| Area | Status | What that means today |
|---|---|---|
| Customer ledger (add / edit / delete, search, credit limit, sample data) | Working | React UI backed by on-device `localStorage`; included in the passing typecheck, lint and production web build. |
| Udhaar / payment entries (manual add, edit, delete) | Working | Balance updates immediately; balance and export logic are unit-tested. |
| Rule-based risk status | Working | Exact rules are documented below and covered by 18 unit tests. **Not ML / not a trained model.** |
| Voice command parser (`parseVoiceText`) | Working | Handles English, Roman Urdu and Urdu-script examples listed below; covered by 29 unit tests. |
| Voice capture | Partial | Browser Web Speech API path and Android `@capacitor-community/speech-recognition` path (permission request, partial results, end-of-speech finalisation) are implemented. **Not yet tested on a physical Android device**; Android speech recognition needs internet and the Google speech service. |
| Dashboard & reports (browser) | Working | Outstanding total, recovery rating, top-3 reminder list, Pro overdue total, Business priority list. |
| WhatsApp reminders | Partial | Three tone templates, PK phone normalisation and `wa.me` links are built and unit-tested. Opening WhatsApp from the installed Android app is **untested on a device**. Reminder text is English (Latin script). |
| CSV / PDF / JSON export in the browser | Working | CSV builder and printable statement are unit-tested; browser uses Blob download for CSV/JSON and the print dialog for PDF. |
| Save + Share on Android | Partial | CSV/JSON/PDF are written to the app cache with `@capacitor/filesystem` and handed to the Android share sheet with `@capacitor/share`. Code compiles as part of the Android project; **not yet tested on a physical device**. |
| Free / Pro / Business plan gating | Working (simulated) | Plans are switched locally with "Simulate Upgrade (Demo)". **No payment provider, no real billing.** |
| English / Urdu UI | Partial | Translation dictionary and RTL layout exist; not proofread by a native Urdu speaker, and reminders/PDF/print labels stay in English. |
| Android debug APK build (CI) | Working | Capacitor 9 Android project regenerated as `com.trustledger.app`; the GitHub Actions workflow builds `app-debug.apk` and uploads the `trustledger-debug-apk` artifact (verified green on `main`). **The APK has not yet been installed or exercised on a phone** — see [Not yet verified](#not-yet-verified-be-aware). |
| Real payments / subscriptions | Planned | Pro ($5/month) and Business ($10/month) are displayed prices only. |
| Cloud backup & sync | Planned | Marked "Coming soon" in the app. JSON backup is a local download/share only — **there is no restore/import yet**. |
| Multiple shops | Planned | Listed as "Coming soon" on the Business card. |
| Automatic / scheduled reminders | Planned | Not implemented; every reminder is manual. |
| Signed release build, Play Store, iOS | Planned | Only a debug-APK workflow exists. |
| Field evaluation with real shopkeepers | Planned | Protocol is outlined under [Evaluation plan](#evaluation-plan); not started. |

## Overview

TrustLedger AI is an offline-first credit ledger ("udhaar khata") for small shopkeepers. It is a React + Vite web app that is also wrapped as an Android app with Capacitor 9 (`appId: com.trustledger.app`, `appName: TrustLedger AI`).

With the app a shopkeeper can:

- keep a customer list with phone numbers and an optional credit limit;
- record **udhaar** (credit given) and **payment** entries manually, or by voice in English, Roman Urdu or Urdu script;
- see a colour-coded risk status with a plain-language reason for every customer;
- generate a friendly, firm or formal reminder message and open it in WhatsApp;
- export a CSV, print/save a PDF statement, and (Business plan) download a JSON backup.

All data is stored on the device in `localStorage` under `trustledger.*` keys (`customers`, `entries`, `plan`, `shopName`, `lang`). There is no account, server, backend, or analytics. Data saved under the old `creditledger.*` and `trustledger-ai.*` key prefixes is migrated automatically on load. The interface can be switched between English and Urdu (RTL).

## Why TrustLedger AI

- **Paper ledgers and memory fail.** Shopkeepers forget who owes how much and since when. The app keeps a per-customer balance and full history.
- **Late payments are hard to spot.** Each customer gets a simple red / yellow / green flag with a reason, and the Home screen lists the top three people to remind.
- **Typing is slow when hands are busy.** The shopkeeper can speak one sentence such as "Ali ko 500 ka udhaar diya" and confirm the parsed draft; the manual form is always available as a fallback.
- **Reminders are awkward to write.** Three ready tones (friendly, firm, formal) are suggested by risk level and can be edited before opening a `wa.me` link.
- **Low-cost, low-setup, private by design.** No signup, no server, no analytics; it works without connectivity except Android speech recognition, which uses Google's speech service and therefore needs internet.
- **Realistic path to revenue.** Free / Pro / Business tiers are designed into the UI, but are currently a demo simulation only.

## Architecture

![TrustLedger AI architecture diagram](docs/architecture.svg)

The diagram is also available as a standalone SVG: [`docs/architecture.svg`](docs/architecture.svg).

- **Presentation (`src/components`, `src/App.tsx`)** — Home, Customers, Reports tabs plus modals for voice entry, customer/entry forms, reminders, upgrades and delete confirmations.
- **State & persistence (`src/lib/useStore.ts`, `src/lib/storage.ts`)** — small React hooks that read/write JSON to `localStorage`; no global state library.
- **Domain logic (`src/lib/risk.ts`, `voice.ts`, `reminders.ts`, `exports.ts`)** — pure TypeScript functions for balance/risk rules, voice parsing, reminder text and export building. These are covered by Vitest unit tests.
- **Platform adapters (`src/lib/voice.ts`, `src/lib/exports.ts`, `src/lib/platform.ts`)** — the same web code detects Capacitor at runtime: Web Speech API + Blob download/print iframe in the browser; speech-recognition, Filesystem and Share plugins on Android.
- **Android shell (`android/`)** — Capacitor 9.2.1 project using AGP 9.4.1, Gradle 9.8.2, compileSdk/targetSdk 37 and minSdk 26. `MainActivity` loads the built web assets from the app package; `AndroidManifest.xml` declares internet, microphone, a FileProvider and package-visibility queries.
- **CI (`.github/workflows/build-apk.yml`)** — GitHub Actions builds the web app, syncs Capacitor and runs `./gradlew assembleDebug`, then uploads the debug APK as an artifact.

## User flow

![TrustLedger AI user flow diagram](docs/user-flow.svg)

The diagram is also available as a standalone SVG: [`docs/user-flow.svg`](docs/user-flow.svg).

1. **Add a customer** — Customers tab → Add Customer (name, phone, credit limit; `0` means no limit). "Load sample data" adds six demo customers that exercise every risk colour.
2. **Record an entry — voice or manual**
   - *Voice:* Home → Voice Entry → tap the mic and speak. Speech is transcribed (Web Speech API in Chromium-based browsers, speech-recognition plugin on Android), then `parseVoiceText` turns the transcript into an editable draft.
   - *Manual:* Customers tab → plus icon (or Add Entry on a customer) → choose Udhaar or Payment, enter amount, date and optional note.
3. **Confirm** — the voice draft is prefilled and fully editable (customer name, type, amount, note). The customer is matched case-insensitively on exact name, or a new customer is created with an empty phone and limit `0` when saved. Nothing is saved until Save/Confirm is tapped.
4. **Save → risk status** — the entry is stored, the balance is recalculated as udhaar minus payments, and the customer's rule-based colour and reason are shown on Home, Customers, Customer Detail and Reports.
5. **Reminder (optional)** — Customer Detail → Send Reminder. Pick the tone (ordered by risk), edit the message if needed, then "Send on WhatsApp" opens a `wa.me` link. Custom shop name is a Business feature; lower plans use "hamara dukán".
6. **Plan gate and export** — Reports tab:
   - **Free:** exports and JSON backup are locked; tapping them opens the Upgrade modal ("Simulate Upgrade — Demo", no real payment).
   - **Pro:** unlocks CSV download and PDF print/save, plus the overdue amount on Reports.
   - **Business:** adds a custom shop name, JSON backup download and the priority reminder list.
7. **Done** — dashboard totals update; the loop repeats for the next entry or customer.

## How it works

### Balance

For each customer, `balance = Σ udhaar − Σ payment` over all of that customer's entries (`balanceOf` in `src/lib/risk.ts`). Entries are sorted newest first by date.

### Exact risk rules

Risk is computed by `computeRisk` in `src/lib/risk.ts`. The first matching row wins:

| # | Condition | Level | Reason code | English label shown |
|---|---|---|---|---|
| 1 | `balance ≤ 0` | green | `settled` | Balance cleared |
| 2 | `days > 30` | red | `over30` | No payment for over 30 days |
| 3 | `creditLimit > 0` and `balance > creditLimit` | red | `overLimit` | Balance is over the credit limit |
| 4 | `days > 14` | yellow | `over14` | No payment for over 14 days |
| 5 | `creditLimit > 0` and `balance ≥ 0.8 × creditLimit` | yellow | `near80` | Balance is 80% or more of the credit limit |
| 6 | otherwise | green | `ok` | Recent activity, within limit |

- **`days`** = whole days between today (local midnight) and the **anchor** date. The anchor is the most recent payment date if the customer has any payment; otherwise it is the earliest udhaar date. A settled balance (row 1) returns early with `days = 0` and `percentOfLimit = null`, so days are only meaningful while `balance > 0`. Note that `days` is literally time since the last payment (or since the earliest udhaar when no payment exists) — it is not ageing of individual invoices.
- **`percentOfLimit`** = `round(balance / creditLimit × 100)` when `creditLimit > 0`, otherwise `null`. With no limit, rows 3 and 5 never trigger.
- **Rows are strictly ordered.** For example, a balance over the limit and more than 30 days old reports `over30` (both are red); a balance equal to the limit is not "over limit" and falls through to `near80`.
- **Boundaries are exclusive where written:** 14 days is still green (`ok`), 15 days is yellow (`over14`); 30 days is yellow (`over14`), 31 days is red (`over30`); exactly 80% of the limit is yellow (`near80`), just below is green (`ok`).
- **This is a rule-based heuristic, not a trained model.** There is no machine learning, no statistical probability, no LLM call, and no training data. The thresholds (14 days, 30 days, 80%, 100% of limit) are hard-coded product choices and have not been validated against real repayment data.
- Derived dashboard numbers: Home recovery rating = `round(totalPaid / totalCredit × 100)` (0 when no credit has been given); Reports overdue amount (Pro) = sum of balances where `days > 30`; priority ordering sorts by risk level (red → yellow → green) then by largest balance.

### Plans and gating (simulated)

| Plan | Displayed price | What it unlocks in the app |
|---|---|---|
| Free | $0 | Full ledger, voice entry, manual entries, risk status, basic reminders, dashboard. |
| Pro | $5/month | CSV download, PDF export (print on web; PDF file + share sheet on Android), and the "Overdue amount (over 30 days)" figure on Reports. |
| Business | $10/month | Everything in Pro, plus a custom shop name on PDF statements and reminders, JSON backup download, and the priority reminder list on Reports. |

The Upgrade modal says "Demo — no real payment is processed." Choosing a plan just writes `free` / `pro` / `business` to `localStorage` via `usePlan()`; there is no checkout, receipt, entitlement check or server. "Cloud backup" and "Multiple shops" are shown as **Coming soon** and do nothing.

### Reminders

`buildReminder` in `src/lib/reminders.ts` produces English messages in three tones: friendly (first name), firm (first name, days outstanding, 3-day ask) and formal (full name). Tone ordering by risk: red → firm, formal, friendly; yellow → formal, firm, friendly; green → friendly, formal, firm. Messages can be edited in the modal.

`toWaNumber` converts Pakistani formats (`03001234567`, `0321 9876543`, `0345-1122334`, `+92 300 1234567`) to `923XXXXXXXXX`; other numbers with 10+ digits are passed through best-effort, and short/invalid numbers produce a `wa.me/?text=…` link without a recipient.

### Exports

- **CSV (`buildCsv`)** — UTF-8 BOM, header `Customer Name, Phone, Total Credit Amount, Risk Status, Last Updated Date`; balance is rounded; risk labels are `Safe` / `Warning` / `High Risk`; last updated date is the newest entry date. Browser: Blob download. Android: written to `Directory.Cache` as UTF-8, then handed to the share sheet.
- **PDF (`exportPdf`)** — English statement with title `<shop name or TrustLedger AI> - Credit Statement`, table of customers (name, phone, balance, risk status, last entry) and total outstanding. Browser: opens the print dialog in a hidden iframe so the user can "Save as PDF". Android: generated with jsPDF + jsPDF-AutoTable, written to `Directory.Cache` as base64 and opened in the share sheet. Urdu text is not rendered in the PDF (English labels only).
- **JSON backup (`downloadJsonBackup`)** — Business plan only. Exports `{ app, schema: 1, exportedAt, shopName, customers, entries }` as `trustledger-backup-YYYY-MM-DD.json` via browser download or the Android share sheet. There is **no import/restore** feature yet.

## Tech stack

| Layer | Technology |
|---|---|
| Web UI | React 18.3.1, TypeScript 5.5, Tailwind CSS 3.4, lucide-react icons, Vite 5.4 |
| State / storage | React hooks + `localStorage` (no backend, no database) |
| Android | Capacitor 9.2.1 (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`), AGP 9.4.1, Gradle 9.8.2, compileSdk/targetSdk 37, minSdk 26, Java 21 |
| Capacitor plugins | `@capacitor-community/speech-recognition` 9.0.0, `@capacitor/filesystem` 9.0.0, `@capacitor/share` 9.0.3 |
| Voice | Web Speech API in the browser (Chromium-based browsers); Android `SpeechRecognizer` via the community plugin (needs internet / Google speech service) |
| Documents | jsPDF 4.2.1 + jspdf-autotable 5.0.9, print-to-PDF iframe on web |
| Quality | ESLint 9 + typescript-eslint, Vitest 3.2.7 |
| CI | GitHub Actions (`ubuntu-latest`, Node 24, Temurin JDK 21, Android SDK platform `android-37.0`, build-tools 36.0.0) |

### Third-party tools and AI assistance

- **Original build:** the app was created with **[Bolt.new](https://bolt.new)** (see the Bolt badge above and the `.bolt/` folder with the original prompt and project memory).
- **Rename, fixes and packaging:** the TrustLedger AI rename, Capacitor 9 regeneration, voice/plan wiring, tests, CI workflow and this README were done with an **AI coding agent (OpenCode using a DeepSeek model)**.
- **Libraries/services:** the open-source packages listed above, plus GitHub (hosting and Actions). No analytics, crash reporting, payment, speech-to-text or LLM APIs are called by the app itself.

## Repository structure

```text
.
├── .github/workflows/build-apk.yml   # CI: web checks/build → cap sync → Gradle assembleDebug → APK artifact
├── .bolt/                            # Bolt.new prompt + project memory from the original build
├── android/                          # Capacitor 9 Android project (appId com.trustledger.app)
│   ├── app/src/main/AndroidManifest.xml
│   ├── app/src/main/java/com/trustledger/app/MainActivity.java
│   ├── app/src/main/res/             # launcher icons, splash screens, styles, strings, file_paths.xml
│   ├── app/build.gradle
│   ├── build.gradle / variables.gradle / settings.gradle / capacitor.settings.gradle
│   └── gradlew / gradlew.bat / gradle/wrapper/
├── docs/
│   ├── architecture.svg              # architecture diagram embedded above
│   └── user-flow.svg                 # user flow diagram embedded above
├── src/
│   ├── App.tsx                       # tabs, modals, plan gating, export handlers
│   ├── main.tsx / index.css
│   ├── components/                   # Home, CustomerList, CustomerDetail, CustomerForm, EntryForm,
│   │                                 # VoiceModal, ReminderModal, Reports, UpgradeModal, Modal,
│   │                                 # ConfirmModal, RiskChip
│   ├── lib/
│   │   ├── risk.ts                   # balance + rule-based risk rules
│   │   ├── voice.ts                  # speech session (native/web) + parseVoiceText
│   │   ├── reminders.ts              # tone order, message templates, wa.me links
│   │   ├── exports.ts                # CSV, PDF, JSON, printable statement
│   │   ├── useStore.ts               # localStorage hooks + sample data
│   │   ├── storage.ts                # safe load/save, legacy key migration, uid, todayISO
│   │   ├── i18n.ts                   # English/Urdu dictionary, fmtMoney, isRTL
│   │   ├── platform.ts               # isNative, openExternal
│   │   └── types.ts
│   └── types/speech-recognition.d.ts # Web Speech API typings
├── tests/                            # Vitest unit tests (risk, voice parser, reminders, exports)
├── capacitor.config.ts               # appId, appName, webDir
├── index.html
├── package.json / package-lock.json
├── vite.config.ts / tsconfig*.json / tailwind.config.js / postcss.config.js / eslint.config.js
└── README.md
```

Generated folders such as `node_modules/`, `dist/`, `android/.gradle/`, `android/app/build/` and the copied web assets in `android/app/src/main/assets/public/` are git-ignored.

## Getting started

**Prerequisites:** Node.js **24 or newer** and npm. (`@capacitor/cli` 9.2.1 declares `node >= 24.0.0`.) A Chromium-based browser is recommended for trying voice entry on the web.

```bash
npm ci            # reproducible install from package-lock.json (or: npm install)
npm run dev       # start the Vite dev server (prints the local URL, usually http://localhost:5173)
npm run build     # production web build → dist/
npm run preview   # serve the production build locally
npm run typecheck # TypeScript, no emit
npm run lint      # ESLint
npm test          # Vitest unit tests
```

Open the app, go to the **Customers** tab and press **Load sample data** to explore the risk colours and reminder flow without entering data by hand. Everything is stored in the browser's `localStorage` for that origin.

For Android work, rebuild the web app and copy it into the native project whenever `src/` changes:

```bash
npm run build
npx cap sync android
```

## Build the APK without Android Studio

No Android Studio is needed. Pick either path.

### Option A — GitHub Actions (recommended, no local Android SDK)

The workflow is in [`.github/workflows/build-apk.yml`](.github/workflows/build-apk.yml). It runs on every push to `main`, on pull requests, and manually via **workflow_dispatch**.

1. On GitHub open the repository → **Actions** → **Build Android APK** → choose the latest run (or **Run workflow** on `main`).
2. Wait for the job **Build debug APK** to finish green.
3. On the run page, download the artifact **`trustledger-debug-apk`** (a zip).
4. Unzip it to get **`app-debug.apk`**.
5. Install it on a phone (Android 8.0 / API 26 or newer): transfer the file and allow "Install unknown apps", or with a connected device run `adb install -r app-debug.apk`.

What the workflow does: `ubuntu-latest`, Node 24, Temurin JDK 21, checks that the runner's preinstalled Android SDK contains `platforms;android-37.0` and `build-tools;36.0.0` (installing them with `sdkmanager` only if the image lacks them), then `npm ci` → `npm run typecheck` → `npm test` → `npm run build` → `npx cap sync android` → `chmod +x ./gradlew && ./gradlew assembleDebug --no-daemon` inside `android/` → upload `android/app/build/outputs/apk/debug/app-debug.apk` (fails if the file is missing).

> The APK is a **debug** build, signed automatically with the standard Android debug keystore. It is for testing/sideloading, not for Play Store submission. See the repository's **Actions** tab for the current build status.

### Option B — local command line

Prerequisites: Node.js 24+, JDK 21, Android SDK command-line tools with **platform `android-37.0`** and **build-tools `36.0.0`**, and `ANDROID_HOME` (or `ANDROID_SDK_ROOT`) pointing at the SDK. The Gradle wrapper downloads Gradle 9.8.2 itself.

```bash
npm ci
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
# Windows: gradlew.bat assembleDebug
```

The APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.

### Android project details

- **App identity:** application id / namespace `com.trustledger.app`, label `TrustLedger AI`, version 1.0 (versionCode 1).
- **SDK levels:** minSdk 26 (Android 8.0), compileSdk/targetSdk 37; Java 21 source/target compatibility (required by Capacitor 9 plugins).
- **Permissions & visibility:** `INTERNET` (speech recognition needs Google's service), `RECORD_AUDIO` (requested at runtime by the speech plugin), `<queries>` for `android.speech.RecognitionService` and HTTPS `VIEW` intents (for `wa.me` links).
- **File sharing:** `FileProvider` with authority `${applicationId}.fileprovider` and `res/xml/file_paths.xml` exposing the cache directory, so `@capacitor/share` can share CSV, PDF and JSON files written by `@capacitor/filesystem`.
- **Icons/splash:** the existing launcher PNGs, adaptive icon and splash screens are kept from the earlier Android project.

## Voice commands

### How a sentence is parsed

`parseVoiceText(text)` in `src/lib/voice.ts` is intentionally simple and deterministic:

1. **Amount:** the first number in the sentence (`120`, `1,500`, `120.50`); it must be greater than 0.
2. **Type:**
   - **Payment** if the sentence matches a payment keyword: `adaigi` / `adigi` / `adeigi` variants (e.g. `adaigi`, `adaaigi`), `ada ki…` (`ada ki`, `ada kiye`, `ada kiya`), `paid`, `pay`, `payment`, `wasool`, `vasool`, or Urdu `پیسے`/`رقم` followed by `وصول` or `ادا`. English keywords are word-bounded, so `rupay` is not mistaken for `pay`.
   - **Udhaar** if it matches an udhaar keyword: `udhaar`, `udhar`, `credit`, `liya`, `diya`, `bought`, `khareeda`, `خریدا`, `ادھار` / `اُدھار`.
   - **Default:** if neither matches, the entry is treated as **udhaar** (so "Ali 500" works). If both payment and udhaar keywords appear, payment wins.
3. **Name:** words before the first digit, minus stop words (`of`, `ka`, `ki`, `ko`, `rupees`, `rs`, `for`, `paid`, `pay`, `udhaar`, `udhar`, `credit`, `liya`, `diya`, `bought`, `ne`, `se`, and Urdu `کو`, `کے`, `کی`, `کا`, `نے`, `سے`, `روپے`), keeping at most the last three words. If no name or no positive amount is found, the parser returns `null` and the app asks the user to try again or use the manual form.

The draft is always shown for confirmation and can be edited before saving.

### English and Roman Urdu examples (verified by `tests/voice.test.ts`)

| Spoken / typed sentence | Parsed name | Amount | Type |
|---|---|---|---|
| `Ali paid 300` | Ali | 300 | payment |
| `Ali ko 500 ka udhaar diya` | Ali | 500 | udhaar |
| `Fatima udhaar 500` | Fatima | 500 | udhaar |
| `Ali 500` | Ali | 500 | udhaar (default) |
| `Ali Raza ne 1200 rupees udhaar liya` | Ali Raza | 1200 | udhaar |
| `Ali 800 credit` | Ali | 800 | udhaar |
| `Ali 700 khareeda` | Ali | 700 | udhaar |
| `Ali ne 500 diya` | Ali | 500 | udhaar |
| `Ali 500 rupay diye` | Ali | 500 | udhaar |
| `Bilal ko 1,500 ada kiye` | Bilal | 1500 | payment |
| `Usman ne 250 payment kiya` | Usman | 250 | payment |
| `Ayesha 400 wasool` | Ayesha | 400 | payment |
| `Ayesha 400 vasool hue` | Ayesha | 400 | payment |
| `Ali 120.50 paid` | Ali | 120.50 | payment |
| `Ali 500 adaigi` | Ali | 500 | payment |
| `Ali 500 udhaar paid` | Ali | 500 | payment (payment keyword wins) |

### Urdu script examples (verified by `tests/voice.test.ts`)

| Sentence | Parsed name | Amount | Type |
|---|---|---|---|
| `علی 500 ادھار` | علی | 500 | udhaar |
| `علی کو 500 ادھار` | علی | 500 | udhaar (`کو` is dropped) |
| `علی 500 رقم ادا` | علی | 500 | payment |
| `علی 800 پیسے وصول` | علی | 800 | payment |

### What it does not do

- Only the **first number** in the sentence is used; there are no separate amount + date commands, and spoken number words ("paanch sau") are not supported.
- No note, date, or multiple entries per sentence are extracted — the date defaults to today and the note is empty (both editable in the draft).
- Long names are truncated to the last three words before the number (e.g. `Sara Khan Bibi Ahmed 900 udhaar` → "Khan Bibi Ahmed"), and the first word of a name is dropped if it is a stop word.
- Inputs with no name or a zero/absent amount are rejected (`500 udhaar`, `Ali 0 udhaar`, `Ali udhaar` all return `null`).
- Recognition itself depends on the device engine. The modal requests `ur-PK` first when the app language is Urdu, otherwise `en-US` (the first language in its list is the one used). Accuracy for mixed English/Urdu speech in a noisy shop has **not been measured**.
- On Android the plugin returns recognised text through its `partialResults` and `listeningState` events; the app keeps the latest match, waits briefly after speech stops, and falls back to `isListening()` polling. This flow is implemented but **untested on a real phone**.

## Tests and verification

### What is automated

| Check | Command | Result in this revision |
|---|---|---|
| Unit tests | `npm test` | Vitest 3.2.7, **4 files, 63 tests passing**: risk rules (18), voice parser (29), reminders/phone links (13), CSV/HTML exports (3). |
| TypeScript | `npm run typecheck` | Passes with no errors. |
| Lint | `npm run lint` | Passes with no errors or warnings. |
| Production web build | `npm run build` | Passes (Vite emits the usual warning that the main chunk is over 500 kB because jsPDF is bundled). |
| Capacitor sync | `npx cap sync android` | Copies `dist/` and updates native plugin registration. |
| Android debug build | `./gradlew assembleDebug` | Passes in the GitHub Actions workflow on `main` (Node 24, JDK 21, Android SDK platform 37.0, build-tools 36.0.0); uploads artifact `trustledger-debug-apk` containing `app-debug.apk` (~5 MB). The workflow runs on every push to `main`, pull request, and manual dispatch. |

The unit tests live in `tests/` (`risk.test.ts`, `voice.test.ts`, `reminders.test.ts`, `exports.test.ts`) and exercise the pure functions directly: settled balances, 14/15-day and 30/31-day boundaries, 80% and 100% credit-limit boundaries, limit `0`, day anchors, rule priority, all voice examples and rejected inputs, tone ordering, PK phone normalisation, CSV escaping/BOM and HTML escaping/totals.

The Android project contains only the default Capacitor template tests — `ExampleUnitTest` (asserts `2 + 2 == 4`) and `ExampleInstrumentedTest` (asserts the package name is `com.trustledger.app`). They are not run in CI (no emulator is started).

### Not yet verified (be aware)

- **No physical Android device or emulator testing yet:** installing/launching the APK, the microphone permission prompt, native speech capture/finalisation, saving CSV/PDF/JSON to the cache, the Android share sheet, FileProvider on Android 14+, WhatsApp opening from the app, and safe-area/edge-to-edge layout on notched devices.
- **No end-to-end browser test suite** (no Playwright/Cypress). UI wiring is covered by typecheck, lint and production build plus unit tests of the underlying functions, but not by scripted click-through.
- **Web voice capture** is implemented against the Web Speech API and builds, but has not been tested in a live browser session in this revision; Firefox does not support the Web Speech API and other browsers may vary. Recognition needs network access and microphone permission.
- **Urdu localisation** has not been reviewed by a native speaker; PDF/print statements and reminder templates are English-only, and the Urdu font falls back to whatever the device provides.
- **Real payments, cloud sync, multiple shops, automatic reminders, JSON restore, signed release APK, Play Store and iOS** are not implemented.
- **No real-world accuracy data** exists yet for the rule thresholds or the voice parser.

## Evaluation plan

The goal is to test whether TrustLedger AI is faster and more reliable than a paper khata for its intended users before adding more features.

1. **Technical verification (first)**
   - The GitHub Actions APK build is green on `main`; keep a link to a passing run as evidence.
   - Install `app-debug.apk` on at least three Android phones (e.g. Android 11, 13 and 15+); test: first launch, microphone permission allow/deny, English and Urdu voice commands in a quiet room and in a noisy shop, manual entry, reminder → WhatsApp, CSV → Excel/Sheets (check BOM/encoding), PDF share, JSON backup share, rotate/kill and reopen (localStorage persistence), and airplane-mode behaviour (manual features work; speech shows an error).
   - Re-run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build` on a clean clone.
2. **Parser accuracy study**
   - Collect 50–100 short utterances (shopkeepers speaking naturally in Urdu, Roman Urdu and English) and record the raw transcript and parsed result.
   - Measure exact-match accuracy for name, amount and type; target ≥ 80% exact match after fixing systematic failures; report results honestly even if below target.
3. **Small field trial with shopkeepers**
   - Recruit 5–10 kiryana/general-store owners for 2–4 weeks.
   - Measure: time to add a customer and an entry (voice vs manual vs paper stopwatch), number of entries per week, edits/corrections per voice entry, reminders sent and payments received within 7 days of a reminder, and a short 1–5 usefulness rating plus "would you keep using it?".
4. **Risk-rule usefulness**
   - For each flagged red/yellow customer, ask the shopkeeper whether that customer is in fact a late payer; compare with their judgement. Use the feedback to tune thresholds in a later version — not to claim predictive AI.
5. **Privacy and trust**
   - Confirm no network requests are made by the web app itself (other than the browser's own speech service when voice is used); explain on-device storage to participants; test JSON export and document clearly that restore is not yet available.
6. **Go / no-go criteria**
   - Proceed to real billing / release work only if the APK is stable on device, parser exact match is acceptable (≥ 80%), and a majority of trial users say they would keep using it; otherwise prioritise the most common failure or usability issue first.

## Team

Built by Laiba (solo).
