import { signInWithEmail } from "./actions";

export const metadata = { title: "Ingresar" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; sent?: string; error?: string }>;
}) {
  const { next = "/", sent, error } = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form action={signInWithEmail} className="w-full max-w-sm space-y-4 rounded-2xl border border-border p-8">
        <h1 className="text-2xl font-bold tracking-tight">MERKCP</h1>
        <p className="text-sm text-muted">Ingresa con tu correo. Te enviaremos un enlace mágico.</p>
        <input type="hidden" name="next" value={next} />
        <input
          name="email"
          type="email"
          required
          placeholder="tu@empresa.com"
          className="w-full rounded-lg border border-border bg-transparent px-3 py-2"
        />
        <button className="w-full rounded-lg bg-brand px-3 py-2 font-medium text-white">Enviar enlace</button>
        {sent && <p className="text-sm text-green-600">Revisa tu correo para continuar.</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>
    </main>
  );
}
