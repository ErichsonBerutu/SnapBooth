"use client";

import Image from "next/image";
import { ArrowRight, CheckCircle2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  TEMPLATE_LAYOUT_OPTIONS,
  type TemplateRecord,
} from "@/types/template";

interface SelectedTemplateBarProps {
  selectedTemplate: TemplateRecord | null;
  onClear: () => void;
  onContinue: () => void;
  validationMessage?: string | null;
}

export function SelectedTemplateBar({
  selectedTemplate,
  onClear,
  onContinue,
  validationMessage,
}: SelectedTemplateBarProps) {
  const layoutMeta = selectedTemplate
    ? TEMPLATE_LAYOUT_OPTIONS.find(
        (item) => item.value === selectedTemplate.layoutVariant
      )
    : null;

  return (
    <div className="sticky bottom-4 z-30 mt-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-stretch justify-between gap-4 rounded-[28px] border border-white/95 bg-white/92 p-4 shadow-[0_20px_50px_-18px_rgba(74,48,128,0.28)] backdrop-blur-xl sm:flex-row sm:items-center sm:px-6">
          {selectedTemplate ? (
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-lavender-50 p-1">
                <Image
                  src={selectedTemplate.previewUrl}
                  alt={selectedTemplate.name}
                  width={48}
                  height={48}
                  className="h-full w-auto rounded-lg object-contain"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Selected Template</span>
                </div>
                <p className="font-display truncate text-base font-semibold text-foreground">
                  {selectedTemplate.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {selectedTemplate.category.charAt(0).toUpperCase() +
                    selectedTemplate.category.slice(1)}{" "}
                  · {layoutMeta?.label ?? selectedTemplate.layout} ·{" "}
                  {selectedTemplate.photoCount} photos
                </p>
              </div>

              <button
                type="button"
                onClick={onClear}
                aria-label="Clear selected template"
                className="ml-1 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-lavender-100 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-0.5">
              <p className="font-display text-sm font-semibold text-foreground">
                No template selected yet
              </p>
              <p className="text-xs text-muted-foreground">
                {validationMessage ??
                  "Choose any frame above to continue to the SnapBooth camera."}
              </p>
            </div>
          )}

          <div className="flex shrink-0 flex-col gap-1.5 sm:items-end">
            <Button
              type="button"
              variant="booth"
              size="lg"
              onClick={onContinue}
              className="w-full sm:w-auto"
              aria-disabled={!selectedTemplate}
            >
              Continue to Booth
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
