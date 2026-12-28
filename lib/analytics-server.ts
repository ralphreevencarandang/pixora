import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { PostHog } from "posthog-node";

const DEFAULT_POSTHOG_HOST = "https://us.i.posthog.com";
const ANALYTICS_ID_PATTERN = /^[A-Za-z0-9_-]{8,100}$/;

type ServerAnalyticsEvent = "photo_saved_to_gallery" | "email_sent";
type ServerAnalyticsProperties = Record<string, string | number | boolean>;

export function isServerAnalyticsEnabled() {
  const projectToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  return (
    process.env.NODE_ENV === "production" &&
    process.env.VERCEL_ENV === "production" &&
    Boolean(projectToken)
  );
}

function readAnalyticsDistinctId(request: Request) {
  const value = request.headers.get("x-pixora-analytics-id")?.trim();
  return value && ANALYTICS_ID_PATTERN.test(value) ? value : null;
}

/**
 * Sends a personless (anonymous) server event after the response finishes.
 * Only runs on the live Vercel production deployment; never sends PII.
 */
export function scheduleServerAnalytics(
  request: Request,
  event: ServerAnalyticsEvent,
  properties: ServerAnalyticsProperties = {},
) {
  if (!isServerAnalyticsEnabled()) return;

  const projectToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  if (!projectToken) return;

  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || DEFAULT_POSTHOG_HOST;
  const distinctId = readAnalyticsDistinctId(request) ?? randomUUID();

  after(async () => {
    const client = new PostHog(projectToken, {
      host,
      flushAt: 1,
      flushInterval: 0,
      disableGeoip: true,
    });
    try {
      await client.captureImmediate({
        event,
        distinctId,
        properties,
        options: { process_person_profile: false },
      });
    } catch (error) {
      console.error(`Could not send the "${event}" server analytics event.`, error);
    } finally {
      await client.shutdown(2000).catch(() => undefined);
    }
  });
}
