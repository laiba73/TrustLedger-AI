# Project memory

## Product intent & audience

- Field data collection app for managing customers, entries, and reminders — runs fully offline on-device (no backend/Supabase).
- Includes voice-based data entry (speech recognition), risk colors with reasons per entry, reminders, and a Free/Pro demo upgrade flow.
- Urdu/English bilingual toggle for UI language.
- Target users appear to be non-technical field workers; eventual goal is an Android APK distribution.

## Brand personality & voice

- Practical and utilitarian; bilingual approachable tone (Urdu primary audience).

## Visual design & UX direction

- Uses Lucide React icons for logos/iconography.
- Color-coded risk indicators (risk colors paired with explanatory reasons).
- (Per `.bolt/prompt` global rules: beautiful, production-worthy, non-templated designs; stack is React + Tailwind via Vite with `@/` alias — not restated further here.)

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind CSS, Capacitor for Android packaging.
- All persistence is local on-device (localStorage/device storage); Supabase was deliberately dropped.
- Speech recognition uses a Capacitor speech plugin; must import the real export `SpeechRecognition` (not a guessed name) and subscribe via `addListener('partialResults', …)` — a wrong import previously crashed the whole app (blank page). Prefer typecheck + production build to catch such errors before shipping fixes.
- Android packaging (Capacitor config, native project, debug APK) is planned but still pending.

## Open questions & assumptions

- Android build steps remain pending; user will signal when to continue.
- Free/Pro upgrade is currently a demo flow — real billing/payment not yet addressed.
- Assumption: offline-only storage is acceptable long-term (no sync/cloud backup planned yet).