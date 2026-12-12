"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser, isAdmin } from "@/lib/tenant";

export async function listUsuariosEmpresa() {
  const user = await requireUser();

  if (isAdmin(user)) {
    return prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        empresaId: true,
        createdAt: true,
        empresa: { select: { nomeFantasia: true, razaoSocial: true } },
      },
    });
  }

  if (user.role === "EMPRESA" && user.empresaId) {
    return prisma.user.findMany({
      where: { empresaId: user.empresaId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        empresaId: true,
        createdAt: true,
        empresa: { select: { nomeFantasia: true, razaoSocial: true } },
      },
    });
  }

  return [];
}

export async function criarUsuario(data: {
  name: string;
  email: string;
  password: string;
  role: Role;
  empresaId: string;
}) {
  const user = await requireUser();
  const role = data.role;

  if (role !== "ENCARGADO" && role !== "EMPRESA") {
    return { error: "Perfil não permitido para criação por este fluxo." };
  }

  if (!isAdmin(user)) {
    if (user.role !== "EMPRESA" || !user.empresaId) {
      return { error: "Sem permissão para criar usuários." };
    }
    if (data.empresaId !== user.empresaId) {
      return { error: "Só é possível criar usuários da própria empresa." };
    }
    if (role !== "ENCARGADO") {
      return { error: "Empresa só pode criar usuários Encarregado / Líder." };
    }
  } else {
    if (!data.empresaId) return { error: "Selecione a empresa." };
  }

  const email = data.email.trim().toLowerCase();
  if (!email || !data.password || data.password.length < 6) {
    return { error: "E-mail e senha (mín. 6 caracteres) são obrigatórios." };
  }
  if (!data.name.trim()) {
    return { error: "Nome é obrigatório." };
  }

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return { error: "Já existe usuário com este e-mail." };

  const empresa = await prisma.empresa.findUnique({ where: { id: data.empresaId } });
  if (!empresa || !empresa.ativo) {
    return { error: "Empresa não encontrada ou inativa." };
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  await prisma.user.create({
    data: {
      name: data.name.trim(),
      email,
      passwordHash,
      role,
      empresaId: data.empresaId,
    },
  });

  revalidatePath("/usuarios");
  return { success: true };
}

export async function redefinirSenhaUsuario(userId: string, novaSenha: string) {
  const actor = await requireUser();
  if (novaSenha.length < 6) return { error: "Senha mínima de 6 caracteres." };

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) return { error: "Usuário não encontrado." };

  if (!isAdmin(actor)) {
    if (actor.role !== "EMPRESA" || actor.empresaId !== target.empresaId) {
      return { error: "Sem permissão." };
    }
    if (target.role !== "ENCARGADO") {
      return { error: "Só é possível redefinir senha de Encarregado." };
    }
  }

  const passwordHash = await bcrypt.hash(novaSenha, 12);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  revalidatePath("/usuarios");
  return { success: true };
}
