"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  Shield,
  LayoutDashboard,
  Building2,
  Users,
  Stethoscope,
  FileText,
  ClipboardList,
  LogOut,
  Menu,
  X,
  Hospital,
  GraduationCap,
  AlertTriangle,
  ClipboardCheck,
  DoorOpen,
  IdCard,
  ListChecks,
  HardHat,
  MessageSquare,
  KeyRound,
} from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { InstallAppButton } from "@/components/install-app-button";

const ALL_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["ADMIN", "EMPRESA", "CLINICA", "MEDICO", "ENCARGADO"] },
  { href: "/empresas", label: "Empresas", icon: Building2, roles: ["ADMIN", "EMPRESA"] },
  { href: "/clinicas", label: "Clínicas", icon: Hospital, roles: ["ADMIN", "CLINICA", "MEDICO", "EMPRESA"] },
  { href: "/colaboradores", label: "Colaboradores", icon: Users, roles: ["ADMIN", "EMPRESA"] },
  { href: "/usuarios", label: "Usuários", icon: Users, roles: ["ADMIN", "EMPRESA"] },
  { href: "/inventario", label: "Inventário de Riscos", icon: ListChecks, roles: ["ADMIN", "EMPRESA"] },
  { href: "/pgr", label: "PGR", icon: FileText, roles: ["ADMIN", "EMPRESA"] },
  { href: "/pcmso", label: "PCMSO", icon: Stethoscope, roles: ["ADMIN", "EMPRESA"] },
  { href: "/exames", label: "Exames / ASO", icon: ClipboardList, roles: ["ADMIN", "EMPRESA", "CLINICA", "MEDICO"] },
  { href: "/treinamentos", label: "Treinamentos", icon: GraduationCap, roles: ["ADMIN", "EMPRESA"] },
  { href: "/epi", label: "EPI (NR-6)", icon: HardHat, roles: ["ADMIN", "EMPRESA"] },
  { href: "/epi/entrega", label: "Entrega de EPI", icon: HardHat, roles: ["ADMIN", "EMPRESA", "ENCARGADO"] },
  { href: "/dds", label: "DDS", icon: MessageSquare, roles: ["ADMIN", "EMPRESA"] },
  { href: "/cat", label: "CAT", icon: AlertTriangle, roles: ["ADMIN", "EMPRESA"] },
  { href: "/pt", label: "PT", icon: ClipboardCheck, roles: ["ADMIN", "EMPRESA"] },
  { href: "/pet", label: "PET (NR-33)", icon: DoorOpen, roles: ["ADMIN", "EMPRESA"] },
  { href: "/ppp", label: "PPP", icon: IdCard, roles: ["ADMIN", "EMPRESA"] },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const role = (session?.user as { role?: string } | undefined)?.role || "EMPRESA";
  const navItems = useMemo(
    () => ALL_NAV.filter((item) => item.roles.includes(role)),
    [role]
  );

  return (
    <div className="min-h-screen bg-[hsl(140_20%_98%)]">
      <div className="safety-stripe lg:hidden" />

      <header className="lg:hidden sticky top-0 z-40 flex h-14 items-center gap-4 border-b bg-white/95 backdrop-blur px-4 shadow-sm">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 -ml-2 rounded-md hover:bg-sgs-50 text-sgs-800"
          aria-label="Abrir menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-safety-green to-sgs-900 flex items-center justify-center ring-2 ring-safety-yellow/90 shadow-sm">
            <Shield className="w-4 h-4 text-safety-yellow" />
          </div>
          <span className="font-bold text-sgs-900 tracking-tight">SGS</span>
        </div>
      </header>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-sgs-100 transform transition-transform duration-200 ease-in-out lg:translate-x-0 flex flex-col shadow-safety",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="safety-stripe shrink-0" />

        <div className="flex h-14 items-center justify-between px-4 border-b border-sgs-100 lg:h-16 shrink-0 bg-gradient-to-b from-sgs-50/80 to-white">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-safety-green to-sgs-900 flex items-center justify-center ring-2 ring-safety-yellow shadow-md">
              <Shield className="w-4 h-4 text-safety-yellow" />
            </div>
            <div className="leading-tight">
              <span className="font-extrabold text-lg text-sgs-900 tracking-tight">SGS</span>
              <p className="text-[10px] text-sgs-600 font-medium">Segurança do Trabalho</p>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-md hover:bg-sgs-100 lg:hidden"
            aria-label="Fechar menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-3 space-y-0.5 overflow-y-auto flex-1 pb-40">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all border border-transparent",
                  isActive
                    ? "bg-safety-green-soft text-safety-green border-safety-green-border shadow-sm"
                    : "text-slate-600 hover:bg-sgs-50 hover:text-sgs-900"
                )}
              >
                <item.icon
                  className={cn(
                    "w-4 h-4 shrink-0",
                    isActive ? "text-safety-green" : "text-slate-400"
                  )}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-3 border-t border-sgs-100 space-y-1.5 bg-white">
          <p className="px-3 text-[10px] text-slate-400 truncate">
            {session?.user?.email}
            {role ? ` · ${role}` : ""}
          </p>
          <Link
            href="/conta/senha"
            onClick={() => setSidebarOpen(false)}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname.startsWith("/conta")
                ? "bg-safety-blue-soft text-safety-blue"
                : "text-slate-600 hover:bg-sgs-50 hover:text-sgs-900"
            )}
          >
            <KeyRound className="w-4 h-4" />
            Alterar senha
          </Link>
          <InstallAppButton className="w-full" />
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-safety-red hover:bg-safety-red-soft transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </aside>

      <main className="lg:pl-64">
        <div className="hidden lg:block safety-stripe" />
        <div className="container max-w-7xl mx-auto p-4 md:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
