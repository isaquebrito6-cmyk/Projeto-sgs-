"use client";

import { useCallback, useRef, useState, useTransition } from "react";
import {
  buscarColaboradorEntrega,
  listEPIsParaEntrega,
  registrarEntregaRapida,
} from "@/app/actions/epi-entrega";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCPF } from "@/lib/utils";
import { HardHat, QrCode, Search, User, Package, CheckCircle2, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";

type Colab = {
  id: string;
  nome: string;
  cpf: string;
  fotoUrl: string | null;
  empresaId: string;
  empresaLabel: string;
  setor: string | null;
  funcao: string | null;
};

type EpiItem = {
  id: string;
  nome: string;
  ca: string | null;
  estoque: number;
  tipo: string | null;
};

export function EpiEntregaForm() {
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [colab, setColab] = useState<Colab | null>(null);
  const [epis, setEpis] = useState<EpiItem[]>([]);
  const [epiId, setEpiId] = useState("");
  const [qtd, setQtd] = useState(1);
  const [obs, setObs] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const buscar = useCallback(() => {
    if (!query.trim()) {
      toast("Informe o QR, CPF ou nome", "error");
      return;
    }
    setDone(null);
    startTransition(async () => {
      const res = await buscarColaboradorEntrega(query);
      if ("error" in res && res.error) {
        setColab(null);
        setEpis([]);
        toast(res.error, "error");
        return;
      }
      if (res.success && res.colaborador) {
        setColab(res.colaborador);
        const lista = await listEPIsParaEntrega(res.colaborador.empresaId);
        setEpis(lista);
        setEpiId(lista[0]?.id || "");
        toast(`Colaborador: ${res.colaborador.nome}`, "success");
      }
    });
  }, [query, toast]);

  function entregar() {
    if (!colab || !epiId) {
      toast("Selecione colaborador e EPI", "error");
      return;
    }
    startTransition(async () => {
      const res = await registrarEntregaRapida({
        empresaId: colab.empresaId,
        epiId,
        colaboradorId: colab.id,
        quantidade: qtd,
        observacoes: obs || undefined,
      });
      if (res.error) {
        toast(res.error, "error");
        return;
      }
      const epiNome = epis.find((e) => e.id === epiId)?.nome || "EPI";
      setDone(`${epiNome} × ${qtd} → ${colab.nome}`);
      toast("Entrega registrada!", "success");
      setQtd(1);
      setObs("");
      setEpis((prev) =>
        prev.map((e) =>
          e.id === epiId ? { ...e, estoque: Math.max(0, e.estoque - qtd) } : e
        )
      );
      inputRef.current?.focus();
    });
  }

  function limpar() {
    setColab(null);
    setEpis([]);
    setEpiId("");
    setQuery("");
    setDone(null);
    setObs("");
    setQtd(1);
    inputRef.current?.focus();
  }

  return (
    <div className="space-y-4 max-w-lg mx-auto">
      <Card className="border-safety-green-border shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <QrCode className="w-5 h-5 text-safety-green" />
            Identificar colaborador
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-xs text-slate-500">
            Escaneie o QR da carteirinha, cole o código SGSCOL:…, digite o CPF ou o nome.
          </p>
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              inputMode="search"
              autoComplete="off"
              autoFocus
              placeholder="QR, CPF ou nome…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  buscar();
                }
              }}
              className="flex-1 rounded-lg border border-sgs-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-safety-green/40"
            />
            <Button
              type="button"
              onClick={buscar}
              disabled={pending}
              className="bg-safety-green hover:bg-safety-green/90 shrink-0"
            >
              {pending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Buscar
            </Button>
          </div>
        </CardContent>
      </Card>

      {colab && (
        <Card className="border-safety-blue-border">
          <CardContent className="pt-4 space-y-4">
            <div className="flex gap-3 items-start">
              <div className="w-16 h-20 rounded-lg overflow-hidden bg-slate-100 border shrink-0">
                {colab.fotoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={colab.fotoUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User className="w-8 h-8 text-slate-300" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-sgs-900 leading-tight">{colab.nome}</p>
                <p className="text-xs text-slate-500">CPF {formatCPF(colab.cpf)}</p>
                <p className="text-xs text-slate-500">{colab.empresaLabel}</p>
                {(colab.funcao || colab.setor) && (
                  <p className="text-xs text-safety-blue font-medium mt-0.5">
                    {[colab.funcao, colab.setor].filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>
              <Button type="button" size="sm" variant="outline" onClick={limpar}>
                Trocar
              </Button>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-1.5">
                <Package className="w-4 h-4" /> EPI a entregar
              </label>
              <select
                value={epiId}
                onChange={(e) => setEpiId(e.target.value)}
                className="w-full rounded-lg border border-sgs-200 px-3 py-2.5 text-sm bg-white"
              >
                {epis.length === 0 && <option value="">Nenhum EPI no catálogo</option>}
                {epis.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nome}
                    {e.ca ? ` · CA ${e.ca}` : ""}
                    {` · estoque ${e.estoque}`}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-3">
              <div className="w-24">
                <label className="text-sm font-medium">Qtd</label>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={qtd}
                  onChange={(e) => setQtd(Math.max(1, parseInt(e.target.value || "1", 10)))}
                  className="w-full rounded-lg border border-sgs-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex-1">
                <label className="text-sm font-medium">Obs. (opcional)</label>
                <input
                  type="text"
                  value={obs}
                  onChange={(e) => setObs(e.target.value)}
                  placeholder="Tamanho, lote…"
                  className="w-full rounded-lg border border-sgs-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <Button
              type="button"
              onClick={entregar}
              disabled={pending || !epiId}
              className="w-full bg-safety-green hover:bg-safety-green/90 h-12 text-base font-semibold"
            >
              {pending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <HardHat className="w-5 h-5" />
              )}
              Confirmar entrega
            </Button>
          </CardContent>
        </Card>
      )}

      {done && (
        <div className="rounded-xl border border-safety-green-border bg-safety-green-soft px-4 py-3 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-safety-green shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-safety-green text-sm">Entrega registrada</p>
            <p className="text-sm text-sgs-800">{done}</p>
          </div>
        </div>
      )}
    </div>
  );
}
