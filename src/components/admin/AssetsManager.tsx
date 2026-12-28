"use client";

import * as React from "react";
import { Check, Copy, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { AdminBanner } from "@/components/admin/AdminBanner";
import { AssetUploader } from "@/components/admin/AssetUploader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { AdminAssetDTO } from "@/types/admin";

interface AssetsManagerProps {
  initialAssets: AdminAssetDTO[];
  storageConfigured: boolean;
  dbError: string | null;
  canDelete: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AssetsManager({
  initialAssets,
  storageConfigured,
  dbError,
  canDelete,
}: AssetsManagerProps) {
  const [assets, setAssets] = React.useState<AdminAssetDTO[]>(initialAssets);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const handleCopy = async (asset: AdminAssetDTO) => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedId(asset.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setNotice({ tone: "error", message: "Could not copy URL to clipboard." });
    }
  };

  const handleDelete = async (asset: AdminAssetDTO) => {
    if (
      !window.confirm(
        `Delete "${asset.filename}" from PostgreSQL and object storage?`
      )
    ) {
      return;
    }

    setBusyId(asset.id);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/assets/${encodeURIComponent(asset.id)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setNotice({
          tone: "error",
          message: data.error ?? "Failed to delete asset.",
        });
        return;
      }

      setAssets((prev) => prev.filter((item) => item.id !== asset.id));
      setNotice({
        tone: "success",
        message: `Deleted asset "${asset.filename}".`,
      });
    } catch {
      setNotice({ tone: "error", message: "Network error deleting asset." });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Frame Assets
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload validated PNG, JPEG, or WebP frame graphics directly to
          persistent S3-compatible object storage.
        </p>
      </div>

      {dbError && <AdminBanner tone="warning" message={dbError} />}

      {notice && (
        <AdminBanner
          tone={notice.tone}
          message={notice.message}
          onDismiss={() => setNotice(null)}
        />
      )}

      <Card className="p-5">
        <AssetUploader
          storageConfigured={storageConfigured}
          onUploaded={(asset) => {
            setAssets((prev) => [asset, ...prev]);
          }}
        />
      </Card>

      {assets.length === 0 ? (
        <Card className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-lavender-100 text-primary">
            <ImagePlus className="size-6" aria-hidden="true" />
          </div>
          <p className="font-display text-base font-semibold text-foreground">
            No uploaded frame assets yet
          </p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Assets uploaded here are stored in persistent object storage (never
            on the local server filesystem).
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {assets.map((asset) => (
            <Card key={asset.id} className="overflow-hidden">
              <div className="flex h-44 items-center justify-center bg-gradient-to-br from-lavender-50 via-white to-blush-50 p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.url}
                  alt={asset.filename}
                  className="max-h-full max-w-full rounded-xl object-contain shadow-xs"
                />
              </div>
              <div className="space-y-3 border-t border-border/65 bg-white p-4">
                <div className="min-w-0">
                  <p className="font-display truncate text-sm font-semibold text-foreground">
                    {asset.filename}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                    {formatBytes(asset.sizeBytes)}
                    {asset.width && asset.height
                      ? ` · ${asset.width}×${asset.height}`
                      : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="flex-1"
                    onClick={() => void handleCopy(asset)}
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="size-3.5" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" aria-hidden="true" />
                        Copy URL
                      </>
                    )}
                  </Button>
                  {canDelete && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      disabled={busyId === asset.id}
                      aria-label={`Delete ${asset.filename}`}
                      onClick={() => void handleDelete(asset)}
                      className="size-9 border-blush-200 text-blush-500 hover:bg-blush-50 hover:text-blush-500"
                    >
                      {busyId === asset.id ? (
                        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      )}
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
