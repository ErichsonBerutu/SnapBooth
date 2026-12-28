import {
  Canvas,
  Circle,
  FabricImage,
  IText,
  Polygon,
  Rect,
  type FabricObject,
} from "fabric";
import { applyPhotoFilter } from "@/lib/editor/image-filters";
import { rasterizeStickerToPng } from "@/lib/editor/sticker-rasterizer";
import type { CapturedPhoto } from "@/lib/booth-session-storage";
import type {
  ActiveDecorationInfo,
  PhotoFilterId,
  StickerItem,
} from "@/types/editor";
import type { TemplateRecord } from "@/types/template";

type SnapObjectMeta = {
  snapRole?: "frame" | "decoration" | "photo" | "footer" | "text" | "sticker";
  snapLabel?: string;
  slotIndex?: number;
};

type TaggedFabricObject = FabricObject & { data?: SnapObjectMeta };

function setMeta(obj: FabricObject, meta: SnapObjectMeta) {
  (obj as TaggedFabricObject).data = meta;
}

function getMeta(obj: FabricObject | undefined): SnapObjectMeta | undefined {
  return (obj as TaggedFabricObject | undefined)?.data;
}

function lockObject(obj: FabricObject) {
  obj.set({
    selectable: false,
    evented: false,
    hasControls: false,
    hasBorders: false,
    lockMovementX: true,
    lockMovementY: true,
    hoverCursor: "default",
  });
}

function styleDecorationControls(obj: FabricObject) {
  obj.set({
    cornerColor: "#ffffff",
    cornerStrokeColor: "#7c5cfa",
    cornerStyle: "circle",
    cornerSize: 16,
    transparentCorners: false,
    borderColor: "#7c5cfa",
    borderScaleFactor: 2.2,
    borderDashArray: [6, 4],
    padding: 8,
    rotatingPointOffset: 28,
  });
}

function isLightHex(hex: string): boolean {
  const cleaned = hex.replace("#", "");
  if (cleaned.length !== 6) return true;
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62;
}

function formatTodayDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}.${m}.${d}`;
}

export interface SnapBoothEngineCallbacks {
  onSelectionChange?: (info: ActiveDecorationInfo | null) => void;
}

/**
 * Encapsulates all Fabric.js editing operations outside React components.
 * Keeps original captured photos immutable and renders filtered copies non-destructively.
 */
export class SnapBoothCanvasEngine {
  private canvas: Canvas;
  private template: TemplateRecord;
  private originalPhotos: CapturedPhoto[];
  private currentBgColor: string;
  private currentFilter: PhotoFilterId = "original";
  private currentZoom = 1;
  private photoObjects: Map<number, FabricImage> = new Map();
  private filterCache: Map<string, string[]> = new Map();
  private callbacks: SnapBoothEngineCallbacks;
  private disposed = false;

  constructor(
    canvasElement: HTMLCanvasElement,
    template: TemplateRecord,
    originalPhotos: CapturedPhoto[],
    callbacks: SnapBoothEngineCallbacks = {}
  ) {
    this.template = template;
    // Clone metadata references while keeping original PNG data URLs untouched.
    this.originalPhotos = originalPhotos.map((p) => ({ ...p }));
    this.currentBgColor = template.backgroundColor;
    this.callbacks = callbacks;

    this.canvas = new Canvas(canvasElement, {
      width: template.canvasWidth,
      height: template.canvasHeight,
      backgroundColor: template.backgroundColor,
      preserveObjectStacking: true,
      selection: true,
      enableRetinaScaling: true,
    });

    this.bindSelectionEvents();
  }

  private bindSelectionEvents() {
    const emitSelection = () => {
      if (this.disposed) return;
      const active = this.canvas.getActiveObject();
      if (!active) {
        this.callbacks.onSelectionChange?.(null);
        return;
      }
      const meta = getMeta(active);
      if (meta?.snapRole === "text" || meta?.snapRole === "sticker") {
        this.callbacks.onSelectionChange?.({
          type: meta.snapRole,
          label:
            meta.snapRole === "text" && active instanceof IText
              ? active.text.slice(0, 22) || "Text"
              : meta.snapLabel ?? "Sticker",
        });
      } else {
        this.callbacks.onSelectionChange?.(null);
      }
    };

    this.canvas.on("selection:created", emitSelection);
    this.canvas.on("selection:updated", emitSelection);
    this.canvas.on("selection:cleared", () => {
      if (!this.disposed) this.callbacks.onSelectionChange?.(null);
    });
    this.canvas.on("text:changed", emitSelection);
  }

  async initialize(): Promise<void> {
    if (this.disposed) return;
    await this.rebuildBaseComposition("original");
  }

  setViewportSize(displayWidth: number, displayHeight: number): void {
    if (this.disposed) return;
    const zoom = Math.min(
      displayWidth / this.template.canvasWidth,
      displayHeight / this.template.canvasHeight
    );
    const safeZoom = Math.max(0.15, Math.min(1.5, zoom));
    this.currentZoom = safeZoom;

    this.canvas.setDimensions({
      width: Math.round(this.template.canvasWidth * safeZoom),
      height: Math.round(this.template.canvasHeight * safeZoom),
    });
    this.canvas.setZoom(safeZoom);
    this.canvas.renderAll();
  }

  private addFrameBackgroundAndDecorations() {
    const { canvasWidth: W, canvasHeight: H, accentColor, decoration } =
      this.template;
    const isLight = isLightHex(this.currentBgColor);
    const inkColor = isLight ? "#231B35" : "#FFFFFF";
    const mutedInk = isLight ? "rgba(35, 27, 53, 0.58)" : "rgba(255, 255, 255, 0.72)";

    // Background plate
    const bgPlate = new Rect({
      left: 0,
      top: 0,
      width: W,
      height: H,
      originX: "left",
      originY: "top",
      fill: this.currentBgColor,
      stroke: isLight ? "rgba(35,27,53,0.08)" : "rgba(255,255,255,0.12)",
      strokeWidth: 2,
    });
    lockObject(bgPlate);
    setMeta(bgPlate, { snapRole: "frame" });
    this.canvas.add(bgPlate);

    // Subtle decorative motifs matching template style
    if (decoration === "dots") {
      for (let dy = 26; dy < H; dy += 44) {
        for (let dx = 26; dx < W; dx += 44) {
          const dot = new Circle({
            left: dx,
            top: dy,
            radius: 3.5,
            originX: "center",
            originY: "center",
            fill: accentColor,
            opacity: 0.25,
          });
          lockObject(dot);
          setMeta(dot, { snapRole: "decoration" });
          this.canvas.add(dot);
        }
      }
    }

    if (decoration === "border-double") {
      const inner = new Rect({
        left: 20,
        top: 20,
        width: W - 40,
        height: H - 40,
        originX: "left",
        originY: "top",
        fill: "transparent",
        stroke: accentColor,
        strokeWidth: 2,
        opacity: 0.48,
      });
      lockObject(inner);
      setMeta(inner, { snapRole: "decoration" });
      this.canvas.add(inner);
    }

    if (decoration === "film-holes") {
      const holeW = 28;
      const holeH = 36;
      const leftX = 22;
      const rightX = W - leftX - holeW;
      for (let hy = 46; hy < H - 70; hy += 76) {
        const lh = new Rect({
          left: leftX,
          top: hy,
          width: holeW,
          height: holeH,
          rx: 5,
          ry: 5,
          originX: "left",
          originY: "top",
          fill: inkColor,
          opacity: 0.22,
        });
        const rh = new Rect({
          left: rightX,
          top: hy,
          width: holeW,
          height: holeH,
          rx: 5,
          ry: 5,
          originX: "left",
          originY: "top",
          fill: inkColor,
          opacity: 0.22,
        });
        lockObject(lh);
        lockObject(rh);
        setMeta(lh, { snapRole: "decoration" });
        setMeta(rh, { snapRole: "decoration" });
        this.canvas.add(lh, rh);
      }
    }

    if (decoration === "stars") {
      const points = [
        { cx: W * 0.12, cy: H * 0.035, s: 11 },
        { cx: W * 0.88, cy: H * 0.04, s: 9 },
        { cx: W * 0.12, cy: H * 0.945, s: 9 },
        { cx: W * 0.88, cy: H * 0.91, s: 12 },
      ];
      for (const p of points) {
        const star = new Polygon(
          [
            { x: p.cx, y: p.cy - p.s },
            { x: p.cx + p.s * 0.28, y: p.cy - p.s * 0.28 },
            { x: p.cx + p.s, y: p.cy },
            { x: p.cx + p.s * 0.28, y: p.cy + p.s * 0.28 },
            { x: p.cx, y: p.cy + p.s },
            { x: p.cx - p.s * 0.28, y: p.cy + p.s * 0.28 },
            { x: p.cx - p.s, y: p.cy },
            { x: p.cx - p.s * 0.28, y: p.cy - p.s * 0.28 },
          ],
          {
            originX: "center",
            originY: "center",
            fill: accentColor,
            opacity: 0.72,
          }
        );
        lockObject(star);
        setMeta(star, { snapRole: "decoration" });
        this.canvas.add(star);
      }
    }

    if (decoration === "confetti") {
      const palette = ["#EC6FA5", "#A78BFA", "#F9A8D4"];
      const specks = [
        { x: 0.1, y: 0.025, r: 6 },
        { x: 0.24, y: 0.032, r: 4.5 },
        { x: 0.78, y: 0.022, r: 5.5 },
        { x: 0.9, y: 0.032, r: 4.5 },
        { x: 0.11, y: 0.925, r: 6 },
        { x: 0.22, y: 0.958, r: 5 },
        { x: 0.81, y: 0.93, r: 5.5 },
        { x: 0.9, y: 0.955, r: 4.5 },
      ];
      specks.forEach((sp, i) => {
        const dot = new Circle({
          left: W * sp.x,
          top: H * sp.y,
          radius: sp.r,
          originX: "center",
          originY: "center",
          fill: palette[i % palette.length],
          opacity: 0.72,
        });
        lockObject(dot);
        setMeta(dot, { snapRole: "decoration" });
        this.canvas.add(dot);
      });
    }

    // Footer brand mark
    const footerTop =
      W === 1000 ? H * 0.855 : this.template.photoCount === 3 ? H * 0.878 : H * 0.892;

    const brandText = new IText("SnapBooth", {
      left: W / 2,
      top: footerTop + 26,
      originX: "center",
      originY: "center",
      fontFamily: "Plus Jakarta Sans, DM Sans, system-ui, sans-serif",
      fontWeight: 700,
      fontSize: W === 1000 ? 34 : 26,
      fill: inkColor,
      textAlign: "center",
    });
    lockObject(brandText);
    setMeta(brandText, { snapRole: "footer" });
    this.canvas.add(brandText);

    if (this.template.caption) {
      const capText = new IText(this.template.caption, {
        left: W / 2,
        top: footerTop + (W === 1000 ? 60 : 56),
        originX: "center",
        originY: "center",
        fontFamily:
          this.template.fontStyle === "mono"
            ? "JetBrains Mono, Consolas, monospace"
            : this.template.fontStyle === "serif"
              ? "Georgia, serif"
              : this.template.fontStyle === "script"
                ? "Caveat, cursive"
                : "DM Sans, system-ui, sans-serif",
        fontSize:
          this.template.fontStyle === "script"
            ? W === 1000
              ? 30
              : 24
            : W === 1000
              ? 18
              : 14,
        fill: mutedInk,
        textAlign: "center",
      });
      lockObject(capText);
      setMeta(capText, { snapRole: "footer" });
      this.canvas.add(capText);
    }

    const dateText = new IText(formatTodayDate(), {
      left: W / 2,
      top: footerTop + (W === 1000 ? 88 : 80),
      originX: "center",
      originY: "center",
      fontFamily: "JetBrains Mono, Consolas, monospace",
      fontSize: W === 1000 ? 13 : 11,
      charSpacing: 160,
      fill: mutedInk,
      textAlign: "center",
    });
    lockObject(dateText);
    setMeta(dateText, { snapRole: "footer" });
    this.canvas.add(dateText);
  }

  private async getFilteredPhotoUrls(filterId: PhotoFilterId): Promise<string[]> {
    const cached = this.filterCache.get(filterId);
    if (cached) return cached;

    const results = await Promise.all(
      this.originalPhotos.map((photo) =>
        applyPhotoFilter(photo.dataUrl, filterId)
      )
    );
    this.filterCache.set(filterId, results);
    return results;
  }

  private async buildPhotoSlotImage(
    dataUrl: string,
    slotIndex: number
  ): Promise<FabricImage | null> {
    const slot = this.template.photoSlots[slotIndex];
    if (!slot) return null;

    const { canvasWidth: W, canvasHeight: H } = this.template;
    const slotX = (slot.x / 100) * W;
    const slotY = (slot.y / 100) * H;
    const slotW = (slot.width / 100) * W;
    const slotH = (slot.height / 100) * H;

    const img = await FabricImage.fromURL(dataUrl, {
      crossOrigin: "anonymous",
    });
    if (this.disposed) return null;

    const natW = img.width || 1;
    const natH = img.height || 1;
    // Cover scaling matching camera preview nicely.
    const coverScale = Math.max(slotW / natW, slotH / natH);

    const clip = new Rect({
      left: slotX + slotW / 2,
      top: slotY + slotH / 2,
      width: slotW,
      height: slotH,
      rx: slot.borderRadius,
      ry: slot.borderRadius,
      originX: "center",
      originY: "center",
      absolutePositioned: true,
    });

    img.set({
      left: slotX + slotW / 2,
      top: slotY + slotH / 2,
      originX: "center",
      originY: "center",
      scaleX: coverScale,
      scaleY: coverScale,
      clipPath: clip,
    });

    lockObject(img);
    setMeta(img, { snapRole: "photo", slotIndex });
    return img;
  }

  private async rebuildBaseComposition(filterId: PhotoFilterId): Promise<void> {
    // Preserve any user-added text & sticker decorations across filter/background updates.
    const decorations = this.canvas
      .getObjects()
      .filter((obj) => {
        const role = getMeta(obj)?.snapRole;
        return role === "text" || role === "sticker";
      });

    const activeObj = this.canvas.getActiveObject();

    this.canvas.clear();
    this.canvas.backgroundColor = this.currentBgColor;
    this.photoObjects.clear();

    this.addFrameBackgroundAndDecorations();

    const filteredUrls = await this.getFilteredPhotoUrls(filterId);
    if (this.disposed) return;

    for (let i = 0; i < this.template.photoSlots.length; i++) {
      const src = filteredUrls[i];
      if (!src) continue;
      const photoObj = await this.buildPhotoSlotImage(src, i);
      if (this.disposed) return;
      if (photoObj) {
        this.photoObjects.set(i, photoObj);
        this.canvas.add(photoObj);
      }
    }

    // Re-add user decorations cleanly on top of frame & photos.
    for (const deco of decorations) {
      deco.dirty = true;
      deco.setCoords();
      this.canvas.add(deco);
      this.canvas.bringObjectToFront(deco);
    }

    if (activeObj && decorations.includes(activeObj)) {
      this.canvas.setActiveObject(activeObj);
    }

    this.canvas.renderAll();
  }

  async setFilter(filterId: PhotoFilterId): Promise<void> {
    if (this.disposed || filterId === this.currentFilter) return;
    this.currentFilter = filterId;
    await this.rebuildBaseComposition(filterId);
  }

  async setBackgroundColor(hex: string): Promise<void> {
    if (this.disposed || !hex) return;
    this.currentBgColor = hex;
    await this.rebuildBaseComposition(this.currentFilter);
  }

  addText(options: {
    text: string;
    color: string;
    fontFamily: string;
    fontWeight?: string | number;
  }): void {
    if (this.disposed) return;
    const { canvasWidth: W, canvasHeight: H } = this.template;

    const textObj = new IText(options.text, {
      left: W / 2,
      top: H * 0.48,
      originX: "center",
      originY: "center",
      fontFamily: options.fontFamily,
      fontWeight: options.fontWeight ?? 700,
      fontSize: W === 1000 ? 52 : 42,
      fill: options.color,
      textAlign: "center",
      editable: true,
    });

    styleDecorationControls(textObj);
    setMeta(textObj, { snapRole: "text", snapLabel: options.text });

    this.canvas.add(textObj);
    this.canvas.setActiveObject(textObj);
    this.canvas.renderAll();
  }

  addDateStamp(options: { color: string; fontFamily: string }): void {
    this.addText({
      text: formatTodayDate(),
      color: options.color,
      fontFamily: options.fontFamily,
      fontWeight: 500,
    });
  }

  async addSticker(sticker: StickerItem): Promise<void> {
    if (this.disposed) return;
    const { canvasWidth: W, canvasHeight: H } = this.template;

    // Rasterize SVG sticker into a padded high-res PNG bitmap so Fabric renders
    // the full sticker cleanly and exports it reliably to PNG on all browsers.
    const raster = await rasterizeStickerToPng(sticker, 4);
    if (this.disposed) return;

    const imgEl = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = (err) => reject(err);
      el.src = raster.dataUrl;
    });
    if (this.disposed) return;

    if (typeof imgEl.decode === "function") {
      try {
        await imgEl.decode();
      } catch {
        // Ignore if already decoded after onload.
      }
    }
    if (this.disposed) return;

    const img = new FabricImage(imgEl, {
      originX: "center",
      originY: "center",
      // Disable Fabric object cache so stickers stay razor-sharp & unclipped
      // at every zoom level and during high-res PNG export.
      objectCaching: false,
    });

    // Scale proportionally to fit cleanly inside the strip without clipping wide badges.
    const maxWidth = W === 1000 ? 220 : 185;
    const maxHeight = W === 1000 ? 175 : 150;
    const scale = Math.min(
      maxWidth / Math.max(1, raster.width),
      maxHeight / Math.max(1, raster.height)
    );

    const halfW = (raster.width * scale) / 2;
    const halfH = (raster.height * scale) / 2;

    // Offset new stickers slightly so multiple additions don't overlap directly,
    // while clamping strictly inside canvas margins.
    const existingCount = this.canvas
      .getObjects()
      .filter((o) => getMeta(o)?.snapRole === "sticker").length;
    const offset = (existingCount % 4) * 24 - 24;
    const margin = 24;

    const left = Math.max(
      halfW + margin,
      Math.min(W - halfW - margin, W / 2 + offset)
    );
    const top = Math.max(
      halfH + margin,
      Math.min(H - halfH - margin, H * 0.42 + offset)
    );

    img.set({
      left,
      top,
      scaleX: scale,
      scaleY: scale,
      originX: "center",
      originY: "center",
      objectCaching: false,
    });

    styleDecorationControls(img);
    setMeta(img, { snapRole: "sticker", snapLabel: sticker.label });

    this.canvas.add(img);
    this.canvas.bringObjectToFront(img);
    img.setCoords();
    this.canvas.setActiveObject(img);
    this.canvas.requestRenderAll();
  }

  isEditingText(): boolean {
    const active = this.canvas.getActiveObject();
    return Boolean(active instanceof IText && active.isEditing);
  }

  removeSelected(): boolean {
    if (this.disposed) return false;
    const active = this.canvas.getActiveObject();
    if (!active) return false;

    const role = getMeta(active)?.snapRole;
    if (role !== "text" && role !== "sticker") return false;

    this.canvas.remove(active);
    this.canvas.discardActiveObject();
    this.canvas.renderAll();
    this.callbacks.onSelectionChange?.(null);
    return true;
  }

  async resetAll(): Promise<void> {
    if (this.disposed) return;
    this.currentBgColor = this.template.backgroundColor;
    this.currentFilter = "original";

    // Remove all user decorations before rebuilding clean template & original photos.
    const toRemove = this.canvas
      .getObjects()
      .filter((obj) => {
        const role = getMeta(obj)?.snapRole;
        return role === "text" || role === "sticker";
      });
    toRemove.forEach((obj) => this.canvas.remove(obj));

    this.canvas.discardActiveObject();
    await this.rebuildBaseComposition("original");
    this.callbacks.onSelectionChange?.(null);
  }

  /**
   * Exports the exact composition at crisp 2× high resolution with all editor
   * selection handles, bounding boxes, and viewport zoom cleanly removed.
   */
  exportHighResPng(multiplier = 2): string {
    const prevZoom = this.currentZoom;
    const prevW = this.canvas.getWidth();
    const prevH = this.canvas.getHeight();
    const prevVp = [...this.canvas.viewportTransform] as typeof this.canvas.viewportTransform;
    const active = this.canvas.getActiveObject();

    // Clear selection controls & ensure every decoration renders fresh on export.
    this.canvas.discardActiveObject();
    for (const obj of this.canvas.getObjects()) {
      const role = getMeta(obj)?.snapRole;
      if (role === "sticker" || role === "text") {
        obj.dirty = true;
        obj.setCoords();
      }
    }

    try {
      this.canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
      this.canvas.setDimensions({
        width: this.template.canvasWidth,
        height: this.template.canvasHeight,
      });
      this.canvas.renderAll();

      const exportCanvas = this.canvas.toCanvasElement(multiplier, {
        left: 0,
        top: 0,
        width: this.template.canvasWidth,
        height: this.template.canvasHeight,
      });

      return exportCanvas.toDataURL("image/png", 1);
    } finally {
      // Restore live preview viewport and selection state cleanly.
      this.canvas.setDimensions({ width: prevW, height: prevH });
      this.canvas.setViewportTransform(prevVp);
      this.canvas.setZoom(prevZoom);
      if (active) {
        this.canvas.setActiveObject(active);
      }
      this.canvas.requestRenderAll();
    }
  }

  dispose(): void {
    this.disposed = true;
    this.photoObjects.clear();
    this.filterCache.clear();
    try {
      void this.canvas.dispose();
    } catch {
      // Ignore cleanup errors on already-unmounted canvases.
    }
  }
}
