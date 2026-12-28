"use client";

import {
  Camera,
  CameraOff,
  Loader2,
  RefreshCw,
  ShieldAlert,
  VideoOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CameraErrorState, CameraStatus } from "@/hooks/useCamera";

interface CameraPermissionProps {
  status: CameraStatus;
  error: CameraErrorState | null;
  onEnableCamera: () => void;
}

export function CameraPermission({
  status,
  error,
  onEnableCamera,
}: CameraPermissionProps) {
  if (status === "active") return null;

  const isLoading = status === "requesting";
  const isError = status === "error" && Boolean(error);

  const renderIcon = () => {
    if (isLoading) {
      return <Loader2 className="size-7 animate-spin text-primary" />;
    }
    if (!isError) {
      return <Camera className="size-7 text-primary" />;
    }
    switch (error?.code) {
      case "permission-denied":
        return <ShieldAlert className="size-7 text-blush-500" />;
      case "no-device":
        return <VideoOff className="size-7 text-blush-500" />;
      default:
        return <CameraOff className="size-7 text-blush-500" />;
    }
  };

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-br from-lavender-50 via-white to-blush-50 p-6 text-center sm:p-10">
      <div className="mb-4 flex size-16 items-center justify-center rounded-3xl border border-white bg-white/90 shadow-[var(--shadow-soft)]">
        {renderIcon()}
      </div>

      <h2 className="font-display text-xl font-bold text-foreground sm:text-2xl">
        {isLoading
          ? "Requesting camera access…"
          : isError
            ? error?.title
            : "Ready to open your camera?"}
      </h2>

      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        {isLoading
          ? "Click Allow in your browser prompt to turn on the live preview. Everything stays privately on your device."
          : isError
            ? error?.message
            : "SnapBooth only turns on your camera when you ask. Photos stay 100% on your device and are never uploaded."}
      </p>

      {!isLoading && (
        <div className="mt-6 flex flex-col items-center gap-2.5">
          <Button
            type="button"
            variant="booth"
            size="lg"
            onClick={onEnableCamera}
          >
            {isError ? (
              <>
                <RefreshCw className="size-4" aria-hidden="true" />
                Retry Camera
              </>
            ) : (
              <>
                <Camera className="size-4" aria-hidden="true" />
                Enable Camera
              </>
            )}
          </Button>

          {error?.code === "permission-denied" && (
            <p className="max-w-xs text-[11px] leading-relaxed text-muted-foreground">
              Tip: Click the camera or lock icon in your browser&apos;s address
              bar and change Camera to &ldquo;Allow&rdquo;.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
