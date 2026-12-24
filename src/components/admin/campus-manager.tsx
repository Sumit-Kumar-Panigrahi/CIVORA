"use client";

import * as React from "react";
import { Building2, Layers, Plus, Trash2 } from "lucide-react";
import {
  CampusLeafletMap,
  type MapBuildingPin,
} from "@/components/domain/campus-leaflet-map";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export interface CampusItem {
  id: string;
  name: string;
  address?: string | null;
}

export interface DepartmentItem {
  id: string;
  name: string;
  code: string;
  type: "academic" | "operational";
}

export interface BuildingItem {
  id: string;
  campusId: string;
  name: string;
  code: string;
  zone?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  floorsCount: number;
  isPublic: boolean;
  status: "active" | "maintenance" | "closed";
}

export interface FloorItem {
  id: string;
  buildingId: string;
  floorNumber: number;
  label: string;
}

export interface RoomItem {
  id: string;
  buildingId: string;
  floorId: string;
  roomNumber: string;
  name: string;
  roomType: string;
  capacity: number;
}

export interface FacilityItem {
  id: string;
  buildingId: string;
  roomId?: string | null;
  code: string;
  name: string;
  facilityType: string;
  capacity: number;
  availabilityStatus: "available" | "occupied" | "maintenance" | "closed";
  conditionStatus: "good" | "fair" | "needs_repair" | "critical";
  isPublic: boolean;
  studentBookable: boolean;
  facultyBookable: boolean;
  requiresApproval: boolean;
}

export function CampusManager({
  initialCampuses,
  initialDepartments,
  initialBuildings,
  initialFloors,
  initialRooms,
  initialFacilities,
}: {
  initialCampuses: CampusItem[];
  initialDepartments: DepartmentItem[];
  initialBuildings: BuildingItem[];
  initialFloors: FloorItem[];
  initialRooms: RoomItem[];
  initialFacilities: FacilityItem[];
}) {
  const [campuses, setCampuses] = React.useState(initialCampuses);
  const [departments, setDepartments] = React.useState(initialDepartments);
  const [buildings, setBuildings] = React.useState(initialBuildings);
  const [floors, setFloors] = React.useState(initialFloors);
  const [rooms, setRooms] = React.useState(initialRooms);
  const [facilities, setFacilities] = React.useState(initialFacilities);

  const [selectedBuildingId, setSelectedBuildingId] = React.useState("all");
  const [search, setSearch] = React.useState("");
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  // Form states
  const [campusName, setCampusName] = React.useState("");
  const [deptName, setDeptName] = React.useState("");
  const [deptCode, setDeptCode] = React.useState("");
  const [deptType, setDeptType] = React.useState<"academic" | "operational">(
    "academic"
  );

  const [bldCampusId, setBldCampusId] = React.useState(
    initialCampuses[0]?.id ?? ""
  );
  const [bldName, setBldName] = React.useState("");
  const [bldCode, setBldCode] = React.useState("");
  const [bldZone, setBldZone] = React.useState("");
  const [bldLat, setBldLat] = React.useState("");
  const [bldLng, setBldLng] = React.useState("");
  const [bldPublic, setBldPublic] = React.useState(true);

  const [flBuildingId, setFlBuildingId] = React.useState(
    initialBuildings[0]?.id ?? ""
  );
  const [flNumber, setFlNumber] = React.useState("0");
  const [flLabel, setFlLabel] = React.useState("Ground Floor");

  const [rmBuildingId, setRmBuildingId] = React.useState(
    initialBuildings[0]?.id ?? ""
  );
  const [rmFloorId, setRmFloorId] = React.useState(initialFloors[0]?.id ?? "");
  const [rmNumber, setRmNumber] = React.useState("");
  const [rmName, setRmName] = React.useState("");
  const [rmCapacity, setRmCapacity] = React.useState("40");

  const [facBuildingId, setFacBuildingId] = React.useState(
    initialBuildings[0]?.id ?? ""
  );
  const [facCode, setFacCode] = React.useState("");
  const [facName, setFacName] = React.useState("");
  const [facType, setFacType] = React.useState("classroom");
  const [facCapacity, setFacCapacity] = React.useState("60");
  const [facPublic, setFacPublic] = React.useState(true);
  const [facStudentBookable, setFacStudentBookable] = React.useState(false);

  async function postEntity(entityType: string, payload: unknown) {
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/infrastructure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entityType, payload }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? `Failed to create ${entityType}.`);
        return null;
      }
      return json.data;
    } catch {
      setError(`Network error while creating ${entityType}.`);
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateCampus(e: React.FormEvent) {
    e.preventDefault();
    const created = await postEntity("campus", { name: campusName });
    if (created) {
      const item: CampusItem = { id: created._id, name: created.name };
      setCampuses((p) => [...p, item]);
      if (!bldCampusId) setBldCampusId(item.id);
      setCampusName("");
      setFeedback(`Campus "${item.name}" created.`);
    }
  }

  async function handleCreateDept(e: React.FormEvent) {
    e.preventDefault();
    const created = await postEntity("department", {
      name: deptName,
      code: deptCode,
      type: deptType,
    });
    if (created) {
      setDepartments((p) => [
        ...p,
        {
          id: created._id,
          name: created.name,
          code: created.code,
          type: created.type,
        },
      ]);
      setDeptName("");
      setDeptCode("");
      setFeedback(`Department "${created.name}" created.`);
    }
  }

  async function handleCreateBuilding(e: React.FormEvent) {
    e.preventDefault();
    const created = await postEntity("building", {
      campusId: bldCampusId,
      name: bldName,
      code: bldCode,
      zone: bldZone || null,
      latitude: bldLat ? Number(bldLat) : null,
      longitude: bldLng ? Number(bldLng) : null,
      floorsCount: 1,
      isPublic: bldPublic,
      status: "active",
    });
    if (created) {
      const item: BuildingItem = {
        id: created._id,
        campusId: created.campusId,
        name: created.name,
        code: created.code,
        zone: created.zone,
        latitude: created.geo?.latitude ?? null,
        longitude: created.geo?.longitude ?? null,
        floorsCount: created.floorsCount,
        isPublic: created.isPublic,
        status: created.status,
      };
      setBuildings((p) => [...p, item]);
      if (!flBuildingId) setFlBuildingId(item.id);
      if (!rmBuildingId) setRmBuildingId(item.id);
      if (!facBuildingId) setFacBuildingId(item.id);
      setBldName("");
      setBldCode("");
      setFeedback(`Building "${item.name}" (${item.code}) created.`);
    }
  }

  async function handleCreateFloor(e: React.FormEvent) {
    e.preventDefault();
    const created = await postEntity("floor", {
      buildingId: flBuildingId,
      floorNumber: Number(flNumber),
      label: flLabel,
    });
    if (created) {
      const item: FloorItem = {
        id: created._id,
        buildingId: created.buildingId,
        floorNumber: created.floorNumber,
        label: created.label,
      };
      setFloors((p) => [...p, item]);
      if (!rmFloorId) setRmFloorId(item.id);
      setFeedback(`Floor "${item.label}" added.`);
    }
  }

  async function handleCreateRoom(e: React.FormEvent) {
    e.preventDefault();
    const created = await postEntity("room", {
      buildingId: rmBuildingId,
      floorId: rmFloorId,
      roomNumber: rmNumber,
      name: rmName,
      roomType: "classroom",
      capacity: Number(rmCapacity),
    });
    if (created) {
      setRooms((p) => [
        ...p,
        {
          id: created._id,
          buildingId: created.buildingId,
          floorId: created.floorId,
          roomNumber: created.roomNumber,
          name: created.name,
          roomType: created.roomType,
          capacity: created.capacity,
        },
      ]);
      setRmNumber("");
      setRmName("");
      setFeedback(`Room "${created.roomNumber}" created.`);
    }
  }

  async function handleCreateFacility(e: React.FormEvent) {
    e.preventDefault();
    const created = await postEntity("facility", {
      buildingId: facBuildingId,
      code: facCode,
      name: facName,
      facilityType: facType,
      capacity: Number(facCapacity),
      availabilityStatus: "available",
      conditionStatus: "good",
      isPublic: facPublic,
      bookingPolicy: {
        isBookable: true,
        studentBookable: facStudentBookable,
        facultyBookable: true,
        requiresApproval: true,
        bookableRoles: facStudentBookable
          ? ["student", "faculty", "admin"]
          : ["faculty", "admin"],
      },
    });
    if (created) {
      setFacilities((p) => [
        ...p,
        {
          id: created._id,
          buildingId: created.buildingId,
          code: created.code,
          name: created.name,
          facilityType: created.facilityType,
          capacity: created.capacity,
          availabilityStatus: created.availabilityStatus,
          conditionStatus: created.conditionStatus,
          isPublic: created.isPublic,
          studentBookable: created.bookingPolicy?.studentBookable ?? false,
          facultyBookable: created.bookingPolicy?.facultyBookable ?? true,
          requiresApproval: created.bookingPolicy?.requiresApproval ?? true,
        },
      ]);
      setFacCode("");
      setFacName("");
      setFeedback(`Facility "${created.name}" registered.`);
    }
  }

  async function handleFacilityPatch(
    id: string,
    patch: {
      availabilityStatus?: FacilityItem["availabilityStatus"];
      conditionStatus?: FacilityItem["conditionStatus"];
    }
  ) {
    setError(null);
    const res = await fetch(`/api/infrastructure/facilities/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setError(json?.error?.message ?? "Failed to update facility.");
      return;
    }
    setFacilities((p) =>
      p.map((f) =>
        f.id === id
          ? {
              ...f,
              availabilityStatus: json.data.availabilityStatus,
              conditionStatus: json.data.conditionStatus,
            }
          : f
      )
    );
    setFeedback("Facility status updated.");
  }

  async function handleArchiveFacility(id: string) {
    setError(null);
    const res = await fetch(`/api/infrastructure/facilities/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFacilities((p) => p.filter((f) => f.id !== id));
      setFeedback("Facility archived.");
    }
  }

  const mapPins: MapBuildingPin[] = buildings
    .filter((b) => b.latitude != null && b.longitude != null)
    .map((b) => ({
      id: b.id,
      code: b.code,
      name: b.name,
      zone: b.zone,
      latitude: b.latitude!,
      longitude: b.longitude!,
      facilityCount: facilities.filter((f) => f.buildingId === b.id).length,
    }));

  const filteredFacilities = facilities.filter((f) => {
    if (selectedBuildingId !== "all" && f.buildingId !== selectedBuildingId) {
      return false;
    }
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return f.name.toLowerCase().includes(q) || f.code.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="rounded-lg border border-[#2F9E72]/40 bg-[#E8F7F0] px-4 py-2.5 text-sm text-[#145C45]">
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      <Tabs defaultValue="facilities">
        <TabsList>
          <TabsTrigger value="facilities">
            Facilities ({facilities.length})
          </TabsTrigger>
          <TabsTrigger value="buildings">
            Buildings & Map ({buildings.length})
          </TabsTrigger>
          <TabsTrigger value="floors-rooms">
            Floors ({floors.length}) & Rooms ({rooms.length})
          </TabsTrigger>
          <TabsTrigger value="campuses-depts">
            Campuses ({campuses.length}) & Depts ({departments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="facilities" className="space-y-6 pt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Plus className="h-4 w-4 text-[#145C45]" />
                Register Facility
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleCreateFacility}
                className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
              >
                <div className="space-y-1">
                  <Label htmlFor="facBuilding">Building</Label>
                  <select
                    id="facBuilding"
                    value={facBuildingId}
                    onChange={(e) => setFacBuildingId(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-[#DCE5E0] bg-white px-3 text-sm"
                    required
                  >
                    {buildings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.code} — {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="facCode">Facility Code</Label>
                  <Input
                    id="facCode"
                    placeholder="AB-A-101"
                    value={facCode}
                    onChange={(e) => setFacCode(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="facName">Name</Label>
                  <Input
                    id="facName"
                    placeholder="Lecture Hall 101"
                    value={facName}
                    onChange={(e) => setFacName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="facType">Type</Label>
                  <select
                    id="facType"
                    value={facType}
                    onChange={(e) => setFacType(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-[#DCE5E0] bg-white px-3 text-sm"
                  >
                    <option value="classroom">Classroom</option>
                    <option value="lab">Laboratory</option>
                    <option value="seminar_hall">Seminar Hall</option>
                    <option value="library">Library</option>
                    <option value="auditorium">Auditorium</option>
                    <option value="common_area">Common Area</option>
                    <option value="hostel">Hostel (Private)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="facCapacity">Capacity</Label>
                  <Input
                    id="facCapacity"
                    type="number"
                    min={0}
                    value={facCapacity}
                    onChange={(e) => setFacCapacity(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-4 pt-6 text-xs">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={facPublic}
                      onChange={(e) => setFacPublic(e.target.checked)}
                    />
                    Public Directory
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={facStudentBookable}
                      onChange={(e) => setFacStudentBookable(e.target.checked)}
                    />
                    Student Bookable
                  </label>
                </div>
                <div className="flex items-end lg:col-span-2">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={busy || buildings.length === 0}
                  >
                    Register Facility
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="text-base">Registered Facilities</CardTitle>
              <Input
                className="max-w-xs"
                placeholder="Filter facilities..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </CardHeader>
            <CardContent>
              {filteredFacilities.length === 0 ? (
                <EmptyState
                  icon={<Building2 className="h-6 w-6" />}
                  title="No facilities registered"
                  description="Create a campus and building first, then register facilities."
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Facility</TableHead>
                      <TableHead>Type / Cap</TableHead>
                      <TableHead>Availability</TableHead>
                      <TableHead>Condition</TableHead>
                      <TableHead className="text-right">Archive</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredFacilities.map((f) => (
                      <TableRow key={f.id}>
                        <TableCell>
                          <p className="font-medium text-[#17231F]">{f.name}</p>
                          <p className="font-mono text-xs text-[#52635D]">
                            {f.code}
                          </p>
                        </TableCell>
                        <TableCell className="text-xs capitalize">
                          {f.facilityType.replace("_", " ")} • {f.capacity}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <StatusBadge status={f.availabilityStatus} />
                            <select
                              aria-label={`Availability for ${f.name}`}
                              value={f.availabilityStatus}
                              onChange={(e) =>
                                handleFacilityPatch(f.id, {
                                  availabilityStatus: e.target
                                    .value as FacilityItem["availabilityStatus"],
                                })
                              }
                              className="rounded border border-[#DCE5E0] bg-white px-2 py-1 text-xs"
                            >
                              <option value="available">Available</option>
                              <option value="occupied">Occupied</option>
                              <option value="maintenance">Maintenance</option>
                              <option value="closed">Closed</option>
                            </select>
                          </div>
                        </TableCell>
                        <TableCell>
                          <select
                            aria-label={`Condition for ${f.name}`}
                            value={f.conditionStatus}
                            onChange={(e) =>
                              handleFacilityPatch(f.id, {
                                conditionStatus: e.target
                                  .value as FacilityItem["conditionStatus"],
                              })
                            }
                            className="rounded border border-[#DCE5E0] bg-white px-2 py-1 text-xs"
                          >
                            <option value="good">Good</option>
                            <option value="fair">Fair</option>
                            <option value="needs_repair">Needs Repair</option>
                            <option value="critical">Critical</option>
                          </select>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            aria-label={`Archive ${f.name}`}
                            onClick={() => handleArchiveFacility(f.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="buildings" className="space-y-6 pt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Add Campus Building</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleCreateBuilding}
                className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
              >
                <div className="space-y-1">
                  <Label htmlFor="bldCampus">Campus</Label>
                  <select
                    id="bldCampus"
                    value={bldCampusId}
                    onChange={(e) => setBldCampusId(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-[#DCE5E0] bg-white px-3 text-sm"
                    required
                  >
                    {campuses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="bldCode">Code</Label>
                  <Input
                    id="bldCode"
                    placeholder="AB-A"
                    value={bldCode}
                    onChange={(e) => setBldCode(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="bldName">Building Name</Label>
                  <Input
                    id="bldName"
                    placeholder="Academic Block A"
                    value={bldName}
                    onChange={(e) => setBldName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="bldZone">Zone</Label>
                  <Input
                    id="bldZone"
                    placeholder="North Quad"
                    value={bldZone}
                    onChange={(e) => setBldZone(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="bldLat">Latitude</Label>
                  <Input
                    id="bldLat"
                    type="number"
                    step="any"
                    placeholder="28.5450"
                    value={bldLat}
                    onChange={(e) => setBldLat(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="bldLng">Longitude</Label>
                  <Input
                    id="bldLng"
                    type="number"
                    step="any"
                    placeholder="77.1926"
                    value={bldLng}
                    onChange={(e) => setBldLng(e.target.value)}
                  />
                </div>
                <div className="flex items-center pt-6 text-xs">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={bldPublic}
                      onChange={(e) => setBldPublic(e.target.checked)}
                    />
                    Public Directory Visible
                  </label>
                </div>
                <div className="flex items-end">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={busy || campuses.length === 0}
                  >
                    Create Building
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Campus Map (OpenStreetMap + Leaflet)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CampusLeafletMap
                buildings={mapPins}
                selectedBuildingId={selectedBuildingId}
                onSelectBuilding={setSelectedBuildingId}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="floors-rooms" className="grid gap-6 pt-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Layers className="h-4 w-4 text-[#145C45]" />
                Add Floor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateFloor} className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="flBuilding">Building</Label>
                  <select
                    id="flBuilding"
                    value={flBuildingId}
                    onChange={(e) => setFlBuildingId(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-[#DCE5E0] bg-white px-3 text-sm"
                    required
                  >
                    {buildings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.code} — {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="flNumber">Floor Number</Label>
                    <Input
                      id="flNumber"
                      type="number"
                      value={flNumber}
                      onChange={(e) => setFlNumber(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="flLabel">Label</Label>
                    <Input
                      id="flLabel"
                      value={flLabel}
                      onChange={(e) => setFlLabel(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={busy || buildings.length === 0}
                >
                  Add Floor
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Add Room</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateRoom} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="rmBuilding">Building</Label>
                    <select
                      id="rmBuilding"
                      value={rmBuildingId}
                      onChange={(e) => setRmBuildingId(e.target.value)}
                      className="flex h-10 w-full rounded-lg border border-[#DCE5E0] bg-white px-3 text-sm"
                      required
                    >
                      {buildings.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.code}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="rmFloor">Floor</Label>
                    <select
                      id="rmFloor"
                      value={rmFloorId}
                      onChange={(e) => setRmFloorId(e.target.value)}
                      className="flex h-10 w-full rounded-lg border border-[#DCE5E0] bg-white px-3 text-sm"
                      required
                    >
                      {floors
                        .filter((f) => f.buildingId === rmBuildingId)
                        .map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.label}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="rmNumber">Room No.</Label>
                    <Input
                      id="rmNumber"
                      placeholder="101"
                      value={rmNumber}
                      onChange={(e) => setRmNumber(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="rmName">Name</Label>
                    <Input
                      id="rmName"
                      placeholder="Seminar 101"
                      value={rmName}
                      onChange={(e) => setRmName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="rmCap">Capacity</Label>
                    <Input
                      id="rmCap"
                      type="number"
                      min={0}
                      value={rmCapacity}
                      onChange={(e) => setRmCapacity(e.target.value)}
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={busy || floors.length === 0}
                >
                  Add Room
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="campuses-depts" className="grid gap-6 pt-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Add Campus</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateCampus} className="flex gap-2">
                <Input
                  placeholder="Main Campus"
                  value={campusName}
                  onChange={(e) => setCampusName(e.target.value)}
                  required
                />
                <Button type="submit" variant="primary" disabled={busy}>
                  Create
                </Button>
              </form>
              <ul className="mt-4 space-y-1 text-sm text-[#52635D]">
                {campuses.map((c) => (
                  <li key={c.id}>• {c.name}</li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Add Department</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateDept} className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <Input
                    placeholder="Code (CSE)"
                    value={deptCode}
                    onChange={(e) => setDeptCode(e.target.value)}
                    required
                  />
                  <Input
                    className="col-span-2"
                    placeholder="Department Name"
                    value={deptName}
                    onChange={(e) => setDeptName(e.target.value)}
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <select
                    value={deptType}
                    onChange={(e) =>
                      setDeptType(e.target.value as "academic" | "operational")
                    }
                    className="flex h-10 flex-1 rounded-lg border border-[#DCE5E0] bg-white px-3 text-sm"
                  >
                    <option value="academic">Academic</option>
                    <option value="operational">Operational</option>
                  </select>
                  <Button type="submit" variant="primary" disabled={busy}>
                    Add Department
                  </Button>
                </div>
              </form>
              <ul className="mt-4 space-y-1 text-sm text-[#52635D]">
                {departments.map((d) => (
                  <li key={d.id}>
                    • <strong>{d.code}</strong> — {d.name} ({d.type})
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
