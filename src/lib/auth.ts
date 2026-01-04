import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./db";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      id: "mali-musavir",
      name: "Mali Müşavir",
      credentials: {
        email: { label: "E-posta", type: "email" },
        password: { label: "Şifre", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const maliMusavir = await prisma.maliMusavir.findUnique({
          where: { email: credentials.email as string },
          include: { tenant: true },
        });

        if (!maliMusavir) {
          return null;
        }

        const isValid = await bcrypt.compare(
          credentials.password as string,
          maliMusavir.passwordHash
        );

        if (!isValid) {
          return null;
        }

        return {
          id: maliMusavir.id,
          email: maliMusavir.email,
          name: maliMusavir.adSoyad,
          tenantId: maliMusavir.tenantId,
          role: "mali-musavir" as const,
        };
      },
    }),
    Credentials({
      id: "mukellef",
      name: "Mükellef",
      credentials: {
        email: { label: "E-posta", type: "email" },
        password: { label: "Şifre", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const mukellef = await prisma.mukellef.findFirst({
          where: { email: credentials.email as string },
          include: { tenant: true },
        });

        if (!mukellef || !mukellef.passwordHash) {
          return null;
        }

        const isValid = await bcrypt.compare(
          credentials.password as string,
          mukellef.passwordHash
        );

        if (!isValid) {
          return null;
        }

        return {
          id: mukellef.id,
          email: mukellef.email!,
          name: mukellef.adSoyad,
          tenantId: mukellef.tenantId,
          role: "mukellef" as const,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.tenantId = user.tenantId;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.tenantId = token.tenantId as string;
        session.user.role = token.role as "mali-musavir" | "mukellef";
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Allows relative callback URLs
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      // Allows callback URLs on the same origin
      else if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
  },
});

// Helper fonksiyon - mevcut kullanıcı bilgisini al
export async function getCurrentUser() {
  const session = await auth();
  return session?.user;
}

// Helper fonksiyon - tenant ID kontrolü
export async function getTenantId(): Promise<string | null> {
  const user = await getCurrentUser();
  return user?.tenantId || null;
}

