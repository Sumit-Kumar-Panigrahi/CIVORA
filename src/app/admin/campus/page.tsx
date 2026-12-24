import { CampusManager } from "@/components/admin/campus-manager";
import { PageHeader } from "@/components/shared/page-header";
import { guardWorkspaceRoute } from "@/lib/auth/workspace-guard";
import { listCampusHierarchy } from "@/lib/services/infrastructure.service";

export default async function AdminCampusPage() {
  const ctx = await guardWorkspaceRoute(["admin"]);
  const hierarchy = await listCampusHierarchy(ctx);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campus & Facility Management"
        description={`Manage campuses, departments, buildings, floors, rooms, and bookable facilities for ${ctx.institutionName}.`}
      />
      <CampusManager
        initialCampuses={hierarchy.campuses.map((c) => ({
          id: c._id.toHexString(),
          name: c.name,
          address: c.address ?? null,
        }))}
        initialDepartments={hierarchy.departments.map((d) => ({
          id: d._id.toHexString(),
          name: d.name,
          code: d.code,
          type: d.type,
        }))}
        initialBuildings={hierarchy.buildings.map((b) => ({
          id: b._id.toHexString(),
          campusId: b.campusId.toHexString(),
          name: b.name,
          code: b.code,
          zone: b.zone ?? null,
          latitude: b.geo?.latitude ?? null,
          longitude: b.geo?.longitude ?? null,
          floorsCount: b.floorsCount,
          isPublic: b.isPublic,
          status: b.status,
        }))}
        initialFloors={hierarchy.floors.map((f) => ({
          id: f._id.toHexString(),
          buildingId: f.buildingId.toHexString(),
          floorNumber: f.floorNumber,
          label: f.label,
        }))}
        initialRooms={hierarchy.rooms.map((r) => ({
          id: r._id.toHexString(),
          buildingId: r.buildingId.toHexString(),
          floorId: r.floorId.toHexString(),
          roomNumber: r.roomNumber,
          name: r.name,
          roomType: r.roomType,
          capacity: r.capacity,
        }))}
        initialFacilities={hierarchy.facilities.map((f) => ({
          id: f._id.toHexString(),
          buildingId: f.buildingId.toHexString(),
          roomId: f.roomId?.toHexString() ?? null,
          code: f.code,
          name: f.name,
          facilityType: f.facilityType,
          capacity: f.capacity,
          availabilityStatus: f.availabilityStatus,
          conditionStatus: f.conditionStatus,
          isPublic: f.isPublic,
          studentBookable: f.bookingPolicy?.studentBookable ?? false,
          facultyBookable: f.bookingPolicy?.facultyBookable ?? true,
          requiresApproval: f.bookingPolicy?.requiresApproval ?? true,
        }))}
      />
    </div>
  );
}
