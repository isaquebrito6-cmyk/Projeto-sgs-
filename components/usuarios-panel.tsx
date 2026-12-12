"use client";

import { useState, useTransition } from "react";
import { criarUsuario, redefinirSenhaUsuario } from "@/app/actions/usuarios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { ROLE_LABELS } from "@/types";
import type { Role } from "@prisma/client";
import { UserPlus, KeyRound, Loader2, Users } from "lucide-react";

type EmpresaOpt = { id: string; label: string };

type UsuarioRow = {
  id: string;
  name: string | null;
  email: string;
  role: Role;
  empresaId: string | null;
  createdAt: string | Date;
  empresa: { nomeFantasia: string | null; razaoSocial: string } | null;
};

export function UsuariosPanel({
  usuarios,
  empresas,
  podeEscolherEmpresa,
  empresaFixaId,
}: {
  usuarios: UsuarioRow[];
  empresas: EmpresaOpt[];
  podeEscolherEmpresa: boolean;
  empresaFixaId?: string | null;
}) {
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("ENCARGADO");
  const [empresaId, setEmpresaId] = useState(empresaFixaId || empresas[0]?.id || "");

  function criar() {
    if (!name.trim() || !email.trim() || !password) {
      toast("Preencha nome, e-mail e senha", "error");
      return;
    }
    startTransition(async () => {
      const res = await criarUsuario({
        name,
        email,
        password,
        role: podeEscolherEmpresa ? role : "ENCARGADO",
        empresaId: podeEscolherEmpresa ? empresaId : empresaFixaId || empresaId,
      });
      if (res.error) {
        toast(res.error, "error");
        return;
      }
      toast("Usuário criado com sucesso", "success");
      setName("");
      setEmail("");
      setPassword("");
      setRole("ENCARGADO");
    });
  }

  function resetSenha(id: string, nome: string) {
    const nova = window.prompt(`Nova senha para ${nome || "usuário"} (mín. 6 caracteres):`);
    if (!nova) return;
    startTransition(async () => {
      const res = await redefinirSenhaUsuario(id, nova);
      if (res.error) toast(res.error, "error");
      else toast("Senha redefinida", "success");
    });
  }

  return (
    <div className="space-y-6">
      <Card className="border-safety-green-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-safety-green" />
            Novo usuário
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-slate-500">
            Crie um <strong>Encarregado / Líder</strong> para registrar entrega de EPI pelo celular
            (QR da carteirinha). Ele só verá Dashboard e Entrega de EPI.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium">Nome</label>
              <input
                className="mt-1 w-full rounded-lg border border-sgs-200 px-3 py-2 text-sm"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nome completo"
              />
            </div>
            <div>
              <label className="text-sm font-medium">E-mail</label>
              <input
                type="email"
                className="mt-1 w-full rounded-lg border border-sgs-200 px-3 py-2 text-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@empresa.com"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Senha inicial</label>
              <input
                type="password"
                className="mt-1 w-full rounded-lg border border-sgs-200 px-3 py-2 text-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mín. 6 caracteres"
              />
            </div>
            {podeEscolherEmpresa && (
              <>
                <div>
                  <label className="text-sm font-medium">Perfil</label>
                  <select
                    className="mt-1 w-full rounded-lg border border-sgs-200 px-3 py-2 text-sm bg-white"
                    value={role}
                    onChange={(e) => setRole(e.target.value as Role)}
                  >
                    <option value="ENCARGADO">Encarregado / Líder</option>
                    <option value="EMPRESA">Empresa</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium">Empresa</label>
                  <select
                    className="mt-1 w-full rounded-lg border border-sgs-200 px-3 py-2 text-sm bg-white"
                    value={empresaId}
                    onChange={(e) => setEmpresaId(e.target.value)}
                  >
                    {empresas.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.label}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>
          <Button
            type="button"
            onClick={criar}
            disabled={pending}
            className="bg-safety-green hover:bg-safety-green/90"
          >
            {pending ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            Criar usuário
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="w-5 h-5" />
            Usuários ({usuarios.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {usuarios.length === 0 && (
            <p className="text-sm text-slate-500">Nenhum usuário listado.</p>
          )}
          {usuarios.map((u) => (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm"
            >
              <div className="min-w-0">
                <p className="font-semibold text-sgs-900 truncate">{u.name || "—"}</p>
                <p className="text-xs text-slate-500 truncate">{u.email}</p>
                <p className="text-xs text-slate-500">
                  {ROLE_LABELS[u.role] || u.role}
                  {u.empresa
                    ? ` · ${u.empresa.nomeFantasia || u.empresa.razaoSocial}`
                    : ""}
                </p>
              </div>
              {(u.role === "ENCARGADO" || podeEscolherEmpresa) && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={pending}
                  onClick={() => resetSenha(u.id, u.name || u.email)}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  Senha
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
