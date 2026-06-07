import type { CategorySlug, Difficulty, SessionMode } from "../types";

export const SESSION_BATCH_SIZE = 10;

export const MODE_TIME_LIMITS: Record<SessionMode, number> = {
  category: 12,
  alphabet: 15,
  speed: 8,
  random: 12,
};

export const GAME_MODE_LABELS: Record<SessionMode, string> = {
  category: "Category Mode",
  alphabet: "Alphabet Mode",
  speed: "Speed Round",
  random: "Random Mix",
};

export const MODE_DEFINITIONS: Record<SessionMode, string> = {
  category: "Choose a topic and answer themed questions from that category.",
  alphabet: "Every question's answer starts with a letter you pick.",
  speed: "Race the clock with shorter time limits per question.",
  random: "Mixed questions pulled from every category at random.",
};

export const MODE_OPTIONS = Object.entries(GAME_MODE_LABELS).map(
  ([slug, label]) => ({
    slug: slug as SessionMode,
    label,
    description: MODE_DEFINITIONS[slug as SessionMode],
    timeLimit: MODE_TIME_LIMITS[slug as SessionMode],
  })
);

export const CATEGORY_DEFINITIONS: Record<CategorySlug, string> = {
  mathematics: "Mathematics",
  english: "English Language",
  science: "General Science",
  nigeria: "Nigerian Culture and History",
  geography: "World Geography",
  random: "Random Mix",
};

export const CATEGORY_OPTIONS = Object.entries(CATEGORY_DEFINITIONS).map(
  ([slug, label]) => ({ slug: slug as CategorySlug, label })
);

export const DIFFICULTY_DISTRIBUTION: Difficulty[] = [
  "easy",
  "easy",
  "easy",
  "medium",
  "medium",
  "medium",
  "medium",
  "hard",
  "hard",
  "hard",
];
