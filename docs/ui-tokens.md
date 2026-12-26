# Pixora — UI Tokens

Everything here is a "placeholder — tweak anytime." These are sensible starting values so we do not invent new colors on the fly.

## Colors (retro mall booth palette — V3 3.12)
| Token | Value | Used for |
|-------|-------|----------|
| ink | #1A1A1A | main text, headlines, crisp rules |
| paper | #FFFFFF | page background, paper surfaces |
| paper-warm | #FAF7F2 | secondary paper surface |
| cream | #F3EBDD | warm booth paper, awning stripes, quiet panels |
| line | #E5E0D8 | light borders, dividers |
| accent | #D93A2B | primary buttons, small highlights (vermilion ticket accent; white text passes contrast) |
| accent-ink | #FFFFFF | text on the accent color |
| muted | #6B6B6B | secondary text |
| booth-green | #1E5B46 | retro mall awning green; footer, fact bands, small labels |
| booth-green-ink | #FFFFFF | text on booth-green |
| mint | #E8F1EA | soft green surface, active nav, selected tiles |
| editorial-gradient | `linear-gradient(135deg, #E8F1EA 0%, #FAF7F2 50%, #F3EBDD 100%)` | hero and editorial section backdrops only |

Rules:
- Light theme only.
- Green and ordinary/editorial gradients are allowed in V3 (owner approved on 2026-12-25 for the retro mall booth direction). Use them intentionally: booth-green + cream awning stripes, the editorial gradient above, and flat ink rules.
- Still banned: purple/neon glowing gradients, neon blobs, dark neon, glass blur, fake luxury gold, generic emoji clip-art.
- Accent is used sparingly — mostly primary buttons and small highlights, like a magazine pull-quote.
- One filled primary button per screen; everything else is calm secondary or ghost.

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
- Primary: accent background, accent-ink text, 1px `ink` border, 2px radius, hard 3px `ink` offset block shadow (no soft glow). Pressing it shifts into the shadow.
- Secondary: paper background, 1px `ink` border, ink text; hover fills with `mint`.
- Ghost: transparent, ink text, underline on hover.
- Height: 44px (comfortable to click).
- Disabled: 50% opacity, no shadow.
- No gradients on buttons. No glow-like drop shadows.
- Selector tiles (frames, stickers): at least 44px tall, 2px radius, 1px `muted` border on paper; selected tile uses `ink` border, `mint` background, and a "Selected" label with a check mark (never color alone).

## Borders & surfaces
- 1px solid `line` by default; use `ink` for crisp editorial rules and important frames.
- Main booth surfaces (camera frame, hero poster, form) may use a 2px `ink` border.
- Radius: 2px (sharp, magazine feel) — placeholder, tweak anytime.
- Flat graphic stripes are allowed for awning/booth accents (`booth-green` + `cream`). No blur or glass panels.

## Motion
- Keep it quick: 120–200ms for hover/state changes.
- The countdown is the only thing allowed to feel punchy.
