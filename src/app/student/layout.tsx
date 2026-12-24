import { WorkspaceShell } from "@/components/shared/workspace-shell";
import { guardWorkspaceRoute } from "@/lib/auth/workspace-guard";
import { getWorkspaceNav } from "@/lib/workspace-nav";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await guardWorkspaceRoute(["student"]);

  return (
    <WorkspaceShell
      roleLabel="Student"
      institutionName={ctx.institutionName}
      isDemo={ctx.isDemoInstitution}
      navItems={getWorkspaceNav("student")}
      userDisplayName={ctx.fullName}
      showSignOut
    >
      {children}
    </WorkspaceShell>
  );
}
