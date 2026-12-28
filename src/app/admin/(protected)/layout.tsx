import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminPage } from "@/lib/auth-guard";

async function ProtectedAdminBoundary({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdminPage();
  return <AdminShell admin={admin}>{children}</AdminShell>;
}

function AdminLoadingShell() {
  return (
    <div className="flex min-h-screen bg-booth-mesh p-6 lg:p-8">
      <div className="hidden w-64 shrink-0 animate-pulse rounded-3xl bg-white/75 lg:mr-8 lg:block" />
      <div className="flex-1 space-y-6">
        <div className="h-10 w-64 animate-pulse rounded-full bg-lavender-100" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-3xl border border-border bg-white/80"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AdminLoadingShell />}>
      <ProtectedAdminBoundary>{children}</ProtectedAdminBoundary>
    </Suspense>
  );
}
