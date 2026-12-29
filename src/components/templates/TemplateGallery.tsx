"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, RotateCcw, Sparkles, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LayoutSelector } from "@/components/templates/LayoutSelector";
import { SelectedTemplateBar } from "@/components/templates/SelectedTemplateBar";
import { TemplateCard } from "@/components/templates/TemplateCard";
import { TemplateFilter } from "@/components/templates/TemplateFilter";
import { TemplatePreviewModal } from "@/components/templates/TemplatePreviewModal";
import {
  isValidActiveTemplate,
  resolveTemplateSync,
} from "@/lib/templates-api";
import {
  clearSelectedTemplate,
  loadSelectedTemplate,
  saveSelectedTemplate,
} from "@/lib/template-storage";
import type {
  TemplateCategoryFilter,
  TemplateLayoutFilter,
  TemplateRecord,
} from "@/types/template";

interface TemplateGalleryProps {
  /** Initial server-loaded templates ready for SSR/ISR or future DB queries. */
  initialTemplates: TemplateRecord[];
}

const noopSubscribe = () => () => {};
const useIsClient = () =>
  React.useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );

export function TemplateGallery({ initialTemplates }: TemplateGalleryProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isClient = useIsClient();

  const [templates, setTemplates] =
    React.useState<TemplateRecord[]>(initialTemplates);
  const [categoryFilter, setCategoryFilter] =
    React.useState<TemplateCategoryFilter>("all");
  const [layoutFilter, setLayoutFilter] =
    React.useState<TemplateLayoutFilter>("all");
  const [manualSelectionId, setManualSelectionId] = React.useState<
    string | null | undefined
  >(undefined);
  const [dismissedNoticeKey, setDismissedNoticeKey] = React.useState<
    string | null
  >(null);
  const [previewTemplate, setPreviewTemplate] =
    React.useState<TemplateRecord | null>(null);
  const [validationMessage, setValidationMessage] = React.useState<
    string | null
  >(null);

  // Refresh live active templates from the public Supabase-backed API route.
  React.useEffect(() => {
    let active = true;
    fetch("/api/templates", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { templates?: TemplateRecord[] } | null) => {
        if (active && Array.isArray(data?.templates) && data.templates.length > 0) {
          setTemplates(data.templates);
        }
      })
      .catch(() => {
        // Keep initialTemplates on transient network error.
      });
    return () => {
      active = false;
    };
  }, []);

  const urlTemplateParam =
    searchParams.get("template") ?? searchParams.get("style");

  // Derive hydrated template selection & any invalid/corrupted selection warning synchronously.
  const initialHydration = React.useMemo(() => {
    if (!isClient) {
      return {
        templateId: null as string | null,
        notice: null as string | null,
        noticeKey: null as string | null,
        shouldClearStorage: false,
      };
    }

    if (urlTemplateParam) {
      const matched = resolveTemplateSync(urlTemplateParam, templates);
      if (isValidActiveTemplate(matched)) {
        return {
          templateId: matched.id,
          notice: null,
          noticeKey: null,
          shouldClearStorage: false,
        };
      }
      return {
        templateId: null,
        notice: `The template "${urlTemplateParam}" could not be found or is no longer available. Please choose another template below.`,
        noticeKey: `url:${urlTemplateParam}`,
        shouldClearStorage: true,
      };
    }

    const stored = loadSelectedTemplate();
    if (stored.hadCorruptedValue) {
      return {
        templateId: null,
        notice:
          "Your previous template selection was reset because saved data was invalid.",
        noticeKey: "storage:corrupted",
        shouldClearStorage: false,
      };
    }

    if (stored.data) {
      const matched = resolveTemplateSync(stored.data.templateId, templates);
      if (isValidActiveTemplate(matched)) {
        return {
          templateId: matched.id,
          notice: null,
          noticeKey: null,
          shouldClearStorage: false,
        };
      }
      return {
        templateId: null,
        notice:
          "Your previously selected template is no longer available. Please pick a new one.",
        noticeKey: `storage:${stored.data.templateId}`,
        shouldClearStorage: true,
      };
    }

    return {
      templateId: null,
      notice: null,
      noticeKey: null,
      shouldClearStorage: false,
    };
  }, [isClient, templates, urlTemplateParam]);

  const effectiveSelectedId =
    manualSelectionId !== undefined
      ? manualSelectionId
      : initialHydration.templateId;

  const activeNotice =
    manualSelectionId === undefined &&
    initialHydration.notice &&
    dismissedNoticeKey !== initialHydration.noticeKey
      ? initialHydration.notice
      : null;

  // Persist URL preselection or clean up invalid sessionStorage entries as pure side effects.
  React.useEffect(() => {
    if (!isClient || manualSelectionId !== undefined) return;

    if (initialHydration.shouldClearStorage) {
      clearSelectedTemplate();
      return;
    }

    if (urlTemplateParam && initialHydration.templateId) {
      const matched = resolveTemplateSync(
        initialHydration.templateId,
        templates
      );
      if (isValidActiveTemplate(matched)) {
        saveSelectedTemplate({
          templateId: matched.id,
          layoutVariant: matched.layoutVariant,
          photoCount: matched.photoCount,
          selectedAt: new Date().toISOString(),
        });
      }
    }
  }, [
    isClient,
    manualSelectionId,
    initialHydration.shouldClearStorage,
    initialHydration.templateId,
    templates,
    urlTemplateParam,
  ]);

  const selectedTemplate = React.useMemo(() => {
    if (!effectiveSelectedId) return null;
    const found = templates.find((item) => item.id === effectiveSelectedId);
    return isValidActiveTemplate(found) ? found : null;
  }, [effectiveSelectedId, templates]);

  // Compute category counts respecting the active layout filter.
  const categoryCounts = React.useMemo(() => {
    const base =
      layoutFilter === "all"
        ? templates
        : templates.filter((t) => t.layoutVariant === layoutFilter);

    const counts: Partial<Record<TemplateCategoryFilter, number>> = {
      all: base.length,
    };

    for (const item of base) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }

    return counts;
  }, [templates, layoutFilter]);

  const filteredTemplates = React.useMemo(() => {
    return templates.filter((template) => {
      if (categoryFilter !== "all" && template.category !== categoryFilter) {
        return false;
      }
      if (layoutFilter !== "all" && template.layoutVariant !== layoutFilter) {
        return false;
      }
      return true;
    });
  }, [templates, categoryFilter, layoutFilter]);

  const handleSelect = React.useCallback((template: TemplateRecord) => {
    if (!isValidActiveTemplate(template)) return;
    setManualSelectionId(template.id);
    setValidationMessage(null);
    saveSelectedTemplate({
      templateId: template.id,
      layoutVariant: template.layoutVariant,
      photoCount: template.photoCount,
      selectedAt: new Date().toISOString(),
    });
  }, []);

  const handleClearSelection = React.useCallback(() => {
    setManualSelectionId(null);
    clearSelectedTemplate();
  }, []);

  const handleContinue = React.useCallback(
    (override?: TemplateRecord) => {
      const target = override ?? selectedTemplate;
      if (!isValidActiveTemplate(target)) {
        setValidationMessage(
          "Please select a valid template before continuing to the photobooth."
        );
        return;
      }

      saveSelectedTemplate({
        templateId: target.id,
        layoutVariant: target.layoutVariant,
        photoCount: target.photoCount,
        selectedAt: new Date().toISOString(),
      });

      setPreviewTemplate(null);
      router.push(`/booth?template=${encodeURIComponent(target.id)}`);
    },
    [router, selectedTemplate]
  );

  const handleResetFilters = () => {
    setCategoryFilter("all");
    setLayoutFilter("all");
  };

  return (
    <section className="mx-auto max-w-6xl px-5 pt-8 pb-20 sm:px-8 sm:pt-12">
      {/* Header */}
      <div className="mb-8">
        <Button variant="ghost" size="sm" className="-ml-2 mb-5" asChild>
          <Link href="/">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Home
          </Link>
        </Button>

        <div className="max-w-2xl">
          <Badge variant="secondary" className="mb-3 px-3.5 py-1">
            <Sparkles className="size-3.5 text-blush-400" aria-hidden="true" />
            Step 1 of 3 · Template Selection
          </Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
            Choose your SnapBooth template
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Filter by style or photo layout, preview any frame up close, and
            continue straight to the booth when you find your favorite.
          </p>
        </div>
      </div>

      {/* Warning banner for missing/invalid/corrupted template selection */}
      {activeNotice && (
        <div
          role="alert"
          className="mb-6 flex items-start justify-between gap-3 rounded-2xl border border-blush-300/80 bg-blush-50/90 px-4 py-3.5 text-sm text-[#7a2853] shadow-xs"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 size-4 shrink-0 text-blush-500"
              aria-hidden="true"
            />
            <p className="leading-relaxed">{activeNotice}</p>
          </div>
          <button
            type="button"
            onClick={() => setDismissedNoticeKey(initialHydration.noticeKey)}
            aria-label="Dismiss notice"
            className="shrink-0 cursor-pointer rounded-full p-1 text-blush-500 transition-colors hover:bg-blush-100"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Filter & Layout controls panel */}
      <div className="mb-8 space-y-5 rounded-[28px] border border-border/80 bg-white/82 p-5 shadow-[var(--shadow-soft)] backdrop-blur-md sm:p-6">
        <LayoutSelector value={layoutFilter} onChange={setLayoutFilter} />

        <div className="h-px w-full bg-border/70" />

        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <span className="font-display text-xs font-semibold tracking-[0.1em] text-muted-foreground uppercase">
              Category
            </span>
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              Showing {filteredTemplates.length} of {templates.length} templates
            </span>
          </div>
          <TemplateFilter
            value={categoryFilter}
            onChange={setCategoryFilter}
            counts={categoryCounts}
          />
        </div>
      </div>

      {/* Responsive template card grid */}
      {filteredTemplates.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTemplates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              isSelected={isClient && effectiveSelectedId === template.id}
              onSelect={handleSelect}
              onPreview={setPreviewTemplate}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-[28px] border border-dashed border-lavender-300 bg-white/80 px-6 py-16 text-center">
          <p className="font-display text-lg font-semibold text-foreground">
            No templates match these filters
          </p>
          <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
            Try switching to another layout or category to view more SnapBooth
            frames.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-5"
            onClick={handleResetFilters}
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset Filters
          </Button>
        </div>
      )}

      {/* Selected template indicator + Continue button */}
      <SelectedTemplateBar
        selectedTemplate={selectedTemplate}
        onClear={handleClearSelection}
        onContinue={() => handleContinue()}
        validationMessage={validationMessage}
      />

      {/* Template Preview Modal */}
      <TemplatePreviewModal
        template={previewTemplate}
        open={Boolean(previewTemplate)}
        onOpenChange={(open) => {
          if (!open) setPreviewTemplate(null);
        }}
        isSelected={Boolean(
          previewTemplate && effectiveSelectedId === previewTemplate.id
        )}
        onSelect={handleSelect}
        onContinue={handleContinue}
      />
    </section>
  );
}
