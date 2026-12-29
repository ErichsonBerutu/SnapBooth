"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { SnapBoothLogo } from "@/components/snapbooth-logo";
import { AdminBanner } from "@/components/admin/AdminBanner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { loginSchema } from "@/lib/validators/admin";

interface AdminLoginFormProps {
  missingEnvKeys?: string[];
}

export function AdminLoginForm({ missingEnvKeys = [] }: AdminLoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCallback = searchParams.get("callbackUrl") || "/admin";
  const callbackUrl = rawCallback.startsWith("/admin") ? rawCallback : "/admin";

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message;
      setError(firstIssue ?? "Please check your email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signIn("credentials", {
        email: parsed.data.email,
        password: parsed.data.password,
        redirect: false,
      });

      if (!result || result.error) {
        setError("Invalid email or password, or your account is not authorized.");
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-booth-mesh px-4 py-12">
      <div className="mb-6 w-full max-w-md">
        <Button variant="ghost" size="sm" className="-ml-2" asChild>
          <Link href="/">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to SnapBooth
          </Link>
        </Button>
      </div>

      <Card className="w-full max-w-md border-white/95 bg-white/92 p-7 shadow-[var(--shadow-strip)] backdrop-blur-xl sm:p-9">
        <div className="mb-7 flex flex-col items-center text-center">
          <SnapBoothLogo />
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-lavender-200 bg-lavender-100/80 px-3 py-1 text-xs font-semibold text-lavender-600">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Secure Admin Access
          </span>
          <h1 className="font-display mt-3 text-2xl font-bold tracking-tight text-foreground">
            Sign in to Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Manage templates, categories, frame assets, and slot layouts.
          </p>
        </div>

        {missingEnvKeys.length > 0 && (
          <AdminBanner
            tone="warning"
            message={`Server belum terkonfigurasi: file .env belum memiliki ${missingEnvKeys.join(", ")}. Isi nilai tersebut di file .env lalu restart server (npm run dev).`}
            className="mb-5"
          />
        )}

        {error && (
          <AdminBanner
            tone="error"
            message={error}
            onDismiss={() => setError(null)}
            className="mb-5"
          />
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor="admin-email"
              className="font-display block text-xs font-semibold text-foreground"
            >
              Admin Email
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@snapbooth.local"
                className="h-11 w-full rounded-2xl border border-border bg-white pr-4 pl-10 text-sm text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/30"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="font-display block text-xs font-semibold text-foreground"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-11 w-full rounded-2xl border border-border bg-white pr-11 pl-10 text-sm text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-full p-1 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="booth"
            size="lg"
            disabled={isSubmitting}
            className="mt-2 w-full"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Signing in…
              </>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-[11px] leading-relaxed text-muted-foreground">
          Protected by Auth.js server-side sessions &amp; role verification.
        </p>
      </Card>
    </div>
  );
}
