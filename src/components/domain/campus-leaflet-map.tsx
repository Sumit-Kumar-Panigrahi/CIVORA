"use client";

import "leaflet/dist/leaflet.css";
import * as React from "react";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface MapBuildingPin {
  id: string;
  code: string;
  name: string;
  zone?: string | null;
  latitude: number;
  longitude: number;
  facilityCount: number;
}

export function CampusLeafletMap({
  buildings,
  selectedBuildingId,
  onSelectBuilding,
}: {
  buildings: MapBuildingPin[];
  selectedBuildingId: string;
  onSelectBuilding: (buildingId: string) => void;
}) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const mapRef = React.useRef<import("leaflet").Map | null>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container || buildings.length === 0) return;

    let cancelled = false;

    async function initMap() {
      const L = await import("leaflet");
      if (cancelled || !container) return;

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      const center: [number, number] = [
        buildings[0].latitude,
        buildings[0].longitude,
      ];
      const map = L.map(container, { scrollWheelZoom: false }).setView(
        center,
        16
      );
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      for (const b of buildings) {
        const isSelected = b.id === selectedBuildingId;
        const marker = L.circleMarker([b.latitude, b.longitude], {
          radius: isSelected ? 10 : 8,
          color: "#145C45",
          fillColor: isSelected ? "#145C45" : "#2F9E72",
          fillOpacity: 0.9,
          weight: 2,
        }).addTo(map);

        const popup = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = b.name;
        popup.appendChild(title);
        popup.appendChild(document.createTextNode(` (${b.code})`));
        popup.appendChild(document.createElement("br"));
        popup.appendChild(document.createTextNode(`${b.facilityCount} facilities`));
        marker.bindPopup(popup);
        marker.on("click", () => onSelectBuilding(b.id));
      }
    }

    initMap();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [buildings, selectedBuildingId, onSelectBuilding]);

  if (buildings.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-[#DCE5E0] bg-white p-6 text-center text-sm text-[#52635D]">
        <MapPin className="mb-2 h-6 w-6 text-[#145C45]" aria-hidden="true" />
        <p className="font-medium text-[#17231F]">No geo-located buildings yet</p>
        <p className="text-xs">
          Add latitude and longitude coordinates to buildings to display them on
          the OpenStreetMap campus view.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        className="h-72 w-full overflow-hidden rounded-xl border border-[#DCE5E0] bg-[#EAF3FF]/40"
        aria-label="Interactive OpenStreetMap campus map"
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant={selectedBuildingId === "all" ? "primary" : "outline"}
          onClick={() => onSelectBuilding("all")}
        >
          All Buildings
        </Button>
        {buildings.map((b) => (
          <Button
            key={b.id}
            type="button"
            size="sm"
            variant={selectedBuildingId === b.id ? "primary" : "outline"}
            onClick={() => onSelectBuilding(b.id)}
          >
            {b.code} — {b.name}
          </Button>
        ))}
      </div>
    </div>
  );
}
