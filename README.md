# AI KnowledgeHub — AI-Powered Community Q&A Platform

A full-stack Q&A platform where an AI steps in when the community doesn't. Every question starts a **server-side 60-second "AI Answer Race"**: if no answer is accepted in time, Claude generates one, clearly labeled as AI-generated with a confidence score. Built with React, Node.js, MongoDB, Firebase Auth, Socket.io, and the Claude API.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth-FFCA28?logo=firebase&logoColor=black)
![Socket.io](https://img.shields.io/badge/Socket.io-Realtime-010101?logo=socket.io&logoColor=white)
![Claude API](https://img.shields.io/badge/Claude-API-D97757)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-06B6D4?logo=tailwindcss&logoColor=white)

---

## Highlights

- **AI Answer Race** — a 60-second countdown per question; if nothing is accepted, an AI answer is generated and stored like any other answer, flagged `AI Generated`.
- **LLM service layer** — every AI feature runs through one module (`aiService.js`) with retries, exponential backoff, request timeouts, and graceful degradation, so a provider outage never blocks a user's post.
- **Real-time UX** — live notifications, countdown updates, and activity feed over Socket.io.
- **Secure by design** — Firebase ID-token verification on every request, ownership checks, rate limiting, Helmet, and input validation.

## Features

### Community
- Ask, answer, edit, and delete posts (soft delete)
- Nested comment threads on questions and answers
- Upvote / downvote with one-vote-per-user enforcement (unique compound index)
- Bookmarks, category following, full-text search, filters, and trending
- Report inappropriate content

### AI-Powered
| Feature | What it does |
|---|---|
| Answer generation | AI fallback answer with a confidence score |
| Duplicate detection | Surfaces similar questions before posting |
| Auto-tagging + difficulty | One call returns tags and a difficulty level |
| Answer quality score | Accuracy, completeness, and readability scoring |
| Debate mode | Compares two conflicting answers: strengths, weaknesses, likely winner |
| ELI5 toggle | Rewrites an answer in beginner-friendly language |
| Moderation | Spam/toxicity checks; flagged content is queued for admin review |
| Grammar & summarization | Helper endpoints for editing and summarizing |

### Platform
- **Reputation system** with point rules and streak tracking
- **Notifications** (persisted + pushed live)
- **User dashboard** with activity stats and profile management
- **Admin panel** — reports queue, resolve/dismiss, ban users, analytics
- Dark / light theme, responsive layout, skeleton loaders, toast notifications, Framer Motion animations

## Architecture

```
┌──────────────────┐      ┌───────────────────┐      ┌──────────────────┐
│  React (Vite)    │◄────►│  Express REST API │◄────►│  MongoDB         │
│  Tailwind + FM   │      │  (Node.js, MVC)   │      │  (Mongoose)      │
└────────┬─────────┘      └─────────┬─────────┘      └──────────────────┘
         │                          │
         ▼                          ▼
┌──────────────────┐      ┌───────────────────┐
│  Firebase Auth   │      │  Claude API       │
│ (Google + Email) │      │  (aiService.js)   │
└──────────────────┘      └───────────────────┘
                     Socket.io: notifications, live feed
```

**Auth flow:** Firebase issues an ID token → client sends `Authorization: Bearer <token>` → Express middleware verifies it with the Firebase Admin SDK → the matching Mongo user is attached to `req.user` (auto-created on first login).

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router, Tailwind CSS, Framer Motion, Axios, React Icons, React Hot Toast |
| Backend | Node.js, Express, Mongoose, Socket.io, node-cron, express-validator, Helmet, express-rate-limit |
| Database | MongoDB (local or Atlas) |
| Auth | Firebase Authentication (Email/Password, Google), Firebase Admin SDK |
| AI | Anthropic Claude API (`@anthropic-ai/sdk`) |

## Project Structure

```
ai-knowledgehub/
├── client/                    # React (Vite) frontend
│   └── src/
│       ├── components/        # common, question, answer, comment, layout
│       ├── pages/             # Home, Ask, QuestionDetails, Dashboard, Admin, ...
│       ├── context/           # Auth, Theme, Socket providers
│       ├── hooks/             # useCountdown, useVote
│       ├── routes/            # ProtectedRoute, AdminRoute
│       └── services/          # api.js (Axios), firebase.js
└── server/                    # Express backend (MVC)
    ├── config/                # db, firebaseAdmin, socket
    ├── models/                # 12 Mongoose schemas
    ├── controllers/
    ├── routes/
    ├── middleware/            # auth, errorHandler, rateLimiter
    ├── services/              # aiService, aiRaceScheduler, notification, reputation
    └── scripts/               # setAdmin.js
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local instance or Atlas)
- A Firebase project with **Email/Password** and **Google** sign-in enabled
- An Anthropic API key with billing credits ([console.anthropic.com](https://console.anthropic.com))

### 1. Clone
```bash
git clone https://github.com/Siva-6030/<repo-name>.git
cd <repo-name>
```

### 2. Backend
```bash
cd server
npm install
```
Create `server/.env`:
```dotenv
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-knowledgehub
CLIENT_URL=http://localhost:5173

ANTHROPIC_API_KEY=your_anthropic_key
AI_MODEL=claude-sonnet-4-6
AI_RACE_SECONDS=60
```
Download a Firebase service account key (Firebase Console → Project Settings → Service Accounts) and save it as `server/serviceAccountKey.json`. Then:
```bash
npm run dev      # http://localhost:5000
```

### 3. Frontend
```bash
cd client
npm install
```
Create `client/.env` with your Firebase **web app** config:
```dotenv
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```
```bash
npm run dev      # http://localhost:5173
```
Vite proxies `/api` to the backend, so start the backend first.

### 4. (Optional) Create an admin
Sign up through the app, then:
```bash
cd server
node scripts/setAdmin.js your-email@example.com
```

> **Security:** `.env` and `serviceAccountKey.json` are git-ignored. Never commit secrets.

## API Overview

| Resource | Base route |
|---|---|
| Questions | `/api/questions` |
| Answers | `/api/answers` |
| Comments | `/api/comments` |
| Votes | `/api/votes` |
| Bookmarks | `/api/bookmarks` |
| Notifications | `/api/notifications` |
| Categories | `/api/categories` |
| Search | `/api/search` |
| Reports | `/api/reports` |
| Users / Dashboard | `/api/users` |
| Admin | `/api/admin` |

## Design Decisions

- **Single AI entry point** — swapping LLM providers means editing one file.
- **Fail-open AI** — duplicate detection, tagging, and scoring fall back to sensible defaults if the model errors, so core posting never breaks. User-initiated features (Debate, ELI5) return a clear 503 instead.
- **Audit trail** — every LLM call is logged to an `AIResponses` collection (prompt, response, model, tokens) for cost tracking.
- **Soft deletes & indexes** — text index for search, compound unique index on votes to prevent double-voting.

## Known Limitations & Roadmap

- The AI race timer uses an in-memory `setTimeout`, so pending countdowns are lost on a server restart. Planned fix: a cron sweep over the persisted `aiRaceDeadline` (or Agenda/BullMQ).
- Automated tests (unit + API) are not yet written.
- Planned: Knowledge Graph visualization, richer analytics, and personalized recommendations.

## Author

**Sivasuriyan V** — Final-year Integrated M.Tech (Software Engineering), VIT Vellore

[GitHub](https://github.com/Siva-6030/) · [LinkedIn](https://linkedin.com/in/sivasuriyan-v/) · sivasuriyan662004@gmail.com
