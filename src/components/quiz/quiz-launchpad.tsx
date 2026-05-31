"use client";

import { useState } from "react";
import { ArrowRight, Sparkles, WandSparkles } from "lucide-react";
import {
  CATEGORY_OPTIONS,
  GAME_MODE_LABELS,
  SESSION_BATCH_SIZE,
} from "@/config/game";
import type { CategorySlug, SessionMode } from "@/types";
import { Badge } from "@/components/ui/badge";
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

interface QuizLaunchpadProps {
  isSignedIn: boolean;
}

export function QuizLaunchpad({ isSignedIn }: QuizLaunchpadProps) {
  const [mode, setMode] = useState<SessionMode>("category");
  const [category, setCategory] = useState<CategorySlug>("nigeria");
  const [alphabetLetter, setAlphabetLetter] = useState("");
  const [state, setState] = useState<QuizState>(initialState);

  const needsAlphabet = mode === "alphabet";
  const needsCategory = mode === "category" || mode === "speed";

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
      return;
    }

    setState((current) => ({
      ...current,
      question: payload,
      answerResult: null,
      hint: null,
      completion: null,
    }));
  }

  async function handleStart(event: React.FormEvent<HTMLFormElement>) {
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

  async function handleAnswer(selectedOption: string) {
    if (!state.sessionId || !state.question) {
      return;
    }

    setState((current) => ({ ...current, busy: true, error: null }));

    try {
      const result = await requestJson<AnswerResponse>(
        `/api/session/${state.sessionId}/answer`,
        {
          method: "POST",
          body: JSON.stringify({
            selectedOption,
            timeTakenMs: Math.round(state.question.timeLimit * 500),
          }),
        }
      );

      setState((current) => ({
        ...current,
        answerResult: result,
        totalScore: result.totalScore,
        questionsAnswered: result.questionNumber,
      }));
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

  return (
    <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="frame-panel px-5 py-6 sm:px-6">
        <div className="section-kicker">Launchpad</div>
        <h3 className="mt-3 font-heading text-3xl leading-tight text-white">
          Build the round in one move.
        </h3>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          Start with mode first. Category and speed pick the battleground,
          alphabet hands you one letter to survive, random removes the comfort.
        </p>

        <form className="mt-6 grid gap-5" onSubmit={handleStart}>
          <div className="grid gap-3 sm:grid-cols-2">
            {modeEntries.map(([value, label]) => (
              <button
                key={value}
                className={cn(
                  "quiz-option px-4 py-4 text-left",
                  mode === value &&
                    "border-primary/40 bg-primary/14 shadow-[0_18px_36px_oklch(0.06_0.01_255/0.18)]"
                )}
                type="button"
                onClick={() => setMode(value)}
              >
                <div className="section-kicker">Mode</div>
                <strong className="mt-2 block text-base text-white">
                  {label}
                </strong>
              </button>
            ))}
          </div>

          {needsCategory ? (
            <label className="grid gap-2 text-sm">
              <span className="section-kicker">Category</span>
              <select
                className="rounded-[1.2rem] border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-primary/40"
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value as CategorySlug)
                }
              >
                {CATEGORY_OPTIONS.map((option) => (
                  <option key={option.slug} value={option.slug}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          {needsAlphabet ? (
            <label className="grid gap-2 text-sm">
              <span className="section-kicker">Alphabet letter</span>
              <input
                className="rounded-[1.2rem] border border-white/10 bg-black/20 px-4 py-3 text-white outline-none focus:border-primary/40"
                maxLength={1}
                placeholder="H"
                value={alphabetLetter}
                onChange={(event) => setAlphabetLetter(event.target.value)}
              />
            </label>
          ) : null}

          <Button disabled={state.busy} size="lg" type="submit">
            {state.busy ? "Spinning up the run..." : "Start live round"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="mt-5 flex flex-wrap gap-2">
          <Badge variant="outline">{SESSION_BATCH_SIZE} questions queued</Badge>
          <Badge variant="outline">One lifeline per run</Badge>
          <Badge variant="outline">
            {isSignedIn ? "Leaderboard-ready" : "Guest mode open"}
          </Badge>
        </div>
      </section>

      <section className="frame-panel-muted px-5 py-6 sm:px-6">
        {state.completion ? (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <Badge>Round complete</Badge>
              <Badge variant="secondary">
                Score {state.completion.finalScore}
              </Badge>
            </div>
            <div>
              <div className="section-kicker">Wrap-up</div>
              <h3 className="mt-3 font-heading text-3xl text-white">
                That run is closed.
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
                {state.completion.savedToLeaderboard
                  ? `Leaderboard rank: ${
                      state.completion.leaderboardRank ?? "pending"
                    }.`
                  : "This finish stayed unclaimed. Sign in later if the score deserves a permanent name."}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.35rem] border border-white/8 bg-black/15 px-4 py-4">
                <div className="section-kicker">Questions cleared</div>
                <strong className="mt-2 block text-2xl text-white">
                  {state.completion.questionsAnswered}
                </strong>
              </div>
              <div className="rounded-[1.35rem] border border-white/8 bg-black/15 px-4 py-4">
                <div className="section-kicker">Leaderboard status</div>
                <strong className="mt-2 block text-xl text-white">
                  {state.completion.savedToLeaderboard
                    ? "Recorded"
                    : "Guest-only"}
                </strong>
              </div>
            </div>
          </div>
        ) : state.question ? (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">
                Session {state.sessionId?.slice(0, 8)}
              </Badge>
              <Badge variant="outline">
                Question {state.question.questionNumber}
              </Badge>
              <Badge variant="outline">Score {state.totalScore}</Badge>
            </div>

            <div>
              <div className="section-kicker">Question live</div>
              <h3 className="mt-3 font-heading text-3xl leading-tight text-white">
                {state.question.question}
              </h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {state.question.category} • {state.question.difficulty} •{" "}
                {state.question.timeLimit}s timer
                {state.question.alphabetLetter
                  ? ` • Letter ${state.question.alphabetLetter}`
                  : ""}
              </p>
            </div>

            <div className="grid gap-3">
              {state.question.options.map((option) => (
                <button
                  key={option}
                  className="quiz-option px-4 py-4 text-left text-sm font-medium text-white"
                  disabled={state.busy || Boolean(state.answerResult)}
                  type="button"
                  onClick={() => void handleAnswer(option)}
                >
                  {option}
                </button>
              ))}
            </div>

            {state.hint ? (
              <div className="rounded-[1.35rem] border border-accent/30 bg-accent/12 px-4 py-4">
                <div className="section-kicker">Lifeline clue</div>
                <p className="mt-2 text-sm leading-7 text-white">
                  {state.hint}
                </p>
              </div>
            ) : null}

            {state.answerResult ? (
              <div className="rounded-[1.35rem] border border-primary/24 bg-primary/12 px-4 py-4">
                <div className="section-kicker">
                  {state.answerResult.correct ? "Correct" : "Not quite"}
                </div>
                <p className="mt-2 text-sm leading-7 text-white">
                  Correct answer: {state.answerResult.correctAnswer}. Points
                  earned: {state.answerResult.pointsEarned}.
                </p>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <Button
                disabled={
                  state.busy ||
                  state.lifelineUsed ||
                  Boolean(state.answerResult)
                }
                type="button"
                variant="outline"
                onClick={() => void handleLifeline()}
              >
                <WandSparkles className="h-4 w-4" />
                {state.lifelineUsed ? "Lifeline used" : "Use lifeline"}
              </Button>
              <Button
                disabled={state.busy || !state.answerResult || !state.sessionId}
                type="button"
                variant="secondary"
                onClick={() =>
                  state.sessionId
                    ? void loadNextQuestion(state.sessionId)
                    : undefined
                }
              >
                Next question
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <Badge variant="outline" className="w-fit">
              Awaiting the first spin
            </Badge>
            <div>
              <div className="section-kicker">Round panel</div>
              <h3 className="mt-3 font-heading text-3xl leading-tight text-white">
                Choose a mode, then let the board flip.
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
                Your first question, score, hint state, and completion summary
                all stay here so the page never breaks the rhythm of the run.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-[1.35rem] border border-white/8 bg-black/15 px-4 py-4">
                <div className="section-kicker">Pressure</div>
                <strong className="mt-2 block text-white">Fast room</strong>
              </div>
              <div className="rounded-[1.35rem] border border-white/8 bg-black/15 px-4 py-4">
                <div className="section-kicker">Support</div>
                <strong className="mt-2 block text-white">One lifeline</strong>
              </div>
              <div className="rounded-[1.35rem] border border-white/8 bg-black/15 px-4 py-4">
                <div className="section-kicker">Reward</div>
                <strong className="mt-2 block text-white">
                  {isSignedIn ? "Leaderboard run" : "Claim later"}
                </strong>
              </div>
            </div>
          </div>
        )}

        {state.error ? (
          <div className="mt-4 rounded-[1.35rem] border border-destructive/28 bg-destructive/14 px-4 py-4 text-sm text-white">
            <div className="section-kicker">Round interrupted</div>
            <p className="mt-2 leading-7">{state.error}</p>
          </div>
        ) : null}

        {!state.question && !state.completion ? (
          <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            The first question appears here as soon as the session starts.
          </div>
        ) : null}
      </section>
    </div>
  );
}
