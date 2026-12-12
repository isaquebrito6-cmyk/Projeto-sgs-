"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { createEPI, desativarEPI, registrarEntregaEPI, updateEPI } from "@/app/actions/epi";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export type EpiCatalogItem = {
  id: string;
  nome: string;
  empresaId: string;
  ca: string | null;
  tipo: string | null;
  fabricante: string | null;
  validadeCA: string | null;
  estoque: number;
  observacoes: string | null;
  empresaLabel: string;
};

const emptyEpiForm = {
  empresaId: "",
  nome: "",
  ca: "",
  tipo: "",
  fabricante: "",
  validadeCA: "",
  estoque: "0",
  observacoes: "",
};

export function EpiForms({
  empresas,
  epis,
  colaboradores,
  catalogo,
}: {
  empresas: { id: string; label: string }[];
  epis: { id: string; nome: string; empresaId: string; estoque: number }[];
  colaboradores: { id: string; nome: string; empresaId: string }[];
  catalogo: EpiCatalogItem[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [epiForm, setEpiForm] = useState({
    ...emptyEpiForm,
    empresaId: empresas[0]?.id || "",
  });

  const [entForm, setEntForm] = useState({
    empresaId: empresas[0]?.id || "",
    epiId: "",
    colaboradorId: "",
    quantidade: "1",
  });

  useEffect(() => {
    if (!epiForm.empresaId && empresas[0]?.id) {
      setEpiForm((f) => ({ ...f, empresaId: empresas[0].id }));
    }
  }, [empresas, epiForm.empresaId]);

  const episFiltrados = useMemo(
    () => epis.filter((e) => e.empresaId === entForm.empresaId),
    [epis, entForm.empresaId]
  );
  const colabsFiltrados = useMemo(
    () => colaboradores.filter((c) => c.empresaId === entForm.empresaId),
    [colaboradores, entForm.empresaId]
  );

  function startEdit(item: EpiCatalogItem) {
    setEditingId(item.id);
    setEpiForm({
      empresaId: item.empresaId,
      nome: item.nome,
      ca: item.ca || "",
      tipo: item.tipo || "",
      fabricante: item.fabricante || "",
      validadeCA: item.validadeCA || "",
      estoque: String(item.estoque ?? 0),
      observacoes: item.observacoes || "",
    });
    if (typeof document !== "undefined") {
      document.getElementById("epi-form-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setEpiForm({ ...emptyEpiForm, empresaId: empresas[0]?.id || "" });
  }

  async function saveEpi(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const payload = {
      empresaId: epiForm.empresaId,
      nome: epiForm.nome,
      ca: epiForm.ca,
      tipo: epiForm.tipo,
      fabricante: epiForm.fabricante,
      validadeCA: epiForm.validadeCA || undefined,
      estoque: Number(epiForm.estoque) || 0,
      observacoes: epiForm.observacoes,
    };

    let res: { error?: string; success?: boolean } | undefined;
    try {
      res = editingId
        ? await updateEPI(editingId, payload)
        : await createEPI(payload);
    } catch (err) {
      setLoading(false);
      console.error(err);
      toast("Erro ao salvar EPI. Verifique o schema/deploy.", "error");
      return;
    }

    setLoading(false);
    if (res && "error" in res && res.error) {
      toast(res.error || "Falha ao salvar EPI", "error");
      return;
    }
    toast(editingId ? "EPI atualizado." : "EPI cadastrado.", "success");
    cancelEdit();
    router.refresh();
  }

  async function handleDesativar(id: string, nome: string) {
    if (!confirm(`Excluir "${nome}" do catálogo? O histórico de entregas é mantido.`)) return;
    setLoading(true);
    let res: { error?: string; success?: boolean } | undefined;
    try {
      res = await desativarEPI(id);
    } catch (err) {
      setLoading(false);
      console.error(err);
      toast("Erro ao excluir EPI. Verifique o schema/deploy.", "error");
      return;
    }
    setLoading(false);
    if (res && "error" in res && res.error) {
      toast(res.error || "Falha ao desativar", "error");
      return;
    }
    if (editingId === id) cancelEdit();
    toast("EPI removido do catálogo.", "success");
    router.refresh();
  }

  async function saveEntrega(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await registrarEntregaEPI({
      empresaId: entForm.empresaId,
      epiId: entForm.epiId,
      colaboradorId: entForm.colaboradorId,
      quantidade: Number(entForm.quantidade) || 1,
    });
    setLoading(false);
    if (res && "error" in res) {
      toast(res.error || "Falha na entrega", "error");
      return;
    }
    toast("Entrega registrada.", "success");
    setEntForm((f) => ({ ...f, epiId: "", colaboradorId: "", quantidade: "1" }));
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6">
        <Card id="epi-form-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              {editingId ? (
                <>
                  <Pencil className="w-4 h-4 text-safety-blue" />
                  Editar EPI
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 text-safety-green" />
                  Cadastrar EPI
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveEpi} className="space-y-3">
              <select
                required
                disabled={!!editingId}
                value={epiForm.empresaId}
                onChange={(e) => setEpiForm({ ...epiForm, empresaId: e.target.value })}
                className="flex h-9 w-full rounded-md border px-2 text-sm disabled:bg-slate-50"
              >
                <option value="">Empresa *</option>
                {empresas.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.label}
                  </option>
                ))}
              </select>
              <input
                required
                value={epiForm.nome}
                onChange={(e) => setEpiForm({ ...epiForm, nome: e.target.value })}
                placeholder="Nome do EPI *"
                className="flex h-9 w-full rounded-md border px-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={epiForm.ca}
                  onChange={(e) => setEpiForm({ ...epiForm, ca: e.target.value })}
                  placeholder="CA"
                  className="flex h-9 w-full rounded-md border px-2 text-sm"
                />
                <input
                  value={epiForm.tipo}
                  onChange={(e) => setEpiForm({ ...epiForm, tipo: e.target.value })}
                  placeholder="Tipo (luva, capacete…)"
                  className="flex h-9 w-full rounded-md border px-2 text-sm"
                />
              </div>
              <input
                value={epiForm.fabricante}
                onChange={(e) => setEpiForm({ ...epiForm, fabricante: e.target.value })}
                placeholder="Fabricante"
                className="flex h-9 w-full rounded-md border px-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-500">Validade do CA</label>
                  <input
                    type="date"
                    value={epiForm.validadeCA}
                    onChange={(e) => setEpiForm({ ...epiForm, validadeCA: e.target.value })}
                    className="flex h-9 w-full rounded-md border px-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-500">Estoque</label>
                  <input
                    type="number"
                    min={0}
                    value={epiForm.estoque}
                    onChange={(e) => setEpiForm({ ...epiForm, estoque: e.target.value })}
                    className="flex h-9 w-full rounded-md border px-2 text-sm"
                  />
                </div>
              </div>
              <input
                value={epiForm.observacoes}
                onChange={(e) => setEpiForm({ ...epiForm, observacoes: e.target.value })}
                placeholder="Observações"
                className="flex h-9 w-full rounded-md border px-2 text-sm"
              />
              <div className="flex flex-wrap gap-2">
                <Button type="submit" size="sm" variant="safety" disabled={loading}>
                  {editingId ? "Salvar alterações" : "Salvar EPI"}
                </Button>
                {editingId && (
                  <Button type="button" size="sm" variant="outline" onClick={cancelEdit} disabled={loading}>
                    Cancelar edição
                  </Button>
                )}
              </div>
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
              <Button type="submit" size="sm" variant="mandatory" disabled={loading}>
                Registrar entrega
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Catálogo de EPI</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {catalogo.length === 0 && (
            <p className="text-sm text-slate-500">Nenhum EPI cadastrado.</p>
          )}
          {catalogo.map((e) => (
            <div
              key={e.id}
              className="flex items-start justify-between gap-3 rounded-lg border p-3 text-sm"
            >
              <div className="min-w-0">
                <p className="font-medium">{e.nome}</p>
                <p className="text-xs text-slate-500">
                  CA: {e.ca || "—"}
                  {e.tipo ? ` · ${e.tipo}` : ""}
                  {e.fabricante ? ` · ${e.fabricante}` : ""}
                  {" · "}Estoque: {e.estoque}
                  {e.validadeCA ? ` · Val. CA: ${e.validadeCA}` : ""}
                </p>
                <p className="text-xs text-slate-400">{e.empresaLabel}</p>
              </div>
              <div className="flex shrink-0 flex-col sm:flex-row gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={loading}
                  onClick={() => startEdit(e)}
                  className="gap-1"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Editar
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  disabled={loading}
                  onClick={() => handleDesativar(e.id, e.nome)}
                  className="gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Excluir
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
