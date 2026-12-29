import { Suspense } from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { TemplateGallery } from "@/components/templates/TemplateGallery";
import { getPublicTemplates } from "@/lib/public-templates";

export const metadata: Metadata = {
  title: "Choose a Template — SnapBooth",
  description:
    "Browse Classic, Cute, Aesthetic, Minimalist, Vintage, and Event photobooth templates with 3-cut, 4-cut, and 2x2 layouts.",
};

function TemplatesSkeleton() {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-12 pb-24 sm:px-8">
      <div className="h-9 w-52 animate-pulse rounded-full bg-lavender-100" />
      <div className="mt-4 h-10 w-80 max-w-full animate-pulse rounded-full bg-lavender-100" />
      <div className="mt-8 h-40 animate-pulse rounded-[28px] border border-border/70 bg-white/75" />
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-[460px] animate-pulse rounded-[28px] border border-border/70 bg-white/75"
          />
        ))}
      </div>
    </section>
  );
}

async function TemplatesLoader() {
  const initialTemplates = await getPublicTemplates();
  return <TemplateGallery initialTemplates={initialTemplates} />;
}

export default function TemplatesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<TemplatesSkeleton />}>
          <TemplatesLoader />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
