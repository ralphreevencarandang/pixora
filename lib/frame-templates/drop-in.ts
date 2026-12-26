import { normalizeFrameTemplates } from "@/lib/frame-templates/schema";
import type { FrameTemplate } from "@/lib/frame-templates/types";

let manifestPromise: Promise<FrameTemplate[]> | null = null;

export function loadDropInTemplates(): Promise<FrameTemplate[]> {
  if (typeof window === "undefined") return Promise.resolve([]);
  if (manifestPromise) return manifestPromise;
  manifestPromise = fetch("/frames/manifest.json", { cache: "no-store" })
    .then(async (response) => {
      if (!response.ok) return [];
      const body: unknown = await response.json().catch(() => null);
      const rawList = Array.isArray(body)
        ? body
        : body && typeof body === "object" && Array.isArray((body as { templates?: unknown }).templates)
          ? (body as { templates: unknown[] }).templates
          : [];
      return normalizeFrameTemplates(rawList);
    })
    .catch((error) => {
      console.warn("Could not load drop-in frame templates.", error);
      return [];
    });
  return manifestPromise;
}
