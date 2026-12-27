# Pixora — Progress Tracker

Check a box only when the "How I Know It Actually Worked" test is true.

## Phase 0 — Setup
- [x] Docs are written and in `docs/`.
  - Test: all 8 files open and match this plan.
- [x] Free services set up (Neon project — free plan, no credit card; region `aws-ap-southeast-1` for Object Storage).
  - Test: the Neon dashboard loads without a credit card and shows the project.
  - Note: Email provider account is configured later, in Phase 4/V2 (not needed for setup).

## Phase 1 — Camera + countdown
- [x] Page asks for camera permission in friendly words.
  - Test: opening the booth page shows the permission prompt, not a scary error.
- [x] Live camera preview appears.
  - Test: the laptop shows its own camera feed.
- [x] Countdown runs 3…2…1.
  - Test: tapping capture counts down on screen.
- [x] Four photos are captured.
  - Test: after one tap, exactly 4 photos are taken.

## Phase 2 — Strip + frames + stickers
- [x] The 4 photos are stitched into one vertical strip.
  - Test: the download shows all 4 shots in one image.
- [x] Frames can be added.
  - Test: choosing a frame changes the strip's border.
  - Note: upgraded to themed frame collections (Retro, Love, Spooky, Merry, Arcade) with paper textures and custom border designs.
- [x] Stickers can be added (retro + cute).
  - Test: choosing a sticker places it on the strip.
  - Note: upgraded to illustrated die-cut sticker sheets with drag/keyboard placement and individual removal.
- [x] Retake restarts the booth.
  - Test: tapping retake clears the strip and returns to the camera.

## Phase 3 — Download
- [x] Download button saves the strip.
  - Test: the strip saves to the laptop with a real filename.
  - Note: exports a PNG named `pixora-strip-YYYYMMDD-HHMMSS.png` with stickers and without the selection ring.
- [x] Download works with no login.
  - Test: a friend can download without any account.

## Phase 4 — Login + gallery + email
- [x] Login works.
  - Test: a user can log in and log out.
  - Note: sign-up, log out, wrong-password error, and session survival after reload verified in the browser.
- [x] Saved photos show in the gallery.
  - Test: after saving, the strip appears in the gallery grid.
  - Note: Save to gallery on the edit screen uploads the strip and it appears in the gallery.
- [x] Empty gallery shows a friendly empty state.
  - Test: a new user sees "No photos yet" and a button to take one.
- [x] Email sends the photo (create the email provider account in this phase).
  - Test: the photo arrives in a real inbox.
  - Note: Delivery was verified in Phase 4; email sending now runs through Nodemailer + Gmail SMTP (see V2 task 3.1).

## Phase 5 — Look + errors + accessibility
- [x] Editorial look applied (bold headlines, high contrast).
  - Test: it reads like a magazine, not a generic template.
  - Note: edit screen de-slopped with Inter Tight headlines, Inter body, stronger control contrast, themed pickers, and sticky strip preview.
- [x] No green and no gradients anywhere.
  - Test: a quick pass finds none.
  - Note: code/CSS grep confirms only the banned-list references in docs; no green or gradient values used. (Superseded by the V3 2026-12-25 decision: green + ordinary/editorial gradients are now allowed; neon/glass stay banned — see `docs/ui-tokens.md`.)
- [x] Blocked-camera state is friendly.
  - Test: denying the camera shows a helpful message and retry.
  - Note: denied permission shows the friendly message + Try again; no camera shows "No camera found on this laptop." + Back to home.
- [x] Buttons show loading, disabled, and error states.
  - Test: each state is visible during the right moment.
  - Note: loading spinners + disabled buttons verified for save/email, error messages verified for login/save/email/download, disabled states verified for sticker controls and forms.
- [x] Keyboard + screen-reader basics work.
  - Test: tabbing works and buttons have readable labels.
  - Note: verified keyboard tab order with visible focus outlines, accessible button/link names, and canvas sticker move/delete with arrow/Delete keys.

## Phase 6 — Ship + share
- [x] Deployed to a free host with a shareable link.
  - Test: the link opens on another laptop and runs the booth.
  - Note: live at https://pixora-blush-nine.vercel.app on Vercel production; `/`, `/booth`, `/edit`, `/login`, `/gallery` return 200 and `/api/health` returns `{"database":"ok"}`.
- [ ] First real friend completes the full flow.
  - Test: someone takes 4 shots, adds a sticker, and downloads — without help.

## V2 — Fixes First, Then Features + Email Switch

*(Order matters. Do Fix 1 and Fix 2 before any feature.)*

### Fixes (build these first)
- [x] Fix 1: Saved photos match the live preview (mirror only the photo layer, not frames/stickers/text).
  - Test: raise left hand on front camera — same side in preview AND downloaded file; text/stickers still read forward; rear-camera text stays readable.
  - Note: front-camera shots are mirrored at capture time (preview and photo match); frames, footer text, and stickers draw un-mirrored; rear-facing streams disable preview mirroring. Verified with a fake split-color camera stream (stored shot left/right matched mirrored preview).
- [x] Fix 2: Countdown timer has a transparent background and a dead-centered number.
  - Test: live camera shows behind the number with no black box; number dead-center on phone portrait and laptop wide, no wobble between digits; readable on dark and bright backgrounds.
  - Note: removed black box; centered with full-size grid layer, `line-height: 1`, `tabular-nums`, pointer-events none, plus dark text stroke/shadow. Browser check confirmed transparent background and 0px center offset.

### V2 Features (one at a time, after both fixes pass)
- [x] 2.1 Frame background + border color picker (Border Color = BOTH each slot AND outer edge; presets + custom color wheel).
  - Test: background and border colors change independently; dark backgrounds keep text readable; saved/downloaded colors match exactly.
  - Note: added Background and Border rows with token presets, custom color wheel, and Reset colors; border paints slot outlines + outer edge; footer text auto-contrasts on custom backgrounds; colors flow through preview, download, gallery save, and email.
- [x] 2.2 Monochrome line-art vector stickers (shades, hats, props) with manual drag/resize/rotate.
  - Test: stickers stay sharp in saved/downloaded files; move/resize/rotate/delete work on phone touch and desktop mouse.
  - Note: added Shades, Hats, and Props line-art sticker tabs (13 vector stickers); added size (60–180%) and rotation controls with slider + ±15° buttons, plus Clear all; canvas drag/hit-testing uses each sticker's scale and export draws scaled vectors.
- [x] 2.3 Photo filters (Grayscale, Muted, Warm, Cool, Vivid, Noir, Sepia, Soft Film).
  - Test: filter applies only to the photo layer; preview = saved = downloaded; keeps the filter on mobile Safari.
  - Note: pixel-level filters run on a cached offscreen photo canvas (no `ctx.filter`), so frames/borders/footer/stickers stay untouched and Safari exports keep the look; FilterPicker chips feed preview, download, gallery save, and email through the same renderer.
- [x] 2.4 Manual shot trigger (Shutter button + Spacebar) — fires INSTANTLY, no countdown.
  - Test: 1 click / 1 Spacebar = 1 shot; no page scroll; no hold-to-spam; no shot while typing or in a modal.
  - Note: added "Take 1 shot" shutter button + instant Spacebar trigger with preventDefault, repeat/typing/dialog/button-focus guards, busy lock during flash; desktop-only "Press Space" hint; verified click and Spacebar each add one shot with no countdown.
- [x] 2.5 Prevent duplicate saves (editing a saved photo = a NEW saveable version).
  - Test: 5 rapid Save clicks = exactly 1 entry; a failed save re-enables Save honestly instead of trapping on "Saved".
  - Note: Save button locks via ref + state, shows Saved only for the exact saved snapshot, and becomes "Save new version" after edits; failures unlock with retry copy. API hashes PNG bytes (SHA-256), returns existing photo with `alreadySaved`, deletes duplicate uploads, and relies on unique `(user_id, content_hash)` index applied via `db/schema.sql`.
- [x] 2.6 Download any saved photo from the gallery.
  - Test: download works on PC and phone with a clean filename and includes all applied edits.
  - Note: added auth-checked `/api/photos/[id]/download` streaming attachment with `pixora-strip-YYYYMMDD-HHMMSS.png`; GalleryDownloadButton fetches a blob (no CORS), uses anchor download on desktop/Android and native file share on iOS when supported; loading/error states included.
- [x] 2.7 Homepage header + footer.
  - Menu: Booth (/booth), Saved Photos (/gallery), About/FAQ (/about).
  - Socials: Facebook, Instagram, GitHub, TikTok (real links, aria-labels, `rel="noopener noreferrer"`).
  - Footer: `Pixora © <dynamic year>. All rights reserved.`
  - Test: menu works on laptop and phone; footer shows the 4 real social icons, auto-year, and credits; booth action stays visible without scrolling.
  - Note: added shared slim header (desktop links + 44px mobile Menu toggle) and footer with auto-year 2026 and credit line, plus an honest `/about` FAQ page. Per the owner's instruction, the four social icons are icon-only placeholders (no fake `#` links); paste real profile URLs into `lib/site-config.ts` to turn them into safe external links with `target="_blank"` + `rel="noopener noreferrer"`. Replace `CREDIT_LINE` there with the exact preferred wording when ready.

### Backend / Email Switch
- [x] 3.1 Email delivery uses Nodemailer + Gmail SMTP (personal Gmail + App Password, Node.js runtime, env-only secrets).
  - Test: test email reaches a DIFFERENT address; zero old-provider references remain in code or docs; zero secrets in GitHub.
  - Note: Installed `nodemailer` + `@types/nodemailer`, removed the old provider package, switched `/api/email` to SMTP env vars (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` or alias `SMTP_PASSWORD`, `SMTP_FROM`), and created `.env.example`. The route uses Next.js's default Node.js runtime; Cache Components rejects an explicit `runtime = "nodejs"` export, so it was omitted per the framework docs. SMTP verification passed from the owner's `.env` settings (port 587) and a test email with a PNG attachment was accepted for delivery to a different recipient inbox. Old-provider grep is clean across code and docs; secrets stay only in ignored `.env` files.

## V3 — Fixes, Features & Upgrades

*(Full scope lives in `docs/v3-ideas.md`. Section 6 decisions were answered on 2026-12-25; build one unchecked task at a time after the owner says "BUILD TASK #".)*

### Phase A — Critical Bug Fix
- [x] Fix 3.1: Camera reset bug + rename "Retake" to "Start Over".
  - Test: shoot a full strip, click "Start Over", and the live camera immediately returns on both phone and laptop (repeat 5 times in a row with zero freeze). No leftover photos, stickers, text, or "Saved" lock remain. Leaving the page turns off the webcam light cleanly.
  - Note: renamed the Edit button/component to Start Over / `StartOverButton`; it locks on first click, clears the shot session, and returns to `/booth`. Root cause found: Next.js 16 Cache Components hides pages with Activity and preserves their state, so the old booth page came back frozen/captured; `BoothScreen` and `EditScreen` now key their contents on `useRouter().bfcacheId` (fresh navigation resets, back/forward preserves) and `CameraBooth` resets to idle when hidden. CameraBooth also releases old streams and video objects, ignores overlapping camera starts, listens for ended tracks, re-acquires dead streams, stops the camera on hide/unmount/page hide, and shows the friendly retry notice if the camera stops or unplugs. Verified in a headless Chromium fake-camera run: strip → Start Over 5 times in a row (double-click attempted each time) all returned a live camera; ended-track notice + Try again recovered; leaving the page ended the video track.

### Phase B — Auth, Accounts & Email Verification
*(Safety net: create a `v3` Git branch AND a separate Neon test branch before any database/auth changes.)*

- [x] 3.2 Improved manual registration + login forms with inline validation (First Name, Last Name, Email, Password, Confirm Password on sign-up; accessible labels, show/hide toggles, inline client + server errors, trimmed names, email/password validation, exact password match; login validates required email + password inline too — owner follow-up 2026-12-26).
  - Test: empty names, invalid email, weak password, or mismatched passwords show clear inline errors without wiping typed fields; login shows inline errors for missing/invalid email or missing password without wiping typed fields.
  - Note: added `lib/auth-validation.ts` (trimmed required names, email format, 8+ char password with letter + number, exact confirm match, friendly server-error mapping), reusable `AuthField` + `AuthModeTabs`, and rebuilt `LoginForm` with controlled fields (values preserved on errors and mode switches), First + Last Name sign-up fields sent as the existing auth `name` field ("First Last"), 44px Show/Hide password toggles, inline errors with `aria-invalid`/`aria-describedby`, focus on first invalid field, loading/disabled states, and friendly inline server errors (duplicate email under Email; wrong credentials in the alert box). Verified all empty/invalid/mismatch cases, preserved typed values, toggles, server errors, 390px mobile layout without overflow, and lint/typecheck/build pass. No database schema changes. Owner confirmed the test passed on 2026-12-26.
- [x] 3.3 Email OTP verification before registration succeeds (Nodemailer + Gmail SMTP on Node.js runtime; short-lived single-use 6-digit code stored hashed with expiry in Neon Postgres; Resend Code with cooldown + rate limiting; wrong-attempt cap; abandoned sign-ups don't lock the email).
  - Test: registration emails a real code; account can't log in as verified until the right code is entered; wrong/expired codes fail honestly; resend sends a fresh code and invalidates the old one.
  - Note: built and verified on Neon test branch `v3-3-3-otp-test` first, then applied to production on 2026-12-26; owner confirmed the real-inbox test passed the same day. Added `email_verification_codes` table (`npm run db:migrate`), `/api/otp/start|resend|verify` routes, shared `lib/mailer.ts`, `/verify-code` screen + form, unverified-login notice/link, 10-minute single-use hashed codes, 5-attempt cap, 60s resend cooldown, 5 sends/hour limit, and abandoned unverified account replacement. Production branch has "Require email verification" enabled and its 5 pre-existing accounts were grandfathered `emailVerified = true`; verified locally with 39 API/DB checks + browser UI flows, plus a production auth probe (`token: null`, unverified sign-in 403 `EMAIL_NOT_VERIFIED`). `lint`, `tsc`, and `build` pass.
- [x] 3.4 Google & GitHub OAuth login ("Continue with Google" / "Continue with GitHub"; document callback URLs for `http://localhost` and live `https://`; env-only secrets; safe account-linking/conflict handling).
  - Test: OAuth signs in cleanly on localhost and live site with no leaked keys; re-login doesn't create duplicate users.
  - Note: built `SocialLoginButtons`, `OAuthCallbackHandler`, and `lib/auth/oauth.ts` with loading/disabled/error states, friendly cancelled/conflict/unverified/provider-off messages, safe return path, and inline icon + label alignment on the social buttons. Callback URLs, Neon CLI provider commands, and account-linking rules are documented in `docs/architecture.md`; credentials live on the Neon Auth branch (never in code/Git). Added `https://pixora-blush-nine.vercel.app` to trusted domains on the production and `v3-3-4-oauth-test` branches; verified lint/typecheck/build plus local OAuth/error states, and owner confirmed the test passed on 2026-12-26. GitHub OAuth is now configured on the production branch with the owner's OAuth app (`standard`); Google still uses Neon's shared dev keys until the owner's own Google OAuth app is added before launch.
- [x] 3.5 Forgot account / password flow for manual accounts (Nodemailer Node.js runtime; short-lived single-use hashed reset; email existence check before sending; rate limits; expired/used links fail safely; Google/GitHub-only emails handled).
  - Test: reset email works for manual accounts and old password stops working; second use of the same link fails; unknown email shows "No account found with that email. Check the address or sign up." and no email is sent.
  - Note: built and verified on Neon test branch `v3-3-5-password-reset-test` first, then applied `password_reset_tokens` to production on 2026-12-26. Added `/forgot-password` + `/reset-password` screens, `/api/auth/password-reset/request|confirm` routes, `ForgotPasswordForm` + `ResetPasswordForm`, and a "Forgot password?" link on Log in. Reset tokens are 32-byte random values, stored only as HMAC-SHA256 hashes with a 30-minute expiry, single-use, cleared on success; 60s cooldown + 5 sends/hour per account email. Owner follow-up 2026-12-26 (supersedes the earlier neutral anti-enumeration wording): the request route checks whether the email has an account before reserving/sending; unknown emails return 404 "No account found with that email. Check the address or sign up." and no email is sent. Existing manual accounts get a reset link with the direct notice "We sent a password reset link to your email."; Google/GitHub-only accounts get a helpful sign-in notice email and a matching notice instead of a reset link. Confirm updates the password through Neon Auth, marks the email verified, revokes sessions, and returns to `/login?reset=1&email=…` with the email prefilled and a reset notice. Verified with local SMTP capture on the test branch: full sign-up → reset email link → password reset → old password rejected → new password logs in, reused/expired tokens rejected, unknown-email error, OAuth-only notice, cooldown and hourly limit, plus browser UI checks for both forms; lint, typecheck, and build pass. Owner confirmed the full test passed on 2026-12-26.
- [x] 3.6 Header profile menu, "My Account" page & logout (show the signed-in user's name in the header next to the avatar/initials — owner follow-up 2026-12-26; avatar/initials dropdown with My Account + Logout; Personal Information; profile picture upload to Neon Object Storage with ~2 MB JPEG/PNG/WebP cap; Change Password for manual accounts; OAuth-only accounts show a managed-by-Google/GitHub note — no Set Password flow; keyboard/Escape-closable dropdown).
  - Test: header shows my name beside the profile avatar/initials (email only if no name); dropdown opens/closes via click, tap, Escape; profile picture persists after refresh; password change works and rejects wrong current password; logout ends session cleanly.
  - Note: built and verified on Neon test branch `v3-3-6-account-test` first, then applied `user_profiles` to production on 2026-12-26. Header streams a signed-in profile menu (name/email fallback + photo or initials) with click/tap/Escape/outside-close, My Account + Logout; `/my-account` shows Personal Information, profile picture upload/preview/validation (real JPEG/PNG/WebP magic-byte check, 2 MB cap, stored under `avatars/<userId>/` in Neon Object Storage, signed URL, old file deleted), and Change Password via Neon Auth with inline errors and an OAuth-only managed-by-Google/GitHub note. Logout revokes the session, stops active camera tracks, clears booth session storage, and redirects home. Verified with 33 API/DB checks + 24 headless Chrome checks (including fake-camera logout) on the test branch; lint, typecheck, and build pass. Added no new packages. Owner confirmed the test passed on 2026-12-26.

### Phase C — Booth Experience, Media & Overlays
- [x] 3.7 Informative Spacebar shot cue (styled `Space` keycap badge + "Press Space to take a shot"; updates by booth state; hidden on touch-only mobile; keeps typing/modal/repeat/not-ready guards).
  - Test: desktop cue updates during countdown/blocked states; phones stay uncluttered; Space fires 1 shot without scrolling or firing while typing.
  - Note: added shared `SpaceCue` keycap component (active ink keycap on paper vs calm muted keycap when paused) and state copy for idle, starting, ready, counting, taking a photo, blocked, unavailable, error, and captured; hidden on touch-only screens via the existing desktop-only CSS media query. Verified in headless Chromium: desktop cue text/style changes in idle, ready, counting, and blocked states; touch-emulated mobile hides it (`display: none`); Space takes exactly 1 shot with no page scroll; typing, modal, and key-repeat guards still block shots; countdown still completes to `/edit`. Lint, typecheck, and build pass. Owner confirmed the test passed on 2026-12-26.
- [x] 3.8 Timer & capture sound effects (subtle countdown tick + shutter sound; Sound On / Mute toggle remembered; unlock audio after first click/tap; local audio or Web Audio only).
  - Test: ticks play per countdown number, shutter plays on capture, Mute silences both immediately, refresh remembers choice.
  - Note: added `lib/booth-sound.ts` (Web Audio API synthesis only — subtle 3-2-1 tick + crisp two-part shutter click, no audio files or packages) and `SoundToggle` above the camera card (44px secondary button with speaker/slashed-speaker icon + "Sound On" / "Muted"). Choice is saved in `localStorage` (`pixora.booth-sound-muted`), audio unlocks on the first click/tap or keypress, and Mute sets gain to 0 and suspends the audio context immediately. Verified in headless Chromium with a fake camera (17/17 checks): first click unlocks a running context, countdown ticks schedule once for 3, 2, and 1, shutter plays on countdown capture and "Take 1 shot", Mute blocks ticks/shutter immediately and suspends audio, unmute resumes on the next tick/capture, refresh remembers both Muted and Sound On, zero console errors; lint, typecheck, and build pass. Owner confirmed the test passed on 2026-12-26.
- [x] 3.9 Photo strip printing animation (strip slides down out of a photobooth slot; respects `prefers-reduced-motion`; ~1–2s and skippable; never clips/distorts exported PNG).
  - Test: finishing a strip slides smoothly out; download stays crisp/full-size; reduced-motion disables the slide.
  - Note: added `StripPrintSlot` on Edit — an ink print-slot bar with a `PRINT` label and `Skip animation` control above the strip preview. The paper strip slides down from behind the slot lip in 2.4s, and the animation only transforms the outer preview wrapper so the 600×1664 preview canvas and PNG export stay untouched. `prefers-reduced-motion` renders the full strip immediately with no slide or skip control. Verified in headless Chromium: strip moved downward during printing, Skip finished it instantly, natural finish took ~2.4s, downloaded PNG was 600×1664 with a clean `pixora-strip-….png` filename, reduced-motion was static, zero console errors; lint, typecheck, and build pass. Follow-up (owner request): while printing, the Edit screen shows only the centered print slot — page intro, Download/account controls, helper text, and all pickers stay hidden until the slide finishes or is skipped, then reveal with a 420ms staggered fade-up (60ms steps across intro, left actions, picker sections, and bottom actions) while the preview glides smoothly from center into its left column (same preview canvas node kept, no remount/flicker); reduced-motion shows the full editor immediately with no motion. Re-verified in headless Chromium at desktop and 390px mobile with skip, natural finish, and emulated reduced motion; zero console errors, lint/typecheck/build pass. Owner confirmed the visual test passed on 2026-12-26.
- [x] 3.10 Editable text overlay tool (place custom text; drag on desktop + touch; curated color swatches + optional picker; readable font pack; edit/delete/clear + length cap; un-mirrored; wait for `document.fonts.ready` before export).
  - Test: add, drag to corner, change font/color, download — PNG matches position, font, and color sharply.
  - Note: added `lib/text-overlays.ts` (up to 5 text layers, 40-character cap, fit-to-strip sizing, token fonts Poster/Clean/Mono, 6 token color swatches + custom picker, measured clamping so text never clips off the strip, un-mirrored drawing, and `document.fonts.load` + `document.fonts.ready` before rendering) and `components/text-picker.tsx` under a new "05 · Text" Edit section. `PhotoStrip` supports selecting, mouse/touch dragging, arrow-key nudging, and Delete for both text and stickers; `renderStrip`/`renderStripBlob` feed preview, download, gallery save, and email identically (selection box is preview-only). Verified in headless Chromium: add/edit/40-char cap, drag to corner, font+color change, delete, clear all, touch drag on mobile, downloaded 600×1664 PNG matched preview pixel-for-pixel (0 differing pixels), clamped text stayed inside the strip (max x 584 ≤ 588), zero console errors; lint, typecheck, and build pass. Owner confirmed the test passed on 2026-12-26.
- [x] 3.11 Share to Instagram flow (mobile: native Web Share API with final image file; desktop/unsupported: calm helper modal with Download + Copy Caption + short steps).
  - Test: phone share sheet opens with finished image; desktop modal downloads exact image with zero broken buttons.
  - Note: added `lib/instagram-share.ts`, `components/instagram-share-button.tsx`, and `components/instagram-share-modal.tsx`; Edit now shows a secondary "Share to Instagram" button under Download strip. Supported phones share the final 600×1664 PNG through `navigator.share({ files: [file] })` (pre-rendered 350ms after edits settle so the tap fires inside the user gesture); desktop/unsupported browsers open a portal helper dialog with an honest intro, strip preview, 3 short steps, 1-click Download of the same rendered PNG (`downloadBlobAsFile`), Copy caption with clipboard fallback, focus trap/return, and Escape/X/backdrop close. Native cancel stays calm; a native share failure falls back to the helper modal with a short notice. Verified in headless Chromium at 1440×900 and 390×844: modal download was byte-identical to Download strip, caption copied, all close paths + focus restored, mobile emulation received a 600×1664 PNG file and stayed modal-free, cancel calm, failure fallback fit the viewport, zero unexpected console errors; lint, typecheck, and build pass.

### Phase D — Redesign & Frames *(decisions recorded in `docs/v3-ideas.md` Section 6)*
- [x] 3.12 Whole website redesign (fix "looks too plain"; retro mall photo booth visual direction, light theme only; homepage opens with short hero + booth action visible without scrolling; top nav stays Booth / Saved Photos / About-FAQ + profile menu when logged in; green + ordinary/editorial gradients allowed, neon/glass still banned; update `docs/ui-tokens.md` with retro booth palette before screens).
  - Test: homepage reads as a retro mall booth, booth action is immediately visible without scrolling, nav links work on laptop and phone, no banned neon/glass looks.
  - Note: added retro booth tokens (booth-green, mint, cream, editorial gradient, accessible vermilion accent #D93A2B) to `docs/ui-tokens.md`; rebuilt the header/footer, homepage hero with `BoothPoster`, facts band and how-it-works steps, and restyled Booth/Edit/Gallery/Login/About with shared `PageIntro`, crisp ink rules, mono section labels, hard-shadow primary buttons, and mint/cream panels. Header brand is now the text-only PIXORA wordmark (green P badge removed per follow-up). Verified CTA above the fold at 1440x900 and 390x844, desktop nav clicks, phone Menu open/close, no horizontal overflow on all mobile routes, and lint/typecheck/build pass; no neon/glass styles. Profile menu remains for task 3.6.
- [x] 3.13 More flat 2D frames (data-driven layered Frame Template Engine with JSON schema, SVG clipPaths + layered images; 8+ new frames from prompt in `docs/v3-ideas.md` Section 6B; 4-shot vertical strip layout only + 9:16 Instagram Story canvas option; mix of recolorable and fixed-art frames; patterns + date/custom text borders; `/public/frames/{category}/` drop-in support).
  - Test: new frames render with organic slot shapes and crisp overlays, previews show photo placeholders, background/border picker works on recolorable frames, saved/downloaded strip matches preview including 9:16 option.
  - Note: added data-driven `lib/frame-templates/` engine (JSON schema + `frame-templates.json`, Path2D clip shapes rect/arch/oval/circle/heart/scalloped/torn-edge, layered background/foreground art, preset Google-font text layers, image URL backgrounds/overlays) and 12 new frames in 4 categories: Newspaper (The Daily Us, The Daily Crush, The Angie Times, The North Pole Post), Patterns (Denim Stars, Painterly Meadow, Watercolor Checker — recolorable), Scrapbook (Craft Paper Scrapbook — recolorable, Pink Envelope), Christmas (Snowy Village, Gingerbread & Gingham, Fawn Toile). Edit now shows category pills with icons + counts, tall cards with white photo placeholders, a `4-cut strip / Story 9:16` toggle (600×1664 or 720×1280), a fixed-art note instead of color rows on fixed frames, and `Show date on border` + `Border text` (26-char cap) controls. Border patterns (rule/stitch/checker/gingham/stripes/candy/dots/plaid) and repeated text borders are supported. Drop-in support: `public/frames/{category}/` folders + `public/frames/manifest.json` with README. Preview, download, gallery save, email, and Instagram share all receive the format/date/border-text options. Verified in headless Chromium: all 12 previews render with zero console errors; recolorable background/border changes alter the preview; story canvas is 720×1280; border text and date toggle update live; fixed frame shows note; legacy frames also render in story mode; downloaded 9:16 PNG pixel checksum matched the preview exactly; a temporary drop-in template loaded and rendered (then removed). Lint, typecheck, and build pass. Owner confirmed the test passed on 2026-12-26.

### Phase E — SEO & Branded 404 Page
- [x] 3.14 SEO-friendly setup (unique titles, meta descriptions, canonical URLs, Open Graph tags + share image, `robots.txt` + `sitemap.xml`, one clear `<h1>` per page, descriptive `alt` text, `noindex` on login/register/verify-code/forgot-password/my-account).
  - Test: public pages show unique title/description/OG tags; `sitemap.xml` and `robots.txt` load; auth pages carry `noindex`.
  - Note: added `lib/seo.ts` (`getSiteUrl` reads `NEXT_PUBLIC_APP_URL` or falls back to the live site; `createPageMetadata` builds unique title, description, canonical, Open Graph, and Twitter tags; `createNoIndexMetadata` emits `noindex, follow`). Root layout sets `metadataBase`; public pages `/`, `/booth`, `/edit`, `/about` have unique metadata and generated 1200×630 share images (`app/opengraph-image.tsx` + `app/twitter-image.tsx` using built-in `next/og`, no new package); `/login` (also sign-up, so no separate `/register` route), `/verify-code`, `/forgot-password`, `/reset-password`, `/my-account`, and `/gallery` carry `noindex`. Added `app/robots.ts` (allows site, disallows `/api/`, lists sitemap) and `app/sitemap.ts` (public pages). `/edit` now renders its `PageIntro` in the server HTML while shots load (one `<h1>` per page); gallery thumbnail alt text includes the caption. Verified on a production build with all 10 routes fetched: unique titles/descriptions, canonical URLs, complete OG/Twitter tags with share image URLs, one `<h1>` each, `noindex` on auth/private pages, `/robots.txt`, `/sitemap.xml`, `/opengraph-image`, and `/twitter-image` all return 200; lint, typecheck, and build pass. Owner confirmed the test passed on 2026-12-26.
- [x] 3.15 Custom 404 Not Found page (matches redesigned header, footer, colors, typography; plain-English message; one primary button back to booth; zero dead links; real 404 HTTP status).
  - Test: visiting a made-up URL shows the styled 404 page with status 404, and the button returns to the working app.
  - Note: added root `app/not-found.tsx` (Server Component) rendered inside the shared layout, so it keeps the PIXORA header, nav, footer, retro booth tokens, and auto-year. It uses `PageIntro` (`404 · Not found` kicker, single `<h1>` "We couldn't find that page.", friendly plain-English line) and one vermilion primary button "Back to the booth" linking to `/booth`; title is "Page Not Found | Pixora" and Next injects the `noindex` meta automatically. Verified on a production build with plain HTTP fetches and Playwright at 1440×900 and 390×844: `/this-does-not-exist`, `/booth/not-a-real-page`, and `/a/b/c` all return HTTP 404, show one `<h1>`, header/footer, no dead `#` links, no horizontal overflow, a 44px-tall primary button that navigates to `/booth`, and the footer shows 2026; no unexpected console errors (only the expected 404 document response). Lint, typecheck, and build pass. Owner confirmed the test passed on 2026-12-26.

### Phase F — Follow-Up Requests (queued 2026-12-26)
*(Header profile name is folded into task 3.6; login + register field validation is folded into task 3.2. New items below are 3.16–3.18.)*

- [x] 3.16 Delete saved photos from the gallery (clear Delete action on each saved strip, confirmation step, auth-checked API removes only the signed-in user's own database row and stored image, loading/error states, list updates without a full reload).
  - Test: deleting a photo removes it after refresh; cancelling keeps it; another user's photo cannot be deleted; deleting the last photo shows the friendly "No photos yet" empty state; a failed delete shows a friendly error and leaves the photo in place.
  - Note: added `DELETE /api/photos/[id]` (session required, UUID check, own-row-only lookup/delete, removes the stored image first then the database row), `GalleryPhotoList` + `GalleryPhotoCard` with "Delete this photo?" confirmation, Keep photo / Delete buttons, Escape + cancel focus return, Deleting… loading lock, friendly retry error, and local card removal that shows the "No photos yet." empty state after the last delete. Verified in headless Chromium: unauthorized DELETE returns 401; Delete opens confirmation, Keep photo cancels with no request, Escape cancels, failed delete keeps the card and shows the friendly error, successful delete shows loading/disabled then removes the card without reload, last delete shows the empty state; lint, typecheck, and build pass. Ownership is enforced by `WHERE id = $1 AND user_id = $2` on both the lookup and delete queries. Owner confirmed the test passed on 2026-12-26. Follow-up (owner request 2026-12-26): replaced the inline confirmation panel with `DeletePhotoModal`, a centered modal matching the Instagram share modal (portal, dim ink backdrop, 2px ink dialog, hard mint shadow, focus trap with Keep photo focused first, Escape/backdrop close, body scroll lock, focus return, friendly error inside modal, Delete locked/Deleting… mid-request); verified with 31 headless Chromium checks (modal overlay, focus trap, Escape/backdrop close, focus return, scroll lock, failure, loading lock, success, empty state); lint, typecheck, and build pass. Follow-up (owner request 2026-12-26): removed the duplicate "Signed in as …" and Logout banner from `/gallery` since the header profile menu already shows the account and Logout; the photo grid now sits directly under the page intro.
- [x] 3.17 FAQ page cleanup (remove the "Back to home" and "Open the booth" buttons from `/about`; header nav remains the way back).
  - Test: `/about` shows the FAQ with neither button, and the header nav links still work on laptop and phone.
  - Note: removed both bottom buttons and their unused imports from `app/about/page.tsx`; the intro, FAQ list, header nav, and footer are unchanged. Verified in headless Chromium at desktop and 390px mobile: neither button renders, the header nav links still navigate, and footer has no credit line; lint, typecheck, and build pass. Owner confirmed the test passed on 2026-12-26.
- [x] 3.18 Footer cleanup (remove the "Created by ralphreevencarandang" credit line from the footer; keep the PIXORA wordmark, copyright year, and social icons).
  - Test: footer shows only the PIXORA brand, copyright year, and social icons — no creator credit text.
  - Note: removed the credit line paragraph from `components/site-footer.tsx` and the unused `CREDIT_LINE` constant from `lib/site-config.ts`; brand, auto-year copyright, and social icons remain. Verified in headless Chromium: footer shows only PIXORA, the auto-updating year, and 4 social icons; lint, typecheck, and build pass. Owner confirmed the test passed on 2026-12-26.
- [x] 3.19 Website favicon update (replace the default Next.js icon with the retro instant-camera mark for browser tabs, bookmarks, and phone home screens; transparent-background follow-up 2026-12-27).
  - Test: the browser tab shows the retro camera icon with no white/cream background box — just the dark camera, vermilion front, and white pill button on a transparent background — and `/favicon.ico`, `/icon.png`, `/apple-icon.png` all load with status 200.
  - Note: generated from the owner's `pixora v2 icon.jpeg` (2048×2048) with built-in Windows System.Drawing — no new packages and no code edits. Replaced `app/favicon.ico` with a multi-size 16/32/48 ICO (PNG entries) and added `app/icon.png` (512×512) and `app/apple-icon.png` (180×180); Next.js auto-detects them and emits three `<link>` tags. Owner follow-up 2026-12-27: removed the cream tile + white corners by flood-filling the background to transparent from a 2048px master, with luminance-based alpha on the silhouette edge and ink-colored transparent pixels so no light halo shows on dark tabs (the enclosed cream pill stays opaque because it is sealed inside the dark camera body). `app/favicon.ico` and `app/icon.png` are transparent; `app/apple-icon.png` stays opaque full-bleed cream (`#F9F6F1`) because iOS fills transparent home-screen icons with black. Verified on a production build: `/favicon.ico` (200, `image/x-icon`, 4701 bytes, 16/32/48 entries), `/icon.png` (200, `image/png`, 512×512, corner alpha 0), `/apple-icon.png` (200, `image/png`, 180×180, opaque cream corners), HTML head contains `icon` + `apple-touch-icon` links; dark-background preview shows clean edges. Lint, typecheck, and build pass. Owner confirmed the test passed on 2026-12-27.

## V4 — Mobile-First Overhaul (Draft)

*(Full scope lives in `docs/v4-ideas.md`. Planning only — do NOT build until the owner says "BUILD TASK #4.X". Safety net: `v4` Git branch created 2026-12-27; no Neon branch is needed unless implementation discovers a database change. Confirmed 2026-12-27: keep the classic 4-cut vertical strip alongside the four new layouts; adapt themed frames to every layout; corner handles + two-finger pinch; keep old gallery PNGs and fix display ratio.)*

- [x] 4.1 Remove Instagram layout selection (remove the 9:16 Story layout picker/default/preview/export and `docs/ui-registry.md` references; keep the separate "Share to Instagram" button).
  - Test: opening the app shows zero Instagram layout option in the picker or export screen, zero dead references in the console or UI, and "Share to Instagram" still works.
  - Note: removed the Story 9:16 canvas option end to end. Deleted the `CanvasFormatToggle` picker component and its row from `docs/ui-registry.md`; `/edit` now goes straight from "Choose a frame." copy to the frame cards. Dropped `CanvasFormat` / `canvasFormat` from preview, download, gallery save, email, and Instagram share props, and removed the Story layout plus 720×1280 format from `lib/stitch-strip.ts`, `lib/frame-templates/patterns.ts`, and `lib/frame-templates/engine.ts` (template slots always use the 4-cut strip layout). Updated `docs/architecture.md`. Kept the separate "Share to Instagram" button and helper modal unchanged. Verified in headless Chromium at 1440×900: zero Story/9:16/canvas-size controls or copy on `/edit`, preview canvas is 600×1664, Share to Instagram opens its helper modal with a 600×1664 preview, downloaded PNG is 600×1664 with a `pixora-strip-YYYYMMDD-HHMMSS.png` filename, zero console errors; lint, typecheck, and build pass. Owner confirmed the test passed on 2026-12-27.
- [ ] 4.2 Multi-layout support + "Choose Layout First" flow (Single Picture, 2-Cut Horizontal, 2-Cut Vertical, 4-Cut 2x2 Grid, plus the kept classic 4-cut vertical strip; layout picker appears first with no camera auto-open).
  - Test: landing on `/booth` shows the layout picker with zero camera permission popup; each layout opens a properly framed camera, captures the exact shot count, and exports the matching PNG; camera light stays off on the picker and stops on route change or Logout; changing layout mid-session warns before discarding photos.
- [ ] 4.3 Zero stretched pictures on mobile in live preview and export (natural aspect ratio center-crop using `videoWidth`/`videoHeight`; mirror rules preserved; gallery cards preserve old PNG ratios).
  - Test: a round object stays round in portrait and landscape in the live preview, every layout slot, saved gallery, and downloaded PNG.
- [ ] 4.4 Mobile-first responsive layout across screen sizes (`100dvh`, safe-area padding, no horizontal overflow, 44px tap targets, phone-accessible menu/profile/logout, Spacebar cue hidden on touch-only screens).
  - Test: at `320px`, `375px`, `430px`, `768px`, `1024px`, `1440px`, and on a real phone there is zero horizontal scrolling, no cut-off buttons, and the shutter/primary action stays reachable.
- [ ] 4.5 Touch-friendly drag, resize & rotate for stickers, text, and attachments (Pointer Events, `touch-action: none`, 44px corner handles, two-finger pinch-to-resize, normalized 0–1 coordinates, handles never exported).
  - Test: on a real phone, drag sticker/text without page scroll, resize via corner handle and pinch, rotate, delete, download; PNG matches preview with no selection handles baked in.
- [ ] 4.6 Easy, uncluttered mobile strip editor UX (live preview stays visible; single tabbed bottom toolbar Frame/Filter/Stickers/Text/Layout; sticky safe-area action bar Start Over/Save/Download/Share; desktop side-by-side workspace; 16px inputs; snap-scroll swatch rows; confirm before wiping heavily edited strip).
  - Test: on a `375px` phone, change frame color, filter, add sticker, type custom text without iOS zoom, drag/resize, and Save/Download while seeing live updates; desktop shows a side-by-side workspace; no overflow or box soup.

## Future (NOT now)
Phone-first, desktop app, QR code, printing, AI filters.
