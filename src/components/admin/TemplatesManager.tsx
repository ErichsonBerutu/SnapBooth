"use client";

import * as React from "react";
import {
  Camera,
  Edit3,
  Layers,
  Loader2,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { AdminBanner } from "@/components/admin/AdminBanner";
import { TemplateFormDialog } from "@/components/admin/TemplateFormDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { AdminCategoryDTO, AdminTemplateDTO } from "@/types/admin";
import { cn } from "@/lib/utils";

interface TemplatesManagerProps {
  initialTemplates: AdminTemplateDTO[];
  initialCategories: AdminCategoryDTO[];
  storageConfigured: boolean;
  dbError: string | null;
  canDelete: boolean;
}

export function TemplatesManager({
  initialTemplates,
  initialCategories,
  storageConfigured,
  dbError,
  canDelete,
}: TemplatesManagerProps) {
  const [templates, setTemplates] =
    React.useState<AdminTemplateDTO[]>(initialTemplates);
  const [search, setSearch] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState<
    "all" | "active" | "inactive"
  >("all");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingTemplate, setEditingTemplate] =
    React.useState<AdminTemplateDTO | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((tpl) => {
      if (categoryFilter !== "all" && tpl.categoryId !== categoryFilter) {
        return false;
      }
      if (statusFilter === "active" && !tpl.isActive) return false;
      if (statusFilter === "inactive" && tpl.isActive) return false;
      if (q) {
        const hay = `${tpl.name} ${tpl.slug} ${tpl.categoryName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [templates, search, categoryFilter, statusFilter]);

  const handleToggleActive = async (tpl: AdminTemplateDTO) => {
    setBusyId(tpl.id);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/templates/${encodeURIComponent(tpl.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive: !tpl.isActive }),
        }
      );

      const data = (await res.json()) as {
        template?: { id: string; isActive: boolean; updatedAt: string };
        error?: string;
      };

      if (!res.ok || !data.template) {
        setNotice({
          tone: "error",
          message: data.error ?? "Could not update status.",
        });
        return;
      }

      setTemplates((prev) =>
        prev.map((item) =>
          item.id === tpl.id
            ? {
                ...item,
                isActive: data.template!.isActive,
                updatedAt: data.template!.updatedAt,
              }
            : item
        )
      );
      setNotice({
        tone: "success",
        message: `"${tpl.name}" is now ${data.template.isActive ? "Active" : "Inactive"}.`,
      });
    } catch {
      setNotice({ tone: "error", message: "Network error updating status." });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (tpl: AdminTemplateDTO) => {
    if (!window.confirm(`Delete template "${tpl.name}" permanently?`)) return;

    setBusyId(tpl.id);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/templates/${encodeURIComponent(tpl.id)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({
          tone: "error",
          message: data.error ?? "Failed to delete template.",
        });
        return;
      }

      setTemplates((prev) => prev.filter((item) => item.id !== tpl.id));
      setNotice({
        tone: "success",
        message: `Deleted template "${tpl.name}".`,
      });
    } catch {
      setNotice({ tone: "error", message: "Network error deleting template." });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Templates
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit, activate, or remove SnapBooth frames and photo slots.
          </p>
        </div>

        <Button
          variant="booth"
          disabled={Boolean(dbError) || initialCategories.length === 0}
          onClick={() => {
            setEditingTemplate(null);
            setDialogOpen(true);
          }}
        >
          <Plus className="size-4" aria-hidden="true" />
          New Template
        </Button>
      </div>

      {dbError && <AdminBanner tone="warning" message={dbError} />}

      {notice && (
        <AdminBanner
          tone={notice.tone}
          message={notice.message}
          onDismiss={() => setNotice(null)}
        />
      )}

      {/* Search & filters */}
      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_200px_160px]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search templates by name or slug…"
              className="h-10 w-full rounded-xl border border-border bg-white pr-4 pl-10 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/25"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="h-10 rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary"
          >
            <option value="all">All Categories</option>
            {initialCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | "active" | "inactive")
            }
            aria-label="Filter by status"
            className="h-10 rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </Card>

      {/* Table / Empty state */}
      {filtered.length === 0 ? (
        <Card className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-lavender-100 text-primary">
            <Layers className="size-6" aria-hidden="true" />
          </div>
          <p className="font-display text-base font-semibold text-foreground">
            {dbError ? "Waiting for PostgreSQL connection" : "No templates found"}
          </p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {dbError
              ? "Configure DATABASE_URL, run Prisma migrations & seed, then refresh."
              : "Adjust your filters or click New Template to add your first frame."}
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border/75 bg-lavender-50/70 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                <tr>
                  <th className="px-5 py-3.5">Template</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Layout</th>
                  <th className="px-4 py-3.5">Canvas</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/65 bg-white">
                {filtered.map((tpl) => {
                  const isBusy = busyId === tpl.id;
                  return (
                    <tr
                      key={tpl.id}
                      className="transition-colors hover:bg-lavender-50/35"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-black/10 p-0.5"
                            style={{ backgroundColor: tpl.backgroundColor }}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={tpl.previewUrl}
                              alt={tpl.name}
                              className="h-full w-auto rounded-md object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-display truncate font-semibold text-foreground">
                              {tpl.name}
                            </p>
                            <p className="truncate font-mono text-[11px] text-muted-foreground">
                              {tpl.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="secondary">{tpl.categoryName}</Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                          <Camera
                            className="size-3.5 text-primary"
                            aria-hidden="true"
                          />
                          {tpl.photoCount} cuts · {tpl.layoutVariant}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground">
                        {tpl.canvasWidth}×{tpl.canvasHeight}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleActive(tpl)}
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors disabled:opacity-50",
                            tpl.isActive
                              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          )}
                        >
                          {isBusy ? (
                            <Loader2
                              className="size-3 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                tpl.isActive ? "bg-emerald-600" : "bg-slate-400"
                              )}
                            />
                          )}
                          {tpl.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => {
                              setEditingTemplate(tpl);
                              setDialogOpen(true);
                            }}
                          >
                            <Edit3 className="size-3.5" aria-hidden="true" />
                            Edit
                          </Button>
                          {canDelete && (
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              disabled={isBusy}
                              aria-label={`Delete ${tpl.name}`}
                              onClick={() => void handleDelete(tpl)}
                              className="size-9 border-blush-200 text-blush-500 hover:bg-blush-50 hover:text-blush-500"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <TemplateFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        template={editingTemplate}
        categories={initialCategories}
        storageConfigured={storageConfigured}
        onSaved={(saved, mode) => {
          setTemplates((prev) =>
            mode === "create"
              ? [saved, ...prev]
              : prev.map((t) => (t.id === saved.id ? saved : t))
          );
          setNotice({
            tone: "success",
            message:
              mode === "create"
                ? `Created template "${saved.name}".`
                : `Updated template "${saved.name}".`,
          });
        }}
      />
    </div>
  );
}
