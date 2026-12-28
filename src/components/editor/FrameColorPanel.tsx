"use client";

import { Check, Pipette } from "lucide-react";
import { FRAME_COLOR_SWATCHES } from "@/lib/editor/presets";
import { cn } from "@/lib/utils";

interface FrameColorPanelProps {
  color: string;
  defaultColor: string;
  onChangeColor: (hex: string) => void;
}

export function FrameColorPanel({
  color,
  defaultColor,
  onChangeColor,
}: FrameColorPanelProps) {
  const normalized = color.toUpperCase();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="font-display text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          Frame Background
        </p>
        {normalized !== defaultColor.toUpperCase() && (
          <button
            type="button"
            onClick={() => onChangeColor(defaultColor)}
            className="cursor-pointer text-xs font-medium text-primary hover:underline"
          >
            Reset color
          </button>
        )}
      </div>

      <div className="grid grid-cols-6 gap-2.5">
        {FRAME_COLOR_SWATCHES.map((swatch) => {
          const isActive = normalized === swatch.hex.toUpperCase();
          const isDark =
            swatch.hex === "#000000" || swatch.hex === "#231B35";

          return (
            <button
              key={swatch.hex}
              type="button"
              onClick={() => onChangeColor(swatch.hex)}
              title={swatch.label}
              aria-label={`Set frame color to ${swatch.label}`}
              aria-pressed={isActive}
              className={cn(
                "relative flex aspect-square cursor-pointer items-center justify-center rounded-2xl border transition-all duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive
                  ? "border-primary ring-2 ring-primary/30 scale-105"
                  : "border-black/12"
              )}
              style={{ backgroundColor: swatch.hex }}
            >
              {isActive && (
                <Check
                  className={cn(
                    "size-4 stroke-[2.5]",
                    isDark ? "text-white" : "text-primary"
                  )}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Custom color picker */}
      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-border/80 bg-lavender-50/55 px-4 py-3 transition-colors hover:border-lavender-300">
        <div className="flex items-center gap-2.5">
          <span
            className="flex size-8 items-center justify-center rounded-xl border border-black/12 shadow-xs"
            style={{ backgroundColor: color }}
          >
            <Pipette
              className={cn(
                "size-3.5",
                normalized === "#000000" || normalized === "#231B35"
                  ? "text-white"
                  : "text-foreground/75"
              )}
              aria-hidden="true"
            />
          </span>
          <div>
            <p className="font-display text-xs font-semibold text-foreground">
              Custom Color
            </p>
            <p className="font-mono text-[11px] text-muted-foreground uppercase">
              {color}
            </p>
          </div>
        </div>
        <input
          type="color"
          value={color}
          onChange={(e) => onChangeColor(e.target.value)}
          aria-label="Pick custom frame background color"
          className="h-8 w-10 cursor-pointer overflow-hidden rounded-lg border-0 bg-transparent p-0"
        />
      </label>
    </div>
  );
}
