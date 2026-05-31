export type SessionMode = "category" | "alphabet" | "speed" | "random";

export type Difficulty = "easy" | "medium" | "hard";

export type CategorySlug =
  | "mathematics"
  | "english"
  | "science"
  | "nigeria"
  | "geography"
  | "random";

export interface GeneratedQuestion {
  id: string;
  question: string;
  answer: string;
  options: string[];
  category: string;
  difficulty: Difficulty;
  alphabetLetter: string | null;
}

export interface QuestionPromptResult {
  question: string;
  answer: string;
  distractors: string[];
  category: string;
  difficulty: Difficulty;
}

export interface SessionStartInput {
  mode: SessionMode;
  category?: CategorySlug | null;
  alphabetLetter?: string | null;
}

export interface SubmitAnswerInput {
  selectedOption: string;
  timeTakenMs: number;
}

export interface CompleteSessionInput {
  finalScore: number;
  questionsAnswered: number;
}

export interface CachedSessionMeta {
  sessionId: string;
  mode: SessionMode;
  category: string | null;
  alphabetLetter: string | null;
  nextQuestionIndex: number;
  currentQuestionIndex: number | null;
  totalScore: number;
  questionsAnswered: number;
  lifelineUsed: boolean;
  startedAt: string;
}

export interface PersistedAnswerRecord {
  id: string;
  questionNumber: number;
  questionText: string;
  correctAnswer: string;
  playerAnswer: string | null;
  isCorrect: boolean;
  timeTakenMs: number | null;
  pointsEarned: number;
  lifelineUsed: boolean;
  category: string;
  difficulty: Difficulty;
}

export interface LeaderboardEntry {
  userId: string;
  name: string | null;
  avatarUrl: string | null;
  score: number;
  mode: string | null;
  createdAt: Date | string | null;
}

export interface LeaderboardSnapshot {
  allTime: LeaderboardEntry[];
  daily: LeaderboardEntry[];
}

export interface AuthenticatedUser {
  id: string;
  email: string | null;
  name: string | null;
  image: string | null;
}

export interface AuthenticatedSession {
  id: string;
  expiresAt: Date | string | null;
}

export interface AppBindings {
  Variables: {
    user: AuthenticatedUser | null;
    session: AuthenticatedSession | null;
  };
}
