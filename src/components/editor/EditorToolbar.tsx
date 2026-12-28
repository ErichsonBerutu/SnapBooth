"use client";

import * as React from "react";
import { Palette, Sparkles, Sticker, Type } from "lucide-react";
import { FilterPanel } from "@/components/editor/FilterPanel";
import { FrameColorPanel } from "@/components/editor/FrameColorPanel";
import { StickerPanel } from "@/components/editor/StickerPanel";
import { TextPanel } from "@/components/editor/TextPanel";
import type { EditorTabId, PhotoFilterId, StickerItem } from "@/types/editor";
import { cn } from "@/lib/utils";

interface EditorToolbarProps {
  activeFilter: PhotoFilterId;
  isBusy: boolean;
  samplePhotoUrl?: string;
  frameColor: string;
  defaultFrameColor: string;
  onSelectFilter: (id: PhotoFilterId) => void;
  onChangeFrameColor: (hex: string) => void;
  onAddText: (options: {
    text: string;
    color: string;
    fontFamily: string;
    fontWeight?: string | number;
  }) => void;
  onAddDate: (options: { color: string; fontFamily: string }) => void;
  onAddSticker: (sticker: StickerItem) => void;
}

const TABS: {
  id: EditorTabId;
  label: string;
  icon: typeof Sparkles;
}[] = [
  { id: "filters", label: "Filters", icon: Sparkles },
  { id: "frame", label: "Frame", icon: Palette },
  { id: "text", label: "Text", icon: Type },
  { id: "stickers", label: "Stickers", icon: Sticker },
];

export function EditorToolbar({
  activeFilter,
  isBusy,
  samplePhotoUrl,
  frameColor,
  defaultFrameColor,
  onSelectFilter,
  onChangeFrameColor,
  onAddText,
  onAddDate,
  onAddSticker,
}: EditorToolbarProps) {
  const [activeTab, setActiveTab] = React.useState<EditorTabId>("filters");

  return (
    <div className="flex flex-col overflow-hidden rounded-[28px] border border-border/80 bg-white/92 shadow-[var(--shadow-soft)] backdrop-blur-md">
      {/* Tab switcher */}
      <div
        role="tablist"
        aria-label="Editor tools"
        className="grid grid-cols-4 gap-1 border-b border-border/70 bg-lavender-50/55 p-1.5"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl py-2.5 text-[11px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive
                  ? "bg-white text-primary shadow-xs ring-1 ring-lavender-200/80"
                  : "text-muted-foreground hover:bg-white/60 hover:text-foreground"
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active tool content */}
      <div className="p-5">
        {activeTab === "filters" && (
          <FilterPanel
            activeFilter={activeFilter}
            isApplying={isBusy}
            onSelectFilter={onSelectFilter}
            samplePhotoUrl={samplePhotoUrl}
          />
        )}

        {activeTab === "frame" && (
          <FrameColorPanel
            color={frameColor}
            defaultColor={defaultFrameColor}
            onChangeColor={onChangeFrameColor}
          />
        )}

        {activeTab === "text" && (
          <TextPanel onAddText={onAddText} onAddDate={onAddDate} />
        )}

        {activeTab === "stickers" && (
          <StickerPanel onAddSticker={onAddSticker} />
        )}
      </div>
    </div>
  );
}
