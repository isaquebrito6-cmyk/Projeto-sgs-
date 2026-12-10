import { OnboardingChecklist } from "@/components/onboarding-checklist";
import { prisma } from "@/lib/prisma";
import { requireUser, empresaIdFilter } from "@/lib/tenant";

export async function DashboardOnboarding() {
  try {
    const user = await requireUser();
    const scoped = empresaIdFilter(user);
    const empresaWhere = scoped ? { ativo: true as const, id: scoped } : { ativo: true as const };
    const colabWhere = scoped
      ? { ativo: true as const, empresaId: scoped }
      : { ativo: true as const };

    const [empresas, colaboradores, pgrs, pcmso] = await Promise.all([
      prisma.empresa.count({ where: empresaWhere }),
      prisma.colaborador.count({ where: colabWhere }),
      prisma.pGR.count({
        where: {
          status: { not: "VENCIDO" },
          ...(scoped ? { empresaId: scoped } : {}),
        },
      }),
      prisma.pCMSO.count({
        where: {
          status: { not: "VENCIDO" },
          ...(scoped ? { empresaId: scoped } : {}),
        },
      }),
    ]);

    const steps = [
      {
        id: "emp",
        label: "Cadastrar empresa (CNPJ, CNAE, grau de risco)",
        href: "/empresas/nova",
        done: empresas > 0,
      },
      {
        id: "col",
        label: "Cadastrar colaboradores",
        href: "/colaboradores/novo",
        done: colaboradores > 0,
      },
      {
        id: "inv",
        label: "Preencher inventário de riscos",
        href: "/inventario",
        done: pgrs > 0,
      },
      {
        id: "pgr",
        label: "Gerar / revisar PGR",
        href: "/pgr",
        done: pgrs > 0,
      },
      {
        id: "pcmso",
        label: "Gerar PCMSO",
        href: "/pcmso",
        done: pcmso > 0,
      },
    ];

    return <OnboardingChecklist steps={steps} />;
  } catch {
    return null;
  }
}
