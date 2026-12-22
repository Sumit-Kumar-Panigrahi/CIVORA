import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "@/components/ui/button";
import { CivoraLogo } from "@/components/shared/civora-logo";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";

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
});
