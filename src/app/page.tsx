import Link from "next/link";
import { CATEGORY_OPTIONS, GAME_MODE_LABELS } from "@/config/game";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getServerSession } from "@/lib/api/auth";
import { ApiRequestError } from "@/lib/api/fetcher";
import {
  emptyLeaderboardSnapshot,
  getLeaderboardSnapshot,
} from "@/lib/api/leaderboard";

export default async function HomePage() {
  const [session, leaderboardSnapshot] = await Promise.all([
    getServerSession(),
    getLeaderboardSnapshot().catch((error) => {
      if (error instanceof ApiRequestError && error.status === 503) {
        return emptyLeaderboardSnapshot();
      }

      throw error;
    }),
  ]);

  const featuredCategories = CATEGORY_OPTIONS.slice(0, 6);
  const modeEntries = Object.entries(GAME_MODE_LABELS) as [string, string][];

  return (
    <SiteShell currentPath="/" user={session?.user ?? null}>
      {/* Hero */}
      <section className="relative overflow-hidden rounded-4xl bg-primary px-8 py-12 sm:px-10 lg:px-14 lg:py-16">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/8" />
        <div className="pointer-events-none absolute -bottom-12 left-1/3 h-48 w-48 rounded-full bg-black/10" />

        <div className="relative z-10 max-w-2xl">
          <Badge className="border-white/25 bg-white/15 text-white">
            Live quiz platform
          </Badge>
          <h1 className="display-copy mt-5 text-5xl text-white sm:text-6xl lg:text-7xl">
            Pick a Topic,
            <br className="hidden sm:block" /> Play, Win.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/80 sm:text-lg">
            Timed trivia across categories. Score every run. Climb the ranks.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="bg-foreground text-background shadow-[0_8px_24px_oklch(0.18_0.03_45/0.28)] hover:bg-foreground/90"
            >
              <Link href="/quiz">Play now</Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="border border-white/25 bg-white/12 text-white shadow-none hover:bg-white/22"
            >
              <Link href="/leaderboard">Rankings</Link>
            </Button>
          </div>
        </div>

        <div className="relative z-10 mt-8 flex flex-wrap gap-2">
          {featuredCategories.map((category) => (
            <span
              key={category.slug}
              className="inline-flex items-center rounded-full border border-white/20 bg-white/12 px-3.5 py-1.5 text-sm font-medium text-white"
            >
              {category.label}
            </span>
          ))}
        </div>
      </section>

      {/* Mode strip */}
      <section className="mt-7">
        <p className="section-kicker">Game modes</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {modeEntries.map(([value, label], i) => (
            <Link
              key={value}
              href="/quiz"
              className="flex items-center gap-2.5 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground transition-all hover:border-primary/50 hover:bg-primary/8 hover:text-primary"
            >
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[0.65rem] font-bold text-muted-foreground">
                {i + 1}
              </span>
              {label}
            </Link>
          ))}
        </div>
      </section>

      {/* Leaderboard preview + CTA */}
      <section className="mt-8 grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="frame-panel-muted px-5 py-6 sm:px-6">
          <div className="section-kicker">Top runs</div>
          <h2 className="mt-2 font-heading text-2xl text-foreground">
            All-time leaderboard
          </h2>
          <div className="mt-5 grid gap-2">
            {leaderboardSnapshot.allTime.slice(0, 5).map((entry, index) => (
              <div
                key={`${entry.userId}-${entry.createdAt}-${index}`}
                className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                    {index + 1}
                  </span>
                  <span className="text-sm font-medium text-foreground">
                    {entry.name ?? "Anonymous"}
                  </span>
                </div>
                <strong className="text-sm font-bold text-foreground">
                  {entry.score} pts
                </strong>
              </div>
            ))}
            {leaderboardSnapshot.allTime.length === 0 && (
              <div className="rounded-xl border border-border bg-card px-4 py-4 text-sm text-muted-foreground">
                No runs recorded yet.
              </div>
            )}
          </div>
          <Link
            href="/leaderboard"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary/80"
          >
            View full leaderboard <span aria-hidden>→</span>
          </Link>
        </div>

        <div className="frame-panel px-5 py-6 sm:px-6">
          {session ? (
            <>
              <div className="section-kicker">Welcome back</div>
              <h3 className="mt-2 font-heading text-xl text-foreground">
                {session.user.name ?? "Player"}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Your runs are tracked and ranked on the leaderboard.
              </p>
              <Button asChild className="mt-5 w-full" size="lg">
                <Link href="/quiz">Start a round</Link>
              </Button>
              <Button
                asChild
                className="mt-2 w-full"
                size="lg"
                variant="outline"
              >
                <Link href="/profile/settings">Your profile</Link>
              </Button>
            </>
          ) : (
            <>
              <div className="section-kicker">Jump in</div>
              <h3 className="mt-2 font-heading text-xl text-foreground">
                No account needed.
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Play as a guest or sign in to persist your scores.
              </p>
              <Button asChild className="mt-5 w-full" size="lg">
                <Link href="/quiz">Play as guest</Link>
              </Button>
              <Button
                asChild
                className="mt-2 w-full"
                size="lg"
                variant="outline"
              >
                <Link href="/sign-in">Sign in</Link>
              </Button>
            </>
          )}
        </div>
      </section>
    </SiteShell>
  );
}
