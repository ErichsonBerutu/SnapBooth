"use client";

import * as React from "react";

export type CameraStatus = "idle" | "requesting" | "active" | "error";

export type CameraFacingMode = "user" | "environment";

export type CameraErrorCode =
  | "unsupported"
  | "permission-denied"
  | "no-device"
  | "device-in-use"
  | "overconstrained"
  | "unknown";

export interface CameraErrorState {
  code: CameraErrorCode;
  title: string;
  message: string;
}

export interface CameraDeviceOption {
  deviceId: string;
  label: string;
}

function mapMediaError(error: unknown): CameraErrorState {
  if (error instanceof DOMException) {
    switch (error.name) {
      case "NotAllowedError":
      case "PermissionDeniedError":
        return {
          code: "permission-denied",
          title: "Camera permission denied",
          message:
            "Please allow camera access in your browser settings, then click Retry Camera to start taking photos.",
        };
      case "NotFoundError":
      case "DevicesNotFoundError":
        return {
          code: "no-device",
          title: "No camera found",
          message:
            "We couldn't detect a connected webcam or camera on this device. Connect a camera and try again.",
        };
      case "NotReadableError":
      case "TrackStartError":
        return {
          code: "device-in-use",
          title: "Camera is busy",
          message:
            "Your camera is currently being used by another application or browser tab. Close it and retry.",
        };
      case "OverconstrainedError":
      case "ConstraintNotSatisfiedError":
        return {
          code: "overconstrained",
          title: "Camera settings unavailable",
          message:
            "The selected camera couldn't match the requested video settings. Try switching cameras or retrying.",
        };
      default:
        break;
    }
  }

  return {
    code: "unknown",
    title: "Unable to access camera",
    message:
      "Something went wrong while starting your camera. Check your device permissions and try again.",
  };
}

function stopMediaStream(stream: MediaStream | null) {
  if (!stream) return;
  stream.getTracks().forEach((track) => {
    try {
      track.stop();
    } catch {
      // Ignore tracks already stopped by the browser.
    }
  });
}

export function useCamera() {
  const [status, setStatus] = React.useState<CameraStatus>("idle");
  const [error, setError] = React.useState<CameraErrorState | null>(null);
  const [devices, setDevices] = React.useState<CameraDeviceOption[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = React.useState<string>("");
  const [facingMode, setFacingMode] = React.useState<CameraFacingMode>("user");
  const [isSwitching, setIsSwitching] = React.useState(false);

  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const mountedRef = React.useRef(true);
  const requestIdRef = React.useRef(0);

  const refreshDevices = React.useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.enumerateDevices
    ) {
      return [] as CameraDeviceOption[];
    }

    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = all
        .filter((device) => device.kind === "videoinput")
        .map((device, index) => ({
          deviceId: device.deviceId,
          label: device.label || `Camera ${index + 1}`,
        }));

      if (mountedRef.current) {
        setDevices(videoInputs);
      }
      return videoInputs;
    } catch {
      return [];
    }
  }, []);

  const stopCamera = React.useCallback((resetStatus = false) => {
    requestIdRef.current += 1;
    stopMediaStream(streamRef.current);
    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    if (resetStatus && mountedRef.current) {
      setStatus("idle");
      setError(null);
      setIsSwitching(false);
    }
  }, []);

  const startCamera = React.useCallback(
    async (options?: {
      deviceId?: string;
      facingMode?: CameraFacingMode;
    }): Promise<boolean> => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        if (mountedRef.current) {
          setStatus("error");
          setError({
            code: "unsupported",
            title: "Camera not supported",
            message:
              "Your browser does not support camera access here. Open SnapBooth in a modern browser over HTTPS or localhost.",
          });
        }
        return false;
      }

      const myRequestId = ++requestIdRef.current;
      const targetFacing = options?.facingMode ?? facingMode;
      const targetDeviceId = options?.deviceId;

      if (mountedRef.current) {
        setError(null);
        setStatus(streamRef.current ? "active" : "requesting");
        setIsSwitching(Boolean(streamRef.current));
      }

      // Stop any existing stream first so hardware locks are released before switching.
      stopMediaStream(streamRef.current);
      streamRef.current = null;
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }

      const buildConstraints = (
        relaxed: boolean
      ): MediaStreamConstraints => {
        if (targetDeviceId) {
          return {
            video: relaxed
              ? { deviceId: { exact: targetDeviceId } }
              : {
                  deviceId: { exact: targetDeviceId },
                  width: { ideal: 1920 },
                  height: { ideal: 1080 },
                },
            audio: false,
          };
        }

        return {
          video: relaxed
            ? { facingMode: targetFacing }
            : {
                facingMode: targetFacing,
                width: { ideal: 1920 },
                height: { ideal: 1080 },
              },
          audio: false,
        };
      };

      let nextStream: MediaStream;
      try {
        nextStream = await navigator.mediaDevices.getUserMedia(
          buildConstraints(false)
        );
      } catch (err) {
        // Retry once with relaxed resolution constraints if device rejected 1080p.
        if (
          err instanceof DOMException &&
          (err.name === "OverconstrainedError" ||
            err.name === "ConstraintNotSatisfiedError")
        ) {
          try {
            nextStream = await navigator.mediaDevices.getUserMedia(
              buildConstraints(true)
            );
          } catch (fallbackErr) {
            if (!mountedRef.current || requestIdRef.current !== myRequestId) {
              return false;
            }
            setStatus("error");
            setError(mapMediaError(fallbackErr));
            setIsSwitching(false);
            return false;
          }
        } else {
          if (!mountedRef.current || requestIdRef.current !== myRequestId) {
            return false;
          }
          setStatus("error");
          setError(mapMediaError(err));
          setIsSwitching(false);
          return false;
        }
      }

      // If unmounted or another request superseded this one, immediately stop the stream.
      if (!mountedRef.current || requestIdRef.current !== myRequestId) {
        stopMediaStream(nextStream);
        return false;
      }

      streamRef.current = nextStream;

      const activeTrack = nextStream.getVideoTracks()[0];
      const settings = activeTrack?.getSettings?.();
      const resolvedDeviceId = settings?.deviceId ?? targetDeviceId ?? "";
      const resolvedFacing: CameraFacingMode =
        settings?.facingMode === "environment" ? "environment" : targetFacing;

      if (activeTrack) {
        // Gracefully detect if the camera is unplugged mid-session.
        activeTrack.onended = () => {
          if (streamRef.current === nextStream && mountedRef.current) {
            streamRef.current = null;
            setStatus("error");
            setError({
              code: "no-device",
              title: "Camera disconnected",
              message:
                "Your camera stream ended unexpectedly. Reconnect your device and click Retry Camera.",
            });
          }
        };
      }

      if (videoRef.current) {
        videoRef.current.srcObject = nextStream;
        try {
          await videoRef.current.play();
        } catch {
          // Autoplay may resolve asynchronously once metadata arrives.
        }
      }

      setSelectedDeviceId(resolvedDeviceId);
      setFacingMode(resolvedFacing);
      setStatus("active");
      setIsSwitching(false);
      void refreshDevices();

      return true;
    },
    [facingMode, refreshDevices]
  );

  const selectDevice = React.useCallback(
    async (deviceId: string) => {
      if (!deviceId || deviceId === selectedDeviceId) return false;
      return startCamera({ deviceId });
    },
    [selectedDeviceId, startCamera]
  );

  const toggleFacingMode = React.useCallback(async () => {
    const nextFacing: CameraFacingMode =
      facingMode === "user" ? "environment" : "user";
    setFacingMode(nextFacing);
    return startCamera({ facingMode: nextFacing });
  }, [facingMode, startCamera]);

  // Keep camera list synced when hardware changes.
  React.useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices) return;
    const mediaDevices = navigator.mediaDevices;
    const handleDeviceChange = () => {
      void refreshDevices();
    };
    mediaDevices.addEventListener?.("devicechange", handleDeviceChange);
    return () => {
      mediaDevices.removeEventListener?.("devicechange", handleDeviceChange);
    };
  }, [refreshDevices]);

  // Guarantee all camera media tracks stop on unmount and page leave.
  React.useEffect(() => {
    mountedRef.current = true;
    const handlePageExit = () => stopCamera(false);

    window.addEventListener("pagehide", handlePageExit);
    window.addEventListener("beforeunload", handlePageExit);

    return () => {
      mountedRef.current = false;
      window.removeEventListener("pagehide", handlePageExit);
      window.removeEventListener("beforeunload", handlePageExit);
      stopCamera(false);
    };
  }, [stopCamera]);

  const isMirrored = facingMode === "user";

  return {
    videoRef,
    status,
    error,
    devices,
    selectedDeviceId,
    facingMode,
    isMirrored,
    isSwitching,
    startCamera,
    stopCamera,
    selectDevice,
    toggleFacingMode,
  };
}
