import Link from "next/link";
import { signOut } from "@/app/login/actions";
import { DEMO_MODE } from "@/lib/demo";

const NAV = [
  { href: "", label: "Resumen" },
  { href: "/crm", label: "CRM" },
  { href: "/whatsapp", label: "WhatsApp" },
  { href: "/email", label: "Email marketing" },
  { href: "/landings", label: "Landing pages" },
  { href: "/store", label: "Tienda" },
  { href: "/analytics", label: "Analítica" },
  { href: "/integrations", label: "Conexiones" },
  { href: "/settings", label: "Equipo y ajustes" },
];

export function Sidebar({ slug, name, isStaff }: { slug: string; name: string; isStaff: boolean }) {
  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-border p-4">
      <Link href="/" className="text-lg font-bold tracking-tight">MERKCP</Link>
      <p className="mt-1 truncate text-sm text-muted">{name}</p>
      <nav className="mt-6 flex flex-1 flex-col gap-1 text-sm">
        {NAV.map((n) => (
          <Link key={n.href} href={`/w/${slug}${n.href}`} className="rounded-md px-3 py-2 hover:bg-border/50">
            {n.label}
          </Link>
        ))}
      </nav>
      {isStaff && <Link href="/agency" className="mb-2 rounded-md px-3 py-2 text-sm text-brand hover:bg-border/50">← Todos los clientes</Link>}
      {DEMO_MODE ? (
        <p className="rounded-md bg-amber-500/15 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">Modo demo · sin inicio de sesión</p>
      ) : (
        <form action={signOut}><button className="w-full rounded-md px-3 py-2 text-left text-sm text-muted hover:bg-border/50">Salir</button></form>
      )}
    </aside>
  );
}
