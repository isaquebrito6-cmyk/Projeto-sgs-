"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createDDS } from "@/app/actions/dds";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function DdsForm({
  empresas,
  colaboradores,
}: {
  empresas: { id: string; label: string }[];
  colaboradores: { id: string; nome: string; empresaId: string }[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    empresaId: empresas[0]?.id || "",
    tema: "",
    dataRealizacao: new Date().toISOString().slice(0, 10),
    duracaoMinutos: "15",
    local: "",
    responsavel: "",
    conteudo: "",
  });
  const [selected, setSelected] = useState<string[]>([]);

  const colabs = useMemo(
    () => colaboradores.filter((c) => c.empresaId === form.empresaId),
    [colaboradores, form.empresaId]
  );

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await createDDS({
      empresaId: form.empresaId,
      tema: form.tema,
      dataRealizacao: form.dataRealizacao,
      duracaoMinutos: form.duracaoMinutos ? Number(form.duracaoMinutos) : undefined,
      local: form.local,
      responsavel: form.responsavel,
      conteudo: form.conteudo,
      participanteIds: selected,
    });
    setLoading(false);
    if ("error" in res) {
      setError(res.error || "Erro");
      return;
    }
    setForm((p) => ({ ...p, tema: "", conteudo: "", local: "" }));
    setSelected([]);
    router.refresh();
    if (res.id) router.push(`/dds/${res.id}`);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Novo DDS</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3">
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="grid sm:grid-cols-2 gap-3">
            <select
              required
              value={form.empresaId}
              onChange={(e) => {
                setForm({ ...form, empresaId: e.target.value });
                setSelected([]);
              }}
              className="flex h-9 w-full rounded-md border px-2 text-sm"
            >
              {empresas.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.label}
                </option>
              ))}
            </select>
            <input
              type="date"
              required
              value={form.dataRealizacao}
              onChange={(e) => setForm({ ...form, dataRealizacao: e.target.value })}
              className="flex h-9 w-full rounded-md border px-2 text-sm"
            />
            <input
              required
              placeholder="Tema *"
              value={form.tema}
              onChange={(e) => setForm({ ...form, tema: e.target.value })}
              className="flex h-9 w-full rounded-md border px-2 text-sm sm:col-span-2"
            />
            <input
              placeholder="Responsável"
              value={form.responsavel}
              onChange={(e) => setForm({ ...form, responsavel: e.target.value })}
              className="flex h-9 w-full rounded-md border px-2 text-sm"
            />
            <input
              placeholder="Local"
              value={form.local}
              onChange={(e) => setForm({ ...form, local: e.target.value })}
              className="flex h-9 w-full rounded-md border px-2 text-sm"
            />
            <input
              type="number"
              min={1}
              placeholder="Duração (min)"
              value={form.duracaoMinutos}
              onChange={(e) => setForm({ ...form, duracaoMinutos: e.target.value })}
              className="flex h-9 w-full rounded-md border px-2 text-sm"
            />
            <textarea
              placeholder="Conteúdo / pontos abordados"
              rows={3}
              value={form.conteudo}
              onChange={(e) => setForm({ ...form, conteudo: e.target.value })}
              className="flex w-full rounded-md border px-2 py-1 text-sm sm:col-span-2"
            />
          </div>

          <div>
            <p className="text-xs font-medium text-slate-600 mb-1">Participantes</p>
            <div className="max-h-40 overflow-y-auto border rounded-md p-2 space-y-1">
              {colabs.length === 0 && (
                <p className="text-xs text-slate-400">Nenhum colaborador nesta empresa.</p>
              )}
              {colabs.map((c) => (
                <label key={c.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selected.includes(c.id)}
                    onChange={() => toggle(c.id)}
                  />
                  {c.nome}
                </label>
              ))}
            </div>
          </div>

          <Button type="submit" className="bg-sgs-700 hover:bg-sgs-800" disabled={loading}>
            {loading ? "Salvando..." : "Registrar DDS"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
