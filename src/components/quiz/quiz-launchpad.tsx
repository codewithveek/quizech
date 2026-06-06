"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Grid2x2,
  Lightbulb,
  LoaderCircle,
  RotateCw,
  Sparkles,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import {
  CATEGORY_OPTIONS,
  GAME_MODE_LABELS,
  SESSION_BATCH_SIZE,
} from "@/config/game";
import type { CategorySlug, SessionMode } from "@/types";
import { cn } from "@/lib/utils";
import {} from "@/components/illustrations/quiz-illustrations";

interface QuestionResponse {
  questionNumber: number;
  question: string;
  options: string[];
  timeLimit: number;
  done: false;
  category: string;
  difficulty: string;
  alphabetLetter: string | null;
}

interface StartSessionResponse {
  sessionId: string;
}

interface AnswerResponse {
  correct: boolean;
  correctAnswer: string;
  pointsEarned: number;
  totalScore: number;
  questionNumber: number;
}

interface LifelineResponse {
  hint: string;
  lifelineUsed: boolean;
}

interface CompletionResponse {
  finalScore: number;
  questionsAnswered: number;
  leaderboardRank: number | null;
  savedToLeaderboard: boolean;
}

interface QuizState {
  busy: boolean;
  error: string | null;
  sessionId: string | null;
  totalScore: number;
  questionsAnswered: number;
  question: QuestionResponse | null;
  answerResult: AnswerResponse | null;
  hint: string | null;
  lifelineUsed: boolean;
  completion: CompletionResponse | null;
}

type SpinPhase = "idle" | "ready" | "spinning";

const initialState: QuizState = {
  busy: false,
  error: null,
  sessionId: null,
  totalScore: 0,
  questionsAnswered: 0,
  question: null,
  answerResult: null,
  hint: null,
  lifelineUsed: false,
  completion: null,
};

const TIMER_UPDATE_INTERVAL_MS = 100;
const SPIN_DURATION_MS = 300;
const TIMER_RING_RADIUS = 56;
const TIMER_RING_CIRCUMFERENCE = 2 * Math.PI * TIMER_RING_RADIUS;

async function requestJson<T>(input: RequestInfo, init?: RequestInit) {
  const response = await fetch(input, {
    ...init,
    cache: "no-store",
    headers: {
      ...(init?.headers ?? {}),
      ...(init?.body ? { "content-type": "application/json" } : {}),
    },
  });

  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json")
    ? ((await response.json()) as { message?: string } & T)
    : null;

  if (!response.ok) {
    throw new Error(
      payload && typeof payload === "object" && "message" in payload
        ? payload.message ?? "The request failed."
        : "The request failed."
    );
  }

  return payload as T;
}

function getOptionClass(
  option: string,
  selectedOption: string | null,
  answerResult: AnswerResponse | null
) {
  if (!answerResult) {
    return cn(
      "flex w-full items-center gap-3 rounded-full border-2 border-border bg-card px-5 py-3.5 text-left text-sm font-medium text-foreground transition-all",
      selectedOption === option &&
        "border-primary bg-primary/8 shadow-[0_10px_24px_oklch(0.62_0.185_36_/_0.18)]"
    );
  }

  if (option === answerResult.correctAnswer) {
    return "flex w-full items-center gap-3 rounded-full border-2 border-accent/40 bg-accent/12 px-5 py-3.5 text-left text-sm font-medium text-foreground";
  }

  if (!answerResult.correct && option === selectedOption) {
    return "flex w-full items-center gap-3 rounded-full border-2 border-destructive/40 bg-destructive/10 px-5 py-3.5 text-left text-sm font-medium text-foreground";
  }

  return "flex w-full items-center gap-3 rounded-full border-2 border-border bg-card px-5 py-3.5 text-left text-sm font-medium text-muted-foreground opacity-70";
}

function OptionMarker({
  option,
  selectedOption,
  answerResult,
}: {
  option: string;
  selectedOption: string | null;
  answerResult: AnswerResponse | null;
}) {
  if (answerResult) {
    if (option === answerResult.correctAnswer) {
      return (
        <span
          aria-hidden="true"
          className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent"
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-accent-foreground" />
        </span>
      );
    }
    if (!answerResult.correct && option === selectedOption) {
      return (
        <span
          aria-hidden="true"
          className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-destructive"
        >
          <span className="h-2 w-2 rounded-full bg-white" />
        </span>
      );
    }
    return (
      <span
        aria-hidden="true"
        className="grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-border bg-card"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-colors",
        selectedOption === option
          ? "border-primary bg-primary"
          : "border-border bg-card"
      )}
    >
      {selectedOption === option ? (
        <span className="h-2 w-2 rounded-full bg-primary-foreground" />
      ) : null}
    </span>
  );
}

export function QuizLaunchpad() {
  const [mode, setMode] = useState<SessionMode>("category");
  const [category, setCategory] = useState<CategorySlug>("nigeria");
  const [alphabetLetter, setAlphabetLetter] = useState("");
  const [state, setState] = useState<QuizState>(initialState);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [timeRemainingMs, setTimeRemainingMs] = useState(0);
  const [questionStartedAt, setQuestionStartedAt] = useState<number | null>(
    null
  );
  const [spinPhase, setSpinPhase] = useState<SpinPhase>("idle");
  const spinTimeoutRef = useRef<number | null>(null);

  const needsAlphabet = mode === "alphabet";
  const needsCategory = mode === "category" || mode === "speed";

  useEffect(() => {
    return () => {
      if (spinTimeoutRef.current) {
        window.clearTimeout(spinTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!state.question || state.answerResult || state.completion) {
      return;
    }
    if (questionStartedAt === null) {
      return;
    }
    const timeLimitMs = state.question.timeLimit * 1000;
    const syncTime = () => {
      setTimeRemainingMs(
        Math.max(timeLimitMs - (Date.now() - questionStartedAt), 0)
      );
    };
    syncTime();
    const intervalId = window.setInterval(syncTime, TIMER_UPDATE_INTERVAL_MS);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [questionStartedAt, state.answerResult, state.completion, state.question]);

  function resetRound() {
    setState(initialState);
    setSelectedOption(null);
    setTimeRemainingMs(0);
    setQuestionStartedAt(null);
    setSpinPhase("idle");
  }

  async function loadNextQuestion(sessionId: string) {
    const payload = await requestJson<QuestionResponse | { done: true }>(
      `/api/session/${sessionId}/question`
    );

    if ("done" in payload && payload.done) {
      const completion = await requestJson<CompletionResponse>(
        `/api/session/${sessionId}/complete`,
        {
          method: "POST",
          body: JSON.stringify({
            finalScore: state.totalScore,
            questionsAnswered: state.questionsAnswered,
          }),
        }
      );

      setState((current) => ({
        ...current,
        question: null,
        answerResult: null,
        hint: null,
        completion,
      }));
      setSelectedOption(null);
      setTimeRemainingMs(0);
      setQuestionStartedAt(null);
      setSpinPhase("idle");
      return;
    }

    setState((current) => ({
      ...current,
      question: payload,
      answerResult: null,
      hint: null,
      completion: null,
    }));
    setSelectedOption(null);
    setTimeRemainingMs(payload.timeLimit * 1000);
    setQuestionStartedAt(Date.now());
    setSpinPhase("idle");
  }

  async function handleStart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const letter = alphabetLetter.trim().slice(0, 1).toUpperCase();

    setState((current) => ({
      ...current,
      busy: true,
      error: null,
      sessionId: null,
      totalScore: 0,
      questionsAnswered: 0,
      question: null,
      answerResult: null,
      hint: null,
      lifelineUsed: false,
      completion: null,
    }));
    setSelectedOption(null);
    setTimeRemainingMs(0);
    setQuestionStartedAt(null);
    setSpinPhase("idle");

    try {
      const session = await requestJson<StartSessionResponse>(
        "/api/session/start",
        {
          method: "POST",
          body: JSON.stringify({
            mode,
            category: needsCategory ? category : null,
            alphabetLetter: needsAlphabet ? letter || null : null,
          }),
        }
      );

      setState((current) => ({
        ...current,
        sessionId: session.sessionId,
      }));

      await loadNextQuestion(session.sessionId);
    } catch (error) {
      setState((current) => ({
        ...current,
        error:
          error instanceof Error ? error.message : "Unable to start the round.",
      }));
    } finally {
      setState((current) => ({ ...current, busy: false }));
    }
  }

  async function handleAnswer() {
    if (!state.sessionId || !state.question || !selectedOption) {
      return;
    }

    setState((current) => ({ ...current, busy: true, error: null }));

    try {
      const timeLimitMs = state.question.timeLimit * 1000;
      const elapsedMs = questionStartedAt
        ? Math.min(timeLimitMs, Math.max(Date.now() - questionStartedAt, 0))
        : Math.round(timeLimitMs / 2);

      const result = await requestJson<AnswerResponse>(
        `/api/session/${state.sessionId}/answer`,
        {
          method: "POST",
          body: JSON.stringify({
            selectedOption,
            timeTakenMs: elapsedMs,
          }),
        }
      );

      setState((current) => ({
        ...current,
        answerResult: result,
        totalScore: result.totalScore,
        questionsAnswered: result.questionNumber,
      }));
      await loadNextQuestion(state.sessionId);
    } catch (error) {
      setState((current) => ({
        ...current,
        error:
          error instanceof Error
            ? error.message
            : "Unable to submit the answer.",
      }));
    } finally {
      setState((current) => ({ ...current, busy: false }));
    }
  }

  async function handleLifeline() {
    if (!state.sessionId || !state.question || state.lifelineUsed) {
      return;
    }
    setState((current) => ({ ...current, busy: true, error: null }));
    try {
      const result = await requestJson<LifelineResponse>(
        `/api/session/${state.sessionId}/lifeline`,
        { method: "POST" }
      );
      setState((current) => ({
        ...current,
        hint: result.hint,
        lifelineUsed: result.lifelineUsed,
      }));
    } catch (error) {
      setState((current) => ({
        ...current,
        error:
          error instanceof Error
            ? error.message
            : "Unable to use the lifeline.",
      }));
    } finally {
      setState((current) => ({ ...current, busy: false }));
    }
  }

  const modeEntries = Object.entries(GAME_MODE_LABELS) as [
    SessionMode,
    string
  ][];

  const showSetup = !state.sessionId && !state.question && !state.completion;
  const currentQuestionNumber = state.question?.questionNumber ?? 1;
  const completedCount = state.completion
    ? state.completion.questionsAnswered
    : state.answerResult
    ? state.answerResult.questionNumber
    : state.question
    ? state.question.questionNumber - 1
    : 0;
  const progressItems = Array.from(
    { length: SESSION_BATCH_SIZE },
    (_, index) => {
      const segmentNumber = index + 1;
      return {
        segmentNumber,
        isCurrent:
          Boolean(state.question) &&
          !state.answerResult &&
          segmentNumber === currentQuestionNumber,
        isComplete: segmentNumber <= completedCount,
      };
    }
  );
  const visibleProgress = progressItems.slice(0, 7);
  const timerSeconds = state.question ? Math.ceil(timeRemainingMs / 1000) : 0;
  const timerProgress = state.question
    ? Math.max(
        0,
        Math.min(timeRemainingMs / (state.question.timeLimit * 1000), 1)
      )
    : 0;
  const timerStrokeOffset = TIMER_RING_CIRCUMFERENCE * (1 - timerProgress);

  if (showSetup) {
    return (
      <section className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-[0_18px_40px_oklch(0.22_0.04_50_/_0.10)]">
        <div className="relative overflow-hidden bg-primary px-6 py-7 text-primary-foreground">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-white/85">
            <Sparkles className="h-3.5 w-3.5" />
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
          onSubmit={handleStart}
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
                      "border-primary bg-primary/8 shadow-[0_10px_24px_oklch(0.62_0.185_36_/_0.18)]"
                  )}
                  type="button"
                  onClick={() => setMode(value)}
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
                        "border-primary bg-primary/8 shadow-[0_10px_24px_oklch(0.62_0.185_36_/_0.18)]"
                    )}
                    type="button"
                    onClick={() => setCategory(option.slug)}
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
                onChange={(event) => setAlphabetLetter(event.target.value)}
              />
            </label>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <button
              disabled={state.busy}
              type="submit"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_8px_24px_oklch(0.62_0.185_36_/_0.32)] transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-60"
            >
              {state.busy ? "Starting..." : "Start round"}
              <ArrowRight className="h-4 w-4" />
            </button>
            <Link
              href="/leaderboard"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary/50 hover:text-primary"
            >
              <Trophy className="h-4 w-4" />
              See rankings
            </Link>
            {state.error ? (
              <p className="text-sm font-medium text-destructive">
                {state.error}
              </p>
            ) : null}
          </div>
        </form>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-4xl border border-border bg-card">
      <div className="relative overflow-hidden bg-primary px-5 py-5 text-primary-foreground sm:px-7 sm:py-6">
        <div className="flex items-start justify-between gap-3">
          <Link
            href="/quiz"
            onClick={resetRound}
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
          {visibleProgress.map((item) => (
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
                onClick={resetRound}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_8px_24px_oklch(0.62_0.185_36_/_0.32)] transition-colors hover:bg-primary/90"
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
              <div className="relative -mx-1 flex justify-center"></div>

              <div className="rounded-3xl border border-border bg-card px-5 py-5 shadow-[0_8px_24px_oklch(0.22_0.04_50_/_0.06)]">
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
                    onClick={() => setSelectedOption(option)}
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
                  onClick={() => void handleLifeline()}
                  disabled={state.busy || state.lifelineUsed}
                  aria-label="Use hint"
                  className="grid h-12 w-12 place-items-center rounded-full border-2 border-border bg-card text-primary transition-colors hover:border-primary/50 hover:text-primary disabled:pointer-events-none disabled:opacity-50"
                >
                  <Lightbulb className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleAnswer()}
                  disabled={state.busy || !selectedOption}
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_8px_24px_oklch(0.62_0.185_36_/_0.32)] transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-60"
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
