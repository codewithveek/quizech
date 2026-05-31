import { Hono } from "hono";
import { z } from "zod";
import { CATEGORY_OPTIONS } from "../../config/game";
import { parseJsonBody } from "../../lib/http";
import { enforceSessionStartRateLimit } from "../../lib/rate-limit";
import { SessionService } from "../../services/session.service";
import type { AppBindings, CategorySlug } from "../../types";

const app = new Hono<AppBindings>();
const sessionService = new SessionService();
const categoryValues = CATEGORY_OPTIONS.map((option) => option.slug) as [
  CategorySlug,
  ...CategorySlug[]
];
const categoryEnum = z.enum(categoryValues);

const startSessionSchema = z.object({
  mode: z.enum(["category", "alphabet", "speed", "random"]),
  category: categoryEnum.nullish(),
  alphabetLetter: z.string().trim().length(1).nullish(),
});

const submitAnswerSchema = z.object({
  selectedOption: z.string().trim().min(1),
  timeTakenMs: z.number().int().nonnegative(),
});

const completeSessionSchema = z.object({
  finalScore: z.number().int().nonnegative(),
  questionsAnswered: z.number().int().nonnegative(),
});

app.post("/start", async (c) => {
  const ip =
    c.req.header("x-forwarded-for") ?? c.req.header("x-real-ip") ?? null;
  enforceSessionStartRateLimit(ip?.split(",")[0]?.trim() ?? null);

  const input = await parseJsonBody(c, startSessionSchema);
  const result = await sessionService.startSession(input, c.get("user"));
  return c.json(result, 201);
});

app.get("/:sessionId/question", async (c) => {
  const result = await sessionService.getNextQuestion(c.req.param("sessionId"));
  return c.json(result);
});

app.post("/:sessionId/answer", async (c) => {
  const input = await parseJsonBody(c, submitAnswerSchema);
  const result = await sessionService.submitAnswer(
    c.req.param("sessionId"),
    input
  );
  return c.json(result);
});

app.post("/:sessionId/lifeline", async (c) => {
  const result = await sessionService.useLifeline(c.req.param("sessionId"));
  return c.json(result);
});

app.post("/:sessionId/complete", async (c) => {
  const input = await parseJsonBody(c, completeSessionSchema);
  const result = await sessionService.completeSession(
    c.req.param("sessionId"),
    input,
    c.get("user")
  );
  return c.json(result);
});

export const sessionRoutes = app;
