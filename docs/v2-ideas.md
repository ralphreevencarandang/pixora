# V2 Ideas, Fixes & Backend Changes (`docs/v2-ideas.md`)

Status: **Draft Parking Lot** (do NOT build anything until approved and moved into `docs/progress-tracker.md`).

---

## 1. Bug Fixes First (Complete BEFORE Any V2 Feature)

### Fix 1: Inverted Picture Output (Match Live Camera Preview)
- **Problem:** The saved/output photo is flipped compared to what the user sees in the live camera preview.
- **Goal:** Final saved photos and photo strips match the exact orientation seen in the live camera preview before shooting.
- **Watch-outs for the AI agent:**
  - Mirror **only the camera photo layer** during canvas capture/export — NEVER mirror frames, stickers, filters' text overlays, watermarks, or timestamps.
  - Apply consistently to **both** single-shot captures AND multi-photo strips.
  - Front/selfie camera preview and output stay mirrored to match; rear/back camera stays un-mirrored so real-world text reads normally.
- **How I know it worked:**
  - Raise my left hand on the front camera — it stays on the same side in the preview AND the downloaded file.
  - Frame text, logos, and stickers still read forward (not backwards).
  - Switching to the rear camera on a phone keeps real signs readable.

### Fix 2: Countdown Timer — Transparent Background & Exact Centering
- **Problem:** The countdown timer currently has a black background box and the number is not aligned cleanly in the center.
- **Goal:** Make the timer background **completely transparent** and perfectly center the countdown number horizontally and vertically inside the camera preview.
- **Watch-outs for the AI agent:**
  - Remove the solid black background fill/backdrop box on the timer container.
  - Center the number using proper flex/grid centering with `line-height: 1` and `font-variant-numeric: tabular-nums` so numbers (`3`, `2`, `1`) don't jump sideways when changing.
  - Because the background is transparent, add a subtle **text shadow or thin stroke** around the number so white digits stay readable even if the user wears a bright white shirt or stands near a window.
  - Make sure it ignores clicks (`pointer-events: none`) so it doesn't block buttons behind it.
- **How I know it worked:**
  - During countdown, I see the live camera clearly behind the number with zero black rectangle.
  - The number sits dead-center on BOTH phone portrait and laptop wide screens, with no wobble between digits.
  - The number stays easy to read against both dark walls and bright lights.

---

## 2. V2 Features (Build One Small Task at a Time After Fixes Pass)

### Feature 2.1: Frame Background Color + Border Color Picker
- **Goal:** Let users pick two separate colors:
  1. **Frame Background Color** — main paper/mat color behind the photo slots.
  2. **Border Color** — outline color around photo slots and/or the outer frame edge.
- **Rules & edge cases:**
  - Show a clean row of **curated preset swatches** first (matching `docs/ui-tokens.md`) plus an optional custom color picker.
  - **Auto-contrast rule:** Dark frame backgrounds switch frame text/timestamps to light text automatically (and light backgrounds switch to dark text).
  - Include a **"Reset Colors"** button back to defaults.
  - Preview colors and final downloaded/saved colors must match identically.
- **How I know it worked:**
  - Changing background color affects only the background; changing border color affects only the border.
  - Dark backgrounds keep all frame text readable.
  - Saved and downloaded images keep the exact chosen colors.

### Feature 2.2: Modern Vector Stickers (Shades, Hats & More)
- **Goal:** Add crisp **modern SVG vector stickers** grouped cleanly:
  - **Shades / Glasses:** wayfarers, retro oval, round wire frames, pixel/party shades, heart sunglasses.
  - **Hats & Headwear:** cap, bucket hat, beanie, cowboy hat, party hat, crown.
  - **Props & Accents:** bows, headphones, mustache, speech bubbles, minimal geometric stars/hearts, clean doodles.
- **Design & technical watch-outs:**
  - Use **one consistent modern flat/line vector style** across all stickers (no mixing emojis, clip art, and 3D icons).
  - Store SVGs locally inside the project (valid `viewBox`, `width`, `height`, zero external hotlinks, zero CORS/tainted canvas errors).
  - Keep stickers **un-mirrored** even with Fix 1 active.
  - Provide tap-friendly **select, drag, resize, rotate, delete, and clear-all** controls on phones and desktop.
- **How I know it worked:**
  - Stickers stay razor-sharp (never blurry) in both saved and downloaded images.
  - Moving, resizing, rotating, or deleting works smoothly on both phone touchscreens and desktop mouse.

### Feature 2.3: Photo Filters (Grayscale, Warm, Cool, Vivid, Noir & More)
- **Goal:** Let users apply clean photo filters before or after capturing:
  - **Starter pack:** `Original`, `Grayscale / B&W`, `Muted / Faded` (bland/soft gray tone), `Warm`, `Cool`, `Vivid`, `Noir` (high-contrast dramatic B&W), `Sepia / Vintage`, and `Soft Film` (subtle contrast/fade).
- **Watch-outs for the AI agent:**
  - Apply the filter **only to the photo layer** — NEVER accidentally turn colored frames, borders, or stickers black-and-white!
  - Make the **live preview** AND the **exported/saved canvas** match identically.
  - Safari/older iOS browsers sometimes ignore `ctx.filter` on Canvas exports — test on mobile Safari or use a reliable pixel-level fallback so exported images actually keep the filter!
  - Keep filter buttons compact (a calm horizontal scrollable row on mobile with small label chips — zero emoji spam).
- **How I know it worked:**
  - Picking `Noir` makes the photo dramatic high-contrast B&W while keeping a colored frame/sticker in full color.
  - Every filter looks the same in the preview, in the saved gallery, AND in the downloaded file.
  - Switching filters rapidly does not lag or freeze the camera.

### Feature 2.4: Manual Shot Trigger (On-Screen Button + Spacebar)
- **Goal:** Users can take a manual photo either by clicking/tapping the **Capture/Shutter button** OR pressing the **Spacebar** on a keyboard.
- **Watch-outs for the AI agent:**
  - Prevent default browser scrolling (`e.preventDefault()`) when Spacebar triggers a shot.
  - Ignore Spacebar presses if:
    - The user is typing inside an `<input>`, `<textarea>`, search box, or editable field.
    - A modal/dialog/menu is open.
    - The camera is off, blocked, loading, or currently mid-countdown / mid-capture.
    - The key is being held down (`e.repeat`) — 1 press = 1 shot.
  - Prevent **double-firing** when the capture button itself is focused and the user presses Spacebar.
  - Show a subtle keyboard hint (e.g., `Press Space`) on desktop only — hide it on touch/mobile screens.
- **How I know it worked:**
  - Clicking the shutter button takes 1 shot; pressing Spacebar takes 1 shot and does NOT scroll the page down.
  - Holding Spacebar down does NOT spam 10 photos in a row.
  - Pressing Spacebar while typing an email/caption does NOT accidentally snap a photo.

### Feature 2.5: Prevent Duplicate Saves (One Save Per Photo)
- **Goal:** A user can save a specific photo/strip **only once** — no duplicate entries from double-clicking, slow internet, or refreshing.
- **Watch-outs for the AI agent:**
  - **Frontend guard:** Immediately disable the "Save" button while saving, show a clear `"Saving..."` state, then switch it to `"Saved"` (disabled) once complete.
  - **Backend / Database guard:** Generate a unique **idempotency key / photo hash** per captured photo session and enforce a **unique constraint** in the database (or check before inserting/uploading) so duplicate requests return `"already saved"` cleanly instead of creating a second file/row.
  - Keep it **safe against failure:** If the network drops or the save fails, re-enable the `"Save"` button and show an honest retry message (do NOT trap the user on `"Saved"` when nothing actually saved).
  - Double-tapping `"Save"` must not leave orphan duplicate files in storage.
- **How I know it worked:**
  - Clicking `"Save"` quickly 5 times in a row creates **exactly 1** entry in the saved gallery and database.
  - Refreshing or going offline/retrying shows an honest message or confirms it is already saved without making a duplicate.

### Feature 2.6: Saved Photos Can Be Downloaded
- **Goal:** Users can download any photo/strip they saved (not just right after shooting) from their saved gallery/list.
- **Watch-outs for the AI agent:**
  - Add a clear **`Download`** button on every saved photo card/viewer.
  - Include a clean, meaningful filename (e.g., `photobooth-2026-12-24-001.png` instead of a random gibberish UUID).
  - Force actual file download across **desktop Chrome/Firefox/Safari, Android Chrome, and iOS Safari** (avoid CORS errors or links that only open the image in a new blank tab). Handle iOS Safari gracefully if download behavior differs (e.g., native share/save fallback if needed).
  - Confirm downloaded files include all final applied edits (correct orientation, frame colors, border, filter, and stickers).
- **How I know it worked:**
  - Open a previously saved photo, tap/click **Download**, and the exact image file saves to my device with a clean filename on both PC and phone.

### Feature 2.7: Revise Homepage — Header With Menu & Footer With Socials, Year & Credits
- **Goal:** Give the homepage a proper, finished frame without burying the photobooth:
  - **Header:** App brand/title + concise navigation menu (only real working links — e.g., Booth, Saved Photos, About/FAQ, or Login if used). Collapse into a clean tap-friendly menu button on phones.
  - **Footer:** Real social media icons (clean inline SVGs, NOT emojis), **dynamic current year** (`new Date().getFullYear()`, showing `2026` automatically without manual edits), and **creator credits** line.
- **Anti-AI-Slop rules for Header & Footer:**
  - Keep the header **slim and calm** so users still see the main photobooth/start action immediately without scrolling past fluff.
  - Zero fake menu links (`#` dead buttons), zero fake social media handles, zero bloated 4-column corporate SaaS footers, and zero "Made with AI magic" filler.
  - Use our exact font, spacing, and color tokens from `docs/ui-tokens.md`.
  - Accessible icons: every social icon link gets a proper `aria-label` and opens safely (`target="_blank" rel="noopener noreferrer"`).
- **How I know it worked:**
  - Header menu links work cleanly on both laptop and phone (mobile menu opens and closes cleanly).
  - Footer shows clean vector social icons linking to MY real profiles, displays the current year automatically (`2026`), and shows my exact credits text.
  - The main photobooth action is still immediately visible without excessive scrolling.

---

## 3. Backend / Infrastructure Change

### Infra 3.1: Switch SMTP Provider to Nodemailer (Gmail SMTP)
- **Why:** The previous provider blocked sending to other people's email addresses unless a custom domain was owned and verified. Switching to **Nodemailer + Gmail SMTP** lets the app send emails to different recipient addresses without buying a custom domain.
- **Docs to update:** `docs/architecture.md`, `docs/library-docs.md`, `.env.example`, and `docs/progress-tracker.md` (remove old-provider references/packages and replace with `nodemailer`).
- **Watch-outs for the AI agent:**
  - Install `nodemailer` (and `@types/nodemailer` if using TypeScript). Ask first before installing.
  - **Security (ZERO leaks):** Never put Gmail credentials in code files or GitHub. Store them only in `.env.local` and your host's environment variables (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` or alias `SMTP_PASSWORD`, `SMTP_FROM`).
  - **Gmail App Password required:** Standard Gmail login passwords will fail. I must turn on Google **2-Step Verification** and create a 16-character **App Password** for `SMTP_PASS`.
  - **Serverless runtime trap:** Nodemailer requires a **Node.js runtime** (it will crash if the route is marked as an Edge runtime). Confirm the mail API route explicitly runs on Node.js.
  - **Honest limitations:** Note in `docs/architecture.md` that free personal Gmail SMTP has daily sending caps and is meant for low-volume/MVP apps — not mass marketing blasts — and recipients may check Spam/Promotions the first time.
- **How I know it worked:**
  - I can send a test email (verification/reset/photo link) to a **different** email address (not just my own signup account) and it arrives cleanly.
  - Zero old-provider packages, API keys, or references remain in active code or `docs/library-docs.md`.
  - Zero passwords or `.env` values appear anywhere in GitHub.

---

## 4. Quick Decisions to Lock Before Coding V2
*(Have the robot ask me these as simple A / B / C choices before coding)*
- **Border Color target:** Outline (A) each individual photo slot, (B) outer strip edge, or (C) both together?
- **Sticker placement:** (A) Manual drag/resize/rotate anywhere (fastest, $0) OR (B) auto face-snap (save for V3)?
- **Color picker style:** (A) Curated presets only OR (B) presets + full custom color wheel?
- **Sticker look:** (A) Clean bold-outline flat vectors, (B) minimal monochrome line art, or (C) muted pastel editorial shapes?
- **Manual shot behavior:** Should clicking Shutter / pressing Spacebar take the shot (A) **instantly** or (B) start the countdown timer?
- **After saving a photo:** If a user changes the filter/frame color/sticker on that *same* captured shot afterward, should it (A) stay locked ("Already saved") or (B) count as a new saveable version?
- **Homepage details:** What exact **menu items**, **social media URLs**, and **credit name** should go into the header and footer? (Never invent fake handles!)
- **Nodemailer Gmail account:** Use my personal Gmail or a dedicated free Gmail made just for this app? *(Tip: a dedicated project Gmail keeps things cleaner.)*

---

## 5. Anti-AI-Slop UI Reminders (Applies to All V2 Changes)
- Reuse existing colors, fonts, spacing, and components from `docs/ui-tokens.md` and `docs/ui-registry.md`.
- No purple/neon glowing gradients, no box-inside-a-box card clutter around pickers, no buzzword copy, and no emojis on buttons, menus, filters, or footer icons.
- Keep the camera/photo preview front and center — put filters, frame colors, and stickers in calm, compact panels/tabs so phones stay uncluttered.

---

## 6. V3 Parking Lot (Do NOT Build in V2)
- [ ] Auto face-tracking for hats/shades
- [ ] Optional "Mirror Front Camera Output" toggle switch
- [ ] Upload custom user sticker images
- [ ] Custom domain email provider upgrade (when app grows beyond Gmail SMTP limits)