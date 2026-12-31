"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl, { Map, Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

type SearchResult = {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
};

export default function WayfinderMap() {
  const [mapStatus, setMapStatus] = useState("Map is starting...");
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Search for an address, landmark or place in Lagos.");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      // Prototype style using OpenStreetMap raster tiles. Replace with a provider
      // suitable for production traffic before public launch.
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "© OpenStreetMap contributors",
          },
        },
        layers: [{ id: "osm", type: "raster", source: "osm" }],
      },
      center: [3.3792, 6.5244],
      zoom: 10.6,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), "bottom-right");
    map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-left");
    mapRef.current = map;
map.on("load", () => {
  setMapStatus("Map initialized successfully. Loading tiles...");
});

map.on("error", (event) => {
  setMapStatus(
    "Map error: " + (event.error?.message || "Unknown error")
  );
});
    const categoryHandler = (event: Event) => {
      const category = (event as CustomEvent<string>).detail;
      setQuery(category);
      setMessage(`Search for ${category.toLowerCase()} around Lagos.`);
    };
    window.addEventListener("wayfinder-category", categoryHandler);

    return () => {
      window.removeEventListener("wayfinder-category", categoryHandler);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  async function searchPlaces(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    if (!term) return;
    setBusy(true);
    setShowResults(false);
    setMessage("Searching Lagos…");
    try {
      const params = new URLSearchParams({
        q: `${term}, Lagos, Nigeria`,
        format: "jsonv2",
        limit: "5",
        addressdetails: "1",
      });
      const response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Search service is temporarily unavailable.");
      const data = (await response.json()) as SearchResult[];
      setResults(data);
      setShowResults(true);
      setMessage(data.length ? `${data.length} possible match${data.length > 1 ? "es" : ""} found.` : "No matches found. Try a nearby landmark or a different spelling.");
    } catch {
      setMessage("Search is unavailable right now. Please try again shortly.");
    } finally {
      setBusy(false);
    }
  }

  function selectResult(result: SearchResult) {
    const map = mapRef.current;
    if (!map) return;
    const lng = Number(result.lon);
    const lat = Number(result.lat);
    map.flyTo({ center: [lng, lat], zoom: 15, essential: true });
    markerRef.current?.remove();
    markerRef.current = new maplibregl.Marker({ color: "#b8f36b" }).setLngLat([lng, lat]).addTo(map);
    setQuery(result.display_name.split(",").slice(0, 2).join(","));
    setShowResults(false);
    setMessage("Destination selected. Route guidance is coming in the next build.");
  }

  function locateMe() {
    if (!navigator.geolocation) {
      setMessage("This browser does not support location access.");
      return;
    }
    setMessage("Requesting your location…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const map = mapRef.current;
        if (!map) return;
        const position: [number, number] = [coords.longitude, coords.latitude];
        map.flyTo({ center: position, zoom: 15, essential: true });
        markerRef.current?.remove();
        markerRef.current = new maplibregl.Marker({ color: "#b8f36b" }).setLngLat(position).addTo(map);
        setMessage("Your location is shown on this device. It has not been shared.");
      },
      () => setMessage("Location access wasn’t available. You can still search for a place."),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  return (
    <div className="map-widget">
      <div ref={mapContainer} className="map-canvas" />
        <p style={{
      position: "absolute",
      top: "10px",
      left: "10px",
      zIndex: 9999,
      background: "#111",
      color: "#b8f36b",
      padding: "10px",
      fontSize: "12px"
    }}>
      {mapStatus}
    </p>  
      <div className="map-search-panel">
        <form className="search-form" onSubmit={searchPlaces}>
          <span className="search-symbol">⌕</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder="Search streets, places or landmarks…" aria-label="Search Lagos places" />
          <button type="submit" disabled={busy}>{busy ? "…" : "Search"}</button>
        </form>
        <button className="locate-button" type="button" onClick={locateMe}>
          <span>◎</span> Use my location
        </button>
        {showResults && results.length > 0 && (
          <div className="results-list">
            {results.map((result) => (
              <button type="button" className="result-item" key={result.place_id} onClick={() => selectResult(result)}>
                <span className="result-pin">⌖</span>
                <span>{result.display_name}</span>
                <span className="result-arrow">↗</span>
              </button>
            ))}
          </div>
        )}
        <p className="search-status" role="status">{message}</p>
      </div>
    </div>
  );
}
