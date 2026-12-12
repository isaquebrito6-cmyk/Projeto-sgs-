import Link from "next/link";
import {
  Building2,
  Users,
  FileText,
  ClipboardList,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Hospital,
  Stethoscope,
  Cake,
  HardHat,
} from "lucide-react";
import { auth } from "@/auth";
import { prisma, testDatabase } from "@/lib/prisma";
import { requireUser, empresaIdFilter, isAdmin } from "@/lib/tenant";
import {
  ANTECEDENCIA_DIAS,
  calcularAvisosAniversario,
  labelAntecedencia,
} from "@/lib/aniversarios";
import {
  type AlertaVencimento,
  diasAte,
  labelDias,
  severidadePorDias,
} from "@/lib/vencimentos";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardOnboarding } from "@/components/dashboard-onboarding";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const JANELA_DIAS = 45;

export default async function DashboardPage() {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;

  // Encarregado: tela enxuta só com atalho de entrega
  if (role === "ENCARGADO") {
    return (
      <div className="space-y-6 max-w-lg mx-auto">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-sgs-900">
            Olá{session?.user?.name ? `, ${session.user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="text-slate-500 mt-1">Entrega de EPI no campo</p>
        </div>
        <Link
          href="/epi/entrega"
          className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-safety-green-border bg-safety-green-soft px-6 py-10 text-center shadow-sm hover:shadow-md transition"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-safety-green text-white shadow">
            <HardHat className="w-8 h-8" />
          </div>
          <span className="text-xl font-extrabold text-sgs-900">Entregar EPI</span>
          <span className="text-sm text-slate-600">
            Leia o QR da carteirinha ou busque por CPF / nome
          </span>
        </Link>
      </div>
    );
  }

  let empresas = 0;
  let colaboradores = 0;
  let pgrs = 0;
  let asosPendentes = 0;
  let clinicas = 0;
  let pcmso = 0;
  let dbOk = true;
  let dbMessage = "";
  let avisos: ReturnType<typeof calcularAvisosAniversario> = [];
  let alertas: AlertaVencimento[] = [];

  const dbTest = await testDatabase();
  dbOk = dbTest.ok;
  dbMessage = dbTest.message;

  if (dbOk) {
    try {
      const user = await requireUser();
      const scopedEmpresa = empresaIdFilter(user);

      const empresaWhere = scopedEmpresa
        ? { ativo: true as const, id: scopedEmpresa }
        : { ativo: true as const };
      const colabWhere = scopedEmpresa
        ? { ativo: true as const, empresaId: scopedEmpresa }
        : { ativo: true as const };

      const limite = new Date();
      limite.setDate(limite.getDate() + JANELA_DIAS);

      const [e, c, p, a, cl, pc, listaColab, treinamentos, asos, epis] = await Promise.all([
        prisma.empresa.count({ where: empresaWhere }),
        prisma.colaborador.count({ where: colabWhere }),
        prisma.pGR.count({
          where: {
            status: { not: "VENCIDO" },
            ...(scopedEmpresa ? { empresaId: scopedEmpresa } : {}),
          },
        }),
        prisma.solicitacaoExame.count({
          where: {
            status: { in: ["PENDENTE", "ENVIADA_CLINICA", "EM_ATENDIMENTO"] },
            ...(scopedEmpresa ? { empresaId: scopedEmpresa } : {}),
          },
        }),
        isAdmin(user)
          ? prisma.clinica.count({ where: { ativo: true } })
          : prisma.clinica.count({ where: { ativo: true } }),
        prisma.pCMSO.count({
          where: {
            status: { not: "VENCIDO" },
            ...(scopedEmpresa ? { empresaId: scopedEmpresa } : {}),
          },
        }),
        prisma.colaborador.findMany({
          where: colabWhere,
          select: {
            id: true,
            nome: true,
            dataNascimento: true,
            dataAdmissao: true,
            empresa: { select: { nomeFantasia: true, razaoSocial: true } },
          },
          take: 500,
        }),
        prisma.treinamentoParticipante
          .findMany({
            where: {
              dataValidade: { lte: limite },
              ...(scopedEmpresa ? { colaborador: { empresaId: scopedEmpresa } } : {}),
            },
            include: {
              colaborador: { select: { id: true, nome: true } },
              treinamento: { select: { titulo: true } },
            },
            take: 50,
          })
          .catch(() => []),
        prisma.aSO
          .findMany({
            where: {
              dataValidade: { lte: limite },
              ...(scopedEmpresa ? { colaborador: { empresaId: scopedEmpresa } } : {}),
            },
            include: {
              colaborador: { select: { id: true, nome: true } },
            },
            take: 50,
          })
          .catch(() => []),
        prisma.entregaEPI
          .findMany({
            where: {
              ...(scopedEmpresa ? { colaborador: { empresaId: scopedEmpresa } } : {}),
            },
            include: {
              colaborador: { select: { id: true, nome: true } },
              epi: { select: { nome: true, ca: true, validadeCA: true } },
            },
            take: 100,
          })
          .catch(() => []),
      ]);

      empresas = e;
      colaboradores = c;
      pgrs = p;
      asosPendentes = a;
      clinicas = cl;
      pcmso = pc;
      avisos = calcularAvisosAniversario(listaColab, ANTECEDENCIA_DIAS);

      for (const t of treinamentos as Array<{
        dataValidade: Date | null;
        colaborador: { id: string; nome: string };
        treinamento: { titulo: string };
      }>) {
        if (!t.dataValidade) continue;
        const d = diasAte(t.dataValidade);
        alertas.push({
          tipo: "treinamento",
          titulo: t.treinamento.titulo,
          pessoa: t.colaborador.nome,
          href: `/colaboradores/${t.colaborador.id}`,
          dias: d,
          severidade: severidadePorDias(d),
        });
      }
      for (const aso of asos as Array<{
        dataValidade: Date | null;
        colaborador: { id: string; nome: string };
      }>) {
        if (!aso.dataValidade) continue;
        const d = diasAte(aso.dataValidade);
        alertas.push({
          tipo: "aso",
          titulo: "ASO",
          pessoa: aso.colaborador.nome,
          href: `/colaboradores/${aso.colaborador.id}`,
          dias: d,
          severidade: severidadePorDias(d),
        });
      }
      for (const ep of epis as Array<{
        colaborador: { id: string; nome: string };
        epi: { nome: string; ca: string | null; validadeCA: Date | null };
      }>) {
        if (!ep.epi.validadeCA) continue;
        const d = diasAte(ep.epi.validadeCA);
        if (d > JANELA_DIAS) continue;
        alertas.push({
          tipo: "ca",
          titulo: `CA ${ep.epi.ca || "—"} · ${ep.epi.nome}`,
          pessoa: ep.colaborador.nome,
          href: `/colaboradores/${ep.colaborador.id}`,
          dias: d,
          severidade: severidadePorDias(d),
        });
      }
      alertas.sort((x, y) => x.dias - y.dias);
    } catch {
      dbOk = false;
      dbMessage = "Erro ao carregar indicadores.";
    }
  }

  const hoje = avisos.filter((a) => a.dias === 0);
  const stats = [
    {
      label: "Empresas",
      value: dbOk ? empresas : "—",
      icon: Building2,
      href: "/empresas",
      color: "text-safety-green",
    },
    {
      label: "Colaboradores",
      value: dbOk ? colaboradores : "—",
      icon: Users,
      href: "/colaboradores",
      color: "text-safety-blue",
    },
    {
      label: "PGRs ativos",
      value: dbOk ? pgrs : "—",
      icon: FileText,
      href: "/pgr",
      color: "text-sgs-700",
    },
    {
      label: "Exames pendentes",
      value: dbOk ? asosPendentes : "—",
      icon: ClipboardList,
      href: "/exames",
      color: asosPendentes > 0 ? "text-safety-orange" : "text-slate-600",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-sgs-900">
          Olá{session?.user?.name ? `, ${session.user.name.split(" ")[0]}` : ""}
        </h1>
        <p className="text-slate-500 mt-1">Visão geral da gestão de Segurança do Trabalho</p>
      </div>

      <DashboardOnboarding />

      {!dbOk && (
        <div className="rounded-lg border border-safety-red-border bg-safety-red-soft px-4 py-3 text-sm text-safety-red">
          Banco de dados: {dbMessage || "indisponível"}. Verifique as variáveis de ambiente no Vercel.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.href + stat.label} href={stat.href}>
            <Card className="hover:border-sgs-300 transition-colors h-full">
              <CardContent className="pt-5 flex items-center gap-4">
                <div className={cn("rounded-lg bg-sgs-50 p-3", stat.color)}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-sgs-900">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {dbOk && alertas.length > 0 && (
        <Card className="border-safety-orange-border">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertTriangle className="w-5 h-5 text-safety-orange" />
              Vencimentos (próximos {JANELA_DIAS} dias)
            </CardTitle>
            <CardDescription>ASO, treinamentos e validade de CA</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {alertas.slice(0, 12).map((al, i) => (
              <Link
                key={i}
                href={al.href}
                className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-sgs-50"
              >
                <span className="min-w-0 truncate">
                  <strong>{al.titulo}</strong> · {al.pessoa}
                </span>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold",
                    al.severidade === "critico"
                      ? "bg-safety-red text-white"
                      : al.severidade === "urgente"
                        ? "bg-safety-orange text-white"
                        : "bg-slate-100 text-slate-700"
                  )}
                >
                  {labelDias(al.dias)}
                </span>
              </Link>
            ))}
          </CardContent>
        </Card>
      )}

      {dbOk && alertas.length === 0 && (
        <div className="rounded-lg border border-safety-green-border bg-safety-green-soft px-4 py-3 text-sm text-safety-green">
          Nenhum vencimento de ASO, treinamento ou CA nos próximos {JANELA_DIAS} dias.
        </div>
      )}

      {dbOk && avisos.length > 0 && (
        <Card
          className={cn(
            "overflow-hidden border-2",
            hoje.length > 0
              ? "border-pink-400 bg-gradient-to-br from-pink-50 via-amber-50 to-white shadow-md"
              : "border-violet-200 bg-gradient-to-br from-violet-50 to-white"
          )}
        >
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-pink-500 text-white shadow">
                <Cake className="w-5 h-5" />
              </span>
              Aniversários
              {hoje.length > 0 && (
                <span className="ml-1 rounded-full bg-pink-500 px-2.5 py-0.5 text-xs font-bold text-white animate-pulse">
                  {hoje.length} hoje!
                </span>
              )}
            </CardTitle>
            <CardDescription>
              Idade e tempo de empresa — até {ANTECEDENCIA_DIAS} dias de antecedência
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {avisos.slice(0, 10).map((av, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-2 rounded-lg border bg-white/80 px-3 py-2 text-sm"
              >
                <span className="min-w-0 truncate">
                  <strong>{av.nome}</strong>
                  {av.empresa ? ` · ${av.empresa}` : ""}
                  {av.tipo === "idade" && av.anos != null ? ` · ${av.anos} anos` : ""}
                  {av.tipo === "empresa" && av.anos != null ? ` · ${av.anos} anos na empresa` : ""}
                </span>
                <span className="shrink-0 text-xs font-semibold text-violet-700">
                  {labelAntecedencia(av.dias)}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CheckCircle2 className="w-5 h-5 text-sgs-600" />
              Resumo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
              <span className="flex items-center gap-2 text-slate-600">
                <Hospital className="w-4 h-4" /> Clínicas cadastradas
              </span>
              <strong>{dbOk ? clinicas : "—"}</strong>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
              <span className="flex items-center gap-2 text-slate-600">
                <Stethoscope className="w-4 h-4" /> PCMSOs ativos
              </span>
              <strong>{dbOk ? pcmso : "—"}</strong>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
              <span className="flex items-center gap-2 text-slate-600">
                <Clock className="w-4 h-4" /> Exames aguardando ASO
              </span>
              <strong className={asosPendentes > 0 ? "text-amber-700" : ""}>
                {dbOk ? asosPendentes : "—"}
              </strong>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CheckCircle2 className="w-5 h-5 text-sgs-600" />
              Ações rápidas
            </CardTitle>
            <CardDescription>Atalhos para as principais tarefas</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {[
                { href: "/empresas/nova", label: "Nova empresa" },
                { href: "/colaboradores/novo", label: "Novo colaborador" },
                { href: "/inventario", label: "Inventário de riscos" },
                { href: "/pgr/novo", label: "Criar PGR" },
                { href: "/exames/nova", label: "Solicitar exame" },
                { href: "/epi/entrega", label: "Entrega de EPI" },
                { href: "/usuarios", label: "Usuários / Encarregado" },
                { href: "/treinamentos", label: "Treinamentos" },
              ].map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="flex items-center justify-center rounded-lg border border-dashed border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-sgs-50 hover:border-sgs-300 hover:text-sgs-800 transition"
                >
                  {action.label}
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
