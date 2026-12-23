# Pixora — Code Standards

## Goal
Small, boring, readable files. If a file needs a paragraph of explanation, it is probably too long.

## Naming rules
- Files and folders: kebab-case (lowercase with dashes). Example: `photo-strip.tsx`, `camera-booth.tsx`.
- Components: PascalCase. Example: `CameraBooth`, `StickerPicker`.
- Variables and functions: camelCase. Example: `takePhoto`, `currentShot`.
- Constants: UPPER_SNAKE_CASE. Example: `SHOTS_PER_STRIP = 4`.
- Booleans: start with a question word. Example: `isCameraBlocked`, `hasDownloaded`.
- Event handlers: start with `handle` or `on`. Example: `handleCapture`, `onRetake`.
- No abbreviations unless everyone knows them (`img` is fine, `phStrp` is not).

## Folder map
```
app/
  page.tsx          — landing page ("Open the booth")
  booth/            — camera + countdown + capture
  edit/             — frames + stickers + strip preview
  login/            — log in for gallery/email
  gallery/          — list of saved photos
components/         — reusable pieces (buttons, photo strip, pickers)
lib/                — plain helper functions (camera capture, shot session, stitch strip, save/download)
docs/               — these planning documents
```
Add a folder only when there are 3+ files that belong together.

## Error-handling rules
- Every user-facing error shows a friendly message and a way to retry or go back.
- Never show a raw error code or stack trace to the user.
- Log the real error to the console for the developer, not the screen.
- Always handle three camera states: working, blocked, and unavailable.
- Every async call (upload, email, save) has a loading state and a failure state.
- Failures in the free path (camera/canvas/download) must never require login.

## Keep files short and clean
- One component per file, unless a tiny subcomponent only exists for it.
- A file over ~200 lines is a signal to split it.
- A function should do one thing and have a name that says what it does.
- No commented-out code in commits; delete it instead.
- Import only what the file uses.
