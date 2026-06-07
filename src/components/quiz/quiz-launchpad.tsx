"use client";

import { QuizSessionPanel } from "@/components/quiz/quiz-session-panel";
import { QuizSetupPanel } from "@/components/quiz/quiz-setup-panel";
import { useQuizSession } from "@/hooks/useQuizSession";

export function QuizLaunchpad() {
  const {
    alphabetLetter,
    category,
    currentQuestionNumber,
    handleAnswer,
    handleLifeline,
    handleStart,
    mode,
    needsAlphabet,
    needsCategory,
    progressItems,
    resetRound,
    selectedOption,
    setAlphabetLetter,
    setCategory,
    setMode,
    setSelectedOption,
    showSetup,
    state,
  } = useQuizSession();
  if (showSetup) {
    return (
      <QuizSetupPanel
        alphabetLetter={alphabetLetter}
        busy={state.busy}
        category={category}
        error={state.error}
        mode={mode}
        needsAlphabet={needsAlphabet}
        needsCategory={needsCategory}
        onAlphabetChange={setAlphabetLetter}
        onCategoryChange={setCategory}
        onModeChange={setMode}
        onSubmit={handleStart}
      />
    );
  }

  return (
    <QuizSessionPanel
      currentQuestionNumber={currentQuestionNumber}
      onResetRound={resetRound}
      onSelectOption={setSelectedOption}
      onSubmitAnswer={() => void handleAnswer()}
      onUseLifeline={() => void handleLifeline()}
      progressItems={progressItems}
      selectedOption={selectedOption}
      state={{
        answerResult: state.answerResult,
        busy: state.busy,
        completion: state.completion,
        error: state.error,
        hint: state.hint,
        lifelineUsed: state.lifelineUsed,
        question: state.question,
        totalScore: state.totalScore,
      }}
    />
  );
}
