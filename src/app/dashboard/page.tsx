import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { resolveAuthContext } from "@/lib/auth/context";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";

export default async function DashboardRouterPage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/login");
  }

  try {
    const ctx = await resolveAuthContext();
    switch (ctx.role) {
      case "student":
        redirect("/student");
      case "faculty":
        redirect("/faculty");
      case "maintenance":
        redirect("/maintenance");
      case "admin":
        redirect("/admin");
    }
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      redirect("/login");
    }
    if (error instanceof ForbiddenError) {
      if (error.message.includes("onboarding is incomplete")) {
        redirect("/onboarding");
      }
      redirect("/pending-approval");
    }
    throw error;
  }
}
