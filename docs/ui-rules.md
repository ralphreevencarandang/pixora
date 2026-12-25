# Pixora — UI Rules

## Device behavior
- Version 1 is built for laptop/desktop first.
- The booth page should still be usable (not perfect) on a smaller screen.
- On any screen, the camera preview keeps its natural shape; never stretch or squish it.
- Phone and desktop-app-specific behavior are out of scope for now.

## Button states
Every button has at least these states:
- Default: clickable, clear label.
- Hover: slightly darker or underlined (never a gradient).
- Loading: show a spinner and disable the button; text says what is happening ("Sending…").
- Disabled: faded, not clickable.
- Camera blocked: friendly note plus a "Try again" button, never a scary error.
- Error: a short message and a way to retry.
- Empty (e.g. empty gallery): a friendly line like "No photos yet" and a button to take one.

## Camera states
- Working: live preview + countdown + capture button.
- Blocked (permission denied): "We need your camera to run the booth. Allow camera access in your browser, then tap Try again." plus a "Try again" button.
- Unavailable (no camera): "No camera found on this laptop." plus a Back button. No demo capture in Version 1.
- Mirroring: front-camera live preview and photo layer are both mirrored so they match; frames, stickers, and text stay un-mirrored so they read forward. Rear-camera preview and photo stay un-mirrored.

## Accessibility basics
- Every button and image has a clear label (text or accessible name).
- Use real buttons/links, not a clickable div.
- Text keeps enough contrast against its background.
- The countdown and big actions can be used with a keyboard.
- Focus is visible (a clear outline) when tabbing.
- Do not rely on color alone to mean something; pair color with a label or icon.
- Motion is simple; no flashing that could bother people.

## Plain-language rule
If a screen or message would confuse someone's grandma, rewrite it shorter and friendlier.

## Anti-AI-Slop UI Rulebook (Mandatory)

### 1. Real-World Visual Anchor
- Looks like: a retro mall photo booth strip crossed with an editorial magazine contact sheet — booth-green awning stripes, warm paper, mint/cream panels, crisp ink rules, vermilion ticket accents.
- Reference image/link (optional): leave blank.
- Explicitly BANNED looks: neon/glowing gradients, dark neon, glass blur, fake luxury gold, generic emoji clip-art. (Green and ordinary/editorial gradients are allowed in V3 — see `docs/ui-tokens.md`.)

### 2. Layout & Anti-Clutter Rules
- Put the core user action (opening/using the booth) visible right away without
  forcing users to scroll past fluff sections.
- Maximum 1 primary glowing/filled main button per screen (the main action).
  Everything else looks calmer/secondary.
- NO "box soup": never stack a bordered card inside another bordered card inside
  a shaded container. Use empty breathing room and alignment instead.
- Leave real empty space around the camera/preview — don't crowd it with toolbars.
- Every button must be big enough to tap comfortably with a thumb on a phone.

### 3. Color & Typography Discipline
- Strictly use the tokens in `docs/ui-tokens.md` (1 background family, 1 text
  family, 1 main accent color + 1 optional alert/danger color).
- Text must stay sharply readable against its background (high contrast — aim for
  at least 4.5:1 ratio for normal text).
- Pair an intentional display/heading style with a super clean body font (no lazy
  default unstyled fonts for everything).
- Use clear size differences between titles, buttons, and helper text.

### 4. Human Copywriting (Zero Robot Speak)
- BANNED words: "Elevate", "Seamless", "Unleash", "Revolutionary", "Next-gen",
  "Effortlessly", "Magical", "Harness", "Craft", "Cutting-edge".
- Use short, obvious button labels ("Start Camera", "Start Over", "Download Strip"),
  NOT clever marketing fluff.
- Zero decorative emojis on UI controls or headings.
- Zero fake testimonials, fake user counts, fake badges, or placeholder people.

### 5. Motion & Effects Restraint
- No bouncing, pulsing, spinning, or floating idle animations that distract from
  taking a photo.
- Keep transitions quick, calm, and purposeful (e.g., shutter flash or smooth
  screen switch) and respect reduced-motion device settings.

### 6. Real States Only (No Pretty-Screenshot Faking)
- Every screen must handle: Loading, Empty/First Visit, Camera Blocked/Denied,
  Error, and Success — styled with the exact same visual discipline.