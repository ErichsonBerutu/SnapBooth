import { stickerToDataUrl } from "@/lib/editor/presets";
import type { StickerItem } from "@/types/editor";

export interface RasterizedSticker {
  dataUrl: string;
  width: number;
  height: number;
  /** Logical SVG aspect width before raster upscaling. */
  logicalWidth: number;
  /** Logical SVG aspect height before raster upscaling. */
  logicalHeight: number;
}

const rasterCache = new Map<string, RasterizedSticker>();

function parseSvgDimensions(svg: string): { width: number; height: number } {
  const widthMatch = svg.match(/\bwidth=["'](\d+(?:\.\d+)?)(?:px)?["']/i);
  const heightMatch = svg.match(/\bheight=["'](\d+(?:\.\d+)?)(?:px)?["']/i);
  if (widthMatch && heightMatch) {
    return {
      width: Math.max(1, parseFloat(widthMatch[1])),
      height: Math.max(1, parseFloat(heightMatch[1])),
    };
  }

  const viewBoxMatch = svg.match(
    /\bviewBox=["']\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*["']/i
  );
  if (viewBoxMatch) {
    return {
      width: Math.max(1, parseFloat(viewBoxMatch[1])),
      height: Math.max(1, parseFloat(viewBoxMatch[2])),
    };
  }

  return { width: 140, height: 140 };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Converts an SVG sticker into a crisp, high-resolution, transparent PNG data URL
 * with explicit dimensions and safety padding.
 *
 * Why this matters:
 * 1. Avoids inconsistent browser SVG intrinsic sizes that clip/crop stickers in Fabric.js.
 * 2. Guarantees stickers always render reliably in canvas.toDataURL() PNG exports
 *    (even SVG badges containing <text>, where raw SVG data URLs are frequently skipped).
 */
export async function rasterizeStickerToPng(
  sticker: StickerItem,
  scale = 4
): Promise<RasterizedSticker> {
  const cacheKey = `${sticker.id}@${scale}`;
  const cached = rasterCache.get(cacheKey);
  if (cached) return cached;

  const { width: logicalWidth, height: logicalHeight } = parseSvgDimensions(
    sticker.svg
  );

  const svgUrl = stickerToDataUrl(sticker.svg);
  const svgImg = await loadImage(svgUrl);

  if (typeof svgImg.decode === "function") {
    try {
      await svgImg.decode();
    } catch {
      // Some browsers reject decode() for SVG data URLs even after onload succeeds.
    }
  }

  // Extra transparent margin guarantees zero edge clipping across browsers/anti-aliasing.
  const pad = Math.ceil(Math.max(logicalWidth, logicalHeight) * 0.04);
  const drawW = Math.round(logicalWidth * scale);
  const drawH = Math.round(logicalHeight * scale);
  const padPx = Math.round(pad * scale);

  const canvas = document.createElement("canvas");
  canvas.width = drawW + padPx * 2;
  canvas.height = drawH + padPx * 2;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not create 2D context for sticker rasterization.");
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(svgImg, padPx, padPx, drawW, drawH);

  const result: RasterizedSticker = {
    dataUrl: canvas.toDataURL("image/png"),
    width: canvas.width,
    height: canvas.height,
    logicalWidth: logicalWidth + pad * 2,
    logicalHeight: logicalHeight + pad * 2,
  };

  rasterCache.set(cacheKey, result);
  return result;
}
