"use client";

import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PhotoSlot } from "@/types/template";

interface SlotPositionEditorProps {
  slots: PhotoSlot[];
  photoCount: number;
  canvasWidth: number;
  canvasHeight: number;
  backgroundColor: string;
  onChange: (slots: PhotoSlot[], nextPhotoCount?: number) => void;
}

const PRESETS: Record<string, PhotoSlot[]> = {
  "vertical-3": [
    { index: 1, x: 7.5, y: 7, width: 85, height: 24.5, borderRadius: 16 },
    { index: 2, x: 7.5, y: 34, width: 85, height: 24.5, borderRadius: 16 },
    { index: 3, x: 7.5, y: 61, width: 85, height: 24.5, borderRadius: 16 },
  ],
  "vertical-4": [
    { index: 1, x: 8, y: 5, width: 84, height: 19.2, borderRadius: 14 },
    { index: 2, x: 8, y: 26.2, width: 84, height: 19.2, borderRadius: 14 },
    { index: 3, x: 8, y: 47.4, width: 84, height: 19.2, borderRadius: 14 },
    { index: 4, x: 8, y: 68.6, width: 84, height: 19.2, borderRadius: 14 },
  ],
  "grid-2x2": [
    { index: 1, x: 6, y: 6.5, width: 42, height: 36.5, borderRadius: 16 },
    { index: 2, x: 52, y: 6.5, width: 42, height: 36.5, borderRadius: 16 },
    { index: 3, x: 6, y: 46.5, width: 42, height: 36.5, borderRadius: 16 },
    { index: 4, x: 52, y: 46.5, width: 42, height: 36.5, borderRadius: 16 },
  ],
};

export function SlotPositionEditor({
  slots,
  photoCount,
  canvasWidth,
  canvasHeight,
  backgroundColor,
  onChange,
}: SlotPositionEditorProps) {
  const safeW = Math.max(300, canvasWidth || 600);
  const safeH = Math.max(300, canvasHeight || 1800);

  const updateSlot = (idx: number, patch: Partial<PhotoSlot>) => {
    const next = slots.map((slot, i) =>
      i === idx ? { ...slot, ...patch, index: i + 1 } : { ...slot, index: i + 1 }
    );
    onChange(next);
  };

  const applyPreset = (key: keyof typeof PRESETS) => {
    const next = PRESETS[key].map((s) => ({ ...s }));
    onChange(next, next.length);
  };

  const addSlot = () => {
    if (slots.length >= 6) return;
    const next: PhotoSlot[] = [
      ...slots,
      {
        index: slots.length + 1,
        x: 10,
        y: Math.min(72, 10 + slots.length * 14),
        width: 80,
        height: 18,
        borderRadius: 14,
      },
    ];
    onChange(next, next.length);
  };

  const removeSlot = (idx: number) => {
    if (slots.length <= 1) return;
    const next = slots
      .filter((_, i) => i !== idx)
      .map((s, i) => ({ ...s, index: i + 1 }));
    onChange(next, next.length);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-border/80 bg-lavender-50/45 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-display text-xs font-semibold tracking-[0.08em] text-foreground uppercase">
            Photo Slot Positions ({slots.length} / {photoCount} shots)
          </p>
          <p className="text-[11px] text-muted-foreground">
            Coordinates are percentages (%) relative to {safeW}×{safeH}px canvas.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => applyPreset("vertical-3")}
            className="h-7 rounded-full px-2.5 text-[11px]"
          >
            3-Cut
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => applyPreset("vertical-4")}
            className="h-7 rounded-full px-2.5 text-[11px]"
          >
            4-Cut
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => applyPreset("grid-2x2")}
            className="h-7 rounded-full px-2.5 text-[11px]"
          >
            2×2 Grid
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={addSlot}
            disabled={slots.length >= 6}
            className="h-7 rounded-full px-2.5 text-[11px]"
          >
            <Plus className="size-3" aria-hidden="true" />
            Add Slot
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[190px_1fr] md:items-start">
        {/* Live wireframe preview */}
        <div className="flex items-center justify-center rounded-2xl border border-border/75 bg-white p-3">
          <div
            className="relative overflow-hidden rounded-xl border border-black/15 shadow-sm"
            style={{
              backgroundColor,
              aspectRatio: `${safeW} / ${safeH}`,
              width: safeW > safeH ? "100%" : "auto",
              height: safeW > safeH ? "auto" : "250px",
              maxWidth: "160px",
            }}
          >
            {slots.map((slot) => (
              <div
                key={slot.index}
                className="absolute flex items-center justify-center border border-dashed border-primary bg-lavender-200/75 text-[10px] font-bold text-lavender-600"
                style={{
                  left: `${slot.x}%`,
                  top: `${slot.y}%`,
                  width: `${slot.width}%`,
                  height: `${slot.height}%`,
                  borderRadius: `${Math.max(2, slot.borderRadius * 0.25)}px`,
                  transform: slot.rotation
                    ? `rotate(${slot.rotation}deg)`
                    : undefined,
                }}
              >
                #{slot.index}
              </div>
            ))}
          </div>
        </div>

        {/* Per-slot numeric controls */}
        <div className="max-h-[270px] space-y-2.5 overflow-y-auto pr-1">
          {slots.map((slot, idx) => (
            <div
              key={slot.index}
              className="rounded-xl border border-border/80 bg-white p-3"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="font-display text-xs font-semibold text-foreground">
                  Slot #{slot.index}
                </span>
                <button
                  type="button"
                  onClick={() => removeSlot(idx)}
                  disabled={slots.length <= 1}
                  aria-label={`Remove slot ${slot.index}`}
                  className="cursor-pointer rounded-full p-1 text-muted-foreground transition-colors hover:bg-blush-50 hover:text-blush-500 disabled:opacity-35"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {(
                  [
                    ["x", "X %", 0, 100, 0.5],
                    ["y", "Y %", 0, 100, 0.5],
                    ["width", "W %", 5, 100, 0.5],
                    ["height", "H %", 5, 100, 0.5],
                    ["borderRadius", "R px", 0, 80, 1],
                  ] as const
                ).map(([key, label, min, max, step]) => (
                  <label key={key} className="space-y-0.5 text-[10px] font-medium text-muted-foreground">
                    <span>{label}</span>
                    <input
                      type="number"
                      min={min}
                      max={max}
                      step={step}
                      value={slot[key]}
                      onChange={(e) =>
                        updateSlot(idx, {
                          [key]: Number(e.target.value),
                        })
                      }
                      className="h-8 w-full rounded-lg border border-border bg-lavender-50/40 px-2 font-mono text-[11px] text-foreground outline-none focus:border-primary"
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
