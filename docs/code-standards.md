# Pixora — Code Standards

## Goal
Small, boring, readable files. If a file needs a paragraph of explanation, it is probably too long.

## Naming rules
- Files and folders: kebab-case (lowercase with dashes). Example: `photo-strip.tsx`, `camera-booth.tsx`.
- Components: PascalCase. Example: `CameraBooth`, `StickerPicker`.
- Variables and functions: camelCase. Example: `takePhoto`, `currentShot`.
- Constants: UPPER_SNAKE_CASE. Example: `SHOTS_PER_STRIP = 4`.
- Booleans: start with a question word. Example: `isCameraBlocked`, `hasDownloaded`.
- Event handlers: start with `handle` or `on`. Example: `handleCapture`, `onStartOver`.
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

## Git Commit Rules (Conventional Commits — Mandatory)

Use clear **prefix tags** on every commit so GitHub history reads like a clean
changelog instead of `"update"`, `"fix stuff"`, or `"asdfgh"`.

### Format
`<type>(<optional-area>): <short lowercase plain-English action>`

### Allowed Prefixes
| Prefix | When to Use | Example |
| :--- | :--- | :--- |
| `feat:` | Adding a brand-new user feature | `feat(filters): add noir, warm, cool, and vivid presets` |
| `fix:` | Fixing a broken bug | `fix(timer): center countdown number with transparent background` |
| `docs:` | Editing only `.md` planning/rule files | `docs: add v2 ideas and git commit rules` |
| `style:` | Visual polish, spacing, CSS (zero logic change) | `style(home): align header menu links and footer spacing` |
| `refactor:` | Cleaning up code without changing behavior | `refactor(camera): split canvas export helper into own file` |
| `perf:` | Making something faster or smoother | `perf(stickers): cache svg images before canvas export` |
| `test:` | Adding or updating tests | `test(save): check duplicate photo save prevention` |
| `chore:` | Config, packages, env template, maintenance | `chore(deps): switch email sending to nodemailer` |

### Simple Rules (DO NOT BREAK)
1. **Always present tense** — write `add`, `fix`, `remove`, NOT `added`, `fixed`, `removed`.
2. **Keep line 1 short** (under 72 characters) and **do NOT end with a period**.
3. **One task = one commit** — never bundle a camera bug fix, a new footer, and a database change inside the same commit.
4. **Never commit secrets** (`.env`, `.env.local`, Gmail App Passwords, DB strings).
5. **Explain what changed when ending every task** by giving me the exact copy-paste `git commit -m "..."` message following this format.
