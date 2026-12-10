"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createEPI, registrarEntregaEPI } from "@/app/actions/epi";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Opt = { id: string; label?: string; nome?: string; empresaId?: string; estoque?: number };

export function EpiForms({
  empresas,
  epis,
  colaboradores,
}: {
  empresas: { id: string; label: string }[];
  epis: { id: string; nome: string; empresaId: string; estoque: number }[];
  colaboradores: { id: string; nome: string; empresaId: string }[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const [epiForm, setEpiForm] = useState({
    empresaId: empresas[0]?.id || "",
    nome: "",
    ca: "",
    tipo: "",
    validadeCA: "",
    estoque: "0",
  });

  const [entForm, setEntForm] = useState({
    empresaId: empresas[0]?.id || "",
    epiId: "",
    colaboradorId: "",
    quantidade: "1",
  });

  const episFiltrados = useMemo(
    () => epis.filter((e) => e.empresaId === entForm.empresaId),
    [epis, entForm.empresaId]
  );
  const colabsFiltrados = useMemo(
    () => colaboradores.filter((c) => c.empresaId === entForm.empresaId),
    [colaboradores, entForm.empresaId]
  );

  async function saveEpi(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setMsg("");
    setLoading(true);
    const res = await createEPI({
      ...epiForm,
      estoque: Number(epiForm.estoque) || 0,
      validadeCA: epiForm.validadeCA || undefined,
    });
    setLoading(false);
    if ("error" in res) {
      setErr(res.error || "Erro");
      return;
    }
    setMsg("EPI cadastrado.");
    setEpiForm((p) => ({ ...p, nome: "", ca: "", tipo: "", validadeCA: "", estoque: "0" }));
    router.refresh();
  }

  async function saveEntrega(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setMsg("");
    setLoading(true);
    const res = await registrarEntregaEPI({
      empresaId: entForm.empresaId,
      epiId: entForm.epiId,
      colaboradorId: entForm.colaboradorId,
      quantidade: Number(entForm.quantidade) || 1,
    });
    setLoading(false);
    if ("error" in res) {
      setErr(res.error || "Erro");
      return;
    }
    setMsg("Entrega registrada.");
    router.refresh();
  }

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      {(err || msg) && (
        <div className="lg:col-span-2 text-sm">
          {err && <p className="text-red-600">{err}</p>}
          {msg && <p className="text-emerald-700">{msg}</p>}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cadastrar EPI</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveEpi} className="space-y-3">
            <select
              required
              value={epiForm.empresaId}
              onChange={(e) => setEpiForm({ ...epiForm, empresaId: e.target.value })}
              className="flex h-9 w-full rounded-md border px-2 text-sm"
            >
              {empresas.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.label}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Nome do EPI *"
              value={epiForm.nome}
              onChange={(e) => setEpiForm({ ...epiForm, nome: e.target.value })}
              className="flex h-9 w-full rounded-md border px-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder="Nº CA"
                value={epiForm.ca}
                onChange={(e) => setEpiForm({ ...epiForm, ca: e.target.value })}
                className="flex h-9 w-full rounded-md border px-2 text-sm"
              />
              <input
                placeholder="Tipo"
                value={epiForm.tipo}
                onChange={(e) => setEpiForm({ ...epiForm, tipo: e.target.value })}
                className="flex h-9 w-full rounded-md border px-2 text-sm"
              />
              <input
                type="date"
                value={epiForm.validadeCA}
                onChange={(e) => setEpiForm({ ...epiForm, validadeCA: e.target.value })}
                className="flex h-9 w-full rounded-md border px-2 text-sm"
              />
              <input
                type="number"
                min={0}
                placeholder="Estoque"
                value={epiForm.estoque}
                onChange={(e) => setEpiForm({ ...epiForm, estoque: e.target.value })}
                className="flex h-9 w-full rounded-md border px-2 text-sm"
              />
            </div>
            <Button type="submit" size="sm" className="bg-sgs-700 hover:bg-sgs-800" disabled={loading}>
              Salvar EPI
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Registrar entrega</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveEntrega} className="space-y-3">
            <select
              required
              value={entForm.empresaId}
              onChange={(e) =>
                setEntForm({ ...entForm, empresaId: e.target.value, epiId: "", colaboradorId: "" })
              }
              className="flex h-9 w-full rounded-md border px-2 text-sm"
            >
              {empresas.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.label}
                </option>
              ))}
            </select>
            <select
              required
              value={entForm.epiId}
              onChange={(e) => setEntForm({ ...entForm, epiId: e.target.value })}
              className="flex h-9 w-full rounded-md border px-2 text-sm"
            >
              <option value="">EPI *</option>
              {episFiltrados.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nome} (est. {e.estoque})
                </option>
              ))}
            </select>
            <select
              required
              value={entForm.colaboradorId}
              onChange={(e) => setEntForm({ ...entForm, colaboradorId: e.target.value })}
              className="flex h-9 w-full rounded-md border px-2 text-sm"
            >
              <option value="">Colaborador *</option>
              {colabsFiltrados.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              value={entForm.quantidade}
              onChange={(e) => setEntForm({ ...entForm, quantidade: e.target.value })}
              className="flex h-9 w-full rounded-md border px-2 text-sm"
            />
            <Button type="submit" size="sm" className="bg-sgs-700 hover:bg-sgs-800" disabled={loading}>
              Registrar entrega
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
