import "server-only";
import type { Decoration, FontStyle, LayoutVariant } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isObjectStorageConfigured } from "@/lib/object-storage";
import type {
  AdminAssetDTO,
  AdminCategoryDTO,
  AdminDashboardStats,
  AdminTemplateDTO,
} from "@/types/admin";
import type {
  PhotoSlot,
  TemplateDecoration,
  TemplateFontStyle,
  TemplateLayoutVariant,
} from "@/types/template";

export function toPrismaVariant(v: TemplateLayoutVariant): LayoutVariant {
  if (v === "vertical-3") return "vertical_3";
  if (v === "vertical-4") return "vertical_4";
  return "grid_2x2";
}

export function fromPrismaVariant(v: LayoutVariant): TemplateLayoutVariant {
  if (v === "vertical_3") return "vertical-3";
  if (v === "vertical_4") return "vertical-4";
  return "grid-2x2";
}

export function toPrismaDecoration(d: TemplateDecoration): Decoration {
  if (d === "film-holes") return "film_holes";
  if (d === "border-double") return "border_double";
  return d;
}

export function fromPrismaDecoration(d: Decoration): TemplateDecoration {
  if (d === "film_holes") return "film-holes";
  if (d === "border_double") return "border-double";
  return d;
}

export function toPrismaFont(f: TemplateFontStyle): FontStyle {
  return f;
}

export function fromPrismaFont(f: FontStyle): TemplateFontStyle {
  return f;
}

function parseSlots(value: unknown): PhotoSlot[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, idx) => {
    const slot = (item ?? {}) as Partial<PhotoSlot>;
    return {
      index: typeof slot.index === "number" ? slot.index : idx + 1,
      x: typeof slot.x === "number" ? slot.x : 8,
      y: typeof slot.y === "number" ? slot.y : 6,
      width: typeof slot.width === "number" ? slot.width : 84,
      height: typeof slot.height === "number" ? slot.height : 20,
      borderRadius: typeof slot.borderRadius === "number" ? slot.borderRadius : 14,
      rotation: typeof slot.rotation === "number" ? slot.rotation : undefined,
    };
  });
}

export function isPrismaConnectionError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = (err as { code?: string }).code;
  const name = (err as { name?: string }).name;
  return (
    name === "PrismaClientInitializationError" ||
    code === "P1001" ||
    code === "P1002" ||
    code === "P1003" ||
    code === "P1012"
  );
}

export async function getAdminStats(): Promise<{
  stats: AdminDashboardStats | null;
  dbError: string | null;
}> {
  try {
    const [
      totalTemplates,
      activeTemplates,
      totalCategories,
      totalAssets,
      categories,
      layoutGroups,
      recent,
    ] = await Promise.all([
      prisma.template.count(),
      prisma.template.count({ where: { isActive: true } }),
      prisma.category.count(),
      prisma.frameAsset.count(),
      prisma.category.findMany({
        orderBy: { sortOrder: "asc" },
        select: {
          name: true,
          slug: true,
          _count: { select: { templates: true } },
        },
      }),
      prisma.template.groupBy({
        by: ["layoutVariant"],
        _count: { _all: true },
      }),
      prisma.template.findMany({
        take: 5,
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          name: true,
          isActive: true,
          photoCount: true,
          previewUrl: true,
          updatedAt: true,
          category: { select: { name: true } },
        },
      }),
    ]);

    const layoutCounts = new Map<LayoutVariant, number>();
    for (const g of layoutGroups) {
      layoutCounts.set(g.layoutVariant, g._count._all);
    }

    return {
      dbError: null,
      stats: {
        totalTemplates,
        activeTemplates,
        inactiveTemplates: Math.max(0, totalTemplates - activeTemplates),
        totalCategories,
        totalAssets,
        byCategory: categories.map((c) => ({
          name: c.name,
          slug: c.slug,
          count: c._count.templates,
        })),
        byLayout: [
          {
            label: "Vertical 3-Photo",
            variant: "vertical-3",
            count: layoutCounts.get("vertical_3") ?? 0,
          },
          {
            label: "Vertical 4-Photo",
            variant: "vertical-4",
            count: layoutCounts.get("vertical_4") ?? 0,
          },
          {
            label: "2×2 Grid",
            variant: "grid-2x2",
            count: layoutCounts.get("grid_2x2") ?? 0,
          },
        ],
        recentTemplates: recent.map((t) => ({
          id: t.id,
          name: t.name,
          categoryName: t.category.name,
          isActive: t.isActive,
          photoCount: t.photoCount,
          previewUrl: t.previewUrl,
          updatedAt: t.updatedAt.toISOString(),
        })),
        storageConfigured: isObjectStorageConfigured(),
      },
    };
  } catch (err) {
    return {
      stats: null,
      dbError: isPrismaConnectionError(err)
        ? "PostgreSQL database is not connected yet. Configure DATABASE_URL and run Prisma migrations."
        : "Unable to load dashboard statistics from PostgreSQL.",
    };
  }
}

export async function listAdminCategories(): Promise<AdminCategoryDTO[]> {
  const rows = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      sortOrder: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { templates: true } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    sortOrder: row.sortOrder,
    templateCount: row._count.templates,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function listAdminTemplates(filters?: {
  categoryId?: string;
  status?: "all" | "active" | "inactive";
  search?: string;
}): Promise<AdminTemplateDTO[]> {
  const search = filters?.search?.trim();

  const rows = await prisma.template.findMany({
    where: {
      ...(filters?.categoryId ? { categoryId: filters.categoryId } : {}),
      ...(filters?.status === "active"
        ? { isActive: true }
        : filters?.status === "inactive"
          ? { isActive: false }
          : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { slug: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      slug: true,
      name: true,
      categoryId: true,
      photoCount: true,
      layout: true,
      layoutVariant: true,
      backgroundColor: true,
      accentColor: true,
      textColor: true,
      previewUrl: true,
      previewStorageKey: true,
      isActive: true,
      description: true,
      canvasWidth: true,
      canvasHeight: true,
      caption: true,
      fontStyle: true,
      decoration: true,
      photoSlots: true,
      tags: true,
      createdAt: true,
      updatedAt: true,
      category: {
        select: {
          name: true,
          slug: true,
        },
      },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    categoryId: row.categoryId,
    categoryName: row.category.name,
    categorySlug: row.category.slug,
    photoCount: row.photoCount,
    layout: row.layout,
    layoutVariant: fromPrismaVariant(row.layoutVariant),
    backgroundColor: row.backgroundColor,
    accentColor: row.accentColor,
    textColor: row.textColor,
    previewUrl: row.previewUrl,
    previewStorageKey: row.previewStorageKey,
    isActive: row.isActive,
    description: row.description,
    canvasWidth: row.canvasWidth,
    canvasHeight: row.canvasHeight,
    caption: row.caption,
    fontStyle: fromPrismaFont(row.fontStyle),
    decoration: fromPrismaDecoration(row.decoration),
    photoSlots: parseSlots(row.photoSlots),
    tags: row.tags,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function listAdminAssets(): Promise<AdminAssetDTO[]> {
  const rows = await prisma.frameAsset.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      filename: true,
      storageKey: true,
      url: true,
      mimeType: true,
      sizeBytes: true,
      width: true,
      height: true,
      createdAt: true,
      uploadedBy: {
        select: { email: true },
      },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    filename: row.filename,
    storageKey: row.storageKey,
    url: row.url,
    mimeType: row.mimeType,
    sizeBytes: row.sizeBytes,
    width: row.width,
    height: row.height,
    uploadedByEmail: row.uploadedBy?.email ?? null,
    createdAt: row.createdAt.toISOString(),
  }));
}
