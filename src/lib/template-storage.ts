import type {
  SelectedTemplateState,
  TemplateLayoutVariant,
} from "@/types/template";

export const TEMPLATE_STORAGE_KEY = "snapbooth:selected-template";

const VALID_LAYOUTS = new Set<TemplateLayoutVariant>([
  "vertical-3",
  "vertical-4",
  "grid-2x2",
]);

function canUseSessionStorage(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.sessionStorage !== "undefined"
  );
}

export function saveSelectedTemplate(state: SelectedTemplateState): void {
  if (!canUseSessionStorage()) return;
  try {
    window.sessionStorage.setItem(TEMPLATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / privacy mode errors gracefully.
  }
}

export function loadSelectedTemplate(): {
  data: SelectedTemplateState | null;
  hadCorruptedValue: boolean;
} {
  if (!canUseSessionStorage()) {
    return { data: null, hadCorruptedValue: false };
  }

  let raw: string | null = null;
  try {
    raw = window.sessionStorage.getItem(TEMPLATE_STORAGE_KEY);
  } catch {
    return { data: null, hadCorruptedValue: false };
  }

  if (!raw) {
    return { data: null, hadCorruptedValue: false };
  }

  try {
    const parsed = JSON.parse(raw) as Partial<SelectedTemplateState>;
    if (
      typeof parsed.templateId !== "string" ||
      !parsed.templateId.trim() ||
      typeof parsed.layoutVariant !== "string" ||
      !VALID_LAYOUTS.has(parsed.layoutVariant as TemplateLayoutVariant) ||
      (parsed.photoCount !== 3 && parsed.photoCount !== 4)
    ) {
      clearSelectedTemplate();
      return { data: null, hadCorruptedValue: true };
    }

    return {
      data: {
        templateId: parsed.templateId,
        layoutVariant: parsed.layoutVariant as TemplateLayoutVariant,
        photoCount: parsed.photoCount,
        selectedAt:
          typeof parsed.selectedAt === "string"
            ? parsed.selectedAt
            : new Date().toISOString(),
      },
      hadCorruptedValue: false,
    };
  } catch {
    clearSelectedTemplate();
    return { data: null, hadCorruptedValue: true };
  }
}

export function clearSelectedTemplate(): void {
  if (!canUseSessionStorage()) return;
  try {
    window.sessionStorage.removeItem(TEMPLATE_STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully.
  }
}
