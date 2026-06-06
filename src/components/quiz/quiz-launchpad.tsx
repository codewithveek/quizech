"use client";

import { useEffect, useState, type FormEvent } from "react";
import { SESSION_BATCH_SIZE } from "@/config/game";
import type { CategorySlug, SessionMode } from "@/types";
import { QuizSessionPanel } from "@/components/quiz/quiz-session-panel";
import { QuizSetupPanel } from "@/components/quiz/quiz-setup-panel";
import {
  type AnswerResponse,
  type CompletionResponse,
  type LifelineResponse,
  type QuestionResponse,
  type StartSessionResponse,
  requestJson,
} from "@/lib/api/quiz";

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

const TIMER_UPDATE_INTERVAL_MS = 100;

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

  const needsAlphabet = mode === "alphabet";
  const needsCategory = mode === "category" || mode === "speed";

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
  if (showSetup) {
    return (
      <QuizSetupPanel
        alphabetLetter={alphabetLetter}
        busy={state.busy}
        category={category}
        error={state.error}
        mode={mode}
        needsAlphabet={needsAlphabet}
        needsCategory={needsCategory}
        onAlphabetChange={setAlphabetLetter}
        onCategoryChange={setCategory}
        onModeChange={setMode}
        onSubmit={handleStart}
      />
    );
  }

  return (
    <QuizSessionPanel
      currentQuestionNumber={currentQuestionNumber}
      onResetRound={resetRound}
      onSelectOption={setSelectedOption}
      onSubmitAnswer={() => void handleAnswer()}
      onUseLifeline={() => void handleLifeline()}
      progressItems={visibleProgress}
      selectedOption={selectedOption}
      state={{
        answerResult: state.answerResult,
        busy: state.busy,
        completion: state.completion,
        error: state.error,
        hint: state.hint,
        lifelineUsed: state.lifelineUsed,
        question: state.question,
        totalScore: state.totalScore,
      }}
    />
  );
}
