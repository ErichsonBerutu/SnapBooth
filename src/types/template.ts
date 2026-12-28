export type TemplateCategory =
  | "classic"
  | "cute"
  | "aesthetic"
  | "minimalist"
  | "vintage"
  | "event";

export type TemplateCategoryFilter = "all" | TemplateCategory;

export type TemplateBaseLayout = "vertical" | "grid";

export type TemplateLayoutVariant = "vertical-3" | "vertical-4" | "grid-2x2";

export type TemplateLayoutFilter = "all" | TemplateLayoutVariant;

export type TemplateFontStyle = "sans" | "serif" | "script" | "mono";

export type TemplateDecoration =
  | "none"
  | "dots"
  | "film-holes"
  | "hearts"
  | "stars"
  | "confetti"
  | "border-double";

/**
 * Normalized position configuration for a single photo window inside the frame.
 * Coordinates and dimensions are percentages (0–100) relative to canvasWidth/canvasHeight,
 * making rendering identical across DOM previews, modals, and future Canvas/server exports.
 */
export interface PhotoSlot {
  /** 1-based capture sequence order. */
  index: number;
  /** Left offset as percentage of canvasWidth (0–100). */
  x: number;
  /** Top offset as percentage of canvasHeight (0–100). */
  y: number;
  /** Slot width as percentage of canvasWidth (0–100). */
  width: number;
  /** Slot height as percentage of canvasHeight (0–100). */
  height: number;
  /** Corner radius in pixels relative to canvasWidth. */
  borderRadius: number;
  /** Optional subtle rotation in degrees. */
  rotation?: number;
}

export interface TemplateRecord {
  id: string;
  name: string;
  category: TemplateCategory;
  photoCount: 3 | 4;
  /** Base orientation matching the API/DB schema ("vertical" | "grid"). */
  layout: TemplateBaseLayout;
  /** Specific layout preset for filtering and frame generation. */
  layoutVariant: TemplateLayoutVariant;
  backgroundColor: string;
  accentColor: string;
  textColor: string;
  previewUrl: string;
  isActive: boolean;
  description: string;
  canvasWidth: number;
  canvasHeight: number;
  caption?: string;
  fontStyle?: TemplateFontStyle;
  decoration?: TemplateDecoration;
  photoSlots: PhotoSlot[];
  /** Optional sample photos used for live slot preview overlays in the UI. */
  samplePhotos?: string[];
  tags?: string[];
}

export interface TemplateQueryParams {
  category?: TemplateCategoryFilter;
  layout?: TemplateLayoutFilter;
  includeInactive?: boolean;
  search?: string;
}

export interface SelectedTemplateState {
  templateId: string;
  layoutVariant: TemplateLayoutVariant;
  photoCount: 3 | 4;
  selectedAt: string;
}

/**
 * Repository contract so the data source can switch from local seed data
 * to a REST endpoint, Next.js Route Handler, or database client cleanly.
 */
export interface TemplateRepository {
  list(params?: TemplateQueryParams): Promise<TemplateRecord[]>;
  getById(id: string): Promise<TemplateRecord | null>;
}

export const TEMPLATE_CATEGORY_OPTIONS: {
  value: TemplateCategoryFilter;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "classic", label: "Classic" },
  { value: "cute", label: "Cute" },
  { value: "aesthetic", label: "Aesthetic" },
  { value: "minimalist", label: "Minimalist" },
  { value: "vintage", label: "Vintage" },
  { value: "event", label: "Event" },
];

export const TEMPLATE_LAYOUT_OPTIONS: {
  value: TemplateLayoutVariant;
  label: string;
  shortLabel: string;
  photoCount: 3 | 4;
  description: string;
}[] = [
  {
    value: "vertical-3",
    label: "Vertical 3-Photo",
    shortLabel: "3-Cut",
    photoCount: 3,
    description: "Classic tall strip with 3 spacious cuts",
  },
  {
    value: "vertical-4",
    label: "Vertical 4-Photo",
    shortLabel: "4-Cut",
    photoCount: 4,
    description: "Signature 4-cut photobooth strip",
  },
  {
    value: "grid-2x2",
    label: "2×2 Grid",
    shortLabel: "2×2",
    photoCount: 4,
    description: "Balanced 4-photo collage postcard",
  },
];
