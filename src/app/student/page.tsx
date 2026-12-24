import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { guardWorkspaceRoute } from "@/lib/auth/workspace-guard";

export default async function StudentDashboardPage() {
  const ctx = await guardWorkspaceRoute(["student"]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${ctx.fullName}`}
        description={`Student operations workspace for ${ctx.institutionName}.`}
        actions={
          <Button variant="primary" asChild>
            <Link href="/student/directory">Browse Campus Directory</Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Active Role"
          value="Student"
          helperText="Verified institutional membership"
        />
        <StatCard
          label="Complaints Module"
          value="Phase 6"
          helperText="Issue reporting activates in Phase 6"
        />
        <StatCard
          label="Facility Bookings"
          value="Phase 8"
          helperText="Student-bookable rooms ready in directory"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Available Now</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-[#52635D]">
          Explore verified campus buildings, floors, rooms, and bookable
          facilities in your institution&apos;s{" "}
          <Link href="/student/directory" className="font-medium text-[#145C45] hover:underline">
            Campus Directory
          </Link>
          .
        </CardContent>
      </Card>
    </div>
  );
}
