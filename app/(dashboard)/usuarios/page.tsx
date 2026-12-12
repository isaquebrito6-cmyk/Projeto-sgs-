import { Users } from "lucide-react";
import { redirect } from "next/navigation";
import { listUsuariosEmpresa } from "@/app/actions/usuarios";
import { listEmpresas } from "@/app/actions/empresas";
import { requireUser, isAdmin } from "@/lib/tenant";
import { UsuariosPanel } from "@/components/usuarios-panel";

export const dynamic = "force-dynamic";

export default async function UsuariosPage() {
  const user = await requireUser();
  if (user.role !== "ADMIN" && user.role !== "EMPRESA") {
    redirect("/dashboard");
  }

  const [usuarios, empresas] = await Promise.all([
    listUsuariosEmpresa(),
    listEmpresas(),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-sgs-900 flex items-center gap-2">
          <Users className="w-7 h-7 text-sgs-700" />
          Usuários
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          Cadastre Encarregados / Líderes para entrega de EPI no campo.
        </p>
      </div>

      <UsuariosPanel
        usuarios={usuarios.map((u) => ({
          ...u,
          createdAt: u.createdAt,
        }))}
        empresas={empresas.map((e) => ({
          id: e.id,
          label: e.nomeFantasia || e.razaoSocial,
        }))}
        podeEscolherEmpresa={isAdmin(user)}
        empresaFixaId={user.empresaId}
      />
    </div>
  );
}
