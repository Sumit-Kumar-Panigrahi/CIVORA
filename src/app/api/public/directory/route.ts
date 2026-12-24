import { NextResponse } from "next/server";
import { mapErrorToHttp } from "@/lib/errors";
import { listPublicDirectoryFacilities } from "@/lib/services/infrastructure.service";

export async function GET() {
  const requestId = crypto.randomUUID();
  try {
    const facilities = await listPublicDirectoryFacilities();
    return NextResponse.json(
      { ok: true, data: facilities, meta: { requestId } },
      { status: 200 }
    );
  } catch (error) {
    const mapped = mapErrorToHttp(error, requestId);
    return NextResponse.json(mapped.body, { status: mapped.statusCode });
  }
}
