"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { SESSION_BATCH_SIZE } from "@/config/game";
import type { CategorySlug, SessionMode } from "@/types";
import {
  type AnswerResponse,
  type CompletionResponse,
  type LifelineResponse,
  type QuestionResponse,
  type StartSessionResponse,
  requestJson,
} from "@/lib/api/quiz";
import { useQuestionTimer } from "@/hooks/useQuestionTimer";
import { useSessionProgress } from "@/hooks/useSessionProgress";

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

export function useQuizSession() {
  const [mode, setMode] = useState<SessionMode>("category");
  const [category, setCategory] = useState<CategorySlug>("nigeria");
  const [alphabetLetter, setAlphabetLetter] = useState("");
  const [state, setState] = useState<QuizState>(initialState);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [questionStartedAt, setQuestionStartedAt] = useState<number | null>(
    null
  );

  const needsAlphabet = mode === "alphabet";
  const needsCategory = mode === "category" || mode === "speed";

  const timeRemainingMs = useQuestionTimer(state.question, questionStartedAt);

  const resetRound = () => {
    setState(initialState);
    setSelectedOption(null);
    setQuestionStartedAt(null);
  };

  const loadNextQuestion = async (
    sessionId: string,
    currentScore?: number,
    currentQuestionsAnswered?: number
  ) => {
    const payload = await requestJson<QuestionResponse | { done: true }>(
      `/api/session/${sessionId}/question`
    );

    if ("done" in payload && payload.done) {
      const completion = await requestJson<CompletionResponse>(
        `/api/session/${sessionId}/complete`,
        {
          method: "POST",
          body: JSON.stringify({
            finalScore: currentScore ?? state.totalScore,
            questionsAnswered: currentQuestionsAnswered ?? state.questionsAnswered,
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
    setQuestionStartedAt(Date.now());
  };

  const handleStart = async (event: FormEvent<HTMLFormElement>) => {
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

      setState((current) => ({ ...current, sessionId: session.sessionId }));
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
  };

  const handleAnswer = async () => {
    if (!state.sessionId || !state.question || !selectedOption) return;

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
          body: JSON.stringify({ selectedOption, timeTakenMs: elapsedMs }),
        }
      );

      setState((current) => ({
        ...current,
        answerResult: result,
        totalScore: result.totalScore,
        questionsAnswered: result.questionNumber,
      }));
      await loadNextQuestion(state.sessionId, result.totalScore, result.questionNumber);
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
  };

  const handleLifeline = async () => {
    if (!state.sessionId || !state.question || state.lifelineUsed) return;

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
  };

  const showSetup = !state.sessionId && !state.question && !state.completion;
  const { currentQuestionNumber, progressItems } = useSessionProgress(
    state.question,
    state.answerResult,
    state.completion
  );

  return {
    alphabetLetter,
    category,
    currentQuestionNumber,
    handleAnswer,
    handleLifeline,
    handleStart,
    mode,
    needsAlphabet,
    needsCategory,
    progressItems,
    resetRound,
    selectedOption,
    setAlphabetLetter,
    setCategory,
    setMode,
    setSelectedOption,
    showSetup,
    state,
    timeRemainingMs,
  };
}