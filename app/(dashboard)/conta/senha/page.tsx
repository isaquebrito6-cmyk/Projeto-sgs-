"use client";

import { useState } from "react";
import { alterarSenha } from "@/app/actions/conta";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export default function TrocarSenhaPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    senhaAtual: "",
    novaSenha: "",
    confirmar: "",
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await alterarSenha(form);
    setLoading(false);
    if ("error" in res) {
      toast(res.error || "Erro ao alterar senha", "error");
      return;
    }
    toast("Senha alterada com sucesso.", "success");
    setForm({ senhaAtual: "", novaSenha: "", confirmar: "" });
  }

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Alterar senha</h1>
        <p className="text-sm text-slate-500 mt-1">
          Use uma senha forte (mínimo 8 caracteres). Não compartilhe com terceiros.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Dados de acesso</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Senha atual</label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={form.senhaAtual}
                onChange={(e) => setForm({ ...form, senhaAtual: e.target.value })}
                className="flex h-10 w-full rounded-md border px-3 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Nova senha</label>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={form.novaSenha}
                onChange={(e) => setForm({ ...form, novaSenha: e.target.value })}
                className="flex h-10 w-full rounded-md border px-3 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Confirmar nova senha</label>
              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={form.confirmar}
                onChange={(e) => setForm({ ...form, confirmar: e.target.value })}
                className="flex h-10 w-full rounded-md border px-3 text-sm"
              />
            </div>
            <Button type="submit" className="w-full bg-sgs-700 hover:bg-sgs-800" disabled={loading}>
              {loading ? "Salvando..." : "Salvar nova senha"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
