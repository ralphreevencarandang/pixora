"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth/client";

export function SignOutButton() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSignOut() {
    setIsLoading(true);
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isLoading}
      className="h-11 border border-line bg-paper px-4 text-sm font-semibold transition-colors hover:bg-paper-warm disabled:opacity-50"
    >
      {isLoading ? "Signing out…" : "Log out"}
    </button>
  );
}
