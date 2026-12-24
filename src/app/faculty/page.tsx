import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { guardWorkspaceRoute } from "@/lib/auth/workspace-guard";

export default async function FacultyDashboardPage() {
  const ctx = await guardWorkspaceRoute(["faculty"]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${ctx.fullName}`}
        description={`Faculty operations workspace for ${ctx.institutionName}.`}
        actions={
          <Button variant="primary" asChild>
            <Link href="/faculty/directory">Open Resource Directory</Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Active Role"
          value="Faculty"
          helperText="Verified institutional membership"
        />
        <StatCard
          label="Asset & Lab Views"
          value="Phase 7"
          helperText="Department asset allocations in Phase 7"
        />
        <StatCard
          label="Classroom Bookings"
          value="Phase 8"
          helperText="Faculty-bookable facilities indexed"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Resource Readiness</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-[#52635D]">
          Inspect building locations, room capacities, and operational
          conditions in the{" "}
          <Link href="/faculty/directory" className="font-medium text-[#145C45] hover:underline">
            Resource Directory
          </Link>
          .
        </CardContent>
      </Card>
    </div>
  );
}
