import {
  Download,
  Heart,
  LayoutGrid,
  ShieldCheck,
  Sparkles,
  Timer,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Reveal } from "@/components/reveal";
import { cn } from "@/lib/utils";

interface FeatureItem {
  title: string;
  description: string;
  icon: LucideIcon;
  tone: "lavender" | "blush";
}

const FEATURES: FeatureItem[] = [
  {
    title: "Curated Pastel Templates",
    description:
      "Switch between classic three-cut strips, duo keepsake stamps, and minimal instant prints in seconds.",
    icon: LayoutGrid,
    tone: "lavender",
  },
  {
    title: "Soft Studio Filters",
    description:
      "Enhance every shot with gentle glow, pearlescent warmth, and balanced tones inspired by studio booths.",
    icon: Sparkles,
    tone: "blush",
  },
  {
    title: "Playful Countdown Timer",
    description:
      "Relax between poses with a smooth on-screen countdown so every candid laugh lands just right.",
    icon: Timer,
    tone: "lavender",
  },
  {
    title: "Cute Stamps & Captions",
    description:
      "Personalize the bottom margin with date stamps, tiny sparkles, and handwritten-style captions.",
    icon: Heart,
    tone: "blush",
  },
  {
    title: "Instant High-Res Saves",
    description:
      "Export crisp photo strips ready to share with friends, post to stories, or print at home.",
    icon: Download,
    tone: "lavender",
  },
  {
    title: "Private in Your Browser",
    description:
      "Your camera feed and photos stay right on your device — no sign-ups, uploads, or extra apps required.",
    icon: ShieldCheck,
    tone: "blush",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="relative scroll-mt-20 py-20 sm:py-24 lg:py-28"
    >
      {/* Subtle tonal surface band */}
      <div
        className="pointer-events-none absolute inset-x-0 inset-y-6 -z-10 bg-gradient-to-b from-lavender-50/65 via-white/40 to-blush-50/55"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Badge variant="secondary" className="mb-4 px-3.5 py-1">
            Photobooth Features
          </Badge>
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem]">
            Everything you love about a studio booth
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Thoughtful details make snapping memories effortless, cozy, and fun
            whether you are solo or squeezed in with friends.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            const isBlush = feature.tone === "blush";
            return (
              <Reveal key={feature.title} delay={index * 60}>
                <Card className="h-full border-border/75 bg-white/88 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-lavender-300/80 hover:shadow-[var(--shadow-strip)]">
                  <CardHeader className="pb-3">
                    <div
                      className={cn(
                        "mb-3 flex size-12 items-center justify-center rounded-2xl border shadow-xs",
                        isBlush
                          ? "border-blush-200/80 bg-gradient-to-br from-blush-50 to-blush-100 text-blush-500"
                          : "border-lavender-200/80 bg-gradient-to-br from-lavender-50 to-lavender-100 text-lavender-600"
                      )}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
