import type { LayoutDefinition } from "@/lib/layouts";

type LayoutThumbnailProps = {
  layout: LayoutDefinition;
  className?: string;
};

export function LayoutThumbnail({ layout, className = "" }: LayoutThumbnailProps) {
  const borderWidth = Math.max(4, layout.width * 0.012);
  const slotBorder = Math.max(3, layout.width * 0.007);
  const fontSize = Math.max(18, layout.width * 0.035);
  const footerWidth = layout.width * 0.34;
  const footerY = layout.footerTop + (layout.height - layout.footerTop) * 0.34;

  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      className={className}
    >
      <rect
        x={borderWidth / 2}
        y={borderWidth / 2}
        width={layout.width - borderWidth}
        height={layout.height - borderWidth}
        fill="var(--paper)"
        stroke="var(--ink)"
        strokeWidth={borderWidth}
      />
      {layout.slots.map((slot, index) => (
        <g key={index}>
          <rect
            x={slot.x}
            y={slot.y}
            width={slot.width}
            height={slot.height}
            fill="var(--mint)"
            stroke="var(--ink)"
            strokeWidth={slotBorder}
          />
          <text
            x={slot.x + slot.width / 2}
            y={slot.y + slot.height / 2}
            textAnchor="middle"
            dominantBaseline="central"
            fill="var(--booth-green)"
            fontSize={fontSize}
            fontFamily="var(--font-geist-mono), monospace"
            fontWeight="700"
          >
            {index + 1}
          </text>
        </g>
      ))}
      <rect
        x={(layout.width - footerWidth) / 2}
        y={footerY}
        width={footerWidth}
        height={Math.max(4, layout.width * 0.014)}
        fill="var(--ink)"
        opacity="0.72"
      />
    </svg>
  );
}
