import { Suspense } from "react";
import type { Metadata } from "next";
import { StatsOverview } from "@/components/admin/StatsOverview";
import { getAdminStats } from "@/lib/admin/db-helpers";
import { requireAdminPage } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Admin Dashboard — SnapBooth",
};

async function OverviewLoader() {
  await requireAdminPage();
  const { stats, dbError } = await getAdminStats();
  return <StatsOverview stats={stats} dbError={dbError} />;
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-9 w-56 animate-pulse rounded-full bg-lavender-100" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-3xl border border-border bg-white/80"
              />
            ))}
          </div>
        </div>
      }
    >
      <OverviewLoader />
    </Suspense>
  );
}
