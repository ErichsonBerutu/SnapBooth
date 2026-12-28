import "server-only";
import type { Session } from "next-auth";
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export interface AuthorizedAdmin {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "EDITOR";
}

function extractAuthorizedAdmin(
  session: Session | null
): AuthorizedAdmin | null {
  const user = session?.user;
  if (!user?.id || !user.email) return null;
  if (user.role !== "ADMIN" && user.role !== "EDITOR") return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name ?? "Admin",
    role: user.role,
  };
}

/**
 * Mandatory server-side authorization guard for all /admin/* pages.
 * Redirects unauthenticated or unauthorized visitors to /admin/login.
 */
export async function requireAdminPage(): Promise<AuthorizedAdmin> {
  const session = await auth();
  const admin = extractAuthorizedAdmin(session);
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}

/**
 * Mandatory server-side authorization guard for all /api/admin/* endpoints.
 * Returns 401 when unauthenticated, 403 when lacking admin/editor role.
 */
export async function requireAdminApi(options?: {
  requireSuperAdmin?: boolean;
}): Promise<
  | { authorized: true; user: AuthorizedAdmin }
  | { authorized: false; response: NextResponse }
> {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  const admin = extractAuthorizedAdmin(session);
  if (!admin) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Forbidden. Admin access required." },
        { status: 403 }
      ),
    };
  }

  if (options?.requireSuperAdmin && admin.role !== "ADMIN") {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Forbidden. ADMIN role required for this action." },
        { status: 403 }
      ),
    };
  }

  return { authorized: true, user: admin };
}
