"use client";

import * as React from "react";
import Image from "next/image";
import { Camera, Check, Eye, ImageOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  TEMPLATE_LAYOUT_OPTIONS,
  type TemplateRecord,
} from "@/types/template";
import { cn } from "@/lib/utils";

interface TemplateCardProps {
  template: TemplateRecord;
  isSelected: boolean;
  onSelect: (template: TemplateRecord) => void;
  onPreview: (template: TemplateRecord) => void;
}

const CATEGORY_LABEL_CLASS: Record<TemplateRecord["category"], string> = {
  classic: "border-lavender-200/80 bg-white/85 text-foreground",
  cute: "border-blush-200/90 bg-blush-100/90 text-blush-500",
  aesthetic: "border-lavender-200/90 bg-lavender-100/90 text-lavender-600",
  minimalist: "border-border bg-white text-muted-foreground",
  vintage: "border-[#e6d5be] bg-[#f8efe3] text-[#7c5838]",
  event: "border-blush-200/90 bg-gradient-to-r from-lavender-100 to-blush-100 text-[#6e3485]",
};

export function TemplateCard({
  template,
  isSelected,
  onSelect,
  onPreview,
}: TemplateCardProps) {
  const [imgError, setImgError] = React.useState(false);

  const layoutMeta = TEMPLATE_LAYOUT_OPTIONS.find(
    (item) => item.value === template.layoutVariant
  );
  const categoryLabel =
    template.category.charAt(0).toUpperCase() + template.category.slice(1);

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[28px] border bg-white/92 shadow-[var(--shadow-soft)] transition-all duration-300",
        isSelected
          ? "border-primary ring-2 ring-primary/30 shadow-[var(--shadow-strip)] -translate-y-1"
          : "border-border/80 hover:-translate-y-1 hover:border-lavender-300 hover:shadow-[var(--shadow-strip)]"
      )}
    >
      {/* Preview stage (clicking selects the template) */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(template)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(template);
          }
        }}
        aria-label={`Select ${template.name} template`}
        aria-pressed={isSelected}
        className={cn(
          "relative flex h-[310px] w-full cursor-pointer items-center justify-center overflow-hidden bg-gradient-to-b from-lavender-50/75 via-white to-blush-50/65 px-5 py-6 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        )}
      >
        {/* Selected indicator badge */}
        {isSelected && (
          <span className="absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-white shadow-md">
            <Check className="size-3 stroke-[2.5]" aria-hidden="true" />
            Selected
          </span>
        )}

        {/* Quick preview button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPreview(template);
          }}
          aria-label={`Preview ${template.name} template`}
          className="absolute top-3.5 right-3.5 z-10 inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/90 bg-white/88 text-foreground shadow-sm backdrop-blur-sm transition-all hover:scale-105 hover:bg-lavender-100 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Eye className="size-4" aria-hidden="true" />
        </button>

        {/* Preview image rendered cleanly preserving aspect ratio */}
        {imgError ? (
          <div
            className="flex h-full w-40 flex-col items-center justify-center gap-2 rounded-2xl border border-border/80 px-4 text-center shadow-inner"
            style={{ backgroundColor: template.backgroundColor }}
          >
            <ImageOff
              className="size-6 opacity-60"
              style={{ color: template.textColor }}
              aria-hidden="true"
            />
            <span
              className="text-xs font-medium opacity-80"
              style={{ color: template.textColor }}
            >
              Preview unavailable
            </span>
          </div>
        ) : (
          <div
            className={cn(
              "relative flex h-full w-full items-center justify-center transition-transform duration-300 group-hover:scale-[1.03]"
            )}
          >
            <Image
              src={template.previewUrl}
              alt={`${template.name} photobooth template preview`}
              width={template.canvasWidth}
              height={template.canvasHeight}
              sizes="(max-width: 640px) 70vw, (max-width: 1024px) 38vw, 220px"
              onError={() => setImgError(true)}
              className={cn(
                "h-full w-auto max-w-full rounded-[14px] object-contain shadow-[0_14px_30px_-14px_rgba(35,27,53,0.34)] ring-1 ring-black/8"
              )}
            />
          </div>
        )}
      </div>

      {/* Card footer details */}
      <div className="flex flex-1 flex-col gap-3 border-t border-border/65 bg-white p-5">
        <div className="flex items-center justify-between gap-2">
          <Badge
            variant="outline"
            className={cn(
              "px-2.5 py-0.5 text-[11px] font-semibold",
              CATEGORY_LABEL_CLASS[template.category]
            )}
          >
            {categoryLabel}
          </Badge>

          <span className="inline-flex items-center gap-1 rounded-full bg-lavender-50 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            <Camera className="size-3 text-lavender-500" aria-hidden="true" />
            {template.photoCount} photos
          </span>
        </div>

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-display truncate text-lg font-semibold text-foreground">
              {template.name}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-muted-foreground">
              {layoutMeta?.label ?? template.layout}
            </p>
          </div>
          <span
            className="mt-1 size-5 shrink-0 rounded-full border border-black/15 shadow-xs"
            style={{ backgroundColor: template.backgroundColor }}
            title={`Frame background ${template.backgroundColor}`}
            aria-label={`Frame background color ${template.backgroundColor}`}
          />
        </div>

        <div className="mt-auto flex items-center gap-2 pt-1.5">
          <Button
            type="button"
            variant={isSelected ? "default" : "secondary"}
            size="sm"
            className="flex-1"
            onClick={() => onSelect(template)}
          >
            {isSelected ? (
              <>
                <Check className="size-3.5" aria-hidden="true" />
                Selected
              </>
            ) : (
              "Select"
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPreview(template)}
          >
            Preview
          </Button>
        </div>
      </div>
    </article>
  );
}
