import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAdminApi } from "@/lib/auth-guard";
import {
  isPrismaConnectionError,
  listAdminCategories,
} from "@/lib/admin/db-helpers";
import { prisma } from "@/lib/prisma";
import { categorySchema } from "@/lib/validators/admin";

export async function GET() {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  try {
    const categories = await listAdminCategories();
    return NextResponse.json({ categories });
  } catch (err) {
    return NextResponse.json(
      {
        error: isPrismaConnectionError(err)
          ? "PostgreSQL database is not connected."
          : "Failed to load categories.",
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
    const created = await prisma.category.create({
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

    return NextResponse.json(
      {
        category: {
          id: created.id,
          slug: created.slug,
          name: created.name,
          description: created.description,
          sortOrder: created.sortOrder,
          templateCount: created._count.templates,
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
        { error: "A category with this slug already exists." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        error: isPrismaConnectionError(err)
          ? "PostgreSQL database is not connected."
          : "Failed to create category.",
      },
      { status: isPrismaConnectionError(err) ? 503 : 500 }
    );
  }
}
