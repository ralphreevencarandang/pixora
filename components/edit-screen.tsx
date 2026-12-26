"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { StripEditor } from "@/components/strip-editor";

type EditScreenProps = {
  isSignedIn: boolean;
  intro: ReactNode;
};

export function EditScreen({ isSignedIn, intro }: EditScreenProps) {
  const { bfcacheId } = useRouter();
  return <StripEditor key={bfcacheId} isSignedIn={isSignedIn} intro={intro} />;
}
