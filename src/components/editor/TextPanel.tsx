"use client";

import * as React from "react";
import { Calendar, Plus, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FONT_PRESETS, TEXT_COLOR_SWATCHES } from "@/lib/editor/presets";
import { cn } from "@/lib/utils";

interface TextPanelProps {
  onAddText: (options: {
    text: string;
    color: string;
    fontFamily: string;
    fontWeight?: string | number;
  }) => void;
  onAddDate: (options: { color: string; fontFamily: string }) => void;
}

export function TextPanel({ onAddText, onAddDate }: TextPanelProps) {
  const [textValue, setTextValue] = React.useState("");
  const [fontId, setFontId] = React.useState(FONT_PRESETS[0].id);
  const [textColor, setTextColor] = React.useState(TEXT_COLOR_SWATCHES[0].hex);

  const activeFont =
    FONT_PRESETS.find((f) => f.id === fontId) ?? FONT_PRESETS[0];

  const handleAddCustomText = () => {
    const cleaned = textValue.trim() || "SnapBooth Memories";
    onAddText({
      text: cleaned,
      color: textColor,
      fontFamily: activeFont.fontFamily,
      fontWeight: activeFont.fontWeight,
    });
    setTextValue("");
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label
          htmlFor="editor-custom-text"
          className="font-display block text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase"
        >
          Custom Text
        </label>
        <input
          id="editor-custom-text"
          type="text"
          value={textValue}
          onChange={(e) => setTextValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddCustomText();
            }
          }}
          maxLength={42}
          placeholder="e.g. Best Day Ever ♥"
          className="h-11 w-full rounded-2xl border border-border bg-white px-4 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/30"
        />
      </div>

      {/* Font style selector */}
      <div className="space-y-2">
        <span className="font-display block text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          Font Style
        </span>
        <div className="grid grid-cols-4 gap-2">
          {FONT_PRESETS.map((preset) => {
            const isActive = preset.id === fontId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setFontId(preset.id)}
                aria-pressed={isActive}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center rounded-2xl border py-2.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "border-primary bg-lavender-100/80 text-primary ring-1 ring-primary/25"
                    : "border-border/80 bg-white text-foreground hover:border-lavender-300"
                )}
              >
                <span
                  className="text-lg leading-none"
                  style={{
                    fontFamily: preset.fontFamily,
                    fontWeight: preset.fontWeight,
                  }}
                >
                  {preset.sample}
                </span>
                <span className="mt-1 text-[10px] font-medium text-muted-foreground">
                  {preset.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Text color swatches */}
      <div className="space-y-2">
        <span className="font-display block text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          Text Color
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {TEXT_COLOR_SWATCHES.map((swatch) => {
            const isActive = textColor.toUpperCase() === swatch.hex.toUpperCase();
            return (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => setTextColor(swatch.hex)}
                title={swatch.label}
                aria-label={`Set text color to ${swatch.label}`}
                aria-pressed={isActive}
                className={cn(
                  "size-8 cursor-pointer rounded-full border transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "border-primary ring-2 ring-primary/35 scale-110"
                    : "border-black/15"
                )}
                style={{ backgroundColor: swatch.hex }}
              />
            );
          })}
          <input
            type="color"
            value={textColor}
            onChange={(e) => setTextColor(e.target.value)}
            aria-label="Pick custom text color"
            className="h-8 w-8 cursor-pointer overflow-hidden rounded-full border border-border bg-white p-0"
          />
        </div>
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2 lg:grid-cols-1">
        <Button
          type="button"
          variant="default"
          size="default"
          onClick={handleAddCustomText}
          className="w-full"
        >
          <Plus className="size-4" aria-hidden="true" />
          <Type className="size-4" aria-hidden="true" />
          Add Text to Strip
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="default"
          onClick={() =>
            onAddDate({
              color: textColor,
              fontFamily: FONT_PRESETS[3].fontFamily,
            })
          }
          className="w-full"
        >
          <Calendar className="size-4" aria-hidden="true" />
          Add Today&apos;s Date
        </Button>
      </div>

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        Tip: Double-click any text on the canvas to edit it directly. Drag
        handles to resize or rotate.
      </p>
    </div>
  );
}
