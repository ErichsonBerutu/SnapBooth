"use client";

import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminBannerProps {
  tone: "success" | "error" | "warning" | "info";
  message: string;
  onDismiss?: () => void;
  className?: string;
}

const TONE_MAP = {
  success: {
    wrap: "border-emerald-200 bg-emerald-50/90 text-emerald-900",
    icon: CheckCircle2,
    iconColor: "text-emerald-600",
  },
  error: {
    wrap: "border-blush-300/90 bg-blush-50/95 text-[#7a2853]",
    icon: AlertCircle,
    iconColor: "text-blush-500",
  },
  warning: {
    wrap: "border-amber-200 bg-amber-50/90 text-amber-900",
    icon: AlertTriangle,
    iconColor: "text-amber-600",
  },
  info: {
    wrap: "border-lavender-200 bg-lavender-50/90 text-lavender-600",
    icon: Info,
    iconColor: "text-primary",
  },
} as const;

export function AdminBanner({
  tone,
  message,
  onDismiss,
  className,
}: AdminBannerProps) {
  const cfg = TONE_MAP[tone];
  const Icon = cfg.icon;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm shadow-xs",
        cfg.wrap,
        className
      )}
    >
      <div className="flex items-start gap-2.5">
        <Icon
          className={cn("mt-0.5 size-4 shrink-0", cfg.iconColor)}
          aria-hidden="true"
        />
        <p className="leading-relaxed">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="shrink-0 cursor-pointer rounded-full p-1 opacity-70 transition-opacity hover:opacity-100"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
