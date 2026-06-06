import { anthropic } from "@ai-sdk/anthropic";
import { openai } from "@ai-sdk/openai";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateText, Output } from "ai";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { DIFFICULTY_DISTRIBUTION, SESSION_BATCH_SIZE } from "../../config/game";
import { env } from "../../config/env";
import { BadRequestError, ServiceUnavailableError } from "../errors";
import type {
  GeneratedQuestion,
  QuestionPromptResult,
  SessionStartInput,
} from "../../types";

const openrouter = createOpenRouter({
  apiKey: env.OPENROUTER_API_KEY,
});

const questionSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
  distractors: z.array(z.string().min(1)).length(3),
  category: z.string().min(1),
  difficulty: z.enum(["easy", "medium", "hard"]),
});

function getQuestionSystemPrompt() {
  return [
    "You are a trivia question generator.",
    `Return exactly ${SESSION_BATCH_SIZE} questions as a JSON array with no markdown, preamble, or explanation.`,
    "Each item must have question, answer, distractors, category, and difficulty keys.",
    "distractors must contain exactly 3 plausible wrong answers.",
    "difficulty must be one of easy, medium, or hard.",
  ].join(" ");
}

function getHintSystemPrompt() {
  return [
    "You are a quiz assistant.",
    "Provide one short clue that helps the player but does not reveal the answer.",
    "Keep it casual, slightly cryptic, and under 20 words.",
  ].join(" ");
}

function buildQuestionPrompt(input: SessionStartInput): string {
  if (input.mode === "alphabet") {
    if (!input.alphabetLetter) {
      throw new BadRequestError("Alphabet mode requires alphabetLetter.");
    }

    return [
      `Generate ${SESSION_BATCH_SIZE} trivia questions where every correct answer begins with the letter ${input.alphabetLetter}.`,
      `All 3 distractors for each question must also begin with ${input.alphabetLetter}.`,
      "Categories can vary widely.",
      `Use this exact difficulty distribution: ${DIFFICULTY_DISTRIBUTION.join(
        ", "
      )}.`,
      "Return only the JSON array.",
    ].join(" ");
  }

  if (input.mode === "random") {
    return [
      `Generate ${SESSION_BATCH_SIZE} mixed trivia questions across mathematics, English language, general science, Nigerian culture and history, and world geography.`,
      `Use this exact difficulty distribution: ${DIFFICULTY_DISTRIBUTION.join(
        ", "
      )}.`,
      "Return only the JSON array.",
    ].join(" ");
  }

  const category = input.category ?? "random trivia";

  return [
    `Generate ${SESSION_BATCH_SIZE} trivia questions for ${category}.`,
    input.mode === "speed"
      ? "Make the questions sharp and fast to read for an 8-second timer."
      : "Keep the questions challenging but readable on mobile.",
    `Use this exact difficulty distribution: ${DIFFICULTY_DISTRIBUTION.join(
      ", "
    )}.`,
    "Return only the JSON array.",
  ].join(" ");
}

function shuffleOptions(options: string[]): string[] {
  const next = [...options];

  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
  }

  return next;
}

function normalizeBatch(
  rawBatch: QuestionPromptResult[],
  input: SessionStartInput
): GeneratedQuestion[] {
  return rawBatch.map((question, index) => {
    const options = shuffleOptions([question.answer, ...question.distractors]);
    const alphabetLetter =
      input.mode === "alphabet" ? input.alphabetLetter!.toUpperCase() : null;

    if (
      alphabetLetter &&
      !options.every((option) =>
        option.trim().toUpperCase().startsWith(alphabetLetter)
      )
    ) {
      throw new ServiceUnavailableError(
        `Alphabet mode received an invalid option set for question ${
          index + 1
        }.`
      );
    }

    return {
      id: randomUUID(),
      question: question.question.trim(),
      answer: question.answer.trim(),
      options,
      category: question.category.trim(),
      difficulty: question.difficulty,
      alphabetLetter,
    };
  });
}

function resolveModel(mode: "question" | "hint") {
  const questionModel =
    env.AI_PROVIDER === "openrouter" && env.isOpenRouterConfigured
      ? openrouter("@preset/quizy")
      : env.AI_PROVIDER === "claude" && env.isAnthropicConfigured
      ? anthropic("claude-sonnet-4-20250514")
      : env.AI_PROVIDER === "openai" && env.isOpenAIConfigured
      ? openai("gpt-4o")
      : env.isOpenRouterConfigured
      ? openrouter("@preset/quizy")
      : env.isAnthropicConfigured
      ? anthropic("claude-sonnet-4-20250514")
      : env.isOpenAIConfigured
      ? openai("gpt-4o")
      : null;

  if (mode === "question") {
    return questionModel;
  }

  return env.AI_PROVIDER === "openrouter" && env.isOpenRouterConfigured
    ? openrouter("@preset/quizy-mini")
    : env.AI_PROVIDER === "claude" && env.isAnthropicConfigured
    ? anthropic("claude-sonnet-4-20250514")
    : env.AI_PROVIDER === "openai" && env.isOpenAIConfigured
    ? openai("gpt-4o-mini")
    : env.isOpenRouterConfigured
    ? openrouter("@preset/quizy-mini")
    : env.isOpenAIConfigured
    ? openai("gpt-4o-mini")
    : env.isAnthropicConfigured
    ? anthropic("claude-sonnet-4-20250514")
    : null;
}

function getQuestionModel() {
  const model = resolveModel("question");

  if (!model) {
    throw new ServiceUnavailableError(
      "No AI provider is configured. Set OPENROUTER_API_KEY, ANTHROPIC_API_KEY, or OPENAI_API_KEY."
    );
  }

  return model;
}

function getHintModel() {
  const model = resolveModel("hint");

  if (!model) {
    throw new ServiceUnavailableError(
      "No AI provider is configured. Set OPENROUTER_API_KEY, ANTHROPIC_API_KEY, or OPENAI_API_KEY."
    );
  }

  return model;
}

async function generateStructuredQuestions(
  systemPrompt: string,
  userPrompt: string
): Promise<QuestionPromptResult[]> {
  try {
    const { output } = await generateText({
      model: getQuestionModel(),
      system: systemPrompt,
      prompt: userPrompt,
      temperature: 0.6,
      maxRetries: 2,
      output: Output.array({
        element: questionSchema,
      }),
    });

    if (output.length !== SESSION_BATCH_SIZE) {
      throw new ServiceUnavailableError(
        `The AI provider must return exactly ${SESSION_BATCH_SIZE} questions.`
      );
    }

    return output;
  } catch (error) {
    console.error("Structured question generation failed.", error);

    throw new ServiceUnavailableError(
      "Structured question generation failed.",
      error instanceof Error ? error.message : error
    );
  }
}

export async function generateQuestions(
  input: SessionStartInput
): Promise<GeneratedQuestion[]> {
  const parsedBatch = await generateStructuredQuestions(
    getQuestionSystemPrompt(),
    buildQuestionPrompt(input)
  );

  return normalizeBatch(parsedBatch, input);
}

export async function generateHint(questionText: string): Promise<string> {
  if (!questionText.trim()) {
    throw new BadRequestError("Question text is required to generate a hint.");
  }

  const { text } = await generateText({
    model: getHintModel(),
    system: getHintSystemPrompt(),
    prompt: `Question: ${questionText.trim()}`,
    temperature: 0.5,
    maxRetries: 2,
  });

  return text.replace(/^"|"$/g, "").trim();
}
