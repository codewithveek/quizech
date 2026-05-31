/** @jsxImportSource hono/jsx/dom */

import { render } from "hono/jsx/dom";

type SessionMode = "category" | "alphabet" | "speed" | "random";

interface QuestionResponse {
  questionNumber: number;
  question: string;
  options: string[];
  timeLimit: number;
  done: false;
  category: string;
  difficulty: string;
  alphabetLetter: string | null;
}

interface StartSessionResponse {
  sessionId: string;
}

interface AnswerResponse {
  correct: boolean;
  correctAnswer: string;
  pointsEarned: number;
  totalScore: number;
  questionNumber: number;
}

interface LifelineResponse {
  hint: string;
  lifelineUsed: boolean;
}

interface CompletionResponse {
  finalScore: number;
  questionsAnswered: number;
  leaderboardRank: number | null;
  savedToLeaderboard: boolean;
}

interface PlaygroundState {
  busy: boolean;
  error: string | null;
  sessionId: string | null;
  totalScore: number;
  questionsAnswered: number;
  question: QuestionResponse | null;
  answerResult: AnswerResponse | null;
  hint: string | null;
  lifelineUsed: boolean;
  completion: CompletionResponse | null;
}

const state: PlaygroundState = {
  busy: false,
  error: null,
  sessionId: null,
  totalScore: 0,
  questionsAnswered: 0,
  question: null,
  answerResult: null,
  hint: null,
  lifelineUsed: false,
  completion: null,
};

const form = document.getElementById(
  "session-playground-form"
) as HTMLFormElement | null;
const outputRoot = document.getElementById("session-playground-output");
const modeSelect = document.getElementById("mode") as HTMLSelectElement | null;
const categoryField = document.getElementById(
  "category-field"
) as HTMLDivElement | null;
const alphabetField = document.getElementById(
  "alphabet-field"
) as HTMLDivElement | null;
const alphabetInput = document.getElementById(
  "alphabetLetter"
) as HTMLInputElement | null;

function updateModeFields() {
  if (!modeSelect || !categoryField || !alphabetField || !alphabetInput) {
    return;
  }

  const mode = modeSelect.value as SessionMode;
  const needsAlphabet = mode === "alphabet";
  const needsCategory = mode === "category" || mode === "speed";

  alphabetField.hidden = !needsAlphabet;
  categoryField.hidden = !needsCategory;

  if (!needsAlphabet) {
    alphabetInput.value = "";
  }
}

async function readJson<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init);
  const payload = (await response.json()) as { message?: string } & T;

  if (!response.ok) {
    throw new Error(payload.message ?? "The request failed.");
  }

  return payload;
}

async function loadNextQuestion() {
  if (!state.sessionId) {
    return;
  }

  const payload = await readJson<QuestionResponse | { done: true }>(
    `/api/session/${state.sessionId}/question`
  );

  if ("done" in payload && payload.done) {
    const completion = await readJson<CompletionResponse>(
      `/api/session/${state.sessionId}/complete`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          finalScore: state.totalScore,
          questionsAnswered: state.questionsAnswered,
        }),
      }
    );

    state.question = null;
    state.answerResult = null;
    state.hint = null;
    state.completion = completion;
    renderState();
    return;
  }

  state.question = payload;
  state.answerResult = null;
  state.hint = null;
  state.completion = null;
  renderState();
}

async function startSession(event: SubmitEvent) {
  event.preventDefault();

  if (!form) {
    return;
  }

  const formData = new FormData(form);
  const mode = String(formData.get("mode") ?? "category") as SessionMode;
  const categoryValue = String(formData.get("category") ?? "").trim();
  const alphabetLetter = String(formData.get("alphabetLetter") ?? "")
    .trim()
    .slice(0, 1)
    .toUpperCase();

  state.busy = true;
  state.error = null;
  renderState();

  try {
    const session = await readJson<StartSessionResponse>("/api/session/start", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        mode,
        category: categoryValue || null,
        alphabetLetter: alphabetLetter || null,
      }),
    });

    state.sessionId = session.sessionId;
    state.totalScore = 0;
    state.questionsAnswered = 0;
    state.lifelineUsed = false;
    state.answerResult = null;
    state.hint = null;
    state.completion = null;

    await loadNextQuestion();
  } catch (error) {
    state.error =
      error instanceof Error ? error.message : "Unable to start the session.";
    renderState();
  } finally {
    state.busy = false;
    renderState();
  }
}

async function answerQuestion(selectedOption: string) {
  if (!state.sessionId || !state.question) {
    return;
  }

  state.busy = true;
  state.error = null;
  renderState();

  try {
    const result = await readJson<AnswerResponse>(
      `/api/session/${state.sessionId}/answer`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          selectedOption,
          timeTakenMs: Math.round(state.question.timeLimit * 500),
        }),
      }
    );

    state.answerResult = result;
    state.totalScore = result.totalScore;
    state.questionsAnswered = result.questionNumber;
  } catch (error) {
    state.error =
      error instanceof Error ? error.message : "Unable to submit the answer.";
  } finally {
    state.busy = false;
    renderState();
  }
}

async function useLifeline() {
  if (!state.sessionId || !state.question || state.lifelineUsed) {
    return;
  }

  state.busy = true;
  state.error = null;
  renderState();

  try {
    const result = await readJson<LifelineResponse>(
      `/api/session/${state.sessionId}/lifeline`,
      {
        method: "POST",
      }
    );

    state.hint = result.hint;
    state.lifelineUsed = result.lifelineUsed;
  } catch (error) {
    state.error =
      error instanceof Error ? error.message : "Unable to use the lifeline.";
  } finally {
    state.busy = false;
    renderState();
  }
}

function bindOutputEvents() {
  if (!outputRoot) {
    return;
  }

  outputRoot
    .querySelectorAll<HTMLButtonElement>("[data-option]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        void answerQuestion(button.dataset.option ?? "");
      });
    });

  outputRoot
    .querySelectorAll<HTMLButtonElement>("[data-next-question]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        void loadNextQuestion();
      });
    });

  outputRoot
    .querySelectorAll<HTMLButtonElement>("[data-lifeline]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        void useLifeline();
      });
    });
}

function renderState() {
  if (!outputRoot) {
    return;
  }

  const view = state.completion ? (
    <div class="stack">
      <div class="playground-meta">
        <span class="playground-chip">Round complete</span>
        <span class="playground-chip">Score {state.completion.finalScore}</span>
      </div>
      <div class="playground-status">
        <div class="feature-kicker">Wrap-up</div>
        <strong>That round is closed.</strong>
        <p class="muted">
          {state.completion.savedToLeaderboard
            ? `Leaderboard rank: ${
                state.completion.leaderboardRank ?? "pending"
              }.`
            : "This run stayed unclaimed. Sign in later when you want your name on the board."}
        </p>
      </div>
    </div>
  ) : state.question ? (
    <div class="stack">
      <div class="playground-meta">
        <span class="playground-chip">
          Session {state.sessionId?.slice(0, 8)}
        </span>
        <span class="playground-chip">
          Question {state.question.questionNumber}
        </span>
        <span class="playground-chip">Score {state.totalScore}</span>
      </div>
      <div>
        <div class="feature-kicker">Question live</div>
        <strong>{state.question.question}</strong>
        <p class="muted">
          {state.question.category} • {state.question.difficulty} •{" "}
          {state.question.timeLimit}s timer
          {state.question.alphabetLetter
            ? ` • Letter ${state.question.alphabetLetter}`
            : ""}
        </p>
      </div>
      <div class="playground-list">
        {state.question.options.map((option) => (
          <button
            class="playground-option"
            type="button"
            data-option={option}
            disabled={state.busy || Boolean(state.answerResult)}
          >
            {option}
          </button>
        ))}
      </div>
      {state.hint ? (
        <div class="playground-feedback">
          <strong>Lifeline clue</strong>
          <div>{state.hint}</div>
        </div>
      ) : null}
      {state.answerResult ? (
        <div class="playground-feedback">
          <strong>
            {state.answerResult.correct ? "Correct" : "Not quite"}
          </strong>
          <div>
            Correct answer: {state.answerResult.correctAnswer}. Points earned:{" "}
            {state.answerResult.pointsEarned}.
          </div>
        </div>
      ) : null}
      <div class="playground-actions">
        <button
          class="playground-action"
          type="button"
          data-lifeline="true"
          disabled={
            state.busy || state.lifelineUsed || Boolean(state.answerResult)
          }
        >
          {state.lifelineUsed ? "Lifeline used" : "Use lifeline"}
        </button>
        <button
          class="playground-action"
          type="button"
          data-next-question="true"
          disabled={state.busy || !state.answerResult}
        >
          Next question
        </button>
      </div>
    </div>
  ) : (
    <div class="playground-status">
      <div class="feature-kicker">Awaiting the first spin</div>
      <strong>
        {state.busy
          ? "Building your round..."
          : "Choose a mode, then let the board flip."}
      </strong>
      <p class="muted">
        Your first question, score, and timer will land here without leaving the
        page.
      </p>
    </div>
  );

  render(
    <div class="stack">
      {view}
      {state.error ? (
        <div class="playground-feedback">
          <strong>Could not keep the round moving</strong>
          <div>{state.error}</div>
        </div>
      ) : null}
    </div>,
    outputRoot
  );

  bindOutputEvents();
}

modeSelect?.addEventListener("change", updateModeFields);
form?.addEventListener("submit", (event) => {
  void startSession(event);
});

updateModeFields();
renderState();
