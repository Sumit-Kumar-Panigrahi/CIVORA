import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { guardWorkspaceRoute } from "@/lib/auth/workspace-guard";
import { COLLECTIONS, getCollection } from "@/lib/db/collections";

export default async function AdminDashboardPage() {
  const ctx = await guardWorkspaceRoute(["admin"]);

  const [buildingsCount, facilitiesCount, membersCount, pendingCount] =
    await Promise.all([
      (await getCollection(COLLECTIONS.BUILDINGS, ctx.dbName)).countDocuments({
        institutionId: ctx.institutionId,
        archivedAt: null,
      }),
      (await getCollection(COLLECTIONS.FACILITIES, ctx.dbName)).countDocuments({
        institutionId: ctx.institutionId,
        archivedAt: null,
      }),
      (
        await getCollection(COLLECTIONS.INSTITUTION_MEMBERSHIPS, ctx.dbName)
      ).countDocuments({
        institutionId: ctx.institutionId,
        status: "active",
      }),
      (
        await getCollection(COLLECTIONS.INSTITUTION_MEMBERSHIPS, ctx.dbName)
      ).countDocuments({
        institutionId: ctx.institutionId,
        status: "pending_approval",
      }),
    ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Institution Administration"
        description={`Operational overview for ${ctx.institutionName}.`}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/admin/users">Manage Users</Link>
            </Button>
            <Button variant="primary" asChild>
              <Link href="/admin/campus">Manage Campus</Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active Buildings" value={buildingsCount} />
        <StatCard label="Registered Facilities" value={facilitiesCount} />
        <StatCard label="Active Members" value={membersCount} />
        <StatCard
          label="Pending Approvals"
          value={pendingCount}
          helperText={pendingCount > 0 ? "Review in Users & Invitations" : "All caught up"}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Phase 3–5 Capabilities Active</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-[#52635D]">
          <p>
            Manage institutional memberships, staff invitations, campuses,
            buildings, floors, rooms, and bookable facilities from the sidebar.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
