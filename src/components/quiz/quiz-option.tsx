import { CheckCircle2 } from "lucide-react";
import type { AnswerResponse } from "@/lib/api/quiz";
import { cn } from "@/lib/utils";

export function getOptionClass(
  option: string,
  selectedOption: string | null,
  answerResult: AnswerResponse | null
) {
  if (!answerResult) {
    return cn(
      "flex w-full items-center gap-3 rounded-full border-2 border-border bg-card px-5 py-3.5 text-left text-sm font-medium text-foreground transition-all",
      selectedOption === option &&
        "border-primary bg-primary/8 shadow-[0_10px_24px_oklch(0.62_0.185_36/0.18)]"
    );
  }

  if (option === answerResult.correctAnswer) {
    return "flex w-full items-center gap-3 rounded-full border-2 border-accent/40 bg-accent/12 px-5 py-3.5 text-left text-sm font-medium text-foreground";
  }

  if (!answerResult.correct && option === selectedOption) {
    return "flex w-full items-center gap-3 rounded-full border-2 border-destructive/40 bg-destructive/10 px-5 py-3.5 text-left text-sm font-medium text-foreground";
  }

  return "flex w-full items-center gap-3 rounded-full border-2 border-border bg-card px-5 py-3.5 text-left text-sm font-medium text-muted-foreground opacity-70";
}

export function OptionMarker({
  option,
  selectedOption,
  answerResult,
}: {
  option: string;
  selectedOption: string | null;
  answerResult: AnswerResponse | null;
}) {
  if (answerResult) {
    if (option === answerResult.correctAnswer) {
      return (
        <span
          aria-hidden="true"
          className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent"
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-background" />
        </span>
      );
    }

    if (!answerResult.correct && option === selectedOption) {
      return (
        <span
          aria-hidden="true"
          className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-destructive"
        >
          <span className="h-2 w-2 rounded-full bg-white" />
        </span>
      );
    }

    return (
      <span
        aria-hidden="true"
        className="grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-border bg-card"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-colors",
        selectedOption === option
          ? "border-primary bg-primary"
          : "border-border bg-card"
      )}
    >
      {selectedOption === option ? (
        <span className="h-2 w-2 rounded-full bg-primary-foreground" />
      ) : null}
    </span>
  );
}
