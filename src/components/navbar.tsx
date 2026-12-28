"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Menu } from "lucide-react";
import { SnapBoothLogo } from "@/components/snapbooth-logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/#previews", label: "Previews" },
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How It Works" },
];

export function Navbar() {
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300",
        scrolled
          ? "border-b border-border/75 bg-white/82 shadow-[0_6px_28px_-14px_rgba(116,71,230,0.16)] backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-[74px] max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="rounded-xl transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="SnapBooth home"
        >
          <SnapBoothLogo />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full border border-border/70 bg-white/72 px-2 py-1.5 shadow-[0_4px_18px_-10px_rgba(116,71,230,0.18)] backdrop-blur-md md:flex"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-lavender-100/80 hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <Button variant="booth" size="default" asChild>
            <Link href="/templates">
              Start Photobooth
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="rounded-2xl md:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="size-5 text-foreground" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="gap-6">
            <div className="pt-1">
              <SheetTitle className="sr-only">SnapBooth Navigation</SheetTitle>
              <SheetDescription className="sr-only">
                Browse SnapBooth sections or start a photobooth session.
              </SheetDescription>
              <SnapBoothLogo size="sm" />
            </div>

            <nav
              aria-label="Mobile navigation"
              className="flex flex-col gap-1.5 pt-2"
            >
              {NAV_LINKS.map((link) => (
                <SheetClose asChild key={link.href}>
                  <Link
                    href={link.href}
                    className="rounded-2xl px-4 py-3 text-base font-medium text-foreground transition-colors hover:bg-lavender-100/80"
                  >
                    {link.label}
                  </Link>
                </SheetClose>
              ))}
              <SheetClose asChild>
                <Link
                  href="/templates"
                  className="rounded-2xl px-4 py-3 text-base font-medium text-foreground transition-colors hover:bg-lavender-100/80"
                >
                  Templates
                </Link>
              </SheetClose>
            </nav>

            <div className="mt-auto pt-4">
              <SheetClose asChild>
                <Button variant="booth" size="lg" className="w-full" asChild>
                  <Link href="/templates">
                    Start Photobooth
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </SheetClose>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
