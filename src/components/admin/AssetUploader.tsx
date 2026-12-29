"use client";

import * as React from "react";
import { CloudUpload, Loader2, Upload } from "lucide-react";
import { AdminBanner } from "@/components/admin/AdminBanner";
import type { AdminAssetDTO } from "@/types/admin";
import { cn } from "@/lib/utils";

interface AssetUploaderProps {
  storageConfigured: boolean;
  onUploaded: (asset: AdminAssetDTO) => void;
  compact?: boolean;
}

const ALLOWED = ["image/png", "image/jpeg", "image/webp"];
const MAX_BYTES = 8 * 1024 * 1024;

export function AssetUploader({
  storageConfigured,
  onUploaded,
  compact = false,
}: AssetUploaderProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);

  const handleFile = async (file: File | null | undefined) => {
    if (!file) return;
    setError(null);
    setSuccess(null);

    if (!ALLOWED.includes(file.type)) {
      setError("Only PNG, JPEG, and WebP images are allowed.");
      return;
    }

    if (file.size > MAX_BYTES) {
      setError("File must be 8 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/assets", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as {
        asset?: AdminAssetDTO;
        error?: string;
      };

      if (!res.ok || !data.asset) {
        setError(data.error ?? "Upload failed.");
        return;
      }

      setSuccess(`Uploaded "${data.asset.filename}" to persistent storage.`);
      onUploaded(data.asset);
      if (inputRef.current) inputRef.current.value = "";
    } catch {
      setError("Network error while uploading asset.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      {!storageConfigured && (
        <AdminBanner
          tone="warning"
          message="Supabase Storage is not configured yet. Set SUPABASE_URL, SUPABASE_SECRET_KEY, and SUPABASE_STORAGE_BUCKET (or S3_* credentials) in .env to enable frame uploads."
        />
      )}

      {error && (
        <AdminBanner
          tone="error"
          message={error}
          onDismiss={() => setError(null)}
        />
      )}

      {success && (
        <AdminBanner
          tone="success"
          message={success}
          onDismiss={() => setSuccess(null)}
        />
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFile(e.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        aria-label="Upload frame asset"
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition-all",
          compact ? "px-4 py-5" : "px-6 py-10",
          dragging
            ? "border-primary bg-lavender-100/70"
            : "border-lavender-200 bg-white/80 hover:border-primary/60 hover:bg-lavender-50/50",
          uploading && "pointer-events-none opacity-70"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
        <div className="mb-2.5 flex size-11 items-center justify-center rounded-2xl bg-lavender-100 text-primary">
          {uploading ? (
            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
          ) : compact ? (
            <Upload className="size-5" aria-hidden="true" />
          ) : (
            <CloudUpload className="size-5" aria-hidden="true" />
          )}
        </div>
        <p className="font-display text-sm font-semibold text-foreground">
          {uploading
            ? "Validating & uploading to object storage…"
            : "Click or drag a frame asset here"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          PNG, JPEG, or WebP · Max 8 MB · Magic-byte verified
        </p>
      </div>
    </div>
  );
}
