"use client";
import { useState } from "react";
export function Share({ url }: { url: string }) {
  const [msg, setMsg] = useState("Copiar link");
  const text = `Acompanhe o andamento do seu serviço pelo link da Servitech: ${url}`;
  return <div className="flex flex-wrap gap-2">
    <button type="button" onClick={() => navigator.clipboard.writeText(url).then(() => setMsg("Link copiado"), () => setMsg("Falha ao copiar"))}>{msg}</button>
    <a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(text)}`}>Abrir WhatsApp</a>
    <p className="w-full break-all text-sm">{url}</p>
  </div>;
}
