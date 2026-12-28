"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CameraPermission } from "@/components/booth/CameraPermission";
import { CameraPreview } from "@/components/booth/CameraPreview";
import { CameraSelector } from "@/components/booth/CameraSelector";
import { CaptureButton } from "@/components/booth/CaptureButton";
import { CaptureProgress } from "@/components/booth/CaptureProgress";
import { CountdownOverlay } from "@/components/booth/CountdownOverlay";
import { PhotoThumbnail } from "@/components/booth/PhotoThumbnail";
import { useCamera } from "@/hooks/useCamera";
import { usePhotoCapture } from "@/hooks/usePhotoCapture";
import {
  saveBoothSession,
  type CapturedPhoto,
} from "@/lib/booth-session-storage";
import {
  isValidActiveTemplate,
  resolveTemplateSync,
} from "@/lib/templates-api";
import {
  clearSelectedTemplate,
  loadSelectedTemplate,
  saveSelectedTemplate,
} from "@/lib/template-storage";
import {
  TEMPLATE_LAYOUT_OPTIONS,
  type TemplateRecord,
} from "@/types/template";

interface CameraBoothWorkspaceProps {
  templates: TemplateRecord[];
}

const noopSubscribe = () => () => {};
const useIsClient = () =>
  React.useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );

export function CameraBoothWorkspace({ templates }: CameraBoothWorkspaceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isClient = useIsClient();
  const queryId = searchParams.get("template");

  const redirectTimerRef = React.useRef<number | null>(null);

  const resolved = React.useMemo(() => {
    if (!isClient) {
      return {
        template: null as TemplateRecord | null,
        errorReason: null as string | null,
        shouldClearStorage: false,
      };
    }

    if (queryId) {
      const matched = resolveTemplateSync(queryId, templates);
      if (isValidActiveTemplate(matched)) {
        return {
          template: matched,
          errorReason: null,
          shouldClearStorage: false,
        };
      }
      return {
        template: null,
        errorReason: `The template "${queryId}" is invalid or no longer active.`,
        shouldClearStorage: true,
      };
    }

    const stored = loadSelectedTemplate();
    if (stored.hadCorruptedValue) {
      return {
        template: null,
        errorReason: "Saved template data was corrupted and has been cleared.",
        shouldClearStorage: false,
      };
    }

    if (stored.data) {
      const matched = resolveTemplateSync(stored.data.templateId, templates);
      if (isValidActiveTemplate(matched)) {
        return {
          template: matched,
          errorReason: null,
          shouldClearStorage: false,
        };
      }
      return {
        template: null,
        errorReason: "Your previously selected template is no longer available.",
        shouldClearStorage: true,
      };
    }

    return {
      template: null,
      errorReason: "No template has been selected for this booth session.",
      shouldClearStorage: false,
    };
  }, [isClient, queryId, templates]);

  React.useEffect(() => {
    if (!isClient) return;
    if (resolved.shouldClearStorage) {
      clearSelectedTemplate();
      return;
    }
    if (queryId && resolved.template) {
      saveSelectedTemplate({
        templateId: resolved.template.id,
        layoutVariant: resolved.template.layoutVariant,
        photoCount: resolved.template.photoCount,
        selectedAt: new Date().toISOString(),
      });
    }
  }, [isClient, queryId, resolved.shouldClearStorage, resolved.template]);

  const activeTemplate = resolved.template;
  const requiredCount = activeTemplate?.photoCount ?? 4;

  const camera = useCamera();

  const clearRedirectTimer = React.useCallback(() => {
    if (redirectTimerRef.current !== null) {
      window.clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = null;
    }
  }, []);

  const navigateToEditor = React.useCallback(() => {
    clearRedirectTimer();
    camera.stopCamera(false);
    router.push("/editor");
  }, [camera, clearRedirectTimer, router]);

  const handleSessionComplete = React.useCallback(
    async (capturedPhotos: CapturedPhoto[]) => {
      if (!activeTemplate) return;

      await saveBoothSession({
        templateId: activeTemplate.id,
        layoutVariant: activeTemplate.layoutVariant,
        photoCount: activeTemplate.photoCount,
        photos: capturedPhotos,
        completedAt: new Date().toISOString(),
      });

      // Turn off webcam immediately once all photos are safely stored.
      camera.stopCamera(true);

      clearRedirectTimer();
      redirectTimerRef.current = window.setTimeout(() => {
        redirectTimerRef.current = null;
        router.push("/editor");
      }, 900);
    },
    [activeTemplate, camera, clearRedirectTimer, router]
  );

  const capture = usePhotoCapture({
    videoRef: camera.videoRef,
    requiredCount,
    isMirrored: camera.isMirrored,
    countdownSeconds: 3,
    interShotDelayMs: 650,
    onComplete: handleSessionComplete,
  });

  // Cancel any pending navigation timer on unmount.
  React.useEffect(() => {
    return () => {
      clearRedirectTimer();
    };
  }, [clearRedirectTimer]);

  const handleRetake = React.useCallback(async () => {
    clearRedirectTimer();
    capture.retakeSession();
    if (camera.status !== "active") {
      await camera.startCamera();
    }
  }, [camera, capture, clearRedirectTimer]);

  const handleChangeTemplate = React.useCallback(() => {
    clearRedirectTimer();
    capture.cancelSession();
    camera.stopCamera(false);
  }, [camera, capture, clearRedirectTimer]);

  if (!isClient) {
    return (
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="h-[520px] animate-pulse rounded-[32px] border border-border bg-white/75" />
      </section>
    );
  }

  if (!activeTemplate) {
    return (
      <section className="mx-auto max-w-xl px-5 py-20 text-center sm:px-8">
        <Card className="p-8 sm:p-10">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-3xl border border-blush-200 bg-blush-50 text-blush-500">
            <AlertCircle className="size-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Template Required
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
            {resolved.errorReason ??
              "Please choose a SnapBooth template before entering the booth."}
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Button variant="booth" size="lg" asChild>
              <Link href="/templates">Choose a Template</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/">Back to Home</Link>
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  const layoutMeta = TEMPLATE_LAYOUT_OPTIONS.find(
    (item) => item.value === activeTemplate.layoutVariant
  );
  const slotNumbers = Array.from({ length: requiredCount }, (_, i) => i + 1);

  return (
    <section className="mx-auto max-w-6xl px-5 pt-6 pb-20 sm:px-8 sm:pt-10">
      {/* Top navigation & title bar */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2 mb-3"
            onClick={handleChangeTemplate}
            asChild
          >
            <Link
              href={`/templates?template=${encodeURIComponent(activeTemplate.id)}`}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Change Template
            </Link>
          </Button>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="secondary" className="px-3 py-1">
              <Sparkles className="size-3.5 text-blush-400" aria-hidden="true" />
              Step 2 of 3 · Camera Booth
            </Badge>
            <Badge variant="outline" className="px-3 py-1">
              <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
              Private · On-device only
            </Badge>
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            Strike a pose!
          </h1>
        </div>

        {/* Selected template mini pill */}
        <div className="flex items-center gap-3 rounded-2xl border border-border/80 bg-white/90 px-3.5 py-2.5 shadow-xs backdrop-blur-sm">
          <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-lavender-50 p-0.5">
            <Image
              src={activeTemplate.previewUrl}
              alt={activeTemplate.name}
              width={40}
              height={40}
              className="h-full w-auto rounded-md object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="font-display truncate text-sm font-semibold text-foreground">
              {activeTemplate.name}
            </p>
            <p className="text-xs text-muted-foreground">
              {layoutMeta?.label} · {requiredCount} photos
            </p>
          </div>
        </div>
      </div>

      {/* Main workspace grid */}
      <div className="grid gap-6 lg:grid-cols-[1.45fr_0.55fr] lg:items-start">
        {/* Left: Live Camera Preview & controls */}
        <div className="space-y-4">
          <CameraPreview
            videoRef={camera.videoRef}
            isMirrored={camera.isMirrored}
            isActive={camera.status === "active"}
            isSwitching={camera.isSwitching}
            flashTrigger={capture.flashTrigger}
          >
            {/* Pre-permission / Error Overlay */}
            <CameraPermission
              status={camera.status}
              error={camera.error}
              onEnableCamera={() => void camera.startCamera()}
            />

            {/* 3-second Countdown Overlay */}
            <CountdownOverlay
              secondsLeft={capture.secondsLeft}
              currentShotNumber={capture.currentShotNumber}
              requiredCount={requiredCount}
            />

            {/* Completed overlay while navigating */}
            {capture.isCompleted && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-br from-lavender-50/95 via-white/92 to-blush-50/95 p-6 text-center backdrop-blur-sm">
                <div className="mb-3 flex size-14 items-center justify-center rounded-3xl bg-gradient-to-br from-lavender-500 to-blush-400 text-white shadow-md">
                  <Sparkles className="size-7" aria-hidden="true" />
                </div>
                <h2 className="font-display text-2xl font-bold text-foreground">
                  All {requiredCount} photos captured!
                </h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Taking you to the SnapBooth editor…
                </p>
              </div>
            )}

            {/* Small live status dot when active */}
            {camera.status === "active" && !capture.isCompleted && (
              <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                <span className="size-2 rounded-full bg-rose-400 animate-pulse" />
                {capture.isCapturing ? "Recording poses" : "Camera live"}
              </div>
            )}
          </CameraPreview>

          {/* Inline capture error if frame grab fails */}
          {capture.captureError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-2xl border border-blush-300/80 bg-blush-50 px-4 py-3 text-sm text-[#7a2853]"
            >
              <AlertCircle
                className="size-4 shrink-0 text-blush-500"
                aria-hidden="true"
              />
              <span>{capture.captureError}</span>
            </div>
          )}

          {/* Controls bar */}
          <div className="flex flex-col gap-4 rounded-[28px] border border-border/80 bg-white/90 p-5 shadow-[var(--shadow-soft)] backdrop-blur-md">
            <CaptureProgress
              capturedCount={capture.photos.length}
              requiredCount={requiredCount}
              currentShotNumber={capture.currentShotNumber}
              status={capture.status}
            />

            <div className="h-px w-full bg-border/70" />

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <CaptureButton
                cameraReady={camera.status === "active" && !camera.isSwitching}
                sessionStatus={capture.status}
                hasPhotos={capture.photos.length > 0}
                onStart={() => void capture.startSession()}
                onCancel={capture.cancelSession}
                onRetake={() => void handleRetake()}
                onProceed={navigateToEditor}
              />

              {camera.status === "active" && (
                <CameraSelector
                  devices={camera.devices}
                  selectedDeviceId={camera.selectedDeviceId}
                  facingMode={camera.facingMode}
                  disabled={capture.isCapturing || camera.isSwitching}
                  onSelectDevice={(id) => void camera.selectDevice(id)}
                  onToggleFacing={() => void camera.toggleFacingMode()}
                />
              )}
            </div>
          </div>
        </div>

        {/* Right: Captured Thumbnails Sidebar */}
        <aside className="rounded-[28px] border border-border/80 bg-white/90 p-5 shadow-[var(--shadow-soft)] backdrop-blur-md">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Camera className="size-4 text-primary" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-foreground">
                Your Shots
              </h2>
            </div>
            <span className="font-mono text-xs font-medium text-muted-foreground">
              {capture.photos.length}/{requiredCount}
            </span>
          </div>

          <div
            className={
              activeTemplate.layout === "grid"
                ? "grid grid-cols-2 gap-3"
                : "grid grid-cols-2 gap-3 lg:grid-cols-1"
            }
          >
            {slotNumbers.map((slotIndex) => {
              const photo = capture.photos[slotIndex - 1];
              const isActiveSlot =
                capture.isCapturing && capture.currentShotNumber === slotIndex;

              return (
                <PhotoThumbnail
                  key={slotIndex}
                  slotIndex={slotIndex}
                  photo={photo}
                  isActiveSlot={isActiveSlot}
                />
              );
            })}
          </div>

          <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">
            3-second countdown before each shot. All photos stay locally in your
            browser.
          </p>
        </aside>
      </div>
    </section>
  );
}
