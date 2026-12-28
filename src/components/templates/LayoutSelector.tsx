"use client";

import {
  TEMPLATE_LAYOUT_OPTIONS,
  type TemplateLayoutFilter,
  type TemplateLayoutVariant,
} from "@/types/template";
import { cn } from "@/lib/utils";

interface LayoutSelectorProps {
  value: TemplateLayoutFilter;
  onChange: (layout: TemplateLayoutFilter) => void;
  className?: string;
}

function LayoutWireframeIcon({
  variant,
  active,
}: {
  variant: TemplateLayoutVariant;
  active: boolean;
}) {
  const fill = active ? "bg-primary" : "bg-lavender-300";

  if (variant === "vertical-3") {
    return (
      <div
        className={cn(
          "flex h-9 w-5 flex-col justify-between rounded-[5px] border p-[3px]",
          active
            ? "border-primary/40 bg-lavender-100"
            : "border-border bg-lavender-50/70"
        )}
        aria-hidden="true"
      >
        <span className={cn("h-[7px] w-full rounded-[2px]", fill)} />
        <span className={cn("h-[7px] w-full rounded-[2px]", fill)} />
        <span className={cn("h-[7px] w-full rounded-[2px]", fill)} />
      </div>
    );
  }

  if (variant === "vertical-4") {
    return (
      <div
        className={cn(
          "flex h-9 w-5 flex-col justify-between rounded-[5px] border p-[3px]",
          active
            ? "border-primary/40 bg-lavender-100"
            : "border-border bg-lavender-50/70"
        )}
        aria-hidden="true"
      >
        <span className={cn("h-[5px] w-full rounded-[1.5px]", fill)} />
        <span className={cn("h-[5px] w-full rounded-[1.5px]", fill)} />
        <span className={cn("h-[5px] w-full rounded-[1.5px]", fill)} />
        <span className={cn("h-[5px] w-full rounded-[1.5px]", fill)} />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid h-9 w-8 grid-cols-2 gap-[3px] rounded-[5px] border p-[3px]",
        active
          ? "border-primary/40 bg-lavender-100"
          : "border-border bg-lavender-50/70"
      )}
      aria-hidden="true"
    >
      <span className={cn("rounded-[2px]", fill)} />
      <span className={cn("rounded-[2px]", fill)} />
      <span className={cn("rounded-[2px]", fill)} />
      <span className={cn("rounded-[2px]", fill)} />
    </div>
  );
}

export function LayoutSelector({
  value,
  onChange,
  className,
}: LayoutSelectorProps) {
  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="font-display text-xs font-semibold tracking-[0.1em] text-muted-foreground uppercase">
          Photo Layout
        </span>
        {value !== "all" && (
          <button
            type="button"
            onClick={() => onChange("all")}
            className="cursor-pointer text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full px-1.5"
          >
            Show all layouts
          </button>
        )}
      </div>

      <div
        role="group"
        aria-label="Filter templates by photo layout"
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
      >
        {TEMPLATE_LAYOUT_OPTIONS.map((option) => {
          const isActive = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(isActive ? "all" : option.value)}
              aria-pressed={isActive}
              className={cn(
                "flex cursor-pointer items-center gap-3.5 rounded-2xl border px-4 py-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive
                  ? "border-primary bg-gradient-to-br from-lavender-50 to-blush-50/70 shadow-[0_8px_22px_-12px_rgba(124,92,250,0.45)] ring-1 ring-primary/25"
                  : "border-border/80 bg-white/85 hover:border-lavender-300 hover:bg-lavender-50/50"
              )}
            >
              <LayoutWireframeIcon variant={option.value} active={isActive} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-semibold text-foreground truncate">
                    {option.label}
                  </span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                      isActive
                        ? "bg-primary text-white"
                        : "bg-lavender-100 text-lavender-600"
                    )}
                  >
                    {option.photoCount} cuts
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground truncate">
                  {option.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
