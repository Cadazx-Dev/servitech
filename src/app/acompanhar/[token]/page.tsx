import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export const metadata = { title: "Acompanhe seu serviço | Servitech", robots: { index: false }, referrer: "no-referrer" as const };
export default async function Acompanhar({ params }: { params: Promise<{ token: string }> }) {
  const o = await db.order.findUnique({ where: { token: (await params).token }, select: { number: true, item: true, dueDate: true, updatedAt: true, publicNote: true, stage: { select: { name: true } }, company: { select: { name: true } } } });
  if (!o) return <p role="alert">Este link de acompanhamento é inválido. Peça um novo link à empresa.</p>;
  return <article className="mx-auto max-w-md space-y-4">
    <h1 className="text-2xl font-bold">Acompanhe seu serviço</h1>
    <p>Atendimento por {o.company.name}. Ordem #{o.number}: {o.item}.</p>
    <div className="rounded-lg bg-teal-800 p-5 text-white">
      <p>Etapa atual</p><p className="text-4xl font-bold">{o.stage.name}</p>
      <p className="mt-3 text-lg">{o.dueDate ? `Previsão de entrega: ${o.dueDate.toLocaleDateString("pt-BR", { timeZone: "UTC" })}` : "Previsão a confirmar"}</p>
    </div>
    {o.publicNote && <p className="whitespace-pre-wrap rounded bg-white p-3">{o.publicNote}</p>}
    <p className="text-sm">Última atualização: {o.updatedAt.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}</p>
    <p className="text-sm">Servitech</p>
  </article>;
}
