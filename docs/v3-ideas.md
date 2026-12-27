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

### Feature 3.2: Improved Manual Registration & Login Forms
- **Status:** DONE — built 2026-12-26 (see `docs/progress-tracker.md`).
- **Goal:** Upgrade the sign-up form with **First Name**, **Last Name**, **Email**, **Password**, and **Confirm Password**, and add clear inline field validation to the **login** form too (owner follow-up 2026-12-26).
- **Rules & edge cases:**
  - Accessible labels, show/hide password toggles, and inline error messages on BOTH client and server.
  - Trim spaces from names, validate email format, enforce password rules, and require exact Password / Confirm Password match.
  - Login validates required email format and required password with friendly inline messages, without wiping typed fields.
- **How I know it worked:**
  - Submitting empty names, invalid email, weak password, or mismatched passwords shows clear inline errors without wiping the fields I already typed.
  - Logging in with a missing/invalid email or empty password shows clear inline errors without wiping typed fields.

### Feature 3.3: Email OTP Verification Before Registration Succeeds
- **Status:** DONE — built and owner-tested 2026-12-26; applied to the production Neon branch (see `docs/progress-tracker.md`).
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
- **Status:** DONE — built and owner-tested 2026-12-26 (see `docs/progress-tracker.md`).
- **Goal:** Add **"Continue with Google"** and **"Continue with GitHub"** login buttons.
- **Watch-outs for the AI agent:**
  - Document exact callback/redirect URLs for BOTH `http://localhost` and the live `https://` site (see `docs/architecture.md`).
  - Store OAuth Client IDs and Secrets only on the Neon Auth branch (via Neon CLI/Console) — never in code or Git; an ignored local `.env` file is only for running the CLI.
  - Define safe **account-linking / conflict handling** if someone manually registered with an email and later clicks Google/GitHub with that same email.
- **How I know it worked:**
  - Clicking Google or GitHub signs me in cleanly on localhost (and later on the live `https://` URL) with zero leaked keys in GitHub.
  - Re-logging in with the same account does not create duplicate users.

### Feature 3.5: Forgot Account / Forgot Password Flow (Manual Login)
- **Status:** DONE — built and owner-tested 2026-12-26; verified on Neon test branch, table migrated to production; owner follow-up added explicit email-existence check (see `docs/progress-tracker.md`).
- **Goal:** Add a **"Forgot Password?"** page and flow for manual email/password accounts using **Nodemailer** (Node.js runtime).
- **Security & edge cases:**
  - Send a short-lived, single-use, hashed reset link or code.
  - **Email existence check (owner follow-up 2026-12-26):** Check whether the email has an account before sending; unknown emails show a clear error (*"No account found with that email. Check the address or sign up."*) and receive no email. This supersedes the earlier neutral anti-enumeration message.
  - Rate-limit repeat requests, handle expired/used links gracefully, validate New Password + Confirm Password, and handle Google/GitHub-only emails cleanly.
- **How I know it worked:**
  - Requesting a reset sends an email to a manual account; resetting lets me log in with the new password and stops the old password from working.
  - Clicking the same reset link a second time fails safely as expired/used.
  - Trying an unregistered email shows "No account found with that email. Check the address or sign up." and sends no email.

### Feature 3.6: Header Profile Menu, "My Account" Page & Logout
- **Status:** DONE — built 2026-12-26; verified on Neon test branch `v3-3-6-account-test`, `user_profiles` table migrated to production, owner confirmed the test passed on 2026-12-26 (see `docs/progress-tracker.md`).
- **Goal:** When logged in, show the user's name in the header next to their profile picture (or initials fallback), with a dropdown menu containing (name display added by owner follow-up 2026-12-26):
  1. **My Account**
  2. **Logout** (revokes session, stops camera if active, clears client state)
- **My Account page sections:**
  - **Personal Information:** First Name, Last Name, Email, and sign-in method (`Email`, `Google`, or `GitHub`).
  - **Update Profile Picture:** File type & size validation, live preview, fallback initials, and honest storage check (confirm where files live and stay inside free-tier limits before choosing a backend).
  - **Change Password:** Manual accounts enter Current Password + New Password + Confirm New Password. OAuth-only accounts see a clear note explaining login is managed by Google/GitHub (unless I approve adding "Set Password").
- **UI & accessibility:** Keyboard/Escape-closable dropdown, tap-friendly on phones, zero dead links when logged out.
- **How I know it worked:**
  - Header shows my name beside the profile avatar/initials (email fallback if no name).
  - Dropdown opens/closes cleanly via click, tap, and `Escape`.
  - Updating my profile picture persists after refreshing the page.
  - Changing my password updates login immediately and rejects a wrong current password.
  - Logging out removes session access and redirects cleanly.

---

## 3. Phase C — Booth Experience, Media & Overlays

### Feature 3.7: Informative Spacebar Shot Cue
- **Status:** DONE — built 2026-12-26 (see `docs/progress-tracker.md`).
- **Goal:** Turn the Spacebar shortcut into a clear, helpful cue on desktop (e.g., styled `Space` keycap badge + `"Press Space to take a shot"`).
- **Watch-outs for the AI agent:**
  - Update the hint text by booth state (ready, counting down, camera off/blocked).
  - Hide on touch-only mobile screens.
  - Keep Spacebar guards: ignore when typing in inputs/textareas, when modals/menus are open, on key hold (`e.repeat`), or when camera isn't ready; prevent page scroll and double-firing.
- **How I know it worked:**
  - Desktop clearly shows the `Space` cue that updates during countdown/blocked states; phones stay uncluttered without it.
  - Pressing Space fires 1 shot without scrolling the page or firing while typing in a form.

### Feature 3.8: Timer & Capture Sound Effects
- **Status:** DONE — built 2026-12-26 (see `docs/progress-tracker.md`).
- **Goal:** Add a subtle **tick sound** on each countdown step and a crisp **shutter capture sound** when snapping a photo.
- **Watch-outs for the AI agent:**
  - Add a clear **Sound On / Mute** toggle and remember the user's choice.
  - Unlock audio safely after the first user click/tap (respect browser autoplay rules) and fail silently if blocked.
  - Use lightweight local audio or Web Audio API synthesis (zero external hotlinks).
- **How I know it worked:**
  - Countdown ticks play on each number, shutter click plays on capture, Mute silences both immediately, and refreshing remembers my Mute setting.

### Feature 3.9: Photo Strip Printing Animation
- **Status:** DONE — built and owner-tested 2026-12-26 (see `docs/progress-tracker.md`).
- **Goal:** After finishing a strip, play a smooth **strip-dispensing animation** (like a photo strip sliding downward out of a physical photobooth slot).
- **Watch-outs for the AI agent:**
  - Respect `prefers-reduced-motion` (skip/simplify animation when enabled).
  - Keep it short and skippable so Save/Download/Share never feel trapped (owner-tuned slide length: 2.4 seconds, slowed from the original 1–2s range).
  - Animation is strictly visual on screen — NEVER distort or clip the exported PNG file.
- **Implemented (2026-12-26):** `StripPrintSlot` on `/edit` adds an ink `PRINT` slot bar and `Skip animation` control. While printing, the Edit screen shows only the centered strip sliding down from the slot, then reveals the page intro, left actions, and picker sections with a 420ms staggered fade-up while the preview glides into its left column; `prefers-reduced-motion` shows the full editor immediately. The preview canvas is untouched, so downloads/saves stay 600×1664.
- **How I know it worked:**
  - Completing a strip slides it smoothly out of a slot; downloaded image stays crisp and full-size; reduced-motion setting disables the slide smoothly.

### Feature 3.10: Editable Text Overlay Tool (Move, Color, Font)
- **Status:** DONE — built and owner-tested 2026-12-26 (see `docs/progress-tracker.md`).
- **Goal:** Let users place custom text onto the photo/strip, **drag to move** it, **change color** (curated swatches + optional custom picker), and **change font** (curated readable font pack).
- **Watch-outs for the AI agent:**
  - Smooth drag on BOTH desktop mouse and mobile touchscreens.
  - Include edit, delete, and clear controls plus a sensible character-length cap.
  - Keep text **un-mirrored** regardless of front camera flip.
  - Wait for fonts to load (`document.fonts.ready`) before canvas export so live preview and downloaded image match identically.
- **How I know it worked:**
  - Add text, drag it to a corner, change its font and color, download the strip — the saved PNG matches position, font, and color sharply.

### Feature 3.11: Share to Instagram Flow
- **Status:** DONE — built 2026-12-26 (see `docs/progress-tracker.md`).
- **Goal:** Let users share their finished photo/strip to Instagram cleanly without faking impossible silent auto-posting.
- **Two-path web behavior:**
  - **Mobile (supported browsers):** Trigger native Web Share API (`navigator.share`) with the final image file so the user picks Instagram from their phone share sheet.
  - **Desktop / unsupported browsers:** Open a calm helper modal with 1-click **Download**, optional **Copy Caption**, and short steps to post on Instagram.
- **How I know it worked:**
  - On a phone, tapping **Share to Instagram** opens the native share sheet with the finished image (including frame colors, filter, stickers, and text).
  - On desktop, the modal downloads the exact image cleanly with zero dead/broken buttons.

---

## 4. Phase D — Redesign & Frames (Decisions Recorded — build only when owner says BUILD TASK #)

### Feature 3.12: Whole Website Redesign
- Status: **DONE** — built on 2026-12-26 (see `docs/progress-tracker.md`). Retro mall booth tokens live in `docs/ui-tokens.md`.
- Direction: fix the "looks too plain" complaint with a **retro mall photo booth** vibe (light theme only), homepage opening with a short hero + the booth action immediately visible, and top nav staying Booth / Saved Photos / About-FAQ (plus profile menu when logged in — profile menu itself stays in task 3.6).
- Color rules updated: green and ordinary/editorial gradients are now allowed; neon/glowing gradients, dark neon, glass blur, fake luxury gold, and generic emoji clip-art stay banned.

### Feature 3.13: More Flat 2D Frames
- Status: **DONE** — built and owner-tested 2026-12-26 (see `docs/progress-tracker.md`).
- Scope: data-driven layered Frame Template Engine (HTML5 Canvas or SVG clipPaths + layered images), 8+ new frames, 4-shot vertical strip layout only, plus a 9:16 Instagram Story canvas option; mix of recolorable and fixed-art frames; borders with patterns + date/custom text; full prompt in Section 6B.
- Implemented: `lib/frame-templates/` engine + JSON templates, 12 new frames across Newspaper, Patterns, Scrapbook, and Christmas; category pill filter with icons/counts; tall previews with white placeholders; 600×1664 strip and 720×1280 Story 9:16 formats; recolorable frames (Watercolor Checker, Craft Paper) vs fixed-art frames; date checkbox + custom border text; drop-in support under `public/frames/{category}/` via `public/frames/manifest.json`; curated Google fonts loaded through `next/font/google` (no new package). The Story 9:16 option was later removed in V4 task 4.1.

---

## 5. Phase E — SEO & Branded 404 Page

### Feature 3.14: SEO-Friendly Setup
- **Status:** DONE — built and owner-tested 2026-12-26 (see `docs/progress-tracker.md`).
- **Goal:** Clean search & social-share foundations across public pages:
  - Unique page `<title>` tags, meta descriptions, and canonical URLs.
  - Open Graph / social preview tags + share image.
  - `robots.txt` and `sitemap.xml`.
  - Proper semantic heading hierarchy (one clear `<h1>` per page) and descriptive `alt` text on images.
  - Add `noindex` on private/auth pages (`login`, `register`, `verify-code`, `forgot-password`, `my-account`).
- **How I know it worked:**
  - Inspecting page source / dev tools shows unique title, description, and OG preview tags on public pages, `sitemap.xml` and `robots.txt` load cleanly, and auth pages carry `noindex`.

### Feature 3.15: Custom 404 Not Found Page
- **Status:** DONE — built and owner-tested 2026-12-26 (see `docs/progress-tracker.md`).
- **Goal:** Branded 404 page matching the redesigned site's exact header, footer, colors, and typography.
- **Rules:** Plain-English message, one clear primary button back to the photobooth, zero dead links, zero AI slop, and returns an actual **404 HTTP status code**.
- **How I know it worked:**
  - Visiting a made-up URL like `/this-does-not-exist` displays the styled 404 page, returns status 404, and clicking the button takes me straight back to the working app.

---

## 5.1 Phase F — Follow-Up Requests (Queued 2026-12-26)

*(Owner follow-ups recorded after the 3.12 redesign. Header profile name is folded into Feature 3.6; login + register field validation is folded into Feature 3.2.)*

### Feature 3.16: Delete Saved Photos From the Gallery
- **Status:** DONE — built and owner-tested 2026-12-26 (see `docs/progress-tracker.md`).
- **Goal:** Let a signed-in user delete one of their saved strips from the Saved Photos page.
- **Rules & edge cases:**
  - Put a clear **Delete** action on every saved photo; ask for confirmation in a centered modal before removing it (owner follow-up 2026-12-26).
  - Use an auth-checked API route that deletes only the signed-in user's own photo row and stored image.
  - Show loading, error, and success states; remove the photo from the grid without a full page reload; show the friendly empty state after the last photo is deleted.
- **How I know it worked:**
  - Deleting a photo removes it from the gallery after refresh; cancelling keeps it.
  - Another user cannot delete my photo.
  - Deleting the last photo shows "No photos yet."; a failed delete shows a friendly error and leaves the photo in place.

### Feature 3.17: FAQ Page Cleanup
- **Status:** DONE — built and owner-tested 2026-12-26 (see `docs/progress-tracker.md`).
- **Goal:** Remove the **"Back to home"** and **"Open the booth"** buttons from the `/about` FAQ page; the header nav remains the way back.
- **Rules & edge cases:**
  - Remove only those buttons; keep the FAQ content, page header, and footer unchanged.
- **How I know it worked:**
  - `/about` shows the FAQ with neither button, and the header nav links still navigate on laptop and phone.

### Feature 3.18: Footer Credit Cleanup
- **Status:** DONE — built and owner-tested 2026-12-26 (see `docs/progress-tracker.md`).
- **Goal:** Remove the **"Created by ralphreevencarandang"** credit line from the footer.
- **Rules & edge cases:**
  - Keep the PIXORA wordmark, copyright year, and social icons; remove now-unused credit config if nothing else uses it.
- **How I know it worked:**
  - Footer shows only the PIXORA brand, copyright year, and social icons — zero creator credit text.

### Feature 3.19: Website Favicon Update
- **Status:** DONE — built 2026-12-26; transparent-background follow-up 2026-12-27, owner-tested 2026-12-27 (see `docs/progress-tracker.md`).
- **Goal:** Replace the default Next.js favicon with the owner's retro instant-camera icon (`pixora v2 icon.jpeg`) for browser tabs, bookmarks, and phone home screens.
- **Rules & edge cases:**
  - Keep the full camera artwork uncropped (dark camera body, vermilion front, cream pill button).
  - Remove the white/cream tile background so the camera floats on transparency (owner follow-up 2026-12-27); keep `apple-icon.png` opaque full-bleed cream because iOS fills transparent home-screen icons with black.
  - No code changes and no new packages — use the Next.js app icon file conventions (`favicon.ico`, `icon.png`, `apple-icon.png`).
- **How I know it worked:**
  - The browser tab shows the new retro camera icon with no white square behind it, and `/favicon.ico`, `/icon.png`, and `/apple-icon.png` all return 200.

---

## 6. Decisions Recorded (V3) — Answered 2026-12-25

### A. Whole Website Redesign
- **Biggest current complaint:** Looks too plain.
- **Real-world visual direction:** Retro mall booth.
- **Light / Dark / Toggle:** Light only.
- **Homepage opening layout:** Short hero + booth.
- **Banned colors / looks:** Owner unlocked green + ordinary/editorial gradients (updated in `docs/ui-tokens.md` and `docs/ui-rules.md`). Still banned: neon/glowing gradients, dark neon, glass blur, fake luxury gold, generic emoji clip-art.
- **Top nav menu items:** Keep current 3 — Booth, Saved Photos, About/FAQ (plus profile menu when logged in).

### B. Flat 2D Frames
- **My ready frame prompt:**

```text
Refactor the photobooth frame system to completely remove generic CSS borders (no dashed, dotted, broken, or double borders, no basic Tailwind gradients, no emoji stickers, and no AI-slop defaults).

Build a data-driven, layered Frame Template Engine (using HTML5 Canvas or SVG clipPaths + layered images) where each frame strip is defined by a JSON schema containing:
1. id, name, category ("Newspaper", "Patterns", "Scrapbook", "Christmas", "Coquette", "Collage", "Travel", "Food", "Fall")
2. canvasAspect (e.g., 2x6 vertical strip or 4x6 grid)
3. backgroundLayer (image URL or textured paper CSS/SVG noise grain + solid base color)
4. photoSlots: array of objects supporting custom positions and organic shapes:
   - x, y, width, height (percentages or normalized coords)
   - rotation (degrees, for tilted Polaroid/scrapbook feel)
   - clipShape: "rect" | "arch" | "oval" | "circle" | "heart" | "scalloped" | "torn-edge" (using real SVG clipPath paths, NOT CSS border-radius hacks)
   - innerBorder: optional subtle offset stroke or soft paper drop shadow
5. foregroundOverlayLayer: optional transparent PNG URL that renders ON TOP of user photos (for overlapping washi tape, 3D stars, wax seals, lace borders, or ribbon charms)
6. textLayers: editable or preset typography overlays using real curated Google Fonts (e.g., Playfair Display, UnifrakturMaguntia/Chomsky for blackletter newspaper mastheads, Oswald/DM Serif Display for headlines, Caveat/Reenie Beanie for handwritten scrapbook captions, Inter for metadata).

UI & Styling rules:
- Add a clean left sidebar or pill tab filter with category icons and item counts (e.g., Newspaper, Patterns, Scrapbook, Christmas) and crisp card previews showing the white placeholder photo slots so users clearly see where their photos go.
- Apply subtle paper grain/noise texture overlay (SVG feTurbulence filter or transparent grain PNG at 4-8% opacity) across print/vintage templates so nothing looks sterile or digital-flat.
- Keep neutral UI chrome (clean white cards, subtle thin borders, soft rounded active pill) so the frame artwork itself stands out.
- Create 2 starter sample templates per category: Newspaper (classic broadsheet + red tabloid), Scrapbook (torn craft paper + washi tape), Patterns (minimal checkered + striped), and support easy drop-in of custom PNG backgrounds/overlays in `/public/frames/{category}/`.


Build 4 authentic Newspaper Photobooth Strip templates rendered with crisp editorial typography, aged paper noise grain, hairline column rules (1px solid), and NO placeholder CSS dashed borders:

1. "The Daily Us" (Classic Vintage Broadsheet): Warm aged newsprint (#EAE4D3), blackletter masthead font ("The Daily Us"), thin double horizontal rule under the date/vol bar, bold condensed serif headline ("LOCAL COUPLE STILL IN LOVE"), large main photo cutout box on the left with a narrow micro-copy column beside it, plus 2 smaller bottom columns with filler text snippets and realistic editorial spacing.
2. "The Daily Crush" (Bold Tabloid Style): Clean off-white paper (#F4F1EA), bold red masthead banner (#D92323) with white condensed sans-serif title ("THE DAILY CRUSH"), heavy black headline ("TWO HEARTS, ONE STORY"), one wide main photo slot, red italic pull-quote below, and a solid red callout box ("LOVE HOROSCOPE") on the bottom right.
3. "The Angie Times" (Editorial Weekend Edition): Crisp ivory paper (#FAF9F5), classic serif masthead with italic subtitle ("Weekend Edition"), 1 large photo slot on the right paired with a left sidebar containing a small coupon box and a real mini CSS-grid crossword puzzle graphic, and 2 smaller side-by-side photo slots below with 3-column mini-articles.
4. "The North Pole Post" (Holiday Edition): Aged cream paper (#EFEAD8) framed by thin decorative muted red/green outer rules, festive blackletter masthead, bold serif headline ("BOTH ON THE NICE LIST"), wide center photo box, bottom mini article columns, and a tiny bordered "WISH LIST" box on the bottom right.

Include a subtle paper crease/grain texture overlay (mix-blend-mode: multiply at low opacity) and crisp monochrome/sepia photo filter options so uploaded user photos blend naturally into the print aesthetic.

Patterns (tulip field, denim stars, painterly sky, gingham/stripes):   Denim Stars: Vertical photobooth strip background pattern, 2:6 aspect ratio, dark indigo raw denim fabric texture with randomly scattered stitched light-wash denim star patches, realistic thread stitching details, flat-lay scan look, no text, no boxes, high resolution, aesthetic Y2K editorial printPainterly Field / Sky: Vertical photobooth strip background artwork, 2:6 aspect ratio, Studio Ghibli-inspired gouache painting of soft puffy clouds over distant hills and a foreground of blooming white tulips, muted pastel sky, hand-painted brush texture, seamless full bleed, no text, no bordersWatercolor Checkerboard / Stripes: Vertical photobooth strip background texture, 2:6 aspect ratio, hand-painted soft powder blue and warm ivory checkerboard pattern on cold-pressed watercolor paper, subtle pigment bleed and organic uneven edges, gentle paper grain, flat graphic design, no textScrapbook (washi tape, torn paper, charms, envelope):   Craft Paper / Lined Notebook Base: Flat-lay vertical scrapbook photobooth strip background, 2:6 aspect ratio, warm kraft beige paper OR subtle pink-lined notebook paper texture, completely empty center area with faint vintage paper grain and soft deckle edges, aesthetic minimalist stationery style, top-down studio lightingPink Envelope / Gingham Overlay: Flat-lay vertical stationery background, 2:6 aspect ratio, pastel blush pink paper envelope top flap with a glossy red heart wax seal centered near the top edge, delicate soft paper shadow, dreamy coquette scrapbook aesthetic, blank body area ready for photo cutouts, no textIsolated Stickers (pang-foregroundOverlayLayer o stickers): Set of isolated scrapbook ephemera stickers on solid pure white background: torn pastel striped washi tape pieces, vintage silver paperclip, mini pink gingham swatch, tiny silver heart charm, realistic flat-lay shadows, high-res PNG asset sheetChristmas / Winter (village, gingerbread gingham, starlit forest, fawn):Snowy Village: Vertical vintage Christmas photobooth strip background, 2:6 aspect ratio, storybook watercolor illustration of a cozy snowy winter village with wooden cabins, pine trees, and tiny figures ice skating, festive warm cream snow sky, charming illustrated border artwork, no text, no white boxesGingerbread & Gingham: Vertical Christmas photobooth strip background, 2:6 aspect ratio, split composition with deep burgundy red and cream plaid gingham pattern on the left and rich solid dark maroon on the right, bottom edge trimmed with Nordic knit snowflake pattern and pine branch illustration, vintage holiday print aesthetic, no textFawn / Vintage Toile: Vertical winter photobooth strip background, 2:6 aspect ratio, soft muted beige and ivory vintage botanical toile pattern with subtle frosted pine branches and a delicate watercolor fawn standing in the bottom right corner, elegant understated aesthetic, no text, no boxesStarlit Metallic Elements (overlapping corners): Isolated 3D metallic brushed silver puffy star charms and frosted pine twigs scattered delicately along edges, transparent-ready pure white background, crisp studio reflections, aesthetic winter photobooth frame overlay elements
```

- **Number of new frames in V3 batch:** 8+ frames.
- **Supported layouts:** 4-shot vertical strip only (canvasAspect may include 2x6 vertical strip; 4x6 grid prompt mention to be scoped during build).
- **Recolorable with Background/Border picker?:** Mix by frame.
- **Border content:** Patterns + date/custom text.
- **Include 9:16 Instagram Story canvas option?:** Yes, include 9:16.

### C. Auth & Media Decisions
- **Profile picture storage location:** Neon Object Storage (existing free-tier bucket) with small JPEG/PNG/WebP uploads capped around 2 MB; verify exact free-tier limits before coding.
- **OAuth-only accounts "Set Password" option?:** No — keep OAuth-only accounts managed by Google/GitHub and show a clear note on My Account.

---

## 7. Anti-AI-Slop UI Reminders (Applies to All V3 Changes)
- Obey `docs/ui-tokens.md` and `docs/ui-rules.md` strictly (no purple/neon glowing gradients, no card-inside-a-card box soup, no fake stats/testimonials, no buzzword copy, no decorative emoji spam on UI controls).
- Reuse existing components tracked in `docs/ui-registry.md` — no duplicate button variants.

---

## 8. V4 Parking Lot (Do NOT Build in V3)
- [ ] Optional items moved out during V3 scoping
