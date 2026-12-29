import bcrypt from "bcryptjs";
import { PrismaClient, type Decoration, type FontStyle, type LayoutVariant } from "@prisma/client";
import { TEMPLATES_SEED } from "../src/data/templates-seed";

const prisma = new PrismaClient();

const CATEGORY_SEEDS = [
  { slug: "classic", name: "Classic", description: "Timeless high-contrast studio frames.", sortOrder: 1 },
  { slug: "cute", name: "Cute", description: "Playful pastel hearts, bows, and blush motifs.", sortOrder: 2 },
  { slug: "aesthetic", name: "Aesthetic", description: "Dreamy lavender & lilac editorial strips.", sortOrder: 3 },
  { slug: "minimalist", name: "Minimalist", description: "Clean modern borders with generous breathing room.", sortOrder: 4 },
  { slug: "vintage", name: "Vintage", description: "Retro 35mm film strip & warm nostalgic tones.", sortOrder: 5 },
  { slug: "event", name: "Event", description: "Birthday, wedding, and celebration templates.", sortOrder: 6 },
];

const mapVariant = (v: string): LayoutVariant => {
  if (v === "vertical-3") return "vertical_3";
  if (v === "vertical-4") return "vertical_4";
  return "grid_2x2";
};

const mapDecoration = (d?: string): Decoration => {
  if (d === "film-holes") return "film_holes";
  if (d === "border-double") return "border_double";
  if (d === "dots" || d === "hearts" || d === "stars" || d === "confetti") return d;
  return "none";
};

const mapFont = (f?: string): FontStyle => {
  if (f === "serif" || f === "script" || f === "mono") return f;
  return "sans";
};

async function main() {
  console.log("Seeding SnapBooth PostgreSQL database...");

  // 1. Seed categories idempotently
  const categoryMap = new Map<string, string>();
  for (const cat of CATEGORY_SEEDS) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, sortOrder: cat.sortOrder },
      create: cat,
    });
    categoryMap.set(cat.slug, record.id);
  }

  // 2. Seed templates idempotently
  for (const tpl of TEMPLATES_SEED) {
    const categoryId = categoryMap.get(tpl.category);
    if (!categoryId) continue;

    await prisma.template.upsert({
      where: { slug: tpl.id },
      update: {},
      create: {
        slug: tpl.id,
        name: tpl.name,
        categoryId,
        photoCount: tpl.photoCount,
        layout: tpl.layout,
        layoutVariant: mapVariant(tpl.layoutVariant),
        backgroundColor: tpl.backgroundColor,
        accentColor: tpl.accentColor,
        textColor: tpl.textColor,
        previewUrl: tpl.previewUrl,
        isActive: tpl.isActive,
        description: tpl.description,
        canvasWidth: tpl.canvasWidth,
        canvasHeight: tpl.canvasHeight,
        caption: tpl.caption ?? null,
        fontStyle: mapFont(tpl.fontStyle),
        decoration: mapDecoration(tpl.decoration),
        photoSlots: tpl.photoSlots as unknown as object,
        tags: tpl.tags ?? [],
      },
    });
  }

  // 3. Seed admin user from environment variables ONLY (never hardcoded credentials)
  const adminEmail = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD;
  const adminName = process.env.ADMIN_SEED_NAME?.trim() || "SnapBooth Admin";

  if (adminEmail && adminPassword && adminPassword.length >= 8) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.adminUser.upsert({
      where: { email: adminEmail },
      update: { name: adminName, passwordHash, role: "ADMIN", isActive: true },
      create: {
        email: adminEmail,
        name: adminName,
        passwordHash,
        role: "ADMIN",
        isActive: true,
      },
    });
    console.log(`Admin account ensured for ${adminEmail}`);
  } else {
    console.warn(
      "Skipping admin user seed: set ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD (min 8 chars) in .env to create the initial admin user."
    );
  }

  console.log("SnapBooth seed complete.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
