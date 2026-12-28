import { Suspense } from "react";
import type { Metadata } from "next";
import { CategoriesManager } from "@/components/admin/CategoriesManager";
import {
  isPrismaConnectionError,
  listAdminCategories,
} from "@/lib/admin/db-helpers";
import { requireAdminPage } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Categories — SnapBooth Admin",
};

async function CategoriesLoader() {
  const admin = await requireAdminPage();

  let categories: Awaited<ReturnType<typeof listAdminCategories>> = [];
  let dbError: string | null = null;

  try {
    categories = await listAdminCategories();
  } catch (err) {
    dbError = isPrismaConnectionError(err)
      ? "PostgreSQL database is not connected yet. Configure DATABASE_URL and run Prisma migrations."
      : "Unable to load categories from PostgreSQL.";
  }

  return (
    <CategoriesManager
      initialCategories={categories}
      dbError={dbError}
      canDelete={admin.role === "ADMIN"}
    />
  );
}

export default function AdminCategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-9 w-48 animate-pulse rounded-full bg-lavender-100" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-3xl border border-border bg-white/80"
              />
            ))}
          </div>
        </div>
      }
    >
      <CategoriesLoader />
    </Suspense>
  );
}
