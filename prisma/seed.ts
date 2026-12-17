import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
if (process.env.NODE_ENV === "production") throw new Error("Seed só em desenvolvimento");
const db = new PrismaClient();
const passwordHash = await bcrypt.hash("demo12345", 12);
const user = (email: string) => db.user.upsert({ where: { email }, update: {}, create: { email, passwordHash } });
const atendente = await user("atendente@demo.local");
for (const [name, email, item] of [["Oficina Aurora", "dono1@demo.local", "Bicicleta aro 29"], ["TecnoFix", "dono2@demo.local", "Notebook 14 polegadas"]] as const) {
  const c = await db.company.upsert({ where: { name }, update: {}, create: { name, nextNumber: 2,
    stages: { create: ["Recebido", "Em avaliação", "Aguardando aprovação", "Em andamento", "Pronto", "Entregue"].map((n, position) => ({ name: n, position })) } }, include: { stages: true } });
  const owner = await user(email);
  const links = [[owner.id, "OWNER"]];
  if (name === "Oficina Aurora") links.push([atendente.id, "ATTENDANT"]);
  for (const [userId, role] of links)
    await db.membership.upsert({ where: { userId_companyId: { userId, companyId: c.id } }, update: {}, create: { userId, companyId: c.id, role } });
  await db.order.upsert({ where: { companyId_number: { companyId: c.id, number: 1 } }, update: {},
    create: { companyId: c.id, number: 1, item, description: "Exemplo", stageId: c.stages.find((s) => s.position === 0)!.id, token: randomBytes(24).toString("base64url") } });
}
await db.$disconnect();
