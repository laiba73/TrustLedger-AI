# Project memory

## Product intent & audience

- Offline field data-collection app (a "CreditLedger" style tool) for shopkeepers to track customers, udhaar (credit) entries, payments, and reminders — fully on-device, no backend/Supabase.
- Voice-based entry is a core feature: shopkeeper taps a mic button, speaks one sentence (e.g. "Ali ko 500 ka udhaar diya"), and the app parses customer name, amount, and type (udhaar/payment). Speech appears live; parsed result is shown in an editable card — nothing saves until Save is pressed. Understands Urdu, Roman Urdu, and English.
- Voice entry rationale: shopkeepers' hands are busy (weighing, giving change); recognition requires internet on Android (Google speech engine); manual form fallback offered when mic fails or noisy environment.
- Entries have risk colors with explanatory reasons; includes a Free/Pro demo upgrade flow; Urdu/English bilingual UI toggle.
- Target users: non-technical field users/shopkeepers; eventual goal is Android APK distribution.

## Brand personality & voice

- Practical, utilitarian, approachable bilingual tone (Urdu-primary audience); UX copy framed around real shopkeeper workflows.

## Visual design & UX direction

- Home screen features a prominent voice-entry mic button as a primary action.
- Color-coded risk indicators paired with reasons; editable confirmation card pattern before persisting parsed voice input (user always reviews/edits before save).
- Lucide React icons for iconography; graceful fallback UI (manual form) when a capability (mic) is unavailable.
- (Per `.bolt/prompt`: beautiful, production-worthy, non-templated designs; React + Tailwind via Vite with `@/` alias — not restated further.)

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind CSS, Capacitor for Android packaging.
- All persistence is local on-device; Supabase deliberately dropped.
- Speech recognition uses a Capacitor speech plugin; must import the real export `SpeechRecognition` (not a guessed name) and subscribe via `addListener('partialResults', …)` — a wrong import previously crashed the app (blank page). Prefer typecheck + production build to catch such errors before shipping fixes.
- First-time mic use triggers an Android runtime permission prompt (Allow once); voice recognition needs internet on Android.
- Android packaging (Capacitor config, native project, debug APK) planned but pending.

## Open questions & assumptions

- Android build steps remain pending; user will signal when to continue.
- Free/Pro upgrade is a demo flow — real billing/payment not yet addressed.
- Assumption: offline-only storage acceptable long-term (no sync/cloud backup planned).
- Open: whether offline speech recognition is needed (current Android engine requires internet; noisy-bazaar accuracy strategy beyond manual fallback untested).