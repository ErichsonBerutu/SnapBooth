import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Download,
  Palette,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/utils";

interface StepItem {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
  accent: string;
}

const STEPS: StepItem[] = [
  {
    number: "01",
    title: "Pick a Frame",
    description:
      "Browse our soft lavender, blush pink, and white strip templates and choose the layout that matches your mood.",
    icon: Palette,
    accent: "from-lavender-100 to-lavender-200/70 text-lavender-600 border-lavender-200",
  },
  {
    number: "02",
    title: "Strike a Pose",
    description:
      "Grant quick camera access, watch the gentle countdown, and snap your favorite candid smiles one cut at a time.",
    icon: Camera,
    accent: "from-blush-100 to-blush-200/70 text-blush-500 border-blush-200",
  },
  {
    number: "03",
    title: "Save & Share",
    description:
      "Add a sweet caption and date stamp, preview your finished strip, and download it in crisp high resolution.",
    icon: Download,
    accent: "from-lavender-100 to-blush-100 text-lavender-600 border-lavender-200",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="relative scroll-mt-20 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Badge variant="blush" className="mb-4 px-3.5 py-1">
            How It Works
          </Badge>
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem]">
            Three sweet steps to your photo strip
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Go from open browser tab to keepsake strip in under a minute.
          </p>
        </Reveal>

        <div className="relative mt-14 grid gap-6 md:grid-cols-3 md:gap-8">
          {/* Subtle connecting dashed line on desktop */}
          <div
            className="pointer-events-none absolute top-[54px] right-[16%] left-[16%] hidden h-px border-t-2 border-dashed border-lavender-200/90 md:block"
            aria-hidden="true"
          />

          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <Reveal
                key={step.number}
                delay={index * 100}
                className="relative flex flex-col items-center rounded-[28px] border border-border/80 bg-white/90 px-6 py-8 text-center shadow-[var(--shadow-soft)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-lavender-300/80"
              >
                <div className="relative mb-5">
                  <div
                    className={cn(
                      "flex size-16 items-center justify-center rounded-3xl border bg-gradient-to-br shadow-xs",
                      step.accent
                    )}
                  >
                    <Icon className="size-7" aria-hidden="true" />
                  </div>
                  <span className="absolute -top-2 -right-2 flex size-7 items-center justify-center rounded-full border-2 border-white bg-primary font-mono text-[11px] font-medium text-white shadow-sm">
                    {step.number}
                  </span>
                </div>

                <h3 className="font-display text-xl font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </Reveal>
            );
          })}
        </div>

        {/* Soft pastel bottom call-to-action card */}
        <Reveal delay={180} className="mt-16">
          <div className="relative overflow-hidden rounded-[32px] border border-white bg-gradient-to-br from-lavender-100 via-[#faf4ff] to-blush-100 px-6 py-12 text-center shadow-[var(--shadow-strip)] sm:px-12 sm:py-14">
            <div
              className="pointer-events-none absolute -top-20 -left-16 size-56 rounded-full bg-white/55 blur-2xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -right-16 -bottom-20 size-56 rounded-full bg-blush-200/45 blur-2xl"
              aria-hidden="true"
            />

            <div className="relative mx-auto max-w-xl">
              <h3 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Ready for your close-up?
              </h3>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                Step inside SnapBooth, pick your favorite pastel strip, and
                capture a memory worth keeping.
              </p>
              <div className="mt-7 flex justify-center">
                <Button variant="booth" size="xl" asChild>
                  <Link href="/templates">
                    Start Photobooth
                    <ArrowRight className="size-5" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
