"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CameraPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isMirrored: boolean;
  isActive: boolean;
  isSwitching?: boolean;
  flashTrigger: number;
  children?: React.ReactNode;
  className?: string;
}

export function CameraPreview({
  videoRef,
  isMirrored,
  isActive,
  isSwitching = false,
  flashTrigger,
  children,
  className,
}: CameraPreviewProps) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-[28px] border border-white/90 bg-[#1e172f] shadow-[var(--shadow-strip)] aspect-[4/3] sm:aspect-[16/10]",
        className
      )}
    >
      {/* Live video feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        aria-label="Live camera preview"
        className={cn(
          "h-full w-full object-cover transition-opacity duration-300",
          isMirrored && "-scale-x-100",
          isActive ? "opacity-100" : "opacity-0"
        )}
      />

      {/* Subtle studio viewfinder corners when active */}
      {isActive && (
        <div
          className="pointer-events-none absolute inset-4 sm:inset-5"
          aria-hidden="true"
        >
          <span className="absolute top-0 left-0 size-5 rounded-tl-xl border-t-2 border-l-2 border-white/65" />
          <span className="absolute top-0 right-0 size-5 rounded-tr-xl border-t-2 border-r-2 border-white/65" />
          <span className="absolute bottom-0 left-0 size-5 rounded-bl-xl border-b-2 border-l-2 border-white/65" />
          <span className="absolute bottom-0 right-0 size-5 rounded-br-xl border-b-2 border-r-2 border-white/65" />
        </div>
      )}

      {/* Switching camera indicator */}
      {isSwitching && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-[#1e172f]/65 text-white backdrop-blur-sm">
          <Loader2 className="size-7 animate-spin text-lavender-300" />
          <span className="text-sm font-medium">Switching camera…</span>
        </div>
      )}

      {/* Flash animation triggered on shutter capture */}
      {flashTrigger > 0 && (
        <div
          key={flashTrigger}
          className="animate-camera-flash pointer-events-none absolute inset-0 z-30 bg-white"
          aria-hidden="true"
        />
      )}

      {/* Overlays (permission card, countdown, status badges) */}
      {children}
    </div>
  );
}
