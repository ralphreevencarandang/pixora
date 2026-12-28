# V4 Ideas & Mobile-First Overhaul (`docs/v4-ideas.md`)

Status: **Draft Planning File** (do NOT build anything until approved and moved into `docs/progress-tracker.md` and the owner says "BUILD TASK #4.X").
Safety Net Required Before Coding: The **`v4` Git branch** was created from `main` on 2026-12-27. A separate **Neon branch is not required** unless implementation discovers a database change — existing saved photos are stored as finished PNGs with no layout metadata.

---

## 1. Remove Old Option

### Change 4.1: Remove Instagram Layout Selection
- **Goal:** Completely remove the **Instagram layout** (e.g., 9:16 Story canvas layout choice) from layout pickers, default state, preview switchers, export logic, and `docs/ui-registry.md`.
- **Important distinction:** Remove only the **layout selection** — do NOT accidentally break or delete the separate "Share to Instagram" button from V3 unless I explicitly ask.
- **How I know it worked:**
  - Opening the app shows zero Instagram layout option anywhere in the picker or export screen, and zero dead/broken references remain in the console or UI.

---

## 2. Layout Selection & Camera-First Flow

### Feature 4.2: Multi-Layout Support + "Choose Layout First" Flow
- **Status:** DONE — built and owner-tested 2026-12-27, including aligned frame designs on every layout (see `docs/progress-tracker.md` and `docs/architecture.md`).
- **New required layouts:**
  1. **Single Picture** (1 shot)
  2. **2 Cuts — Horizontal** (2 shots side-by-side)
  3. **2 Cuts — Vertical** (2 shots stacked top-to-bottom)
  4. **4 Cuts — 2x2 Grid** (4 shots in a 2-column by 2-row grid)
- **Confirmed layout decision (2026-12-27):** Keep the classic 4-cut vertical strip alongside the four new layouts. Remove only the 9:16 Story layout selection (Change 4.1).
- **Strict user flow (NO camera auto-open):**
  1. **Step 1 — Pick a Layout:** User sees clean, tap-friendly visual thumbnails showing each layout's exact slot shape and shot count. Camera does **NOT** request permission or turn on yet.
  2. **Step 2 — Camera Opens & Capture:** Only after tapping a layout (and clicking **Continue / Start Camera**) does the browser ask for camera permission and open the live viewfinder framed to that layout's slot aspect ratio.
  3. **Step 3 — Edit Strip:** After completing the required shots (1, 2, or 4), run the printing animation (if enabled) and enter the mobile-friendly Strip Editor.
  4. **Step 4 — Save / Download / Share:** Keep single-save guard, download, and clean "Start Over" working across every layout.
- **Edge cases:**
  - Going back to change layout mid-session or after taking photos warns the user before discarding captured photos (or cleanly resets via **Start Over**).
  - Camera hardware light stays off on the Layout Picker screen and shuts off cleanly on route change or **Logout**.
- **How I know it worked:**
  - Landing on the booth shows the layout picker first with zero camera permission popup.
  - Selecting each layout (**Single**, **2-Cut Horizontal**, **2-Cut Vertical**, **4-Cut 2x2 Grid**, and the kept **classic 4-cut vertical strip**) opens the camera framed properly, captures the exact right number of shots, and exports the matching layout PNG.

---

## 3. Mobile-First Responsiveness & Unstretched Photos

### Fix 4.3: Zero Stretched Pictures on Mobile (Live Preview + Export)
- **Status:** DONE — built and verified 2026-12-27 (see `docs/progress-tracker.md` and `docs/architecture.md`).
- **Problem:** In mobile view, camera feeds and saved photos look stretched, squashed, or distorted because phone portrait sensors have different ratios than desktop webcams.
- **Goal:** Keep every live preview, photo slot, saved gallery thumbnail, and downloaded PNG at its **true natural aspect ratio** (center-cropped, never squished).
- **Technical watch-outs for the AI agent:**
  - On live `<video>` preview: use matching slot aspect ratio (`aspect-ratio`) plus `object-fit: cover` so faces stay natural.
  - On `<canvas>` capture and final strip export: compute proper **center-crop source math (`sx`, `sy`, `sw`, `sh`) from `video.videoWidth` and `video.videoHeight`** — NEVER read CSS display dimensions to draw onto the canvas.
  - Preserve **V2 orientation rules**: front/selfie camera mirrored cleanly to match preview; rear/back camera un-mirrored; frames, stickers, logos, and text NEVER mirrored.
  - Test orientation changes (holding phone upright vs. sideways) and different slot shapes (especially **2-cut horizontal** vs. **2-cut vertical** vs. **2x2 grid**).
- **Saved gallery compatibility (confirmed 2026-12-27):** Existing V1–V3 saved photos are finished PNGs with no layout metadata in Neon. Keep them untouched and make gallery cards respect each image's natural aspect ratio so old strips never stretch. No Neon branch or migration is needed for this.
- **How I know it worked:**
  - Hold a round object (or cup/circle) in front of the phone camera in portrait AND landscape — it looks round (not oval) in the live preview, inside EVERY layout slot, in the saved gallery, AND in the downloaded PNG.

### Feature 4.4: Mobile-First Responsive Layout Across Any Screen Size
- **Status:** DONE — built and verified 2026-12-27; owner confirmed the test passed 2026-12-27 (see `docs/progress-tracker.md` and `docs/architecture.md`).
- **Goal:** Build mobile-first from small phones up so every screen feels intentional on any device:
  - Small phones (`320px–360px`), standard phones (`375px–430px`), tablets (`768px–1024px`), laptops (`1280px–1440px`), and wide desktops (`1600px+`), in both portrait and landscape.
- **Technical watch-outs for the AI agent:**
  - Use dynamic viewport height (`100dvh`) instead of fixed `100vh` so mobile browser address bars do not hide the shutter button or bottom controls.
  - Respect phone notches and home bars using safe-area padding (`env(safe-area-inset-top)` / `env(safe-area-inset-bottom)`).
  - Zero unintended horizontal page overflow (`scrollWidth <= innerWidth`) on every page (Home, Layout Picker, Booth, Editor, Saved Photos, Login/Register/Forgot Password, My Account, 404).
  - Keep desktop **Spacebar shot cue** hidden on touch-only screens, and ensure every tappable control is comfortable for thumbs (at least `44x44px` tap target).
  - Keep header navigation clean with a working mobile menu drawer/toggle (and Profile / My Account / Logout accessible on phones).
  - Use fluid sizing (`clamp()`, CSS Grid/Flexbox wrapping) so text and frames scale smoothly without clipping.
- **How I know it worked:**
  - Check Chrome/Safari DevTools at `320px`, `375px`, `430px`, `768px`, `1024px`, and `1440px` (plus a real phone) — zero cut-off buttons, zero horizontal scrolling, shutter button always reachable without zooming or scrolling down.

---

## 4. Touch Editing & User-Friendly Mobile Strip Editor

### Feature 4.5: Touch-Friendly Drag, Resize & Rotate for Stickers, Text & Attachments
- **Status:** DONE — built and owner-tested 2026-12-27 (see `docs/progress-tracker.md` and `docs/architecture.md`).
- **Goal:** Stickers, text overlays, and any future attachments must be smooth to **drag, resize, and rotate using touch** on mobile AND mouse on desktop.
- **Confirmed gesture decision (2026-12-27):** Support **both** large corner handles and two-finger pinch-to-resize (with optional two-finger twist-to-rotate on touch screens).
- **Technical watch-outs for the AI agent:**
  - Switch/standardize interactions on **Pointer Events** (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`) so one system handles touch, stylus, and mouse reliably.
  - Apply `touch-action: none` on active draggable overlays and resize/rotate handles so dragging an item does NOT scroll the page or trigger pull-to-refresh.
  - Show large, easy-to-grab corner **Resize**, **Rotate**, and **Delete** handles when an item is selected (minimum `44x44px` invisible hit area even if the visual dot is smaller).
  - Add smooth **two-finger pinch-to-resize** (and optional two-finger twist-to-rotate) on touch screens while keeping corner handles working as fallback.
  - **CRITICAL — Normalized coordinates:** Store every attachment's `x`, `y`, `width/scale`, and `rotation` as **ratios/percentages of the strip canvas (0 to 1)** — NOT raw CSS pixels — so a sticker placed on a `360px` phone exports at the EXACT same spot and size on a `1440px` desktop and inside the high-DPI PNG file.
  - Keep handles and selection outlines strictly in the editor UI — NEVER bake selection borders or delete buttons into the exported PNG.
  - Tapping empty space outside an item deselects it cleanly.
- **How I know it worked:**
  - On a real phone, I can place a sticker and custom text, drag both with one thumb without the page scrolling, resize both via corner handle AND two-finger pinch, rotate, delete, and download — and the PNG matches my phone preview pixel-for-pixel with zero selection boxes baked in.

### Feature 4.6: Easy, Uncluttered Mobile Strip Editor UX
- **Status:** DONE — built and verified 2026-12-28 (see `docs/progress-tracker.md` and `docs/architecture.md`).
- **Goal:** Editing a strip on a phone should feel effortless — never cramped or buried under scrolling walls of controls.
- **Layout pattern (Mobile vs. Desktop):**
  - **Mobile:** Keep the **live strip preview visible at the top/upper half** (compact fit with zero clipping), paired with a **single calm tabbed bottom toolbar / drawer** (`Frame`, `Filter`, `Stickers`, `Text`, `Layout`) and a **sticky bottom action bar** (`Start Over`, `Save`, `Download` / `Share`) respecting `env(safe-area-inset-bottom)`. Only ONE tab panel opens at a time so users don't scroll endlessly.
  - **Desktop / Wide Tablet:** Automatically expand into a comfortable side-by-side workspace (strip preview on one side, editing controls neatly beside it).
- **Small UX wins to include:**
  - Prevent iOS Safari auto-zoom when tapping text overlay inputs (`font-size: 16px` minimum on inputs/textareas).
  - Use calm horizontal snap-scrolling rows for **Filters**, **Frame/Border Swatches**, and **Sticker Categories**.
  - Clear active states, obvious **Edit / Delete / Clear All** controls, and confirm before wiping a heavily edited strip.
  - Reuse `docs/ui-tokens.md` and `docs/ui-rules.md` — NO box soup, NO neon/purple gradients, NO emoji spam on controls.
- **How I know it worked:**
  - On a `375px` phone screen, I can change frame color, switch filter, add a sticker, type custom text (without iOS zooming the screen), drag/resize it, and tap **Save / Download** while seeing my strip update immediately the entire time.

### Feature 4.7: PostHog Analytics
- **Status:** BUILT & VERIFIED LOCALLY 2026-12-28 — awaiting live PostHog confirmation after the next production deploy (see `docs/progress-tracker.md` and `docs/architecture.md`).
- **Goal:** See how friends use Pixora (page views, layouts, captures, edits, downloads, shares, saves, emails, login/sign-up method) using PostHog Cloud US — free tier, anonymous only, live-production-only.
- **Rules:**
  - Env vars: `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` (`phc_…` public project token) and `NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com` — Vercel Production only + `.env.example` placeholders.
  - Local dev/previews send nothing. No autocapture, no session replay, no person profiles, no `identify`.
  - Never send photos, names, emails, passwords, captions, recipients, or reset/OAuth tokens. Strip query strings from page URLs before sending.
  - Server events (`photo_saved_to_gallery`, `email_sent`) are personless and sent with `after()`.
- **How I know it worked:**
  - On the live site, PostHog Live Events shows anonymous page views and booth/edit/download/share/save/email/login events; `/reset-password?token=…`, `/verify-code?email=…`, and `/login?email=…` only report their path; typing a caption never sends the caption; `npm run dev` sends zero events.

---

## 5. Confirmed Decisions (recorded 2026-12-27)
*(These replace the earlier open questions and should guide V4 implementation.)*
- **Existing layouts:** Keep the classic 4-cut vertical strip alongside the four new layouts (`Single`, `2-Cut Horizontal`, `2-Cut Vertical`, `4-Cut 2x2 Grid`). Remove only the Story 9:16 layout selection.
- **Saved gallery compatibility:** Keep existing V1–V3 saved PNGs untouched and fix gallery card display to preserve each image's natural aspect ratio. No Neon branch or database migration is required for layouts.
- **Frame design compatibility:** Adapt the existing themed flat 2D frames to every layout (including the new slot shapes), rather than falling back to plain frames on the new layouts.
- **Mobile pinch gestures:** Enable both large corner handles and two-finger pinch-to-resize (corner handles remain the fallback).

---

## 6. Anti-AI-Slop UI Reminders (Applies to All V4 Work)
- Strictly obey `docs/ui-tokens.md` and `docs/ui-rules.md`.
- Zero purple/indigo glowing gradients, zero card-inside-a-card nested boxes, zero decorative emojis on buttons/tabs, zero fake marketing fluff or buzzword copy.
- Keep the active layout picker, live camera, and strip preview front and center with generous breathing room.

---

## 7. V5 Parking Lot (Do NOT Build in V4)
- [ ] Optional custom aspect ratio sliders / user-created layout templates
- [ ] Undo / Redo history stack for multi-step strip editing
- [ ] Multi-page / printable A4 sheet imposition mode
