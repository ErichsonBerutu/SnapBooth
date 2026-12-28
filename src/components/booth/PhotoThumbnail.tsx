"use client";

import Image from "next/image";
import { Camera, Check } from "lucide-react";
import type { CapturedPhoto } from "@/lib/booth-session-storage";
import { cn } from "@/lib/utils";

interface PhotoThumbnailProps {
  slotIndex: number;
  photo?: CapturedPhoto;
  isActiveSlot?: boolean;
  className?: string;
}

export function PhotoThumbnail({
  slotIndex,
  photo,
  isActiveSlot = false,
  className,
}: PhotoThumbnailProps) {
  return (
    <div
      className={cn(
        "relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border transition-all duration-300",
        photo
          ? "border-primary/45 bg-white shadow-[0_6px_16px_-8px_rgba(124,92,250,0.35)]"
          : isActiveSlot
            ? "border-primary border-dashed bg-lavender-100/75 ring-2 ring-primary/20"
            : "border-dashed border-border bg-lavender-50/55",
        className
      )}
    >
      {photo ? (
        <>
          <Image
            src={photo.dataUrl}
            alt={`Captured photo ${slotIndex}`}
            fill
            unoptimized
            className="object-cover"
          />
          <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-white shadow-sm">
            <Check className="size-3 stroke-[2.5]" aria-hidden="true" />
          </span>
        </>
      ) : (
        <div className="flex flex-col items-center gap-1 text-center text-muted-foreground">
          <Camera
            className={cn(
              "size-4",
              isActiveSlot ? "text-primary animate-pulse" : "text-lavender-300"
            )}
            aria-hidden="true"
          />
          <span className="font-mono text-[10px] font-medium">
            Shot {slotIndex}
          </span>
        </div>
      )}

      <span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/35 px-1.5 py-0.5 font-mono text-[9px] font-medium text-white backdrop-blur-xs">
        0{slotIndex}
      </span>
    </div>
  );
}
