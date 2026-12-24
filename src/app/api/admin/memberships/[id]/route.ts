import { NextResponse } from "next/server";
import { requireAuthContext } from "@/lib/authorization/guards";
import { mapErrorToHttp } from "@/lib/errors";
import { updateMembershipByAdmin } from "@/lib/services/membership.service";
import { updateMembershipSchema } from "@/lib/validation/auth.schema";
import { toObjectId } from "@/lib/validation/common";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = crypto.randomUUID();
  try {
    const ctx = await requireAuthContext(["admin"]);
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateMembershipSchema.parse(body);

    const updated = await updateMembershipByAdmin(
      ctx,
      toObjectId(id, "membershipId"),
      {
        status: parsed.status,
        role: parsed.role,
        departmentId:
          parsed.departmentId === undefined
            ? undefined
            : parsed.departmentId
              ? toObjectId(parsed.departmentId, "departmentId")
              : null,
      }
    );

    return NextResponse.json(
      {
        ok: true,
        data: {
          id: updated._id.toHexString(),
          role: updated.role,
          status: updated.status,
        },
        meta: { requestId },
      },
      { status: 200 }
    );
  } catch (error) {
    const mapped = mapErrorToHttp(error, requestId);
    return NextResponse.json(mapped.body, { status: mapped.statusCode });
  }
}
