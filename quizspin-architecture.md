# QuizSpin — Technical Architecture

> Technical reference for the backend, data layer, caching strategy, and API design of QuizSpin.

---

## Stack Overview

| Layer | Technology | Notes |
|-------|-----------|-------|
| Frontend | Next.js (App Router) | React Server Components; UI only |
| API | Hono (mounted in Next.js) | All route logic lives in Hono; portable when separated |
| Styling | Tailwind CSS | Utility-first, consistent design tokens |
| Auth | better-auth | Google OAuth only, native Next.js integration |
| AI | Claude (Anthropic) + OpenAI | Abstracted behind a provider layer; Claude primary |
| Cache | Redis (Upstash recommended) | Session question batches, TTL-based |
| Database | TiDB | MySQL-compatible distributed SQL |
| ORM | Drizzle ORM | MySQL dialect, type-safe, works with TiDB |
| Deployment (v1) | Vercel | Full-stack; Next.js + Hono together |
| Deployment (v2+) | Vercel (frontend) + standalone server | Hono extracted to Bun/Node; no route rewrites needed |

---

## High-Level Architecture

```
Browser (Next.js client)
    │
    ▼
Next.js App Router
    ├── app/api/[[...route]]/route.ts  — catch-all that delegates to Hono
    │       └── Hono App (server/index.ts)
    │               ├── better-auth (Google OAuth session management)
    │               ├── Redis (Upstash) — question batch cache
    │               ├── AI Provider Layer — Claude (primary) / OpenAI (fallback)
    │               └── TiDB — users, sessions, leaderboard
    └── app/(ui)/...                   — Next.js pages and components only
```

All API logic lives inside a Hono app at `server/index.ts`. Next.js knows nothing about the route structure — it just forwards all `/api/*` requests to Hono via a single catch-all Route Handler. This is the key architectural decision: when the time comes to separate the API into its own deployment (Bun, Node, Cloudflare Workers), the Hono app is lifted out and mounted on a standalone server with no changes to any route logic.

better-auth is the one exception — its own handler sits at `app/api/auth/[...all]/route.ts` alongside the Hono catch-all, since better-auth manages its own internal routing.

---

## Question Generation Pipeline

This is the most performance-sensitive part of the system. The goal is zero AI latency during gameplay.

### Flow

1. Player starts a session (selects mode, taps "Start")
2. `POST /api/session/start` is called — routed through the Next.js catch-all into Hono
3. Hono handler generates a session ID, then immediately calls the AI provider with a batch prompt — requesting 10 questions in JSON format
4. The 10-question batch is stored in Redis under `quiz:session:{sessionId}:questions` with a 30-minute TTL
5. A pointer `quiz:session:{sessionId}:index` is initialised to `0`
6. The session ID is returned to the client — the first question is already in cache

### Per-Spin Flow

1. Player taps spinner → `GET /api/session/{sessionId}/question`
2. Hono handler reads the current index from Redis
3. Fetches the question at that index from the batch array
4. Increments the index
5. Returns the question to the client — zero AI calls, near-instant response
6. When index reaches 10 (batch exhausted), the session ends

### Batch Pre-Warming (Optional, v2)

For better cold-start performance: pre-generate a small pool of generic question batches per category on a cron schedule, and pull from that pool on session start instead of calling the AI live. Only use live generation for Alphabet Mode (since the letter changes) and for categories without a pre-warmed pool.

---

## Redis Caching Strategy

Redis is used exclusively for transient session data. It is not the source of truth — TiDB is. Redis is the fast scratchpad for active game sessions.

### Key Schema

```
quiz:session:{sessionId}:questions   → JSON string (array of 10 question objects)
quiz:session:{sessionId}:index       → Integer (0–9, current question position)
quiz:session:{sessionId}:lifeline    → Boolean ("used" or absent)
```

### TTL Policy

All session keys expire after 30 minutes of inactivity. If a player abandons a session and returns, a new session is started rather than resuming the old one (v1 simplicity).

### Question Object Shape (stored in Redis)

```json
{
  "id": "q_abc123",
  "question": "What is the capital of Senegal?",
  "answer": "Dakar",
  "options": ["Dakar", "Abidjan", "Accra", "Lomé"],
  "category": "geography",
  "difficulty": "medium",
  "alphabetLetter": null
}
```

`options` is the shuffled array of four choices (correct answer + three distractors) as it will appear to the player. The answer is included in `options` but the correct answer index is never sent to the client — validation always happens server-side by comparing the submitted option value against `answer`.

For Alphabet Mode, `alphabetLetter` is set to the active letter (e.g. `"D"`), and all four values in `options` will begin with that letter — the correct answer and all three distractors.

### Redis Client

Use Upstash Redis with the `@upstash/redis` SDK. It is HTTP-based, works in Vercel Edge and serverless environments with no persistent connection required.

---

## Database (TiDB)

TiDB is MySQL-compatible, so all queries use standard MySQL syntax. Drizzle ORM handles query building and migrations.

### Tables

#### `users`
Stores one row per Google-authenticated user. Created on first sign-in.

```sql
CREATE TABLE users (
  id          VARCHAR(36)  PRIMARY KEY,
  google_id   VARCHAR(255) UNIQUE NOT NULL,
  email       VARCHAR(255) UNIQUE NOT NULL,
  name        VARCHAR(255),
  avatar_url  TEXT,
  created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);
```

#### `game_sessions`
One row per completed or abandoned session. Anonymous sessions (no user_id) are recorded without a user reference — they are scored locally on the client and not written to TiDB unless the player signs in and claims the session.

```sql
CREATE TABLE game_sessions (
  id                  VARCHAR(36)  PRIMARY KEY,
  user_id             VARCHAR(36)  REFERENCES users(id) ON DELETE SET NULL,
  mode                ENUM('category', 'alphabet', 'speed', 'random') NOT NULL,
  category            VARCHAR(100),
  alphabet_letter     CHAR(1),
  score               INT          DEFAULT 0,
  questions_answered  INT          DEFAULT 0,
  lifeline_used       BOOLEAN      DEFAULT FALSE,
  completed           BOOLEAN      DEFAULT FALSE,
  created_at          TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  completed_at        TIMESTAMP,
  INDEX idx_user (user_id),
  INDEX idx_created (created_at)
);
```

#### `session_questions`
One row per question per session. Written after each answer is submitted (or timed out). This is the granular data layer that powers end-of-session review, per-question analytics, and future difficulty tuning.

```sql
CREATE TABLE session_questions (
  id                VARCHAR(36)   PRIMARY KEY,
  session_id        VARCHAR(36)   NOT NULL REFERENCES game_sessions(id) ON DELETE CASCADE,
  question_number   TINYINT       NOT NULL,              -- 1–10
  question_text     TEXT          NOT NULL,
  correct_answer    VARCHAR(500)  NOT NULL,
  player_answer     VARCHAR(500),                        -- NULL if timed out
  is_correct        BOOLEAN       NOT NULL DEFAULT FALSE,
  time_taken_ms     INT,                                 -- NULL if timed out; stored in milliseconds
  points_earned     INT           NOT NULL DEFAULT 0,
  lifeline_used     BOOLEAN       NOT NULL DEFAULT FALSE,
  category          VARCHAR(100),
  difficulty        ENUM('easy', 'medium', 'hard'),
  created_at        TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_session (session_id),
  INDEX idx_correct (session_id, is_correct)
);
```

**What each field enables:**
- `question_text` + `correct_answer` + `player_answer` — powers the post-session review screen ("You answered X. Correct answer was Y.")
- `is_correct` — fast aggregation without string comparison at query time
- `time_taken_ms` — millisecond precision drives the scoring curve and is useful for detecting anomalous behaviour (sub-300ms answers across multiple questions)
- `points_earned` — frozen at the time of answer; survives any future scoring rule changes
- `lifeline_used` — shows which specific question triggered the lifeline, not just that it was used
- `category` + `difficulty` — enables per-category performance breakdowns in v2 analytics

#### `leaderboard`
A denormalised table for fast leaderboard reads. One row per completed session for signed-in users. Written at session end, not updated after.

```sql
CREATE TABLE leaderboard (
  id          VARCHAR(36)  PRIMARY KEY,
  user_id     VARCHAR(36)  NOT NULL REFERENCES users(id),
  session_id  VARCHAR(36)  NOT NULL REFERENCES game_sessions(id),
  score       INT          NOT NULL,
  mode        VARCHAR(50),
  created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_score_desc (score DESC),
  INDEX idx_daily (created_at, score DESC)
);
```

### Leaderboard Queries

All-time top 20:
```sql
SELECT u.name, u.avatar_url, l.score, l.mode, l.created_at
FROM leaderboard l
JOIN users u ON u.id = l.user_id
ORDER BY l.score DESC
LIMIT 20;
```

Daily top 20 (today):
```sql
SELECT u.name, u.avatar_url, l.score, l.mode
FROM leaderboard l
JOIN users u ON u.id = l.user_id
WHERE DATE(l.created_at) = CURDATE()
ORDER BY l.score DESC
LIMIT 20;
```

### Connection

TiDB serverless clusters expose a MySQL-compatible connection string. Use Drizzle with the `mysql2` driver:

```
DATABASE_URL=mysql://{user}:{password}@{host}:4000/{database}?ssl=true
```

---

## Authentication (better-auth)

### Setup

better-auth is a TypeScript-first auth library with native Next.js App Router support and built-in Google OAuth. It handles sessions, cookies, and provider callbacks without requiring a separate catch-all route handler like Auth.js does.

The config lives in `lib/auth.ts` and is imported directly into Route Handlers or middleware as needed.

```ts
// lib/auth.ts
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "mysql" }),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
});
```

### Google OAuth Provider

Only Google is configured. No credentials provider, no email/password, no magic links.

better-auth automatically handles the OAuth callback, creates a user row on first sign-in, and manages session tokens. The `drizzleAdapter` syncs auth-managed tables (`user`, `session`, `account`) directly with TiDB via the existing Drizzle connection — no separate auth database needed.

### Session Strategy

better-auth uses server-managed sessions stored in TiDB (via the Drizzle adapter) with a session token in an HTTP-only cookie. Session reads in Route Handlers use `auth.api.getSession({ headers: request.headers })` — no JWT decoding required.

### Protecting Routes

Leaderboard write endpoints call `auth.api.getSession` and return `401` if no valid session is present. The game itself (question serving, answering) does not check for a session — session IDs are anonymous UUIDs and gameplay is fully open.

### API Route

better-auth exposes its own handler at `app/api/auth/[...all]/route.ts`:

```ts
// app/api/auth/[...all]/route.ts
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(auth);
```

---

## API Structure (Hono)

### How Hono mounts inside Next.js

A single catch-all Route Handler in Next.js forwards all `/api/*` traffic to the Hono app:

```ts
// app/api/[[...route]]/route.ts
import { handle } from "hono/vercel";
import { app } from "@/server";

export const runtime = "nodejs";
export const { GET, POST } = handle(app);
```

The Hono app itself lives at `server/index.ts` and has no Next.js dependency:

```ts
// server/index.ts
import { Hono } from "hono";
import { sessionRoutes } from "./routes/session";
import { leaderboardRoutes } from "./routes/leaderboard";

const app = new Hono().basePath("/api");

app.route("/session", sessionRoutes);
app.route("/leaderboard", leaderboardRoutes);

export { app };
```

When separating the API later, `server/index.ts` is mounted directly on a Bun or Node server — the routes themselves don't change:

```ts
// standalone entry point (v2 separation)
import { serve } from "@hono/node-server";
import { app } from "./server";

serve({ fetch: app.fetch, port: 3001 });
```

### Route Layout

```
app/api/
├── auth/
│   └── [...all]/route.ts            — better-auth (its own handler, outside Hono)
└── [[...route]]/route.ts            — catch-all: delegates everything else to Hono

server/
├── index.ts                         — Hono app root, route registration
└── routes/
    ├── session.ts                   — all /api/session/* routes
    └── leaderboard.ts               — /api/leaderboard
```

### Session Routes (`server/routes/session.ts`)

```
POST  /api/session/start                 — create session, generate + cache question batch
GET   /api/session/:sessionId/question   — fetch next question from Redis
POST  /api/session/:sessionId/answer     — submit selected option, validate + score
POST  /api/session/:sessionId/lifeline   — request AI hint
POST  /api/session/:sessionId/complete   — mark complete, write to TiDB
```

### Leaderboard Routes (`server/routes/leaderboard.ts`)

```
GET   /api/leaderboard                   — fetch all-time and daily top 20
```

### `POST /api/session/start`

Request body:
```json
{
  "mode": "alphabet",
  "category": null,
  "alphabetLetter": "H"
}
```

Action:
- Generate UUID session ID
- Call AI provider with batch prompt (10 questions)
- Shuffle options array per question, store batch + index in Redis
- Return `{ sessionId, totalQuestions: 10 }`

### `GET /api/session/:sessionId/question`

Action:
- Read current index from Redis
- Return question at that index (including shuffled `options` array)
- Increment index
- If index was already 10, return `{ done: true }`

Response:
```json
{
  "questionNumber": 4,
  "question": "What country has Lagos as its largest city?",
  "options": ["Ghana", "Nigeria", "Cameroon", "Benin"],
  "timeLimit": 12,
  "done": false
}
```

Note: The correct answer is never indicated in the response. `options` is a shuffled array — the correct answer is somewhere in it, but the client has no way to know which one without the server confirming it. Validation happens server-side only.

### `POST /api/session/:sessionId/answer`

Request body:
```json
{
  "selectedOption": "Nigeria",
  "timeTakenMs": 4200
}
```

Action:
- Fetch the current question from Redis (by index - 1, since index was already incremented)
- Compare `selectedOption` against `answer` (case-insensitive, trimmed)
- Calculate points based on `timeTakenMs` relative to the mode's time limit
- Write a `session_questions` row to TiDB (question text, correct answer, player answer, is_correct, time_taken_ms, points_earned, lifeline_used, category, difficulty)
- Return result

Response:
```json
{
  "correct": true,
  "correctAnswer": "Nigeria",
  "pointsEarned": 340,
  "totalScore": 1020
}
```

### `POST /api/session/:sessionId/lifeline`

Action:
- Fetch current question text from Redis
- Call AI provider with hint prompt
- Mark lifeline as used in Redis
- Return hint string

### `POST /api/session/:sessionId/complete`

Called when the session ends (all questions answered or player quits).

Request body:
```json
{
  "finalScore": 1240,
  "questionsAnswered": 10
}
```

Action (authenticated users only):
- Verify better-auth session via `auth.api.getSession`
- Write `game_sessions` row to TiDB
- If score qualifies, write `leaderboard` row
- Return leaderboard rank for this score (optional)

---

## AI Provider Layer

QuizSpin supports two AI providers — Claude (Anthropic) and OpenAI — behind a shared abstraction. The active provider is set via an environment variable. This makes it easy to switch providers, run A/B tests on question quality, or fall back if one provider has an outage.

### Provider Abstraction

```ts
// lib/ai/provider.ts
type AIProvider = "claude" | "openai";

const PROVIDER: AIProvider = (process.env.AI_PROVIDER as AIProvider) ?? "claude";

export async function generateQuestions(prompt: string): Promise<string> {
  if (PROVIDER === "openai") return generateWithOpenAI(prompt);
  return generateWithClaude(prompt);
}

export async function generateHint(question: string): Promise<string> {
  if (PROVIDER === "openai") return hintWithOpenAI(question);
  return hintWithClaude(question);
}
```

All Hono route handlers import from `lib/ai/provider.ts` — never directly from the Anthropic or OpenAI SDK. This means swapping providers requires changing one env var, not touching any route logic.

---

### Question Generation Prompt Structure

The system prompt establishes the format. The user message specifies the constraints. Both providers receive the same prompts.

System prompt (constant):
```
You are a trivia question generator. You will be given a category and constraints,
and must return exactly 10 questions as a JSON array with no markdown, no preamble,
and no additional text. Each object must have these keys:
  - question: the question text
  - answer: the single correct answer (a word or short phrase)
  - distractors: an array of exactly 3 wrong answers
  - category: the topic area
  - difficulty: "easy" | "medium" | "hard"
All distractors must be plausible — not obviously wrong.
```

User prompt (Standard Category Mode — Nigerian Culture):
```
Generate 10 trivia questions about Nigerian culture, history, geography, music,
and Nollywood. Vary difficulty: 3 easy, 4 medium, 3 hard. Return only the JSON array.
```

User prompt (Alphabet Mode — letter H):
```
Generate 10 trivia questions where every correct answer begins with the letter H.
All 3 distractors for each question must also begin with H.
Vary difficulty: 3 easy, 4 medium, 3 hard. Categories can be anything.
Return only the JSON array.
```

Note: The backend shuffles the `answer` and `distractors` into a single `options` array before storing in Redis. The correct answer is never identified by position — only by value match at validation time.

---

### Hint Generation Prompt

System prompt:
```
You are a quiz assistant. When given a trivia question, provide a single short
sentence that hints at the answer without revealing it. Be casual, slightly
cryptic, and human — like a friend whispering a clue.
```

User prompt:
```
Question: {questionText}
```

---

### Models

| Provider | Question Generation | Hint Generation |
|----------|-------------------|-----------------|
| Anthropic | `claude-sonnet-4-20250514` | `claude-sonnet-4-20250514` |
| OpenAI | `gpt-4o` | `gpt-4o-mini` |

Hints are low-stakes single-sentence outputs, so OpenAI uses `gpt-4o-mini` to reduce latency and cost. Question generation uses the full model on both providers — quality degrades noticeably on smaller models for niche categories like Nigerian culture.

---

## Environment Variables

```bash
# better-auth
BETTER_AUTH_SECRET=                 # Random secret string (32+ chars)
GOOGLE_CLIENT_ID=                   # Google OAuth client ID
GOOGLE_CLIENT_SECRET=               # Google OAuth client secret

# AI providers
AI_PROVIDER=claude                  # "claude" | "openai" — selects active provider
ANTHROPIC_API_KEY=                  # Anthropic API key (required if AI_PROVIDER=claude)
OPENAI_API_KEY=                     # OpenAI API key (required if AI_PROVIDER=openai)

# Redis (Upstash)
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# TiDB
DATABASE_URL=                       # mysql://user:pass@host:4000/dbname?ssl=true

# App
NEXT_PUBLIC_APP_URL=                # https://yourdomain.com
```

---

## Data Flow Summary

```
[Player starts session]
    → POST /api/session/start  (Next.js catch-all → Hono)
    → AI Provider (Claude or OpenAI) generates 10 questions (JSON)
    → Hono handler shuffles options array per question, stores batch in Redis
    → Session ID returned to client

[Player taps spinner]
    → GET /api/session/:id/question  (Hono)
    → Redis returns next question + shuffled options (no AI call)
    → Client displays question + 4 options + starts countdown timer

[Player selects an option]
    → POST /api/session/:id/answer  { selectedOption, timeTakenMs }  (Hono)
    → Redis: fetch correct answer, compare server-side, calculate points
    → TiDB: write session_questions row (question, correct answer, player answer,
            is_correct, time_taken_ms, points_earned, lifeline_used, category, difficulty)
    → Response: correct/wrong + points earned + correct answer revealed

[Player uses lifeline]
    → POST /api/session/:id/lifeline  (Hono)
    → AI Provider: one hint sentence
    → Redis: mark lifeline used
    → Response: hint text

[Session ends]
    → POST /api/session/:id/complete  (Hono, authenticated users only)
    → better-auth: verify session
    → TiDB: write game_sessions row (mode, score, questions_answered, completed)
    → TiDB: write leaderboard row if score qualifies
    → Response: leaderboard rank
```

---

## Security Considerations

- Correct answers are never sent to the client. The `options` array contains the correct answer mixed in with distractors — but nothing in the response identifies which one is correct. Validation is always server-side inside the Hono handler.
- Session IDs are UUIDs — not guessable, but not cryptographically signed. For v1, this is acceptable. In v2, bind session tokens to the authenticated user's better-auth session ID to prevent session hijacking.
- Rate limit the `/api/session/start` Hono route (e.g. 10 sessions per IP per hour) using Hono's built-in middleware to prevent abuse of AI API credits — this applies to both the Anthropic and OpenAI keys.
- The `/api/session/:id/complete` Hono handler calls `auth.api.getSession` via better-auth and verifies that the authenticated user's ID matches the session's `user_id` before writing to TiDB.
- All TiDB connections use SSL (`?ssl=true` in the connection string).
- `timeTakenMs` submitted by the client is used for scoring but must be validated server-side against the mode's maximum allowed time. A client reporting `timeTakenMs: 100` on a 12-second question should be treated as suspicious and capped.
