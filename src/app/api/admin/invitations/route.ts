import { NextResponse } from "next/server";
import { requireAuthContext } from "@/lib/authorization/guards";
import { mapErrorToHttp } from "@/lib/errors";
import { createInvitationByAdmin } from "@/lib/services/membership.service";
import { createInvitationSchema } from "@/lib/validation/auth.schema";
import { toObjectId } from "@/lib/validation/common";

export async function POST(req: Request) {
  const requestId = crypto.randomUUID();
  try {
    const ctx = await requireAuthContext(["admin"]);
    const body = await req.json();
    const parsed = createInvitationSchema.parse(body);

    const created = await createInvitationByAdmin(ctx, {
      email: parsed.email,
      role: parsed.role,
      departmentId: parsed.departmentId
        ? toObjectId(parsed.departmentId, "departmentId")
        : null,
      expiresInDays: parsed.expiresInDays,
    });

    return NextResponse.json(
      {
        ok: true,
        data: {
          invitationId: created.invitationId.toHexString(),
          inviteUrl: `/accept-invite?token=${created.rawToken}`,
          expiresAt: created.expiresAt.toISOString(),
        },
        meta: { requestId },
      },
      { status: 201 }
    );
  } catch (error) {
    const mapped = mapErrorToHttp(error, requestId);
    return NextResponse.json(mapped.body, { status: mapped.statusCode });
  }
}
