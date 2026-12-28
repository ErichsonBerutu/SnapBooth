import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

/**
 * Next.js 16 optimistic auth gate for /admin/* and /api/admin/*.
 * Every Server Component and Route Handler additionally enforces full
 * server-side role verification via requireAdminPage() / requireAdminApi().
 */
export const proxy = auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = Boolean(req.auth?.user);
  const role = req.auth?.user?.role;
  const hasAdminRole = role === "ADMIN" || role === "EDITOR";

  // Allow public login page
  if (pathname === "/admin/login") {
    if (isLoggedIn && hasAdminRole) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
    return NextResponse.next();
  }

  // Block unauthenticated/unauthorized API requests immediately
  if (pathname.startsWith("/api/admin")) {
    if (!isLoggedIn) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }
    if (!hasAdminRole) {
      return NextResponse.json(
        { error: "Forbidden. Admin access required." },
        { status: 403 }
      );
    }
    return NextResponse.next();
  }

  // Redirect unauthenticated/unauthorized page visits to login
  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn || !hasAdminRole) {
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
