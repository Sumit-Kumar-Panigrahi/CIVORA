import { WorkspaceDirectory } from "@/components/domain/workspace-directory";
import { PageHeader } from "@/components/shared/page-header";
import { guardWorkspaceRoute } from "@/lib/auth/workspace-guard";
import { listCampusHierarchy } from "@/lib/services/infrastructure.service";

export default async function MaintenanceDirectoryPage() {
  const ctx = await guardWorkspaceRoute(["maintenance"]);
  const hierarchy = await listCampusHierarchy(ctx);

  const buildingMap = new Map(
    hierarchy.buildings.map((b) => [b._id.toHexString(), b])
  );
  const floorMap = new Map(
    hierarchy.floors.map((f) => [f._id.toHexString(), f])
  );
  const roomMap = new Map(
    hierarchy.rooms.map((r) => [r._id.toHexString(), r])
  );

  const mapPins = hierarchy.buildings
    .filter((b) => b.geo?.latitude != null && b.geo?.longitude != null)
    .map((b) => ({
      id: b._id.toHexString(),
      code: b.code,
      name: b.name,
      zone: b.zone,
      latitude: b.geo!.latitude,
      longitude: b.geo!.longitude,
      facilityCount: hierarchy.facilities.filter((f) =>
        f.buildingId.equals(b._id)
      ).length,
    }));

  const items = hierarchy.facilities.map((f) => {
    const b = buildingMap.get(f.buildingId.toHexString());
    const r = f.roomId ? roomMap.get(f.roomId.toHexString()) : undefined;
    const fl = r ? floorMap.get(r.floorId.toHexString()) : undefined;
    return {
      id: f._id.toHexString(),
      code: f.code,
      name: f.name,
      buildingId: f.buildingId.toHexString(),
      buildingName: b?.name ?? "Unknown Building",
      buildingCode: b?.code ?? "",
      floorLabel: fl?.label ?? null,
      roomNumber: r?.roomNumber ?? null,
      facilityType: f.facilityType,
      capacity: f.capacity,
      availabilityStatus: f.availabilityStatus,
      conditionStatus: f.conditionStatus,
      studentBookable: f.bookingPolicy?.studentBookable ?? false,
      facultyBookable: f.bookingPolicy?.facultyBookable ?? true,
      requiresApproval: f.bookingPolicy?.requiresApproval ?? true,
      summary: f.summary ?? null,
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campus Facility Directory"
        description={`Building locations, room numbers, and operational conditions for ${ctx.institutionName}.`}
      />
      <WorkspaceDirectory buildings={mapPins} facilities={items} />
    </div>
  );
}
