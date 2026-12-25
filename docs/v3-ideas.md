# V3 Ideas, Fixes & Upgrades (`docs/v3-ideas.md`)

Status: **Draft Planning File** (do NOT build anything until approved and moved into `docs/progress-tracker.md`).
Safety Net Required Before Coding: Create a **`v3` Git branch** AND a separate **Neon test branch** before running any database or auth changes.

---

## 1. Phase A — Critical Bug Fix First (Complete BEFORE New Features)

### Fix 3.1: Camera Reset Bug + Rename "Retake" to "Start Over"
- **Problem:** Clicking "Retake" currently breaks or leaves the camera dead/frozen.
- **Goal:** Rename **"Retake"** to **"Start Over"** everywhere in the app and `docs/ui-registry.md`, and make resetting reliably bring the live camera back every single time.
- **Watch-outs for the AI agent:**
  - Inspect and restart/re-acquire the camera stream if video tracks ended or stopped.
  - Clear all captured photos, strip preview, countdown state, stickers, text overlays, and save locks cleanly.
  - Ignore rapid double-clicks during reset so tracks don't collide.
  - Turn off the camera indicator light cleanly when leaving the page.
  - If the camera was blocked or unplugged, show a friendly retry state instead of a blank box.
- **How I know it worked:**
  - Shoot a full strip, click **"Start Over"**, and the live camera immediately returns on both phone and laptop (repeat 5 times in a row with zero freeze).
  - No leftover photos, stickers, text, or `"Saved"` lock remain from the previous session.
  - Leaving the page turns off the webcam light cleanly.

---

## 2. Phase B — Auth, Accounts & Email Verification (Requires Git + Neon Branch)

### Feature 3.2: Improved Manual Registration Form
- **Goal:** Upgrade the sign-up form with **First Name**, **Last Name**, **Email**, **Password**, and **Confirm Password**.
- **Rules & edge cases:**
  - Accessible labels, show/hide password toggles, and inline error messages on BOTH client and server.
  - Trim spaces from names, validate email format, enforce password rules, and require exact Password / Confirm Password match.
- **How I know it worked:**
  - Submitting empty names, invalid email, weak password, or mismatched passwords shows clear inline errors without wiping the fields I already typed.

### Feature 3.3: Email OTP Verification Before Registration Succeeds
- **Goal:** Manual sign-ups must validate a one-time code sent to their email via **Nodemailer** (Gmail SMTP, **Node.js runtime** — NOT Edge) before the account is marked verified/complete.
- **Security & edge cases:**
  - Generate a short-lived, single-use numeric code (e.g., 6 digits).
  - Store only a **hashed** code + expiry timestamp in Neon Postgres (never store raw codes).
  - Include a **Resend Code** button with cooldown and rate limiting.
  - Cap wrong attempts to block brute-force guessing.
  - Handle abandoned/unverified sign-ups gracefully so the same email isn't permanently locked out.
- **How I know it worked:**
  - Registering sends a real code to my inbox; the account cannot log in as verified until I enter the right code.
  - Wrong or expired codes show an honest error and block verification.
  - Resend sends a fresh code and invalidates the old one.

### Feature 3.4: Google (Gmail) & GitHub OAuth Login
- **Goal:** Add **"Continue with Google"** and **"Continue with GitHub"** login buttons.
- **Watch-outs for the AI agent:**
  - Document exact callback/redirect URLs for BOTH `http://localhost` and the live `https://` site.
  - Store OAuth Client IDs and Secrets strictly in `.env.local` and host environment variables — never in code or Git.
  - Define safe **account-linking / conflict handling** if someone manually registered with an email and later clicks Google/GitHub with that same email.
- **How I know it worked:**
  - Clicking Google or GitHub signs me in cleanly on localhost (and later on the live `https://` URL) with zero leaked keys in GitHub.
  - Re-logging in with the same account does not create duplicate users.

### Feature 3.5: Forgot Account / Forgot Password Flow (Manual Login)
- **Goal:** Add a **"Forgot Password?"** page and flow for manual email/password accounts using **Nodemailer** (Node.js runtime).
- **Security & edge cases:**
  - Send a short-lived, single-use, hashed reset link or code.
  - **Anti-enumeration rule:** Always show the same neutral confirmation message (*"If an account exists for that email, we sent instructions"*) so strangers cannot guess registered emails.
  - Rate-limit repeat requests, handle expired/used links gracefully, validate New Password + Confirm Password, and handle Google/GitHub-only emails cleanly.
- **How I know it worked:**
  - Requesting a reset sends an email to a manual account; resetting lets me log in with the new password and stops the old password from working.
  - Clicking the same reset link a second time fails safely as expired/used.
  - Trying an unregistered email shows the exact same neutral confirmation message.

### Feature 3.6: Header Profile Menu, "My Account" Page & Logout
- **Goal:** When logged in, show the user's profile picture (or initials fallback) in the header with a dropdown menu containing:
  1. **My Account**
  2. **Logout** (revokes session, stops camera if active, clears client state)
- **My Account page sections:**
  - **Personal Information:** First Name, Last Name, Email, and sign-in method (`Email`, `Google`, or `GitHub`).
  - **Update Profile Picture:** File type & size validation, live preview, fallback initials, and honest storage check (confirm where files live and stay inside free-tier limits before choosing a backend).
  - **Change Password:** Manual accounts enter Current Password + New Password + Confirm New Password. OAuth-only accounts see a clear note explaining login is managed by Google/GitHub (unless I approve adding "Set Password").
- **UI & accessibility:** Keyboard/Escape-closable dropdown, tap-friendly on phones, zero dead links when logged out.
- **How I know it worked:**
  - Dropdown opens/closes cleanly via click, tap, and `Escape`.
  - Updating my profile picture persists after refreshing the page.
  - Changing my password updates login immediately and rejects a wrong current password.
  - Logging out removes session access and redirects cleanly.

---

## 3. Phase C — Booth Experience, Media & Overlays

### Feature 3.7: Informative Spacebar Shot Cue
- **Goal:** Turn the Spacebar shortcut into a clear, helpful cue on desktop (e.g., styled `Space` keycap badge + `"Press Space to take a shot"`).
- **Watch-outs for the AI agent:**
  - Update the hint text by booth state (ready, counting down, camera off/blocked).
  - Hide on touch-only mobile screens.
  - Keep Spacebar guards: ignore when typing in inputs/textareas, when modals/menus are open, on key hold (`e.repeat`), or when camera isn't ready; prevent page scroll and double-firing.
- **How I know it worked:**
  - Desktop clearly shows the `Space` cue that updates during countdown/blocked states; phones stay uncluttered without it.
  - Pressing Space fires 1 shot without scrolling the page or firing while typing in a form.

### Feature 3.8: Timer & Capture Sound Effects
- **Goal:** Add a subtle **tick sound** on each countdown step and a crisp **shutter capture sound** when snapping a photo.
- **Watch-outs for the AI agent:**
  - Add a clear **Sound On / Mute** toggle and remember the user's choice.
  - Unlock audio safely after the first user click/tap (respect browser autoplay rules) and fail silently if blocked.
  - Use lightweight local audio or Web Audio API synthesis (zero external hotlinks).
- **How I know it worked:**
  - Countdown ticks play on each number, shutter click plays on capture, Mute silences both immediately, and refreshing remembers my Mute setting.

### Feature 3.9: Photo Strip Printing Animation
- **Goal:** After finishing a strip, play a smooth **strip-dispensing animation** (like a photo strip sliding downward out of a physical photobooth slot).
- **Watch-outs for the AI agent:**
  - Respect `prefers-reduced-motion` (skip/simplify animation when enabled).
  - Keep it short (~1–2 seconds) and skippable so Save/Download/Share never feel trapped.
  - Animation is strictly visual on screen — NEVER distort or clip the exported PNG file.
- **How I know it worked:**
  - Completing a strip slides it smoothly out of a slot; downloaded image stays crisp and full-size; reduced-motion setting disables the slide smoothly.

### Feature 3.10: Editable Text Overlay Tool (Move, Color, Font)
- **Goal:** Let users place custom text onto the photo/strip, **drag to move** it, **change color** (curated swatches + optional custom picker), and **change font** (curated readable font pack).
- **Watch-outs for the AI agent:**
  - Smooth drag on BOTH desktop mouse and mobile touchscreens.
  - Include edit, delete, and clear controls plus a sensible character-length cap.
  - Keep text **un-mirrored** regardless of front camera flip.
  - Wait for fonts to load (`document.fonts.ready`) before canvas export so live preview and downloaded image match identically.
- **How I know it worked:**
  - Add text, drag it to a corner, change its font and color, download the strip — the saved PNG matches position, font, and color sharply.

### Feature 3.11: Share to Instagram Flow
- **Goal:** Let users share their finished photo/strip to Instagram cleanly without faking impossible silent auto-posting.
- **Two-path web behavior:**
  - **Mobile (supported browsers):** Trigger native Web Share API (`navigator.share`) with the final image file so the user picks Instagram from their phone share sheet.
  - **Desktop / unsupported browsers:** Open a calm helper modal with 1-click **Download**, optional **Copy Caption**, and short steps to post on Instagram.
- **How I know it worked:**
  - On a phone, tapping **Share to Instagram** opens the native share sheet with the finished image (including frame colors, filter, stickers, and text).
  - On desktop, the modal downloads the exact image cleanly with zero dead/broken buttons.

---

## 4. Phase D — Gated Work (**STOP — DO NOT START UNTIL I ANSWER**)

### Feature 3.12: Whole Website Redesign *(Waiting on My Answers)*
- Status: **BLOCKED** — AI agent must NOT invent a new visual style or rewrite layouts yet.
- Pending answers from me (see Section 6 below): biggest pain points, real-world visual vibe, light/dark mode, homepage opening layout, banned colors/looks, and final top-nav items.

### Feature 3.13: More Flat 2D Frames *(Waiting on My Frame Prompt & Details)*
- Status: **BLOCKED** — AI agent must NOT generate or add frames yet.
- Pending from me (see Section 6 below): my **ready frame prompt**, batch count, target strip layouts, recolorability rules, border text/watermark rules, and optional Instagram Story (9:16) framing.

---

## 5. Phase E — SEO & Branded 404 Page

### Feature 3.14: SEO-Friendly Setup
- **Goal:** Clean search & social-share foundations across public pages:
  - Unique page `<title>` tags, meta descriptions, and canonical URLs.
  - Open Graph / social preview tags + share image.
  - `robots.txt` and `sitemap.xml`.
  - Proper semantic heading hierarchy (one clear `<h1>` per page) and descriptive `alt` text on images.
  - Add `noindex` on private/auth pages (`login`, `register`, `verify-code`, `forgot-password`, `my-account`).
- **How I know it worked:**
  - Inspecting page source / dev tools shows unique title, description, and OG preview tags on public pages, `sitemap.xml` and `robots.txt` load cleanly, and auth pages carry `noindex`.

### Feature 3.15: Custom 404 Not Found Page
- **Goal:** Branded 404 page matching the redesigned site's exact header, footer, colors, and typography.
- **Rules:** Plain-English message, one clear primary button back to the photobooth, zero dead links, zero AI slop, and returns an actual **404 HTTP status code**.
- **How I know it worked:**
  - Visiting a made-up URL like `/this-does-not-exist` displays the styled 404 page, returns status 404, and clicking the button takes me straight back to the working app.

---

## 6. Open Decisions Needed Before Moving Into `docs/progress-tracker.md`

*(Waiting on owner answers — TBD for now.)*

### A. Whole Website Redesign
- **Biggest current complaint:** `TBD`
- **Real-world visual direction:** `TBD` *(e.g., clean studio camera / retro mall booth / bold editorial / soft pastel / reference image)*
- **Light / Dark / Toggle:** `TBD`
- **Homepage opening layout:** `TBD` *(booth first / short hero + booth / pick frame first)*
- **Banned colors / looks:** `TBD`
- **Top nav menu items:** `TBD`

### B. Flat 2D Frames
- **My ready frame prompt:** `TBD — PASTE HERE`
- **Number of new frames in V3 batch:** `TBD`
- **Supported layouts:** `TBD` *(single / 3- or 4-shot vertical strip / 2x2 grid / mix)*
- **Recolorable with Background/Border picker?:** `TBD` *(yes / fixed art / mix)*
- **Border content:** `TBD` *(patterns only / date + custom text / watermark text)*
- **Include 9:16 Instagram Story canvas option?:** `TBD`

### C. Auth & Media Decisions
- **Profile picture storage location:** `TBD` *(confirm free-tier storage & size cap before coding)*
- **OAuth-only accounts "Set Password" option?:** `TBD` *(explain OAuth-only vs. let them add a manual password later)*

---

## 7. Anti-AI-Slop UI Reminders (Applies to All V3 Changes)
- Obey `docs/ui-tokens.md` and `docs/ui-rules.md` strictly (no purple/neon glowing gradients, no card-inside-a-card box soup, no fake stats/testimonials, no buzzword copy, no decorative emoji spam on UI controls).
- Reuse existing components tracked in `docs/ui-registry.md` — no duplicate button variants.

---

## 8. V4 Parking Lot (Do NOT Build in V3)
- [ ] Optional items moved out during V3 scoping
