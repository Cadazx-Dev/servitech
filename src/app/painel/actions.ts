"use server";
import { randomBytes } from "node:crypto";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { endSession, requireMember } from "@/lib/auth";
export async function logout() { await endSession(); redirect("/login"); }
export async function saveOrder(f: FormData) {
  const get = (k: string) => String(f.get(k) ?? "").trim();
  const { current } = await requireMember(get("empresa") || "-");
  const companyId = current.companyId, id = get("id"), item = get("item"), due = get("dueDate");
  const old = id ? await db.order.findFirst({ where: { id, companyId } }) : null;
  if (id && !old) notFound();
  const stage = await db.stage.findFirst({ where: { id: get("stageId"), companyId } });
  if (!item || !stage || (!stage.active && stage.id !== old?.stageId) || (due && !/^\d{4}-\d{2}-\d{2}$/.test(due))) throw new Error("Dados inválidos");
  const data = { item, stageId: stage.id, description: get("description"), publicNote: get("publicNote") || null, dueDate: due ? new Date(due) : null };
  const order = old
    ? await db.order.update({ where: { id: old.id }, data })
    : await db.$transaction(async (tx) => {
        const c = await tx.company.update({ where: { id: companyId }, data: { nextNumber: { increment: 1 } } });
        return tx.order.create({ data: { ...data, companyId, number: c.nextNumber - 1, token: randomBytes(24).toString("base64url") } });
      });
  redirect(`/painel/ordem?empresa=${companyId}&id=${order.id}&salvo=1`);
}
