"use client";

import {
  ArrowLeft,
  ArrowRight,
  Grid2x2,
  Lightbulb,
  LoaderCircle,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { SESSION_BATCH_SIZE } from "@/config/game";
import { getOptionClass, OptionMarker } from "@/components/quiz/quiz-option";
import { cn } from "@/lib/utils";
import type {
  AnswerResponse,
  CompletionResponse,
  QuestionResponse,
} from "@/lib/api/quiz";

interface QuizSessionPanelProps {
  currentQuestionNumber: number;
  progressItems: Array<{
    segmentNumber: number;
    isCurrent: boolean;
    isComplete: boolean;
  }>;
  state: {
    completion: CompletionResponse | null;
    question: QuestionResponse | null;
    totalScore: number;
    hint: string | null;
    answerResult: AnswerResponse | null;
    lifelineUsed: boolean;
    busy: boolean;
    error: string | null;
  };
  selectedOption: string | null;
  onSelectOption: (value: string) => void;
  onUseLifeline: () => void;
  onSubmitAnswer: () => void;
  onResetRound: () => void;
}

export function QuizSessionPanel({
  currentQuestionNumber,
  progressItems,
  state,
  selectedOption,
  onSelectOption,
  onUseLifeline,
  onSubmitAnswer,
  onResetRound,
}: QuizSessionPanelProps) {
  return (
    <section className="overflow-hidden rounded-4xl border border-border bg-card">
      <div className="relative overflow-hidden bg-primary px-5 py-5 text-primary-foreground sm:px-7 sm:py-6">
        <div className="flex items-start justify-between gap-3">
          <Link
            href="/quiz"
            onClick={onResetRound}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-primary-foreground transition-colors hover:bg-white/25"
            aria-label="Back to setup"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="text-center">
            <div className="text-md font-semibold uppercase tracking-[0.18em] text-white/75">
              {state.completion
                ? "Round complete"
                : state.question?.category ?? "QuizSpin"}
            </div>
          </div>
          <button
            type="button"
            aria-label="Switch layout"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-primary-foreground transition-colors hover:bg-white/25"
          >
            <Grid2x2 className="h-4 w-4" />
          </button>
        </div>

        {!state.completion ? (
          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
              <div className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-white/75">
                Question
              </div>
              <div className="flex items-end gap-2 text-white">
                <span className="font-heading text-4xl leading-none sm:text-5xl">
                  {String(currentQuestionNumber).padStart(2, "0")}
                </span>
                <span className="pb-1 text-sm font-medium text-white/80">
                  of {SESSION_BATCH_SIZE}
                </span>
              </div>
            </div>
            <div className="rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-semibold text-white">
              {state.totalScore} pts
            </div>
          </div>
        ) : null}

        <div className="mt-4 flex items-center gap-1.5">
          {progressItems.map((item) => (
            <span
              key={item.segmentNumber}
              className={cn(
                "h-2 flex-1 rounded-full transition-colors",
                item.isCurrent
                  ? "bg-secondary"
                  : item.isComplete
                  ? "bg-secondary/70"
                  : "bg-white/40"
              )}
            />
          ))}
        </div>
      </div>

      <div className="px-5 py-6 sm:px-7 sm:py-7">
        {state.completion ? (
          <div className="space-y-5">
            <div className="rounded-3xl border border-border bg-muted px-5 py-6 text-center">
              <div className="section-kicker">Final score</div>
              <div className="mt-3 font-heading text-6xl text-foreground">
                {state.completion.finalScore}
              </div>
              <div className="mt-1 text-sm text-muted-foreground">
                {state.completion.questionsAnswered} questions answered
              </div>
              {state.completion.savedToLeaderboard ? (
                <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-accent/15 px-3 py-1 text-sm font-semibold text-accent-foreground">
                  <Trophy className="h-3.5 w-3.5" />
                  Rank {state.completion.leaderboardRank ?? "-"}
                </div>
              ) : (
                <div className="mt-3 text-xs text-muted-foreground">
                  Sign in to save this run to the leaderboard.
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onResetRound}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_8px_24px_oklch(0.62_0.185_36/0.32)] transition-colors hover:bg-primary/90"
              >
                Play again
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                href="/leaderboard"
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full border-2 border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
              >
                <Trophy className="h-4 w-4" />
                Rankings
              </Link>
            </div>
          </div>
        ) : state.question ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_220px]">
            <div className="space-y-6">
              <div className="rounded-3xl border border-border bg-card px-5 py-5 shadow-[0_8px_24px_oklch(0.22_0.04_50/0.06)]">
                <div className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {state.question.difficulty}
                  {state.question.alphabetLetter
                    ? ` • Letter ${state.question.alphabetLetter}`
                    : ""}
                </div>
                <h3 className="mt-2 font-heading text-2xl leading-tight text-foreground sm:text-3xl">
                  {state.question.question}
                </h3>
              </div>

              <div className="grid gap-3">
                {state.question.options.map((option) => (
                  <button
                    key={option}
                    className={getOptionClass(
                      option,
                      selectedOption,
                      state.answerResult
                    )}
                    disabled={state.busy || Boolean(state.answerResult)}
                    type="button"
                    onClick={() => onSelectOption(option)}
                  >
                    <OptionMarker
                      answerResult={state.answerResult}
                      option={option}
                      selectedOption={selectedOption}
                    />
                    <span className="flex-1">{option}</span>
                  </button>
                ))}
              </div>

              {state.hint ? (
                <div className="rounded-2xl border-2 border-accent/30 bg-accent/8 px-4 py-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-accent-foreground">
                    <Lightbulb className="h-4 w-4" />
                    Hint
                  </div>
                  <p className="mt-1.5 text-sm leading-6 text-foreground">
                    {state.hint}
                  </p>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onUseLifeline}
                  disabled={state.busy || state.lifelineUsed}
                  aria-label="Use hint"
                  className="grid h-12 w-12 place-items-center rounded-full border-2 border-border bg-card text-primary transition-colors hover:border-primary/50 hover:text-primary disabled:pointer-events-none disabled:opacity-50"
                >
                  <Lightbulb className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onSubmitAnswer}
                  disabled={state.busy || !selectedOption}
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_8px_24px_oklch(0.62_0.185_36/0.32)] transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-60"
                >
                  Continue
                </button>
              </div>

              {state.error ? (
                <div className="rounded-2xl border-2 border-destructive/30 bg-destructive/8 px-4 py-3 text-sm text-foreground">
                  {state.error}
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-3xl border border-border bg-muted px-6 py-10 text-center">
            <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
            <p className="mt-3 text-sm font-medium text-muted-foreground">
              Loading next question...
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
