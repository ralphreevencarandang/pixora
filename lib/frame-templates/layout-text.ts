import { getContrastTextColor } from "@/lib/frame-colors";
import {
  getCrushBannerRect,
  getCrushCalloutRect,
  getNorthPoleWishlistRect,
  type FrameArtLayout,
} from "@/lib/frame-templates/frame-layout";
import { resolveFrameText } from "@/lib/frame-templates/fonts";
import type { FrameFontId, FrameTemplate, FrameTextLayer } from "@/lib/frame-templates/types";

export type CompactTextItem = {
  id: string;
  text: string;
  font: FrameFontId;
  weight?: number;
  x: number;
  y: number;
  size: number;
  color: string;
  align: "left" | "center" | "right";
  maxWidth: number;
  lineHeight: number;
  letterSpacing: number;
};

type CompactTextOptions = {
  date: Date;
  borderText?: string | null;
  showBorderDate?: boolean;
  effectiveBackground: string;
};

type TextPlacement = {
  x: number;
  y: number;
  size?: number;
  maxWidth?: number;
  align?: "left" | "center" | "right";
  color?: string;
};

export function buildCompactTextItems(
  template: FrameTemplate,
  layout: FrameArtLayout,
  options: CompactTextOptions,
): CompactTextItem[] {
  const layers = new Map<string, FrameTextLayer>();
  for (const layer of template.textLayers) {
    if (layer.id) layers.set(layer.id, layer);
  }
  const items: CompactTextItem[] = [];
  const scale = layout.scale;
  const borderInset =
    template.border.kind === "pattern"
      ? (template.border.inset ?? 0.02) * layout.width
      : template.border.kind === "text"
        ? (template.border.inset ?? 0.03) * layout.width
        : 0;
  const safeInset = Math.max(borderInset + 4 * scale, 8 * scale);
  const header = {
    x: layout.header.x,
    y: layout.header.y + safeInset,
    width: layout.header.width,
    height: Math.max(1, layout.header.height - safeInset - 4 * scale),
  };
  const footer = {
    x: layout.footer.x,
    y: layout.footer.y + 4 * scale,
    width: layout.footer.width,
    height: Math.max(1, layout.height - safeInset - (layout.footer.y + 4 * scale)),
  };
  const centerX = layout.width / 2;
  const footerCenterX = footer.x + footer.width / 2;

  function add(id: string, placement: TextPlacement) {
    const layer = layers.get(id);
    if (!layer) return;
    if (layer.role === "date" && options.showBorderDate === false) return;
    let text = resolveFrameText(layer, template, options.date, options.borderText);
    if (layer.uppercase) text = text.toUpperCase();
    if (!text.trim()) return;
    const color =
      template.recolorable && layer.autoContrast
        ? getContrastTextColor(options.effectiveBackground)
        : (placement.color ?? layer.color);
    items.push({
      id,
      text,
      font: layer.font,
      weight: layer.weight,
      x: placement.x,
      y: placement.y,
      size: placement.size ?? layer.size * scale,
      color,
      align: placement.align ?? layer.align ?? "center",
      maxWidth: placement.maxWidth ?? (layer.maxWidth ?? 0.9) * layout.width,
      lineHeight: layer.lineHeight ?? 1.12,
      letterSpacing: layer.letterSpacing ?? 0,
    });
  }

  switch (template.id) {
    case "daily-us": {
      add("masthead", {
        x: centerX,
        y: header.y + header.height * 0.32,
        size: 58 * scale,
        maxWidth: header.width * 0.94,
        align: "center",
      });
      add("headline", {
        x: centerX,
        y: header.y + header.height * 0.68,
        size: 24 * scale,
        maxWidth: header.width * 0.92,
        align: "center",
      });
      add("footer", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.36,
        size: 9 * scale,
        maxWidth: footer.width * 0.9,
        align: "center",
      });
      add("date", {
        x: footer.x,
        y: footer.y + footer.height * 0.78,
        size: 10 * scale,
        maxWidth: footer.width * 0.45,
        align: "left",
      });
      add("custom", {
        x: footer.x + footer.width,
        y: footer.y + footer.height * 0.78,
        size: 10 * scale,
        maxWidth: footer.width * 0.45,
        align: "right",
      });
      break;
    }

    case "daily-crush": {
      const banner = getCrushBannerRect(layout);
      const callout = getCrushCalloutRect(layout);
      const rightX = callout.x + callout.width + 14 * scale;
      const rightWidth = footer.x + footer.width - rightX;
      add("masthead", {
        x: centerX,
        y: banner.y + banner.height * 0.55,
        size: 42 * scale,
        maxWidth: banner.width * 0.94,
        align: "center",
        color: "#FFFFFF",
      });
      add("headline", {
        x: centerX,
        y: header.y + header.height * 0.77,
        size: 26 * scale,
        maxWidth: header.width * 0.92,
        align: "center",
      });
      add("callout-title", {
        x: callout.x + 12 * scale,
        y: callout.y + callout.height * 0.3,
        size: 13 * scale,
        maxWidth: callout.width - 24 * scale,
        align: "left",
        color: "#FFFFFF",
      });
      add("callout-copy", {
        x: callout.x + 12 * scale,
        y: callout.y + callout.height * 0.62,
        size: 9.5 * scale,
        maxWidth: callout.width - 24 * scale,
        align: "left",
        color: "#FFFFFF",
      });
      add("pull-quote", {
        x: rightX + rightWidth / 2,
        y: footer.y + footer.height * 0.34,
        size: 17 * scale,
        maxWidth: rightWidth,
        align: "center",
      });
      add("date", {
        x: rightX,
        y: footer.y + footer.height * 0.68,
        size: 9.5 * scale,
        maxWidth: rightWidth,
        align: "left",
      });
      add("custom", {
        x: rightX,
        y: footer.y + footer.height * 0.86,
        size: 9 * scale,
        maxWidth: rightWidth,
        align: "left",
      });
      break;
    }

    case "angie-times": {
      add("masthead", {
        x: centerX,
        y: header.y + header.height * 0.24,
        size: 46 * scale,
        maxWidth: header.width * 0.94,
        align: "center",
      });
      add("subtitle", {
        x: centerX,
        y: header.y + header.height * 0.53,
        size: 14 * scale,
        maxWidth: header.width * 0.9,
        align: "center",
      });
      add("headline", {
        x: centerX,
        y: header.y + header.height * 0.79,
        size: 20 * scale,
        maxWidth: header.width * 0.94,
        align: "center",
      });
      const columns = [
        { heading: "article-1-heading", copy: "article-1-copy" },
        { heading: "article-2-heading", copy: "article-2-copy" },
        { heading: "article-3-heading", copy: "article-3-copy" },
      ];
      const columnWidth = footer.width * 0.29;
      const columnX = [
        footer.x + footer.width * 0.02,
        footer.x + footer.width * 0.35,
        footer.x + footer.width * 0.68,
      ];
      columns.forEach((column, index) => {
        add(column.heading, {
          x: columnX[index],
          y: footer.y + footer.height * 0.18,
          size: 10.5 * scale,
          maxWidth: columnWidth,
          align: "left",
        });
        add(column.copy, {
          x: columnX[index],
          y: footer.y + footer.height * 0.52,
          size: 7.5 * scale,
          maxWidth: columnWidth,
          align: "left",
        });
      });
      add("date", {
        x: footer.x,
        y: footer.y + footer.height * 0.9,
        size: 9 * scale,
        maxWidth: footer.width * 0.45,
        align: "left",
      });
      add("custom", {
        x: footer.x + footer.width,
        y: footer.y + footer.height * 0.9,
        size: 9 * scale,
        maxWidth: footer.width * 0.45,
        align: "right",
      });
      break;
    }

    case "north-pole-post": {
      add("masthead", {
        x: centerX,
        y: header.y + header.height * 0.28,
        size: 44 * scale,
        maxWidth: header.width * 0.94,
        align: "center",
        color: "#A62B2B",
      });
      add("headline", {
        x: centerX,
        y: header.y + header.height * 0.62,
        size: 25 * scale,
        maxWidth: header.width * 0.92,
        align: "center",
      });
      add("date", {
        x: footer.x + footer.width * 0.02,
        y: header.y + header.height * 0.88,
        size: 9 * scale,
        maxWidth: header.width * 0.45,
        align: "left",
      });
      add("custom", {
        x: footer.x + footer.width * 0.98,
        y: header.y + header.height * 0.88,
        size: 9 * scale,
        maxWidth: header.width * 0.45,
        align: "right",
      });
      const columnWidth = footer.width * 0.29;
      const columnX = [footer.x + footer.width * 0.02, footer.x + footer.width * 0.35];
      const columns = [
        { heading: "article-1-heading", copy: "article-1-copy" },
        { heading: "article-2-heading", copy: "article-2-copy" },
      ];
      columns.forEach((column, index) => {
        add(column.heading, {
          x: columnX[index],
          y: footer.y + footer.height * 0.18,
          size: 10 * scale,
          maxWidth: columnWidth,
          align: "left",
        });
        add(column.copy, {
          x: columnX[index],
          y: footer.y + footer.height * 0.52,
          size: 7.5 * scale,
          maxWidth: columnWidth,
          align: "left",
        });
      });
      const wishlist = getNorthPoleWishlistRect(layout);
      add("wishlist-title", {
        x: wishlist.x + wishlist.width / 2,
        y: wishlist.y + wishlist.height * 0.22,
        size: 11 * scale,
        maxWidth: wishlist.width - 12 * scale,
        align: "center",
      });
      add("wishlist-copy", {
        x: wishlist.x + wishlist.width / 2,
        y: wishlist.y + wishlist.height * 0.59,
        size: 7.8 * scale,
        maxWidth: wishlist.width - 12 * scale,
        align: "center",
      });
      break;
    }

    case "denim-stars": {
      add("title", {
        x: centerX,
        y: header.y + header.height * 0.38,
        size: 32 * scale,
        maxWidth: header.width * 0.92,
        align: "center",
      });
      add("subtitle", {
        x: centerX,
        y: header.y + header.height * 0.68,
        size: 10 * scale,
        maxWidth: header.width * 0.9,
        align: "center",
      });
      add("date", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.26,
        size: 13 * scale,
        maxWidth: footer.width * 0.9,
        align: "center",
      });
      add("custom", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.54,
        size: 10.5 * scale,
        maxWidth: footer.width * 0.9,
        align: "center",
      });
      add("footer", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.79,
        size: 8.5 * scale,
        maxWidth: footer.width * 0.9,
        align: "center",
      });
      break;
    }

    case "painterly-meadow": {
      add("title", {
        x: centerX,
        y: header.y + header.height * 0.38,
        size: 32 * scale,
        maxWidth: header.width * 0.9,
        align: "center",
      });
      add("subtitle", {
        x: centerX,
        y: header.y + header.height * 0.68,
        size: 9.5 * scale,
        maxWidth: header.width * 0.88,
        align: "center",
      });
      add("date", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.32,
        size: 10 * scale,
        maxWidth: footer.width * 0.8,
        align: "center",
      });
      add("custom", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.6,
        size: 9 * scale,
        maxWidth: footer.width * 0.8,
        align: "center",
      });
      break;
    }

    case "watercolor-checker": {
      add("title", {
        x: centerX,
        y: header.y + header.height * 0.36,
        size: 30 * scale,
        maxWidth: header.width * 0.92,
        align: "center",
      });
      add("subtitle", {
        x: centerX,
        y: header.y + header.height * 0.66,
        size: 9.5 * scale,
        maxWidth: header.width * 0.88,
        align: "center",
      });
      add("date", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.22,
        size: 11 * scale,
        maxWidth: footer.width * 0.85,
        align: "center",
      });
      add("custom", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.48,
        size: 10 * scale,
        maxWidth: footer.width * 0.85,
        align: "center",
      });
      add("footer", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.75,
        size: 8.5 * scale,
        maxWidth: footer.width * 0.85,
        align: "center",
      });
      break;
    }

    case "craft-paper": {
      add("title", {
        x: centerX,
        y: header.y + header.height * 0.5,
        size: 42 * scale,
        maxWidth: header.width * 0.85,
        align: "center",
      });
      add("date", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.36,
        size: 11 * scale,
        maxWidth: footer.width * 0.8,
        align: "center",
      });
      add("footer", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.68,
        size: 8 * scale,
        maxWidth: footer.width * 0.8,
        align: "center",
      });
      break;
    }

    case "pink-envelope": {
      add("title", {
        x: centerX,
        y: header.y + header.height * 0.16,
        size: 28 * scale,
        maxWidth: header.width * 0.72,
        align: "center",
      });
      add("custom", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.3,
        size: 24 * scale,
        maxWidth: footer.width * 0.8,
        align: "center",
      });
      add("date", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.6,
        size: 9.5 * scale,
        maxWidth: footer.width * 0.8,
        align: "center",
      });
      add("footer", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.82,
        size: 8 * scale,
        maxWidth: footer.width * 0.8,
        align: "center",
      });
      break;
    }

    case "snowy-village": {
      add("title", {
        x: centerX,
        y: header.y + header.height * 0.36,
        size: 26 * scale,
        maxWidth: header.width * 0.68,
        align: "center",
      });
      add("subtitle", {
        x: centerX,
        y: header.y + header.height * 0.66,
        size: 9.5 * scale,
        maxWidth: header.width * 0.66,
        align: "center",
      });
      add("date", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.28,
        size: 10.5 * scale,
        maxWidth: footer.width * 0.58,
        align: "center",
      });
      add("custom", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.55,
        size: 10 * scale,
        maxWidth: footer.width * 0.58,
        align: "center",
      });
      add("footer", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.8,
        size: 8.5 * scale,
        maxWidth: footer.width * 0.58,
        align: "center",
      });
      break;
    }

    case "gingerbread-gingham": {
      add("title", {
        x: centerX,
        y: header.y + header.height * 0.36,
        size: 25 * scale,
        maxWidth: header.width * 0.9,
        align: "center",
        color: "#FFF7EE",
      });
      add("subtitle", {
        x: centerX,
        y: header.y + header.height * 0.66,
        size: 9 * scale,
        maxWidth: header.width * 0.85,
        align: "center",
        color: "#F3E6D3",
      });
      add("date", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.2,
        size: 10.5 * scale,
        maxWidth: footer.width * 0.85,
        align: "center",
        color: "#FFF7EE",
      });
      add("custom", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.45,
        size: 10 * scale,
        maxWidth: footer.width * 0.85,
        align: "center",
        color: "#F3E6D3",
      });
      add("footer", {
        x: footerCenterX,
        y: footer.y + footer.height * 0.67,
        size: 8 * scale,
        maxWidth: footer.width * 0.85,
        align: "center",
        color: "#F3E6D3",
      });
      break;
    }

    case "fawn-toile": {
      add("title", {
        x: centerX,
        y: header.y + header.height * 0.36,
        size: 26 * scale,
        maxWidth: header.width * 0.85,
        align: "center",
      });
      add("subtitle", {
        x: centerX,
        y: header.y + header.height * 0.66,
        size: 9.5 * scale,
        maxWidth: header.width * 0.82,
        align: "center",
      });
      add("date", {
        x: footer.x,
        y: footer.y + footer.height * 0.3,
        size: 10.5 * scale,
        maxWidth: footer.width * 0.55,
        align: "left",
      });
      add("custom", {
        x: footer.x,
        y: footer.y + footer.height * 0.58,
        size: 22 * scale,
        maxWidth: footer.width * 0.55,
        align: "left",
      });
      add("footer", {
        x: footer.x,
        y: footer.y + footer.height * 0.82,
        size: 8 * scale,
        maxWidth: footer.width * 0.55,
        align: "left",
      });
      break;
    }

    default: {
      const topLayers = template.textLayers.filter((layer) => layer.y < 0.2).slice(0, 2);
      topLayers.forEach((layer, index) => {
        if (!layer.id) return;
        add(layer.id, {
          x: centerX,
          y: header.y + header.height * (topLayers.length === 1 ? 0.5 : index === 0 ? 0.32 : 0.68),
          maxWidth: header.width * 0.9,
          align: "center",
        });
      });
      const bottomLayers = template.textLayers
        .filter((layer) => layer.y > 0.82 && (layer.role === "date" || layer.role === "custom" || layer.id === "footer"))
        .slice(0, 2);
      bottomLayers.forEach((layer, index) => {
        if (!layer.id) return;
        add(layer.id, {
          x: footerCenterX,
          y: footer.y + footer.height * (bottomLayers.length === 1 ? 0.5 : index === 0 ? 0.36 : 0.66),
          maxWidth: footer.width * 0.85,
          align: "center",
        });
      });
      break;
    }
  }

  return items;
}
