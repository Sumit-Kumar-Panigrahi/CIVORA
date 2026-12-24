import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { mapErrorToHttp, UnauthorizedError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { onboardSelfRegisteredUser } from "@/lib/services/membership.service";
import { onboardingSchema } from "@/lib/validation/auth.schema";
import { toObjectId } from "@/lib/validation/common";

export async function POST(req: Request) {
  const requestId = crypto.randomUUID();
  try {
    const { userId } = await auth();
    if (!userId) {
      throw new UnauthorizedError("Authentication is required.");
    }

    const clerkUser = await currentUser();
    const primaryEmail =
      clerkUser?.primaryEmailAddress?.emailAddress ??
      clerkUser?.emailAddresses?.[0]?.emailAddress;
    if (!primaryEmail) {
      throw new UnauthorizedError("Verified email address is required.");
    }

    const body = await req.json();
    const parsed = onboardingSchema.parse(body);

    const result = await onboardSelfRegisteredUser({
      authProviderId: userId,
      email: primaryEmail,
      fullName: parsed.fullName,
      institutionId: toObjectId(parsed.institutionId, "institutionId"),
      requestedRole: parsed.requestedRole,
      departmentId: parsed.departmentId
        ? toObjectId(parsed.departmentId, "departmentId")
        : null,
    });

    return NextResponse.json(
      {
        ok: true,
        data: {
          membershipId: result.membership._id.toHexString(),
          status: result.membership.status,
          role: result.membership.role,
        },
        meta: { requestId },
      },
      { status: 201 }
    );
  } catch (error) {
    logger.warn("Onboarding request failed", { requestId, error });
    const mapped = mapErrorToHttp(error, requestId);
    return NextResponse.json(mapped.body, { status: mapped.statusCode });
  }
}
