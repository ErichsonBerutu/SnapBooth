import Link from "next/link";
import { ArrowRight, Check, Heart, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PhotoStrip } from "@/components/photo-strip";
import { PHOTO_STRIP_TEMPLATES } from "@/data/templates";

const HERO_PERKS = [
  "No app download",
  "Pastel frames included",
  "Instant HD downloads",
];

export function HeroSection() {
  const lavenderStrip = PHOTO_STRIP_TEMPLATES[0];
  const blushStrip = PHOTO_STRIP_TEMPLATES[1];
  const cloudPrint = PHOTO_STRIP_TEMPLATES[3];

  return (
    <section className="relative overflow-x-clip pt-8 pb-20 sm:pt-12 sm:pb-24 lg:pt-14 lg:pb-28">
      {/* Subtle decorative glow blobs */}
      <div
        className="pointer-events-none absolute -top-16 right-[6%] -z-10 size-[340px] rounded-full bg-blush-200/55 blur-3xl sm:size-[460px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-28 left-[-4%] -z-10 size-[300px] rounded-full bg-lavender-200/60 blur-3xl sm:size-[420px]"
        aria-hidden="true"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.06fr_0.94fr] lg:gap-10">
        {/* Left column — headline & CTA */}
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <div className="animate-fade-up">
            <Badge
              variant="secondary"
              className="border-lavender-200/90 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-lavender-600 shadow-xs backdrop-blur-sm"
            >
              <Sparkles className="size-3.5 text-blush-400" />
              Your web-based pastel photobooth
            </Badge>
          </div>

          <h1 className="animate-fade-up-delay-1 font-display mt-6 text-[2.65rem] leading-[1.06] font-extrabold tracking-[-0.03em] text-foreground sm:text-6xl lg:text-[3.9rem]">
            Capture Your{" "}
            <span className="text-gradient-pastel block sm:inline">Moments</span>
          </h1>

          <p className="animate-fade-up-delay-2 mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Turn everyday smiles into dreamy photo strips right in your browser.
            Pick a soft pastel frame, strike your best poses, and save crisp
            keepsakes in seconds.
          </p>

          <div className="animate-fade-up-delay-3 mt-8 flex w-full flex-col items-center gap-3.5 sm:w-auto sm:flex-row">
            <Button
              variant="booth"
              size="xl"
              className="w-full sm:w-auto"
              asChild
            >
              <Link href="/templates">
                Start Photobooth
                <ArrowRight className="size-5" />
              </Link>
            </Button>
            <Button
              variant="outline"
              size="xl"
              className="w-full sm:w-auto"
              asChild
            >
              <Link href="#previews">See Photo Strips</Link>
            </Button>
          </div>

          <ul className="animate-fade-up-delay-3 mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-sm text-muted-foreground lg:justify-start">
            {HERO_PERKS.map((perk) => (
              <li key={perk} className="inline-flex items-center gap-2">
                <span className="flex size-5 items-center justify-center rounded-full bg-lavender-100 text-lavender-600">
                  <Check className="size-3 stroke-[2.5]" aria-hidden="true" />
                </span>
                <span>{perk}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right column — fanned floating photo strips showcase */}
        <div className="relative mx-auto flex min-h-[420px] w-full max-w-[490px] items-center justify-center sm:min-h-[500px] lg:mr-0 lg:ml-auto">
          {/* Soft pedestal oval behind strips */}
          <div
            className="pointer-events-none absolute inset-x-4 top-10 bottom-8 rounded-[48px] border border-white/80 bg-gradient-to-br from-lavender-100/75 via-white/70 to-blush-100/75 shadow-[var(--shadow-soft)] backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Floating tiny sparkle badge */}
          <div
            className="animate-twinkle pointer-events-none absolute top-4 right-4 z-30 flex size-11 items-center justify-center rounded-2xl border border-white bg-white/90 text-lavender-500 shadow-[var(--shadow-soft)] sm:right-2"
            aria-hidden="true"
          >
            <Sparkles className="size-5" />
          </div>

          {/* Floating tiny heart badge */}
          <div
            className="animate-float-gentle pointer-events-none absolute bottom-5 left-2 z-30 flex items-center gap-1.5 rounded-full border border-white bg-white/92 px-3.5 py-2 text-xs font-semibold text-foreground shadow-[var(--shadow-soft)] sm:left-0"
            aria-hidden="true"
          >
            <Heart className="size-3.5 fill-blush-400 text-blush-400" />
            <span>4+ pastel themes</span>
          </div>

          {/* Left back strip: Blush Besties */}
          <div className="animate-float-delayed group absolute left-2 top-14 z-10 w-[158px] -rotate-[10deg] transition-transform duration-500 hover:z-30 hover:scale-[1.04] hover:-rotate-[6deg] sm:left-3 sm:top-16 sm:w-[186px]">
            <PhotoStrip template={blushStrip} compact />
          </div>

          {/* Center hero strip: Lavender Dream */}
          <div className="animate-float-slow group relative z-20 w-[184px] translate-y-2 transition-transform duration-500 hover:z-30 hover:scale-[1.04] sm:w-[216px]">
            <PhotoStrip template={lavenderStrip} priority />
          </div>

          {/* Right floating instant print: Cloud Nine */}
          <div className="animate-float-gentle group absolute right-1 bottom-12 z-10 w-[148px] rotate-[10deg] transition-transform duration-500 hover:z-30 hover:scale-[1.05] hover:rotate-[5deg] sm:right-0 sm:bottom-14 sm:w-[172px]">
            <PhotoStrip template={cloudPrint} compact />
          </div>
        </div>
      </div>
    </section>
  );
}
