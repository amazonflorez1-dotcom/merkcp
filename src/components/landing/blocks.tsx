// Renderizador de bloques de landing pages (contenido en landing_pages.content.blocks)
type Block =
  | { type: "hero"; title: string; subtitle?: string; cta?: string; image?: string }
  | { type: "text"; html?: string; text?: string }
  | { type: "features"; items: { title: string; text: string }[] }
  | { type: "form"; fields: string[]; submitLabel?: string }
  | { type: "product"; productId: string };

const LABELS: Record<string, string> = { first_name: "Nombre", last_name: "Apellido", email: "Email", phone: "WhatsApp", company: "Empresa", message: "Mensaje" };

export function LandingBlocks({ blocks, landingId }: { blocks: Block[]; landingId: string }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.type) {
          case "hero":
            return (
              <section key={i} className="px-6 py-24 text-center">
                <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">{b.title}</h1>
                {b.subtitle && <p className="mx-auto mt-4 max-w-xl text-lg text-muted">{b.subtitle}</p>}
                {b.cta && <a href="#form" className="mt-8 inline-block rounded-full bg-brand px-6 py-3 font-medium text-white">{b.cta}</a>}
              </section>
            );
          case "text":
            return <section key={i} className="mx-auto max-w-2xl px-6 py-12">{b.text}</section>;
          case "features":
            return (
              <section key={i} className="mx-auto grid max-w-5xl gap-6 px-6 py-12 sm:grid-cols-3">
                {b.items.map((f) => <div key={f.title}><h3 className="font-semibold">{f.title}</h3><p className="mt-1 text-muted">{f.text}</p></div>)}
              </section>
            );
          case "form":
            return (
              <section key={i} id="form" className="mx-auto max-w-md px-6 py-12">
                <form action={`/api/forms/${landingId}`} method="post" className="space-y-3">
                  {b.fields.map((f) => (
                    <input key={f} name={f} required={f === "email"} type={f === "email" ? "email" : "text"} placeholder={LABELS[f] ?? f}
                      className="w-full rounded-lg border border-border bg-transparent px-3 py-2" />
                  ))}
                  <button className="w-full rounded-lg bg-brand px-4 py-3 font-medium text-white">{b.submitLabel ?? "Enviar"}</button>
                </form>
              </section>
            );
          default:
            return null;
        }
      })}
    </>
  );
}
