import "server-only";
import { prisma } from "@/lib/prisma";
import {
  fromPrismaDecoration,
  fromPrismaFont,
  fromPrismaVariant,
} from "@/lib/admin/db-helpers";
import { getTemplates } from "@/lib/templates-api";
import type {
  PhotoSlot,
  TemplateCategory,
  TemplateRecord,
} from "@/types/template";

const VALID_CATEGORIES = new Set<TemplateCategory>([
  "classic",
  "cute",
  "aesthetic",
  "minimalist",
  "vintage",
  "event",
]);

function normalizeCategory(slug: string): TemplateCategory {
  return VALID_CATEGORIES.has(slug as TemplateCategory)
    ? (slug as TemplateCategory)
    : "classic";
}

function normalizePhotoSlots(value: unknown): PhotoSlot[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, idx) => {
    const slot = (item ?? {}) as Partial<PhotoSlot>;
    return {
      index: typeof slot.index === "number" ? slot.index : idx + 1,
      x: typeof slot.x === "number" ? slot.x : 8,
      y: typeof slot.y === "number" ? slot.y : 6,
      width: typeof slot.width === "number" ? slot.width : 84,
      height: typeof slot.height === "number" ? slot.height : 20,
      borderRadius:
        typeof slot.borderRadius === "number" ? slot.borderRadius : 14,
      rotation: typeof slot.rotation === "number" ? slot.rotation : undefined,
    };
  });
}

/**
 * Fetches active public templates from Supabase PostgreSQL via Prisma.
 * Falls back cleanly to local seed data only when DATABASE_URL is not configured
 * or the database is temporarily unreachable (e.g. before .env setup).
 */
export async function getPublicTemplates(): Promise<TemplateRecord[]> {
  if (!process.env.DATABASE_URL?.trim()) {
    return getTemplates({ includeInactive: false });
  }

  try {
    const rows = await prisma.template.findMany({
      where: { isActive: true },
      orderBy: [{ createdAt: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        photoCount: true,
        layout: true,
        layoutVariant: true,
        backgroundColor: true,
        accentColor: true,
        textColor: true,
        previewUrl: true,
        isActive: true,
        description: true,
        canvasWidth: true,
        canvasHeight: true,
        caption: true,
        fontStyle: true,
        decoration: true,
        photoSlots: true,
        tags: true,
        category: {
          select: { slug: true },
        },
      },
    });

    if (rows.length === 0) {
      return getTemplates({ includeInactive: false });
    }

    return rows.map((row) => ({
      id: row.slug || row.id,
      name: row.name,
      category: normalizeCategory(row.category.slug),
      photoCount: row.photoCount === 3 ? 3 : 4,
      layout: row.layout,
      layoutVariant: fromPrismaVariant(row.layoutVariant),
      backgroundColor: row.backgroundColor,
      accentColor: row.accentColor,
      textColor: row.textColor,
      previewUrl: row.previewUrl,
      isActive: row.isActive,
      description: row.description,
      canvasWidth: row.canvasWidth,
      canvasHeight: row.canvasHeight,
      caption: row.caption ?? undefined,
      fontStyle: fromPrismaFont(row.fontStyle),
      decoration: fromPrismaDecoration(row.decoration),
      photoSlots: normalizePhotoSlots(row.photoSlots),
      tags: row.tags,
    }));
  } catch {
    return getTemplates({ includeInactive: false });
  }
}
