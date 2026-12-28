"use client";

import * as React from "react";
import { SnapBoothCanvasEngine } from "@/lib/editor/fabric-engine";
import type { CapturedPhoto } from "@/lib/booth-session-storage";
import type {
  ActiveDecorationInfo,
  PhotoFilterId,
  StickerItem,
} from "@/types/editor";
import type { TemplateRecord } from "@/types/template";

interface UsePhotoEditorOptions {
  template: TemplateRecord | null;
  photos: CapturedPhoto[];
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export function usePhotoEditor({
  template,
  photos,
  containerRef,
}: UsePhotoEditorOptions) {
  const canvasElRef = React.useRef<HTMLCanvasElement | null>(null);
  const engineRef = React.useRef<SnapBoothCanvasEngine | null>(null);

  const [isReady, setIsReady] = React.useState(false);
  const [isBusy, setIsBusy] = React.useState(false);
  const [isExporting, setIsExporting] = React.useState(false);
  const [activeFilter, setActiveFilter] =
    React.useState<PhotoFilterId>("original");
  const [backgroundColor, setBackgroundColor] = React.useState(
    template?.backgroundColor ?? "#FFFFFF"
  );
  const [activeDecoration, setActiveDecoration] =
    React.useState<ActiveDecorationInfo | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const showFeedback = React.useCallback((message: string) => {
    setFeedback(message);
  }, []);

  React.useEffect(() => {
    if (!feedback) return;
    const t = window.setTimeout(() => setFeedback(null), 2600);
    return () => window.clearTimeout(t);
  }, [feedback]);

  const updateViewportFit = React.useCallback(() => {
    const engine = engineRef.current;
    const container = containerRef.current;
    if (!engine || !container || !template) return;

    const maxW = Math.max(220, container.clientWidth - 28);
    const maxH =
      window.innerWidth < 1024
        ? Math.min(540, window.innerHeight * 0.62)
        : Math.max(460, Math.min(680, window.innerHeight - 230));

    engine.setViewportSize(maxW, maxH);
  }, [containerRef, template]);

  // Initialize Fabric engine once template & photos are ready.
  React.useEffect(() => {
    const el = canvasElRef.current;
    if (!el || !template || photos.length === 0) return;

    const engine = new SnapBoothCanvasEngine(el, template, photos, {
      onSelectionChange: (info) => setActiveDecoration(info),
    });
    engineRef.current = engine;

    let cancelled = false;

    engine
      .initialize()
      .then(() => {
        if (cancelled) return;
        setBackgroundColor(template.backgroundColor);
        setActiveFilter("original");
        setIsReady(true);
        updateViewportFit();
      })
      .catch(() => {
        if (!cancelled) {
          setIsReady(true);
          showFeedback("Could not initialize photo canvas.");
        }
      });

    return () => {
      cancelled = true;
      engine.dispose();
      engineRef.current = null;
      setIsReady(false);
    };
  }, [template, photos, updateViewportFit, showFeedback]);

  // Keep canvas responsively scaled on window/container resize.
  React.useEffect(() => {
    const container = containerRef.current;
    if (!container || !isReady) return;

    updateViewportFit();
    const ro = new ResizeObserver(() => updateViewportFit());
    ro.observe(container);
    window.addEventListener("resize", updateViewportFit);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateViewportFit);
    };
  }, [containerRef, isReady, updateViewportFit]);

  // Keyboard Delete / Backspace removes active sticker or text (unless editing text inline).
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "Delete" || e.key === "Backspace") {
        const engine = engineRef.current;
        if (!engine || engine.isEditingText()) return;
        if (engine.removeSelected()) {
          e.preventDefault();
          showFeedback("Decoration removed.");
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showFeedback]);

  const selectFilter = React.useCallback(
    async (filterId: PhotoFilterId) => {
      const engine = engineRef.current;
      if (!engine || filterId === activeFilter) return;

      setIsBusy(true);
      setActiveFilter(filterId);
      try {
        await engine.setFilter(filterId);
      } finally {
        setIsBusy(false);
      }
    },
    [activeFilter]
  );

  const changeBackgroundColor = React.useCallback(async (hex: string) => {
    const engine = engineRef.current;
    if (!engine) return;
    setBackgroundColor(hex);
    await engine.setBackgroundColor(hex);
  }, []);

  const addText = React.useCallback(
    (options: {
      text: string;
      color: string;
      fontFamily: string;
      fontWeight?: string | number;
    }) => {
      engineRef.current?.addText(options);
      showFeedback("Text added — drag, resize, or double-click to edit.");
    },
    [showFeedback]
  );

  const addDate = React.useCallback(
    (options: { color: string; fontFamily: string }) => {
      engineRef.current?.addDateStamp(options);
      showFeedback("Date stamp added.");
    },
    [showFeedback]
  );

  const addSticker = React.useCallback(
    async (sticker: StickerItem) => {
      const engine = engineRef.current;
      if (!engine) return;
      try {
        await engine.addSticker(sticker);
        showFeedback(`${sticker.label} sticker added.`);
      } catch {
        showFeedback(`Could not add ${sticker.label} sticker. Please retry.`);
      }
    },
    [showFeedback]
  );

  const deleteSelected = React.useCallback(() => {
    if (engineRef.current?.removeSelected()) {
      showFeedback("Decoration removed.");
    }
  }, [showFeedback]);

  const resetAll = React.useCallback(async () => {
    const engine = engineRef.current;
    if (!engine || !template) return;
    setIsBusy(true);
    try {
      await engine.resetAll();
      setActiveFilter("original");
      setBackgroundColor(template.backgroundColor);
      showFeedback("Editor reset. Your original photos are safe!");
    } finally {
      setIsBusy(false);
    }
  }, [template, showFeedback]);

  const exportStrip = React.useCallback(async () => {
    const engine = engineRef.current;
    if (!engine || !template) return;

    setIsExporting(true);
    try {
      // Allow UI button state to flush before synchronous high-res PNG render.
      await new Promise<void>((r) => window.requestAnimationFrame(() => r()));
      const dataUrl = engine.exportHighResPng(2);

      const link = document.createElement("a");
      link.download = `snapbooth-${template.id}-${Date.now()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      showFeedback("High-res photo strip downloaded!");
    } catch {
      showFeedback("Export failed. Please try again.");
    } finally {
      setIsExporting(false);
    }
  }, [template, showFeedback]);

  return {
    canvasElRef,
    isReady,
    isBusy,
    isExporting,
    activeFilter,
    backgroundColor,
    activeDecoration,
    feedback,
    selectFilter,
    changeBackgroundColor,
    addText,
    addDate,
    addSticker,
    deleteSelected,
    resetAll,
    exportStrip,
  };
}
