import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { requireAdminApi } from "@/lib/auth-guard";
import { isPrismaConnectionError } from "@/lib/admin/db-helpers";
import { deleteFrameAssetFromStorage } from "@/lib/object-storage";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(_req: Request, context: RouteContext) {
  const authCheck = await requireAdminApi({ requireSuperAdmin: true });
  if (!authCheck.authorized) return authCheck.response;

  const { id } = await context.params;
  if (!id?.trim()) {
    return NextResponse.json({ error: "Invalid asset ID." }, { status: 400 });
  }

  try {
    const asset = await prisma.frameAsset.delete({
      where: { id },
      select: { id: true, storageKey: true },
    });

    await deleteFrameAssetFromStorage(asset.storageKey);

    return NextResponse.json({ deleted: true, id: asset.id });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2025"
    ) {
      return NextResponse.json({ error: "Asset not found." }, { status: 404 });
    }

    return NextResponse.json(
      {
        error: isPrismaConnectionError(err)
          ? "PostgreSQL database is not connected."
          : "Failed to delete frame asset.",
      },
      { status: isPrismaConnectionError(err) ? 503 : 500 }
    );
  }
}
