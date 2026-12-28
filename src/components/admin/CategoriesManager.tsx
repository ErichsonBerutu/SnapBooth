"use client";

import * as React from "react";
import { Edit3, FolderKanban, Loader2, Plus, Trash2 } from "lucide-react";
import { AdminBanner } from "@/components/admin/AdminBanner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { categorySchema } from "@/lib/validators/admin";
import type { AdminCategoryDTO } from "@/types/admin";

interface CategoriesManagerProps {
  initialCategories: AdminCategoryDTO[];
  dbError: string | null;
  canDelete: boolean;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function CategoriesManager({
  initialCategories,
  dbError,
  canDelete,
}: CategoriesManagerProps) {
  const [categories, setCategories] =
    React.useState<AdminCategoryDTO[]>(initialCategories);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<AdminCategoryDTO | null>(null);
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [slugTouched, setSlugTouched] = React.useState(false);
  const [description, setDescription] = React.useState("");
  const [sortOrder, setSortOrder] = React.useState(0);
  const [submitting, setSubmitting] = React.useState(false);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setSlug("");
    setSlugTouched(false);
    setDescription("");
    setSortOrder(categories.length + 1);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEdit = (cat: AdminCategoryDTO) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setSlugTouched(true);
    setDescription(cat.description ?? "");
    setSortOrder(cat.sortOrder);
    setFormError(null);
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsed = categorySchema.safeParse({
      name,
      slug,
      description,
      sortOrder,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check form fields.");
      return;
    }

    setSubmitting(true);
    try {
      const url = editing
        ? `/api/admin/categories/${encodeURIComponent(editing.id)}`
        : "/api/admin/categories";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json()) as {
        category?: AdminCategoryDTO;
        error?: string;
      };
      if (!res.ok || !data.category) {
        setFormError(data.error ?? "Failed to save category.");
        return;
      }

      setCategories((prev) =>
        editing
          ? prev.map((c) => (c.id === data.category!.id ? data.category! : c))
          : [...prev, data.category!].sort((a, b) => a.sortOrder - b.sortOrder)
      );
      setNotice({
        tone: "success",
        message: editing
          ? `Updated category "${data.category.name}".`
          : `Created category "${data.category.name}".`,
      });
      setDialogOpen(false);
    } catch {
      setFormError("Network error while saving category.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (cat: AdminCategoryDTO) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setBusyId(cat.id);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/categories/${encodeURIComponent(cat.id)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({
          tone: "error",
          message: data.error ?? "Could not delete category.",
        });
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      setNotice({
        tone: "success",
        message: `Deleted category "${cat.name}".`,
      });
    } catch {
      setNotice({ tone: "error", message: "Network error deleting category." });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Categories
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Organize photobooth templates into browsable categories.
          </p>
        </div>

        <Button variant="booth" disabled={Boolean(dbError)} onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          New Category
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

      {categories.length === 0 ? (
        <Card className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-lavender-100 text-primary">
            <FolderKanban className="size-6" aria-hidden="true" />
          </div>
          <p className="font-display text-base font-semibold text-foreground">
            {dbError ? "Waiting for PostgreSQL connection" : "No categories yet"}
          </p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Create categories like Classic, Cute, Aesthetic, or Event to organize
            your frames.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Card key={cat.id} className="flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-foreground">
                      {cat.name}
                    </h2>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      /{cat.slug} · Order #{cat.sortOrder}
                    </p>
                  </div>
                  <Badge variant="secondary">
                    {cat.templateCount} template{cat.templateCount === 1 ? "" : "s"}
                  </Badge>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {cat.description || "No description provided."}
                </p>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-border/65 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => openEdit(cat)}
                >
                  <Edit3 className="size-3.5" aria-hidden="true" />
                  Edit
                </Button>
                {canDelete && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={busyId === cat.id}
                    aria-label={`Delete ${cat.name}`}
                    onClick={() => void handleDelete(cat)}
                    className="size-9 border-blush-200 text-blush-500 hover:bg-blush-50 hover:text-blush-500"
                  >
                    {busyId === cat.id ? (
                      <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    )}
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
            <DialogHeader className="pr-8">
              <DialogTitle>
                {editing ? "Edit Category" : "New Category"}
              </DialogTitle>
              <DialogDescription>
                Categories group templates in the public SnapBooth gallery.
              </DialogDescription>
            </DialogHeader>

            {formError && <AdminBanner tone="error" message={formError} />}

            <label className="block space-y-1.5 text-xs font-semibold text-foreground">
              <span>Name *</span>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  const v = e.target.value;
                  setName(v);
                  if (!slugTouched) setSlug(slugify(v));
                }}
                placeholder="e.g. Seasonal"
                className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary"
              />
            </label>

            <label className="block space-y-1.5 text-xs font-semibold text-foreground">
              <span>Slug *</span>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value.toLowerCase());
                }}
                placeholder="e.g. seasonal"
                className="h-10 w-full rounded-xl border border-border bg-white px-3 font-mono text-xs outline-none focus:border-primary"
              />
            </label>

            <label className="block space-y-1.5 text-xs font-semibold text-foreground">
              <span>Description</span>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description…"
                className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </label>

            <label className="block space-y-1.5 text-xs font-semibold text-foreground">
              <span>Sort Order</span>
              <input
                type="number"
                min={0}
                max={999}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="h-10 w-28 rounded-xl border border-border bg-white px-3 font-mono text-xs outline-none focus:border-primary"
              />
            </label>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="booth" disabled={submitting}>
                {submitting && (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                )}
                {editing ? "Save Changes" : "Create Category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
