import { randomUUID } from "node:crypto";
import { MODE_TIME_LIMITS, SESSION_BATCH_SIZE } from "../config/game";
import { GameSessionRepository } from "../repositories/game-session.repository";
import { LeaderboardRepository } from "../repositories/leaderboard.repository";
import { SessionQuestionRepository } from "../repositories/session-question.repository";
import type {
  AuthenticatedUser,
  CachedSessionMeta,
  CompleteSessionInput,
  GeneratedQuestion,
  PersistedAnswerRecord,
  SessionStartInput,
  SubmitAnswerInput,
} from "../types";
import {
  createCachedSession,
  getCachedSession,
  updateCachedSession,
} from "../lib/cache/session-store";
import { generateHint, generateQuestions } from "../lib/ai/provider";
import { BadRequestError, ConflictError, NotFoundError } from "../lib/errors";

function normalizeValue(value: string) {
  return value.trim().toLocaleLowerCase();
}

const POINTS_TIER_FAST = 400;
const POINTS_TIER_MEDIUM = 250;
const POINTS_TIER_SLOW = 125;
const SPEED_MODE_MULTIPLIER = 1.35;
const TIME_THIRD_COUNT = 3;

function calculatePoints(
  mode: SessionStartInput["mode"],
  timeTakenMs: number
): number {
  const timeLimitMs = MODE_TIME_LIMITS[mode] * 1000;
  const clampedTime = Math.min(Math.max(timeTakenMs, 0), timeLimitMs);
  const firstBoundary = timeLimitMs / TIME_THIRD_COUNT;
  const secondBoundary = (timeLimitMs / TIME_THIRD_COUNT) * 2;

  let points =
    clampedTime <= firstBoundary
      ? POINTS_TIER_FAST
      : clampedTime <= secondBoundary
      ? POINTS_TIER_MEDIUM
      : POINTS_TIER_SLOW;

  if (mode === "speed") {
    points = Math.round(points * SPEED_MODE_MULTIPLIER);
  }

  return points;
}

function buildInitialMeta(
  sessionId: string,
  input: SessionStartInput
): CachedSessionMeta {
  return {
    sessionId,
    mode: input.mode,
    category: input.category ?? null,
    alphabetLetter: input.alphabetLetter?.toUpperCase() ?? null,
    nextQuestionIndex: 0,
    currentQuestionIndex: null,
    totalScore: 0,
    questionsAnswered: 0,
    lifelineUsed: false,
    startedAt: new Date().toISOString(),
  };
}

function assertStartInput(input: SessionStartInput): void {
  if (input.mode === "category" && !input.category) {
    throw new BadRequestError("Category mode requires a category.");
  }

  if (input.mode === "alphabet") {
    if (!input.alphabetLetter) {
      throw new BadRequestError("Alphabet mode requires alphabetLetter.");
    }

    if (!/^[A-Za-z]$/.test(input.alphabetLetter)) {
      throw new BadRequestError("alphabetLetter must be a single letter.");
    }
  }
}

function getCurrentQuestionOrThrow(snapshot: {
  meta: CachedSessionMeta;
  questions: GeneratedQuestion[];
}) {
  if (snapshot.meta.currentQuestionIndex === null) {
    throw new ConflictError("No active question is waiting for an answer.");
  }

  const question = snapshot.questions[snapshot.meta.currentQuestionIndex];
  if (!question) {
    throw new NotFoundError("The active question could not be found.");
  }

  return question;
}

export class SessionService {
  async startSession(input: SessionStartInput, user: AuthenticatedUser | null) {
    assertStartInput(input);

    const sessionId = randomUUID();
    const questions = await generateQuestions(input);
    const meta = buildInitialMeta(sessionId, input);

    await createCachedSession({
      meta,
      questions,
      records: [],
    });

    await GameSessionRepository.create({
      id: sessionId,
      userId: user?.id ?? null,
      mode: input.mode,
      category: input.category ?? null,
      alphabetLetter: input.alphabetLetter?.toUpperCase() ?? null,
      score: 0,
      questionsAnswered: 0,
      lifelineUsed: false,
      completed: false,
      completedAt: null,
    });

    return {
      sessionId,
      totalQuestions: SESSION_BATCH_SIZE,
      mode: input.mode,
      category: input.category ?? null,
      alphabetLetter: input.alphabetLetter?.toUpperCase() ?? null,
    };
  }

  async getNextQuestion(sessionId: string) {
    const snapshot = await updateCachedSession(sessionId, (current) => {
      if (current.meta.nextQuestionIndex >= current.questions.length) {
        return current;
      }

      return {
        ...current,
        meta: {
          ...current.meta,
          currentQuestionIndex: current.meta.nextQuestionIndex,
          nextQuestionIndex: current.meta.nextQuestionIndex + 1,
        },
      };
    });

    if (!snapshot) {
      throw new NotFoundError("Session was not found or has expired.");
    }

    if (snapshot.meta.currentQuestionIndex === null) {
      return { done: true };
    }

    const question = snapshot.questions[snapshot.meta.currentQuestionIndex];
    if (!question) {
      return { done: true };
    }

    return {
      questionNumber: snapshot.meta.currentQuestionIndex + 1,
      question: question.question,
      options: question.options,
      timeLimit: MODE_TIME_LIMITS[snapshot.meta.mode],
      done: false,
      category: question.category,
      difficulty: question.difficulty,
      alphabetLetter: question.alphabetLetter,
    };
  }

  async submitAnswer(sessionId: string, input: SubmitAnswerInput) {
    const snapshot = await getCachedSession(sessionId);
    if (!snapshot) {
      throw new NotFoundError("Session was not found or has expired.");
    }

    const question = getCurrentQuestionOrThrow(snapshot);
    const isCorrect =
      normalizeValue(input.selectedOption) === normalizeValue(question.answer);
    const pointsEarned = isCorrect
      ? calculatePoints(snapshot.meta.mode, input.timeTakenMs)
      : 0;

    const record: PersistedAnswerRecord = {
      id: randomUUID(),
      questionNumber: (snapshot.meta.currentQuestionIndex ?? 0) + 1,
      questionText: question.question,
      correctAnswer: question.answer,
      playerAnswer: input.selectedOption,
      isCorrect,
      timeTakenMs: Math.min(
        input.timeTakenMs,
        MODE_TIME_LIMITS[snapshot.meta.mode] * 1000
      ),
      pointsEarned,
      lifelineUsed: snapshot.meta.lifelineUsed,
      category: question.category,
      difficulty: question.difficulty,
    };

    const updated = await updateCachedSession(sessionId, (current) => ({
      ...current,
      meta: {
        ...current.meta,
        currentQuestionIndex: null,
        totalScore: current.meta.totalScore + pointsEarned,
        questionsAnswered: current.meta.questionsAnswered + 1,
      },
      records: [...current.records, record],
    }));

    if (!updated) {
      throw new NotFoundError("Session was not found or has expired.");
    }

    await SessionQuestionRepository.create({
      id: record.id,
      sessionId,
      questionNumber: record.questionNumber,
      questionText: record.questionText,
      correctAnswer: record.correctAnswer,
      playerAnswer: record.playerAnswer,
      isCorrect: record.isCorrect,
      timeTakenMs: record.timeTakenMs,
      pointsEarned: record.pointsEarned,
      lifelineUsed: record.lifelineUsed,
      category: record.category,
      difficulty: record.difficulty,
    });

    return {
      correct: isCorrect,
      correctAnswer: question.answer,
      pointsEarned,
      totalScore: updated.meta.totalScore,
      questionNumber: record.questionNumber,
    };
  }

  async useLifeline(sessionId: string) {
    const snapshot = await getCachedSession(sessionId);
    if (!snapshot) {
      throw new NotFoundError("Session was not found or has expired.");
    }

    if (snapshot.meta.lifelineUsed) {
      throw new ConflictError("This session already used its lifeline.");
    }

    if (snapshot.meta.questionsAnswered >= SESSION_BATCH_SIZE - 1) {
      throw new ConflictError(
        "The lifeline cannot be used on the final question."
      );
    }

    const question = getCurrentQuestionOrThrow(snapshot);
    const hint = await generateHint(question.question);

    const updated = await updateCachedSession(sessionId, (current) => ({
      ...current,
      meta: {
        ...current.meta,
        lifelineUsed: true,
      },
    }));

    if (!updated) {
      throw new NotFoundError("Session was not found or has expired.");
    }

    return {
      hint,
      lifelineUsed: true,
    };
  }

  async completeSession(
    sessionId: string,
    input: CompleteSessionInput,
    user: AuthenticatedUser | null
  ) {
    const snapshot = await getCachedSession(sessionId);
    if (!snapshot) {
      throw new NotFoundError("Session was not found or has expired.");
    }

    await GameSessionRepository.complete(sessionId, {
      userId: user?.id ?? null,
      score: snapshot.meta.totalScore,
      questionsAnswered: snapshot.meta.questionsAnswered,
      lifelineUsed: snapshot.meta.lifelineUsed,
      completed: true,
      completedAt: new Date(),
    });

    let rank: number | null = null;
    if (user) {
      await LeaderboardRepository.create({
        id: randomUUID(),
        userId: user.id,
        sessionId,
        score: snapshot.meta.totalScore,
        mode: snapshot.meta.mode,
      });
      rank = await LeaderboardRepository.getRank(snapshot.meta.totalScore);
    }

    return {
      sessionId,
      finalScore: snapshot.meta.totalScore,
      questionsAnswered: snapshot.meta.questionsAnswered,
      requestedFinalScore: input.finalScore,
      requestedQuestionsAnswered: input.questionsAnswered,
      leaderboardRank: rank,
      savedToLeaderboard: Boolean(user),
    };
  }
}
