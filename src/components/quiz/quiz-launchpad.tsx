"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  LoaderCircle,
  RotateCw,
  WandSparkles,
} from "lucide-react";
import {
  CATEGORY_OPTIONS,
  GAME_MODE_LABELS,
  SESSION_BATCH_SIZE,
} from "@/config/game";
import type { CategorySlug, SessionMode } from "@/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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
const SPIN_DURATION_MS = 1600;
const TIMER_RING_RADIUS = 52;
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
      "quiz-option px-4 py-4 text-left text-sm font-medium text-foreground",
      selectedOption === option &&
        "border-primary bg-primary/8 shadow-[0_12px_28px_oklch(0.62_0.185_36_/_0.16)]"
    );
  }

  if (option === answerResult.correctAnswer) {
    return "quiz-option border-accent/35 bg-accent/10 px-4 py-4 text-left text-sm font-medium text-foreground shadow-none";
  }

  if (!answerResult.correct && option === selectedOption) {
    return "quiz-option border-destructive/35 bg-destructive/10 px-4 py-4 text-left text-sm font-medium text-foreground shadow-none";
  }

  return "quiz-option px-4 py-4 text-left text-sm font-medium text-muted-foreground shadow-none";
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
      setSpinPhase("ready");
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

  async function handleSpinNextQuestion() {
    if (!state.sessionId || !state.answerResult || spinPhase === "spinning") {
      return;
    }

    setSpinPhase("spinning");
    setState((current) => ({ ...current, busy: true, error: null }));

    spinTimeoutRef.current = window.setTimeout(() => {
      void (async () => {
        try {
          await loadNextQuestion(state.sessionId as string);
        } catch (error) {
          setState((current) => ({
            ...current,
            error:
              error instanceof Error
                ? error.message
                : "Unable to load the next question.",
          }));
        } finally {
          setSpinPhase("idle");
          setState((current) => ({ ...current, busy: false }));
        }
      })();
    }, SPIN_DURATION_MS);
  }

  async function handleLifeline() {
    if (!state.sessionId || !state.question || state.lifelineUsed) {
      return;
    }

    setState((current) => ({ ...current, busy: true, error: null }));

    try {
      const result = await requestJson<LifelineResponse>(
        `/api/session/${state.sessionId}/lifeline`,
        {
          method: "POST",
        }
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
  const progressItems = Array.from(
    { length: SESSION_BATCH_SIZE },
    (_, index) => {
      const segmentNumber = index + 1;
      const completedCount = state.completion
        ? state.completion.questionsAnswered
        : state.answerResult
        ? state.answerResult.questionNumber
        : state.question
        ? state.question.questionNumber - 1
        : 0;

      return {
        segmentNumber,
        isComplete: segmentNumber <= completedCount,
        isCurrent:
          Boolean(state.question) &&
          !state.answerResult &&
          segmentNumber === currentQuestionNumber,
      };
    }
  );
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
      <section className="frame-panel overflow-hidden">
        <div className="bg-primary px-5 py-6 text-primary-foreground sm:px-7">
          <div className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-foreground/72">
            QuizSpin
          </div>
          <h1 className="display-copy mt-3 text-4xl sm:text-5xl">
            Choose your round.
          </h1>
        </div>

        <form
          className="grid gap-8 px-5 py-6 sm:px-7 sm:py-7"
          onSubmit={handleStart}
        >
          <div className="grid gap-3 lg:grid-cols-4">
            {modeEntries.map(([value, label]) => (
              <button
                key={value}
                className={cn(
                  "quiz-option min-h-28 px-4 py-4 text-left",
                  mode === value &&
                    "border-primary bg-primary/8 shadow-[0_12px_30px_oklch(0.62_0.185_36/0.18)]"
                )}
                type="button"
                onClick={() => setMode(value)}
              >
                <strong className="block text-lg text-foreground">
                  {label}
                </strong>
              </button>
            ))}
          </div>

          {needsCategory ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {CATEGORY_OPTIONS.map((option) => (
                <button
                  key={option.slug}
                  className={cn(
                    "quiz-option min-h-32 px-5 py-5 text-left",
                    category === option.slug &&
                      "border-primary bg-primary/8 shadow-[0_12px_30px_oklch(0.62_0.185_36/0.18)]"
                  )}
                  type="button"
                  onClick={() => setCategory(option.slug)}
                >
                  <strong className="block text-xl leading-tight text-foreground">
                    {option.label}
                  </strong>
                </button>
              ))}
            </div>
          ) : null}

          {needsAlphabet ? (
            <label className="grid max-w-xs gap-2 text-sm">
              <span className="section-kicker">Letter</span>
              <input
                className="rounded-[1.15rem] border border-border bg-muted px-4 py-3 text-lg font-semibold uppercase text-foreground outline-none transition-colors focus:border-primary"
                maxLength={1}
                placeholder="H"
                value={alphabetLetter}
                onChange={(event) => setAlphabetLetter(event.target.value)}
              />
            </label>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <Button disabled={state.busy} size="lg" type="submit">
              {state.busy ? "Starting..." : "Start round"}
              <ArrowRight className="h-4 w-4" />
            </Button>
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
    <section className="frame-panel overflow-hidden">
      <div className="bg-primary px-5 py-5 text-primary-foreground sm:px-7 sm:py-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-foreground/72">
              {state.completion
                ? "Round complete"
                : state.question?.category ?? "QuizSpin"}
            </div>
            {state.completion ? (
              <h2 className="display-copy mt-3 text-4xl sm:text-5xl">
                {state.completion.finalScore} pts
              </h2>
            ) : (
              <div className="mt-3 flex items-end gap-3 text-primary-foreground">
                <span className="font-heading text-5xl leading-none sm:text-6xl">
                  {String(currentQuestionNumber).padStart(2, "0")}
                </span>
                <span className="pb-1 text-lg font-medium">Question</span>
              </div>
            )}
          </div>

          <div className="rounded-full bg-white/14 px-4 py-2 text-sm font-semibold text-primary-foreground">
            {state.completion
              ? state.completion.savedToLeaderboard
                ? `Rank ${state.completion.leaderboardRank ?? "-"}`
                : "Guest run"
              : `${state.totalScore} pts`}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-10 gap-2">
          {progressItems.map((item) => (
            <span
              key={item.segmentNumber}
              className={cn(
                "h-3 rounded-full transition-colors",
                item.isCurrent
                  ? "bg-secondary"
                  : item.isComplete
                  ? "bg-secondary/75"
                  : "bg-white/55"
              )}
            />
          ))}
        </div>
      </div>

      <div
        className={cn(
          "px-5 py-6 sm:px-7 sm:py-7",
          state.question ? "grid gap-8 lg:grid-cols-[minmax(0,1fr)_190px]" : ""
        )}
      >
        {state.completion ? (
          <div className="space-y-5">
            <div className="rounded-3xl border border-border bg-muted px-5 py-5">
              <div className="section-kicker">Result</div>
              <div className="mt-3 flex flex-wrap items-end gap-6">
                <div>
                  <div className="text-4xl font-heading text-foreground">
                    {state.completion.questionsAnswered}
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    answered
                  </div>
                </div>
                <div>
                  <div className="text-4xl font-heading text-foreground">
                    {state.completion.finalScore}
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    score
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button size="lg" type="button" onClick={resetRound}>
                Play again
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : state.question ? (
          <>
            <div className="space-y-6">
              <div>
                <div className="section-kicker">
                  {state.question.difficulty}
                  {state.question.alphabetLetter
                    ? ` • ${state.question.alphabetLetter}`
                    : ""}
                </div>
                <h2 className="mt-3 max-w-3xl font-heading text-3xl leading-tight text-foreground sm:text-4xl">
                  {state.question.question}
                </h2>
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
                    {option}
                  </button>
                ))}
              </div>

              {state.hint ? (
                <div className="rounded-[1.4rem] border border-accent/30 bg-accent/8 px-4 py-4">
                  <div className="section-kicker">Hint</div>
                  <p className="mt-2 text-sm leading-7 text-foreground">
                    {state.hint}
                  </p>
                </div>
              ) : null}

              {state.answerResult ? (
                <div className="space-y-4">
                  <div className="rounded-[1.4rem] border border-primary/25 bg-primary/8 px-4 py-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                      {state.answerResult.correct ? "Correct" : "Incorrect"}
                    </div>
                    <p className="mt-2 text-sm leading-7 text-foreground">
                      Correct answer: {state.answerResult.correctAnswer}. +
                      {state.answerResult.pointsEarned} points.
                    </p>
                  </div>

                  <div className="rounded-[1.75rem] border border-border bg-muted px-5 py-5 text-center">
                    <div
                      className={cn(
                        "mx-auto h-28 w-28 rounded-full border-10 border-card bg-[conic-gradient(from_0deg,oklch(0.62_0.185_36)_0deg,oklch(0.80_0.14_75)_190deg,oklch(0.93_0.012_78)_190deg,oklch(0.93_0.012_78)_360deg)]",
                        spinPhase === "spinning" && "animate-spin"
                      )}
                    />
                    <Button
                      className="mt-5"
                      disabled={state.busy || !state.sessionId}
                      size="lg"
                      type="button"
                      onClick={() => void handleSpinNextQuestion()}
                    >
                      {spinPhase === "spinning"
                        ? "Spinning..."
                        : "Spin for next question"}
                      <RotateCw className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  <Button
                    disabled={state.busy || !selectedOption}
                    size="lg"
                    type="button"
                    onClick={() => void handleAnswer()}
                  >
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    disabled={state.busy || state.lifelineUsed}
                    type="button"
                    variant="outline"
                    onClick={() => void handleLifeline()}
                  >
                    <WandSparkles className="h-4 w-4" />
                    {state.lifelineUsed ? "Hint used" : "Use hint"}
                  </Button>
                </div>
              )}

              {state.error ? (
                <div className="rounded-[1.4rem] border border-destructive/28 bg-destructive/8 px-4 py-4 text-sm text-foreground">
                  <p className="leading-7">{state.error}</p>
                </div>
              ) : null}
            </div>

            <aside className="rounded-[1.75rem] border border-border bg-muted px-5 py-5">
              <div className="text-center">
                <div className="section-kicker">Timer</div>
                <div className="relative mx-auto mt-4 grid h-34 w-34 place-items-center sm:h-40 sm:w-40">
                  <svg
                    aria-hidden="true"
                    className="h-full w-full -rotate-90"
                    viewBox="0 0 120 120"
                  >
                    <circle
                      cx="60"
                      cy="60"
                      fill="none"
                      r={TIMER_RING_RADIUS}
                      stroke="oklch(0.87 0.014 78)"
                      strokeWidth="10"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      fill="none"
                      r={TIMER_RING_RADIUS}
                      stroke="oklch(0.62 0.185 36)"
                      strokeDasharray={TIMER_RING_CIRCUMFERENCE}
                      strokeDashoffset={timerStrokeOffset}
                      strokeLinecap="round"
                      strokeWidth="10"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <div className="font-heading text-4xl text-foreground">
                      {timerSeconds}
                    </div>
                    <div className="mt-1 text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                      sec
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-[1.35rem] border border-border bg-card px-4 py-4">
                <div className="section-kicker">Status</div>
                <div className="mt-3 text-sm font-medium text-foreground">
                  {selectedOption
                    ? `Selected: ${selectedOption}`
                    : "Choose an answer"}
                </div>
              </div>
            </aside>
          </>
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center rounded-[1.75rem] border border-border bg-muted px-6 py-10 text-center">
            <LoaderCircle className="h-10 w-10 animate-spin text-primary" />
            <p className="mt-4 text-sm font-medium text-muted-foreground">
              Loading next question...
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
