"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { LogOut, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSignOut() {
    setError(null);

    try {
      await authClient.signOut();
      startTransition(() => {
        router.push("/");
        router.refresh();
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to sign out.");
    }
  }

  return (
    <div className="space-y-3">
      <Button
        size="lg"
        type="button"
        variant="outline"
        onClick={() => void handleSignOut()}
      >
        {isPending ? (
          <LoaderCircle className="h-4 w-4 animate-spin" />
        ) : (
          <LogOut className="h-4 w-4" />
        )}
        {isPending ? "Signing out..." : "Sign out"}
      </Button>
      {error ? (
        <p className="text-sm leading-6 text-destructive">{error}</p>
      ) : null}
    </div>
  );
}
