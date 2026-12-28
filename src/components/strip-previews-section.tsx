"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PhotoStrip } from "@/components/photo-strip";
import { Reveal } from "@/components/reveal";
import {
  PHOTO_STRIP_TEMPLATES,
  STRIP_CATEGORIES,
  type StripCategory,
} from "@/data/templates";
import { cn } from "@/lib/utils";

export function StripPreviewsSection() {
  const [activeCategory, setActiveCategory] =
    React.useState<StripCategory>("All");

  const filteredTemplates = React.useMemo(() => {
    if (activeCategory === "All") return PHOTO_STRIP_TEMPLATES;
    return PHOTO_STRIP_TEMPLATES.filter(
      (item) => item.category === activeCategory
    );
  }, [activeCategory]);

  return (
    <section
      id="previews"
      className="relative scroll-mt-20 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Badge variant="blush" className="mb-4 px-3.5 py-1">
            Photo Strip Previews
          </Badge>
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem]">
            Frames styled for every kind of smile
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Mix classic three-cut strips, playful duo stamps, and instant
            Polaroids — each dressed in soft lavender, blush pink, and white.
          </p>
        </Reveal>

        {/* Interactive category filter pills */}
        <Reveal delay={90} className="mt-9 flex flex-wrap justify-center gap-2">
          {STRIP_CATEGORIES.map((category) => {
            const isActive = category === activeCategory;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={cn(
                  "cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-[0_6px_18px_-6px_rgba(124,92,250,0.5)]"
                    : "border border-border/80 bg-white/80 text-muted-foreground hover:border-lavender-300 hover:bg-lavender-50 hover:text-foreground"
                )}
                aria-pressed={isActive}
              >
                {category}
              </button>
            );
          })}
        </Reveal>

        {/* Photo strips showcase grid */}
        <div
          className={cn(
            "mt-12 grid gap-6",
            filteredTemplates.length === 1
              ? "mx-auto max-w-sm grid-cols-1"
              : filteredTemplates.length === 2
                ? "mx-auto max-w-2xl grid-cols-1 sm:grid-cols-2"
                : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
          )}
        >
          {filteredTemplates.map((template, index) => (
            <Reveal
              key={template.id}
              delay={index * 70}
              className="group flex flex-col overflow-hidden rounded-[28px] border border-border/80 bg-white/85 shadow-[var(--shadow-soft)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-lavender-300/90 hover:shadow-[var(--shadow-strip)]"
            >
              {/* Soft tinted stage holding the tactile photo strip */}
              <div className="relative flex flex-1 items-center justify-center bg-gradient-to-b from-lavender-50/80 via-white to-blush-50/75 px-5 py-7">
                <PhotoStrip
                  template={template}
                  compact
                  className={cn(
                    "group-hover:scale-[1.03]",
                    index % 2 === 0
                      ? "-rotate-[2deg] group-hover:rotate-0"
                      : "rotate-[2deg] group-hover:rotate-0"
                  )}
                />
              </div>

              {/* Card meta & CTA */}
              <div className="flex flex-col gap-3 border-t border-border/65 bg-white p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-lavender-100/80 px-2.5 py-0.5 text-[11px] font-semibold text-lavender-600">
                    {template.layoutLabel}
                  </span>
                  <div
                    className="flex items-center gap-1"
                    aria-label={`${template.name} color palette`}
                  >
                    {template.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="size-3.5 rounded-full border border-black/10"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    {template.name}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {template.description}
                  </p>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-1 w-full justify-between"
                  asChild
                >
                  <Link href={`/templates?style=${template.slug}`}>
                    Use This Strip
                    <ArrowUpRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
