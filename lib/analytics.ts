import posthog, { type CaptureResult } from "posthog-js";
import type { LayoutId } from "@/lib/layouts";

const DEFAULT_POSTHOG_HOST = "https://us.i.posthog.com";
const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "0.0.0.0", "::1", "[::1]"]);

function stripUrlQuery(value: string) {
  try {
    const url = new URL(value);
    url.search = "";
    url.hash = "";
    return url.toString();
  } catch {
    return value;
  }
}

// Page URLs can contain emails, reset tokens, or codes in the query string.
// Never send those to PostHog: strip query strings and hashes from URL fields.
function sanitizeAnalyticsEvent(event: CaptureResult): CaptureResult {
  const properties = { ...event.properties };
  for (const key of Object.keys(properties)) {
    const value = properties[key];
    if (
      typeof value === "string" &&
      (key.includes("url") || key.includes("referrer"))
    ) {
      properties[key] = stripUrlQuery(value);
    }
  }
  return { ...event, properties };
}

type CaptureMethod = "countdown" | "manual" | "mixed";

export type AnalyticsEvents = {
  layout_selected: { layout_id: LayoutId; shot_count: number };
  strip_captured: {
    layout_id: LayoutId;
    shot_count: number;
    capture_method: CaptureMethod;
  };
  frame_selected: { frame_id: string; layout_id: LayoutId };
  filter_selected: { filter_id: string; layout_id: LayoutId };
  sticker_added: { sticker_id: string; layout_id: LayoutId };
  text_added: { layout_id: LayoutId };
  strip_downloaded: { layout_id: LayoutId; source: "editor" | "share_helper" };
  share_clicked: {
    channel: "instagram" | "share_menu";
    delivery: "native" | "helper" | "sheet";
    layout_id: LayoutId;
  };
  login: { method: "email" | "google" | "github" | "oauth" };
  sign_up: { method: "email" };
};

export type AnalyticsEventName = keyof AnalyticsEvents;

let isAnalyticsInitialized = false;

function isLocalHostname(hostname: string) {
  return (
    LOCAL_HOSTNAMES.has(hostname) ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local")
  );
}

function isLiveProductionBrowser() {
  if (typeof window === "undefined") return false;
  if (process.env.NODE_ENV !== "production") return false;
  return !isLocalHostname(window.location.hostname);
}

/**
 * Starts PostHog only on the live production site. Local dev, local production
 * builds, previews without env vars, and missing tokens all stay quiet.
 * Anonymous only: no autocapture, no session replay, no person profiles.
 */
export function initAnalytics() {
  if (isAnalyticsInitialized) return;
  if (!isLiveProductionBrowser()) return;

  const projectToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  if (!projectToken) return;

  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || DEFAULT_POSTHOG_HOST;

  try {
    posthog.init(projectToken, {
      api_host: host,
      ui_host: host.includes("eu.") ? "https://eu.posthog.com" : "https://us.posthog.com",
      defaults: "2026-08-30",
      autocapture: false,
      capture_pageview: "history_change",
      capture_pageleave: false,
      person_profiles: "never",
      disable_session_recording: true,
      disable_surveys: true,
      disable_product_tours: true,
      capture_exceptions: false,
      capture_performance: false,
      capture_heatmaps: false,
      capture_dead_clicks: false,
      advanced_disable_feature_flags: true,
      before_send: sanitizeAnalyticsEvent,
      respect_dnt: true,
      persistence: "localStorage",
      debug: false,
    });
    isAnalyticsInitialized = true;
  } catch (error) {
    console.error("Could not start PostHog analytics.", error);
  }
}

export function trackEvent<EventName extends AnalyticsEventName>(
  event: EventName,
  properties: AnalyticsEvents[EventName],
) {
  if (!isAnalyticsInitialized) return;
  try {
    posthog.capture(event, properties);
  } catch (error) {
    console.error(`Could not track the "${event}" event.`, error);
  }
}

export function getAnonymousAnalyticsId(): string | null {
  if (!isAnalyticsInitialized) return null;
  try {
    return posthog.get_distinct_id() || null;
  } catch {
    return null;
  }
}

export function getAnalyticsHeaders(): Record<string, string> {
  const distinctId = getAnonymousAnalyticsId();
  return distinctId ? { "x-pixora-analytics-id": distinctId } : {};
}
