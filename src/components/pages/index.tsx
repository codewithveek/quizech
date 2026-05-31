import {
  CATEGORY_OPTIONS,
  GAME_MODE_LABELS,
  SESSION_BATCH_SIZE,
} from "../../config/game";
import type { AuthenticatedUser } from "../../types";
import { PageLayout } from "./layout";

interface HomePageProps {
  user: AuthenticatedUser | null;
  authConfigured: boolean;
  authSecretStrong: boolean;
  redisConfigured: boolean;
  databaseConfigured: boolean;
  aiConfigured: boolean;
  envFilesLoaded: readonly string[];
}

function renderStatusCard(title: string, enabled: boolean, detail: string) {
  return (
    <div class="status-card">
      <span class="eyebrow">
        <span class="status-dot" data-state={String(enabled)} />
        {enabled ? "Ready" : "Setup Needed"}
      </span>
      <strong style="margin-top:18px;">{title}</strong>
      <p class="muted">{detail}</p>
    </div>
  );
}

export function HomePage(props: HomePageProps) {
  const envFilesLabel =
    props.envFilesLoaded.length > 0
      ? props.envFilesLoaded.join(" • ")
      : "No .env file detected yet";

  return (
    <PageLayout
      title="QuizSpin"
      description="QuizSpin is a session-based AI trivia experience with a spinner rhythm, leaderboard saves, and Google auth."
      currentPath="/"
      user={props.user}
    >
      <section class="page-header">
        <span class="eyebrow">Jojo Falani energy, productized</span>
        <div class="hero-grid">
          <div class="hero-panel">
            <div class="feature-kicker">Live product overview</div>
            <h1 class="hero-title">
              A trivia app that feels like getting put on the spot in public.
            </h1>
            <p class="hero-copy">
              QuizSpin pre-generates a full {SESSION_BATCH_SIZE}-question
              session, serves each question through a Hono API, keeps the
              spinner rhythm between rounds, and saves leaderboard runs for
              signed-in players.
            </p>
            <div class="cta-row">
              <a class="cta cta-primary" href="/leaderboard">
                See the leaderboard
              </a>
              <a class="cta cta-secondary" href="/sign-in">
                Review auth setup
              </a>
            </div>
          </div>
          <div class="stack">
            <div class="copy-card">
              <div class="metric-label">Session architecture</div>
              <div class="metric-value">Zero AI calls mid-game</div>
              <div class="metric-subtle">
                Sessions are generated once, cached for active play, and scored
                question-by-question.
              </div>
            </div>
            <div class="copy-card">
              <div class="metric-label">Modes at launch</div>
              <div class="metric-value">4</div>
              <div class="metric-subtle">
                {Object.values(GAME_MODE_LABELS).join(" • ")}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="two-column" style="margin-top: 18px;">
        {renderStatusCard(
          "AI Providers",
          props.aiConfigured,
          props.aiConfigured
            ? "Question batches and hint generation are available."
            : "Set OPENROUTER_API_KEY, ANTHROPIC_API_KEY, or OPENAI_API_KEY to enable live question generation."
        )}
        {renderStatusCard(
          "Redis Session Cache",
          props.redisConfigured,
          props.redisConfigured
            ? "Upstash-backed transient session storage is configured."
            : "The app will fall back to an in-memory session cache until Upstash variables are present."
        )}
        {renderStatusCard(
          "Database Persistence",
          props.databaseConfigured,
          props.databaseConfigured
            ? "Drizzle can persist sessions, answers, and leaderboard rows."
            : "Add DATABASE_URL to persist completed sessions and leaderboard entries."
        )}
        {renderStatusCard(
          "Google Sign-In",
          props.authConfigured,
          props.authConfigured
            ? props.authSecretStrong
              ? "Better Auth can manage Google sessions and leaderboard claims."
              : "Auth variables exist, but the Better Auth secret is still weaker than the recommended 32 characters for production."
            : "Set BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID, and GOOGLE_CLIENT_SECRET to activate OAuth."
        )}
      </section>

      <section class="playground-shell">
        <div class="copy-card">
          <div class="feature-kicker">Interactive session sandbox</div>
          <strong>Server-rendered shell, client-side gameplay controls.</strong>
          <p class="muted">
            This section is hydrated by <strong>hono/jsx/dom</strong> so you can
            start a session, fetch questions, answer them, and use the lifeline
            without a full page navigation.
          </p>
          <form class="playground-form" id="session-playground-form">
            <div class="playground-field">
              <label htmlFor="mode">Mode</label>
              <select id="mode" name="mode" defaultValue="category">
                {Object.entries(GAME_MODE_LABELS).map(([value, label]) => (
                  <option value={value}>{label}</option>
                ))}
              </select>
            </div>
            <div class="playground-inline">
              <div class="playground-field" id="category-field">
                <label htmlFor="category">Category</label>
                <select id="category" name="category" defaultValue="nigeria">
                  {CATEGORY_OPTIONS.map((option) => (
                    <option value={option.slug}>{option.label}</option>
                  ))}
                </select>
              </div>
              <div class="playground-field" id="alphabet-field" hidden>
                <label htmlFor="alphabetLetter">Alphabet Letter</label>
                <input
                  id="alphabetLetter"
                  name="alphabetLetter"
                  maxLength={1}
                  placeholder="H"
                />
              </div>
            </div>
            <button class="cta cta-primary" type="submit">
              Start a live session
            </button>
          </form>
          <p class="playground-note">
            Env files currently detected: <strong>{envFilesLabel}</strong>. If
            you change env values, restart the dev server because runtime config
            is parsed at process start.
          </p>
        </div>
        <div class="copy-card playground-output" id="session-playground-output">
          <div class="playground-status">
            <div class="feature-kicker">Ready state</div>
            <strong>Choose a mode and start a session.</strong>
            <p class="muted">
              The sandbox will call the live Hono session API and render
              question state client-side.
            </p>
          </div>
        </div>
      </section>

      <section style="margin-top: 28px;" class="feature-grid">
        <div class="feature-card">
          <div class="feature-kicker">Signature mode</div>
          <strong>Alphabet Mode</strong>
          <p class="muted">
            All four options begin with the same letter, so recognition is
            useless. You have to actually know the answer.
          </p>
        </div>
        <div class="feature-card">
          <div class="feature-kicker">Spinner rhythm</div>
          <strong>Questions arrive like events</strong>
          <p class="muted">
            Each question is a reset point rather than a scrollable list item.
            That pause is part of the tension.
          </p>
        </div>
        <div class="feature-card">
          <div class="feature-kicker">Category set</div>
          <strong>{CATEGORY_OPTIONS.length} launch categories</strong>
          <p class="muted">
            {CATEGORY_OPTIONS.map((option) => option.label).join(" • ")}
          </p>
        </div>
        <div class="feature-card">
          <div class="feature-kicker">API contract</div>
          <strong>Session-first routes</strong>
          <p class="muted">
            <strong>POST /api/session/start</strong>,{" "}
            <strong>GET /api/session/:id/question</strong>,{" "}
            <strong>POST /api/session/:id/answer</strong>, and completion routes
            map directly to the product flow.
          </p>
        </div>
      </section>
      <script type="module" src="/assets/home-client.js"></script>
    </PageLayout>
  );
}
