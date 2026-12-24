import { NextResponse } from "next/server";
import { pingDatabase } from "@/lib/db/client";
import { mapErrorToHttp } from "@/lib/errors";
import { logger } from "@/lib/logger";

export async function GET() {
  const requestId = crypto.randomUUID();
  try {
    const health = await pingDatabase();
    return NextResponse.json(
      {
        ok: true,
        data: {
          status: "healthy",
          database: health.database,
          latencyMs: health.latencyMs,
        },
        meta: { requestId },
      },
      { status: 200 }
    );
  } catch (error) {
    logger.error("Health check failed", { requestId, error });
    const mapped = mapErrorToHttp(error, requestId);
    return NextResponse.json(mapped.body, { status: mapped.statusCode });
  }
}
