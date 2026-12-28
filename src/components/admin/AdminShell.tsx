"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  ExternalLink,
  FolderKanban,
  ImagePlus,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  ShieldCheck,
} from "lucide-react";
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

interface AdminShellProps {
  admin: {
    name: string;
    email: string;
    role: "ADMIN" | "EDITOR";
  };
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/templates", label: "Templates", icon: Layers, exact: false },
  {
    href: "/admin/categories",
    label: "Categories",
    icon: FolderKanban,
    exact: false,
  },
  {
    href: "/admin/assets",
    label: "Frame Assets",
    icon: ImagePlus,
    exact: false,
  },
];

function SidebarContent({
  admin,
  pathname,
  onSignOut,
  isMobile = false,
}: {
  admin: AdminShellProps["admin"];
  pathname: string;
  onSignOut: () => void;
  isMobile?: boolean;
}) {
  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="mb-6 flex flex-col gap-2 px-1">
        <Link href="/admin" className="inline-flex w-fit items-center">
          <SnapBoothLogo size="sm" />
        </Link>
        <span className="inline-flex w-fit items-center gap-1 rounded-full border border-lavender-200 bg-lavender-100/80 px-2.5 py-0.5 text-[10.5px] font-semibold text-lavender-600">
          <ShieldCheck className="size-3" aria-hidden="true" />
          Admin Dashboard
        </span>
      </div>

      {/* Navigation */}
      <nav aria-label="Admin sidebar navigation" className="flex-1 space-y-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          const linkEl = (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200",
                active
                  ? "bg-gradient-to-r from-lavender-500 to-blush-400 text-white shadow-[0_8px_20px_-8px_rgba(124,92,250,0.5)]"
                  : "text-muted-foreground hover:bg-lavender-100/80 hover:text-foreground"
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );

          return isMobile ? (
            <SheetClose asChild key={item.href}>
              {linkEl}
            </SheetClose>
          ) : (
            linkEl
          );
        })}
      </nav>

      {/* Bottom utilities & account */}
      <div className="mt-6 space-y-3 border-t border-border/75 pt-4">
        <Link
          href="/templates"
          className="flex items-center justify-between rounded-2xl border border-border/80 bg-white/80 px-3.5 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:border-lavender-300 hover:text-primary"
        >
          <span>View Live Templates</span>
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </Link>

        <div className="rounded-2xl border border-border/75 bg-lavender-50/75 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display truncate text-xs font-semibold text-foreground">
              {admin.name}
            </p>
            <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-primary">
              {admin.role}
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
            {admin.email}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onSignOut}
          className="w-full justify-center"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}

export function AdminShell({ admin, children }: AdminShellProps) {
  const pathname = usePathname();

  const handleSignOut = () => {
    void signOut({ callbackUrl: "/admin/login" });
  };

  return (
    <div className="flex min-h-screen bg-booth-mesh">
      {/* Desktop fixed sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border/75 bg-white/85 p-5 backdrop-blur-xl lg:block">
        <SidebarContent
          admin={admin}
          pathname={pathname}
          onSignOut={handleSignOut}
        />
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile/Tablet top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/75 bg-white/85 px-4 backdrop-blur-xl lg:hidden">
          <Link href="/admin" className="inline-flex items-center">
            <SnapBoothLogo size="sm" />
          </Link>

          <Sheet>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-2xl"
                aria-label="Open admin menu"
              >
                <Menu className="size-5" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-5">
              <SheetTitle className="sr-only">Admin Navigation</SheetTitle>
              <SheetDescription className="sr-only">
                Navigate SnapBooth admin dashboard sections.
              </SheetDescription>
              <SidebarContent
                admin={admin}
                pathname={pathname}
                onSignOut={handleSignOut}
                isMobile
              />
            </SheetContent>
          </Sheet>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
