import { Suspense } from "react";
import type { Metadata } from "next";
import { AssetsManager } from "@/components/admin/AssetsManager";
import {
  isPrismaConnectionError,
  listAdminAssets,
} from "@/lib/admin/db-helpers";
import { requireAdminPage } from "@/lib/auth-guard";
import { isObjectStorageConfigured } from "@/lib/object-storage";

export const metadata: Metadata = {
  title: "Frame Assets — SnapBooth Admin",
};

async function AssetsLoader() {
  const admin = await requireAdminPage();
  const storageConfigured = isObjectStorageConfigured();

  let assets: Awaited<ReturnType<typeof listAdminAssets>> = [];
  let dbError: string | null = null;

  try {
    assets = await listAdminAssets();
  } catch (err) {
    dbError = isPrismaConnectionError(err)
      ? "PostgreSQL database is not connected yet. Configure DATABASE_URL and run Prisma migrations."
      : "Unable to load frame assets from PostgreSQL.";
  }

  return (
    <AssetsManager
      initialAssets={assets}
      storageConfigured={storageConfigured}
      dbError={dbError}
      canDelete={admin.role === "ADMIN"}
    />
  );
}

export default function AdminAssetsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-9 w-48 animate-pulse rounded-full bg-lavender-100" />
          <div className="h-48 animate-pulse rounded-3xl border border-border bg-white/80" />
        </div>
      }
    >
      <AssetsLoader />
    </Suspense>
  );
}
