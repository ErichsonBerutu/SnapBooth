"use client";

import { Camera, SwitchCamera } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  CameraDeviceOption,
  CameraFacingMode,
} from "@/hooks/useCamera";
import { cn } from "@/lib/utils";

interface CameraSelectorProps {
  devices: CameraDeviceOption[];
  selectedDeviceId: string;
  facingMode: CameraFacingMode;
  disabled?: boolean;
  onSelectDevice: (deviceId: string) => void;
  onToggleFacing: () => void;
  className?: string;
}

export function CameraSelector({
  devices,
  selectedDeviceId,
  facingMode,
  disabled = false,
  onSelectDevice,
  onToggleFacing,
  className,
}: CameraSelectorProps) {
  const hasMultipleDevices = devices.length > 1;

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2.5",
        className
      )}
    >
      {hasMultipleDevices && (
        <div className="relative flex min-w-0 flex-1 items-center sm:max-w-xs">
          <Camera
            className="pointer-events-none absolute left-3.5 size-4 text-primary"
            aria-hidden="true"
          />
          <select
            value={selectedDeviceId}
            onChange={(e) => onSelectDevice(e.target.value)}
            disabled={disabled}
            aria-label="Select camera device"
            className="h-10 w-full cursor-pointer appearance-none rounded-full border border-border/85 bg-white/90 py-2 pr-8 pl-10 text-xs font-medium text-foreground shadow-xs outline-none transition-colors hover:border-lavender-300 focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-55 sm:text-sm"
          >
            {devices.map((device) => (
              <option key={device.deviceId} value={device.deviceId}>
                {device.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onToggleFacing}
        disabled={disabled}
        className="h-10 rounded-full px-4"
        aria-label={`Switch to ${facingMode === "user" ? "rear" : "front"} camera`}
      >
        <SwitchCamera className="size-4 text-primary" aria-hidden="true" />
        <span>{facingMode === "user" ? "Front Camera" : "Rear Camera"}</span>
      </Button>
    </div>
  );
}
