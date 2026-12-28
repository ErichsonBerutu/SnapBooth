"use client";

import {
  TEMPLATE_CATEGORY_OPTIONS,
  type TemplateCategoryFilter,
} from "@/types/template";
import { cn } from "@/lib/utils";

interface TemplateFilterProps {
  value: TemplateCategoryFilter;
  onChange: (category: TemplateCategoryFilter) => void;
  counts?: Partial<Record<TemplateCategoryFilter, number>>;
  className?: string;
}

export function TemplateFilter({
  value,
  onChange,
  counts,
  className,
}: TemplateFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filter templates by category"
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {TEMPLATE_CATEGORY_OPTIONS.map((option) => {
        const isActive = option.value === value;
        const count = counts?.[option.value];

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={isActive}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isActive
                ? "bg-primary text-primary-foreground shadow-[0_6px_18px_-6px_rgba(124,92,250,0.5)]"
                : "border border-border/80 bg-white/85 text-muted-foreground hover:border-lavender-300 hover:bg-lavender-50 hover:text-foreground"
            )}
          >
            <span>{option.label}</span>
            {typeof count === "number" && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none tabular-nums",
                  isActive
                    ? "bg-white/22 text-white"
                    : "bg-lavender-100/90 text-lavender-600"
                )}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
