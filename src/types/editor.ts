export type PhotoFilterId =
  | "original"
  | "bw"
  | "sepia"
  | "warm"
  | "cool"
  | "dreamy";

export type EditorTabId = "filters" | "frame" | "text" | "stickers";

export interface FilterPreset {
  id: PhotoFilterId;
  label: string;
  description: string;
  swatch: string;
  /** CSS filter approximation used for quick visual swatch previews. */
  cssFilter: string;
}

export interface ColorSwatch {
  hex: string;
  label: string;
}

export interface FontPreset {
  id: string;
  label: string;
  fontFamily: string;
  fontWeight?: string | number;
  sample: string;
}

export interface StickerItem {
  id: string;
  label: string;
  category: "cute" | "sparkle" | "badge";
  svg: string;
  defaultScale?: number;
}

export interface ActiveDecorationInfo {
  type: "text" | "sticker";
  label: string;
  color?: string;
}
