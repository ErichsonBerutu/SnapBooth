"use client";

import * as React from "react";
import { STICKER_CATALOG, stickerToDataUrl } from "@/lib/editor/presets";
import type { StickerItem } from "@/types/editor";
import { cn } from "@/lib/utils";

interface StickerPanelProps {
  onAddSticker: (sticker: StickerItem) => void;
}

const STICKER_CATEGORIES = [
  { id: "all", label: "All" },
  { id: "cute", label: "Cute" },
  { id: "sparkle", label: "Sparkles" },
  { id: "badge", label: "Badges" },
] as const;

type StickerFilter = (typeof STICKER_CATEGORIES)[number]["id"];

export function StickerPanel({ onAddSticker }: StickerPanelProps) {
  const [filter, setFilter] = React.useState<StickerFilter>("all");

  const visibleStickers = React.useMemo(() => {
    if (filter === "all") return STICKER_CATALOG;
    return STICKER_CATALOG.filter((item) => item.category === filter);
  }, [filter]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {STICKER_CATEGORIES.map((category) => {
          const isActive = filter === category.id;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => setFilter(category.id)}
              aria-pressed={isActive}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors",
                isActive
                  ? "bg-primary text-white"
                  : "bg-lavender-50 text-muted-foreground hover:bg-lavender-100 hover:text-foreground"
              )}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-3">
        {visibleStickers.map((sticker) => (
          <button
            key={sticker.id}
            type="button"
            onClick={() => onAddSticker(sticker)}
            title={`Add ${sticker.label} sticker`}
            aria-label={`Add ${sticker.label} sticker`}
            className="group flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-border/80 bg-gradient-to-br from-lavender-50/55 via-white to-blush-50/55 p-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-lavender-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={stickerToDataUrl(sticker.svg)}
              alt={sticker.label}
              className="max-h-11 max-w-[85%] h-auto w-auto object-contain transition-transform duration-200 group-hover:scale-110"
            />
            <span className="truncate text-[9.5px] font-medium text-muted-foreground">
              {sticker.label}
            </span>
          </button>
        ))}
      </div>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Click a sticker to place it on your strip, then move, resize, or rotate
        it freely.
      </p>
    </div>
  );
}
