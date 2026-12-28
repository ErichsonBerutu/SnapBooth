import type { PhotoFilterId } from "@/types/editor";

function clamp(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

/**
 * Pure non-destructive image filter processor using the HTML Canvas API.
 * Always reads from the original immutable captured PNG dataUrl and returns
 * a brand-new filtered PNG dataUrl without touching the source image.
 */
export async function applyPhotoFilter(
  originalDataUrl: string,
  filterId: PhotoFilterId
): Promise<string> {
  if (filterId === "original") {
    return originalDataUrl;
  }

  const image = await loadHtmlImage(originalDataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth || image.width;
  canvas.height = image.naturalHeight || image.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return originalDataUrl;

  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    switch (filterId) {
      case "bw": {
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const contrasted = (lum - 128) * 1.1 + 132;
        data[i] = data[i + 1] = data[i + 2] = clamp(contrasted);
        break;
      }
      case "sepia": {
        const nr = r * 0.393 + g * 0.769 + b * 0.189;
        const ng = r * 0.349 + g * 0.686 + b * 0.168;
        const nb = r * 0.272 + g * 0.534 + b * 0.131;
        data[i] = clamp(nr * 0.9 + r * 0.1 + 6);
        data[i + 1] = clamp(ng * 0.9 + g * 0.1 + 4);
        data[i + 2] = clamp(nb * 0.9 + b * 0.1);
        break;
      }
      case "warm": {
        data[i] = clamp(r * 1.09 + 14);
        data[i + 1] = clamp(g * 1.03 + 6);
        data[i + 2] = clamp(b * 0.91 - 6);
        break;
      }
      case "cool": {
        data[i] = clamp(r * 0.92 - 4);
        data[i + 1] = clamp(g * 1.01 + 4);
        data[i + 2] = clamp(b * 1.12 + 16);
        break;
      }
      case "dreamy": {
        // Soft pastel glow with subtle lavender-pink lift & reduced harsh contrast.
        const softR = (r - 128) * 0.9 + 144 + 8;
        const softG = (g - 128) * 0.89 + 140;
        const softB = (b - 128) * 0.9 + 146 + 12;
        data[i] = clamp(softR);
        data[i + 1] = clamp(softG);
        data[i + 2] = clamp(softB);
        break;
      }
      default:
        break;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Add subtle translucent dreamy bloom veil for the Dreamy preset.
  if (filterId === "dreamy") {
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "rgba(237, 231, 250, 0.16)");
    grad.addColorStop(1, "rgba(252, 231, 243, 0.16)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  return canvas.toDataURL("image/png");
}

export function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}
