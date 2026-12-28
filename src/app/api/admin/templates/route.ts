import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAdminApi } from "@/lib/auth-guard";
import {
  fromPrismaDecoration,
  fromPrismaFont,
  fromPrismaVariant,
  isPrismaConnectionError,
  listAdminTemplates,
  toPrismaDecoration,
  toPrismaFont,
  toPrismaVariant,
} from "@/lib/admin/db-helpers";
import { prisma } from "@/lib/prisma";
import { templateInputSchema } from "@/lib/validators/admin";

export async function GET(req: Request) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const { searchParams } = new URL(req.url);
  const categoryId = searchParams.get("categoryId") || undefined;
  const rawStatus = searchParams.get("status");
  const status =
    rawStatus === "active" || rawStatus === "inactive" ? rawStatus : "all";
  const search = searchParams.get("search") || undefined;

  try {
    const templates = await listAdminTemplates({ categoryId, status, search });
    return NextResponse.json({ templates });
  } catch (err) {
    return NextResponse.json(
      {
        error: isPrismaConnectionError(err)
          ? "PostgreSQL database is not connected."
          : "Failed to load templates.",
      },
      { status: isPrismaConnectionError(err) ? 503 : 500 }
    );
  }
}

export async function POST(req: Request) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = templateInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed. Please check the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;

  try {
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
      select: { id: true },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Selected category does not exist." },
        { status: 400 }
      );
    }

    const created = await prisma.template.create({
      data: {
        name: data.name,
        slug: data.slug,
        categoryId: data.categoryId,
        photoCount: data.photoCount,
        layout: data.layout,
        layoutVariant: toPrismaVariant(data.layoutVariant),
        backgroundColor: data.backgroundColor.toUpperCase(),
        accentColor: data.accentColor.toUpperCase(),
        textColor: data.textColor.toUpperCase(),
        previewUrl: data.previewUrl,
        previewStorageKey: data.previewStorageKey ?? null,
        isActive: data.isActive,
        description: data.description,
        canvasWidth: data.canvasWidth,
        canvasHeight: data.canvasHeight,
        caption: data.caption || null,
        fontStyle: toPrismaFont(data.fontStyle),
        decoration: toPrismaDecoration(data.decoration),
        photoSlots: data.photoSlots as unknown as Prisma.InputJsonValue,
        tags: data.tags,
      },
      include: {
        category: { select: { name: true, slug: true } },
      },
    });

    return NextResponse.json(
      {
        template: {
          id: created.id,
          slug: created.slug,
          name: created.name,
          categoryId: created.categoryId,
          categoryName: created.category.name,
          categorySlug: created.category.slug,
          photoCount: created.photoCount,
          layout: created.layout,
          layoutVariant: fromPrismaVariant(created.layoutVariant),
          backgroundColor: created.backgroundColor,
          accentColor: created.accentColor,
          textColor: created.textColor,
          previewUrl: created.previewUrl,
          previewStorageKey: created.previewStorageKey,
          isActive: created.isActive,
          description: created.description,
          canvasWidth: created.canvasWidth,
          canvasHeight: created.canvasHeight,
          caption: created.caption,
          fontStyle: fromPrismaFont(created.fontStyle),
          decoration: fromPrismaDecoration(created.decoration),
          photoSlots: created.photoSlots,
          tags: created.tags,
          createdAt: created.createdAt.toISOString(),
          updatedAt: created.updatedAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "A template with this slug already exists." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        error: isPrismaConnectionError(err)
          ? "PostgreSQL database is not connected."
          : "Failed to create template.",
      },
      { status: isPrismaConnectionError(err) ? 503 : 500 }
    );
  }
}
