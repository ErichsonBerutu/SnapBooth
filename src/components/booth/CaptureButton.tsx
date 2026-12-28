"use client";

import { ArrowRight, Camera, Loader2, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CaptureSessionStatus } from "@/hooks/usePhotoCapture";

interface CaptureButtonProps {
  cameraReady: boolean;
  sessionStatus: CaptureSessionStatus;
  hasPhotos: boolean;
  onStart: () => void;
  onCancel: () => void;
  onRetake: () => void;
  onProceed?: () => void;
}

export function CaptureButton({
  cameraReady,
  sessionStatus,
  hasPhotos,
  onStart,
  onCancel,
  onRetake,
  onProceed,
}: CaptureButtonProps) {
  const isCapturing = sessionStatus === "running";
  const isCompleted = sessionStatus === "completed";

  if (isCapturing) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="booth"
          size="lg"
          disabled
          className="min-w-[190px] flex-1 sm:flex-initial"
        >
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Capturing…
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onCancel}
        >
          <X className="size-4" aria-hidden="true" />
          Cancel
        </Button>
      </div>
    );
  }

  if (isCompleted) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        {onProceed && (
          <Button
            type="button"
            variant="booth"
            size="lg"
            onClick={onProceed}
            className="flex-1 sm:flex-initial"
          >
            Open Editor
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onRetake}
          disabled={!cameraReady}
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Retake Photos
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        type="button"
        variant="booth"
        size="lg"
        disabled={!cameraReady}
        onClick={onStart}
        className="min-w-[190px] flex-1 sm:flex-initial"
      >
        <Camera className="size-4" aria-hidden="true" />
        Start Capture
      </Button>

      {hasPhotos && (
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onRetake}
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Reset
        </Button>
      )}
    </div>
  );
}
