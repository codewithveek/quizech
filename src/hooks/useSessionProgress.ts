import { useMemo } from "react";
import { SESSION_BATCH_SIZE } from "@/config/game";
import type {
  AnswerResponse,
  CompletionResponse,
  QuestionResponse,
} from "@/lib/api/quiz";

export function useSessionProgress(
  question: QuestionResponse | null,
  answerResult: AnswerResponse | null,
  completion: CompletionResponse | null
) {
  const currentQuestionNumber = question?.questionNumber ?? 1;
  const completedCount = completion
    ? completion.questionsAnswered
    : answerResult
    ? answerResult.questionNumber
    : question
    ? question.questionNumber - 1
    : 0;

  const progressItems = useMemo(() => {
    return Array.from({ length: SESSION_BATCH_SIZE }, (_, index) => {
      const segmentNumber = index + 1;
      return {
        segmentNumber,
        isCurrent:
          Boolean(question) &&
          !answerResult &&
          segmentNumber === currentQuestionNumber,
        isComplete: segmentNumber <= completedCount,
      };
    }).slice(0, SESSION_BATCH_SIZE);
  }, [completedCount, currentQuestionNumber, answerResult, question]);

  return { currentQuestionNumber, completedCount, progressItems };
}
