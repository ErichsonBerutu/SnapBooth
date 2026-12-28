import {
  LEGACY_TEMPLATE_ALIASES,
  TEMPLATES_SEED,
} from "@/data/templates-seed";
import type {
  TemplateQueryParams,
  TemplateRecord,
  TemplateRepository,
} from "@/types/template";

/**
 * Local seed implementation of TemplateRepository.
 * Swap this object with an HTTP/DB repository (e.g. fetch('/api/templates')
 * or Supabase query) later without touching UI components.
 */
const localTemplateRepository: TemplateRepository = {
  async list(params: TemplateQueryParams = {}): Promise<TemplateRecord[]> {
    const {
      category = "all",
      layout = "all",
      includeInactive = false,
      search = "",
    } = params;

    const normalizedSearch = search.trim().toLowerCase();

    return TEMPLATES_SEED.filter((template) => {
      if (!includeInactive && !template.isActive) return false;
      if (category !== "all" && template.category !== category) return false;
      if (layout !== "all" && template.layoutVariant !== layout) return false;

      if (normalizedSearch) {
        const haystack = [
          template.name,
          template.category,
          template.description,
          ...(template.tags ?? []),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(normalizedSearch)) return false;
      }

      return true;
    });
  },

  async getById(id: string): Promise<TemplateRecord | null> {
    if (!id) return null;
    const resolvedId = LEGACY_TEMPLATE_ALIASES[id] ?? id;
    return (
      TEMPLATES_SEED.find((template) => template.id === resolvedId) ?? null
    );
  },
};

export async function getTemplates(
  params?: TemplateQueryParams
): Promise<TemplateRecord[]> {
  return localTemplateRepository.list(params);
}

export async function getTemplateById(
  id: string
): Promise<TemplateRecord | null> {
  return localTemplateRepository.getById(id);
}

export function resolveTemplateSync(
  rawId: string | null | undefined,
  templates: TemplateRecord[]
): TemplateRecord | null {
  if (!rawId) return null;
  const trimmed = rawId.trim();
  if (!trimmed) return null;

  const resolvedId = LEGACY_TEMPLATE_ALIASES[trimmed] ?? trimmed;
  return (
    templates.find((item) => item.id === resolvedId && item.isActive) ?? null
  );
}

export function isValidActiveTemplate(
  template: TemplateRecord | null | undefined
): template is TemplateRecord {
  return Boolean(
    template &&
      template.isActive &&
      Array.isArray(template.photoSlots) &&
      template.photoSlots.length === template.photoCount
  );
}
