import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAdminApi } from "@/lib/auth-guard";
import { isPrismaConnectionError } from "@/lib/admin/db-helpers";
import { prisma } from "@/lib/prisma";
import { categorySchema } from "@/lib/validators/admin";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: Request, context: RouteContext) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  const { id } = await context.params;
  if (!id?.trim()) {
    return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description || null,
        sortOrder: parsed.data.sortOrder,
      },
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

    return NextResponse.json({
      category: {
        id: updated.id,
        slug: updated.slug,
        name: updated.name,
        description: updated.description,
        sortOrder: updated.sortOrder,
        templateCount: updated._count.templates,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2025") {
        return NextResponse.json(
          { error: "Category not found." },
          { status: 404 }
        );
      }
      if (err.code === "P2002") {
        return NextResponse.json(
          { error: "Another category already uses this slug." },
          { status: 409 }
        );
      }
    }

    return NextResponse.json(
      {
        error: isPrismaConnectionError(err)
          ? "PostgreSQL database is not connected."
          : "Failed to update category.",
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
    return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
  }

  try {
    const linkedTemplates = await prisma.template.count({
      where: { categoryId: id },
    });

    if (linkedTemplates > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete this category because ${linkedTemplates} template(s) still use it. Reassign or delete those templates first.`,
        },
        { status: 409 }
      );
    }

    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "Category not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        error: isPrismaConnectionError(err)
          ? "PostgreSQL database is not connected."
          : "Failed to delete category.",
      },
      { status: isPrismaConnectionError(err) ? 503 : 500 }
    );
  }
}
