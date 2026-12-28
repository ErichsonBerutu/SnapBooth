import Link from "next/link";
import { Heart } from "lucide-react";
import { SnapBoothLogo } from "@/components/snapbooth-logo";
import { Separator } from "@/components/ui/separator";

const FOOTER_LINKS = [
  { href: "/#previews", label: "Photo Strips" },
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/templates", label: "Templates" },
  { href: "/admin", label: "Admin" },
];

export function Footer() {
  return (
    <footer className="border-t border-border/75 bg-gradient-to-b from-white/60 to-lavender-50/75">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
          <div className="space-y-2.5">
            <Link
              href="/"
              className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="SnapBooth home"
            >
              <SnapBoothLogo size="sm" />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Soft pastel photo strips made right in your browser. Snap, frame,
              and keep your favorite little moments.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-3"
          >
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col items-start justify-between gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© 2026 SnapBooth. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5">
            Made with
            <Heart
              className="size-3.5 fill-blush-400 text-blush-400"
              aria-hidden="true"
            />
            for capturing joyful memories.
          </p>
        </div>
      </div>
    </footer>
  );
}
