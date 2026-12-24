import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { guardWorkspaceRoute } from "@/lib/auth/workspace-guard";

export default async function MaintenanceDashboardPage() {
  const ctx = await guardWorkspaceRoute(["maintenance"]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Maintenance Operations — ${ctx.fullName}`}
        description={`Field & facility workspace for ${ctx.institutionName}.`}
        actions={
          <Button variant="primary" asChild>
            <Link href="/maintenance/directory">View Facility Directory</Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Active Role"
          value="Maintenance"
          helperText="Provisioned via administrator invite"
        />
        <StatCard
          label="Work Orders"
          value="Phase 6"
          helperText="Assigned repair queue activates in Phase 6"
        />
        <StatCard
          label="Inspections"
          value="Phase 6"
          helperText="Facility & asset checklists in Phase 6"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Facility Condition Access</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-[#52635D]">
          Review building zones, floor plans, and facility condition statuses in
          the{" "}
          <Link href="/maintenance/directory" className="font-medium text-[#145C45] hover:underline">
            Campus Directory
          </Link>
          .
        </CardContent>
      </Card>
    </div>
  );
}
