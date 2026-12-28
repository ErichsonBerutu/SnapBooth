import type { PhotoSlot, TemplateDecoration, TemplateFontStyle, TemplateLayoutVariant } from "@/types/template";

export interface AdminCategoryDTO {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sortOrder: number;
  templateCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminTemplateDTO {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  photoCount: number;
  layout: "vertical" | "grid";
  layoutVariant: TemplateLayoutVariant;
  backgroundColor: string;
  accentColor: string;
  textColor: string;
  previewUrl: string;
  previewStorageKey: string | null;
  isActive: boolean;
  description: string;
  canvasWidth: number;
  canvasHeight: number;
  caption: string | null;
  fontStyle: TemplateFontStyle;
  decoration: TemplateDecoration;
  photoSlots: PhotoSlot[];
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminAssetDTO {
  id: string;
  filename: string;
  storageKey: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  uploadedByEmail: string | null;
  createdAt: string;
}

export interface AdminDashboardStats {
  totalTemplates: number;
  activeTemplates: number;
  inactiveTemplates: number;
  totalCategories: number;
  totalAssets: number;
  byCategory: { name: string; slug: string; count: number }[];
  byLayout: { label: string; variant: TemplateLayoutVariant; count: number }[];
  recentTemplates: {
    id: string;
    name: string;
    categoryName: string;
    isActive: boolean;
    photoCount: number;
    previewUrl: string;
    updatedAt: string;
  }[];
  storageConfigured: boolean;
}
