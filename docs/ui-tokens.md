# Pixora — UI Tokens

Everything here is a "placeholder — tweak anytime." These are sensible starting values so we do not invent new colors on the fly.

## Colors (tokens — green & ordinary/editorial gradients allowed in V3)
| Token | Value | Used for |
|-------|-------|----------|
| ink | #1A1A1A | main text, headlines |
| paper | #FFFFFF | page background |
| paper-warm | #FAF7F2 | secondary background (placeholder — tweak anytime) |
| line | #E5E0D8 | borders, dividers |
| accent | #FF4D3D | primary buttons, highlights (placeholder — tweak anytime) |
| accent-ink | #FFFFFF | text on the accent color |
| muted | #6B6B6B | secondary text |

Rules:
- Green and ordinary/editorial gradients are allowed in V3 (owner approved on 2026-12-25 for the retro mall booth direction). Use them intentionally.
- Still banned: purple/neon glowing gradients, neon blobs, dark neon, glass blur, fake luxury gold, generic emoji clip-art.
- Accent is used sparingly — mostly buttons and small highlights, like a magazine pull-quote.
- Retro mall booth palette tokens will be added here before building the 3.12 redesign screens.

## Fonts (placeholder — tweak anytime)
- Headlines: Inter Tight, weight 900, tight tracking. Big, high-contrast, editorial.
- Body: Inter. Small and comfortable.
- Mono (optional): Geist Mono, for tiny labels like "SHOT 2 / 4".

## Spacing scale
- space-1 = 4px
- space-2 = 8px
- space-3 = 12px
- space-4 = 16px
- space-6 = 24px
- space-8 = 32px
- space-12 = 48px

Use the scale; do not invent one-off pixel values.

## Buttons
- Primary: accent background, accent-ink text, 2px radius (slightly square, editorial).
- Secondary: paper background, 1px `line` border, ink text.
- Ghost: transparent, ink text, underline on hover.
- Height: 44px (comfortable to click).
- Disabled: 50% opacity.
- No gradients. No glow-like drop shadows.
- Selector tiles (frames, stickers): at least 44px tall, 2px radius, 1px `muted` border on paper; selected tile uses `ink` border, `paper-warm` background, and a "Selected" label with a check mark (never color alone).

## Borders
- 1px solid `line` by default.
- Radius: 2px (sharp, magazine feel) — placeholder, tweak anytime.

## Motion
- Keep it quick: 120–200ms for hover/state changes.
- The countdown is the only thing allowed to feel punchy.
