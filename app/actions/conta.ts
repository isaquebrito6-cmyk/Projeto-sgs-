"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/tenant";

export async function alterarSenha(data: {
  senhaAtual: string;
  novaSenha: string;
  confirmar: string;
}) {
  const user = await requireUser();

  if (!data.senhaAtual || !data.novaSenha) {
    return { error: "Preencha todos os campos." };
  }
  if (data.novaSenha.length < 8) {
    return { error: "A nova senha deve ter no mínimo 8 caracteres." };
  }
  if (data.novaSenha !== data.confirmar) {
    return { error: "A confirmação não confere com a nova senha." };
  }
  if (data.novaSenha === data.senhaAtual) {
    return { error: "A nova senha deve ser diferente da atual." };
  }

  const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
  if (!dbUser?.passwordHash) {
    return { error: "Conta sem senha cadastrada. Contate o administrador." };
  }

  const ok = await bcrypt.compare(data.senhaAtual, dbUser.passwordHash);
  if (!ok) return { error: "Senha atual incorreta." };

  const passwordHash = await bcrypt.hash(data.novaSenha, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  return { success: true };
}
