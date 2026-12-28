import Image from "next/image";
import { Heart, Sparkles } from "lucide-react";
import type { PhotoStripTemplate, StripTheme } from "@/data/templates";
import { cn } from "@/lib/utils";

const THEME_STYLES: Record<
  StripTheme,
  {
    frame: string;
    border: string;
    ink: string;
    mutedInk: string;
    stampBg: string;
    accentIcon: string;
    pillBg: string;
  }
> = {
  lavender: {
    frame: "bg-gradient-to-b from-[#f3eeff] via-[#efe8ff] to-[#e9e0fd]",
    border: "border-[#dfd4fb]",
    ink: "text-[#35265c]",
    mutedInk: "text-[#6d5c9a]",
    stampBg: "bg-white/70 border-[#e2d6fc]",
    accentIcon: "text-[#7c5cfa]",
    pillBg: "bg-white/75 text-[#6646cf]",
  },
  blush: {
    frame: "bg-gradient-to-b from-[#fff1f7] via-[#fde8f2] to-[#fbdce9]",
    border: "border-[#f6cde0]",
    ink: "text-[#57233f]",
    mutedInk: "text-[#945675]",
    stampBg: "bg-white/72 border-[#f4c6db]",
    accentIcon: "text-[#e45e9d]",
    pillBg: "bg-white/75 text-[#c94182]",
  },
  party: {
    frame: "bg-gradient-to-b from-[#fdf0fb] via-[#f9e7f6] to-[#eee7fe]",
    border: "border-[#ebd3f2]",
    ink: "text-[#402359]",
    mutedInk: "text-[#7a5896]",
    stampBg: "bg-white/72 border-[#e7cff2]",
    accentIcon: "text-[#a855f7]",
    pillBg: "bg-white/75 text-[#7e3fc4]",
  },
  pearl: {
    frame: "bg-gradient-to-b from-[#ffffff] via-[#fdfbff] to-[#f6f1fe]",
    border: "border-[#ebe4f7]",
    ink: "text-[#2c2142]",
    mutedInk: "text-[#6f618a]",
    stampBg: "bg-[#f8f4ff] border-[#ebe2fa]",
    accentIcon: "text-[#8c63f2]",
    pillBg: "bg-[#f3eeff] text-[#6d48d6]",
  },
};

interface PhotoStripProps {
  template: PhotoStripTemplate;
  className?: string;
  compact?: boolean;
  priority?: boolean;
}

export function PhotoStrip({
  template,
  className,
  compact = false,
  priority = false,
}: PhotoStripProps) {
  const styles = THEME_STYLES[template.theme];

  return (
    <div
      className={cn(
        "photo-strip-sheen relative w-full rounded-[22px] border p-2.5 shadow-[var(--shadow-strip)] transition-transform duration-300",
        styles.frame,
        styles.border,
        compact ? "max-w-[196px] p-2" : "max-w-[240px] p-2.5",
        className
      )}
    >
      {/* Top tiny film strip marker */}
      <div className="mb-2 flex items-center justify-between px-1">
        <span
          className={cn(
            "font-mono text-[9px] tracking-[0.16em] uppercase",
            styles.mutedInk
          )}
        >
          SB · {template.layout === "classic-3" ? "3CUT" : template.layout === "polaroid" ? "SNAP" : "DUO"}
        </span>
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="size-1.5 rounded-full bg-white/90" />
          <span className="size-1.5 rounded-full bg-white/65" />
        </span>
      </div>

      {/* Frame layout variants */}
      {template.layout === "polaroid" ? (
        <div className="flex flex-col gap-2">
          <div className="relative aspect-[4/4.35] w-full overflow-hidden rounded-[14px] bg-white shadow-inner">
            <Image
              src={template.photos[0].src}
              alt={template.photos[0].alt}
              fill
              priority={priority}
              sizes={compact ? "180px" : "230px"}
              className="object-cover object-top"
            />
          </div>

          <div
            className={cn(
              "flex flex-col items-center justify-center rounded-[14px] border px-3 py-3 text-center",
              styles.stampBg
            )}
          >
            <Sparkles className={cn("mb-1 size-3.5", styles.accentIcon)} />
            <p className={cn("font-script text-xl leading-none font-semibold", styles.ink)}>
              {template.caption}
            </p>
            <span
              className={cn(
                "mt-1.5 font-mono text-[8.5px] tracking-[0.14em]",
                styles.mutedInk
              )}
            >
              {template.dateStamp}
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
          {template.photos.map((photo, index) => (
            <div
              key={photo.src}
              className="relative aspect-[4/2.9] w-full overflow-hidden rounded-[12px] bg-white shadow-inner"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                priority={priority && index === 0}
                sizes={compact ? "180px" : "230px"}
                className="object-cover object-top"
              />
              <span className="absolute bottom-1.5 right-2 rounded-full bg-black/25 px-1.5 py-0.5 font-mono text-[8px] tracking-wider text-white/95 backdrop-blur-xs">
                0{index + 1}
              </span>
            </div>
          ))}

          {template.layout === "duo-stamp" && (
            <div
              className={cn(
                "flex aspect-[4/2.1] w-full flex-col items-center justify-center rounded-[12px] border px-2 text-center",
                styles.stampBg
              )}
            >
              <div className="mb-1 flex items-center gap-1">
                <Heart
                  className={cn("size-3 fill-current", styles.accentIcon)}
                  aria-hidden="true"
                />
                <Sparkles
                  className={cn("size-3", styles.accentIcon)}
                  aria-hidden="true"
                />
              </div>
              <p
                className={cn(
                  "font-display text-[10px] font-bold tracking-[0.16em] uppercase",
                  styles.ink
                )}
              >
                {template.stampTitle}
              </p>
              <p
                className={cn(
                  "mt-0.5 font-mono text-[7.5px] tracking-[0.12em]",
                  styles.mutedInk
                )}
              >
                {template.stampSubtitle}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Strip footer stamp */}
      <div className="mt-2.5 flex items-center justify-between px-1 pb-0.5">
        <span className={cn("font-display text-[10px] font-bold tracking-tight", styles.ink)}>
          SnapBooth
        </span>
        <span className={cn("font-script text-[15px] leading-none", styles.mutedInk)}>
          {template.layout === "polaroid" ? "♥" : template.caption}
        </span>
      </div>
    </div>
  );
}
