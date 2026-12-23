"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SecondaryButton } from "@/components/secondary-button";
import { authClient } from "@/lib/auth/client";

export function SignOutButton() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSignOut() {
    if (isLoading) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await authClient.signOut();
      if (result?.error) {
        throw new Error(result.error.message ?? "Sign out failed.");
      }
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Could not log out.", error);
      setErrorMessage("We could not log you out. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <SecondaryButton onClick={() => void handleSignOut()} isLoading={isLoading} loadingLabel="Signing out…">
        Log out
      </SecondaryButton>
      {errorMessage && (
        <p role="alert" className="text-sm text-muted">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
