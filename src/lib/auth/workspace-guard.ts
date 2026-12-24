import "server-only";
import { redirect } from "next/navigation";
import type { AuthContext } from "@/lib/auth/context";
import { requireAuthContext } from "@/lib/authorization/guards";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import type { UserRole } from "@/lib/validation/common";

/**
 * Server-side workspace layout guard that redirects unauthenticated,
 * onboarding-incomplete, pending/suspended, or unauthorized users.
 */
export async function guardWorkspaceRoute(
  allowedRoles: readonly UserRole[]
): Promise<AuthContext> {
  try {
    return await requireAuthContext(allowedRoles);
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      redirect("/login");
    }
    if (error instanceof ForbiddenError) {
      if (error.message.includes("onboarding is incomplete")) {
        redirect("/onboarding");
      }
      if (error.message.includes("not authorized")) {
        redirect("/access-denied");
      }
      redirect("/pending-approval");
    }
    throw error;
  }
}
