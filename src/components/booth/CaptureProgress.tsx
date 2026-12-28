"use client";

import { CheckCircle2, Sparkles } from "lucide-react";
import type { CaptureSessionStatus } from "@/hooks/usePhotoCapture";
import { cn } from "@/lib/utils";

interface CaptureProgressProps {
  capturedCount: number;
  requiredCount: number;
  currentShotNumber: number;
  status: CaptureSessionStatus;
  className?: string;
}

export function CaptureProgress({
  capturedCount,
  requiredCount,
  currentShotNumber,
  status,
  className,
}: CaptureProgressProps) {
  const safeRequired = Math.max(1, requiredCount);
  const percent = Math.min(100, (capturedCount / safeRequired) * 100);

  const label =
    status === "completed"
      ? "All shots captured! Opening editor…"
      : status === "running"
        ? `Taking shot ${currentShotNumber} of ${safeRequired}…`
        : status === "cancelled"
          ? `Session paused (${capturedCount}/${safeRequired} taken)`
          : capturedCount > 0
            ? `${capturedCount} of ${safeRequired} photos ready`
            : `${safeRequired} photos required`;

  return (
    <div className={cn("space-y-2.5", className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
          {status === "completed" ? (
            <CheckCircle2 className="size-4 text-primary" aria-hidden="true" />
          ) : (
            <Sparkles className="size-4 text-blush-400" aria-hidden="true" />
          )}
          <span>{label}</span>
        </div>

        <span className="rounded-full bg-lavender-100 px-2.5 py-0.5 font-mono text-xs font-medium text-lavender-600 tabular-nums">
          {capturedCount}/{safeRequired}
        </span>
      </div>

      {/* Smooth segmented progress bar */}
      <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-lavender-100/90">
        <div
          className="h-full rounded-full bg-gradient-to-r from-lavender-500 via-lavender-400 to-blush-400 transition-all duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
