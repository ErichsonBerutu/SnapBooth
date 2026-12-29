import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Sign In — SnapBooth",
  description: "Sign in to manage SnapBooth templates, categories, and assets.",
};

async function AdminLoginContent() {
  await connection();
  const missingEnvKeys: string[] = [];
  if (!process.env.DATABASE_URL?.trim()) missingEnvKeys.push("DATABASE_URL");
  if (!process.env.AUTH_SECRET?.trim()) missingEnvKeys.push("AUTH_SECRET");

  return <AdminLoginForm missingEnvKeys={missingEnvKeys} />;
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-booth-mesh p-6">
          <div className="h-[460px] w-full max-w-md animate-pulse rounded-[32px] border border-border bg-white/80" />
        </div>
      }
    >
      <AdminLoginContent />
    </Suspense>
  );
}
