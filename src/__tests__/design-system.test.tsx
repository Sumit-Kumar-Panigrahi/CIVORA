import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { CivoraLogo } from "@/components/shared/civora-logo";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PublicShell } from "@/components/shared/public-shell";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { WorkspaceShell } from "@/components/shared/workspace-shell";

describe("Civora Phase 1 Design System Components", () => {
  it("renders CivoraLogo with brand name and optional tagline", () => {
    render(<CivoraLogo showTagline />);
    expect(screen.getByText("Civora")).toBeInTheDocument();
    expect(
      screen.getByText("Intelligent Campus Operations")
    ).toBeInTheDocument();
  });

  it("normalizes StatusBadge labels consistently", () => {
    render(
      <div>
        <StatusBadge status="in_progress" />
        <StatusBadge status="needs_repair" />
        <StatusBadge status="pending_approval" />
      </div>
    );
    expect(screen.getByText("In Progress")).toBeInTheDocument();
    expect(screen.getByText("Needs Repair")).toBeInTheDocument();
    expect(screen.getByText("Pending Approval")).toBeInTheDocument();
  });

  it("renders StatCard with label and value", () => {
    render(<StatCard label="Active Facilities" value={24} />);
    expect(screen.getByText("Active Facilities")).toBeInTheDocument();
    expect(screen.getByText("24")).toBeInTheDocument();
  });

  it("renders EmptyState with title, description, and action", () => {
    render(
      <EmptyState
        title="No complaints found"
        description="Submit your first issue report."
        action={<Button>Report Issue</Button>}
      />
    );
    expect(screen.getByText("No complaints found")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Report Issue" })
    ).toBeInTheDocument();
  });

  it("renders ErrorState with accessible alert role", () => {
    render(<ErrorState title="Load failed" description="Please retry." />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("Load failed")).toBeInTheDocument();
  });

  it("renders accessible Select and semantic Table primitives", () => {
    render(
      <div>
        <Select aria-label="Role select" defaultValue="student">
          <option value="student">Student</option>
          <option value="faculty">Faculty</option>
        </Select>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Building</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Block A</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    );
    expect(screen.getByLabelText("Role select")).toHaveValue("student");
    expect(
      screen.getByRole("columnheader", { name: "Building" })
    ).toBeInTheDocument();
    expect(screen.getByText("Block A")).toBeInTheDocument();
  });

  it("supports Tabs switching and Dialog opening", () => {
    render(
      <div>
        <Tabs defaultValue="one">
          <TabsList>
            <TabsTrigger value="one">Tab One</TabsTrigger>
            <TabsTrigger value="two">Tab Two</TabsTrigger>
          </TabsList>
          <TabsContent value="one">First panel</TabsContent>
          <TabsContent value="two">Second panel</TabsContent>
        </Tabs>

        <Dialog>
          <DialogTrigger asChild>
            <Button>Open Modal</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Modal Title</DialogTitle>
              <DialogDescription>Modal description</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>
    );

    expect(screen.getByText("First panel")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open Modal" }));
    expect(screen.getByText("Modal Title")).toBeInTheDocument();
  });

  it("renders DropdownMenu and Tooltip triggers with accessible labels", () => {
    render(
      <TooltipProvider>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>Menu</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Action Item</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button>Info</Button>
          </TooltipTrigger>
          <TooltipContent>Helpful text</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
    expect(screen.getByRole("button", { name: "Menu" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Info" })).toBeInTheDocument();
  });

  it("renders PublicShell and WorkspaceShell with accessible landmarks", () => {
    render(
      <div>
        <PublicShell>
          <div>Public content</div>
        </PublicShell>
        <WorkspaceShell
          roleLabel="Administrator"
          institutionName="Civora Demo"
          isDemo
          navItems={[{ href: "/admin", label: "Overview", active: true }]}
        >
          <div>Workspace content</div>
        </WorkspaceShell>
      </div>
    );

    expect(
      screen.getByRole("navigation", { name: "Primary navigation" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Demo Mode — Synthetic Campus Data")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Open sidebar" })
    ).toHaveAttribute("aria-expanded", "false");
  });
});
