import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validators/admin";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Admin Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = loginSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        try {
          const user = await prisma.adminUser.findUnique({
            where: { email },
            select: {
              id: true,
              email: true,
              name: true,
              passwordHash: true,
              role: true,
              isActive: true,
            },
          });

          if (!user || !user.isActive) {
            return null;
          }

          if (user.role !== "ADMIN" && user.role !== "EDITOR") {
            return null;
          }

          const isValid = await bcrypt.compare(password, user.passwordHash);
          if (!isValid) return null;

          // Update lastLoginAt without blocking login if update fails.
          void prisma.adminUser
            .update({
              where: { id: user.id },
              data: { lastLoginAt: new Date() },
              select: { id: true },
            })
            .catch(() => {});

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          };
        } catch (err) {
          console.error(
            "[auth] Admin login failed:",
            err instanceof Error ? err.message : "Unknown error"
          );
          return null;
        }
      },
    }),
  ],
});
