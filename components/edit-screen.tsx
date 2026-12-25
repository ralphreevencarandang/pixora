"use client";

import { useRouter } from "next/navigation";
import { StripEditor } from "@/components/strip-editor";

type EditScreenProps = {
  isSignedIn: boolean;
};

export function EditScreen({ isSignedIn }: EditScreenProps) {
  const { bfcacheId } = useRouter();
  return <StripEditor key={bfcacheId} isSignedIn={isSignedIn} />;
}
