import { UsersManager } from "@/components/admin/users-manager";
import { PageHeader } from "@/components/shared/page-header";
import { guardWorkspaceRoute } from "@/lib/auth/workspace-guard";
import { listInstitutionMemberships } from "@/lib/services/membership.service";

export default async function AdminUsersPage() {
  const ctx = await guardWorkspaceRoute(["admin"]);
  const memberships = await listInstitutionMemberships(ctx);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users & Invitations"
        description="Approve pending registrations, manage institutional roles, and invite maintenance or administrative staff."
      />
      <UsersManager
        initialMemberships={memberships.map((m) => ({
          id: m._id.toHexString(),
          userEmail: m.userEmail,
          userFullName: m.userFullName,
          role: m.role,
          status: m.status,
          createdAt: m.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
