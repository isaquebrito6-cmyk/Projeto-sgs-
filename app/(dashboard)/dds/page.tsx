import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { listDDS } from "@/app/actions/dds";
import { listEmpresas } from "@/app/actions/empresas";
import { listColaboradores } from "@/app/actions/colaboradores";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DdsForm } from "@/components/dds-form";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DDSPage() {
  const [lista, empresas, colaboradores] = await Promise.all([
    listDDS(),
    listEmpresas(),
    listColaboradores(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 flex items-center gap-2">
          <MessageSquare className="w-7 h-7 text-sgs-700" />
          DDS — Diálogo Diário de Segurança
        </h1>
        <p className="text-slate-500 mt-1">
          Registro de temas, presença e conteúdo (boa prática de SST / NR-1)
        </p>
      </div>

      <DdsForm
        empresas={empresas.map((e) => ({
          id: e.id,
          label: e.nomeFantasia || e.razaoSocial,
        }))}
        colaboradores={colaboradores.map((c) => ({
          id: c.id,
          nome: c.nome,
          empresaId: c.empresaId,
        }))}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Registros recentes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {lista.length === 0 && (
            <p className="text-sm text-slate-500">Nenhum DDS registrado ainda.</p>
          )}
          {lista.map((d) => (
            <Link
              key={d.id}
              href={`/dds/${d.id}`}
              className="block rounded-lg border p-3 text-sm hover:bg-slate-50"
            >
              <p className="font-medium">{d.tema}</p>
              <p className="text-xs text-slate-500">
                {formatDate(d.dataRealizacao)}
                {d.responsavel ? ` · ${d.responsavel}` : ""} ·{" "}
                {d._count.participantes} participante(s) ·{" "}
                {d.empresa.nomeFantasia || d.empresa.razaoSocial}
              </p>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
