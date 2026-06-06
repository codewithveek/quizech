import Link from "next/link";
import { Settings, LogOut, Trophy, BookOpen } from "lucide-react";
import type { AuthenticatedUser } from "@/types";
import { SiteShell } from "@/components/layout/site-shell";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { SignOutButton } from "@/components/auth/sign-out-button";
import {
  ChartIcon,
  CoinIcon,
  FriendsIcon,
  ProfileAvatarIllustration,
  SparkleMotif,
  StreakIcon,
  WaveMotif,
} from "@/components/illustrations/quiz-illustrations";
import type { ProfileStats } from "@/lib/api/profile";

interface ProfileSettingsSurfaceProps {
  authConfigured: boolean;
  currentPath: string;
  stats: ProfileStats;
  user: AuthenticatedUser | null;
}

const QUIZ_GOAL = 50;

function getInitials(user: AuthenticatedUser | null) {
  const source = user?.name ?? user?.email ?? "Player";
  return source
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function getHandle(user: AuthenticatedUser | null) {
  if (user?.email) {
    return `@${user.email.split("@")[0]?.slice(0, 14) ?? "player"}`;
  }
  if (user?.name) {
    return `@${user.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "")
      .slice(0, 14)}`;
  }
  return "@player";
}

function StatTile({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-3xl border border-border bg-card p-4 shadow-[0_4px_12px_oklch(0.22_0.04_50_/_0.05)]">
      <div className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-2xl bg-muted">
          {icon}
        </span>
        <span className="font-heading text-2xl text-foreground">{value}</span>
      </div>
      <div className="mt-2 text-xs font-medium text-muted-foreground">
        {label}
      </div>
    </div>
  );
}

function ProgressRing({
  value,
  total,
  label,
}: {
  value: number;
  total: number;
  label: string;
}) {
  const safeTotal = Math.max(total, 1);
  const ratio = Math.max(0, Math.min(value / safeTotal, 1));
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - ratio);

  return (
    <div className="relative mx-auto grid h-44 w-44 place-items-center">
      <svg
        aria-hidden="true"
        className="h-full w-full -rotate-90"
        viewBox="0 0 150 150"
      >
        <circle
          cx="75"
          cy="75"
          fill="none"
          r={radius}
          stroke="oklch(0.93 0.012 78)"
          strokeWidth="12"
        />
        <circle
          cx="75"
          cy="75"
          fill="none"
          r={radius}
          stroke="oklch(0.62 0.185 36)"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          strokeWidth="12"
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-heading text-3xl text-foreground">
          {value}
          <span className="text-base font-medium text-muted-foreground">
            /{total}
          </span>
        </div>
        <div className="mt-0.5 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          {label}
        </div>
      </div>
    </div>
  );
}

export function ProfileSettingsSurface({
  authConfigured,
  currentPath,
  stats,
  user,
}: ProfileSettingsSurfaceProps) {
  const monthlyCount = Math.min(stats.totalQuizzes, QUIZ_GOAL);
  const displayName = user?.name ?? "Guest Player";
  const handle = getHandle(user);
  const isGuest = !user;

  return (
    <SiteShell currentPath={currentPath} user={user}>
      <div className="mx-auto max-w-md space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="font-heading text-2xl text-foreground">My Profile</h1>
          <Link
            href={user ? "/profile/settings" : "/sign-in"}
            aria-label="Settings"
            className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            <Settings className="h-4 w-4" />
          </Link>
        </header>

        <div className="relative">
          <SparkleMotif className="absolute -left-2 top-4 h-5 w-5" />
          <SparkleMotif className="absolute -right-1 top-2 h-4 w-4" />
          <div className="flex flex-col items-center pt-2">
            <div className="relative h-28 w-28 overflow-hidden rounded-full border-[3px] border-foreground/15 bg-card">
              {isGuest ? (
                <span className="grid h-full w-full place-items-center bg-primary/12 font-heading text-3xl text-primary">
                  {getInitials(null)}
                </span>
              ) : (
                <ProfileAvatarIllustration className="h-full w-full" />
              )}
            </div>
            <h2 className="mt-4 font-heading text-2xl text-foreground">
              {displayName}
            </h2>
            <span className="mt-1.5 inline-flex items-center rounded-full bg-secondary px-3.5 py-1 text-sm font-semibold text-secondary-foreground">
              {handle}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <StatTile
            icon={<StreakIcon className="h-5 w-5" />}
            label="Wins Streak"
            value={stats.winStreak}
          />
          <StatTile
            icon={<BookOpen className="h-5 w-5 text-accent" />}
            label="Total Quiz"
            value={stats.totalQuizzes}
          />
          <StatTile
            icon={<FriendsIcon className="h-5 w-5" />}
            label="Friends"
            value={0}
          />
          <StatTile
            icon={<ChartIcon className="h-5 w-5" />}
            label="High Score"
            value={`${
              stats.highScoreScore > 0
                ? Math.round((stats.highScoreScore / 800) * 100)
                : 0
            }%`}
          />
        </div>

        <section className="rounded-3xl border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <WaveMotif className="h-7 w-16" />
            <div className="relative">
              <select
                aria-label="Progress period"
                className="appearance-none rounded-full border border-border bg-card py-2 pl-4 pr-9 text-sm font-medium text-foreground outline-none transition-colors focus:border-primary"
                defaultValue="monthly"
              >
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                ⌄
              </span>
            </div>
          </div>
          <p className="mt-3 text-center text-base leading-7 text-foreground">
            You have played a total{" "}
            <strong className="text-primary">{monthlyCount}</strong> quizzes
            this month!
          </p>
          <div className="mt-5">
            <ProgressRing
              label="Quizzes"
              total={QUIZ_GOAL}
              value={monthlyCount}
            />
          </div>
        </section>

        {user ? (
          <section className="rounded-3xl border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-primary" />
              <span className="section-kicker">Account</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {user.email ?? "Signed in player"}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/leaderboard"
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[0_6px_18px_oklch(0.62_0.185_36_/_0.28)] transition-colors hover:bg-primary/90"
              >
                <Trophy className="h-4 w-4" />
                View leaderboard
              </Link>
              <SignOutButton />
            </div>
          </section>
        ) : authConfigured ? (
          <section className="rounded-3xl border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <CoinIcon className="h-5 w-5" />
              <span className="section-kicker">Save your progress</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Sign in to keep your stats, save to the leaderboard, and pick up
              where you left off.
            </p>
            <div className="mt-4">
              <GoogleAuthButton
                callbackURL="/profile"
                label="Continue with Google"
              />
            </div>
            <div className="mt-3 flex justify-end">
              <Link
                href="/quiz"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Play as guest
                <LogOut className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        ) : (
          <section className="rounded-3xl border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <CoinIcon className="h-5 w-5" />
              <span className="section-kicker">Play as guest</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Auth is offline in this environment. You can still play rounds.
            </p>
            <Link
              href="/quiz"
              className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[0_6px_18px_oklch(0.62_0.185_36_/_0.28)] transition-colors hover:bg-primary/90"
            >
              Start a round
            </Link>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
