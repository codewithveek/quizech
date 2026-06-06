export interface QuestionResponse {
  questionNumber: number;
  question: string;
  options: string[];
  timeLimit: number;
  done: false;
  category: string;
  difficulty: string;
  alphabetLetter: string | null;
}

export interface StartSessionResponse {
  sessionId: string;
}

export interface AnswerResponse {
  correct: boolean;
  correctAnswer: string;
  pointsEarned: number;
  totalScore: number;
  questionNumber: number;
}

export interface LifelineResponse {
  hint: string;
  lifelineUsed: boolean;
}

export interface CompletionResponse {
  finalScore: number;
  questionsAnswered: number;
  leaderboardRank: number | null;
  savedToLeaderboard: boolean;
}

export async function requestJson<T>(input: RequestInfo, init?: RequestInit) {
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
