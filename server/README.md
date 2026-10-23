# AI KnowledgeHub — Backend

## Setup

```bash
npm install
cp .env.example .env   # fill in your real MongoDB URI, Firebase service account, and Anthropic API key
npm run dev
```

## What's implemented (Phase 2 — MVP backend)

- **Auth**: Firebase ID token verification middleware; auto-creates a Mongo user profile on first request.
- **Questions/Answers/Comments/Votes/Bookmarks**: full CRUD, ownership checks, nested comment replies.
- **AI Answer Race**: on question creation, a 60s timer starts (`services/aiRaceScheduler.js`). If no answer is accepted by then, Claude generates one, tagged `isAIGenerated: true` with a confidence score.
- **AI features wired in**: duplicate detection (pre-submit), auto-tagging + difficulty (on create), quality scoring, debate mode, ELI5, grammar/summarization helpers, spam/toxicity moderation — all in `services/aiService.js`.
- **Reputation + streaks**: point rules in `services/reputationService.js`, milestone notifications.
- **Notifications**: persisted + pushed live via Socket.io (`services/notificationService.js`).
- **Admin**: reports queue, resolve/dismiss, ban users, basic analytics.
- **Search**: Mongo text index across questions; category following; simple recommendations.

## Known simplifications (call these out if presenting this as portfolio work)

- `aiRaceScheduler` uses in-memory `setTimeout`. **This does not survive a server restart.** For production, swap in Agenda/BullMQ or a cron sweep over `Question.aiRaceDeadline`.
- Moderation (`moderateContent`) flags but doesn't auto-remove content — wire flagged results into the Reports collection if you want auto-escalation.
- No automated tests yet (Phase 6 in the original plan).

## Next: Phase 3 — Frontend (React + Vite + Tailwind)

## Phase 5 additions — AI error handling & moderation

- **Retries + timeouts**: `callModel()` in `aiService.js` retries transient failures (429/529/timeout) twice with exponential backoff, and aborts hung requests after 20s.
- **Graceful degradation**: duplicate detection, auto-tagging, and quality scoring all fail *open* — if Claude is down or returns malformed JSON, the user's action (posting a question/answer) still succeeds with sensible defaults, logged to the console rather than surfaced as a 500.
- **Moderation now feeds the Reports queue**: flagged answers auto-create a `Report` for admin review instead of just returning a flag the frontend ignored.
- **Debate Mode and ELI5 fail loud, not silent**: these are user-initiated, so an `AIUnavailableError` returns a clear 503 ("AI is temporarily unavailable") instead of a generic 500.
