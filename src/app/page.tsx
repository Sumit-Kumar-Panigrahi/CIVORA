import { Building2, ClipboardCheck, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PublicShell } from "@/components/shared/public-shell";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";

const BRAND_SWATCHES = [
  { name: "Primary Forest Green", hex: "#145C45", textLight: true },
  { name: "Secondary Emerald", hex: "#2F9E72", textLight: true },
  { name: "Soft Blue Accent", hex: "#EAF3FF", textLight: false },
  { name: "Canvas Background", hex: "#F8FAF8", textLight: false },
  { name: "Surface White", hex: "#FFFFFF", textLight: false },
  { name: "Text Charcoal", hex: "#17231F", textLight: true },
];

export default function DesignSystemPreviewPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <PageHeader
          title="Civora Design System & UI Foundation"
          description="Phase 1 brand tokens, typography (Manrope & Inter), reusable primitives, and operational state components."
          actions={<Badge variant="info">Phase 1 Foundation Preview</Badge>}
        />

        <section aria-labelledby="palette-heading" className="space-y-4">
          <h2
            id="palette-heading"
            className="font-display text-lg font-semibold text-[#17231F]"
          >
            Brand Color Palette
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {BRAND_SWATCHES.map((swatch) => (
              <Card key={swatch.hex} className="overflow-hidden">
                <div
                  className="h-16 border-b border-[#DCE5E0]"
                  style={{ backgroundColor: swatch.hex }}
                />
                <CardContent className="p-3">
                  <p className="text-xs font-semibold text-[#17231F]">
                    {swatch.name}
                  </p>
                  <p className="font-mono text-xs text-[#52635D]">
                    {swatch.hex}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section aria-labelledby="kpi-heading" className="space-y-4">
          <h2
            id="kpi-heading"
            className="font-display text-lg font-semibold text-[#17231F]"
          >
            KPI &amp; Status Primitives
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Campus Buildings"
              value="0"
              helperText="Awaiting Phase 5 infrastructure data"
              icon={<Building2 className="h-5 w-5" />}
            />
            <StatCard
              label="Open Work Orders"
              value="0"
              helperText="Awaiting Phase 6 maintenance flow"
              icon={<ClipboardCheck className="h-5 w-5" />}
            />
            <StatCard
              label="AI Triage Pipeline"
              value="Ready"
              helperText="Scheduled for Phase 9"
              icon={<Sparkles className="h-5 w-5" />}
            />
            <StatCard
              label="RLS Security"
              value="Planned"
              helperText="Scheduled for Phase 3"
              icon={<ShieldCheck className="h-5 w-5" />}
            />
          </div>
        </section>

        <section
          aria-labelledby="controls-heading"
          className="grid gap-6 lg:grid-cols-2"
        >
          <Card>
            <CardHeader>
              <CardTitle>Interactive Controls &amp; Badges</CardTitle>
              <CardDescription>
                Buttons, form inputs, and normalized operational status pills.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap gap-2.5">
                <Button variant="primary">Primary Action</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="soft">AI Insight</Button>
                <Button variant="ghost">Ghost</Button>
              </div>

              <div className="flex flex-wrap gap-2">
                <StatusBadge status="available" />
                <StatusBadge status="in_progress" />
                <StatusBadge status="pending_approval" />
                <StatusBadge status="needs_repair" />
                <StatusBadge status="resolved" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sample-facility">Sample Facility Search</Label>
                <Input
                  id="sample-facility"
                  placeholder="Search buildings, classrooms, or labs..."
                />
              </div>
            </CardContent>
          </Card>

          <EmptyState
            title="No Campus Records Yet"
            description="Empty states guide users cleanly when a directory, queue, or booking list has zero records."
            action={<Button variant="outline">Placeholder Action</Button>}
          />
        </section>
      </div>
    </PublicShell>
  );
}
