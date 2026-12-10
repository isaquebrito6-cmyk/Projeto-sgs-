"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser, assertEmpresaAccess, empresaIdFilter } from "@/lib/tenant";

export type DDSFormData = {
  empresaId: string;
  tema: string;
  dataRealizacao?: string;
  duracaoMinutos?: number;
  local?: string;
  responsavel?: string;
  conteudo?: string;
  observacoes?: string;
  participanteIds?: string[];
};

export async function listDDS(empresaId?: string) {
  const user = await requireUser();
  const scoped = empresaIdFilter(user);
  const filter = scoped || empresaId;

  return prisma.dDS.findMany({
    where: filter ? { empresaId: filter } : undefined,
    orderBy: { dataRealizacao: "desc" },
    include: {
      empresa: { select: { id: true, razaoSocial: true, nomeFantasia: true } },
      _count: { select: { participantes: true } },
    },
  });
}

export async function getDDS(id: string) {
  const user = await requireUser();
  const dds = await prisma.dDS.findUnique({
    where: { id },
    include: {
      empresa: true,
      participantes: {
        include: {
          colaborador: { select: { id: true, nome: true, cpf: true } },
        },
      },
    },
  });
  if (!dds) return null;
  assertEmpresaAccess(user, dds.empresaId);
  return dds;
}

export async function createDDS(data: DDSFormData) {
  const user = await requireUser();
  assertEmpresaAccess(user, data.empresaId);
  if (!data.tema.trim()) return { error: "Tema do DDS obrigatório." };

  const dds = await prisma.dDS.create({
    data: {
      empresaId: data.empresaId,
      tema: data.tema.trim(),
      dataRealizacao: data.dataRealizacao ? new Date(data.dataRealizacao) : new Date(),
      duracaoMinutos: data.duracaoMinutos ?? null,
      local: data.local?.trim() || null,
      responsavel: data.responsavel?.trim() || null,
      conteudo: data.conteudo?.trim() || null,
      observacoes: data.observacoes?.trim() || null,
      participantes: data.participanteIds?.length
        ? {
            create: data.participanteIds.map((colaboradorId) => ({
              colaboradorId,
              presente: true,
            })),
          }
        : undefined,
    },
  });

  revalidatePath("/dds");
  return { success: true, id: dds.id };
}
