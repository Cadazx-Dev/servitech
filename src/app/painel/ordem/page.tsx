import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireMember } from "@/lib/auth";
import { saveOrder } from "../actions";
import { Share } from "./share";
export const metadata = { title: "Ordem de serviço | Servitech" };
export default async function Ordem({ searchParams }: { searchParams: Promise<{ empresa?: string; id?: string; salvo?: string }> }) {
  const { empresa, id, salvo } = await searchParams;
  const { current } = await requireMember(empresa);
  const companyId = current.companyId;
  const o = id ? await db.order.findFirst({ where: { id, companyId } }) : null;
  if (id && !o) notFound();
  const stages = await db.stage.findMany({ where: { companyId, OR: [{ active: true }, { id: o?.stageId ?? "" }] }, orderBy: { position: "asc" } });
  return <div className="space-y-4">
    <Link className="underline" href={`/painel?empresa=${companyId}`}>Voltar ao painel</Link>
    <h1 className="text-2xl font-bold">{o ? `Ordem #${o.number}` : "Nova ordem de serviço"}</h1>
    {salvo && <p role="status" className="text-teal-800">Ordem salva.</p>}
    {o && <Share url={new URL(`/acompanhar/${o.token}`, process.env.APP_URL).href} />}
    <form key={o?.updatedAt.getTime()} action={saveOrder} className="space-y-3">
      <input type="hidden" name="empresa" value={companyId} /><input type="hidden" name="id" value={o?.id ?? ""} />
      <label>Etapa<select name="stageId" defaultValue={o?.stageId}>{stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <label>Item ou equipamento<input name="item" required defaultValue={o?.item} /></label>
      <label>Descrição interna<textarea name="description" defaultValue={o?.description} /></label>
      <label>Previsão de entrega<input type="date" name="dueDate" defaultValue={o?.dueDate?.toISOString().slice(0, 10)} /></label>
      <label>Recado público<textarea name="publicNote" defaultValue={o?.publicNote ?? ""} /></label>
      <button>Salvar ordem</button>
    </form>
  </div>;
}
