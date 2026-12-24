import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthContext } from "@/lib/authorization/guards";
import { mapErrorToHttp } from "@/lib/errors";
import {
  createBuilding,
  createCampus,
  createDepartment,
  createFacility,
  createFloor,
  createRoom,
  listCampusHierarchy,
} from "@/lib/services/infrastructure.service";
import { toObjectId } from "@/lib/validation/common";
import {
  createBuildingSchema,
  createCampusSchema,
  createDepartmentSchema,
  createFacilitySchema,
  createFloorSchema,
  createRoomSchema,
} from "@/lib/validation/infrastructure.schema";

const createEntitySchema = z.discriminatedUnion("entityType", [
  z.object({ entityType: z.literal("campus"), payload: createCampusSchema }),
  z.object({
    entityType: z.literal("department"),
    payload: createDepartmentSchema,
  }),
  z.object({ entityType: z.literal("building"), payload: createBuildingSchema }),
  z.object({ entityType: z.literal("floor"), payload: createFloorSchema }),
  z.object({ entityType: z.literal("room"), payload: createRoomSchema }),
  z.object({ entityType: z.literal("facility"), payload: createFacilitySchema }),
]);

export async function GET() {
  const requestId = crypto.randomUUID();
  try {
    const ctx = await requireAuthContext();
    const hierarchy = await listCampusHierarchy(ctx);
    return NextResponse.json(
      { ok: true, data: hierarchy, meta: { requestId } },
      { status: 200 }
    );
  } catch (error) {
    const mapped = mapErrorToHttp(error, requestId);
    return NextResponse.json(mapped.body, { status: mapped.statusCode });
  }
}

export async function POST(req: Request) {
  const requestId = crypto.randomUUID();
  try {
    const ctx = await requireAuthContext(["admin"]);
    const body = await req.json();
    const parsed = createEntitySchema.parse(body);

    let created: unknown;
    switch (parsed.entityType) {
      case "campus":
        created = await createCampus(ctx, parsed.payload);
        break;
      case "department":
        created = await createDepartment(ctx, parsed.payload);
        break;
      case "building":
        created = await createBuilding(ctx, {
          ...parsed.payload,
          campusId: toObjectId(parsed.payload.campusId, "campusId"),
        });
        break;
      case "floor":
        created = await createFloor(ctx, {
          ...parsed.payload,
          buildingId: toObjectId(parsed.payload.buildingId, "buildingId"),
        });
        break;
      case "room":
        created = await createRoom(ctx, {
          ...parsed.payload,
          buildingId: toObjectId(parsed.payload.buildingId, "buildingId"),
          floorId: toObjectId(parsed.payload.floorId, "floorId"),
          departmentId: parsed.payload.departmentId
            ? toObjectId(parsed.payload.departmentId, "departmentId")
            : null,
        });
        break;
      case "facility":
        created = await createFacility(ctx, {
          ...parsed.payload,
          buildingId: toObjectId(parsed.payload.buildingId, "buildingId"),
          roomId: parsed.payload.roomId
            ? toObjectId(parsed.payload.roomId, "roomId")
            : null,
        });
        break;
    }

    return NextResponse.json(
      { ok: true, data: created, meta: { requestId } },
      { status: 201 }
    );
  } catch (error) {
    const mapped = mapErrorToHttp(error, requestId);
    return NextResponse.json(mapped.body, { status: mapped.statusCode });
  }
}
