import React, { useState, useEffect, useRef } from "react";
import L from "leaflet";
import { Issue, Location, UserProfile } from "../types";
import { MapPin, Plus, Crosshair, Search, Loader, HelpCircle } from "lucide-react";

interface NeighborhoodMapProps {
  issues: Issue[];
  selectedIssueId: string | null;
  onSelectIssue: (issueId: string) => void;
  onMapClick: (location: Location) => void;
  isPlacingPin: boolean;
  setIsPlacingPin: (val: boolean) => void;
  selectedLocation: Location | null;
  currentUser?: UserProfile | null;
}

// Helper to get category emojis
const getCategoryEmoji = (category: string) => {
  switch (category) {
    case "Roads & Potholes":
      return "🚧";
    case "Water & Sanitation":
      return "💧";
    case "Streetlights":
      return "💡";
    case "Waste Management":
      return "🗑️";
    case "Public Parks":
      return "🌳";
    default:
      return "⚠️";
  }
};

export default function NeighborhoodMap({
  issues,
  selectedIssueId,
  onSelectIssue,
  onMapClick,
  isPlacingPin,
  setIsPlacingPin,
  selectedLocation,
  currentUser,
}: NeighborhoodMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const placementMarkerRef = useRef<L.Marker | null>(null);

  // Nominatim Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchStatus, setSearchStatus] = useState("");

  // Default coordinate: Dehradun, Uttarakhand, India (center of active focus region)
  const defaultCenter: [number, number] = [30.3165, 78.0322];
  const defaultZoom = 13;

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Create Leaflet map instance
    const map = L.map(mapContainerRef.current).setView(defaultCenter, defaultZoom);

    // Setup OSM Tile Layer
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors',
    }).addTo(map);

    mapInstanceRef.current = map;
    markerLayerGroupRef.current = L.layerGroup().addTo(map);

    // Centering Logic prioritizing active user's region
    const centerOnUserRegion = async () => {
      if (currentUser) {
        const { city, district, state } = currentUser;
        if (city || district || state) {
          const query = [city, district, state, "India"]
            .filter(Boolean)
            .join(", ");
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
            );
            if (response.ok) {
              const data = await response.json();
              if (data && data.length > 0) {
                const { lat, lon } = data[0];
                map.setView([parseFloat(lat), parseFloat(lon)], 13);
                return true;
              }
            }
          } catch (err) {
            console.warn("Starting user region geocode failed:", err);
          }
        }
      }
      return false;
    };

    centerOnUserRegion().then((success) => {
      if (success) return;

      // Fallback: Request user's current GPS location on mount to center the map
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            map.setView([latitude, longitude], 14);
          },
          (error) => {
            console.warn("Initial user location detection failed or permission denied:", error);
          },
          { enableHighAccuracy: true, timeout: 5000 }
        );
      }
    });

    // Click handler for placing a new pin
    map.on("click", async (e: L.LeafletMouseEvent) => {
      // Check if we are active in Placing Pin mode (which is stored in ref or passed dynamically)
      // Since map.on is registered once, we query a ref or use the latest isPlacingPin.
      // To get the absolute freshest isPlacingPin state dynamically, we can define a click handler that respects the active state.
    });

    return () => {
      if (placementMarkerRef.current) {
        try {
          placementMarkerRef.current.remove();
        } catch (e) {
          console.warn("Cleanup error removing placement marker on map unmount:", e);
        }
        placementMarkerRef.current = null;
      }
      try {
        map.remove();
      } catch (e) {
        console.warn("Cleanup error removing map instance:", e);
      }
      mapInstanceRef.current = null;
      markerLayerGroupRef.current = null;
    };
  }, []);

  const onMapClickRef = useRef(onMapClick);
  useEffect(() => {
    onMapClickRef.current = onMapClick;
  }, [onMapClick]);

  const lookupAndPropagate = async (lat: number, lng: number) => {
    setSearchStatus("Looking up address on Nominatim...");

    let address = `Coordinates: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;

    try {
      // Query OpenStreetMap Nominatim reverse geocoding API
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      if (response.ok) {
        const data = await response.json();
        if (data && data.display_name) {
          address = data.display_name;
          setSearchStatus(`Pinned: ${data.name || "Selected spot"}`);
        } else {
          setSearchStatus("");
        }
      } else {
        setSearchStatus("");
      }
    } catch (err) {
      console.error("Nominatim lookup failed:", err);
      setSearchStatus("");
    }

    // Propagate selected location to parent form
    onMapClickRef.current({ lat, lng, address });
  };

  // Map click handler to place/move the pin
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const handleMapClick = async (e: L.LeafletMouseEvent) => {
      if (isPlacingPin || selectedLocation) {
        const { lat, lng } = e.latlng;
        await lookupAndPropagate(lat, lng);
      }
    };

    map.off("click");
    map.on("click", handleMapClick);

    return () => {
      map.off("click", handleMapClick);
    };
  }, [isPlacingPin, selectedLocation]);

  // Dynamically pan to the user's city when the active user profile changes
  useEffect(() => {
    if (!mapInstanceRef.current || !currentUser) return;
    const { city, district, state } = currentUser;
    if (!city && !district && !state) return;

    const query = [city, district, state, "India"]
      .filter(Boolean)
      .join(", ");

    const geocodeUserRegion = async () => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
        );
        if (response.ok) {
          const data = await response.json();
          if (data && data.length > 0) {
            const { lat, lon } = data[0];
            mapInstanceRef.current?.setView([parseFloat(lat), parseFloat(lon)], 13);
          }
        }
      } catch (err) {
        console.warn("Failed to dynamically pan to active user region:", err);
      }
    };

    geocodeUserRegion();
  }, [currentUser]);
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (selectedLocation) {
      const latLng: L.LatLngExpression = [selectedLocation.lat, selectedLocation.lng];

      if (placementMarkerRef.current) {
        // Marker already exists, update position if it has changed significantly
        try {
          const currentLatLng = placementMarkerRef.current.getLatLng();
          if (
            Math.abs(currentLatLng.lat - selectedLocation.lat) > 0.000001 ||
            Math.abs(currentLatLng.lng - selectedLocation.lng) > 0.000001
          ) {
            placementMarkerRef.current.setLatLng(latLng);
          }
        } catch (e) {
          console.error("Error setting placement marker position:", e);
        }
      } else {
        // Create draggable placement marker
        const placementIcon = L.divIcon({
          html: `
            <div class="relative flex items-center justify-center cursor-grab active:cursor-grabbing">
              <div class="absolute -inset-3 rounded-full bg-rose-500/30 animate-pulse border-2 border-rose-500/50"></div>
              <div class="w-9 h-9 rounded-full bg-rose-600 shadow-lg flex items-center justify-center text-lg text-white border-2 border-white">
                📍
              </div>
            </div>
          `,
          className: "custom-placement-icon",
          iconSize: [36, 36],
          iconAnchor: [18, 18],
        });

        const marker = L.marker(latLng, {
          icon: placementIcon,
          draggable: true,
        });

        // Handle dragging behavior to update coordinate & geocoding
        // Use setTimeout to defer state changes until Leaflet completely finishes its drag cycle
        marker.on("dragend", (event: any) => {
          const m = event.target;
          const pos = m.getLatLng();
          setTimeout(() => {
            lookupAndPropagate(pos.lat, pos.lng);
          }, 50);
        });

        marker.addTo(map);
        placementMarkerRef.current = marker;
      }
    } else {
      // If selectedLocation is null, clean up placement marker
      if (placementMarkerRef.current) {
        try {
          placementMarkerRef.current.remove();
        } catch (e) {
          console.warn("Failed to remove placement marker during selectedLocation cleanup:", e);
        }
        placementMarkerRef.current = null;
      }
    }
  }, [selectedLocation]);

  // Update Markers when issues or selectedIssueId changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = markerLayerGroupRef.current;
    if (!map || !layerGroup) return;

    // Clear previous issue markers
    layerGroup.clearLayers();

    issues.forEach((issue) => {
      const isSelected = selectedIssueId === issue.id;
      const emoji = getCategoryEmoji(issue.category);

      // Create a beautiful, custom Tailwind-styled HTML marker
      const customIcon = L.divIcon({
        html: `
          <div class="relative flex items-center justify-center">
            ${
              isSelected
                ? `<div class="absolute -inset-2.5 rounded-full bg-indigo-500/40 animate-ping border border-indigo-400"></div>`
                : ""
            }
            <div class="w-8 h-8 rounded-full shadow-md flex items-center justify-center text-base border-2 transition-transform duration-150 ${
              isSelected
                ? "bg-indigo-600 text-white border-white scale-125 z-50 font-bold"
                : "bg-white text-slate-800 border-indigo-500 hover:scale-110"
            }">
              ${emoji}
            </div>
          </div>
        `,
        className: "custom-issue-marker",
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([issue.location.lat, issue.location.lng], { icon: customIcon })
        .addTo(layerGroup)
        .on("click", () => {
          onSelectIssue(issue.id);
        });

      // Simple hovering tooltip
      marker.bindTooltip(
        `<div class="font-sans text-xs p-1">
          <p class="font-bold text-slate-800">${issue.title}</p>
          <p class="text-[10px] text-slate-500">${issue.category} • ${issue.urgency} Urgency</p>
        </div>`,
        { direction: "top", offset: [0, -10] }
      );

      // If this issue is newly selected, pan/fly map to it gracefully
      if (isSelected) {
        map.setView([issue.location.lat, issue.location.lng], Math.max(map.getZoom(), 14));
      }
    });
  }, [issues, selectedIssueId]);

  // Search address / neighborhood using OpenStreetMap Nominatim
  const handleSearchNeighborhood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || !mapInstanceRef.current) return;

    setIsSearching(true);
    setSearchStatus("Searching neighborhood on Nominatim...");

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`
      );
      if (response.ok) {
        const data = await response.json();
        if (data && data.length > 0) {
          const { lat, lon, display_name } = data[0];
          const newLat = parseFloat(lat);
          const newLng = parseFloat(lon);

          // Fly map directly to the discovered coordinates
          mapInstanceRef.current.flyTo([newLat, newLng], 15, { duration: 1.5 });
          setSearchStatus(`Centered on: ${display_name.split(",")[0]}`);
        } else {
          setSearchStatus("Neighborhood not found. Please try a different query!");
        }
      } else {
        setSearchStatus("Geocoding service unavailable.");
      }
    } catch (err) {
      console.error("Nominatim search failed:", err);
      setSearchStatus("Connection error searching neighborhood.");
    } finally {
      setIsSearching(false);
    }
  };

  // Locate the user's browser location
  const handleLocateUser = () => {
    if (!mapInstanceRef.current) return;

    if (!navigator.geolocation) {
      setSearchStatus("Geolocation is not supported by your browser.");
      return;
    }

    setSearchStatus("Locating via GPS (High Accuracy)...");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        mapInstanceRef.current?.flyTo([latitude, longitude], 15, { duration: 1.2 });
        setSearchStatus("Centered on your current location!");
      },
      (error) => {
        console.warn("High-accuracy GPS failed, trying fallback...", error);
        setSearchStatus("Locating via GPS (Standard Mode)...");
        
        // Try fallback with enableHighAccuracy: false
        navigator.geolocation.getCurrentPosition(
          (fallbackPosition) => {
            const { latitude, longitude } = fallbackPosition.coords;
            mapInstanceRef.current?.flyTo([latitude, longitude], 15, { duration: 1.2 });
            setSearchStatus("Centered on your location (Standard accuracy)!");
          },
          (fallbackError) => {
            console.error("GPS location failed:", fallbackError);
            if (fallbackError.code === 1) {
              setSearchStatus("GPS permission denied. Please allow location access in your browser.");
            } else {
              setSearchStatus("GPS unavailable. Use search bar to center the map!");
            }
          },
          { enableHighAccuracy: false, timeout: 10000 }
        );
      },
      { enableHighAccuracy: true, timeout: 4000 }
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm" id="map-container">
      {/* Map Header with Nominatim Search */}
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="shrink-0">
          <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse"></span>
            Concern Registry
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Search any address, or click "Set Pin" to report on-ground hazards</p>
        </div>

        {/* Search Bar Form */}
        <form onSubmit={handleSearchNeighborhood} className="flex gap-1.5 items-center max-w-md w-full md:w-auto">
          <div className="relative flex-grow">
            <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter neighborhood or city..."
              className="w-full bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 transition"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="bg-indigo-600 hover:bg-indigo-700 text-white disabled:bg-indigo-400 px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
          >
            {isSearching ? <Loader className="w-3.5 h-3.5 animate-spin" /> : "Search"}
          </button>
          <button
            type="button"
            onClick={handleLocateUser}
            className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 p-1.5 rounded-lg text-xs transition cursor-pointer"
            title="Use current GPS location"
          >
            🎯
          </button>
        </form>

        {/* Pin Control toggle */}
        <button
          onClick={() => {
            setIsPlacingPin(!isPlacingPin);
            if (!isPlacingPin && placementMarkerRef.current) {
              try {
                placementMarkerRef.current.remove();
              } catch (e) {
                console.warn("Failed to remove placement marker during Pin Control toggle:", e);
              }
              placementMarkerRef.current = null;
            }
          }}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition border cursor-pointer ${
            isPlacingPin
              ? "bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-500 shadow-sm"
              : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-sm"
          }`}
          id="btn-place-pin"
        >
          {isPlacingPin ? (
            <>
              <Crosshair className="w-3.5 h-3.5 animate-spin" />
              Targeting Mode...
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" />
              Set Pin Location
            </>
          )}
        </button>
      </div>

      {/* Nominatim Search / Geocoding Status line */}
      {searchStatus && (
        <div className="bg-indigo-50/50 border-b border-indigo-100 px-4 py-1.5 text-[11px] text-indigo-700 font-medium flex items-center gap-1.5">
          <Loader className="w-3 h-3 animate-pulse text-indigo-500 shrink-0" />
          <span className="truncate">{searchStatus}</span>
        </div>
      )}

      {/* Leaflet Map Div Container */}
      <div className="relative w-full h-[450px] z-0">
        <div ref={mapContainerRef} className="w-full h-full bg-slate-100" />

        {/* Placing Pin Instructions Overlay */}
        {isPlacingPin && (
          <div className="absolute top-3 left-1/2 transform -translate-x-1/2 bg-white/95 border border-slate-200 rounded-xl px-3.5 py-2 shadow-lg max-w-xs text-center pointer-events-none z-[1000] backdrop-blur-sm animate-in fade-in slide-in-from-top-2">
            <p className="text-[11px] font-bold text-indigo-700 flex items-center justify-center gap-1">
              <Crosshair className="w-3.5 h-3.5 animate-spin" /> Place and Adjust Pin
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Click any spot to drop a pin. Drag the 📍 to fine-tune its location!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
