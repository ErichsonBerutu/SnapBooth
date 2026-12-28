import { Suspense } from "react";
import type { Metadata } from "next";
import { TemplatesManager } from "@/components/admin/TemplatesManager";
import {
  isPrismaConnectionError,
  listAdminCategories,
  listAdminTemplates,
} from "@/lib/admin/db-helpers";
import { requireAdminPage } from "@/lib/auth-guard";
import { isObjectStorageConfigured } from "@/lib/object-storage";

export const metadata: Metadata = {
  title: "Templates — SnapBooth Admin",
};

async function TemplatesLoader() {
  const admin = await requireAdminPage();
  const storageConfigured = isObjectStorageConfigured();

  let templates: Awaited<ReturnType<typeof listAdminTemplates>> = [];
  let categories: Awaited<ReturnType<typeof listAdminCategories>> = [];
  let dbError: string | null = null;

  try {
    [templates, categories] = await Promise.all([
      listAdminTemplates(),
      listAdminCategories(),
    ]);
  } catch (err) {
    dbError = isPrismaConnectionError(err)
      ? "PostgreSQL database is not connected yet. Configure DATABASE_URL and run Prisma migrations."
      : "Unable to load templates from PostgreSQL.";
  }

  return (
    <TemplatesManager
      initialTemplates={templates}
      initialCategories={categories}
      storageConfigured={storageConfigured}
      dbError={dbError}
      canDelete={admin.role === "ADMIN"}
    />
  );
}

export default function AdminTemplatesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-9 w-48 animate-pulse rounded-full bg-lavender-100" />
          <div className="h-96 animate-pulse rounded-3xl border border-border bg-white/80" />
        </div>
      }
    >
      <TemplatesLoader />
    </Suspense>
  );
}
