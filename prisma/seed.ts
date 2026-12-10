import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = process.env.BOOTSTRAP_PASSWORD || "Admin@SGS2026";
  const passwordHash = await bcrypt.hash(password, 12);

  const adminPrincipal = await prisma.user.upsert({
    where: { email: "isaquebrito6@gmail.com" },
    update: {
      name: "Isaque Brito",
      passwordHash,
      role: "ADMIN",
    },
    create: {
      email: "isaquebrito6@gmail.com",
      name: "Isaque Brito",
      passwordHash,
      role: "ADMIN",
    },
  });

  const adminDemo = await prisma.user.upsert({
    where: { email: "admin@sgs.local" },
    update: {
      passwordHash,
      role: "ADMIN",
    },
    create: {
      email: "admin@sgs.local",
      name: "Administrador SGS",
      passwordHash,
      role: "ADMIN",
    },
  });

  console.log("Seed OK — admin principal:", adminPrincipal.email);
  console.log("Seed OK — admin demo:", adminDemo.email);
  if (process.env.BOOTSTRAP_PASSWORD) {
    console.log("Senha definida via BOOTSTRAP_PASSWORD (não exibida).");
  } else {
    console.log("Senha padrão de bootstrap em uso (altere após o primeiro acesso).");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
