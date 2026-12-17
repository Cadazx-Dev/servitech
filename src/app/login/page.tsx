import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
export const metadata = { title: "Entrar | Servitech" };
async function login(f: FormData) {
  "use server";
  const user = await db.user.findUnique({ where: { email: String(f.get("email")).trim().toLowerCase() } });
  if (!user || !(await bcrypt.compare(String(f.get("password")), user.passwordHash))) redirect("/login?erro=1");
  await createSession(user.id);
  redirect("/painel");
}
export default async function Login({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  return <form action={login} className="mx-auto mt-16 max-w-sm space-y-4">
    <h1 className="text-3xl font-bold">Servitech</h1>
    {(await searchParams).erro && <p role="alert" className="text-red-700">E-mail ou senha incorretos.</p>}
    <label>E-mail<input name="email" type="email" required /></label>
    <label>Senha<input name="password" type="password" required /></label>
    <button>Entrar</button>
  </form>;
}
