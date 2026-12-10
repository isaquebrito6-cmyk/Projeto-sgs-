import Link from "next/link";
import { HardHat, Plus } from "lucide-react";
import { listEPIs, listEntregasEPI } from "@/app/actions/epi";
import { listEmpresas } from "@/app/actions/empresas";
import { listColaboradores } from "@/app/actions/colaboradores";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EpiForms } from "@/components/epi-forms";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function EPIPage() {
  const [epis, entregas, empresas, colaboradores] = await Promise.all([
    listEPIs(),
    listEntregasEPI(),
    listEmpresas(),
    listColaboradores(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 flex items-center gap-2">
            <HardHat className="w-7 h-7 text-sgs-700" />
            EPI (NR-6)
          </h1>
          <p className="text-slate-500 mt-1">
            Cadastro de equipamentos, CA, estoque e entregas aos colaboradores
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
      />

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Catálogo de EPI</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {epis.length === 0 && (
              <p className="text-sm text-slate-500">Nenhum EPI cadastrado.</p>
            )}
            {epis.map((e) => (
              <div key={e.id} className="rounded-lg border p-3 text-sm">
                <p className="font-medium">{e.nome}</p>
                <p className="text-xs text-slate-500">
                  CA: {e.ca || "—"} · Estoque: {e.estoque}
                  {e.validadeCA ? ` · Val. CA: ${formatDate(e.validadeCA)}` : ""}
                </p>
                <p className="text-xs text-slate-400">
                  {e.empresa.nomeFantasia || e.empresa.razaoSocial}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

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
    </div>
  );
}
