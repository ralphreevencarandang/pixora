# Pixora — Approved Libraries & APIs

This is the exact list. Ask before adding anything else. "Ask" means write it in the chat first, get a yes, then install.

## Already installed (keep using, do not remove)
- `next` (Next.js 16) — the app framework.
- `react` + `react-dom` (React 19) — the UI.
- `typescript` — type safety.
- `tailwindcss` (v4) — styling.
- `eslint` + `eslint-config-next` — catches mistakes.

## Added for the Neon backend
- `@neon/config` + `@neon/env` — Neon config (`neon.ts`) and typed env helpers.
- `pg` (`node-postgres`) — Postgres driver, chosen per the Neon skill for a Next.js app on Vercel (pooled `DATABASE_URL` for queries, direct `DATABASE_URL_UNPOOLED` for migrations).
- `@neon/auth` — Managed Better Auth Next.js SDK (`lib/auth/server.ts`, `/api/auth/[...path]`).
- `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` — Neon Object Storage access (S3-compatible, path-style).

## Added for V2 email switch
- `nodemailer` + `@types/nodemailer` — sending the "here's your photo" email through personal Gmail SMTP with an App Password (Node.js runtime, env-only secrets).

## Added for V3 OAuth sign-in
- No new package — uses the existing `@neon/auth` client (`signIn.social`) and Managed Better Auth OAuth providers configured on the Neon branch.

## Added for V3 frame templates (task 3.13)
- No new package — curated Google fonts (Playfair Display, UnifrakturMaguntia, Oswald, DM Serif Display, Caveat, Reenie Beanie) are loaded with the existing `next/font/google`; frame artwork is drawn on Canvas with built-in `Path2D` shapes and local JSON templates.

## Added for V3 SEO & 404 (tasks 3.14 and 3.15)
- No new package — page metadata uses Next's built-in `Metadata` API, the Open Graph / Twitter share image uses Next's built-in `next/og` `ImageResponse`, and `robots.txt` / `sitemap.xml` use the built-in `MetadataRoute` file conventions.

## Added for V4 layouts (task 4.2)
- No new package — layouts, SVG thumbnails, and the change-layout confirmation modal are built with existing React, Tailwind, and Canvas code.

## Added for V4 touch editing (task 4.5)
- No new package — touch drag, corner resize, rotate, pinch/twist, and delete handles use browser Pointer Events, CSS `touch-action: none`, and the existing React/Tailwind/Canvas code.

## Added for V4 mobile editor UX (task 4.6)
- No new package — the mobile tab dock, share sheet, layout panel, compact button variants, and snap-scroll rows use existing React, Tailwind, CSS, and the existing `renderStripBlob`/Nodemailer integrations.

## Added for V4 analytics (task 4.7)
- `posthog-js` — browser analytics SDK (initialized once in root `instrumentation-client.ts` via `lib/analytics.ts`; autopageviews on App Router navigation + explicit anonymous events only).
- `posthog-node` — server-side analytics SDK for personless `photo_saved_to_gallery` and `email_sent` events (`lib/analytics-server.ts`, sent after the response with `after()`).
- Both use the free PostHog Cloud US tier with the public project token/host in env vars; no session replay, surveys, autocapture, or person profiles.

Note: Prisma / self-hosted `better-auth` were the fallback plan; the Neon skills recommend Managed Better Auth via `@neon/auth` and `node-postgres` for this stack, so they are not used.

That is it. Everything else the booth needs is built into the browser:
- `navigator.mediaDevices.getUserMedia` — the camera (no install).
- Canvas API — stitching the 4 shots and drawing frames/stickers (no install).
- Web Audio API (`AudioContext`) — subtle countdown tick and shutter sounds synthesized in the browser (no audio files, no install).
- The browser's built-in file download — saving the strip (no install).
- `navigator.share` + `navigator.canShare` — phone share sheet with the finished PNG file (no install); `navigator.clipboard.writeText` with a textarea fallback copies the Instagram caption.

## Rules
- Do not add a UI component library (keep it custom so it does not look generic).
- Do not add an AI library — AI is a non-goal for Version 1.
- Do not add state-management, animation, or form libraries until a task proves we need one.
- If a task seems to need something new, stop and ask first.
