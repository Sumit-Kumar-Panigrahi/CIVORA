import { WorkspaceShell } from "@/components/shared/workspace-shell";
import { guardWorkspaceRoute } from "@/lib/auth/workspace-guard";
import { getWorkspaceNav } from "@/lib/workspace-nav";

export default async function MaintenanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await guardWorkspaceRoute(["maintenance"]);

  return (
    <WorkspaceShell
      roleLabel="Maintenance"
      institutionName={ctx.institutionName}
      isDemo={ctx.isDemoInstitution}
      navItems={getWorkspaceNav("maintenance")}
      userDisplayName={ctx.fullName}
      showSignOut
    >
      {children}
    </WorkspaceShell>
  );
}
