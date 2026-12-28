import type { NextAuthConfig } from "next-auth";

/**
 * Edge-compatible Auth.js configuration shared with Next.js proxy.
 * Never imports Prisma or bcryptjs here so proxy stays lightweight.
 */
export const authConfig = {
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8, // 8 hours
  },
  trustHost: true,
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = String(token.id);
        session.user.role = token.role === "ADMIN" ? "ADMIN" : "EDITOR";
      }
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
