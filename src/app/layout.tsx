import "./globals.css";
export const metadata = { title: "Servitech" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body><main className="mx-auto max-w-3xl p-4">{children}</main></body></html>;
}
