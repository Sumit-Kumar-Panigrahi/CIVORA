import type { Metadata } from "next";
import {
  Building2,
  ClipboardCheck,
  MoreHorizontal,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PublicShell } from "@/components/shared/public-shell";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";

export const metadata: Metadata = {
  title: "Design System & UI Foundation",
  description:
    "Internal Phase 1 brand tokens, typography, and reusable UI primitives preview.",
  robots: {
    index: false,
    follow: false,
  },
};

const BRAND_SWATCHES = [
  { name: "Primary Forest Green", hex: "#145C45" },
  { name: "Secondary Emerald", hex: "#2F9E72" },
  { name: "Soft Blue Accent", hex: "#EAF3FF" },
  { name: "Canvas Background", hex: "#F8FAF8" },
  { name: "Surface White", hex: "#FFFFFF" },
  { name: "Text Charcoal", hex: "#17231F" },
];

export default function DesignSystemPreviewPage() {
  return (
    <TooltipProvider>
      <PublicShell>
        <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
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
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {BRAND_SWATCHES.map((swatch) => (
                <Card key={swatch.hex} className="overflow-hidden">
                  <div
                    className="h-14 border-b border-[#DCE5E0]"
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
                icon={<Building2 className="h-5 w-5" aria-hidden="true" />}
              />
              <StatCard
                label="Open Work Orders"
                value="0"
                helperText="Awaiting Phase 6 maintenance flow"
                icon={<ClipboardCheck className="h-5 w-5" aria-hidden="true" />}
              />
              <StatCard
                label="AI Triage Pipeline"
                value="Ready"
                helperText="Scheduled for Phase 9"
                icon={<Sparkles className="h-5 w-5" aria-hidden="true" />}
              />
              <StatCard
                label="RLS Security"
                value="Planned"
                helperText="Scheduled for Phase 3"
                icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
              />
            </div>
          </section>

          <section
            aria-labelledby="controls-heading"
            className="grid gap-6 lg:grid-cols-2"
          >
            <Card>
              <CardHeader>
                <CardTitle id="controls-heading">
                  Interactive Controls, Dialog &amp; Menus
                </CardTitle>
                <CardDescription>
                  Buttons, inputs, select, dialog, dropdown menu, and tooltip.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex flex-wrap gap-2.5">
                  <Button variant="primary">Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="soft">AI Insight</Button>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline">Open Dialog</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Confirm Action</DialogTitle>
                        <DialogDescription>
                          Accessible modal dialog with Escape key and focus
                          management.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button variant="primary">Confirm</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label="More actions"
                      >
                        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem>Inspect Details</DropdownMenuItem>
                      <DropdownMenuItem>Assign Team</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="sm">
                        Hover / Focus Tip
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      Civora accessible tooltip preview
                    </TooltipContent>
                  </Tooltip>
                </div>

                <div className="flex flex-wrap gap-2">
                  <StatusBadge status="available" />
                  <StatusBadge status="in_progress" />
                  <StatusBadge status="pending_approval" />
                  <StatusBadge status="needs_repair" />
                  <StatusBadge status="resolved" />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="sample-facility">Facility Search</Label>
                    <Input
                      id="sample-facility"
                      placeholder="Search buildings or labs..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sample-role">Workspace Role</Label>
                    <Select id="sample-role" defaultValue="student">
                      <option value="student">Student</option>
                      <option value="faculty">Faculty</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="admin">Administrator</option>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <EmptyState
              title="No Campus Records Yet"
              description="Empty states guide users cleanly when a directory, queue, or booking list has zero records."
              action={<Button variant="outline">Placeholder Action</Button>}
            />
          </section>

          <section aria-labelledby="tabs-table-heading" className="space-y-4">
            <h2
              id="tabs-table-heading"
              className="font-display text-lg font-semibold text-[#17231F]"
            >
              Tabs &amp; Responsive Data Table
            </h2>
            <Tabs defaultValue="table">
              <TabsList>
                <TabsTrigger value="table">Table Preview</TabsTrigger>
                <TabsTrigger value="notes">Accessibility Notes</TabsTrigger>
              </TabsList>
              <TabsContent value="table">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Component</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">
                        Select &amp; Table
                      </TableCell>
                      <TableCell>Form / Data Display</TableCell>
                      <TableCell>
                        <StatusBadge status="available" />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">
                        Dialog, Tabs, Tooltip &amp; Menu
                      </TableCell>
                      <TableCell>Interactive Overlay</TableCell>
                      <TableCell>
                        <StatusBadge status="resolved" />
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TabsContent>
              <TabsContent value="notes">
                <Card>
                  <CardContent className="p-5 text-sm text-[#52635D]">
                    All interactive primitives support keyboard navigation,
                    semantic landmarks, visible forest-green focus rings, and
                    responsive breakpoints across mobile, tablet, and desktop.
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </section>
        </div>
      </PublicShell>
    </TooltipProvider>
  );
}
