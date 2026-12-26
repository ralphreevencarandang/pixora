import type { ReactElement } from "react";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };
export const OG_IMAGE_CONTENT_TYPE = "image/png";
export const OG_IMAGE_ALT =
  "Pixora retro photo booth share image: PIXORA, the line Step in. Strike a pose. Take the strip., and a four-frame photo strip.";

const STRIPE_COUNT = 15;
const STRIP_FRAME_COLORS = ["#E8F1EA", "#F3EBDD", "#FAF7F2", "#E8F1EA"];

export function OgImageArtwork(): ReactElement {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        backgroundColor: "#F3EBDD",
        color: "#1A1A1A",
        border: "10px solid #1A1A1A",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", height: 42, borderBottom: "4px solid #1A1A1A" }}>
        {Array.from({ length: STRIPE_COUNT }).map((_, index) => (
          <div
            key={index}
            style={{
              flex: 1,
              backgroundColor: index % 2 === 0 ? "#1E5B46" : "#F3EBDD",
              borderRight: "2px solid #1A1A1A",
            }}
          />
        ))}
      </div>

      <div
        style={{
          display: "flex",
          flex: 1,
          alignItems: "center",
          justifyContent: "space-between",
          gap: 48,
          padding: "40px 56px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 660 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontSize: 22,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#1E5B46",
              fontFamily: "monospace",
            }}
          >
            <span style={{ display: "flex", width: 14, height: 14, backgroundColor: "#D93A2B" }} />
            Retro mall photo booth
          </div>
          <div style={{ fontSize: 132, lineHeight: 0.9, fontWeight: 900, letterSpacing: -4 }}>
            PIXORA
          </div>
          <div style={{ fontSize: 38, lineHeight: 1.1, fontWeight: 800, letterSpacing: -1 }}>
            Step in. Strike a pose. Take the strip.
          </div>
          <div style={{ fontSize: 22, color: "#6B6B6B" }}>
            4-shot strips · Free PNG download · No account needed
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            width: 250,
            padding: 16,
            backgroundColor: "#FFFFFF",
            border: "4px solid #1A1A1A",
          }}
        >
          {STRIP_FRAME_COLORS.map((color, index) => (
            <div
              key={color + index}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: 80,
                backgroundColor: color,
                border: "3px solid #1A1A1A",
                fontSize: 20,
                fontFamily: "monospace",
                color: "#1E5B46",
              }}
            >
              0{index + 1}
            </div>
          ))}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              paddingTop: 4,
              fontSize: 16,
              letterSpacing: 3,
              textTransform: "uppercase",
              fontFamily: "monospace",
            }}
          >
            Pixora booth
          </div>
        </div>
      </div>

      <div style={{ display: "flex", height: 24, backgroundColor: "#1E5B46" }} />
    </div>
  );
}
