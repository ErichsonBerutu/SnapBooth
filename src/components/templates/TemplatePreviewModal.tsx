"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowRight, Camera, Check, Layers, LayoutGrid, Palette } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  TEMPLATE_LAYOUT_OPTIONS,
  type TemplateRecord,
} from "@/types/template";
import { cn } from "@/lib/utils";

interface TemplatePreviewModalProps {
  template: TemplateRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isSelected: boolean;
  onSelect: (template: TemplateRecord) => void;
  onContinue: (template: TemplateRecord) => void;
}

function TemplatePreviewBody({
  template,
  isSelected,
  onSelect,
  onContinue,
}: {
  template: TemplateRecord;
  isSelected: boolean;
  onSelect: (template: TemplateRecord) => void;
  onContinue: (template: TemplateRecord) => void;
}) {
  const [viewMode, setViewMode] = React.useState<"preview" | "slots">("preview");

  const layoutMeta = TEMPLATE_LAYOUT_OPTIONS.find(
    (item) => item.value === template.layoutVariant
  );
  const categoryLabel =
    template.category.charAt(0).toUpperCase() + template.category.slice(1);

  return (
    <div className="grid grid-cols-1 md:grid-cols-[1.05fr_0.95fr]">
      {/* Left visual preview stage */}
      <div className="relative flex flex-col items-center justify-center bg-gradient-to-br from-lavender-100/75 via-white to-blush-100/75 p-6 sm:p-8">
        <div className="mb-4 inline-flex rounded-full border border-border/80 bg-white/90 p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setViewMode("preview")}
            className={cn(
              "cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors",
              viewMode === "preview"
                ? "bg-primary text-white"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Preview Image
          </button>
          <button
            type="button"
            onClick={() => setViewMode("slots")}
            className={cn(
              "cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors",
              viewMode === "slots"
                ? "bg-primary text-white"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Slot Map ({template.photoCount})
          </button>
        </div>

        {viewMode === "preview" ? (
          <div className="flex max-h-[430px] w-full items-center justify-center">
            <Image
              src={template.previewUrl}
              alt={`${template.name} full preview`}
              width={template.canvasWidth}
              height={template.canvasHeight}
              className="max-h-[420px] w-auto rounded-[18px] object-contain shadow-[var(--shadow-strip)] ring-1 ring-black/10"
            />
          </div>
        ) : (
          <div className="flex max-h-[430px] w-full items-center justify-center py-2">
            <div
              className="relative w-auto overflow-hidden rounded-[18px] border border-black/10 shadow-[var(--shadow-strip)]"
              style={{
                backgroundColor: template.backgroundColor,
                aspectRatio: `${template.canvasWidth} / ${template.canvasHeight}`,
                height: template.layout === "grid" ? "320px" : "410px",
              }}
            >
              {template.photoSlots.map((slot) => (
                <div
                  key={slot.index}
                  className="absolute flex flex-col items-center justify-center border-2 border-dashed border-primary/80 bg-lavender-100/85 text-center shadow-inner"
                  style={{
                    left: `${slot.x}%`,
                    top: `${slot.y}%`,
                    width: `${slot.width}%`,
                    height: `${slot.height}%`,
                    borderRadius: `${Math.max(4, slot.borderRadius * 0.45)}px`,
                    transform: slot.rotation
                      ? `rotate(${slot.rotation}deg)`
                      : undefined,
                  }}
                >
                  <span className="font-display text-sm font-bold text-lavender-600">
                    #{slot.index}
                  </span>
                  <span className="mt-0.5 font-mono text-[8px] text-lavender-600/85">
                    {slot.x}%, {slot.y}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right details column */}
      <div className="flex flex-col justify-between gap-6 p-6 sm:p-8">
        <div className="space-y-5 pt-2">
          <DialogHeader>
            <div className="mb-1 flex flex-wrap items-center gap-2 pr-8">
              <Badge variant="secondary">{categoryLabel}</Badge>
              <Badge variant="blush">{layoutMeta?.label}</Badge>
            </div>
            <DialogTitle>{template.name}</DialogTitle>
            <DialogDescription className="pt-1">
              {template.description}
            </DialogDescription>
          </DialogHeader>

          {/* Spec summary tiles */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border/80 bg-lavender-50/55 p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Camera className="size-3.5 text-primary" aria-hidden="true" />
                Photo Count
              </div>
              <p className="font-display mt-1 text-sm font-semibold text-foreground">
                {template.photoCount} Photos
              </p>
            </div>

            <div className="rounded-2xl border border-border/80 bg-lavender-50/55 p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <LayoutGrid className="size-3.5 text-primary" aria-hidden="true" />
                Layout Type
              </div>
              <p className="font-display mt-1 text-sm font-semibold capitalize text-foreground">
                {template.layout} ({layoutMeta?.shortLabel})
              </p>
            </div>

            <div className="rounded-2xl border border-border/80 bg-lavender-50/55 p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Palette className="size-3.5 text-blush-500" aria-hidden="true" />
                Frame Color
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className="size-4 rounded-full border border-black/15"
                  style={{ backgroundColor: template.backgroundColor }}
                />
                <span className="font-mono text-xs font-medium text-foreground uppercase">
                  {template.backgroundColor}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-border/80 bg-lavender-50/55 p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Layers className="size-3.5 text-blush-500" aria-hidden="true" />
                Canvas Size
              </div>
              <p className="font-mono mt-1 text-xs font-medium text-foreground">
                {template.canvasWidth} × {template.canvasHeight}px
              </p>
            </div>
          </div>

          {template.tags && template.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {template.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border/70 bg-white px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <DialogFooter className="flex-col gap-2.5 sm:flex-row">
          <Button
            type="button"
            variant={isSelected ? "secondary" : "outline"}
            size="lg"
            className="flex-1"
            onClick={() => onSelect(template)}
          >
            {isSelected ? (
              <>
                <Check className="size-4" aria-hidden="true" />
                Selected
              </>
            ) : (
              "Select Template"
            )}
          </Button>
          <Button
            type="button"
            variant="booth"
            size="lg"
            className="flex-1"
            onClick={() => onContinue(template)}
          >
            Continue
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </DialogFooter>
      </div>
    </div>
  );
}

export function TemplatePreviewModal({
  template,
  open,
  onOpenChange,
  isSelected,
  onSelect,
  onContinue,
}: TemplatePreviewModalProps) {
  if (!template) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl overflow-hidden">
        <TemplatePreviewBody
          key={template.id}
          template={template}
          isSelected={isSelected}
          onSelect={onSelect}
          onContinue={onContinue}
        />
      </DialogContent>
    </Dialog>
  );
}
