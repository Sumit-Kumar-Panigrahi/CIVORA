import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { mapErrorToHttp, UnauthorizedError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { acceptInvitation } from "@/lib/services/membership.service";
import { acceptInviteSchema } from "@/lib/validation/auth.schema";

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
    const parsed = acceptInviteSchema.parse(body);

    const membership = await acceptInvitation({
      rawToken: parsed.token,
      authProviderId: userId,
      email: primaryEmail,
      fullName:
        [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(" ") ||
        primaryEmail,
    });

    return NextResponse.json(
      {
        ok: true,
        data: {
          membershipId: membership._id.toHexString(),
          role: membership.role,
          status: membership.status,
        },
        meta: { requestId },
      },
      { status: 200 }
    );
  } catch (error) {
    logger.warn("Accept invite failed", { requestId, error });
    const mapped = mapErrorToHttp(error, requestId);
    return NextResponse.json(mapped.body, { status: mapped.statusCode });
  }
}
