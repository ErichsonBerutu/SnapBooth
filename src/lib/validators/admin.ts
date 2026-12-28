import { z } from "zod";

export const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isSafeAssetUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//") && !trimmed.includes("..");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address")
    .transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(40, "Category name must be 40 characters or less"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Slug must be at least 2 characters")
    .max(40, "Slug must be 40 characters or less")
    .regex(SLUG_REGEX, "Use lowercase letters, numbers, and hyphens only"),
  description: z
    .string()
    .trim()
    .max(180, "Description must be 180 characters or less")
    .optional()
    .or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const photoSlotSchema = z
  .object({
    index: z.coerce.number().int().min(1).max(6),
    x: z.coerce.number().min(0).max(100),
    y: z.coerce.number().min(0).max(100),
    width: z.coerce.number().min(5).max(100),
    height: z.coerce.number().min(5).max(100),
    borderRadius: z.coerce.number().min(0).max(80).default(14),
    rotation: z.coerce.number().min(-45).max(45).optional(),
  })
  .refine((slot) => slot.x + slot.width <= 100.5, {
    message: "Slot horizontal position + width must stay inside 100%",
    path: ["width"],
  })
  .refine((slot) => slot.y + slot.height <= 100.5, {
    message: "Slot vertical position + height must stay inside 100%",
    path: ["height"],
  });

export const templateInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Template name must be at least 2 characters")
      .max(60, "Template name must be 60 characters or less"),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(2, "Slug must be at least 2 characters")
      .max(60, "Slug must be 60 characters or less")
      .regex(SLUG_REGEX, "Use lowercase letters, numbers, and hyphens only"),
    categoryId: z.string().trim().min(1, "Select a category"),
    photoCount: z.coerce.number().int().min(1).max(6),
    layout: z.enum(["vertical", "grid"]),
    layoutVariant: z.enum(["vertical-3", "vertical-4", "grid-2x2"]),
    backgroundColor: z
      .string()
      .trim()
      .regex(HEX_COLOR_REGEX, "Use a valid 6-digit hex color (e.g. #EDE7FA)"),
    accentColor: z
      .string()
      .trim()
      .regex(HEX_COLOR_REGEX, "Use a valid 6-digit hex color")
      .default("#7C5CFA"),
    textColor: z
      .string()
      .trim()
      .regex(HEX_COLOR_REGEX, "Use a valid 6-digit hex color")
      .default("#231B35"),
    previewUrl: z
      .string()
      .trim()
      .min(1, "Preview image URL is required")
      .refine(isSafeAssetUrl, "Use a valid http(s) URL or /templates/... path"),
    previewStorageKey: z.string().trim().max(300).nullable().optional(),
    isActive: z.boolean().default(true),
    description: z
      .string()
      .trim()
      .max(240, "Description must be 240 characters or less")
      .default(""),
    canvasWidth: z.coerce.number().int().min(300).max(4000),
    canvasHeight: z.coerce.number().int().min(300).max(6000),
    caption: z
      .string()
      .trim()
      .max(60, "Caption must be 60 characters or less")
      .optional()
      .or(z.literal("")),
    fontStyle: z.enum(["sans", "serif", "script", "mono"]).default("sans"),
    decoration: z
      .enum([
        "none",
        "dots",
        "film-holes",
        "hearts",
        "stars",
        "confetti",
        "border-double",
      ])
      .default("none"),
    photoSlots: z
      .array(photoSlotSchema)
      .min(1, "Configure at least 1 photo slot")
      .max(6, "Maximum 6 photo slots supported"),
    tags: z.array(z.string().trim().min(1).max(24)).max(10).default([]),
  })
  .refine((data) => data.photoSlots.length === data.photoCount, {
    message: "Number of photo slots must match Photo Count",
    path: ["photoSlots"],
  });

export const templateToggleSchema = z.object({
  isActive: z.boolean(),
});

export const ALLOWED_ASSET_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export const MAX_ASSET_BYTES = 8 * 1024 * 1024; // 8 MB

export type LoginInput = z.infer<typeof loginSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type PhotoSlotInput = z.infer<typeof photoSlotSchema>;
export type TemplateInput = z.infer<typeof templateInputSchema>;
