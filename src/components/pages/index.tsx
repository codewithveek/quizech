/** @jsxImportSource hono/jsx */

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

export function HomePage(props: HomePageProps) {
  const featuredCategories = CATEGORY_OPTIONS.slice(0, 4);
  const modeEntries = Object.entries(GAME_MODE_LABELS);

  return (
    <PageLayout
      title="QuizSpin"
      description="QuizSpin is a fast, session-based trivia game with spinner-led rounds, category pressure, and a leaderboard worth chasing."
      currentPath="/"
      user={props.user}
    >
      <section class="page-header">
        <div class="hero-grid">
          <div class="hero-panel hero-stage">
            <span class="eyebrow">Fast hands, sharp memory</span>
            <div class="hero-stack">
              <div class="feature-kicker">Live quiz floor</div>
              <h1 class="hero-title">
                Public-pressure trivia without the classroom energy.
              </h1>
            </div>
            <p class="hero-copy">
              Each run loads a full {SESSION_BATCH_SIZE}-question batch before
              the first spin, so the room stays quick, the timer stays mean, and
              your next decision is always already waiting.
            </p>
            <div class="hero-signal-grid">
              <div class="signal-tile">
                <span class="signal-label">Round length</span>
                <strong>{SESSION_BATCH_SIZE} questions</strong>
                <p class="muted">A clean sprint, no filler between hits.</p>
              </div>
              <div class="signal-tile">
                <span class="signal-label">Guest-first</span>
                <strong>Jump in now</strong>
                <p class="muted">
                  Save the ceremony for later, the game starts immediately.
                </p>
              </div>
              <div class="signal-tile">
                <span class="signal-label">Signature mode</span>
                <strong>Alphabet chaos</strong>
                <p class="muted">
                  Recall beats recognition when every option starts alike.
                </p>
              </div>
            </div>
            <div class="cta-row">
              <a class="cta cta-primary" href="#launchpad">
                Start a round
              </a>
              <a class="cta cta-secondary" href="/leaderboard">
                View rankings
              </a>
            </div>
          </div>

          <div class="hero-side">
            <div class="copy-card quiz-preview-card">
              <div class="quiz-preview-banner">
                <span class="pill-badge">New level</span>
                <strong>Mystery Quizz</strong>
              </div>
              <div class="quiz-preview-sheet">
                <div class="sheet-dots" aria-hidden="true">
                  {Array.from({ length: 11 }).map(() => (
                    <span class="sheet-dot" />
                  ))}
                </div>
                <div class="feature-kicker">Question 01</div>
                <strong class="sheet-question">
                  If sin(theta) = sqrt(3)/2, what is theta in degrees?
                </strong>
                <div class="sheet-options">
                  <div class="sheet-option">30 deg</div>
                  <div class="sheet-option sheet-option-correct">45 deg</div>
                  <div class="sheet-option">60 deg</div>
                  <div class="sheet-option sheet-option-wrong">90 deg</div>
                </div>
                <p class="playground-note">
                  Confused? Check the formula sheet, then lock it in.
                </p>
              </div>
            </div>

            <div class="copy-card spotlight-card">
              <div class="feature-kicker">Popular lanes</div>
              <div class="spotlight-tags">
                {featuredCategories.map((option) => (
                  <span class="spotlight-tag">{option.label}</span>
                ))}
              </div>
              <div class="rule-list compact-list">
                <div class="rule-item compact-rule">
                  <span class="rule-index">1</span>
                  <div>
                    <strong>Spinner first</strong>
                    <p class="muted">
                      The question lands after the moment, not before it.
                    </p>
                  </div>
                </div>
                <div class="rule-item compact-rule">
                  <span class="rule-index">2</span>
                  <div>
                    <strong>One lifeline</strong>
                    <p class="muted">
                      Help exists, but it should still feel expensive.
                    </p>
                  </div>
                </div>
                <div class="rule-item compact-rule">
                  <span class="rule-index">3</span>
                  <div>
                    <strong>Claim the run later</strong>
                    <p class="muted">
                      Guests can play freely, standout scores earn identity
                      later.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section-head">
        <div>
          <div class="feature-kicker">Launchpad</div>
          <h2 class="section-title">
            Pick your pressure, then let the next question cut in.
          </h2>
        </div>
        <p class="section-copy">
          The front page should behave like a game lobby, not a product setup
          screen. Choose a mode, pick a lane when it matters, and start the run
          without wading through system details.
        </p>
      </section>

      <section id="launchpad" class="playground-shell">
        <div class="copy-card launchpad-card">
          <div class="launchpad-head">
            <div>
              <div class="feature-kicker">Start live session</div>
              <strong>Build the round in one move.</strong>
            </div>
            <span class="launchpad-badge">
              {modeEntries.length} modes ready
            </span>
          </div>
          <p class="muted">
            Category and Speed let you choose your battleground, Alphabet gives
            you a letter to survive, Random Mix removes the comfort entirely.
          </p>
          <form class="playground-form" id="session-playground-form">
            <div class="playground-field">
              <label htmlFor="mode">Mode</label>
              <select id="mode" name="mode" defaultValue="category">
                {modeEntries.map(([value, label]) => (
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
              Spin up my round
            </button>
          </form>
          <p class="playground-note">
            {props.user
              ? "You are signed in, so a strong run is ready to travel to the leaderboard."
              : "Guest mode stays open, and you can claim a standout score after the dust settles."}
          </p>
        </div>

        <div class="copy-card playground-output" id="session-playground-output">
          <div class="playground-status playground-status-idle">
            <div class="feature-kicker">Awaiting the first spin</div>
            <strong>The live question panel will take over here.</strong>
            <p class="muted">
              Once the run starts, this panel keeps the timer, options,
              lifeline, and score in one place so the page does not break your
              rhythm.
            </p>
            <div class="playground-mini-grid" aria-hidden="true">
              <div class="mini-stat">
                <span class="mini-stat-label">Lives</span>
                <strong>1 hint</strong>
              </div>
              <div class="mini-stat">
                <span class="mini-stat-label">Best flow</span>
                <strong>Speed round</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="story-layout mode-story-layout">
        <div class="section-card editorial-panel">
          <div class="feature-kicker">How it feels</div>
          <h2 class="section-title">
            The spinner buys suspense, not downtime.
          </h2>
          <p class="section-copy">
            QuizSpin should feel like a host cut in before you finished your
            thought. The game stays readable, bright, and quick, while the
            pressure lives in the questions and the clock.
          </p>
          <p class="section-copy">
            That is why the surface now stays focused on runs, modes,
            leaderboard status, and momentum instead of implementation details.
          </p>
        </div>
        <div class="mode-grid">
          {modeEntries.map(([value, label], index) => (
            <article class="mode-card" data-mode={value}>
              <div class="mode-card-topline">
                <span class="pill-badge">0{index + 1}</span>
                <strong>{label}</strong>
              </div>
              <p class="muted">
                {value === "category"
                  ? "Pick one subject and let the difficulty tighten around it."
                  : value === "speed"
                  ? "Short clock, sharper scoring, no time to negotiate with yourself."
                  : value === "alphabet"
                  ? "Every option shares a starting letter, so memory has to do the heavy lifting."
                  : "The subject keeps shifting, which means composure becomes part of the skill."}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section class="section-card home-bottom-panel">
        <div class="section-head compact-section-head">
          <div>
            <div class="feature-kicker">Why people stay</div>
            <h2 class="section-title">
              Short sessions, visible stakes, easy replays.
            </h2>
          </div>
          <p class="section-copy">
            Good user-facing game UI should teach the loop at a glance. The
            board, the round, and the next tap all need to be obvious on the
            first visit.
          </p>
        </div>
        <div class="feature-grid home-feature-grid">
          <div class="feature-card home-feature-card">
            <div class="feature-kicker">Quick restart</div>
            <strong>Miss one, queue the rematch.</strong>
            <p class="muted">
              Runs are compact enough that failure feels like fuel instead of a
              dead end.
            </p>
          </div>
          <div class="feature-card home-feature-card">
            <div class="feature-kicker">Visible reward</div>
            <strong>Rankings make strong rounds feel public.</strong>
            <p class="muted">
              The leaderboard is a destination, not the entire personality of
              the page.
            </p>
          </div>
        </div>
        <p class="playground-note">
          QuizSpin works best when the interface stays out of the way and the
          next question gets straight to the point.
        </p>
      </section>

      <script type="module" src="/assets/home-client.js"></script>
    </PageLayout>
  );
}
