import { HardHat } from "lucide-react";
import { listEPIs, listEntregasEPI } from "@/app/actions/epi";
import { listEmpresas } from "@/app/actions/empresas";
import { listColaboradores } from "@/app/actions/colaboradores";
import { EpiForms } from "@/components/epi-forms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

function toDateInput(d: Date | string | null | undefined) {
  if (!d) return null;
  const dt = typeof d === "string" ? new Date(d) : d;
  if (Number.isNaN(dt.getTime())) return null;
  return dt.toISOString().slice(0, 10);
}

export default async function EPIPage() {
  const [epis, entregas, empresas, colaboradores] = await Promise.all([
    listEPIs(),
    listEntregasEPI(),
    listEmpresas(),
    listColaboradores(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-sgs-900 flex items-center gap-2">
            <HardHat className="w-7 h-7 text-sgs-700" />
            EPI (NR-6)
          </h1>
          <p className="text-slate-500 mt-1">
            Catálogo de equipamentos, CA, estoque, edição e entregas aos colaboradores
          </p>
        </div>
      </div>

      <EpiForms
        empresas={empresas.map((e) => ({
          id: e.id,
          label: e.nomeFantasia || e.razaoSocial,
        }))}
        epis={epis.map((e) => ({
          id: e.id,
          nome: e.nome,
          empresaId: e.empresaId,
          estoque: e.estoque,
        }))}
        colaboradores={colaboradores.map((c) => ({
          id: c.id,
          nome: c.nome,
          empresaId: c.empresaId,
        }))}
        catalogo={epis.map((e) => ({
          id: e.id,
          nome: e.nome,
          empresaId: e.empresaId,
          ca: e.ca,
          tipo: e.tipo,
          fabricante: e.fabricante,
          validadeCA: toDateInput(e.validadeCA),
          estoque: e.estoque,
          observacoes: e.observacoes,
          empresaLabel: e.empresa.nomeFantasia || e.empresa.razaoSocial,
        }))}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Últimas entregas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {entregas.length === 0 && (
            <p className="text-sm text-slate-500">Nenhuma entrega registrada.</p>
          )}
          {entregas.map((ent) => (
            <div key={ent.id} className="rounded-lg border p-3 text-sm">
              <p className="font-medium">
                {ent.epi.nome} → {ent.colaborador.nome}
              </p>
              <p className="text-xs text-slate-500">
                {formatDate(ent.dataEntrega)} · Qtd {ent.quantidade}
                {ent.epi.ca ? ` · CA ${ent.epi.ca}` : ""}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
