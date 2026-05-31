import { randomUUID } from "node:crypto";
import { DIFFICULTY_DISTRIBUTION, SESSION_BATCH_SIZE } from "../../config/game";
import { env } from "../../config/env";
import { BadRequestError, ServiceUnavailableError } from "../errors";
import type {
  GeneratedQuestion,
  QuestionPromptResult,
  SessionStartInput,
} from "../../types";

const questionSchema = {
  validate(payload: unknown): QuestionPromptResult[] {
    if (!Array.isArray(payload) || payload.length !== SESSION_BATCH_SIZE) {
      throw new ServiceUnavailableError(
        `The AI provider must return exactly ${SESSION_BATCH_SIZE} questions.`
      );
    }

    return payload.map((entry, index) => {
      if (!entry || typeof entry !== "object") {
        throw new ServiceUnavailableError(
          `Question ${index + 1} is malformed.`
        );
      }

      const question = (entry as Record<string, unknown>).question;
      const answer = (entry as Record<string, unknown>).answer;
      const distractors = (entry as Record<string, unknown>).distractors;
      const category = (entry as Record<string, unknown>).category;
      const difficulty = (entry as Record<string, unknown>).difficulty;

      if (
        typeof question !== "string" ||
        typeof answer !== "string" ||
        !Array.isArray(distractors) ||
        distractors.length !== 3 ||
        distractors.some((item) => typeof item !== "string") ||
        typeof category !== "string" ||
        (difficulty !== "easy" &&
          difficulty !== "medium" &&
          difficulty !== "hard")
      ) {
        throw new ServiceUnavailableError(
          `Question ${index + 1} failed validation.`
        );
      }

      return {
        question,
        answer,
        distractors: distractors as string[],
        category,
        difficulty,
      };
    });
  },
};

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

function extractJsonArray(rawContent: string): unknown[] {
  const startIndex = rawContent.indexOf("[");
  const endIndex = rawContent.lastIndexOf("]");

  if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
    throw new ServiceUnavailableError(
      "The AI response did not contain a JSON array."
    );
  }

  const rawJson = rawContent.slice(startIndex, endIndex + 1);

  try {
    const parsed = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) {
      throw new Error("Not an array");
    }
    return parsed;
  } catch {
    throw new ServiceUnavailableError(
      "The AI response could not be parsed as JSON."
    );
  }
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

async function generateWithAnthropic(
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  if (!env.ANTHROPIC_API_KEY) {
    throw new ServiceUnavailableError("ANTHROPIC_API_KEY is not configured.");
  }

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "anthropic-version": "2023-06-01",
      "x-api-key": env.ANTHROPIC_API_KEY,
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4000,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    }),
  });

  if (!response.ok) {
    throw new ServiceUnavailableError(
      "Anthropic question generation failed.",
      await response.text()
    );
  }

  const payload = (await response.json()) as {
    content?: Array<{ type: string; text?: string }>;
  };

  return payload.content?.map((block) => block.text ?? "").join("") ?? "";
}

async function generateWithOpenAI(
  systemPrompt: string,
  userPrompt: string,
  model: string
): Promise<string> {
  if (!env.OPENAI_API_KEY) {
    throw new ServiceUnavailableError("OPENAI_API_KEY is not configured.");
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.6,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    throw new ServiceUnavailableError(
      "OpenAI question generation failed.",
      await response.text()
    );
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string | null } }>;
  };

  return payload.choices?.[0]?.message?.content ?? "";
}

async function completeWithConfiguredProvider(
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const preferredProvider = env.AI_PROVIDER;

  if (preferredProvider === "claude" && env.isAnthropicConfigured) {
    return generateWithAnthropic(systemPrompt, userPrompt);
  }

  if (preferredProvider === "openai" && env.isOpenAIConfigured) {
    return generateWithOpenAI(systemPrompt, userPrompt, "gpt-4o");
  }

  if (env.isAnthropicConfigured) {
    return generateWithAnthropic(systemPrompt, userPrompt);
  }

  if (env.isOpenAIConfigured) {
    return generateWithOpenAI(systemPrompt, userPrompt, "gpt-4o");
  }

  throw new ServiceUnavailableError(
    "No AI provider is configured. Set ANTHROPIC_API_KEY or OPENAI_API_KEY."
  );
}

export async function generateQuestions(
  input: SessionStartInput
): Promise<GeneratedQuestion[]> {
  const rawContent = await completeWithConfiguredProvider(
    getQuestionSystemPrompt(),
    buildQuestionPrompt(input)
  );

  const parsedBatch = questionSchema.validate(extractJsonArray(rawContent));
  return normalizeBatch(parsedBatch, input);
}

export async function generateHint(questionText: string): Promise<string> {
  if (!questionText.trim()) {
    throw new BadRequestError("Question text is required to generate a hint.");
  }

  const prompt = `Question: ${questionText.trim()}`;
  const rawContent = env.isAnthropicConfigured
    ? await generateWithAnthropic(getHintSystemPrompt(), prompt)
    : await generateWithOpenAI(getHintSystemPrompt(), prompt, "gpt-4o-mini");

  return rawContent.replace(/^"|"$/g, "").trim();
}
