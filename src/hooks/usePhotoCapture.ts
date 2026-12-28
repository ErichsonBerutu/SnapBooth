"use client";

import * as React from "react";
import { useCountdown } from "@/hooks/useCountdown";
import type { CapturedPhoto } from "@/lib/booth-session-storage";

export type CaptureSessionStatus =
  | "idle"
  | "running"
  | "cancelled"
  | "completed";

interface UsePhotoCaptureOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  requiredCount: number;
  isMirrored: boolean;
  countdownSeconds?: number;
  interShotDelayMs?: number;
  onComplete?: (photos: CapturedPhoto[]) => void;
}

export function usePhotoCapture({
  videoRef,
  requiredCount,
  isMirrored,
  countdownSeconds = 3,
  interShotDelayMs = 650,
  onComplete,
}: UsePhotoCaptureOptions) {
  const countdown = useCountdown();
  const [photos, setPhotos] = React.useState<CapturedPhoto[]>([]);
  const [status, setStatus] = React.useState<CaptureSessionStatus>("idle");
  const [currentShotNumber, setCurrentShotNumber] = React.useState(0);
  const [flashTrigger, setFlashTrigger] = React.useState(0);
  const [captureError, setCaptureError] = React.useState<string | null>(null);

  const runningRef = React.useRef(false);
  const cancelledRef = React.useRef(false);
  const mountedRef = React.useRef(true);
  const delayTimerRef = React.useRef<number | null>(null);
  const delayResolveRef = React.useRef<((ok: boolean) => void) | null>(null);
  const onCompleteRef = React.useRef(onComplete);
  const isMirroredRef = React.useRef(isMirrored);

  React.useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  React.useEffect(() => {
    isMirroredRef.current = isMirrored;
  }, [isMirrored]);

  const clearDelayTimer = React.useCallback((resolvedValue = false) => {
    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    if (delayResolveRef.current) {
      const done = delayResolveRef.current;
      delayResolveRef.current = null;
      done(resolvedValue);
    }
  }, []);

  const wait = React.useCallback(
    (ms: number): Promise<boolean> => {
      clearDelayTimer(false);
      return new Promise<boolean>((resolve) => {
        delayResolveRef.current = resolve;
        delayTimerRef.current = window.setTimeout(() => {
          delayTimerRef.current = null;
          delayResolveRef.current = null;
          resolve(true);
        }, ms);
      });
    },
    [clearDelayTimer]
  );

  const captureSingleFrame = React.useCallback(
    (slotIndex: number): CapturedPhoto | null => {
      const video = videoRef.current;
      if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
        return null;
      }

      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context = canvas.getContext("2d");
      if (!context) return null;

      const mirrored = isMirroredRef.current;
      if (mirrored) {
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
      }

      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const dataUrl = canvas.toDataURL("image/png");

      return {
        id: `shot-${slotIndex}-${Date.now()}`,
        slotIndex,
        dataUrl,
        width: canvas.width,
        height: canvas.height,
        capturedAt: new Date().toISOString(),
        mirrored,
      };
    },
    [videoRef]
  );

  const cancelSession = React.useCallback(() => {
    cancelledRef.current = true;
    runningRef.current = false;
    countdown.cancel();
    clearDelayTimer(false);

    if (mountedRef.current) {
      setCurrentShotNumber(0);
      setStatus("cancelled");
    }
  }, [clearDelayTimer, countdown]);

  const retakeSession = React.useCallback(() => {
    cancelledRef.current = true;
    runningRef.current = false;
    countdown.cancel();
    clearDelayTimer(false);

    if (mountedRef.current) {
      setPhotos([]);
      setCurrentShotNumber(0);
      setCaptureError(null);
      setStatus("idle");
    }
  }, [clearDelayTimer, countdown]);

  const startSession = React.useCallback(async () => {
    // Strictly prevent duplicate capture sessions on rapid clicks.
    if (runningRef.current) return;

    const video = videoRef.current;
    if (!video || video.readyState < 2 || video.videoWidth === 0) {
      setCaptureError(
        "Camera preview is still warming up. Please wait a moment and try again."
      );
      return;
    }

    runningRef.current = true;
    cancelledRef.current = false;
    setCaptureError(null);
    setPhotos([]);
    setStatus("running");

    const capturedList: CapturedPhoto[] = [];

    for (let i = 1; i <= requiredCount; i++) {
      if (cancelledRef.current || !mountedRef.current) {
        runningRef.current = false;
        return;
      }

      setCurrentShotNumber(i);

      const finishedCountdown = await countdown.start(countdownSeconds);
      if (!finishedCountdown || cancelledRef.current || !mountedRef.current) {
        runningRef.current = false;
        return;
      }

      // Flash animation trigger on shutter.
      setFlashTrigger((count) => count + 1);

      const frame = captureSingleFrame(i);
      if (!frame) {
        runningRef.current = false;
        if (mountedRef.current) {
          setCaptureError(
            "Could not capture a frame from your camera. Check that your camera is active and retry."
          );
          setStatus("cancelled");
        }
        return;
      }

      capturedList.push(frame);
      if (mountedRef.current) {
        setPhotos([...capturedList]);
      }

      if (i < requiredCount) {
        const waited = await wait(interShotDelayMs);
        if (!waited || cancelledRef.current || !mountedRef.current) {
          runningRef.current = false;
          return;
        }
      }
    }

    runningRef.current = false;

    if (mountedRef.current && !cancelledRef.current) {
      setCurrentShotNumber(requiredCount);
      setStatus("completed");
      onCompleteRef.current?.(capturedList);
    }
  }, [
    captureSingleFrame,
    countdown,
    countdownSeconds,
    interShotDelayMs,
    requiredCount,
    videoRef,
    wait,
  ]);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cancelledRef.current = true;
      runningRef.current = false;
      if (delayTimerRef.current !== null) {
        window.clearTimeout(delayTimerRef.current);
        delayTimerRef.current = null;
      }
      if (delayResolveRef.current) {
        const done = delayResolveRef.current;
        delayResolveRef.current = null;
        done(false);
      }
    };
  }, []);

  return {
    photos,
    status,
    isCapturing: status === "running",
    isCompleted: status === "completed",
    currentShotNumber,
    secondsLeft: countdown.secondsLeft,
    flashTrigger,
    captureError,
    startSession,
    cancelSession,
    retakeSession,
  };
}
