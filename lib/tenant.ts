import { auth } from "@/auth";
import type { Role } from "@prisma/client";

export type SessionUser = {
  id: string;
  email: string;
  name?: string | null;
  role: Role;
  empresaId?: string | null;
  clinicaId?: string | null;
};

export async function requireUser(): Promise<SessionUser> {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Não autenticado");
  const u = session.user as SessionUser;
  if (!u.role) throw new Error("Sessão inválida");
  return u;
}

export function isAdmin(user: SessionUser) {
  return user.role === "ADMIN";
}

export function empresaIdFilter(user: SessionUser): string | undefined {
  if (isAdmin(user)) return undefined;
  if (user.role === "EMPRESA" || user.role === "ENCARGADO") {
    return user.empresaId?.trim() || "__none__";
  }
  return "__none__";
}

export function clinicaIdFilter(user: SessionUser): string | undefined {
  if (isAdmin(user)) return undefined;
  if (user.role === "CLINICA" || user.role === "MEDICO") {
    return user.clinicaId?.trim() || "__none__";
  }
  return undefined;
}

export function assertEmpresaAccess(user: SessionUser, empresaId: string) {
  if (isAdmin(user)) return;
  if (
    (user.role === "EMPRESA" || user.role === "ENCARGADO") &&
    user.empresaId &&
    user.empresaId === empresaId
  ) {
    return;
  }
  throw new Error("Acesso negado a esta empresa.");
}

export function assertClinicaAccess(user: SessionUser, clinicaId: string) {
  if (isAdmin(user)) return;
  if (
    (user.role === "CLINICA" || user.role === "MEDICO") &&
    user.clinicaId &&
    user.clinicaId === clinicaId
  ) {
    return;
  }
  throw new Error("Acesso negado a esta clínica.");
}

export function canManageCatalog(user: SessionUser) {
  return isAdmin(user);
}

export function allowedNavHrefs(role: Role): string[] {
  const conta = ["/conta"];
  switch (role) {
    case "ADMIN":
      return [
        "/dashboard",
        "/empresas",
        "/clinicas",
        "/colaboradores",
        "/usuarios",
        "/inventario",
        "/pgr",
        "/pcmso",
        "/exames",
        "/treinamentos",
        "/epi",
        "/dds",
        "/cat",
        "/pt",
        "/pet",
        "/ppp",
        ...conta,
      ];
    case "EMPRESA":
      return [
        "/dashboard",
        "/empresas",
        "/colaboradores",
        "/usuarios",
        "/inventario",
        "/pgr",
        "/pcmso",
        "/exames",
        "/treinamentos",
        "/epi",
        "/dds",
        "/cat",
        "/pt",
        "/pet",
        "/ppp",
        ...conta,
      ];
    case "CLINICA":
    case "MEDICO":
      return ["/dashboard", "/exames", "/clinicas", ...conta];
    case "ENCARGADO":
      return ["/dashboard", "/epi", "/epi/entrega", ...conta];
    default:
      return ["/dashboard", ...conta];
  }
}

export function canAccessPath(user: SessionUser, pathname: string): boolean {
  if (isAdmin(user)) return true;
  const allowed = allowedNavHrefs(user.role);
  return allowed.some(
    (href) => pathname === href || pathname.startsWith(`${href}/`)
  );
}
