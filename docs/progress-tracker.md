# Pixora — Progress Tracker

Check a box only when the "How I Know It Actually Worked" test is true.

## Phase 0 — Setup
- [x] Docs are written and in `docs/`.
  - Test: all 8 files open and match this plan.
- [x] Free services set up (Neon project — free plan, no credit card; region `aws-ap-southeast-1` for Object Storage).
  - Test: the Neon dashboard loads without a credit card and shows the project.
  - Note: Resend account is created later, in Phase 4 (not needed for setup).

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
- [x] Email sends the photo (create the Resend account in this phase).
  - Test: the photo arrives in a real inbox.
  - Note: Test passed — Resend reports `delivered` for the test strip sent to the account inbox. Sender defaults to `Pixora <onboarding@resend.dev>`; set `RESEND_FROM_EMAIL` when a verified domain is ready.

## Phase 5 — Look + errors + accessibility
- [x] Editorial look applied (bold headlines, high contrast).
  - Test: it reads like a magazine, not a generic template.
  - Note: edit screen de-slopped with Inter Tight headlines, Inter body, stronger control contrast, themed pickers, and sticky strip preview.
- [x] No green and no gradients anywhere.
  - Test: a quick pass finds none.
  - Note: code/CSS grep confirms only the banned-list references in docs; no green or gradient values used.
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

## Future (NOT now)
Phone-first, desktop app, QR code, printing, AI filters.
