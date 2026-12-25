# Pixora — Architecture (Version 1)

## Guiding idea
Keep everything that touches a photo on the laptop for the free path. Only touch a server when someone logs in to save or email. That keeps cost near $0 and keeps it fast.

## Recommended stack (simplest for these answers)
- Next.js (already installed) — one framework for the page, the camera flow, and the small server pieces for gallery and email.
- React 19 (already installed) — the UI is built with it; comes with Next.js.
- TypeScript (already installed) — catches mistakes early without extra setup.
- Tailwind CSS 4 (already installed) — turns the color/spacing tokens into consistent UI fast.
- Browser camera + Canvas (no install) — `getUserMedia` for the camera and canvas for the 4-shot strip, all on the laptop for free.
- Neon (free plan, no credit card) — one service covers the backend: Neon Postgres for the gallery list, Managed Better Auth (built on Better Auth) for login, and Neon Object Storage in region `aws-ap-southeast-1` for photo files.
- Nodemailer + Gmail SMTP (email) — sends the "here's your photo" email through a personal Gmail account using a 16-character Google App Password, on the Node.js runtime with env-only secrets.
- Vercel (hosting, free tier) — the simplest place to run a Next.js app for $0.

## Why each (one sentence each)
- Next.js: one app handles the camera page and the login/gallery/email server bits, so there is only one thing to deploy.
- React: it is what Next.js uses, so the UI pieces (buttons, strip, gallery) are standard.
- TypeScript: it flags typos and wrong shapes before the page breaks for a friend.
- Tailwind: the tokens we chose turn into consistent styling without writing lots of repeated CSS.
- getUserMedia + Canvas: the whole capture-and-stitch flow runs in the browser, which costs nothing and never uploads unless the user chooses to.
- Neon: login, gallery metadata, and photo files all live in one free account with no credit card, instead of three separate accounts.
- Nodemailer: it works with any standard SMTP server, so a free personal Gmail account can send strips to any recipient without buying or verifying a custom domain.
- Vercel: one click deploys the Next.js app and gives a shareable link on a free tier.

## Alternatives (if the recommended one is blocked)
- Hosting: Cloudflare Pages or Netlify instead of Vercel — same free idea, different vendor.
- Auth/db/storage: Supabase (or Auth0 + Postgres + Cloudinary) instead of Neon — same free idea, different vendor; more moving parts if split.
- Auth fallback: self-hosted `better-auth` with Prisma on Neon Postgres instead of Neon's Managed Better Auth — fits our Next.js + TypeScript stack, but we own the auth tables and session logic.
- Email: Postmark or another SMTP provider instead of Gmail SMTP — both plug into Nodemailer; Gmail is free for low volume.
- Styling: plain CSS Modules instead of Tailwind — zero extra tooling, slightly more manual.

## Where data and photos move

### Free path (no login)
```
Laptop browser
  ├─ camera (getUserMedia) ── live preview on screen (front camera mirrored; rear camera not mirrored)
  ├─ capture ── 4-shot countdown OR instant "Take 1 shot" / Spacebar (photos kept in sessionStorage until edit)
  ├─ canvas ── stitch into one strip
  ├─ frame colors + pixel filters (photo layer only) + themed/line-art stickers (resize/rotate) ── all on laptop
  └─ download ── saved to the laptop. Nothing leaves the device.
```

### Login path (gallery / email)
```
Laptop browser
  ├─ Save to gallery ──▶ POST /api/photos ──▶ Server (Vercel / Next.js)
  │                                             ├─▶ SHA-256 content hash duplicate check (unique user_id + content_hash)
  │                                             ├─▶ Neon Object Storage (aws-ap-southeast-1) (new photo files only)
  │                                             └─▶ Neon Postgres (who saved it, when)
  ├─ Gallery download ──▶ GET /api/photos/[id]/download ──▶ auth check + storage bytes as PNG attachment
  └─ Email strip ──────▶ POST /api/email ───▶ Nodemailer + Gmail SMTP (PNG attachment) ──▶ friend's inbox
```

Rule: a photo is only uploaded when the user actively logs in and chooses to save or email it. Duplicate saves of the exact same rendered strip reuse the existing gallery row; editing the strip creates a new saveable version. The email route runs on the default Node.js runtime (Cache Components does not allow a `runtime` route export and uses Node.js by default, which Nodemailer needs) and reads `SMTP_HOST` (defaults to `smtp.gmail.com`), `SMTP_PORT` (defaults to `465`), `SMTP_USER`, `SMTP_PASS` (or alias `SMTP_PASSWORD`), and `SMTP_FROM` from environment variables only — never from code. Free personal Gmail SMTP has daily sending caps and is meant for low-volume/MVP use, not mass marketing blasts; recipients may need to check Spam/Promotions the first time.

Manual sign-up and login validation runs in the browser via `lib/auth-validation.ts` before calling Managed Better Auth (`signUp.email` / `signIn.email`); server responses are mapped to friendly inline errors. First Name and Last Name are trimmed and combined into the existing Managed Better Auth `name` field as `"First Last"` (no new database tables or packages).

## Realtime
No Realtime feature is planned for Version 1 (live rooms and multi-person parties are non-goals). If live updates are ever needed later, the simplest alternative is polling (refresh on an interval or when the user acts) — no extra service required.
