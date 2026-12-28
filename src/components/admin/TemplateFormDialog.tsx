"use client";

import * as React from "react";
import { Loader2, Save } from "lucide-react";
import { AdminBanner } from "@/components/admin/AdminBanner";
import { AssetUploader } from "@/components/admin/AssetUploader";
import { SlotPositionEditor } from "@/components/admin/SlotPositionEditor";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { templateInputSchema } from "@/lib/validators/admin";
import type { AdminCategoryDTO, AdminTemplateDTO } from "@/types/admin";
import type {
  PhotoSlot,
  TemplateDecoration,
  TemplateFontStyle,
  TemplateLayoutVariant,
} from "@/types/template";

interface TemplateFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: AdminTemplateDTO | null;
  categories: AdminCategoryDTO[];
  storageConfigured: boolean;
  onSaved: (saved: AdminTemplateDTO, mode: "create" | "edit") => void;
}

const DEFAULT_SLOTS: PhotoSlot[] = [
  { index: 1, x: 8, y: 5, width: 84, height: 19.2, borderRadius: 14 },
  { index: 2, x: 8, y: 26.2, width: 84, height: 19.2, borderRadius: 14 },
  { index: 3, x: 8, y: 47.4, width: 84, height: 19.2, borderRadius: 14 },
  { index: 4, x: 8, y: 68.6, width: 84, height: 19.2, borderRadius: 14 },
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function TemplateFormBody({
  template,
  categories,
  storageConfigured,
  onSaved,
  onClose,
}: {
  template: AdminTemplateDTO | null;
  categories: AdminCategoryDTO[];
  storageConfigured: boolean;
  onSaved: (saved: AdminTemplateDTO, mode: "create" | "edit") => void;
  onClose: () => void;
}) {
  const isEdit = Boolean(template);

  const [name, setName] = React.useState(template?.name ?? "");
  const [slug, setSlug] = React.useState(template?.slug ?? "");
  const [slugTouched, setSlugTouched] = React.useState(isEdit);
  const [categoryId, setCategoryId] = React.useState(
    template?.categoryId ?? categories[0]?.id ?? ""
  );
  const [photoCount, setPhotoCount] = React.useState(template?.photoCount ?? 4);
  const [layout, setLayout] = React.useState<"vertical" | "grid">(
    template?.layout ?? "vertical"
  );
  const [layoutVariant, setLayoutVariant] =
    React.useState<TemplateLayoutVariant>(
      template?.layoutVariant ?? "vertical-4"
    );
  const [canvasWidth, setCanvasWidth] = React.useState(
    template?.canvasWidth ?? 600
  );
  const [canvasHeight, setCanvasHeight] = React.useState(
    template?.canvasHeight ?? 1800
  );
  const [backgroundColor, setBackgroundColor] = React.useState(
    template?.backgroundColor ?? "#EDE7FA"
  );
  const [accentColor, setAccentColor] = React.useState(
    template?.accentColor ?? "#7C5CFA"
  );
  const [textColor, setTextColor] = React.useState(
    template?.textColor ?? "#231B35"
  );
  const [previewUrl, setPreviewUrl] = React.useState(
    template?.previewUrl ?? "/templates/aesthetic-01.png"
  );
  const [previewStorageKey, setPreviewStorageKey] = React.useState<string | null>(
    template?.previewStorageKey ?? null
  );
  const [caption, setCaption] = React.useState(template?.caption ?? "");
  const [fontStyle, setFontStyle] = React.useState<TemplateFontStyle>(
    template?.fontStyle ?? "sans"
  );
  const [decoration, setDecoration] = React.useState<TemplateDecoration>(
    template?.decoration ?? "none"
  );
  const [description, setDescription] = React.useState(
    template?.description ?? ""
  );
  const [tagsRaw, setTagsRaw] = React.useState(
    (template?.tags ?? []).join(", ")
  );
  const [isActive, setIsActive] = React.useState(template?.isActive ?? true);
  const [photoSlots, setPhotoSlots] = React.useState<PhotoSlot[]>(
    template?.photoSlots?.length ? template.photoSlots : DEFAULT_SLOTS
  );

  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>(
    {}
  );

  const handleLayoutVariantChange = (next: TemplateLayoutVariant) => {
    setLayoutVariant(next);
    if (next === "vertical-3") {
      setLayout("vertical");
      setCanvasWidth(600);
      setCanvasHeight(1500);
      setPhotoCount(3);
      setPhotoSlots([
        { index: 1, x: 7.5, y: 7, width: 85, height: 24.5, borderRadius: 16 },
        { index: 2, x: 7.5, y: 34, width: 85, height: 24.5, borderRadius: 16 },
        { index: 3, x: 7.5, y: 61, width: 85, height: 24.5, borderRadius: 16 },
      ]);
    } else if (next === "vertical-4") {
      setLayout("vertical");
      setCanvasWidth(600);
      setCanvasHeight(1800);
      setPhotoCount(4);
      setPhotoSlots(DEFAULT_SLOTS);
    } else {
      setLayout("grid");
      setCanvasWidth(1000);
      setCanvasHeight(1200);
      setPhotoCount(4);
      setPhotoSlots([
        { index: 1, x: 6, y: 6.5, width: 42, height: 36.5, borderRadius: 16 },
        { index: 2, x: 52, y: 6.5, width: 42, height: 36.5, borderRadius: 16 },
        { index: 3, x: 6, y: 46.5, width: 42, height: 36.5, borderRadius: 16 },
        { index: 4, x: 52, y: 46.5, width: 42, height: 36.5, borderRadius: 16 },
      ]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const payload = {
      name,
      slug,
      categoryId,
      photoCount,
      layout,
      layoutVariant,
      backgroundColor,
      accentColor,
      textColor,
      previewUrl,
      previewStorageKey,
      isActive,
      description,
      canvasWidth,
      canvasHeight,
      caption,
      fontStyle,
      decoration,
      photoSlots,
      tags: tagsRaw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 10),
    };

    const parsed = templateInputSchema.safeParse(payload);
    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      setError("Please fix the validation errors before saving.");
      return;
    }

    setSubmitting(true);
    try {
      const url = template
        ? `/api/admin/templates/${encodeURIComponent(template.id)}`
        : "/api/admin/templates";
      const res = await fetch(url, {
        method: template ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = (await res.json()) as {
        template?: AdminTemplateDTO;
        error?: string;
        fieldErrors?: Record<string, string[]>;
      };

      if (!res.ok || !data.template) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setError(data.error ?? "Failed to save template.");
        return;
      }

      onSaved(data.template, isEdit ? "edit" : "create");
      onClose();
    } catch {
      setError("Network error while saving template.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-7" noValidate>
      <DialogHeader className="pr-8">
        <DialogTitle>
          {isEdit ? `Edit "${template?.name}"` : "Create New Template"}
        </DialogTitle>
        <DialogDescription>
          Configure frame asset, canvas size, colors, status, and exact photo
          slot positions.
        </DialogDescription>
      </DialogHeader>

      {error && (
        <AdminBanner
          tone="error"
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      {/* Basic Info */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="font-display text-xs font-semibold text-foreground">
            Template Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              const v = e.target.value;
              setName(v);
              if (!slugTouched) setSlug(slugify(v));
            }}
            placeholder="e.g. Lavender Dream"
            className="h-10 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/25"
          />
          {fieldErrors.name?.[0] && (
            <p className="text-xs text-blush-500">{fieldErrors.name[0]}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="font-display text-xs font-semibold text-foreground">
            Slug *
          </label>
          <input
            type="text"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value.toLowerCase());
            }}
            placeholder="e.g. lavender-dream-01"
            className="h-10 w-full rounded-xl border border-border bg-white px-3.5 font-mono text-xs outline-none focus:border-primary focus:ring-2 focus:ring-ring/25"
          />
          {fieldErrors.slug?.[0] && (
            <p className="text-xs text-blush-500">{fieldErrors.slug[0]}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="font-display text-xs font-semibold text-foreground">
            Category *
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-10 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/25"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {fieldErrors.categoryId?.[0] && (
            <p className="text-xs text-blush-500">{fieldErrors.categoryId[0]}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="font-display text-xs font-semibold text-foreground">
            Layout Preset
          </label>
          <select
            value={layoutVariant}
            onChange={(e) =>
              handleLayoutVariantChange(e.target.value as TemplateLayoutVariant)
            }
            className="h-10 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/25"
          >
            <option value="vertical-3">Vertical 3-Photo (600×1500)</option>
            <option value="vertical-4">Vertical 4-Photo (600×1800)</option>
            <option value="grid-2x2">2×2 Grid (1000×1200)</option>
          </select>
        </div>
      </div>

      {/* Dimensions, Photo Count, Colors */}
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <label className="space-y-1.5 text-xs font-semibold text-foreground">
          <span>Photo Count</span>
          <input
            type="number"
            min={1}
            max={6}
            value={photoCount}
            onChange={(e) => setPhotoCount(Number(e.target.value))}
            className="h-10 w-full rounded-xl border border-border bg-white px-3 font-mono text-xs outline-none focus:border-primary"
          />
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-foreground">
          <span>Width (px)</span>
          <input
            type="number"
            min={300}
            max={4000}
            value={canvasWidth}
            onChange={(e) => setCanvasWidth(Number(e.target.value))}
            className="h-10 w-full rounded-xl border border-border bg-white px-3 font-mono text-xs outline-none focus:border-primary"
          />
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-foreground">
          <span>Height (px)</span>
          <input
            type="number"
            min={300}
            max={6000}
            value={canvasHeight}
            onChange={(e) => setCanvasHeight(Number(e.target.value))}
            className="h-10 w-full rounded-xl border border-border bg-white px-3 font-mono text-xs outline-none focus:border-primary"
          />
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-foreground">
          <span>Background</span>
          <div className="flex items-center gap-1.5">
            <input
              type="color"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              className="h-10 w-10 shrink-0 cursor-pointer rounded-xl border border-border bg-white p-0.5"
            />
            <input
              type="text"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-white px-2 font-mono text-[11px] uppercase outline-none focus:border-primary"
            />
          </div>
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-foreground">
          <span>Accent</span>
          <div className="flex items-center gap-1.5">
            <input
              type="color"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="h-10 w-10 shrink-0 cursor-pointer rounded-xl border border-border bg-white p-0.5"
            />
            <input
              type="text"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-white px-2 font-mono text-[11px] uppercase outline-none focus:border-primary"
            />
          </div>
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-foreground">
          <span>Text Ink</span>
          <div className="flex items-center gap-1.5">
            <input
              type="color"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
              className="h-10 w-10 shrink-0 cursor-pointer rounded-xl border border-border bg-white p-0.5"
            />
            <input
              type="text"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
              className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-white px-2 font-mono text-[11px] uppercase outline-none focus:border-primary"
            />
          </div>
        </label>
      </div>

      {/* Caption, Font, Decoration, Active Status */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1.5 text-xs font-semibold text-foreground">
          <span>Footer Caption</span>
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="e.g. you & me, always"
            className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary"
          />
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-foreground">
          <span>Font Style</span>
          <select
            value={fontStyle}
            onChange={(e) => setFontStyle(e.target.value as TemplateFontStyle)}
            className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary"
          >
            <option value="sans">Sans</option>
            <option value="serif">Serif</option>
            <option value="script">Script</option>
            <option value="mono">Mono</option>
          </select>
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-foreground">
          <span>Decoration</span>
          <select
            value={decoration}
            onChange={(e) =>
              setDecoration(e.target.value as TemplateDecoration)
            }
            className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary"
          >
            <option value="none">None</option>
            <option value="dots">Polka Dots</option>
            <option value="film-holes">Film Sprockets</option>
            <option value="hearts">Hearts</option>
            <option value="stars">Sparkle Stars</option>
            <option value="confetti">Confetti</option>
            <option value="border-double">Double Border</option>
          </select>
        </label>

        <div className="flex flex-col justify-end">
          <label className="flex h-10 cursor-pointer items-center justify-between rounded-xl border border-border bg-white px-3.5 text-xs font-semibold text-foreground">
            <span>Active on Site</span>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="size-4 accent-primary"
            />
          </label>
        </div>
      </div>

      {/* Frame Preview Asset URL & Direct Upload */}
      <div className="space-y-3 rounded-2xl border border-border/80 bg-white p-4">
        <div className="space-y-1.5">
          <label className="font-display text-xs font-semibold text-foreground">
            Preview Asset URL *
          </label>
          <input
            type="text"
            value={previewUrl}
            onChange={(e) => {
              setPreviewUrl(e.target.value);
              setPreviewStorageKey(null);
            }}
            placeholder="https://cdn.example.com/frames/... or /templates/classic-01.png"
            className="h-10 w-full rounded-xl border border-border bg-lavender-50/40 px-3 font-mono text-xs outline-none focus:border-primary"
          />
          {fieldErrors.previewUrl?.[0] && (
            <p className="text-xs text-blush-500">
              {fieldErrors.previewUrl[0]}
            </p>
          )}
        </div>

        <AssetUploader
          compact
          storageConfigured={storageConfigured}
          onUploaded={(asset) => {
            setPreviewUrl(asset.url);
            setPreviewStorageKey(asset.storageKey);
            if (asset.width && asset.height) {
              setCanvasWidth(asset.width);
              setCanvasHeight(asset.height);
            }
          }}
        />
      </div>

      {/* Description & Tags */}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-xs font-semibold text-foreground">
          <span>Description</span>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description shown on template cards…"
            className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-foreground">
          <span>Tags (comma-separated)</span>
          <input
            type="text"
            value={tagsRaw}
            onChange={(e) => setTagsRaw(e.target.value)}
            placeholder="lavender, dreamy, 3-cut"
            className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary"
          />
        </label>
      </div>

      {/* Photo Slots Configurator */}
      {fieldErrors.photoSlots?.[0] && (
        <AdminBanner tone="error" message={fieldErrors.photoSlots[0]} />
      )}
      <SlotPositionEditor
        slots={photoSlots}
        photoCount={photoCount}
        canvasWidth={canvasWidth}
        canvasHeight={canvasHeight}
        backgroundColor={backgroundColor}
        onChange={(nextSlots, nextCount) => {
          setPhotoSlots(nextSlots);
          if (typeof nextCount === "number") setPhotoCount(nextCount);
        }}
      />

      <DialogFooter className="border-t border-border/70 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={submitting}
        >
          Cancel
        </Button>
        <Button type="submit" variant="booth" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Saving…
            </>
          ) : (
            <>
              <Save className="size-4" aria-hidden="true" />
              {isEdit ? "Save Changes" : "Create Template"}
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function TemplateFormDialog({
  open,
  onOpenChange,
  template,
  categories,
  storageConfigured,
  onSaved,
}: TemplateFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <TemplateFormBody
          key={template?.id ?? "new"}
          template={template}
          categories={categories}
          storageConfigured={storageConfigured}
          onSaved={onSaved}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
