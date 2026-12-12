import type { NextAuthConfig } from "next-auth";

const PUBLIC = ["/", "/login"];

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },
  trustHost: true,
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const pathname = nextUrl.pathname;
      const isPublic =
        PUBLIC.includes(pathname) ||
        pathname.startsWith("/login") ||
        pathname.startsWith("/manifest") ||
        pathname === "/icon";

      if (!isLoggedIn && !isPublic) return false;

      if (isLoggedIn && pathname.startsWith("/login")) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      if (isLoggedIn && auth?.user) {
        const role = (auth.user as { role?: string }).role || "EMPRESA";

        // Clínica / Médico: só exames e clínicas
        if (role === "CLINICA" || role === "MEDICO") {
          const blockedPrefixes = [
            "/colaboradores",
            "/inventario",
            "/pgr",
            "/pcmso",
            "/treinamentos",
            "/epi",
            "/dds",
            "/cat",
            "/pt",
            "/pet",
            "/ppp",
            "/empresas",
            "/usuarios",
          ];
          if (blockedPrefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
            return Response.redirect(new URL("/exames", nextUrl));
          }
        }

        // Encarregado: só dashboard, entrega EPI e conta
        if (role === "ENCARGADO") {
          const allowed =
            pathname === "/dashboard" ||
            pathname.startsWith("/dashboard/") ||
            pathname === "/epi/entrega" ||
            pathname.startsWith("/epi/entrega/") ||
            pathname.startsWith("/conta");
          if (!allowed) {
            return Response.redirect(new URL("/epi/entrega", nextUrl));
          }
        }
      }

      return true;
    },
    async jwt({ token, user, trigger }) {
      if (user) {
        const u = user as {
          role?: "ADMIN" | "EMPRESA" | "CLINICA" | "MEDICO" | "ENCARGADO";
          empresaId?: string | null;
          clinicaId?: string | null;
        };
        token.role = u.role;
        token.empresaId = u.empresaId ?? null;
        token.clinicaId = u.clinicaId ?? null;
      }
      if (trigger === "signIn" || trigger === "signUp") {
        token.claimsCheckedAt = Date.now();
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string;
        (session.user as { role?: string }).role = (token.role as string) || "EMPRESA";
        (session.user as { empresaId?: string | null }).empresaId =
          (token.empresaId as string | null | undefined) ?? null;
        (session.user as { clinicaId?: string | null }).clinicaId =
          (token.clinicaId as string | null | undefined) ?? null;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
