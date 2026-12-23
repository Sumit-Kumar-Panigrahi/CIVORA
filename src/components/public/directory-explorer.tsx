"use client";

import * as React from "react";
import { Building2, Search, Users } from "lucide-react";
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
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { CampusZoneMap } from "@/components/public/campus-zone-map";
import {
  DEMO_BUILDINGS,
  DEMO_CAMPUS_FACILITIES,
  type PublicDemoFacility,
} from "@/lib/public-demo-data";

const FACILITY_TYPES = [
  "all",
  "Classroom",
  "Laboratory",
  "Library",
  "Seminar Hall",
  "Auditorium",
] as const;

/**
 * Interactive public campus directory explorer for Civora University — Demo Campus.
 */
export function DirectoryExplorer() {
  const [search, setSearch] = React.useState("");
  const [selectedBuilding, setSelectedBuilding] = React.useState("all");
  const [selectedType, setSelectedType] = React.useState<string>("all");
  const [selectedAvailability, setSelectedAvailability] =
    React.useState<string>("all");
  const [activeFacility, setActiveFacility] =
    React.useState<PublicDemoFacility | null>(null);

  const facilityCountsByBuilding = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const facility of DEMO_CAMPUS_FACILITIES) {
      counts[facility.building] = (counts[facility.building] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredFacilities = React.useMemo(() => {
    const query = search.trim().toLowerCase();
    return DEMO_CAMPUS_FACILITIES.filter((facility) => {
      if (
        selectedBuilding !== "all" &&
        facility.building !== selectedBuilding
      ) {
        return false;
      }
      if (selectedType !== "all" && facility.type !== selectedType) {
        return false;
      }
      if (
        selectedAvailability !== "all" &&
        facility.availabilityStatus !== selectedAvailability
      ) {
        return false;
      }
      if (!query) return true;
      return (
        facility.name.toLowerCase().includes(query) ||
        facility.code.toLowerCase().includes(query) ||
        facility.building.toLowerCase().includes(query) ||
        facility.type.toLowerCase().includes(query)
      );
    });
  }, [search, selectedBuilding, selectedType, selectedAvailability]);

  const resetFilters = () => {
    setSearch("");
    setSelectedBuilding("all");
    setSelectedType("all");
    setSelectedAvailability("all");
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="dir-search">Search Facilities</Label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[#52635D]"
                  aria-hidden="true"
                />
                <Input
                  id="dir-search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Name, code, or building..."
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dir-building">Building</Label>
              <Select
                id="dir-building"
                value={selectedBuilding}
                onChange={(e) => setSelectedBuilding(e.target.value)}
              >
                <option value="all">All Public Buildings</option>
                {DEMO_BUILDINGS.map((b) => (
                  <option key={b.code} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dir-type">Facility Type</Label>
              <Select
                id="dir-type"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
              >
                {FACILITY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type === "all" ? "All Facility Types" : type}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="dir-availability">Availability</Label>
              <Select
                id="dir-availability"
                value={selectedAvailability}
                onChange={(e) => setSelectedAvailability(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="available">Available</option>
                <option value="in_progress">In Progress / Scheduled</option>
                <option value="pending_approval">Pending Approval</option>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-[#52635D]" aria-live="polite">
          Showing{" "}
          <span className="font-semibold tabular-nums text-[#17231F]">
            {filteredFacilities.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold tabular-nums text-[#17231F]">
            {DEMO_CAMPUS_FACILITIES.length}
          </span>{" "}
          publicly visible Demo Campus facilities
        </p>

        {(search ||
          selectedBuilding !== "all" ||
          selectedType !== "all" ||
          selectedAvailability !== "all") && (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            Reset Filters
          </Button>
        )}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {filteredFacilities.length === 0 ? (
            <EmptyState
              title="No matching public facilities"
              description="Try clearing your search query or adjusting the building, facility type, or availability filters."
              action={
                <Button variant="outline" onClick={resetFilters}>
                  Reset All Filters
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredFacilities.map((facility) => (
                <Card
                  key={facility.id}
                  className="flex flex-col justify-between transition-colors hover:border-[#145C45]/40"
                >
                  <CardHeader className="space-y-2 pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#145C45]">
                        {facility.code}
                      </span>
                      <StatusBadge status={facility.availabilityStatus} />
                    </div>
                    <CardTitle className="text-base">{facility.name}</CardTitle>
                    <p className="text-xs text-[#52635D]">
                      {facility.building} · {facility.floor} · Room{" "}
                      {facility.roomNumber}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#52635D]">
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {facility.type}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        Capacity {facility.capacity}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#DCE5E0] pt-3">
                      <Badge variant="neutral">
                        {facility.studentBookable
                          ? "Student & Faculty Eligible"
                          : facility.facultyBookable
                            ? "Faculty Eligible"
                            : "Open Access"}
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setActiveFacility(facility)}
                      >
                        Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-24 lg:col-span-5">
          <CampusZoneMap
            selectedBuilding={selectedBuilding}
            onSelectBuilding={setSelectedBuilding}
            facilityCountsByBuilding={facilityCountsByBuilding}
          />
        </div>
      </div>

      <Dialog
        open={activeFacility !== null}
        onOpenChange={(open) => {
          if (!open) setActiveFacility(null);
        }}
      >
        {activeFacility && (
          <DialogContent>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-[#145C45]">
                  {activeFacility.code}
                </span>
                <StatusBadge status={activeFacility.availabilityStatus} />
              </div>
              <DialogTitle>{activeFacility.name}</DialogTitle>
              <DialogDescription>
                {activeFacility.building} · {activeFacility.floor} · Room{" "}
                {activeFacility.roomNumber}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 text-sm">
              <p className="leading-relaxed text-[#52635D]">
                {activeFacility.summary}
              </p>

              <dl className="grid grid-cols-2 gap-3 rounded-lg border border-[#DCE5E0] bg-[#F8FAF8] p-3 text-xs">
                <div>
                  <dt className="text-[#52635D]">Facility Type</dt>
                  <dd className="mt-0.5 font-semibold text-[#17231F]">
                    {activeFacility.type}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#52635D]">Seating Capacity</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums text-[#17231F]">
                    {activeFacility.capacity}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#52635D]">Condition Status</dt>
                  <dd className="mt-1">
                    <StatusBadge status={activeFacility.conditionStatus} />
                  </dd>
                </div>
                <div>
                  <dt className="text-[#52635D]">Dataset Scope</dt>
                  <dd className="mt-0.5 font-semibold text-[#17231F]">
                    Demo Campus (Public)
                  </dd>
                </div>
              </dl>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#52635D]">
                  Listed Equipment
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeFacility.equipment.map((eq) => (
                    <Badge key={eq} variant="neutral">
                      {eq}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
