"use client";

import * as React from "react";
import { Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface EditorCanvasStageProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  canvasElRef: React.RefObject<HTMLCanvasElement | null>;
  isReady: boolean;
  isBusy: boolean;
  exportResolutionLabel: string;
  feedback: string | null;
}

export function EditorCanvasStage({
  containerRef,
  canvasElRef,
  isReady,
  isBusy,
  exportResolutionLabel,
  feedback,
}: EditorCanvasStageProps) {
  return (
    <div
      ref={containerRef}
      className="relative flex min-h-[420px] w-full flex-col items-center justify-center rounded-[32px] border border-white/95 bg-gradient-to-br from-lavender-100/70 via-[#fdfbff] to-blush-100/70 p-4 shadow-[var(--shadow-soft)] sm:p-7 lg:min-h-[600px]"
    >
      {/* Subtle resolution badge */}
      <div className="mb-3 flex w-full items-center justify-between gap-2 px-1">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/82 px-3 py-1 text-[11px] font-semibold text-muted-foreground shadow-xs backdrop-blur-sm">
          <Sparkles className="size-3 text-primary" aria-hidden="true" />
          Live Preview
        </span>
        <span className="rounded-full border border-white/90 bg-white/82 px-3 py-1 font-mono text-[10.5px] font-medium text-muted-foreground shadow-xs backdrop-blur-sm">
          Export {exportResolutionLabel}
        </span>
      </div>

      {/* Canvas wrapper with crisp frame drop shadow */}
      <div className="relative flex flex-1 w-full items-center justify-center py-1">
        <div
          className={cn(
            "relative overflow-hidden rounded-[18px] shadow-[var(--shadow-strip)] ring-1 ring-black/8 transition-opacity duration-300",
            isReady ? "opacity-100" : "opacity-0"
          )}
        >
          <canvas ref={canvasElRef} aria-label="SnapBooth photo editor canvas" />
        </div>

        {/* Loading overlay while Fabric initializes */}
        {(!isReady || isBusy) && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white bg-white/92 px-4 py-2 text-xs font-semibold text-foreground shadow-md backdrop-blur-md">
              <Loader2
                className="size-4 animate-spin text-primary"
                aria-hidden="true"
              />
              <span>{isReady ? "Updating preview…" : "Composing strip…"}</span>
            </div>
          </div>
        )}
      </div>

      {/* Subtle transient feedback pill */}
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="mt-2 inline-flex items-center rounded-full border border-lavender-200 bg-white/95 px-3.5 py-1.5 text-xs font-medium text-lavender-600 shadow-sm"
        >
          {feedback}
        </div>
      )}
    </div>
  );
}
