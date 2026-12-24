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
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  CampusZoneMap,
  type PublicDirectoryBuildingPin,
} from "@/components/public/campus-zone-map";

export interface PublicDirectoryFacility {
  id: string;
  institutionName: string;
  isDemo: boolean;
  code: string;
  name: string;
  buildingName: string;
  buildingCode: string;
  zone: string | null;
  facilityType: string;
  capacity: number;
  availabilityStatus: string;
  conditionStatus: string;
  studentBookable: boolean;
  facultyBookable: boolean;
  summary: string | null;
  equipment: string[];
}

interface PublicDirectoryApiResponse {
  ok?: boolean;
  data?: unknown;
  error?: { message?: string };
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asBoolean(value: unknown): boolean {
  return value === true;
}

function normalizeFacility(raw: unknown): PublicDirectoryFacility | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Record<string, unknown>;
  const id = asString(item.id);
  const code = asString(item.code);
  const name = asString(item.name);
  if (!id || !code || !name) return null;

  return {
    id,
    institutionName: asString(item.institutionName, "Public Campus"),
    isDemo: asBoolean(item.isDemo),
    code,
    name,
    buildingName: asString(item.buildingName),
    buildingCode: asString(item.buildingCode),
    zone: typeof item.zone === "string" ? item.zone : null,
    facilityType: asString(item.facilityType, "facility"),
    capacity: asNumber(item.capacity),
    availabilityStatus: asString(item.availabilityStatus, "unknown"),
    conditionStatus: asString(item.conditionStatus, "unknown"),
    studentBookable: asBoolean(item.studentBookable),
    facultyBookable: asBoolean(item.facultyBookable),
    summary: typeof item.summary === "string" ? item.summary : null,
    equipment: Array.isArray(item.equipment)
      ? item.equipment.filter((e): e is string => typeof e === "string")
      : [],
  };
}

function formatLabel(value: string): string {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

type LoadStatus = "loading" | "success" | "error";

/**
 * Public campus directory explorer backed by the privacy-filtered
 * `/api/public/directory` endpoint. Only fields returned by that endpoint are rendered.
 */
export function DirectoryExplorer() {
  const [facilities, setFacilities] = React.useState<PublicDirectoryFacility[]>(
    []
  );
  const [status, setStatus] = React.useState<LoadStatus>("loading");
  const [reloadKey, setReloadKey] = React.useState(0);
  const [search, setSearch] = React.useState("");
  const [selectedBuilding, setSelectedBuilding] = React.useState("all");
  const [selectedType, setSelectedType] = React.useState<string>("all");
  const [selectedAvailability, setSelectedAvailability] =
    React.useState<string>("all");
  const [activeFacility, setActiveFacility] =
    React.useState<PublicDirectoryFacility | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();

    async function loadDirectory() {
      setStatus("loading");
      try {
        const res = await fetch("/api/public/directory", {
          method: "GET",
          headers: { Accept: "application/json" },
          cache: "no-store",
          signal: controller.signal,
        });
        const json = (await res.json()) as PublicDirectoryApiResponse;
        if (!res.ok || !json.ok || !Array.isArray(json.data)) {
          throw new Error("Directory request failed");
        }
        const normalized = json.data
          .map(normalizeFacility)
          .filter((f): f is PublicDirectoryFacility => f !== null);
        setFacilities(normalized);
        setStatus("success");
      } catch {
        if (controller.signal.aborted) return;
        setFacilities([]);
        setStatus("error");
      }
    }

    loadDirectory();
    return () => controller.abort();
  }, [reloadKey]);

  const facilityTypes = React.useMemo(
    () =>
      Array.from(new Set(facilities.map((facility) => facility.facilityType))).sort(),
    [facilities]
  );

  const availabilityStatuses = React.useMemo(
    () =>
      Array.from(
        new Set(facilities.map((facility) => facility.availabilityStatus))
      ).sort(),
    [facilities]
  );

  const buildings = React.useMemo<PublicDirectoryBuildingPin[]>(() => {
    const byName = new Map<string, PublicDirectoryBuildingPin>();
    for (const facility of facilities) {
      const buildingName = facility.buildingName || "Unassigned Building";
      const existing = byName.get(buildingName);
      if (existing) {
        existing.facilityCount += 1;
      } else {
        byName.set(buildingName, {
          code: facility.buildingCode || "—",
          name: buildingName,
          zone: facility.zone,
          facilityCount: 1,
        });
      }
    }
    return Array.from(byName.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [facilities]);

  const filteredFacilities = React.useMemo(() => {
    const query = search.trim().toLowerCase();
    return facilities.filter((facility) => {
      if (
        selectedBuilding !== "all" &&
        (facility.buildingName || "Unassigned Building") !== selectedBuilding
      ) {
        return false;
      }
      if (
        selectedType !== "all" &&
        facility.facilityType !== selectedType
      ) {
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
        facility.buildingName.toLowerCase().includes(query) ||
        facility.facilityType.toLowerCase().includes(query) ||
        facility.institutionName.toLowerCase().includes(query)
      );
    });
  }, [facilities, search, selectedBuilding, selectedType, selectedAvailability]);

  const resetFilters = () => {
    setSearch("");
    setSelectedBuilding("all");
    setSelectedType("all");
    setSelectedAvailability("all");
  };

  if (status === "loading") {
    return (
      <div
        className="space-y-6"
        aria-busy="true"
        aria-label="Loading public campus directory"
      >
        <Card>
          <CardContent className="p-4 sm:p-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((index) => (
                <div key={index} className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-10 w-full rounded-lg" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {[0, 1, 2, 3].map((index) => (
              <div
                key={index}
                className="space-y-3 rounded-xl border border-[#DCE5E0] bg-white p-5"
              >
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-9 w-full rounded-lg" />
              </div>
            ))}
          </div>
          <div className="lg:col-span-5">
            <Skeleton className="h-72 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <ErrorState
        title="Unable to load the public campus directory"
        description="We could not retrieve publicly listed campus facilities right now. Please try again in a moment."
        onRetry={() => setReloadKey((key) => key + 1)}
      />
    );
  }

  if (facilities.length === 0) {
    return (
      <EmptyState
        title="No public facilities listed yet"
        description="Publicly visible campus facilities from participating institutions will appear here once administrators publish them."
      />
    );
  }

  const hasActiveFilters =
    search ||
    selectedBuilding !== "all" ||
    selectedType !== "all" ||
    selectedAvailability !== "all";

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
                  placeholder="Name, code, building, or institution..."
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
                {buildings.map((building) => (
                  <option key={building.name} value={building.name}>
                    {building.name}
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
                <option value="all">All Facility Types</option>
                {facilityTypes.map((type) => (
                  <option key={type} value={type}>
                    {formatLabel(type)}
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
                {availabilityStatuses.map((availability) => (
                  <option key={availability} value={availability}>
                    {formatLabel(availability)}
                  </option>
                ))}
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
            {facilities.length}
          </span>{" "}
          publicly listed facilities
        </p>

        {hasActiveFilters && (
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
                      {facility.buildingName || "Unassigned Building"}
                      {facility.zone ? ` · ${facility.zone}` : ""}
                    </p>
                    <p className="text-[11px] text-[#52635D]">
                      {facility.institutionName}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#52635D]">
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatLabel(facility.facilityType)}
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
            buildings={buildings}
            selectedBuilding={selectedBuilding}
            onSelectBuilding={setSelectedBuilding}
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
                {activeFacility.buildingName || "Unassigned Building"}
                {activeFacility.zone ? ` · ${activeFacility.zone}` : ""}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 text-sm">
              <p className="leading-relaxed text-[#52635D]">
                {activeFacility.summary ?? "No facility summary provided."}
              </p>

              <dl className="grid grid-cols-2 gap-3 rounded-lg border border-[#DCE5E0] bg-[#F8FAF8] p-3 text-xs">
                <div>
                  <dt className="text-[#52635D]">Facility Type</dt>
                  <dd className="mt-0.5 font-semibold text-[#17231F]">
                    {formatLabel(activeFacility.facilityType)}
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
                  <dt className="text-[#52635D]">Institution</dt>
                  <dd className="mt-0.5 font-semibold text-[#17231F]">
                    {activeFacility.institutionName}
                  </dd>
                </div>
              </dl>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#52635D]">
                  Listed Equipment
                </p>
                {activeFacility.equipment.length === 0 ? (
                  <p className="text-xs text-[#52635D]">
                    No equipment listed for this facility.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {activeFacility.equipment.map((eq) => (
                      <Badge key={eq} variant="neutral">
                        {eq}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
