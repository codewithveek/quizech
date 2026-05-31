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
          No leaderboard rows are available yet. Configure the database and save
          a signed-in run to populate this board.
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
  return (
    <PageLayout
      title="QuizSpin Leaderboard"
      description="Global and daily QuizSpin rankings for signed-in sessions."
      currentPath="/leaderboard"
      user={props.user}
    >
      <section class="page-header">
        <span class="eyebrow">High score wall</span>
        <h1>Leaderboard</h1>
        <p class="lede">
          QuizSpin ranks players by single-session score. Anonymous sessions can
          play, but only signed-in runs can claim a board position.
        </p>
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
