import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getDDS } from "@/app/actions/dds";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PrintButton } from "@/components/print-button";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DDSDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const dds = await getDDS(id);
  if (!dds) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-2">
          <Link href="/dds">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold">{dds.tema}</h1>
            <p className="text-sm text-slate-500">{formatDate(dds.dataRealizacao)}</p>
          </div>
        </div>
        <PrintButton label="Imprimir DDS" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Registro do DDS</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>
            <span className="text-slate-500">Empresa:</span>{" "}
            {dds.empresa.nomeFantasia || dds.empresa.razaoSocial}
          </p>
          <p>
            <span className="text-slate-500">Responsável:</span> {dds.responsavel || "—"}
          </p>
          <p>
            <span className="text-slate-500">Local:</span> {dds.local || "—"}
          </p>
          <p>
            <span className="text-slate-500">Duração:</span>{" "}
            {dds.duracaoMinutos != null ? `${dds.duracaoMinutos} min` : "—"}
          </p>
          {dds.conteudo && (
            <div>
              <p className="text-slate-500">Conteúdo / tema desenvolvido</p>
              <p className="whitespace-pre-wrap mt-1">{dds.conteudo}</p>
            </div>
          )}
          <div>
            <p className="font-medium mb-2">Participantes ({dds.participantes.length})</p>
            <ul className="space-y-1">
              {dds.participantes.map((p) => (
                <li key={p.id} className="flex justify-between border-b py-1">
                  <span>{p.colaborador.nome}</span>
                  <span className="text-xs text-slate-500">
                    {p.presente ? "Presente" : "Ausente"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
