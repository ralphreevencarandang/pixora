# Drop-in frame templates

Put your own flat 2D frame artwork here without touching the app code.

## Folder layout

- `public/frames/{category}/` — PNG artwork (backgrounds, transparent foreground overlays, tape, seals, etc.)
- Categories: `newspaper`, `patterns`, `scrapbook`, `christmas`, `coquette`, `collage`, `travel`, `food`, `fall`
- `public/frames/manifest.json` — list of templates to load in the Frame picker

## Add a custom frame

1. Drop your PNG file into a category folder, for example:
   `public/frames/travel/my-postcard-bg.png`
2. Add a template entry to `public/frames/manifest.json`:

```json
{
  "templates": [
    {
      "id": "my-postcard",
      "name": "My Postcard",
      "category": "travel",
      "recolorable": false,
      "colors": {
        "background": "#FAF7F2",
        "border": "#1A1A1A",
        "ink": "#1A1A1A",
        "accent": "#D93A2B"
      },
      "background": {
        "baseColor": "#FAF7F2",
        "artStyle": "image",
        "imageUrl": "/frames/travel/my-postcard-bg.png"
      },
      "border": { "kind": "pattern", "pattern": "rule", "colors": ["#1A1A1A", "#FAF7F2"] },
      "photoSlots": [
        { "x": 0.14, "y": 0.14, "width": 0.72, "height": 0.15, "clipShape": "rect" },
        { "x": 0.14, "y": 0.31, "width": 0.72, "height": 0.15, "clipShape": "rect" },
        { "x": 0.14, "y": 0.48, "width": 0.72, "height": 0.15, "clipShape": "rect" },
        { "x": 0.14, "y": 0.65, "width": 0.72, "height": 0.15, "clipShape": "rect" }
      ],
      "foregroundOverlay": {
        "artStyle": "none",
        "imageUrl": "/frames/travel/my-postcard-overlay.png"
      },
      "textLayers": [
        {
          "text": "POSTCARD",
          "font": "oswald",
          "x": 0.5,
          "y": 0.07,
          "size": 30,
          "color": "#1A1A1A"
        }
      ]
    }
  ]
}
```

## Notes

- `photoSlots` must contain exactly 4 slots. Coordinates are fractions from 0 to 1.
- `clipShape` can be `rect`, `arch`, `oval`, `circle`, `heart`, `scalloped`, or `torn-edge`.
- `foregroundOverlay.imageUrl` renders on top of the photos (use a transparent PNG). Leave `artStyle` as `"none"` when using only an image.
- `recolorable: true` lets the Background and Border color pickers change the base color and border/accent color.
- Fonts available to text layers: `blackletter`, `playfair`, `oswald`, `dm-serif`, `caveat`, `reenie`, `inter-tight`, `inter`, `geist-mono`.
- If a custom image fails to load, the frame falls back to its solid base color.
