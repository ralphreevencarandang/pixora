"use client";

import { authClient } from "@/lib/auth/client";
import { stopAllCameraStreams } from "@/lib/camera";
import { clearBoothSession } from "@/lib/photo-session";

export async function signOutClient() {
  const result = await authClient.signOut();
  if (result?.error) {
    throw new Error(result.error.message ?? "Sign out failed.");
  }
  stopAllCameraStreams();
  clearBoothSession();
}
