"use client";

import * as React from "react";
import { Building2, Search } from "lucide-react";
import {
  CampusLeafletMap,
  type MapBuildingPin,
} from "@/components/domain/campus-leaflet-map";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface DirectoryFacilityItem {
  id: string;
  code: string;
  name: string;
  buildingId: string;
  buildingName: string;
  buildingCode: string;
  floorLabel?: string | null;
  roomNumber?: string | null;
  facilityType: string;
  capacity: number;
  availabilityStatus: string;
  conditionStatus: string;
  studentBookable: boolean;
  facultyBookable: boolean;
  requiresApproval: boolean;
  summary?: string | null;
}

export function WorkspaceDirectory({
  buildings,
  facilities,
}: {
  buildings: MapBuildingPin[];
  facilities: DirectoryFacilityItem[];
}) {
  const [search, setSearch] = React.useState("");
  const [selectedBuildingId, setSelectedBuildingId] = React.useState("all");
  const [selectedType, setSelectedType] = React.useState("all");
  const [activeFacility, setActiveFacility] =
    React.useState<DirectoryFacilityItem | null>(null);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return facilities.filter((f) => {
      if (selectedBuildingId !== "all" && f.buildingId !== selectedBuildingId) {
        return false;
      }
      if (selectedType !== "all" && f.facilityType !== selectedType) {
        return false;
      }
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.code.toLowerCase().includes(q) ||
        f.buildingName.toLowerCase().includes(q)
      );
    });
  }, [facilities, search, selectedBuildingId, selectedType]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Interactive Campus Map</CardTitle>
        </CardHeader>
        <CardContent>
          <CampusLeafletMap
            buildings={buildings}
            selectedBuildingId={selectedBuildingId}
            onSelectBuilding={setSelectedBuildingId}
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="grid gap-4 p-4 sm:grid-cols-3">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="dir-search">Search Facilities</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#52635D]" />
              <Input
                id="dir-search"
                className="pl-9"
                placeholder="Search by facility name, code, or building..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dir-type">Facility Type</Label>
            <select
              id="dir-type"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="flex h-10 w-full rounded-lg border border-[#DCE5E0] bg-white px-3 py-2 text-sm text-[#17231F]"
            >
              <option value="all">All Types</option>
              <option value="classroom">Classroom</option>
              <option value="lab">Laboratory</option>
              <option value="library">Library</option>
              <option value="seminar_hall">Seminar Hall</option>
              <option value="auditorium">Auditorium</option>
              <option value="common_area">Common Area</option>
              <option value="hostel">Hostel</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-6 w-6" />}
          title="No matching facilities"
          description="Try clearing your search or building filter to view all registered institutional facilities."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                setSelectedBuildingId("all");
                setSelectedType("all");
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((f) => (
            <Card key={f.id} className="flex flex-col justify-between">
              <CardHeader className="space-y-2 pb-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-[#52635D]">
                    {f.code}
                  </span>
                  <StatusBadge status={f.availabilityStatus} />
                </div>
                <CardTitle className="text-base">{f.name}</CardTitle>
                <p className="text-xs text-[#52635D]">
                  {f.buildingName}
                  {f.floorLabel ? ` • ${f.floorLabel}` : ""}
                  {f.roomNumber ? ` • Room ${f.roomNumber}` : ""}
                </p>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="neutral" className="capitalize">
                    {f.facilityType.replace("_", " ")}
                  </Badge>
                  <Badge variant="info">Capacity: {f.capacity}</Badge>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  onClick={() => setActiveFacility(f)}
                >
                  Inspect Facility
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={activeFacility !== null}
        onOpenChange={(open) => !open && setActiveFacility(null)}
      >
        <DialogContent>
          {activeFacility && (
            <>
              <DialogHeader>
                <DialogTitle>{activeFacility.name}</DialogTitle>
                <DialogDescription>
                  {activeFacility.code} • {activeFacility.buildingName}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-sm text-[#52635D]">
                <p>{activeFacility.summary ?? "No facility summary provided."}</p>
                <div className="grid grid-cols-2 gap-2 rounded-lg border border-[#DCE5E0] bg-[#F8FAF8] p-3 text-xs">
                  <div>
                    <span className="font-medium text-[#17231F]">Capacity:</span>{" "}
                    {activeFacility.capacity}
                  </div>
                  <div>
                    <span className="font-medium text-[#17231F]">Condition:</span>{" "}
                    {activeFacility.conditionStatus.replace("_", " ")}
                  </div>
                  <div>
                    <span className="font-medium text-[#17231F]">Student Bookable:</span>{" "}
                    {activeFacility.studentBookable ? "Yes" : "No"}
                  </div>
                  <div>
                    <span className="font-medium text-[#17231F]">Faculty Bookable:</span>{" "}
                    {activeFacility.facultyBookable ? "Yes" : "No"}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
