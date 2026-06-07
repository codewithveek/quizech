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
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, A11y } from "swiper/modules";
import { QuizCategories } from "@/components/quiz/quiz-categories";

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
      <section className="relative overflow-hidden rounded-b-4xl bg-primary px-8 py-12 sm:px-10 lg:px-14 lg:py-16">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/8" />
        <div className="pointer-events-none absolute -bottom-12 left-1/3 h-48 w-48 rounded-full bg-black/10" />

        <div className="relative z-10 max-w-2xl">
          <h2 className="display-copy mt-5 text-5xl text-white sm:text-6xl lg:text-7xl">
            Pick a Topic,
            <br className="hidden sm:block" /> Play, Win.
          </h2>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/80 sm:text-lg">
            Timed trivia across categories. Score every run. Climb the ranks.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="rounded-full bg-foreground text-background shadow-[0_8px_24px_oklch(0.18_0.03_45/0.28)] hover:bg-foreground/90"
            >
              <Link href="/quiz">Play now</Link>
            </Button>
            <Button
              asChild
              size="lg"
              className=" rounded-full border border-white/25 bg-white/12 text-white shadow-none hover:bg-white/22"
            >
              <Link href="/leaderboard">Rankings</Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="mt-7 px-4 py-5">
        <p className="section-kicker">Categories</p>
        <QuizCategories />
      </section>
      {/* Mode strip */}
      <section className="mt-7 px-4 py-5">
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
    </SiteShell>
  );
}
