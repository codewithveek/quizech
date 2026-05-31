import type { CategorySlug, Difficulty, SessionMode } from "../types";
import { env } from "./env";

export const SESSION_BATCH_SIZE = 10;
export const SESSION_TTL_SECONDS = env.SESSION_TTL_MINUTES * 60;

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
