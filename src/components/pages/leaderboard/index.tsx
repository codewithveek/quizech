/** @jsxImportSource hono/jsx */

import type {
  AuthenticatedUser,
  LeaderboardEntry,
  LeaderboardSnapshot,
} from "../../../types";
import { PageLayout } from "../layout";

interface LeaderboardPageProps {
  snapshot: LeaderboardSnapshot;
  user: AuthenticatedUser | null;
}

function renderTable(
  title: string,
  description: string,
  rows: LeaderboardEntry[]
) {
  return (
    <section class="table-card">
      <div class="table-heading">
        <div class="feature-kicker">Leaderboard Slice</div>
        <strong>{title}</strong>
        <p class="muted">{description}</p>
      </div>
      {rows.length === 0 ? (
        <div class="empty-state">
          No ranked runs have landed here yet. Be the first name people have to
          chase.
        </div>
      ) : (
        <table class="table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Player</th>
              <th>Mode</th>
              <th>Score</th>
              <th>Recorded</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((entry, index) => (
              <tr>
                <td>
                  <span class="rank-badge">{index + 1}</span>
                </td>
                <td>{entry.name ?? "Anonymous Claim Pending"}</td>
                <td>{entry.mode ?? "session"}</td>
                <td>{entry.score}</td>
                <td>
                  {entry.createdAt
                    ? new Date(entry.createdAt).toLocaleString()
                    : "Pending"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export function LeaderboardPage(props: LeaderboardPageProps) {
  const featuredRows = [
    props.snapshot.allTime[0],
    props.snapshot.daily[0],
  ].filter(Boolean) as LeaderboardEntry[];

  return (
    <PageLayout
      title="QuizSpin Leaderboard"
      description="Global and daily QuizSpin rankings for signed-in sessions."
      currentPath="/leaderboard"
      user={props.user}
    >
      <section class="page-header">
        <div class="hero-grid page-hero-grid">
          <div class="hero-panel board-hero hero-stage">
            <span class="eyebrow">High score wall</span>
            <div class="hero-stack">
              <div class="feature-kicker">Ranking board</div>
              <h1 class="hero-title">Names that survived the timer.</h1>
            </div>
            <p class="hero-copy">
              Strong runs belong here. Guests can test the room first, then
              claim a name once the score actually feels worth keeping.
            </p>
            <div class="hero-signal-grid">
              <div class="signal-tile">
                <span class="signal-label">All-time board</span>
                <strong>{props.snapshot.allTime.length} visible runs</strong>
                <p class="muted">The best single-session scores on record.</p>
              </div>
              <div class="signal-tile">
                <span class="signal-label">Today</span>
                <strong>{props.snapshot.daily.length} runs today</strong>
                <p class="muted">
                  Fresh pressure for people playing right now.
                </p>
              </div>
              <div class="signal-tile">
                <span class="signal-label">Claim style</span>
                <strong>Guest first</strong>
                <p class="muted">
                  Play now, attach your name once the run earns it.
                </p>
              </div>
            </div>
          </div>
          <div class="copy-card board-spotlight">
            <div class="feature-kicker">Spotlight</div>
            <strong>Current names to catch.</strong>
            {featuredRows.length > 0 ? (
              <div class="board-list">
                {featuredRows.map((entry, index) => (
                  <div class="board-row">
                    <span class="board-rank">{index + 1}</span>
                    <div class="board-copy">
                      <strong>{entry.name ?? "Unclaimed run"}</strong>
                      <span>{entry.mode ?? "session"}</span>
                    </div>
                    <span class="board-points">{entry.score} pts</span>
                  </div>
                ))}
              </div>
            ) : (
              <p class="muted">
                The board is still quiet. The first strong finish sets the tone.
              </p>
            )}
          </div>
        </div>
      </section>
      <section class="two-column">
        {renderTable(
          "All-time top 20",
          "The strongest single-session runs recorded across the app.",
          props.snapshot.allTime
        )}
        {renderTable(
          "Today’s top 20",
          "A daily slice for the current day’s sharpest performances.",
          props.snapshot.daily
        )}
      </section>
    </PageLayout>
  );
}
