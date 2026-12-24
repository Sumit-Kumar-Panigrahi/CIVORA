import { WorkspaceShell } from "@/components/shared/workspace-shell";
import { guardWorkspaceRoute } from "@/lib/auth/workspace-guard";
import { getWorkspaceNav } from "@/lib/workspace-nav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await guardWorkspaceRoute(["admin"]);

  return (
    <WorkspaceShell
      roleLabel="Administrator"
      institutionName={ctx.institutionName}
      isDemo={ctx.isDemoInstitution}
      navItems={getWorkspaceNav("admin")}
      userDisplayName={ctx.fullName}
      showSignOut
    >
      {children}
    </WorkspaceShell>
  );
}
