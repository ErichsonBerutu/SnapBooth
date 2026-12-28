export type StripCategory = "All" | "Couples" | "Besties" | "Solo" | "Celebration";

export type StripLayout = "classic-3" | "duo-stamp" | "polaroid";

export type StripTheme = "lavender" | "blush" | "pearl" | "party";

export interface StripPhoto {
  src: string;
  alt: string;
}

export interface PhotoStripTemplate {
  id: string;
  slug: string;
  name: string;
  category: Exclude<StripCategory, "All">;
  layout: StripLayout;
  layoutLabel: string;
  theme: StripTheme;
  caption: string;
  stampTitle?: string;
  stampSubtitle?: string;
  dateStamp: string;
  description: string;
  swatches: string[];
  photos: StripPhoto[];
}

export const STRIP_CATEGORIES: StripCategory[] = [
  "All",
  "Couples",
  "Besties",
  "Solo",
  "Celebration",
];

export const PHOTO_STRIP_TEMPLATES: PhotoStripTemplate[] = [
  {
    id: "lavender-dream",
    slug: "lavender-dream",
    name: "Lavender Dream",
    category: "Couples",
    layout: "classic-3",
    layoutLabel: "3-Cut Strip",
    theme: "lavender",
    caption: "you & me, always",
    dateStamp: "2026.12.28",
    description: "Classic three-frame vertical strip wrapped in soft lilac mist.",
    swatches: ["#EDE7FA", "#C4B5FD", "#7C5CFA"],
    photos: [
      {
        src: "/images/lavender-1.jpg",
        alt: "Smiling couple standing close together against a soft lavender backdrop",
      },
      {
        src: "/images/lavender-2.jpg",
        alt: "Happy couple making playful finger-heart gestures in soft lavender sweaters",
      },
      {
        src: "/images/lavender-3.jpg",
        alt: "Couple wearing white bunny ears headband and lavender-tinted sunglasses",
      },
    ],
  },
  {
    id: "blush-besties",
    slug: "blush-besties",
    name: "Blush Besties",
    category: "Besties",
    layout: "duo-stamp",
    layoutLabel: "Duo + Stamp",
    theme: "blush",
    caption: "favorite people",
    stampTitle: "BESTIES FOREVER",
    stampSubtitle: "STUDIO EDITION · NO. 02",
    dateStamp: "2026.12.28",
    description: "Two candid frames paired with a sweet blush keepsake stamp tile.",
    swatches: ["#FCE7F3", "#F9A8D4", "#EC6FA5"],
    photos: [
      {
        src: "/images/blush-1.jpg",
        alt: "Two smiling best friends giving peace signs in front of a blush pink backdrop",
      },
      {
        src: "/images/blush-2.jpg",
        alt: "Two friends laughing while forming a heart together with their hands",
      },
    ],
  },
  {
    id: "sweet-celebration",
    slug: "sweet-celebration",
    name: "Sweet Celebration",
    category: "Celebration",
    layout: "duo-stamp",
    layoutLabel: "Party Strip",
    theme: "party",
    caption: "make a wish!",
    stampTitle: "HAPPY MOMENTS",
    stampSubtitle: "CONFETTI SERIES · NO. 04",
    dateStamp: "2026.12.28",
    description: "Gradient lavender-to-pink strip made for birthdays and big smiles.",
    swatches: ["#F5D0FE", "#FBCFE8", "#A78BFA"],
    photos: [
      {
        src: "/images/party-1.jpg",
        alt: "Three smiling friends huddled together holding a frosted pink cupcake with a lit candle",
      },
      {
        src: "/images/party-2.jpg",
        alt: "Three laughing friends surrounded by floating pastel pink and lavender confetti",
      },
    ],
  },
  {
    id: "cloud-nine",
    slug: "cloud-nine",
    name: "Cloud Nine",
    category: "Solo",
    layout: "polaroid",
    layoutLabel: "Instant Print",
    theme: "pearl",
    caption: "soft glow day",
    dateStamp: "2026.12.28",
    description: "Minimal pearl-white Polaroid print with a handwritten-style caption.",
    swatches: ["#FFFFFF", "#F3EEFF", "#E9D5FF"],
    photos: [
      {
        src: "/images/cloud-1.jpg",
        alt: "Smiling young woman wearing a white knit cardigan and lilac hair bow",
      },
    ],
  },
];
