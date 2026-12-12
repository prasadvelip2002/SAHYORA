"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PropertySummary } from "@/types";
import {
  Layers,
  Navigation,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Star,
  ExternalLink,
  TreePine,
  X,
  MapPin,
  Compass,
  Search
} from "lucide-react";

interface SanctuaryMapProps {
  properties: PropertySummary[];
  selectedPropertyId?: string | null;
  hoveredPropertyId?: string | null;
  onSelectProperty?: (property: PropertySummary) => void;
  centerLat?: number;
  centerLng?: number;
  zoom?: number;
  userCoords?: { lat: number; lng: number } | null;
  userPincode?: string | null;
  radiusKm?: number;
  className?: string;
  height?: string;
  showControls?: boolean;
}

export default function SanctuaryMap({
  properties,
  selectedPropertyId,
  hoveredPropertyId,
  onSelectProperty,
  centerLat = 14.8,
  centerLng = 74.6,
  zoom = 9,
  userCoords,
  userPincode,
  radiusKm,
  className = "",
  height = "420px",
  showControls = true,
}: SanctuaryMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<Record<string, any>>({});
  const userMarkerRef = useRef<any>(null);
  const radiusCircleRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);

  const [mapType, setMapType] = useState<"terrain" | "satellite">("terrain");
  const [activePopupProp, setActivePopupProp] = useState<PropertySummary | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [mapSearch, setMapSearch] = useState("");

  const visibleProperties = React.useMemo(() => {
    const q = mapSearch.trim().toLowerCase();
    if (!q) return properties;
    return properties.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.destinationName && p.destinationName.toLowerCase().includes(q)) ||
        (p.pincode && p.pincode.includes(q))
    );
  }, [properties, mapSearch]);

  // 1. Ensure Leaflet CSS is dynamically attached in document.head
  useEffect(() => {
    if (typeof document !== "undefined") {
      const cssId = "leaflet-direct-cdn-css";
      if (!document.getElementById(cssId)) {
        const link = document.createElement("link");
        link.id = cssId;
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        link.crossOrigin = "";
        document.head.appendChild(link);
      }
    }
  }, []);

  // 2. Initialize Leaflet Map Instance
  useEffect(() => {
    let isMounted = true;
    if (!mapContainerRef.current) return;

    import("leaflet").then((L) => {
      if (!isMounted || !mapContainerRef.current) return;

      // Clean existing instance
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      // Initial coordinates
      let initialLat = centerLat;
      let initialLng = centerLng;
      const validProps = properties.filter((p) => p.latitude && p.longitude);
      if (validProps.length > 0) {
        initialLat = validProps.reduce((s, p) => s + (p.latitude || 0), 0) / validProps.length;
        initialLng = validProps.reduce((s, p) => s + (p.longitude || 0), 0) / validProps.length;
      }

      const map = L.map(mapContainerRef.current, {
        center: [initialLat, initialLng],
        zoom: zoom,
        zoomControl: false,
        attributionControl: true,
      });

      // Standard OpenStreetMap Eco/Street tiles
      const tileUrl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
      const tileLayer = L.tileLayer(tileUrl, {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
        subdomains: ["a", "b", "c"],
      }).addTo(map);

      tileLayerRef.current = tileLayer;
      mapInstanceRef.current = map;
      setIsReady(true);

      // CRUCIAL: Invalidate size repeatedly to prevent blank tile bug in flex/grid layouts
      const triggerInvalidate = () => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      };

      triggerInvalidate();
      const t1 = setTimeout(triggerInvalidate, 100);
      const t2 = setTimeout(triggerInvalidate, 400);
      const t3 = setTimeout(triggerInvalidate, 800);
      const t4 = setTimeout(triggerInvalidate, 1500);

      // Watch container resize
      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver !== "undefined" && mapContainerRef.current) {
        ro = new ResizeObserver(() => triggerInvalidate());
        ro.observe(mapContainerRef.current);
      }

      // Initial bounds fit
      if (validProps.length > 1) {
        const bounds = L.latLngBounds(validProps.map((p) => [p.latitude!, p.longitude!]));
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
      }

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        clearTimeout(t4);
        if (ro) ro.disconnect();
      };
    });

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []); // Run once on mount

  // 3. Tile layer switch between Eco Terrain & Satellite
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    import("leaflet").then((L) => {
      if (!mapInstanceRef.current) return;
      if (tileLayerRef.current) {
        mapInstanceRef.current.removeLayer(tileLayerRef.current);
      }

      const tileUrl =
        mapType === "satellite"
          ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

      tileLayerRef.current = L.tileLayer(tileUrl, {
        attribution:
          mapType === "satellite"
            ? "&copy; Esri"
            : "&copy; OpenStreetMap contributors",
        maxZoom: 19,
        subdomains: ["a", "b", "c"],
      }).addTo(mapInstanceRef.current);

      mapInstanceRef.current.invalidateSize();
    });
  }, [mapType]);

  // 4. Update Sanctuary Markers
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    import("leaflet").then((L) => {
      const map = mapInstanceRef.current;
      if (!map) return;

      // Clear previous markers
      Object.values(markersRef.current).forEach((marker: any) => {
        if (marker) map.removeLayer(marker);
      });
      markersRef.current = {};

      // Add pins
      const escapeHtml = (str: string) =>
        str
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");

      visibleProperties.forEach((prop) => {
        if (!prop.latitude || !prop.longitude) return;

        const isSelected = selectedPropertyId === prop.id;
        const isHovered = hoveredPropertyId === prop.id;

        const markerHtml = `
          <div class="sanctuary-map-marker group cursor-pointer transition-all duration-200 transform ${
            isSelected || isHovered ? "scale-110 z-50" : "scale-100 z-10"
          }">
            <div class="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-md border transition-all ${
              isSelected || isHovered
                ? "bg-[#0A201A] text-[#65E6B5] border-[#65E6B5] ring-2 ring-[#65E6B5]/50 scale-105"
                : "bg-[#173D32] text-white border-white/80 hover:bg-[#0A201A] hover:border-[#65E6B5]"
            }">
              <span class="text-[10px]">🌲</span>
              <span class="tracking-tight font-sans font-extrabold">₹${prop.startingPrice.toLocaleString("en-IN")}</span>
            </div>
            <div class="w-1.5 h-1.5 bg-[#173D32] rounded-full mx-auto -mt-0.5 shadow-xs"></div>
          </div>
        `;

        const customIcon = L.divIcon({
          html: markerHtml,
          className: "custom-sanctuary-pin",
          iconSize: [72, 28],
          iconAnchor: [36, 28],
        });

        const marker = L.marker([prop.latitude, prop.longitude], {
          icon: customIcon,
          title: prop.name,
        }).addTo(map);

        marker.bindPopup(
          `<div style="min-width:170px;font-family:sans-serif;">
            <div style="font-size:10px;font-weight:700;color:#2E6F5B;text-transform:uppercase;">${escapeHtml(prop.destinationName || "")}</div>
            <div style="font-size:13px;font-weight:800;color:#173D32;margin:3px 0 6px;">${escapeHtml(prop.name)}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span style="font-size:13px;font-weight:800;color:#173D32;">₹${prop.startingPrice.toLocaleString("en-IN")}<small style="font-weight:500;color:#596A61;"> /night</small></span>
              <a href="/stays/${encodeURIComponent(prop.slug)}" style="background:#173D32;color:#fff;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;text-decoration:none;">View &rarr;</a>
            </div>
          </div>`,
          { offset: [0, -14] }
        );

        marker.on("click", () => {
          setActivePopupProp(prop);
          if (onSelectProperty) onSelectProperty(prop);
          map.flyTo([prop.latitude!, prop.longitude!], Math.max(map.getZoom(), 13), {
            duration: 0.8,
          });
        });

        markersRef.current[prop.id] = marker;
      });

      // Fit bounds if appropriate
      const validProps = visibleProperties.filter((p) => p.latitude && p.longitude);
      if (validProps.length > 0 && !selectedPropertyId) {
        const points: [number, number][] = validProps.map((p) => [p.latitude!, p.longitude!]);
        if (userCoords) points.push([userCoords.lat, userCoords.lng]);
        if (points.length > 1) {
          const bounds = L.latLngBounds(points);
          map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
        } else if (points.length === 1) {
          map.setView(points[0], 13);
        }
      }
    });
  }, [visibleProperties, selectedPropertyId, hoveredPropertyId, userCoords]);

  // 5. Update User Location / PIN Pin
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    import("leaflet").then((L) => {
      const map = mapInstanceRef.current;
      if (!map) return;

      if (userMarkerRef.current) {
        map.removeLayer(userMarkerRef.current);
        userMarkerRef.current = null;
      }
      if (radiusCircleRef.current) {
        map.removeLayer(radiusCircleRef.current);
        radiusCircleRef.current = null;
      }

      if (userCoords) {
        const userHtml = `
          <div class="user-gps-pulse relative flex items-center justify-center">
            <div class="absolute w-12 h-12 bg-emerald-400/35 rounded-full animate-ping"></div>
            <div class="relative w-7 h-7 bg-gradient-to-tr from-[#173D32] to-[#65E6B5] text-white rounded-full flex items-center justify-center border-2 border-white shadow-2xl">
              <span class="text-xs">📍</span>
            </div>
          </div>
        `;

        const userIcon = L.divIcon({
          html: userHtml,
          className: "user-location-pin",
          iconSize: [44, 44],
          iconAnchor: [22, 22],
        });

        userMarkerRef.current = L.marker([userCoords.lat, userCoords.lng], {
          icon: userIcon,
          zIndexOffset: 1000,
        }).addTo(map);

        if (userPincode) {
          userMarkerRef.current.bindTooltip(
            `<b>PIN: ${userPincode}</b><br><span style="font-size:11px">Your Location</span>`,
            { permanent: false, direction: "top", offset: [0, -22] }
          );
        }

        if (radiusKm && radiusKm > 0 && radiusKm < 900) {
          radiusCircleRef.current = L.circle([userCoords.lat, userCoords.lng], {
            radius: radiusKm * 1000,
            color: "#65E6B5",
            fillColor: "#65E6B5",
            fillOpacity: 0.1,
            weight: 2,
            dashArray: "6, 6",
          }).addTo(map);
        }

        map.flyTo([userCoords.lat, userCoords.lng], Math.max(map.getZoom(), 11), {
          duration: 1,
        });
      }
    });
  }, [userCoords, userPincode, radiusKm]);

  // Map Controls
  const handleZoomIn = () => mapInstanceRef.current?.zoomIn();
  const handleZoomOut = () => mapInstanceRef.current?.zoomOut();

  const handleFitAll = () => {
    if (!mapInstanceRef.current) return;
    import("leaflet").then((L) => {
      const validProps = properties.filter((p) => p.latitude && p.longitude);
      if (validProps.length === 0) return;
      const points: [number, number][] = validProps.map((p) => [p.latitude!, p.longitude!]);
      if (userCoords) points.push([userCoords.lat, userCoords.lng]);
      mapInstanceRef.current.fitBounds(L.latLngBounds(points), { padding: [40, 40] });
    });
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo([coords.lat, coords.lng], 13, { duration: 1.2 });
        }
      },
      () => {
        setIsLocating(false);
        alert("Unable to retrieve location. Please grant browser location permissions.");
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-[#DCE4DF] shadow-md bg-[#E8EFEA] min-h-[380px] ${className}`}
      style={{ height: height.includes("px") || height.includes("vh") || height.includes("%") ? height : `${height}px` }}
    >
      {/* Underlying Map Div */}
      <div ref={mapContainerRef} className="w-full h-full min-h-[380px] z-0" />

      {/* Top-Left In-Map Search & Marker Count */}
      {showControls && properties.length > 1 && (
        <div className="absolute top-4 left-4 right-16 max-w-xs z-20 flex items-center gap-2 bg-white/95 backdrop-blur-md px-3 py-2 rounded-full shadow-lg border border-[#DCE4DF]">
          <Search className="w-3.5 h-3.5 text-[#173D32] shrink-0" />
          <input
            type="text"
            value={mapSearch}
            onChange={(e) => setMapSearch(e.target.value)}
            placeholder="Search stays or town on map..."
            className="w-full bg-transparent text-xs font-medium text-[#173D32] placeholder:text-[#596A61] focus:outline-none"
          />
          {mapSearch && (
            <button
              type="button"
              onClick={() => setMapSearch("")}
              className="p-0.5 rounded-full hover:bg-slate-100 text-slate-500"
              aria-label="Clear map search"
            >
              <X className="w-3 h-3" />
            </button>
          )}
          <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-[#173D32] border border-emerald-200">
            {visibleProperties.filter((p) => p.latitude && p.longitude).length} pins
          </span>
        </div>
      )}

      {/* Floating Controls: Sleek and Uncongested */}
      {showControls && (
        <>
          {/* Bottom-Left Layer Switcher Pill */}
          <div className="absolute bottom-4 left-4 z-20">
            <button
              type="button"
              onClick={() => setMapType((prev) => (prev === "terrain" ? "satellite" : "terrain"))}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/95 hover:bg-white text-[#173D32] rounded-full text-xs font-bold shadow-md border border-[#DCE4DF] backdrop-blur-md transition-all active:scale-95 cursor-pointer"
              title="Toggle Eco Map vs Canopy Satellite"
            >
              <Layers className="w-3.5 h-3.5 text-emerald-700" />
              <span>{mapType === "terrain" ? "Satellite Imagery" : "Eco Map"}</span>
            </button>
          </div>

          {/* Top-Right Clean Vertical Navigation Pill */}
          <div className="absolute top-4 right-4 z-20 bg-white/95 backdrop-blur-md rounded-2xl shadow-lg border border-[#DCE4DF] p-1 flex flex-col gap-0.5">
            <button
              type="button"
              onClick={handleZoomIn}
              className="p-2 hover:bg-slate-100 text-[#173D32] rounded-xl flex items-center justify-center transition active:scale-95 cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              className="p-2 hover:bg-slate-100 text-[#173D32] rounded-xl flex items-center justify-center transition active:scale-95 cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <div className="w-full h-px bg-slate-200 my-0.5"></div>
            <button
              type="button"
              onClick={handleFitAll}
              className="p-2 hover:bg-slate-100 text-[#173D32] rounded-xl flex items-center justify-center transition active:scale-95 cursor-pointer"
              title="Reset View (Fit All Stays)"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleLocateMe}
              disabled={isLocating}
              className={`p-2 hover:bg-slate-100 text-[#173D32] rounded-xl flex items-center justify-center transition active:scale-95 cursor-pointer ${
                isLocating ? "animate-pulse text-emerald-600 bg-emerald-50" : ""
              }`}
              title="Locate My Live Position"
            >
              <Navigation className="w-3.5 h-3.5 text-emerald-700" />
            </button>
          </div>
        </>
      )}

      {/* Interactive Floating Preview Card */}
      {activePopupProp && (
        <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-88 z-30 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <div className="bg-white/95 backdrop-blur-md p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl border border-[#DCE4DF] shadow-2xl space-y-3 relative">
            <button
              type="button"
              onClick={() => setActivePopupProp(null)}
              className="absolute top-2.5 right-2.5 p-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="flex gap-3">
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-emerald-50 shrink-0 relative flex items-center justify-center">
                {activePopupProp.primaryImageUrl ? (
                  <img
                    src={activePopupProp.primaryImageUrl}
                    alt={activePopupProp.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <TreePine className="w-7 h-7 text-[#173D32]/60" />
                )}
                {activePopupProp.isInstantBookable && (
                  <span className="absolute top-1 left-1 bg-[#173D32] text-[#65E6B5] text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                    Instant
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0 pr-4">
                <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
                  <TreePine className="w-3 h-3 text-emerald-700" />
                  <span className="truncate">{activePopupProp.categoryName}</span>
                </div>

                <h4 className="font-serif font-bold text-sm text-[#173D32] line-clamp-1 leading-snug mt-0.5">
                  {activePopupProp.name}
                </h4>

                <div className="flex items-center gap-2 text-xs text-[#596A61] mt-1">
                  <div className="flex items-center gap-1 font-bold text-[#173D32]">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    <span>{activePopupProp.averageRating ? activePopupProp.averageRating.toFixed(1) : "4.9"}</span>
                  </div>
                  <span>•</span>
                  <span className="truncate">{activePopupProp.destinationName}</span>
                  {activePopupProp.pincode && (
                    <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-1 rounded">
                      {activePopupProp.pincode}
                    </span>
                  )}
                </div>

                {activePopupProp.distanceKm !== undefined && (
                  <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-800 mt-1">
                    <Navigation className="w-2.5 h-2.5" />
                    <span>{activePopupProp.distanceKm.toFixed(1)} km from your location</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#F0EFEB]">
              <div>
                <span className="text-base font-serif font-bold text-[#173D32]">
                  ₹{activePopupProp.startingPrice.toLocaleString("en-IN")}
                </span>
                <span className="text-[10px] text-[#596A61] ml-1">/ night</span>
              </div>

              <Link
                href={`/stays/${activePopupProp.slug}`}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#173D32] hover:bg-[#0A201A] text-white text-xs font-bold transition shadow-xs cursor-pointer"
              >
                <span>View Sanctuary</span>
                <ExternalLink className="w-3 h-3 text-[#65E6B5]" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
