"use client";

import { Check, Loader2 } from "lucide-react";
import { FILTER_PRESETS } from "@/lib/editor/presets";
import type { PhotoFilterId } from "@/types/editor";
import { cn } from "@/lib/utils";

interface FilterPanelProps {
  activeFilter: PhotoFilterId;
  isApplying: boolean;
  onSelectFilter: (filterId: PhotoFilterId) => void;
  samplePhotoUrl?: string;
}

export function FilterPanel({
  activeFilter,
  isApplying,
  onSelectFilter,
  samplePhotoUrl,
}: FilterPanelProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="font-display text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          Photo Filter
        </p>
        {isApplying && (
          <span className="inline-flex items-center gap-1 text-xs text-primary">
            <Loader2 className="size-3 animate-spin" aria-hidden="true" />
            Applying…
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
        {FILTER_PRESETS.map((preset) => {
          const isActive = preset.id === activeFilter;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectFilter(preset.id)}
              disabled={isApplying}
              aria-pressed={isActive}
              className={cn(
                "group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border p-2 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait",
                isActive
                  ? "border-primary bg-lavender-50/90 shadow-sm ring-1 ring-primary/25"
                  : "border-border/80 bg-white hover:border-lavender-300 hover:bg-lavender-50/40"
              )}
            >
              <div className="relative mb-2 h-14 w-full overflow-hidden rounded-xl border border-black/5">
                {samplePhotoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={samplePhotoUrl}
                    alt={`${preset.label} filter preview`}
                    className="h-full w-full object-cover object-top"
                    style={{ filter: preset.cssFilter }}
                  />
                ) : (
                  <div
                    className="h-full w-full"
                    style={{ background: preset.swatch }}
                  />
                )}
                {isActive && (
                  <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-white shadow-sm">
                    <Check className="size-3 stroke-[2.5]" aria-hidden="true" />
                  </span>
                )}
              </div>

              <span className="font-display text-xs font-semibold text-foreground">
                {preset.label}
              </span>
              <span className="mt-0.5 text-[10px] leading-snug text-muted-foreground">
                {preset.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
