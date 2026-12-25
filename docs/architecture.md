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

Manual sign-up and login validation runs in the browser via `lib/auth-validation.ts` before calling Managed Better Auth (`signUp.email` / `signIn.email`); server responses are mapped to friendly inline errors. First Name and Last Name are trimmed and combined into the existing Managed Better Auth `name` field as `"First Last"`.

### Email OTP verification (V3 task 3.3)
- Sign-up now calls `POST /api/otp/start` (Node.js runtime): validates First/Last Name, Email, Password, and Confirm Password, creates the Managed Better Auth account as **unverified**, generates a random 6-digit code, and emails it through Nodemailer + Gmail SMTP (`lib/mailer.ts`, shared with `/api/email`).
- Only a salted HMAC-SHA256 hash of the code plus expiry/rate metadata is stored in the `email_verification_codes` table (`db/schema.sql`, primary key = normalized email). Raw codes are never stored or logged. Codes expire after 10 minutes and are single-use.
- `POST /api/otp/verify` checks the hash, caps wrong guesses at 5 attempts per code, and on success marks the Neon Auth user `"emailVerified" = true` and deletes the code row. Wrong, expired, used, or exhausted codes return honest friendly errors.
- `POST /api/otp/resend` requires the pending account to still be unverified, enforces a 60-second cooldown and 5 sends per rolling hour per email, and overwrites the stored hash so the previous code stops working. If email delivery fails, the previous code row is restored.
- Abandoned unverified sign-ups do not lock the email: signing up again removes the old unverified account rows (user/account/session/member/invitation) and creates a fresh unverified account with a new code.
- **Branch prerequisite:** Managed Better Auth on the Neon branch must have "Require email verification" enabled (`neon neon-auth config email-password update --require-email-verification true`) so unverified accounts cannot log in. Existing accounts created before the feature was enabled are grandfathered by setting `"emailVerified" = true` once. Verified first on Neon test branch `v3-3-3-otp-test`, then applied to the production branch on 2026-12-26 (`db/schema.sql` migrated, 5 pre-existing accounts grandfathered, Require Verification enabled). Apply the same table + setting to any new Neon branch before deploying there; `/api/otp/start` also refuses sign-up as a safety net if the branch does not require verification.
- After verification the browser lands on `/login?verified=1&email=…`, which prefills the email and shows a success notice. Trying to log in before verifying shows a friendly message with an "Enter verification code" link to `/verify-code`.

### OAuth sign-in (V3 task 3.4)
- `/login` shows **Continue with Google** and **Continue with GitHub** above the email form (`components/social-login-buttons.tsx`, helpers in `lib/auth/oauth.ts`). Both call `authClient.signIn.social({ provider, callbackURL, errorCallbackURL })`.
- Flow: button → Managed Better Auth provider callback → Neon redirects back to `/login?oauth=1&next=<safe path>&neon_auth_session_verifier=…` → `components/oauth-callback-handler.tsx` calls `authClient.getSession()` so the SDK exchanges the verifier for the app session cookie → the browser lands on the safe `next` page (e.g. `/gallery` or `/edit`). Errors redirect to `/login?oauthError=1&provider=…&next=…&error=…` and are shown as friendly inline messages, never raw error codes.
- **Provider authorized redirect URIs** (where Google/GitHub send the browser during sign-in): for your own OAuth apps these are `{NEON_AUTH_BASE_URL}/callback/{provider}` (Neon's shared Google dev keys use Neon's shared callback automatically). Both localhost and the live site use the same production branch, so the same provider callback URLs cover both:
  - Google: `https://ep-dry-mountain-bi5wj1j0.neonauth.c-5.ap-southeast-1.aws.neon.tech/neondb/auth/callback/google`
  - GitHub: `https://ep-dry-mountain-bi5wj1j0.neonauth.c-5.ap-southeast-1.aws.neon.tech/neondb/auth/callback/github`
  - If local dev points at a different Neon branch, register that branch's `{NEON_AUTH_BASE_URL}/callback/{provider}` URLs with the providers too.
- **App return URLs** (`callbackURL` / `errorCallbackURL`):
  - Localhost: `http://localhost:3000/login?oauth=1&next=…` and `http://localhost:3000/login?oauthError=1&…` (Neon trusts localhost automatically).
  - Live: `https://pixora-blush-nine.vercel.app/login?oauth=1&next=…` and `https://pixora-blush-nine.vercel.app/login?oauthError=1&…` — the live origin is added to the production branch's trusted domains (`neon neon-auth domain add https://pixora-blush-nine.vercel.app`).
- **Branch status (2026-12-26):** the production branch has **GitHub** configured with the owner's own OAuth app (`standard`), and its redirect URI matches the documented `.../callback/github` URL. Google is still on Neon's shared dev keys (fine for local testing; replace with your own Google OAuth app before public launch).
- **OAuth credentials are not read by the Next.js app.** Managed Better Auth stores them on the Neon Auth branch (encrypted), configured in the Neon Console (Settings → Auth → OAuth providers) or with the CLI:
  - GitHub: `neon neon-auth oauth-provider add --provider-id github --oauth-client-id <id> --oauth-client-secret <secret>`
  - Own Google (required before public launch; Neon's shared Google keys show Neon branding and are for development only): `neon neon-auth oauth-provider update --provider-id google --oauth-client-id <id> --oauth-client-secret <secret>`
  - Keep real values out of code and Git. If you store them locally to run the CLI, use an ignored `.env` file only. Add `--branch <name>` to configure a Neon test branch the same way.
- **Account linking / conflict handling:** Managed Better Auth creates one user per provider identity and only links an OAuth sign-in to an existing same-email account when both the existing account and the provider email are verified. Otherwise it refuses (`account_not_linked` / `unable_to_link_account`) and the login page explains how to continue (use the sign-in method you used before, or finish verifying the email first). Pending unverified manual sign-ups are not taken over by OAuth, `/api/otp/start` refuses to overwrite verified OAuth accounts, and repeat OAuth sign-ins reuse the linked account instead of creating duplicates.

## Realtime
No Realtime feature is planned for Version 1 (live rooms and multi-person parties are non-goals). If live updates are ever needed later, the simplest alternative is polling (refresh on an interval or when the user acts) — no extra service required.
