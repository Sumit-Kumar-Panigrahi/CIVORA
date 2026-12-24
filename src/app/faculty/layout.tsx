import { WorkspaceShell } from "@/components/shared/workspace-shell";
import { guardWorkspaceRoute } from "@/lib/auth/workspace-guard";
import { getWorkspaceNav } from "@/lib/workspace-nav";

export default async function FacultyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await guardWorkspaceRoute(["faculty"]);

  return (
    <WorkspaceShell
      roleLabel="Faculty"
      institutionName={ctx.institutionName}
      isDemo={ctx.isDemoInstitution}
      navItems={getWorkspaceNav("faculty")}
      userDisplayName={ctx.fullName}
      showSignOut
    >
      {children}
    </WorkspaceShell>
  );
}
