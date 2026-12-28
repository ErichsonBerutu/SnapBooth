"use client";

import {
  Download,
  Loader2,
  RotateCcw,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ActiveDecorationInfo } from "@/types/editor";

interface EditorActionBarProps {
  activeDecoration: ActiveDecorationInfo | null;
  isExporting: boolean;
  isBusy: boolean;
  onDeleteSelected: () => void;
  onReset: () => void;
  onRetake: () => void;
  onExport: () => void;
}

export function EditorActionBar({
  activeDecoration,
  isExporting,
  isBusy,
  onDeleteSelected,
  onReset,
  onRetake,
  onExport,
}: EditorActionBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-[24px] border border-border/80 bg-white/92 p-4 shadow-[var(--shadow-soft)] backdrop-blur-md">
      {activeDecoration && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-lavender-200/80 bg-lavender-50/75 px-3.5 py-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-foreground">
              Selected {activeDecoration.type}: {activeDecoration.label}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onDeleteSelected}
            className="h-8 shrink-0 border-blush-200 px-3 text-xs text-blush-500 hover:bg-blush-50 hover:text-blush-500"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Delete
          </Button>
        </div>
      )}

      <Button
        type="button"
        variant="booth"
        size="lg"
        disabled={isExporting || isBusy}
        onClick={onExport}
        className="w-full"
      >
        {isExporting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Exporting High-Res PNG…
          </>
        ) : (
          <>
            <Download className="size-4" aria-hidden="true" />
            Download HD Strip
          </>
        )}
      </Button>

      <div className="grid grid-cols-2 gap-2.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isBusy || isExporting}
          onClick={onReset}
          className="w-full"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={isExporting}
          onClick={onRetake}
          className="w-full"
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Retake
        </Button>
      </div>
    </div>
  );
}
