import type {
  ColorSwatch,
  FilterPreset,
  FontPreset,
  StickerItem,
} from "@/types/editor";

export const FILTER_PRESETS: FilterPreset[] = [
  {
    id: "original",
    label: "Original",
    description: "Natural crisp camera colors",
    swatch: "linear-gradient(135deg, #e9d5ff 0%, #fbcfe8 50%, #ffffff 100%)",
    cssFilter: "none",
  },
  {
    id: "bw",
    label: "Black & White",
    description: "Timeless studio monochrome",
    swatch: "linear-gradient(135deg, #1f2937 0%, #6b7280 55%, #f3f4f6 100%)",
    cssFilter: "grayscale(1) contrast(1.08) brightness(1.02)",
  },
  {
    id: "sepia",
    label: "Sepia",
    description: "Nostalgic warm vintage print",
    swatch: "linear-gradient(135deg, #785538 0%, #c49a6c 55%, #f3e5d0 100%)",
    cssFilter: "sepia(0.85) contrast(1.04) brightness(1.02)",
  },
  {
    id: "warm",
    label: "Warm",
    description: "Golden peach afternoon glow",
    swatch: "linear-gradient(135deg, #fb923c 0%, #f9a8d4 55%, #fef3c7 100%)",
    cssFilter: "saturate(1.18) brightness(1.05) sepia(0.22)",
  },
  {
    id: "cool",
    label: "Cool",
    description: "Airy crisp lilac-blue tone",
    swatch: "linear-gradient(135deg, #60a5fa 0%, #a78bfa 55%, #e0e7ff 100%)",
    cssFilter: "saturate(1.05) brightness(1.04) hue-rotate(-10deg)",
  },
  {
    id: "dreamy",
    label: "Dreamy",
    description: "Soft pastel haze & gentle bloom",
    swatch: "linear-gradient(135deg, #c4b5fd 0%, #f9a8d4 55%, #fff1f2 100%)",
    cssFilter: "brightness(1.09) contrast(0.92) saturate(1.16)",
  },
];

export const FRAME_COLOR_SWATCHES: ColorSwatch[] = [
  { hex: "#FFFFFF", label: "Pure White" },
  { hex: "#EDE7FA", label: "Lavender Mist" },
  { hex: "#FCE7F3", label: "Blush Pink" },
  { hex: "#F3E8FF", label: "Soft Lilac" },
  { hex: "#FFF0F7", label: "Cotton Candy" },
  { hex: "#FAF8F5", label: "Studio Ivory" },
  { hex: "#F3E8D8", label: "Warm Cream" },
  { hex: "#E0F2FE", label: "Cloud Blue" },
  { hex: "#DCFCE7", label: "Soft Mint" },
  { hex: "#DDD6FE", label: "Pastel Iris" },
  { hex: "#231B35", label: "Deep Plum" },
  { hex: "#000000", label: "Classic Black" },
];

export const TEXT_COLOR_SWATCHES: ColorSwatch[] = [
  { hex: "#231B35", label: "Plum Ink" },
  { hex: "#FFFFFF", label: "White" },
  { hex: "#7C5CFA", label: "Lavender" },
  { hex: "#EC4899", label: "Rose Pink" },
  { hex: "#4A3728", label: "Vintage Cocoa" },
  { hex: "#000000", label: "Black" },
];

export const FONT_PRESETS: FontPreset[] = [
  {
    id: "display",
    label: "Clean",
    fontFamily: "Plus Jakarta Sans, DM Sans, system-ui, sans-serif",
    fontWeight: 700,
    sample: "Aa",
  },
  {
    id: "script",
    label: "Script",
    fontFamily: "Caveat, cursive",
    fontWeight: 700,
    sample: "Aa",
  },
  {
    id: "serif",
    label: "Serif",
    fontFamily: "Georgia, serif",
    fontWeight: 600,
    sample: "Aa",
  },
  {
    id: "mono",
    label: "Mono",
    fontFamily: "JetBrains Mono, Consolas, monospace",
    fontWeight: 500,
    sample: "01",
  },
];

/**
 * Every SVG sticker includes explicit width, height, preserveAspectRatio,
 * and generous viewBox padding so strokes, bezier curves, and vector badges
 * never clip in either the sticker picker or the Fabric.js canvas.
 */
export const STICKER_CATALOG: StickerItem[] = [
  {
    id: "sparkle-pair",
    label: "Sparkles",
    category: "sparkle",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140" preserveAspectRatio="xMidYMid meet"><g transform="translate(8, 10)"><path d="M52 12L60 40L88 48L60 56L52 84L44 56L16 48L44 40Z" fill="#a78bfa" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"/><path d="M88 64L93 80L109 85L93 90L88 106L83 90L67 85L83 80Z" fill="#f472b6" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/></g></svg>`,
  },
  {
    id: "pastel-heart",
    label: "Blush Heart",
    category: "cute",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="132" viewBox="0 0 140 132" preserveAspectRatio="xMidYMid meet"><g transform="translate(10, 10)"><path d="M60 100C60 100 18 74 18 42C18 25 32 14 46 14C53 14 57 18 60 23C63 18 67 14 74 14C88 14 102 25 102 42C102 74 60 100 60 100Z" fill="#f472b6" stroke="#ffffff" stroke-width="8" stroke-linejoin="round"/><ellipse cx="42" cy="36" rx="9" ry="5.5" transform="rotate(-28 42 36)" fill="#fce7f3" fill-opacity="0.88"/></g></svg>`,
  },
  {
    id: "lavender-bow",
    label: "Lilac Bow",
    category: "cute",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="164" height="124" viewBox="0 0 164 124" preserveAspectRatio="xMidYMid meet"><g transform="translate(12, 12)"><path d="M70 48C50 20 14 14 14 44C14 70 48 64 70 48Z" fill="#c4b5fd" stroke="#ffffff" stroke-width="7" stroke-linejoin="round"/><path d="M70 48C90 20 126 14 126 44C126 70 92 64 70 48Z" fill="#c4b5fd" stroke="#ffffff" stroke-width="7" stroke-linejoin="round"/><path d="M62 52L46 90L62 82L70 58Z" fill="#a78bfa" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/><path d="M78 52L94 90L78 82L70 58Z" fill="#a78bfa" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/><circle cx="70" cy="48" r="11" fill="#f9a8d4" stroke="#ffffff" stroke-width="5"/></g></svg>`,
  },
  {
    id: "star-glow",
    label: "Golden Star",
    category: "sparkle",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="140" viewBox="0 0 144 140" preserveAspectRatio="xMidYMid meet"><g transform="translate(12, 10)"><path d="M60 12L74 44L108 48L82 71L89 105L60 88L31 105L38 71L12 48L46 44Z" fill="#fde68a" stroke="#ffffff" stroke-width="8" stroke-linejoin="round"/><circle cx="60" cy="60" r="8" fill="#fef9c3"/></g></svg>`,
  },
  {
    id: "daisy-flower",
    label: "Daisy",
    category: "cute",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144" preserveAspectRatio="xMidYMid meet"><g transform="translate(12, 12)"><g fill="#ffffff" stroke="#d8b4fe" stroke-width="3.5"><ellipse cx="60" cy="28" rx="14" ry="20"/><ellipse cx="60" cy="92" rx="14" ry="20"/><ellipse cx="28" cy="60" rx="20" ry="14"/><ellipse cx="92" cy="60" rx="20" ry="14"/><ellipse cx="37" cy="37" rx="14" ry="20" transform="rotate(-45 37 37)"/><ellipse cx="83" cy="37" rx="14" ry="20" transform="rotate(45 83 37)"/><ellipse cx="37" cy="83" rx="14" ry="20" transform="rotate(45 37 83)"/><ellipse cx="83" cy="83" rx="14" ry="20" transform="rotate(-45 83 83)"/></g><circle cx="60" cy="60" r="18" fill="#fcd34d" stroke="#ffffff" stroke-width="4"/></g></svg>`,
  },
  {
    id: "soft-cloud",
    label: "Dream Cloud",
    category: "sparkle",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="164" height="114" viewBox="0 0 164 114" preserveAspectRatio="xMidYMid meet"><g transform="translate(10, 14)"><path d="M36 74H106C120 74 130 64 130 51C130 39 121 29 109 28C105 16 94 8 81 8C67 8 56 17 53 30C50 29 47 28 43 28C27 28 14 40 14 55C14 66 24 74 36 74Z" fill="#ede7fa" stroke="#ffffff" stroke-width="7" stroke-linejoin="round"/><circle cx="56" cy="52" r="3.5" fill="#6d5c9a"/><circle cx="84" cy="52" r="3.5" fill="#6d5c9a"/><path d="M64 58Q70 64 76 58" fill="none" stroke="#6d5c9a" stroke-width="3" stroke-linecap="round"/><ellipse cx="47" cy="57" rx="5" ry="3" fill="#f9a8d4" fill-opacity="0.72"/><ellipse cx="93" cy="57" rx="5" ry="3" fill="#f9a8d4" fill-opacity="0.72"/></g></svg>`,
  },
  {
    id: "happy-smiley",
    label: "Happy Smile",
    category: "cute",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144" preserveAspectRatio="xMidYMid meet"><g transform="translate(12, 12)"><circle cx="60" cy="60" r="46" fill="#fbcfe8" stroke="#ffffff" stroke-width="8"/><circle cx="44" cy="50" r="5.5" fill="#5b2144"/><circle cx="76" cy="50" r="5.5" fill="#5b2144"/><path d="M38 69Q60 90 82 69" fill="none" stroke="#5b2144" stroke-width="6" stroke-linecap="round"/><ellipse cx="33" cy="63" rx="6" ry="3.5" fill="#f472b6" fill-opacity="0.65"/><ellipse cx="87" cy="63" rx="6" ry="3.5" fill="#f472b6" fill-opacity="0.65"/></g></svg>`,
  },
  {
    id: "camera-badge",
    label: "Snap Badge",
    category: "badge",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="152" height="132" viewBox="0 0 152 132" preserveAspectRatio="xMidYMid meet"><g transform="translate(12, 12)"><rect x="12" y="26" width="104" height="70" rx="20" fill="#8b5cf6" stroke="#ffffff" stroke-width="8"/><path d="M40 26L48 12H80L88 26Z" fill="#a78bfa" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"/><circle cx="64" cy="61" r="20" fill="#fce7f3" stroke="#ffffff" stroke-width="6"/><circle cx="64" cy="61" r="9" fill="#ec4899"/><circle cx="96" cy="43" r="5" fill="#fde68a"/></g></svg>`,
  },
  {
    id: "double-heart",
    label: "Love Pair",
    category: "cute",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="154" height="134" viewBox="0 0 154 134" preserveAspectRatio="xMidYMid meet"><g transform="translate(14, 12)"><path d="M46 86C46 86 14 66 14 42C14 29 24 20 35 20C41 20 44 23 46 27C48 23 51 20 57 20C68 20 78 29 78 42C78 66 46 86 46 86Z" fill="#c4b5fd" stroke="#ffffff" stroke-width="7" stroke-linejoin="round"/><path d="M84 96C84 96 58 78 58 58C58 47 67 40 75 40C80 40 82 42 84 46C86 42 88 40 93 40C101 40 110 47 110 58C110 78 84 96 84 96Z" fill="#f472b6" stroke="#ffffff" stroke-width="7" stroke-linejoin="round"/></g></svg>`,
  },
  {
    id: "pill-besties",
    label: "BFF Stamp",
    category: "badge",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="204" height="84" viewBox="0 0 204 84" preserveAspectRatio="xMidYMid meet"><rect x="10" y="10" width="184" height="64" rx="32" fill="#ec6fa5" stroke="#ffffff" stroke-width="7"/><text x="86" y="51" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="25" letter-spacing="2" fill="#ffffff">BESTIES</text><path d="M161 52C161 52 149 44 149 35C149 30 153 27 157 27C159.5 27 160.5 28.5 161 30C161.5 28.5 162.5 27 165 27C169 27 173 30 173 35C173 44 161 52 161 52Z" fill="#ffffff"/></svg>`,
  },
  {
    id: "pill-memories",
    label: "Core Memory",
    category: "badge",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="236" height="84" viewBox="0 0 236 84" preserveAspectRatio="xMidYMid meet"><rect x="10" y="10" width="216" height="64" rx="32" fill="#7c5cfa" stroke="#ffffff" stroke-width="7"/><text x="106" y="49" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="19" letter-spacing="1.6" fill="#ffffff">CORE MEMORY</text><path d="M196 29L198.5 38L207 41L198.5 44L196 53L193.5 44L185 41L193.5 38Z" fill="#fde68a"/></svg>`,
  },
  {
    id: "butterfly",
    label: "Lilac Wing",
    category: "sparkle",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="156" height="134" viewBox="0 0 156 134" preserveAspectRatio="xMidYMid meet"><g transform="translate(13, 12)"><path d="M65 55C40 10 8 18 14 52C18 70 42 70 65 55Z" fill="#d8b4fe" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"/><path d="M65 55C90 10 122 18 116 52C112 70 88 70 65 55Z" fill="#d8b4fe" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"/><path d="M65 58C42 62 24 84 40 96C52 104 64 82 65 58Z" fill="#f9a8d4" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"/><path d="M65 58C88 62 106 84 90 96C78 104 66 82 65 58Z" fill="#f9a8d4" stroke="#ffffff" stroke-width="6" stroke-linejoin="round"/><rect x="61" y="34" width="8" height="44" rx="4" fill="#6d48d6"/></g></svg>`,
  },
];

export function stickerToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
