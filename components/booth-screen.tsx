"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { BoothFlow } from "@/components/booth-flow";

type BoothScreenProps = {
  intro: ReactNode;
};

export function BoothScreen({ intro }: BoothScreenProps) {
  const { bfcacheId } = useRouter();
  return <BoothFlow key={bfcacheId} intro={intro} />;
}
