import { Suspense } from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { CameraBoothWorkspace } from "@/components/booth/CameraBoothWorkspace";
import { getPublicTemplates } from "@/lib/public-templates";

export const metadata: Metadata = {
  title: "Camera Booth — SnapBooth",
  description:
    "Capture your photo strip poses directly in your browser with a 3-second countdown and instant studio flash.",
};

async function BoothLoader() {
  const templates = await getPublicTemplates();
  return <CameraBoothWorkspace templates={templates} />;
}

export default function BoothPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
              <div className="h-[520px] animate-pulse rounded-[32px] border border-border bg-white/75" />
            </section>
          }
        >
          <BoothLoader />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
