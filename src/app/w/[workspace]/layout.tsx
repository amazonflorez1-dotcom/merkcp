import { Sidebar } from "@/components/sidebar";
import { getWorkspace } from "@/lib/workspace";

export default async function WorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ workspace: string }>;
}) {
  const { workspace: slug } = await params;
  const { workspace, isStaff } = await getWorkspace(slug);
  return (
    <div className="flex min-h-screen">
      <Sidebar slug={workspace.slug} name={workspace.name} isStaff={isStaff} />
      <main className="flex-1 overflow-x-hidden p-8">{children}</main>
    </div>
  );
}
