import * as React from "react";
import { Badge, type BadgeProps } from "@/components/ui/badge";

const STATUS_STYLE_MAP: Record<
  string,
  { label: string; variant: BadgeProps["variant"] }
> = {
  available: { label: "Available", variant: "success" },
  active: { label: "Active", variant: "success" },
  occupied: { label: "Occupied", variant: "warning" },
  maintenance: { label: "Maintenance", variant: "info" },
  approved: { label: "Approved", variant: "success" },
  resolved: { label: "Resolved", variant: "success" },
  completed: { label: "Completed", variant: "success" },
  good: { label: "Good", variant: "success" },
  in_progress: { label: "In Progress", variant: "info" },
  triaged: { label: "Triaged", variant: "info" },
  assigned: { label: "Assigned", variant: "info" },
  pending: { label: "Pending", variant: "warning" },
  pending_approval: { label: "Pending Approval", variant: "warning" },
  fair: { label: "Fair", variant: "warning" },
  medium: { label: "Medium", variant: "warning" },
  high: { label: "High", variant: "critical" },
  critical: { label: "Critical", variant: "critical" },
  needs_repair: { label: "Needs Repair", variant: "critical" },
  rejected: { label: "Rejected", variant: "critical" },
  closed: { label: "Closed", variant: "neutral" },
  cancelled: { label: "Cancelled", variant: "neutral" },
  submitted: { label: "Submitted", variant: "default" },
};

export interface StatusBadgeProps {
  status: string;
  className?: string;
}

/**
 * Normalizes operational statuses and priorities into consistent semantic badges.
 */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  const normalized = status.trim().toLowerCase().replace(/\s+/g, "_");
  const config = STATUS_STYLE_MAP[normalized] ?? {
    label: status.replace(/_/g, " "),
    variant: "neutral" as const,
  };

  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  );
}
