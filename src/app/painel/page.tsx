import Link from "next/link";
import { db } from "@/lib/db";
import { requireMember } from "@/lib/auth";
import { logout } from "./actions";
export const metadata = { title: "Painel | Servitech" };
export default async function Painel({ searchParams }: { searchParams: Promise<{ empresa?: string; q?: string; etapa?: string }> }) {
  const { empresa, q = "", etapa } = await searchParams;
  const { current, all } = await requireMember(empresa);
  const companyId = current.companyId, n = Number(q.replace("#", ""));
  const stages = await db.stage.findMany({ where: { companyId }, orderBy: { position: "asc" } });
  const orders = await db.order.findMany({ where: { companyId, stageId: etapa || undefined,
    OR: q ? [{ item: { contains: q } }, ...(Number.isInteger(n) && n > 0 && n < 2e9 ? [{ number: n }] : [])] : undefined },
    include: { stage: true }, orderBy: { updatedAt: "desc" } });
  const date = (d: Date, timeZone = "America/Sao_Paulo") => d.toLocaleDateString("pt-BR", { timeZone });
  return <div className="space-y-4">
    <header className="flex justify-between"><h1 className="text-2xl font-bold">Servitech</h1><form action={logout}><button>Sair</button></form></header>
    {all.length > 1 && <nav className="flex gap-3">{all.map((m) => <Link key={m.companyId} className="underline" href={`/painel?empresa=${m.companyId}`}>{m.company.name}</Link>)}</nav>}
    <h2 className="text-xl">{current.company.name}</h2>
    <Link className="btn" href={`/painel/ordem?empresa=${companyId}`}>Nova ordem de serviço</Link>
    <form key={companyId} className="flex flex-col gap-2 sm:flex-row">
      <input type="hidden" name="empresa" value={companyId} />
      <input name="q" defaultValue={q} placeholder="Número ou item" aria-label="Buscar" />
      <select name="etapa" defaultValue={etapa} aria-label="Etapa"><option value="">Todas as etapas</option>{stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
      <button>Filtrar</button>
    </form>
    {!orders.length && <p>Nenhuma ordem encontrada.</p>}
    <ul className="divide-y rounded bg-white">{orders.map((o) => <li key={o.id}><Link className="block p-3" href={`/painel/ordem?empresa=${companyId}&id=${o.id}`}>
      <strong>#{o.number} {o.item}</strong><br />{o.stage.name}. Previsão: {o.dueDate ? date(o.dueDate, "UTC") : "a confirmar"}. Atualizada em {date(o.updatedAt)}.
    </Link></li>)}</ul>
  </div>;
}
