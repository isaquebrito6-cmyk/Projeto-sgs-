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
    const pgrWhere = {
      status: { not: "VENCIDO" as const },
      ...(scoped ? { empresaId: scoped } : {}),
    };

    const [empresas, colaboradores, pgrs, pcmso, inventarios] = await Promise.all([
      prisma.empresa.count({ where: empresaWhere }),
      prisma.colaborador.count({ where: colabWhere }),
      prisma.pGR.count({ where: pgrWhere }),
      prisma.pCMSO.count({
        where: {
          status: { not: "VENCIDO" },
          ...(scoped ? { empresaId: scoped } : {}),
        },
      }),
      prisma.inventarioRiscoItem.count({
        where: scoped ? { pgr: { empresaId: scoped } } : {},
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
        label: "Cadastrar colaboradores (ou importar lista)",
        href: "/colaboradores/importar",
        done: colaboradores > 0,
      },
      {
        id: "inv",
        label: "Preencher inventário de riscos (NR-1 / NR-9)",
        href: "/inventario",
        done: inventarios > 0,
      },
      {
        id: "pgr",
        label: "Gerar / revisar PGR e plano de ação",
        href: "/pgr",
        done: pgrs > 0,
      },
      {
        id: "pcmso",
        label: "Gerar PCMSO vinculado ao PGR",
        href: "/pcmso",
        done: pcmso > 0,
      },
    ];

    if (steps.every((s) => s.done)) return null;

    return <OnboardingChecklist steps={steps} />;
  } catch {
    return null;
  }
}
