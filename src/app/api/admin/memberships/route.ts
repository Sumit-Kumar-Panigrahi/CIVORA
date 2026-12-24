import { NextResponse } from "next/server";
import { requireAuthContext } from "@/lib/authorization/guards";
import { mapErrorToHttp } from "@/lib/errors";
import { listInstitutionMemberships } from "@/lib/services/membership.service";

export async function GET() {
  const requestId = crypto.randomUUID();
  try {
    const ctx = await requireAuthContext(["admin"]);
    const memberships = await listInstitutionMemberships(ctx);

    return NextResponse.json(
      {
        ok: true,
        data: memberships.map((m) => ({
          id: m._id.toHexString(),
          userId: m.userId.toHexString(),
          userEmail: m.userEmail,
          userFullName: m.userFullName,
          role: m.role,
          status: m.status,
          departmentId: m.departmentId?.toHexString() ?? null,
          createdAt: m.createdAt.toISOString(),
        })),
        meta: { requestId },
      },
      { status: 200 }
    );
  } catch (error) {
    const mapped = mapErrorToHttp(error, requestId);
    return NextResponse.json(mapped.body, { status: mapped.statusCode });
  }
}
