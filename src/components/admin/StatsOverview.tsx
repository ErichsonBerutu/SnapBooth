import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  FolderKanban,
  ImagePlus,
  Layers,
  PauseCircle,
} from "lucide-react";
import { AdminBanner } from "@/components/admin/AdminBanner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AdminDashboardStats } from "@/types/admin";

interface StatsOverviewProps {
  stats: AdminDashboardStats | null;
  dbError: string | null;
}

export function StatsOverview({ stats, dbError }: StatsOverviewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor templates, categories, layout distribution, and uploaded
            frame assets.
          </p>
        </div>

        <Button variant="booth" asChild>
          <Link href="/admin/templates">
            Manage Templates
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>

      {dbError && <AdminBanner tone="warning" message={dbError} />}

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Total Templates
            </span>
            <span className="flex size-9 items-center justify-center rounded-xl bg-lavender-100 text-primary">
              <Layers className="size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="font-display mt-3 text-3xl font-bold text-foreground">
            {stats?.totalTemplates ?? "—"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Across {stats?.totalCategories ?? 0} categories
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Active Templates
            </span>
            <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="font-display mt-3 text-3xl font-bold text-foreground">
            {stats?.activeTemplates ?? "—"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Visible to SnapBooth users
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Inactive Drafts
            </span>
            <span className="flex size-9 items-center justify-center rounded-xl bg-blush-100 text-blush-500">
              <PauseCircle className="size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="font-display mt-3 text-3xl font-bold text-foreground">
            {stats?.inactiveTemplates ?? "—"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Hidden from public gallery
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Frame Assets
            </span>
            <span className="flex size-9 items-center justify-center rounded-xl bg-lavender-100 text-primary">
              <ImagePlus className="size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="font-display mt-3 text-3xl font-bold text-foreground">
            {stats?.totalAssets ?? "—"}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Cloud className="size-3.5" aria-hidden="true" />
            {stats?.storageConfigured
              ? "Supabase Storage ready"
              : "Storage not configured"}
          </p>
        </Card>
      </div>

      {/* Charts / Distribution & Recent Templates */}
      {stats && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FolderKanban className="size-4 text-primary" aria-hidden="true" />
                Templates by Category
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {stats.byCategory.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No categories created yet.
                </p>
              ) : (
                stats.byCategory.map((item) => {
                  const pct =
                    stats.totalTemplates > 0
                      ? Math.round((item.count / stats.totalTemplates) * 100)
                      : 0;
                  return (
                    <div key={item.slug} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className="text-foreground">{item.name}</span>
                        <span className="font-mono text-muted-foreground">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-lavender-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-lavender-500 to-blush-400"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent Updates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {stats.recentTemplates.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No templates created yet.
                </p>
              ) : (
                stats.recentTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-lavender-50/40 p-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={tpl.previewUrl}
                        alt={tpl.name}
                        className="size-10 rounded-lg border border-black/10 bg-white object-contain"
                      />
                      <div className="min-w-0">
                        <p className="font-display truncate text-sm font-semibold text-foreground">
                          {tpl.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {tpl.categoryName} · {tpl.photoCount} photos
                        </p>
                      </div>
                    </div>
                    <Badge variant={tpl.isActive ? "secondary" : "outline"}>
                      {tpl.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
