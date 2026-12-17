import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { db } from "./db";
const hash = (t: string) => createHash("sha256").update(t).digest("hex");
export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + 7 * 864e5);
  await db.session.create({ data: { userId, expiresAt, tokenHash: hash(token) } });
  (await cookies()).set("session", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", expires: expiresAt, path: "/" });
}
export async function endSession() {
  const jar = await cookies();
  const t = jar.get("session")?.value;
  if (t) await db.session.deleteMany({ where: { tokenHash: hash(t) } });
  jar.delete("session");
}
/** Sessão + vínculo. Sem companyId, usa a primeira empresa do usuário. */
export async function requireMember(companyId?: string) {
  const t = (await cookies()).get("session")?.value;
  const s = t ? await db.session.findUnique({ where: { tokenHash: hash(t) }, include: { user: { include: { memberships: { include: { company: true } } } } } }) : null;
  if (!s || s.expiresAt < new Date()) redirect("/login");
  const all = s.user.memberships;
  const current = companyId ? all.find((m) => m.companyId === companyId) : all[0];
  if (!current) notFound();
  return { current, all };
}
