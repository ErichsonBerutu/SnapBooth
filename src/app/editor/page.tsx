import { Suspense } from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { EditorWorkspace } from "@/components/editor/EditorWorkspace";
import { getTemplates } from "@/lib/templates-api";

export const metadata: Metadata = {
  title: "Photo Editor — SnapBooth",
  description:
    "Customize your SnapBooth photo strip with filters, frame colors, custom text, dates, and stickers — then export in high resolution.",
};

export default async function EditorPage() {
  const templates = await getTemplates({ includeInactive: false });

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
              <div className="h-[580px] animate-pulse rounded-[32px] border border-border bg-white/75" />
            </section>
          }
        >
          <EditorWorkspace templates={templates} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
