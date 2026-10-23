# AI KnowledgeHub — Frontend

## Setup

```bash
npm install
cp .env.example .env   # fill in your Firebase web app config (Firebase Console > Project Settings > General)
npm run dev
```

Runs on `http://localhost:5173`. The Vite dev server proxies `/api` to `http://localhost:5000` (see `vite.config.js`) — make sure the backend is running first.

## Design system

- **Colors**: `ink` (#0B1120, dark bg), `paper` (#F7F8FA, light bg), `signal` gradient (#6366F1 → #22D3EE, used for anything AI-generated), `ember` (#F59E0B, used for human-accepted content). This split is functional, not decorative — it's how you tell AI vs. human content apart at a glance.
- **Type**: Space Grotesk (display), Inter (body), JetBrains Mono (scores/code).
- **Signature element**: `components/question/CountdownRace.jsx` — the two-lane race bar. It's driven by the 60s deadline from `Question.aiRaceDeadline` and resynced live via the `raceTick` Socket.io event from the backend.

## What's implemented (Phase 3 — MVP frontend)

- Full auth flow: email/password, Google, forgot password (Firebase).
- Home feed, question detail (with live countdown race + AI badges + quality scores + ELI5 + debate-ready answer cards), ask question (with debounced AI duplicate check), voting, bookmarking, nested comments.
- Dashboard, profile, notifications (live via socket + persisted), categories with follow, search, trending.
- Admin dashboard (reports queue, analytics, resolve/dismiss).
- Dark/light mode, responsive layout, lazy-loaded routes, error boundary, protected/admin route guards.

## Known simplifications

- Debate Mode UI (comparing two conflicting answers side-by-side) has a backend endpoint (`POST /api/answers/debate`) but no dedicated frontend trigger yet — natural next addition: a "these disagree, compare" button that appears when two answers' vote scores are close.
- Smart Recommendations and the Knowledge Graph are backend-ready / stretch respectively, per the Phase 1 scope notes — not yet surfaced in the UI.
- No automated frontend tests yet (Phase 6 in the original plan).

## Phase 5 additions

- Debate Mode now has a real trigger: `QuestionDetails.jsx` detects two non-accepted answers within 2 vote points of each other and shows a "These disagree — compare with AI" button, opening `DebateModal.jsx`.
- Moderation flags on a newly-posted answer now surface as a toast to the poster.
- Quality score / ELI5 fetch failures show a toast instead of throwing an unhandled promise rejection.
