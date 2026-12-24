"use client";

import * as React from "react";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PublicDirectoryBuildingPin {
  code: string;
  name: string;
  zone: string | null;
  facilityCount: number;
}

export interface CampusZoneMapProps {
  buildings: PublicDirectoryBuildingPin[];
  selectedBuilding: string;
  onSelectBuilding: (buildingName: string) => void;
}

/**
 * Accessible schematic campus zone map for publicly listed buildings.
 * Shows only buildings derived from the privacy-filtered public directory API.
 */
export function CampusZoneMap({
  buildings,
  selectedBuilding,
  onSelectBuilding,
}: CampusZoneMapProps) {
  const handleToggle = (pin: PublicDirectoryBuildingPin) => {
    if (selectedBuilding === pin.name) {
      onSelectBuilding("all");
    } else {
      onSelectBuilding(pin.name);
    }
  };

  return (
    <div className="rounded-xl border border-[#DCE5E0] bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-[#145C45]" aria-hidden="true" />
          <h3 className="font-display text-sm font-semibold text-[#17231F]">
            Public Campus Zone Map
          </h3>
        </div>
        <span className="text-[11px] font-medium text-[#52635D]">
          Click a building to filter
        </span>
      </div>

      <div className="overflow-hidden rounded-lg border border-[#DCE5E0] bg-[#F8FAF8]">
        <svg
          viewBox="0 0 420 260"
          className="h-auto w-full"
          role="img"
          aria-label="Schematic illustration of publicly listed campus buildings"
        >
          {/* Campus grounds & pathways */}
          <rect width="420" height="260" fill="#F8FAF8" />
          <path
            d="M40 135 Q210 120 380 145"
            stroke="#DCE5E0"
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M205 30 L205 235"
            stroke="#DCE5E0"
            strokeWidth="10"
            fill="none"
            strokeLinecap="round"
          />

          {/* Green quad lawn */}
          <rect
            x="145"
            y="112"
            width="95"
            height="48"
            rx="10"
            fill="#E8F7F0"
            stroke="#2F9E72"
            strokeOpacity="0.35"
          />
          <text
            x="192"
            y="139"
            textAnchor="middle"
            className="fill-[#145C45] text-[9px] font-medium"
          >
            Central Quad
          </text>

          {/* Building footprints */}
          <rect x="78" y="64" width="80" height="44" rx="6" fill="#FFFFFF" stroke="#DCE5E0" />
          <rect x="228" y="80" width="82" height="46" rx="6" fill="#FFFFFF" stroke="#DCE5E0" />
          <rect x="150" y="156" width="84" height="44" rx="6" fill="#FFFFFF" stroke="#DCE5E0" />
          <rect x="278" y="172" width="84" height="48" rx="6" fill="#FFFFFF" stroke="#DCE5E0" />
        </svg>
      </div>

      {buildings.length === 0 ? (
        <p className="mt-3 rounded-lg border border-dashed border-[#DCE5E0] bg-[#F8FAF8] px-3 py-4 text-center text-xs text-[#52635D]">
          No publicly listed buildings are available yet.
        </p>
      ) : (
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {buildings.map((pin) => {
            const active = selectedBuilding === pin.name;
            const count = pin.facilityCount;
            return (
              <button
                key={`${pin.code}-${pin.name}`}
                type="button"
                onClick={() => handleToggle(pin)}
                aria-pressed={active}
                className={cn(
                  "flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#145C45]",
                  active
                    ? "border-[#145C45] bg-[#145C45] text-white"
                    : "border-[#DCE5E0] bg-[#F8FAF8] text-[#17231F] hover:border-[#145C45]/50"
                )}
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">{pin.name}</p>
                  <p
                    className={cn(
                      "truncate text-[11px]",
                      active ? "text-[#E8F7F0]" : "text-[#52635D]"
                    )}
                  >
                    {pin.zone || pin.code}
                  </p>
                </div>
                <span
                  className={cn(
                    "ml-2 shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[11px] tabular-nums",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-white text-[#145C45] border border-[#DCE5E0]"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
