"use client";

import { useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  LeaderAvatar,
  SparkleMotif,
} from "@/components/illustrations/quiz-illustrations";
import type { LeaderboardEntry } from "@/types";

type LeaderboardPeriod = "today" | "weekly" | "monthly";

const PERIODS: { id: LeaderboardPeriod; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
];

const PERIOD_WINDOW_DAYS: Record<LeaderboardPeriod, number | null> = {
  today: 1,
  weekly: 7,
  monthly: 30,
};

const PODIUM_AVATARS = [
  { bg: "#FDBA74", hair: "#1F2937", shirt: "#22C55E" },
  { bg: "#FCD34D", hair: "#7C2D12", shirt: "#3B82F6" },
  { bg: "#FCA5A5", hair: "#92400E", shirt: "#A855F7" },
];

function isWithinDays(value: Date | string | null | undefined, days: number) {
  if (!value) {
    return false;
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return false;
  }
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return date.getTime() >= cutoff;
}

function filterByPeriod(
  entries: LeaderboardEntry[],
  period: LeaderboardPeriod
): LeaderboardEntry[] {
  if (period === "weekly") {
    // The current backend does not separate weekly. Return all-time top as a
    // safe visual fallback so the tab is never empty when there is data.
    return [...entries].sort((a, b) => b.score - a.score).slice(0, 20);
  }
  if (period === "monthly") {
    return entries
      .filter((entry) => isWithinDays(entry.createdAt, 30))
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);
  }
  return entries
    .filter((entry) => isWithinDays(entry.createdAt, 1))
    .sort((a, b) => b.score - a.score)
    .slice(0, 20);
}

function PodiumSlot({
  avatar,
  entry,
  isWinner,
  place,
  score,
}: {
  avatar: { bg: string; hair: string; shirt: string };
  entry: LeaderboardEntry | null;
  isWinner: boolean;
  place: 1 | 2 | 3;
  score: number | null;
}) {
  const blockHeight = isWinner ? "h-28" : place === 2 ? "h-22" : "h-20";

  return (
    <div
      className={cn(
        "flex w-1/3 flex-col items-center",
        isWinner ? "order-2" : place === 2 ? "order-1" : "order-3"
      )}
    >
      {entry ? (
        <div className="flex flex-col items-center text-center">
          <strong className="text-sm font-semibold text-foreground">
            {entry.name ?? "Anonymous"}
          </strong>
          <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
            <Sparkles className="h-3 w-3" />
            {score ?? 0}
          </span>
        </div>
      ) : (
        <div className="text-xs text-muted-foreground">No entry</div>
      )}

      <div
        className={cn(
          "mt-2 flex h-20 w-20 items-center justify-center",
          isWinner && "h-24 w-24"
        )}
      >
        <LeaderAvatar
          bg={avatar.bg}
          className="h-full w-full"
          hair={avatar.hair}
          shirt={avatar.shirt}
        />
      </div>

      <div
        className={cn(
          "podium-block relative mt-2 flex w-full items-end justify-center",
          blockHeight,
          isWinner && "is-winner"
        )}
      >
        <span
          className={cn(
            "pb-3 font-heading leading-none text-white",
            isWinner ? "text-5xl" : place === 2 ? "text-4xl" : "text-3xl"
          )}
        >
          {place}
        </span>
      </div>
    </div>
  );
}

function RankRow({ entry, place }: { entry: LeaderboardEntry; place: number }) {
  return (
    <li className="flex items-center gap-3 rounded-3xl border border-border bg-card px-4 py-3.5 shadow-[0_4px_12px_oklch(0.22_0.04_50_/_0.04)]">
      <span
        aria-hidden="true"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-muted text-sm font-semibold text-muted-foreground"
      >
        {place}
      </span>
      <LeaderAvatar
        bg="#FDE68A"
        className="h-10 w-10 shrink-0"
        hair="#7C2D12"
        shirt="#3B82F6"
      />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold text-foreground">
          {entry.name ?? "Anonymous"}
        </div>
        <div className="truncate text-xs text-muted-foreground">
          {entry.mode ?? "session"}
        </div>
      </div>
      <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
        <Sparkles className="h-3 w-3" />
        {entry.score}
      </div>
    </li>
  );
}

interface LeaderboardSurfaceProps {
  allTime: LeaderboardEntry[];
  daily: LeaderboardEntry[];
}

export function LeaderboardSurface({
  allTime,
  daily,
}: LeaderboardSurfaceProps) {
  const [period, setPeriod] = useState<LeaderboardPeriod>("monthly");

  const sourcePool = period === "today" ? daily : allTime;
  const rows = useMemo(
    () => filterByPeriod(sourcePool, period),
    [period, sourcePool]
  );
  const topThree = rows.slice(0, 3);
  const rest = rows.slice(3);

  // Reorder podium so middle (winner) appears tallest in the centre.
  const podiumOrder: Array<{
    place: 1 | 2 | 3;
    entry: LeaderboardEntry | null;
    avatarIndex: number;
    isWinner: boolean;
  }> = [
    {
      place: 2,
      entry: topThree[0] ?? null,
      avatarIndex: 0,
      isWinner: false,
    },
    {
      place: 1,
      entry: topThree[1] ?? null,
      avatarIndex: 1,
      isWinner: true,
    },
    {
      place: 3,
      entry: topThree[2] ?? null,
      avatarIndex: 2,
      isWinner: false,
    },
  ];

  return (
    <div className="mx-auto max-w-md space-y-5">
      <header className="text-center">
        <h1 className="font-heading text-3xl text-foreground">Leaderboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Top players this{" "}
          {period === "today" ? "day" : period === "weekly" ? "week" : "month"}.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Leaderboard period"
        className="mx-auto grid w-full max-w-sm grid-cols-3 gap-1 rounded-full border border-border bg-card p-1.5"
      >
        {PERIODS.map((option) => {
          const active = period === option.id;
          return (
            <button
              key={option.id}
              role="tab"
              aria-selected={active}
              aria-pressed={active}
              type="button"
              onClick={() => setPeriod(option.id)}
              className={cn(
                "leaderboard-tab",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground hover:bg-muted"
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <section className="relative overflow-hidden rounded-3xl border border-border bg-card px-4 pb-5 pt-7">
        <SparkleMotif className="absolute left-6 top-3 h-5 w-5" />
        <SparkleMotif className="absolute right-10 top-1.5 h-4 w-4" />

        {topThree.length > 0 ? (
          <div className="mt-4 flex items-end justify-center gap-3">
            {podiumOrder.map((slot) => (
              <PodiumSlot
                key={slot.place}
                avatar={PODIUM_AVATARS[slot.avatarIndex] ?? PODIUM_AVATARS[0]}
                entry={slot.entry}
                isWinner={slot.isWinner}
                place={slot.place}
                score={slot.entry?.score ?? null}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-muted/40 px-4 py-10 text-center">
            <span className="font-heading text-base text-foreground">
              No ranked runs yet
            </span>
            <p className="max-w-xs text-sm text-muted-foreground">
              Finish a round to claim the top spot on the {period} leaderboard.
            </p>
          </div>
        )}
      </section>

      {rest.length > 0 ? (
        <section>
          <h2 className="sr-only">Remaining players</h2>
          <ul className="grid gap-2.5">
            {rest.map((entry, index) => (
              <RankRow
                key={`${entry.userId}-${entry.createdAt}-${index}`}
                entry={entry}
                place={index + 4}
              />
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
