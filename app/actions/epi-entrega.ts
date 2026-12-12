"use server";

import { prisma } from "@/lib/prisma";
import { requireUser, assertEmpresaAccess, empresaIdFilter } from "@/lib/tenant";
import { decodeColaboradorQr } from "@/lib/qr-colaborador";
import { revalidatePath } from "next/cache";

/** Busca colaborador por QR (SGSCOL:id), id, CPF ou trecho do nome — escopo da empresa do usuário. */
export async function buscarColaboradorEntrega(raw: string) {
  const user = await requireUser();
  const scoped = empresaIdFilter(user);
  const q = raw.trim();
  if (!q) return { error: "Informe o QR, CPF ou nome." };

  const idFromQr = decodeColaboradorQr(q);
  const cpfDigits = q.replace(/\D/g, "");

  const whereBase: Record<string, unknown> = {
    ativo: true,
    ...(scoped ? { empresaId: scoped } : {}),
  };

  let colab = null;

  if (idFromQr) {
    colab = await prisma.colaborador.findFirst({
      where: { ...whereBase, id: idFromQr },
      include: {
        empresa: { select: { id: true, razaoSocial: true, nomeFantasia: true } },
        setor: { select: { nome: true } },
        funcao: { select: { nome: true } },
      },
    });
  }

  if (!colab && cpfDigits.length >= 11) {
    colab = await prisma.colaborador.findFirst({
      where: { ...whereBase, cpf: cpfDigits.slice(0, 11) },
      include: {
        empresa: { select: { id: true, razaoSocial: true, nomeFantasia: true } },
        setor: { select: { nome: true } },
        funcao: { select: { nome: true } },
      },
    });
  }

  if (!colab && q.length >= 2) {
    colab = await prisma.colaborador.findFirst({
      where: {
        ...whereBase,
        nome: { contains: q, mode: "insensitive" },
      },
      include: {
        empresa: { select: { id: true, razaoSocial: true, nomeFantasia: true } },
        setor: { select: { nome: true } },
        funcao: { select: { nome: true } },
      },
      orderBy: { nome: "asc" },
    });
  }

  if (!colab) return { error: "Colaborador não encontrado nesta empresa." };
  assertEmpresaAccess(user, colab.empresaId);

  return {
    success: true as const,
    colaborador: {
      id: colab.id,
      nome: colab.nome,
      cpf: colab.cpf,
      fotoUrl: colab.fotoUrl,
      empresaId: colab.empresaId,
      empresaLabel: colab.empresa.nomeFantasia || colab.empresa.razaoSocial,
      setor: colab.setor?.nome || null,
      funcao: colab.funcao?.nome || null,
    },
  };
}

export async function listEPIsParaEntrega(empresaId: string) {
  const user = await requireUser();
  assertEmpresaAccess(user, empresaId);

  return prisma.ePI.findMany({
    where: { empresaId, ativo: true },
    orderBy: { nome: "asc" },
    select: {
      id: true,
      nome: true,
      ca: true,
      estoque: true,
      tipo: true,
    },
  });
}

export async function registrarEntregaRapida(data: {
  empresaId: string;
  epiId: string;
  colaboradorId: string;
  quantidade?: number;
  observacoes?: string;
}) {
  const user = await requireUser();
  assertEmpresaAccess(user, data.empresaId);

  if (user.role !== "ADMIN" && user.role !== "EMPRESA" && user.role !== "ENCARGADO") {
    return { error: "Sem permissão para registrar entrega." };
  }

  const epi = await prisma.ePI.findUnique({ where: { id: data.epiId } });
  if (!epi || epi.empresaId !== data.empresaId || !epi.ativo) {
    return { error: "EPI não encontrado ou inativo." };
  }

  const colab = await prisma.colaborador.findUnique({ where: { id: data.colaboradorId } });
  if (!colab || colab.empresaId !== data.empresaId || !colab.ativo) {
    return { error: "Colaborador inválido." };
  }

  const qtd = data.quantidade && data.quantidade > 0 ? data.quantidade : 1;

  await prisma.$transaction([
    prisma.entregaEPI.create({
      data: {
        empresaId: data.empresaId,
        epiId: data.epiId,
        colaboradorId: data.colaboradorId,
        quantidade: qtd,
        dataEntrega: new Date(),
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
}
