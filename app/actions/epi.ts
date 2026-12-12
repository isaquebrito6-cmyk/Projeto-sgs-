"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser, assertEmpresaAccess, empresaIdFilter } from "@/lib/tenant";

export type EPIFormData = {
  empresaId: string;
  nome: string;
  ca?: string;
  tipo?: string;
  fabricante?: string;
  validadeCA?: string;
  estoque?: number;
  observacoes?: string;
};

export type EntregaEPIData = {
  empresaId: string;
  epiId: string;
  colaboradorId: string;
  quantidade?: number;
  dataEntrega?: string;
  observacoes?: string;
};

function assertPodeGerenciarCatalogo(user: { role: string }) {
  if (user.role === "ENCARGADO") {
    throw new Error("Encarregado não gerencia o catálogo de EPI. Use Entrega de EPI.");
  }
}

export async function listEPIs(empresaId?: string) {
  const user = await requireUser();
  const scoped = empresaIdFilter(user);
  const filter = scoped || empresaId;

  return prisma.ePI.findMany({
    where: {
      ativo: true,
      ...(filter ? { empresaId: filter } : {}),
    },
    orderBy: { nome: "asc" },
    include: {
      empresa: { select: { id: true, razaoSocial: true, nomeFantasia: true } },
      _count: { select: { entregas: true } },
    },
  });
}

export async function listEntregasEPI(empresaId?: string) {
  const user = await requireUser();
  const scoped = empresaIdFilter(user);
  const filter = scoped || empresaId;

  return prisma.entregaEPI.findMany({
    where: filter ? { empresaId: filter } : undefined,
    orderBy: { dataEntrega: "desc" },
    take: 100,
    include: {
      epi: { select: { id: true, nome: true, ca: true } },
      colaborador: { select: { id: true, nome: true } },
      empresa: { select: { nomeFantasia: true, razaoSocial: true } },
    },
  });
}

export async function createEPI(data: EPIFormData) {
  try {
    const user = await requireUser();
    assertPodeGerenciarCatalogo(user);
    assertEmpresaAccess(user, data.empresaId);
    if (!data.nome.trim()) return { error: "Nome do EPI obrigatório." };

    const epi = await prisma.ePI.create({
      data: {
        empresaId: data.empresaId,
        nome: data.nome.trim(),
        ca: data.ca?.trim() || null,
        tipo: data.tipo?.trim() || null,
        fabricante: data.fabricante?.trim() || null,
        validadeCA: data.validadeCA ? new Date(data.validadeCA) : null,
        estoque: data.estoque ?? 0,
        observacoes: data.observacoes?.trim() || null,
        ativo: true,
      },
    });

    revalidatePath("/epi");
    return { success: true, id: epi.id };
  } catch (err) {
    console.error("[createEPI]", err);
    return {
      error:
        err instanceof Error
          ? err.message
          : "Erro ao cadastrar EPI. Confira se o banco está atualizado.",
    };
  }
}

export async function updateEPI(id: string, data: EPIFormData) {
  try {
    const user = await requireUser();
    assertPodeGerenciarCatalogo(user);
    const existing = await prisma.ePI.findUnique({ where: { id } });
    if (!existing) return { error: "EPI não encontrado." };
    assertEmpresaAccess(user, existing.empresaId);
    if (!data.nome.trim()) return { error: "Nome do EPI obrigatório." };

    await prisma.ePI.update({
      where: { id },
      data: {
        nome: data.nome.trim(),
        ca: data.ca?.trim() || null,
        tipo: data.tipo?.trim() || null,
        fabricante: data.fabricante?.trim() || null,
        validadeCA: data.validadeCA ? new Date(data.validadeCA) : null,
        estoque: data.estoque ?? existing.estoque,
        observacoes: data.observacoes?.trim() || null,
      },
    });

    revalidatePath("/epi");
    return { success: true };
  } catch (err) {
    console.error("[updateEPI]", err);
    return {
      error:
        err instanceof Error
          ? err.message
          : "Erro ao atualizar EPI. Confira se o banco está atualizado.",
    };
  }
}

export async function desativarEPI(id: string) {
  try {
    const user = await requireUser();
    assertPodeGerenciarCatalogo(user);
    const existing = await prisma.ePI.findUnique({ where: { id } });
    if (!existing) return { error: "EPI não encontrado." };
    assertEmpresaAccess(user, existing.empresaId);

    await prisma.ePI.update({
      where: { id },
      data: { ativo: false },
    });

    revalidatePath("/epi");
    return { success: true };
  } catch (err) {
    console.error("[desativarEPI]", err);
    return {
      error:
        err instanceof Error
          ? err.message
          : "Erro ao excluir EPI. Confira se o campo 'ativo' existe no banco.",
    };
  }
}

export async function registrarEntregaEPI(data: EntregaEPIData) {
  try {
    const user = await requireUser();
    assertEmpresaAccess(user, data.empresaId);

    const epi = await prisma.ePI.findUnique({ where: { id: data.epiId } });
    if (!epi || epi.empresaId !== data.empresaId) {
      return { error: "EPI não encontrado." };
    }

    const qtd = data.quantidade && data.quantidade > 0 ? data.quantidade : 1;

    await prisma.$transaction([
      prisma.entregaEPI.create({
        data: {
          empresaId: data.empresaId,
          epiId: data.epiId,
          colaboradorId: data.colaboradorId,
          quantidade: qtd,
          dataEntrega: data.dataEntrega ? new Date(data.dataEntrega) : new Date(),
          observacoes: data.observacoes?.trim() || null,
        },
      }),
      prisma.ePI.update({
        where: { id: data.epiId },
        data: { estoque: Math.max(0, epi.estoque - qtd) },
      }),
    ]);

    revalidatePath("/epi");
    revalidatePath("/epi/entrega");
    return { success: true };
  } catch (err) {
    console.error("[registrarEntregaEPI]", err);
    return {
      error:
        err instanceof Error ? err.message : "Erro ao registrar entrega de EPI.",
    };
  }
}
