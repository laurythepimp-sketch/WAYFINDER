
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Map as MapLibreMap, Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

type Place = {
  name: string;
  lat: number;
  lon: number;
  address?: string;
};

type SearchResult = {
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
};

export default function WayfinderMap() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<Marker | null>(null);

  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [selected, setSelected] = useState<Place | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function initializeMap() {
      try {
        const mapLibre = await import("maplibre-gl");

        if (cancelled || !mapContainer.current) return;

        const map = new mapLibre.Map({
          container: mapContainer.current,
          center: [3.3792, 6.5244],
          zoom: 12,
          minZoom: 3,
          maxZoom: 19,
          attributionControl: false,
          style: {
            version: 8,
            sources: {
              osm: {
                type: "raster",
                tiles: [
                  "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
                  "https://b.tile.openstreetmap.org/{z}/{x}/{y}.png",
                  "https://c.tile.openstreetmap.org/{z}/{x}/{y}.png"
                ],
                tileSize: 256,
                attribution: "© OpenStreetMap contributors"
              }
            },
            layers: [
              {
                id: "osm",
                type: "raster",
                source: "osm",
                paint: {
                  "raster-saturation": -0.65,
                  "raster-contrast": 0.15,
                  "raster-brightness-max": 0.85
                }
              }
            ]
          }
        });

        mapRef.current = map;

        map.on("load", () => {
          if (!cancelled) setReady(true);
        });

        map.on("error", (event) => {
          console.error("Map error:", event.error);
        });
      } catch (err) {
        console.error(err);
        setError("Unable to initialize the map. Please refresh.");
      }
    }

    initializeMap();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  async function searchPlaces(e?: React.FormEvent<HTMLFormElement>) {
    e?.preventDefault();

    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setResults([]);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&q=${encodeURIComponent(query + ", Lagos, Nigeria")}`
      );

      if (!response.ok) throw new Error("Search failed");

      const data: SearchResult[] = await response.json();

      const places: Place[] = data.map((item) => ({
        name: item.name || item.display_name.split(",")[0],
        lat: Number(item.lat),
        lon: Number(item.lon),
        address: item.display_name
      }));

      setResults(places);

      if (places.length === 0) {
        setError("No locations found. Try another search.");
      }
    } catch {
      setError("Search unavailable. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function selectPlace(place: Place) {
    const map = mapRef.current;

    if (!map) return;

    import("maplibre-gl").then((mapLibre) => {
      markerRef.current?.remove();

      markerRef.current = new mapLibre.Marker({
        color: "#d4a85c"
      })
        .setLngLat([place.lon, place.lat])
        .addTo(map);

      map.flyTo({
        center: [place.lon, place.lat],
        zoom: 16,
        speed: 1.2,
        essential: true
      });
    });

    setSelected(place);
    setResults([]);
    setQuery(place.name);
  }

  function locateMe() {
    if (!navigator.geolocation) {
      setError("Location is not supported by this device.");
      return;
    }

    setError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const map = mapRef.current;

        if (!map) return;

        import("maplibre-gl").then((mapLibre) => {
          markerRef.current?.remove();

          markerRef.current = new mapLibre.Marker({
            color: "#d4a85c"
          })
            .setLngLat([longitude, latitude])
            .addTo(map);

          map.flyTo({
            center: [longitude, latitude],
            zoom: 16,
            essential: true
          });
        });

        setSelected({
          name: "Your location",
          lat: latitude,
          lon: longitude
        });
      },
      () => {
        setError("Location permission was denied or unavailable.");
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  return (
    <main className="wayfinder">
      <header className="topbar">
        <Link href="/" className="brand">
          WAY<span>FINDER</span>
          <small>EXPLORE WITHOUT LIMITS</small>
        </Link>

        <div className="status">
          <span className={ready ? "live-dot" : "loading-dot"} />
          {ready ? "MAP ONLINE" : "CONNECTING"}
        </div>
      </header>

      <section className="search-panel">
        <div className="eyebrow">DISCOVER YOUR WORLD</div>

        <h1>
          Find your
          <br />
          <span>way.</span>
        </h1>

        <p className="subtitle">
          Explore places, discover landmarks
          and understand the world around you.
        </p>

        <form onSubmit={searchPlaces} className="search-box">
          <span className="search-icon">⌕</span>

          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search places in Lagos..."
          />

          <button type="submit" disabled={loading}>
            {loading ? "..." : "SEARCH"}
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        {results.length > 0 && (
          <div className="results">
            {results.map((place, index) => (
              <button
                key={`${place.lat}-${place.lon}-${index}`}
                className="result-item"
                onClick={() => selectPlace(place)}
              >
                <span className="pin">⌖</span>
                <span>
                  <strong>{place.name}</strong>
                  <small>{place.address}</small>
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="map-container" ref={mapContainer} />

      <button className="locate-button" onClick={locateMe}>
        ◎ <span>MY LOCATION</span>
      </button>

      <div className="map-credit">
        © OpenStreetMap contributors
      </div>

      {selected && (
        <section className="place-card">
          <button
            className="close-card"
            onClick={() => setSelected(null)}
          >
            ×
          </button>

          <div className="eyebrow">LOCATION SELECTED</div>
          <h2>{selected.name}</h2>

          <p>
            {selected.address || "Your current geographical position"}
          </p>

          <small>
            {selected.lat.toFixed(5)}, {selected.lon.toFixed(5)}
          </small>
        </section>
      )}

      <footer>
        <span>WAYFINDER © 2026</span>
        <span>BUILT FOR THE CURIOUS.</span>
      </footer>

      <style jsx global>{`
        * { box-sizing: border-box; }

        body {
          margin: 0;
          background: #090b0d;
          color: #f2eee6;
          font-family: Arial, sans-serif;
        }

        .wayfinder {
          min-height: 100vh;
          background: #090b0d;
          position: relative;
          overflow: hidden;
        }

        .topbar {
          position: absolute;
          z-index: 5;
          top: 0;
          left: 0;
          right: 0;
          height: 75px;
          padding: 18px 5%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(9,11,13,.92);
          border-bottom: 1px solid #252525;
        }

        .brand {
          color: #d4a85c;
          font-size: 19px;
          font-weight: 800;
          letter-spacing: 3px;
          text-decoration: none;
        }

        .brand span { color: white; }

        .brand small {
          display: block;
          font-size: 8px;
          color: #777;
          letter-spacing: 2px;
          margin-top: 4px;
        }

        .status {
          font-size: 9px;
          letter-spacing: 1.5px;
          color: #aaa;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .live-dot, .loading-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #d4a85c;
        }

        .live-dot { background: #65bd87; }

        .search-panel {
          position: absolute;
          z-index: 4;
          top: 115px;
          left: 5%;
          width: min(390px, 90%);
          padding: 27px;
          background: rgba(13,15,17,.94);
          border: 1px solid #292929;
          border-radius: 5px;
          box-shadow: 0 15px 50px #0008;
        }

        .eyebrow {
          color: #d4a85c;
          font-size: 9px;
          letter-spacing: 2.5px;
          font-weight: bold;
        }

        h1 {
          font-size: clamp(43px, 7vw, 65px);
          line-height: .98;
          margin: 20px 0;
          letter-spacing: -3px;
        }

        h1 span { color: #d4a85c; }

        .subtitle {
          color: #999;
          font-size: 12px;
          line-height: 1.8;
          margin-bottom: 25px;
        }

        .search-box {
          display: flex;
          height: 48px;
          background: #1a1d20;
          border: 1px solid #343434;
          align-items: center;
        }

        .search-icon {
          color: #d4a85c;
          padding: 0 12px;
          font-size: 23px;
        }

        .search-box input {
          flex: 1;
          min-width: 0;
          background: transparent;
          border: none;
          outline: none;
          color: white;
          font-size: 12px;
        }

        .search-box button {
          height: 100%;
          border: none;
          padding: 0 13px;
          background: #d4a85c;
          color: #111;
          font-size: 9px;
          font-weight: bold;
          cursor: pointer;
        }

        .results {
          margin-top: 12px;
          max-height: 220px;
          overflow-y: auto;
        }

        .result-item {
          width: 100%;
          display: flex;
          gap: 12px;
          align-items: center;
          text-align: left;
          background: transparent;
          color: white;
          border: none;
          border-bottom: 1px solid #292929;
          padding: 12px 5px;
          cursor: pointer;
        }

        .result-item strong, .result-item small {
          display: block;
        }

        .result-item strong { font-size: 12px; }

        .result-item small {
          color: #888;
          font-size: 10px;
          margin-top: 5px;
        }

        .pin {
          color: #d4a85c;
          font-size: 22px;
        }

        .error {
          color: #e8a1a1;
          font-size: 11px;
        }

        .map-container {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100vh;
          background: #15191b;
        }

        .locate-button {
          position: absolute;
          z-index: 4;
          bottom: 95px;
          right: 25px;
          padding: 14px 18px;
          background: #15191b;
          color: #d4a85c;
          border: 1px solid #444;
          border-radius: 3px;
          cursor: pointer;
          font-size: 17px;
        }

        .locate-button span {
          font-size: 9px;
          letter-spacing: 1px;
          color: white;
          margin-left: 7px;
        }

        .place-card {
          position: absolute;
          z-index: 5;
          bottom: 85px;
          left: 5%;
          width: min(350px, 90%);
          background: #111416;
          border: 1px solid #333;
          padding: 22px;
          box-shadow: 0 10px 30px #0008;
        }

        .place-card h2 {
          font-size: 22px;
          margin: 12px 0;
        }

        .place-card p {
          color: #999;
          font-size: 11px;
          line-height: 1.6;
        }

        .place-card small { color: #d4a85c; }

        .close-card {
          float: right;
          color: white;
          background: transparent;
          border: none;
          font-size: 23px;
          cursor: pointer;
        }

        .map-credit {
          position: absolute;
          z-index: 3;
          right: 8px;
          bottom: 65px;
          color: white;
          background: #111a;
          padding: 5px;
          font-size: 9px;
        }

        footer {
          position: absolute;
          z-index: 4;
          bottom: 0;
          left: 0;
          right: 0;
          height: 45px;
          padding: 0 5%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #090b0d;
          border-top: 1px solid #252525;
          color: #777;
          font-size: 8px;
          letter-spacing: 1.5px;
        }

        @media(max-width: 600px) {
          .search-panel {
            top: 100px;
            padding: 20px;
          }

          h1 { font-size: 48px; }

          .subtitle { margin-bottom: 16px; }

          .locate-button {
            bottom: 65px;
            right: 12px;
          }
        }
      `}</style>
    </main>
  );
}
