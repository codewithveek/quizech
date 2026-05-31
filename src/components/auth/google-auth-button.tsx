"use client";

import { useState } from "react";
import { LoaderCircle, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

interface GoogleAuthButtonProps {
  callbackURL: string;
  disabled?: boolean;
  label: string;
}

export function GoogleAuthButton({
  callbackURL,
  disabled = false,
  label,
}: GoogleAuthButtonProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    setPending(true);
    setError(null);

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL,
      });

      if (result?.error) {
        setError(result.error.message ?? "Unable to start Google sign-in.");
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to start Google sign-in."
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-3">
      <Button
        className="w-full"
        disabled={disabled || pending}
        size="lg"
        type="button"
        onClick={() => void handleSignIn()}
      >
        {pending ? (
          <LoaderCircle className="h-4 w-4 animate-spin" />
        ) : (
          <UserRound className="h-4 w-4" />
        )}
        {pending ? "Redirecting to Google..." : label}
      </Button>
      {error ? (
        <p className="text-sm leading-6 text-destructive-foreground">{error}</p>
      ) : null}
    </div>
  );
}
