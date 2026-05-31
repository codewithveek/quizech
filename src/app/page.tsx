import Link from "next/link";
import {
  CATEGORY_OPTIONS,
  GAME_MODE_LABELS,
  SESSION_BATCH_SIZE,
} from "@/config/game";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getServerSession } from "@/lib/api/auth";
import { ApiRequestError } from "@/lib/api/fetcher";
import {
  emptyLeaderboardSnapshot,
  getLeaderboardSnapshot,
} from "@/lib/api/leaderboard";
import { getFrontendFlags } from "@/lib/frontend-flags";

export default async function HomePage() {
  const [session, flags, leaderboardSnapshot] = await Promise.all([
    getServerSession(),
    Promise.resolve(getFrontendFlags()),
    getLeaderboardSnapshot().catch((error) => {
      if (error instanceof ApiRequestError && error.status === 503) {
        return emptyLeaderboardSnapshot();
      }

      throw error;
    }),
  ]);

  const featuredCategories = CATEGORY_OPTIONS.slice(0, 4);
  const modeEntries = Object.entries(GAME_MODE_LABELS);

  return (
    <SiteShell currentPath="/" user={session?.user ?? null}>
      <section className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="frame-panel relative overflow-hidden px-6 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,oklch(0.52_0.1_53/0.16),transparent_28%),radial-gradient(circle_at_bottom_left,oklch(0.46_0.1_214/0.24),transparent_32%)]" />
          <div className="relative z-10 space-y-6">
            <Badge variant="outline" className="bg-white/5 text-white">
              Live quiz platform
            </Badge>
            <div className="space-y-4">
              <p className="display-copy max-w-4xl text-4xl sm:text-5xl lg:text-6xl">
                Play timed quizzes, track scores, and climb the leaderboard.
              </p>
              <p className="max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
                Start a round in seconds. Choose a mode, answer fast, and lock
                in your best run.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/quiz">Play now</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/leaderboard">View rankings</Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="frame-panel-muted px-5 py-6 sm:px-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="section-kicker">Categories</div>
                <h2 className="mt-3 font-heading text-2xl leading-tight text-white">
                  Pick a lane and start.
                </h2>
              </div>
              <Badge variant="secondary">Ready</Badge>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {featuredCategories.map((category) => (
                <span key={category.slug} className="status-chip">
                  {category.label}
                </span>
              ))}
            </div>
            <p className="mt-5 text-sm leading-7 text-muted-foreground">
              Mode + category selection is available in the play screen.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-10 grid gap-5 xl:grid-cols-[0.82fr_1.18fr]">
        <div className="frame-panel-muted px-5 py-6 sm:px-6">
          <div className="section-kicker">Quick actions</div>
          <h2 className="mt-3 font-heading text-3xl leading-tight text-white">
            Open the flow you need.
          </h2>
          <div className="mt-6 grid gap-3">
            <Link
              href="/quiz"
              className="rounded-[1.35rem] border border-white/8 bg-black/15 px-4 py-4 text-white transition hover:bg-black/30"
            >
              <strong className="block">Start a new quiz session</strong>
              <span className="mt-1 block text-sm text-muted-foreground">
                Full quiz interface with lifeline and score tracking.
              </span>
            </Link>
            <Link
              href="/leaderboard"
              className="rounded-[1.35rem] border border-white/8 bg-black/15 px-4 py-4 text-white transition hover:bg-black/30"
            >
              <strong className="block">Open leaderboard</strong>
              <span className="mt-1 block text-sm text-muted-foreground">
                View daily and all-time top runs.
              </span>
            </Link>
            <Link
              href={session ? "/profile/settings" : "/sign-in"}
              className="rounded-[1.35rem] border border-white/8 bg-black/15 px-4 py-4 text-white transition hover:bg-black/30"
            >
              <strong className="block">
                {session ? "Manage profile" : "Sign in"}
              </strong>
              <span className="mt-1 block text-sm text-muted-foreground">
                {session
                  ? "Update identity and session preferences."
                  : "Authenticate to persist leaderboard runs."}
              </span>
            </Link>
          </div>
        </div>

        <div className="frame-panel-muted px-5 py-6 sm:px-6">
          <div className="section-kicker">Leaderboard preview</div>
          <h2 className="mt-3 font-heading text-3xl text-white">
            Top all-time runs
          </h2>
          <div className="mt-5 grid gap-2">
            {leaderboardSnapshot.allTime.slice(0, 5).map((entry, index) => (
              <div
                key={`${entry.userId}-${entry.createdAt}-${index}`}
                className="flex items-center justify-between rounded-2xl border border-white/8 bg-black/15 px-4 py-3"
              >
                <span className="text-sm text-white">
                  {index + 1}. {entry.name ?? "Anonymous"}
                </span>
                <strong className="text-sm text-secondary">
                  {entry.score} pts
                </strong>
              </div>
            ))}
            {leaderboardSnapshot.allTime.length === 0 ? (
              <div className="rounded-2xl border border-white/8 bg-black/15 px-4 py-3 text-sm text-muted-foreground">
                No runs recorded yet.
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
