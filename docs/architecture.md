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
  ├─ layout picker ── choose Single, 2-Cut Horizontal, 2-Cut Vertical, 4-Cut 2x2 Grid, or Classic 4-Cut Strip
  ├─ camera (getUserMedia) ── opens only after "Start camera"; live preview framed to the layout slot ratio (front camera mirrored; rear camera not mirrored)
  ├─ capture ── layout's exact shot count (1, 2, or 4) via countdown OR instant "Take 1 shot"/"Snap now" / Spacebar (photos + layoutId kept in sessionStorage until edit)
  ├─ canvas ── stitch into the chosen layout PNG
  ├─ frame colors + pixel filters (photo layer only) + themed/line-art stickers (resize/rotate) ── all on laptop
  └─ download ── saved to the laptop. Nothing leaves the device.
```

### Editable text overlays (V3 task 3.10)
`/edit` includes a "05 · Text" section backed by `lib/text-overlays.ts` and `components/text-picker.tsx`. Each overlay stores `{ instanceId, text, x, y, color, fontId }` (max 5 overlays, 40 characters each). Fonts are the three token families (Poster = Inter Tight 900, Clean = Inter 600, Mono = Geist Mono 600) and colors are token swatches plus a custom color picker. Text is drawn un-mirrored in `renderStrip` after the photos/footer and before stickers; `waitForTextFonts` loads each used font face and awaits `document.fonts.ready` before rendering so preview, download, gallery save, and email all match. `PhotoStrip` handles selection, mouse/touch dragging, arrow-key nudging, and Delete; positions are clamped by measured text width/height so captions never clip off the strip. The dashed selection box is preview-only (`renderStripBlob` passes `selectedTextId: null`).

### Share to Instagram (V3 task 3.11)
`/edit` shows a secondary `Share to Instagram` button (`components/instagram-share-button.tsx`) directly below Download strip, backed by `lib/instagram-share.ts`. Every share renders the strip with `renderStripBlob`, so frame colors, filters, stickers, and text match preview, download, gallery save, and email. On phones whose browser supports file sharing (`navigator.canShare({ files })`), it calls `navigator.share({ files: [PNG] })`; the PNG is pre-rendered 350ms after edits settle so the tap opens the share sheet inside the user gesture. Desktop and unsupported browsers get `components/instagram-share-modal.tsx` (rendered in a portal to `document.body`): honest intro, 600×1664 preview, 3 short steps, 1-click Download of the same pre-rendered PNG (`downloadBlobAsFile` in `lib/download-strip.ts`), Copy caption with clipboard fallback (`copyTextToClipboard`), focus trap/return, and Escape/X/backdrop close. Cancelling the native sheet stays calm; a native share failure falls back to the helper modal with a short notice.

### Booth sounds (V3 task 3.8)
Countdown ticks and shutter clicks are synthesized in the browser with the Web Audio API (`lib/booth-sound.ts`) — no audio files or external requests. `SoundToggle` above the camera card stores the Sound On / Muted choice in `localStorage` (`pixora.booth-sound-muted`), audio unlocks on the first click/tap or keypress, and muting sets the master gain to 0 and suspends the audio context immediately.

### Photo strip printing animation (V3 task 3.9)
`/edit` wraps the `PhotoStrip` preview in `StripPrintSlot` (an ink `PRINT` slot bar with `Skip animation`). The paper strip slides down from behind the slot lip using a CSS `transform` on the preview wrapper only; download, gallery save, and email still render their own layout-sized canvas through `renderStrip`, so the exported PNG is never clipped or resized. While printing, `EditScreen`/`StripEditor` hide the page intro, Download/account actions, helper text, and all pickers so the strip is the only focus. When printing ends (animation end, Skip click, or a 3s fallback), the same preview canvas node glides into its left column via a FLIP transform while the surrounding UI reveals with staggered `edit-reveal` animations. Under `prefers-reduced-motion`, the slide, glide, and reveal are all skipped and the full editor appears immediately.

### Login path (gallery / email)
```
Laptop browser
  ├─ Save to gallery ──▶ POST /api/photos ──▶ Server (Vercel / Next.js)
  │                                             ├─▶ SHA-256 content hash duplicate check (unique user_id + content_hash)
  │                                             ├─▶ Neon Object Storage (aws-ap-southeast-1) (new photo files only)
  │                                             └─▶ Neon Postgres (who saved it, when)
  ├─ Gallery download ──▶ GET /api/photos/[id]/download ──▶ auth check + storage bytes as PNG attachment
  ├─ Gallery delete ────▶ DELETE /api/photos/[id] ──▶ auth + own-row check ──▶ Neon Object Storage delete + Neon Postgres row delete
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

### Forgot password flow (V3 task 3.5)
- `/login` shows a "Forgot password?" link only in Log in mode, leading to `/forgot-password`. `ForgotPasswordForm` validates the email inline, posts to `POST /api/auth/password-reset/request`, and shows inline errors or a calm mint success notice.
- `POST /api/auth/password-reset/request` (Node.js runtime via Nodemailer) looks up the account first. **Owner follow-up 2026-12-26 (supersedes the earlier neutral anti-enumeration wording):** if no account matches the email, the route returns 404 with "No account found with that email. Check the address or sign up." and sends nothing. No rate-limit slot is reserved for unknown emails. For existing accounts it then reserves a rate-limit slot: 60-second cooldown, max 5 sends per rolling hour per normalized email. SMTP config missing returns a global 503; SMTP send failures return 502 with a friendly retry message.
- Manual accounts (a `credential` row in `neon_auth.account` with a password) get a reset email containing `${origin}/reset-password?token=…` and the success notice "We sent a password reset link to your email." The origin comes from optional `NEXT_PUBLIC_APP_URL`, else the request origin. The token is 32 random bytes (base64url); only its HMAC-SHA256 hash (keyed from `NEON_AUTH_COOKIE_SECRET`) is stored in `password_reset_tokens` with a 30-minute expiry. Raw tokens are never stored or logged. Requesting again replaces the previous token.
- Google/GitHub-only accounts (no credential password) get a "How to sign in to Pixora" notice email telling them to use their Google/GitHub button; no reset token is stored, and the browser shows "This account uses Google/GitHub sign-in. We sent a sign-in reminder to your email."
- `/reset-password?token=…` checks the token hash server-side: valid tokens show `ResetPasswordForm`; used, missing, or expired tokens show a friendly problem card with "Request a new link". Submitting posts to `POST /api/auth/password-reset/confirm`, which validates New Password + Confirm Password with the same rules as sign-up. The token row is atomically claimed (cleared + marked used) so a link works only once; then a short-lived single-use row in `neon_auth.verification` lets Neon Auth's `reset-password` endpoint update the credential password. On success the app marks the user's email verified, revokes their sessions, clears the reset token, and sends the browser to `/login?reset=1&email=…` with the email prefilled and a reset success notice. Expired or reused links fail safely with friendly messages.
- **Branch status (2026-12-26):** `password_reset_tokens` was added to the Neon test branch `v3-3-5-password-reset-test` and verified there, then migrated (`npm run db:migrate`) to the production branch. Apply the same table to any new Neon branch before deploying there.

### Profile menu, My Account & logout (V3 task 3.6)
- **Header profile menu:** `HeaderProfile` is a dynamic Server Component streamed inside Suspense in the root layout; it reads the session and the user's profile, then renders `HeaderProfileMenu` (client) in the shared header. The trigger shows the user's name (email fallback when `name` is empty) next to their uploaded photo or initials. The dropdown has **My Account** (`/my-account`) and **Logout**, closes on click/tap outside, Escape (returns focus to trigger), browser back/forward, navigation, and route hiding, and renders nothing when signed out.
- **My Account page:** `/my-account` shows Personal Information (First Name, Last Name, Email, sign-in method chips derived from `neon_auth.account`: Email credential, Google, GitHub), `AccountProfilePicture`, and `AccountChangePassword`. Signed-out visitors get a friendly empty state with a working `/login?next=/my-account` link.
- **Profile pictures:** stored in the existing private Neon Object Storage `uploads` bucket under `avatars/<userId>/<uuid>.<ext>`. The storage key lives in the new `user_profiles` table (`db/schema.sql`; `user_id` primary key, `avatar_storage_key`, `updated_at`). `POST /api/profile/avatar` requires a session, checks declared image type + real JPEG/PNG/WebP magic bytes + 2 MB cap, uploads, updates the row, deletes the previous object (best-effort), and returns a fresh 1-hour signed URL. Header and Account page receive signed URLs from the server; the Account page shows a live local preview before saving and refreshes server components after upload. **Branch status (2026-12-26):** `user_profiles` was verified on Neon test branch `v3-3-6-account-test` first, then applied to the production branch with `npm run db:migrate`.
- **Change Password:** `POST /api/profile/password` requires a session, validates Current Password + New Password + Confirm New Password with `validatePasswordChange` (same 8+ letter+number rules as sign-up/reset), confirms the account has a `credential` password, and calls Neon Auth `changePassword` with `revokeOtherSessions: false` so the current session stays signed in. Wrong current passwords return an inline `currentPassword` field error; OAuth-only accounts get a 403 with a managed-by-Google/GitHub message and the page shows a matching note instead of a form (no Set Password flow).
- **Logout:** `signOutClient()` (`lib/auth/sign-out.ts`) calls `authClient.signOut()`, stops all active camera tracks (`stopAllCameraStreams` in `lib/camera.ts`), clears booth shots and restart flags (`clearBoothSession` in `lib/photo-session.ts`), then the caller redirects home and refreshes. Used by the header profile menu's Logout action (`SignOutButton` remains in `components/` but is no longer rendered on `/gallery`).

### Multi-layout booth flow (V4 task 4.2)
- `lib/layouts.ts` is the single source for layouts. Each layout defines its shot count, output PNG size, photo-slot pixel rectangles, footer position, and camera preview aspect:
  - Single Picture: 840×900, 1 shot (1:1 slot)
  - 2 Cuts — Horizontal: 1240×740, 2 shots (1:1 slots)
  - 2 Cuts — Vertical: 600×920, 2 shots (4:3 slots)
  - 4 Cuts — 2x2 Grid: 1040×880, 4 shots (4:3 slots)
  - Classic 4-Cut Strip: 600×1664, 4 shots (4:3 slots)
- `/booth` opens on `BoothFlow` + `LayoutPicker`: the picker renders five visual SVG layout thumbnails with no camera request and no `<video>`. Only after selecting a layout and tapping **Start camera** does `CameraBooth` mount and call `getUserMedia`. `CameraView` frames the live preview to the layout slot aspect ratio with `object-cover`; `CameraBooth` captures exactly `layout.shotCount` shots (countdown or instant manual/Spacebar) and stores `{ shots, layoutId }` in `sessionStorage` (`pixora.shots` + `pixora.layout`).
- Changing layout mid-session opens `ConfirmModal` before discarding shots; the picker also warns and confirms when starting a different layout would discard saved photos from another layout. Confirming or Start Over clears the session; unmounting/route changes/Logout stop camera tracks.
- `lib/photo-session.ts` exposes `loadBoothSession()` returning the cached `{ shots, layoutId }` snapshot (legacy sessions with only `pixora.shots` default to `strip-4`). `lib/stitch-strip.ts` renders the chosen layout's size/slot rectangles for legacy frames and passes `layoutId` to `renderTemplateFrame`; `getCanvasSize(layoutId)` returns the layout size. `PhotoStrip`, download, gallery save, email, Instagram share, `FramePicker`, and `FramePreview` all receive `layoutId` so preview and every export match.
- Frame adaptation: canvas sizes, PNG dimensions, and camera aspect ratios stay the same, but non-strip layouts reserve a 140px header band and a 118–132px footer band around their photo slots (slots are tightened inside the same canvas). `lib/frame-templates/frame-layout.ts` computes that geometry (header/footer bands, slot rectangles, columns/rows/gaps) and shared aligned rects (`getCrushBannerRect`, `getCrushCalloutRect`, `getNorthPoleWishlistRect`, `getPinkEnvelopeFlap`, `getGingerbreadBandRect`). Background art functions receive this layout object: strip keeps its original design untouched, while non-strip layouts redraw banners, callouts, envelope flap/seal, pines/cabins, gingham split + knit band, fawn, tulips, sprigs, and rules inside the aligned header/footer/edge bands instead of behind photos. `lib/frame-templates/layout-text.ts` supplies per-template compact typography: mastheads/headlines sit in the header band and dates/custom/footer copy/articles sit in the footer band, with sizes/positions kept inside each template's border inset (dense sidebars/coupons/crosswords are omitted where there is no side space). Template frames keep their organic clip shapes, inner borders, and foreground overlays on the layout slots; the classic 4-strip template path is unchanged. Legacy canvas frames draw their art across the layout canvas with photo slots from the layout definition; their footer type scale is capped on non-strip layouts and the tagline adapts (`SINGLE SHOT / PHOTO BOOTH`, `TWO CUTS / PHOTO BOOTH`, `FOUR CUTS / PHOTO BOOTH`).

### Unstretched mobile camera & exports (V4 task 4.3)
- `captureVideoFrame` in `lib/camera.ts` reads the real camera frame size (`video.videoWidth`/`video.videoHeight`, never CSS display dimensions) and uses `getCenterCropRect` to center-crop to the chosen layout's `previewAspect` before saving the JPEG. `CameraBooth` passes `layout.previewAspect` to both the countdown loop and the instant/Spacebar shot path. This keeps portrait and landscape phone streams at their natural aspect ratio (no squishing) and stores each shot already matching the layout slot shape.
- Mirroring stays on the camera photo layer only: front-camera shots are flipped at capture time (`translate`/`scale(-1, 1)`), rear-camera shots are not; frames, stickers, and text overlays are still drawn un-mirrored.
- `CameraView` keeps the live preview box at the layout's `previewAspect` with centered `object-fit: cover`, so live framing matches the stored crop. `drawImageCover` in `lib/stitch-strip.ts` and `lib/frame-templates/engine.ts` still center-crops from natural image sizes into every slot; preview, download, gallery save, email, and Instagram share all render through `renderStrip`, so they match and stay unstretched for 1:1, 4:3, and every template clip shape.
- Gallery card images (`components/gallery-photo-card.tsx`) use `h-auto w-full` with no fixed height or crop, so existing V1–V3 600×1664 saved strips and new layout PNGs keep their own natural aspect ratios. No database or storage change is needed; old PNGs stay untouched.

### Flat 2D frame template engine (V3 task 3.13)
- `lib/frame-templates/types.ts` defines the JSON schema: `id`, `name`, `category`, `recolorable`, `colors`, `background` (base color, art style, optional image URL, texture), `border` (pattern/text/none), four `photoSlots` (`x/y/width/height` fractions, rotation, `clipShape`, inner border, shadow), `foregroundOverlay` (art style or transparent PNG URL), `textLayers` (font, position, size, color, optional `role: "date" | "custom"`), `dateFormat`, and `defaultCustomText`.
- `lib/frame-templates/frame-templates.json` holds 12 built-in templates across Newspaper, Patterns, Scrapbook, and Christmas. `lib/frame-templates/schema.ts` validates/normalizes built-in and drop-in entries; `lib/frames.ts` merges them with the 13 legacy canvas frames.
- `lib/frame-templates/engine.ts` renders templates onto Canvas in normalized coordinates: background/procedural art or image → border pattern/text → photo slots clipped with real `Path2D` shapes (`rect`, `arch`, `oval`, `circle`, `heart`, `scalloped`, `torn-edge`) → foreground overlays (washi tape, stars, sprigs, snow, pine) → preset text layers with curated Google fonts loaded via `next/font/google`. Recolorable templates use the Background/Border picker values; fixed-art templates ignore those overrides.
- Format: `getCanvasSize(layoutId)` returns the chosen layout's size from `lib/layouts.ts` (classic strip 600×1664, single 840×900, horizontal 1240×740, vertical 600×920, grid 1040×880). Template frames and legacy frames both render into the chosen layout. Preview, download, gallery save, email, and Instagram share all call the same `renderStrip` / `renderStripBlob`, passing `layoutId`, `borderText`, and `showBorderDate`, so exports match the preview. The old Story 9:16 option was removed in V4 task 4.1.
- Drop-in frames: place PNGs in `public/frames/{category}/` (categories: `newspaper`, `patterns`, `scrapbook`, `christmas`, `coquette`, `collage`, `travel`, `food`, `fall`) and list templates in `public/frames/manifest.json`. `lib/frame-templates/drop-in.ts` fetches the manifest on the Edit screen and registers them with the picker; see `public/frames/README.md` for a copy-paste example.

### SEO & metadata (V3 task 3.14)
- `lib/seo.ts` is the single source for SEO values. `getSiteUrl()` uses `NEXT_PUBLIC_APP_URL` when it is a valid URL; otherwise it falls back to the live origin (`https://pixora-blush-nine.vercel.app`). `createPageMetadata()` returns a page's unique `title`, `description`, canonical path, Open Graph tags (including the share image), and Twitter card; `createNoIndexMetadata()` returns `robots: { index: false, follow: true }` for private/auth pages.
- `app/layout.tsx` sets `metadataBase` from `getSiteUrl()`. Public pages (`/`, `/booth`, `/edit`, `/about`) use `createPageMetadata`; `/login` (which also handles sign-up), `/verify-code`, `/forgot-password`, `/reset-password`, `/my-account`, and `/gallery` use `createNoIndexMetadata`.
- The share image is generated at build time with Next's built-in `next/og` `ImageResponse` (no extra package): `lib/og-image.tsx` holds the 1200×630 retro-booth artwork, and `app/opengraph-image.tsx` + `app/twitter-image.tsx` expose it. Pages point their `og:image` / `twitter:image` at `/opengraph-image` and `/twitter-image` so child pages keep the image when they define their own Open Graph tags.
- `app/robots.ts` serves `/robots.txt` (allows `/`, disallows `/api/`, lists the sitemap); `app/sitemap.ts` serves `/sitemap.xml` with the four public pages. Both are static routes.
- `/edit` renders its `PageIntro` during the loading state so server HTML includes the page's single `<h1>`. Every other page already has one `<h1>` (home hero or `PageIntro`).

### Gallery photo deletion (V3 task 3.16)
- `DELETE /api/photos/[id]` (`app/api/photos/[id]/route.ts`) requires a signed-in session (401 otherwise), validates the photo id as a UUID (404 otherwise), and looks up the row with `WHERE id = $1 AND user_id = $2` so a user can only touch their own photos (404 for anyone else's id).
- The route deletes the stored image object from Neon Object Storage first, then deletes the database row with the same own-row condition. If the storage delete fails, it returns 500 and leaves the row in place so the user can retry.
- `/gallery` renders `GalleryPhotoList` (client) and `GalleryPhotoCard` per photo. Clicking Delete opens `DeletePhotoModal` (client portal to `document.body`): a centered `alertdialog` over a dim ink backdrop with a 2px ink border and hard mint shadow. It focuses Keep photo first, traps Tab, closes on Keep photo/Escape/backdrop, locks body scroll, and restores focus to the card's Delete button. Confirm shows Deleting… while locked (closing mid-request is blocked), removes the card from local state on success (no page reload), shows a friendly retry error inside the modal and keeps the photo on failure, and swaps the grid for the "No photos yet." empty state when the last photo is deleted.

### Branded 404 page (V3 task 3.15)
- Root `app/not-found.tsx` is a Server Component rendered inside the root layout, so it automatically gets the shared header, footer, fonts, and retro booth tokens.
- It reuses `PageIntro` for the mono kicker, the single `<h1>` ("We couldn't find that page."), and the friendly explanation, and uses `PRIMARY_BUTTON_CLASSES` for the one primary action ("Back to the booth" → `/booth`). No client components are imported by the 404 page.
- Unmatched URLs and nested unknown paths return a real HTTP 404 status; Next.js automatically injects `<meta name="robots" content="noindex">` for 404 responses.

### Brand icons / favicon (V3 follow-up 3.19)
- `app/favicon.ico` is a multi-size 16/32/48 ICO (PNG-encoded entries) built from the owner's `pixora v2 icon.jpeg` retro instant-camera artwork. It replaced the default Next.js favicon.
- `app/icon.png` (512×512) and `app/apple-icon.png` (180×180) sit beside it for modern browsers/Android and iPhone/iPad home screens.
- Background removal (owner follow-up 2026-12-27): the source's cream rounded tile and white corners were flood-filled to transparency from a 2048px master, with luminance-based alpha on the camera silhouette and ink-colored transparent pixels to avoid light halos on dark browser tabs. The enclosed cream pill stays opaque because it is sealed inside the dark camera body. `app/favicon.ico` and `app/icon.png` are transparent; `app/apple-icon.png` stays opaque full-bleed cream (`#F9F6F1`) because iOS composites transparent home-screen icons onto black.
- Next.js app icon file conventions auto-detect all three files, so `metadata.icons` in `lib/seo.ts` and layout code are unchanged. The generated `<head>` includes `<link rel="icon" href="/favicon.ico?…">`, `<link rel="icon" href="/icon.png?…">`, and `<link rel="apple-touch-icon" href="/apple-icon.png?…">`.
- Icons were resized with Windows' built-in System.Drawing (no new package); the source JPEG stays outside the repo. To swap the icon later, replace these same three files in `app/`.

## Realtime
No Realtime feature is planned for Version 1 (live rooms and multi-person parties are non-goals). If live updates are ever needed later, the simplest alternative is polling (refresh on an interval or when the user acts) — no extra service required.
