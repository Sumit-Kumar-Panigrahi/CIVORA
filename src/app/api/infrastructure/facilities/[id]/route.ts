import { NextResponse } from "next/server";
import { requireAuthContext } from "@/lib/authorization/guards";
import { mapErrorToHttp } from "@/lib/errors";
import {
  archiveFacility,
  updateFacility,
} from "@/lib/services/infrastructure.service";
import { toObjectId } from "@/lib/validation/common";
import { updateFacilitySchema } from "@/lib/validation/infrastructure.schema";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = crypto.randomUUID();
  try {
    const ctx = await requireAuthContext(["admin"]);
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateFacilitySchema.parse(body);
    const updated = await updateFacility(
      ctx,
      toObjectId(id, "facilityId"),
      parsed
    );
    return NextResponse.json(
      { ok: true, data: updated, meta: { requestId } },
      { status: 200 }
    );
  } catch (error) {
    const mapped = mapErrorToHttp(error, requestId);
    return NextResponse.json(mapped.body, { status: mapped.statusCode });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const requestId = crypto.randomUUID();
  try {
    const ctx = await requireAuthContext(["admin"]);
    const { id } = await context.params;
    await archiveFacility(ctx, toObjectId(id, "facilityId"));
    return NextResponse.json(
      { ok: true, data: { archived: true }, meta: { requestId } },
      { status: 200 }
    );
  } catch (error) {
    const mapped = mapErrorToHttp(error, requestId);
    return NextResponse.json(mapped.body, { status: mapped.statusCode });
  }
}
