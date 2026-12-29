import { Suspense } from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { EditorWorkspace } from "@/components/editor/EditorWorkspace";
import { getPublicTemplates } from "@/lib/public-templates";

export const metadata: Metadata = {
  title: "Photo Editor — SnapBooth",
  description:
    "Customize your SnapBooth photo strip with filters, frame colors, custom text, dates, and stickers — then export in high resolution.",
};

async function EditorLoader() {
  const templates = await getPublicTemplates();
  return <EditorWorkspace templates={templates} />;
}

export default function EditorPage() {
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
          <EditorLoader />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
