import { notFound } from "next/navigation";
import Script from "next/script";
import { createAdminClient } from "@/lib/supabase/admin";
import { LandingBlocks } from "@/components/landing/blocks";

// Landing pública: /p/<cliente>/<slug>. (Dominios propios: resolver custom_domain en middleware — siguiente fase)
export const revalidate = 60;

async function load(ws: string, slug: string) {
  const admin = createAdminClient();
  const { data: workspace } = await admin.from("workspaces").select("id, name").eq("slug", ws).maybeSingle();
  if (!workspace) return null;
  const { data: page } = await admin.from("landing_pages").select("*")
    .eq("workspace_id", workspace.id).eq("slug", slug).eq("status", "published").maybeSingle();
  return page ? { workspace, page } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ workspace: string; slug: string }> }) {
  const { workspace, slug } = await params;
  const data = await load(workspace, slug);
  const seo = (data?.page.seo ?? {}) as { title?: string; description?: string };
  return { title: seo.title ?? data?.page.title, description: seo.description };
}

export default async function PublicLanding({ params }: { params: Promise<{ workspace: string; slug: string }> }) {
  const { workspace, slug } = await params;
  const data = await load(workspace, slug);
  if (!data) notFound();
  const blocks = ((data.page.content as { blocks?: unknown[] })?.blocks ?? []) as never[];

  return (
    <main>
      <LandingBlocks blocks={blocks} landingId={data.page.id} />
      {/* Tracking de primera parte → /api/track (alimenta la analítica del cliente) */}
      <Script id="merkcp-track" strategy="afterInteractive">{`
        (function(){
          var k='mk_aid', a=localStorage.getItem(k)||crypto.randomUUID(); localStorage.setItem(k,a);
          var s=sessionStorage.getItem('mk_sid')||crypto.randomUUID(); sessionStorage.setItem('mk_sid',s);
          var q=new URLSearchParams(location.search);
          navigator.sendBeacon('/api/track', JSON.stringify({
            landing_id:'${data.page.id}', event_name:'page_view', anonymous_id:a, session_id:s,
            url:location.href, referrer:document.referrer,
            utm_source:q.get('utm_source'), utm_medium:q.get('utm_medium'), utm_campaign:q.get('utm_campaign'),
            utm_content:q.get('utm_content'), utm_term:q.get('utm_term')
          }));
        })();
      `}</Script>
    </main>
  );
}
