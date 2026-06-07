"use client";

import { useEffect, useState } from "react";
import type { QuestionResponse } from "@/lib/api/quiz";

const TIMER_UPDATE_INTERVAL_MS = 100;

export function useQuestionTimer(
  question: QuestionResponse | null,
  questionStartedAt: number | null
) {
  const [timeRemainingMs, setTimeRemainingMs] = useState(0);

  useEffect(() => {
    if (!question || questionStartedAt === null) {
      setTimeRemainingMs(0);
      return;
    }

    const timeLimitMs = question.timeLimit * 1000;
    const syncTime = () =>
      setTimeRemainingMs(
        Math.max(timeLimitMs - (Date.now() - questionStartedAt), 0)
      );

    syncTime();
    const intervalId = window.setInterval(syncTime, TIMER_UPDATE_INTERVAL_MS);
    return () => window.clearInterval(intervalId);
  }, [question, questionStartedAt]);

  return timeRemainingMs;
}
