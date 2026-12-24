import type { WorkspaceNavItem } from "@/components/shared/workspace-shell";
import type { UserRole } from "@/lib/validation/common";

export function getWorkspaceNav(role: UserRole): WorkspaceNavItem[] {
  switch (role) {
    case "student":
      return [
        { href: "/student", label: "Dashboard" },
        { href: "/student/directory", label: "Campus Directory" },
      ];
    case "faculty":
      return [
        { href: "/faculty", label: "Dashboard" },
        { href: "/faculty/directory", label: "Resource Directory" },
      ];
    case "maintenance":
      return [
        { href: "/maintenance", label: "Work Dashboard" },
        { href: "/maintenance/directory", label: "Campus Directory" },
      ];
    case "admin":
      return [
        { href: "/admin", label: "Overview" },
        { href: "/admin/campus", label: "Campus & Facilities" },
        { href: "/admin/users", label: "Users & Invitations" },
      ];
  }
}
