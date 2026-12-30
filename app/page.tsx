"use client";
import Link from "next/link";
import WayfinderMap from "@/components/WayfinderMap";

const categories = [
  { icon: "✦", label: "Landmarks" },
  { icon: "＋", label: "Health" },
  { icon: "⌁", label: "Transport" },
  { icon: "▣", label: "Shopping" },
  { icon: "◉", label: "Fuel" },
  { icon: "☕", label: "Food" },
];

export default function Home() {
  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="WAYFINDER home">
          <span className="brand-mark">↗</span>
          <span>WAYFINDER</span>
        </Link>
        <div className="topbar-right">
          <span className="region-pill"><span className="live-dot" /> LAGOS, NIGERIA</span>
          <button className="icon-button" aria-label="Menu">☰</button>
        </div>
      </header>

      <section className="intro">
        <div>
          <p className="eyebrow">YOUR CITY, WITH MORE CLARITY</p>
          <h1>Find your way<span>.</span></h1>
          <p className="subhead">Search a place, follow a landmark, or explore what’s around you.</p>
        </div>
        <div className="map-hint"><span className="hint-dot" /> Exploring Lagos</div>
      </section>

      <section className="map-stage" aria-label="Interactive map of Lagos">
        <WayfinderMap />
        <div className="map-overlay map-top-left">
          <span className="map-label-dot" /> LIVE MAP
        </div>
        <div className="map-overlay map-bottom-left">
          <strong>Lagos</strong>
          <span>Explore the city</span>
        </div>
        <div className="map-credit">Map data © OpenStreetMap contributors</div>
      </section>

      <section className="discovery">
        <div className="section-heading">
          <div>
            <p className="eyebrow">START EXPLORING</p>
            <h2>What are you looking for?</h2>
          </div>
          <span className="section-note">Lagos first. More places soon.</span>
        </div>
        <div className="category-grid">
          {categories.map((item) => (
            <button className="category-card" key={item.label} type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("wayfinder-category", { detail: item.label }))}>
              <span className="category-icon">{item.icon}</span>
              <span>{item.label}</span>
              <span className="category-arrow">↗</span>
            </button>
          ))}
        </div>
      </section>

      <section className="landmark-panel">
        <div className="landmark-symbol">⌖</div>
        <div className="landmark-copy">
          <p className="eyebrow">BUILT FOR THE WAY PEOPLE DESCRIBE LAGOS</p>
          <h2>Know the landmark?</h2>
          <p>Search with a familiar landmark or nearby place. We’ll help match it to a map location.</p>
        </div>
        <span className="coming-soon">LANDMARK INTELLIGENCE · IN DEVELOPMENT</span>
      </section>

      <footer className="footer">
        <span>© 2026 WAYFINDER</span>
        <span>Find your way. Know your city.</span>
      </footer>
    </main>
  );
}
