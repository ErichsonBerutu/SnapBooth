import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAdminApi } from "@/lib/auth-guard";
import {
  fromPrismaDecoration,
  fromPrismaFont,
  fromPrismaVariant,
  isPrismaConnectionError,
  toPrismaDecoration,
  toPrismaFont,
  toPrismaVariant,
} from "@/lib/admin/db-helpers";
import { deleteFrameAssetFromStorage } from "@/lib/object-storage";
import { prisma } from "@/lib/prisma";
import {
  templateInputSchema,
  templateToggleSchema,
} from "@/lib/validators/admin";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, context: RouteContext) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const { id } = await context.params;

  try {
    const row = await prisma.template.findUnique({
      where: { id },
      include: { category: { select: { name: true, slug: true } } },
    });

    if (!row) {
      return NextResponse.json(
        { error: "Template not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      template: {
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
        photoSlots: row.photoSlots,
        tags: row.tags,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: isPrismaConnectionError(err)
          ? "PostgreSQL database is not connected."
          : "Failed to fetch template.",
      },
      { status: isPrismaConnectionError(err) ? 503 : 500 }
    );
  }
}

export async function PATCH(req: Request, context: RouteContext) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const { id } = await context.params;
  if (!id?.trim()) {
    return NextResponse.json({ error: "Invalid template ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  // Fast path: allow lightweight activate/deactivate toggle payload `{ isActive: boolean }`.
  const isToggleOnly =
    typeof body === "object" &&
    body !== null &&
    Object.keys(body).length === 1 &&
    "isActive" in body;

  if (isToggleOnly) {
    const toggleParsed = templateToggleSchema.safeParse(body);
    if (!toggleParsed.success) {
      return NextResponse.json(
        { error: "Invalid status value." },
        { status: 400 }
      );
    }

    try {
      const updated = await prisma.template.update({
        where: { id },
        data: { isActive: toggleParsed.data.isActive },
        select: { id: true, isActive: true, updatedAt: true },
      });

      return NextResponse.json({
        template: {
          id: updated.id,
          isActive: updated.isActive,
          updatedAt: updated.updatedAt.toISOString(),
        },
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2025"
      ) {
        return NextResponse.json(
          { error: "Template not found." },
          { status: 404 }
        );
      }

      return NextResponse.json(
        {
          error: isPrismaConnectionError(err)
            ? "PostgreSQL database is not connected."
            : "Failed to update template status.",
        },
        { status: isPrismaConnectionError(err) ? 503 : 500 }
      );
    }
  }

  // Full validated template update.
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

    const updated = await prisma.template.update({
      where: { id },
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
      include: { category: { select: { name: true, slug: true } } },
    });

    return NextResponse.json({
      template: {
        id: updated.id,
        slug: updated.slug,
        name: updated.name,
        categoryId: updated.categoryId,
        categoryName: updated.category.name,
        categorySlug: updated.category.slug,
        photoCount: updated.photoCount,
        layout: updated.layout,
        layoutVariant: fromPrismaVariant(updated.layoutVariant),
        backgroundColor: updated.backgroundColor,
        accentColor: updated.accentColor,
        textColor: updated.textColor,
        previewUrl: updated.previewUrl,
        previewStorageKey: updated.previewStorageKey,
        isActive: updated.isActive,
        description: updated.description,
        canvasWidth: updated.canvasWidth,
        canvasHeight: updated.canvasHeight,
        caption: updated.caption,
        fontStyle: fromPrismaFont(updated.fontStyle),
        decoration: fromPrismaDecoration(updated.decoration),
        photoSlots: updated.photoSlots,
        tags: updated.tags,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2025") {
        return NextResponse.json(
          { error: "Template not found." },
          { status: 404 }
        );
      }
      if (err.code === "P2002") {
        return NextResponse.json(
          { error: "Another template already uses this slug." },
          { status: 409 }
        );
      }
    }

    return NextResponse.json(
      {
        error: isPrismaConnectionError(err)
          ? "PostgreSQL database is not connected."
          : "Failed to update template.",
      },
      { status: isPrismaConnectionError(err) ? 503 : 500 }
    );
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  const authCheck = await requireAdminApi({ requireSuperAdmin: true });
  if (!authCheck.authorized) return authCheck.response;

  const { id } = await context.params;
  if (!id?.trim()) {
    return NextResponse.json({ error: "Invalid template ID." }, { status: 400 });
  }

  try {
    const deleted = await prisma.template.delete({
      where: { id },
      select: { id: true, previewStorageKey: true },
    });

    // Clean up orphaned object storage asset if the template owned one.
    if (deleted.previewStorageKey) {
      await deleteFrameAssetFromStorage(deleted.previewStorageKey);
    }

    return NextResponse.json({ deleted: true, id: deleted.id });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "Template not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        error: isPrismaConnectionError(err)
          ? "PostgreSQL database is not connected."
          : "Failed to delete template.",
      },
      { status: isPrismaConnectionError(err) ? 503 : 500 }
    );
  }
}
