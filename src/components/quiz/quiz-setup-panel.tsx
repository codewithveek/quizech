"use client";

import type { SubmitEvent } from "react";
import { ArrowRight, Trophy } from "lucide-react";
import Link from "next/link";
import { CATEGORY_OPTIONS, GAME_MODE_LABELS } from "@/config/game";
import type { CategorySlug, SessionMode } from "@/types";
import { cn } from "@/lib/utils";

interface QuizSetupPanelProps {
  mode: SessionMode;
  category: CategorySlug;
  alphabetLetter: string;
  busy: boolean;
  error: string | null;
  needsAlphabet: boolean;
  needsCategory: boolean;
  onModeChange: (value: SessionMode) => void;
  onCategoryChange: (value: CategorySlug) => void;
  onAlphabetChange: (value: string) => void;
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
}

export function QuizSetupPanel({
  mode,
  category,
  alphabetLetter,
  busy,
  error,
  needsAlphabet,
  needsCategory,
  onModeChange,
  onCategoryChange,
  onAlphabetChange,
  onSubmit,
}: QuizSetupPanelProps) {
  const modeEntries = Object.entries(GAME_MODE_LABELS) as [
    SessionMode,
    string
  ][];

  return (
    <section className="overflow-hidden rounded-4xl border border-border bg-card shadow-[0_18px_40px_oklch(0.22_0.04_50/0.10)]">
      <div className="relative overflow-hidden bg-primary px-6 py-7 text-primary-foreground">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-white/85">
          <span className="h-3.5 w-3.5 rounded-full bg-white/20" />
          New round
        </span>
        <h1 className="display-copy mt-3 text-3xl text-white sm:text-4xl">
          Pick a topic. Play. Win.
        </h1>
        <p className="mt-2 max-w-md text-sm leading-6 text-white/85">
          Seven questions per round. Faster answers earn more points.
        </p>
      </div>

      <form
        className="grid gap-7 px-5 py-6 sm:px-7 sm:py-7"
        onSubmit={onSubmit}
      >
        <fieldset className="grid gap-3">
          <legend className="section-kicker">Game mode</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {modeEntries.map(([value, label]) => (
              <button
                key={value}
                aria-pressed={mode === value}
                className={cn(
                  "rounded-2xl border-2 border-border bg-card px-4 py-3.5 text-left text-sm font-semibold text-foreground transition-all",
                  mode === value &&
                    "border-primary bg-primary/8 shadow-[0_10px_24px_oklch(0.62_0.185_36/0.18)]"
                )}
                type="button"
                onClick={() => onModeChange(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        {needsCategory ? (
          <fieldset className="grid gap-3">
            <legend className="section-kicker">Category</legend>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {CATEGORY_OPTIONS.map((option) => (
                <button
                  key={option.slug}
                  aria-pressed={category === option.slug}
                  className={cn(
                    "rounded-2xl border-2 border-border bg-card px-4 py-3.5 text-left text-sm font-semibold text-foreground transition-all",
                    category === option.slug &&
                      "border-primary bg-primary/8 shadow-[0_10px_24px_oklch(0.62_0.185_36/0.18)]"
                  )}
                  type="button"
                  onClick={() => onCategoryChange(option.slug)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}

        {needsAlphabet ? (
          <label className="grid max-w-xs gap-2 text-sm">
            <span className="section-kicker">Letter</span>
            <input
              className="rounded-full border-2 border-border bg-card px-4 py-3 text-lg font-semibold uppercase text-foreground outline-none transition-colors focus:border-primary"
              maxLength={1}
              placeholder="H"
              value={alphabetLetter}
              onChange={(event) => onAlphabetChange(event.target.value)}
            />
          </label>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <button
            disabled={busy}
            type="submit"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_8px_24px_oklch(0.62_0.185_36/0.32)] transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-60"
          >
            {busy ? "Starting..." : "Start round"}
            <ArrowRight className="h-4 w-4" />
          </button>
          <Link
            href="/leaderboard"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
          >
            <Trophy className="h-4 w-4" />
            See rankings
          </Link>
          {error ? (
            <p className="text-sm font-medium text-destructive">{error}</p>
          ) : null}
        </div>
      </form>
    </section>
  );
}
