import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { getServerSession } from "@/lib/api/auth";
import { getLeaderboardSnapshot } from "@/lib/api/leaderboard";
import type { LeaderboardEntry } from "@/types";

function formatRecordedAt(value: Date | string | null) {
  if (!value) {
    return "Pending";
  }

  return new Date(value).toLocaleString();
}

function LeaderboardTable({
  description,
  rows,
  title,
}: {
  description: string;
  rows: LeaderboardEntry[];
  title: string;
}) {
  return (
    <section className="frame-panel-muted overflow-hidden px-5 py-5 sm:px-6">
      <div className="section-kicker">Leaderboard slice</div>
      <h2 className="mt-3 font-heading text-3xl text-white">{title}</h2>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">
        {description}
      </p>

      {rows.length === 0 ? (
        <div className="mt-5 rounded-[1.35rem] border border-white/8 bg-black/15 px-4 py-5 text-sm leading-7 text-muted-foreground">
          No ranked runs have landed here yet. The first sharp finish still gets
          to set the tone.
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-[1.35rem] border border-white/8 bg-black/15">
          <table className="min-w-full border-collapse text-left text-sm text-white">
            <thead className="border-b border-white/8 text-xs uppercase tracking-[0.22em] text-muted-foreground">
              <tr>
                <th className="px-4 py-4 font-medium">Rank</th>
                <th className="px-4 py-4 font-medium">Player</th>
                <th className="px-4 py-4 font-medium">Mode</th>
                <th className="px-4 py-4 font-medium">Score</th>
                <th className="px-4 py-4 font-medium">Recorded</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((entry, index) => (
                <tr
                  key={`${entry.userId}-${entry.createdAt}-${index}`}
                  className="border-b border-white/6 last:border-none"
                >
                  <td className="px-4 py-4">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-secondary/18 font-semibold text-secondary">
                      {index + 1}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    {entry.name ?? "Anonymous claim pending"}
                  </td>
                  <td className="px-4 py-4">{entry.mode ?? "session"}</td>
                  <td className="px-4 py-4 font-semibold">{entry.score}</td>
                  <td className="px-4 py-4 text-muted-foreground">
                    {formatRecordedAt(entry.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default async function LeaderboardPage() {
  const [session, snapshot] = await Promise.all([
    getServerSession(),
    getLeaderboardSnapshot(),
  ]);

  const spotlight = [snapshot.allTime[0], snapshot.daily[0]].filter(
    Boolean
  ) as LeaderboardEntry[];

  return (
    <SiteShell currentPath="/leaderboard" user={session?.user ?? null}>
      <section className="grid gap-6 xl:grid-cols-[1.04fr_0.96fr]">
        <div className="frame-panel px-6 py-8 sm:px-8">
          <Badge variant="outline">High score wall</Badge>
          <h1 className="display-copy mt-5 max-w-4xl text-4xl sm:text-5xl">
            Names that held their nerve under the timer.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
            Strong runs belong here. The daily slice keeps the room alive, the
            all-time board keeps the ceiling visible, and guest-first play means
            the scoreboard still feels earned rather than gated.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-[1.35rem] border border-white/8 bg-black/15 px-4 py-4">
              <div className="section-kicker">All-time</div>
              <strong className="mt-2 block text-2xl text-white">
                {snapshot.allTime.length}
              </strong>
            </div>
            <div className="rounded-[1.35rem] border border-white/8 bg-black/15 px-4 py-4">
              <div className="section-kicker">Today</div>
              <strong className="mt-2 block text-2xl text-white">
                {snapshot.daily.length}
              </strong>
            </div>
            <div className="rounded-[1.35rem] border border-white/8 bg-black/15 px-4 py-4">
              <div className="section-kicker">Claim style</div>
              <strong className="mt-2 block text-xl text-white">
                Guest first
              </strong>
            </div>
          </div>
        </div>

        <div className="frame-panel-muted px-5 py-6 sm:px-6">
          <div className="section-kicker">Spotlight</div>
          <h2 className="mt-3 font-heading text-3xl text-white">
            Current names to catch.
          </h2>

          {spotlight.length > 0 ? (
            <div className="mt-5 grid gap-3">
              {spotlight.map((entry, index) => (
                <div
                  key={`${entry.userId}-${entry.createdAt}-${index}`}
                  className="rounded-[1.35rem] border border-white/8 bg-black/15 px-4 py-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-primary/14 font-semibold text-primary">
                        {index + 1}
                      </span>
                      <div>
                        <strong className="block text-white">
                          {entry.name ?? "Unclaimed run"}
                        </strong>
                        <span className="text-sm text-muted-foreground">
                          {entry.mode ?? "session"}
                        </span>
                      </div>
                    </div>
                    <span className="text-base font-semibold text-white">
                      {entry.score} pts
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              The board is still quiet. The first strong finish gets to set the
              tone for everyone else.
            </p>
          )}
        </div>
      </section>

      <section className="mt-10 grid gap-5 xl:grid-cols-2">
        <LeaderboardTable
          description="The strongest single-session runs recorded across the app."
          rows={snapshot.allTime}
          title="All-time top 20"
        />
        <LeaderboardTable
          description="A daily slice for the current day’s sharpest performances."
          rows={snapshot.daily}
          title="Today’s top 20"
        />
      </section>
    </SiteShell>
  );
}
