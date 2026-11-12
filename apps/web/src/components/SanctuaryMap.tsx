"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { PropertySummary } from "@/types";
import {
  MapPin,
  Layers,
  Compass,
  Navigation,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Star,
  ExternalLink,
  Sparkles,
  TreePine,
  ShieldCheck,
  X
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
  height = "100%",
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

  // Initialize Map
  useEffect(() => {
    let isMounted = true;
    if (!mapContainerRef.current) return;

    // Dynamically import Leaflet so it never executes during SSR
    import("leaflet").then((L) => {
      if (!isMounted || !mapContainerRef.current) return;

      // Avoid re-initialization
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      // Initial center: if properties exist, compute average; else fallback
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
        attributionControl: false,
      });

      // Default OpenStreetMap Terrain/Eco tile layer with high-res retina support
      const terrainUrl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
      const tileLayer = L.tileLayer(terrainUrl, {
        maxZoom: 19,
        subdomains: ["a", "b", "c"],
      }).addTo(map);

      tileLayerRef.current = tileLayer;
      mapInstanceRef.current = map;

      // Fit bounds if multiple properties exist
      if (validProps.length > 1) {
        const bounds = L.latLngBounds(validProps.map((p) => [p.latitude!, p.longitude!]));
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
      }
    });

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []); // Run once on mount

  // Switch between Eco Terrain & High-Res Satellite View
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
        maxZoom: 19,
        subdomains: ["a", "b", "c"],
      }).addTo(mapInstanceRef.current);
    });
  }, [mapType]);

  // Update Sanctuary Markers whenever properties list changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    import("leaflet").then((L) => {
      const map = mapInstanceRef.current;
      if (!map) return;

      // Remove existing sanctuary markers
      Object.values(markersRef.current).forEach((marker: any) => {
        if (marker) map.removeLayer(marker);
      });
      markersRef.current = {};

      // Add fresh luxury markers for each sanctuary
      properties.forEach((prop) => {
        if (!prop.latitude || !prop.longitude) return;

        const isSelected = selectedPropertyId === prop.id;
        const isHovered = hoveredPropertyId === prop.id;

        // Custom HTML marker styled as a luxury forest price pill
        const markerHtml = `
          <div class="sanctuary-map-marker group cursor-pointer transition-all duration-300 transform ${
            isSelected || isHovered ? "scale-110 z-50" : "scale-100 z-10"
          }">
            <div class="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold shadow-xl border transition-all ${
              isSelected || isHovered
                ? "bg-[#0A201A] text-[#65E6B5] border-[#65E6B5] ring-4 ring-[#65E6B5]/30 shadow-2xl"
                : "bg-[#173D32] text-white border-white/40 hover:bg-[#0A201A] hover:border-[#65E6B5]"
            }">
              <span class="text-[10px]">🌲</span>
              <span class="tracking-tight">₹${prop.startingPrice.toLocaleString("en-IN")}</span>
              ${
                prop.averageRating
                  ? `<span class="flex items-center text-[10px] text-amber-300 ml-0.5 font-normal">★${prop.averageRating.toFixed(1)}</span>`
                  : ""
              }
            </div>
            <div class="w-1.5 h-1.5 bg-[#173D32] rounded-full mx-auto -mt-0.5 shadow-sm"></div>
          </div>
        `;

        const customIcon = L.divIcon({
          html: markerHtml,
          className: "custom-sanctuary-pin",
          iconSize: [85, 34],
          iconAnchor: [42, 34],
        });

        const marker = L.marker([prop.latitude, prop.longitude], {
          icon: customIcon,
          title: prop.name,
        }).addTo(map);

        marker.on("click", () => {
          setActivePopupProp(prop);
          if (onSelectProperty) onSelectProperty(prop);
          map.flyTo([prop.latitude!, prop.longitude!], Math.max(map.getZoom(), 13), {
            duration: 0.8,
          });
        });

        markersRef.current[prop.id] = marker;
      });

      // If user coords or properties changed, re-fit bounds if appropriate
      const validProps = properties.filter((p) => p.latitude && p.longitude);
      if (validProps.length > 0 && !selectedPropertyId) {
        const points: [number, number][] = validProps.map((p) => [p.latitude!, p.longitude!]);
        if (userCoords) points.push([userCoords.lat, userCoords.lng]);
        const bounds = L.latLngBounds(points);
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
      }
    });
  }, [properties, selectedPropertyId, hoveredPropertyId, userCoords]);

  // Update User / Pincode GPS Marker and Radius Circle
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    import("leaflet").then((L) => {
      const map = mapInstanceRef.current;
      if (!map) return;

      // Clean old user marker & radius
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
            <div class="absolute w-10 h-10 bg-emerald-400/30 rounded-full animate-ping"></div>
            <div class="relative w-6 h-6 bg-gradient-to-tr from-emerald-700 to-[#65E6B5] text-white rounded-full flex items-center justify-center border-2 border-white shadow-xl">
              <span class="text-[10px]">📍</span>
            </div>
          </div>
        `;

        const userIcon = L.divIcon({
          html: userHtml,
          className: "user-location-pin",
          iconSize: [40, 40],
          iconAnchor: [20, 20],
        });

        userMarkerRef.current = L.marker([userCoords.lat, userCoords.lng], {
          icon: userIcon,
          zIndexOffset: 1000,
        }).addTo(map);

        if (userPincode) {
          userMarkerRef.current.bindTooltip(
            `<b>PIN: ${userPincode}</b><br><span style="font-size:10px">Your Searched Location</span>`,
            { permanent: false, direction: "top", offset: [0, -20] }
          );
        }

        // Draw search radius circle if specified
        if (radiusKm && radiusKm > 0) {
          radiusCircleRef.current = L.circle([userCoords.lat, userCoords.lng], {
            radius: radiusKm * 1000,
            color: "#65E6B5",
            fillColor: "#65E6B5",
            fillOpacity: 0.08,
            weight: 1.5,
            dashArray: "4, 6",
          }).addTo(map);
        }

        map.flyTo([userCoords.lat, userCoords.lng], Math.max(map.getZoom(), 11), {
          duration: 1,
        });
      }
    });
  }, [userCoords, userPincode, radiusKm]);

  // Handle Zoom In / Out
  const handleZoomIn = () => {
    if (mapInstanceRef.current) mapInstanceRef.current.zoomIn();
  };

  const handleZoomOut = () => {
    if (mapInstanceRef.current) mapInstanceRef.current.zoomOut();
  };

  // Reset to show all markers
  const handleFitAll = () => {
    if (!mapInstanceRef.current) return;
    import("leaflet").then((L) => {
      const validProps = properties.filter((p) => p.latitude && p.longitude);
      if (validProps.length === 0) return;
      const points: [number, number][] = validProps.map((p) => [p.latitude!, p.longitude!]);
      if (userCoords) points.push([userCoords.lat, userCoords.lng]);
      mapInstanceRef.current.fitBounds(L.latLngBounds(points), { padding: [50, 50] });
    });
  };

  // Locate Me using Browser GPS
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
        alert("Unable to retrieve your location. Please check location permissions.");
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl sm:rounded-3xl border border-[#DCE4DF] shadow-md bg-[#E8EFEA] ${className}`} style={{ height }}>
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Floating Map Controls */}
      {showControls && (
        <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
          {/* Eco Terrain vs Satellite Toggle */}
          <button
            type="button"
            onClick={() => setMapType((prev) => (prev === "terrain" ? "satellite" : "terrain"))}
            className="flex items-center gap-1.5 px-3 py-2 bg-white/95 hover:bg-white text-[#173D32] rounded-xl text-xs font-bold shadow-lg border border-[#DCE4DF] backdrop-blur-md transition-all active:scale-95"
            title="Toggle Canopy Satellite vs Eco Terrain"
          >
            <Layers className="w-3.5 h-3.5 text-emerald-700" />
            <span className="capitalize">{mapType === "terrain" ? "Satellite" : "Eco Map"}</span>
          </button>

          {/* Reset / Fit View */}
          <button
            type="button"
            onClick={handleFitAll}
            className="p-2.5 bg-white/95 hover:bg-white text-[#173D32] rounded-xl shadow-lg border border-[#DCE4DF] backdrop-blur-md transition-all active:scale-95 flex items-center justify-center"
            title="Fit All Sanctuaries in View"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          {/* GPS Locate Me */}
          <button
            type="button"
            onClick={handleLocateMe}
            disabled={isLocating}
            className={`p-2.5 bg-white/95 hover:bg-white text-[#173D32] rounded-xl shadow-lg border border-[#DCE4DF] backdrop-blur-md transition-all active:scale-95 flex items-center justify-center ${
              isLocating ? "animate-pulse text-emerald-600" : ""
            }`}
            title="Find My Live Location"
          >
            <Navigation className="w-4 h-4 text-emerald-700" />
          </button>

          {/* Zoom Buttons */}
          <div className="bg-white/95 rounded-xl shadow-lg border border-[#DCE4DF] backdrop-blur-md flex flex-col overflow-hidden">
            <button
              type="button"
              onClick={handleZoomIn}
              className="p-2 hover:bg-slate-100 text-[#173D32] border-b border-[#EAECE8] flex items-center justify-center active:scale-95"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              className="p-2 hover:bg-slate-100 text-[#173D32] flex items-center justify-center active:scale-95"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Active Sanctuary Preview Card (Bottom Center / Responsive) */}
      {activePopupProp && (
        <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-88 z-30 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <div className="bg-white/95 backdrop-blur-md p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl border border-[#DCE4DF] shadow-2xl space-y-3 relative">
            {/* Close Preview */}
            <button
              type="button"
              onClick={() => setActivePopupProp(null)}
              className="absolute top-2.5 right-2.5 p-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="flex gap-3">
              {/* Photo */}
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0 relative">
                <img
                  src={
                    activePopupProp.primaryImageUrl ||
                    "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=400&q=80"
                  }
                  alt={activePopupProp.name}
                  className="w-full h-full object-cover"
                />
                {activePopupProp.isInstantBookable && (
                  <span className="absolute top-1 left-1 bg-[#173D32] text-[#65E6B5] text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                    Instant
                  </span>
                )}
              </div>

              {/* Info */}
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

            {/* Bottom Tariff & Action Button */}
            <div className="flex items-center justify-between pt-2 border-t border-[#F0EFEB]">
              <div>
                <span className="text-base font-serif font-bold text-[#173D32]">
                  ₹{activePopupProp.startingPrice.toLocaleString("en-IN")}
                </span>
                <span className="text-[10px] text-[#596A61] ml-1">/ night</span>
              </div>

              <Link
                href={`/stays/${activePopupProp.slug}`}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#173D32] hover:bg-[#0A201A] text-white text-xs font-bold transition shadow-xs"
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
