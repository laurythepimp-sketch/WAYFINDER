# WAYFINDER

A Lagos-first location discovery and navigation prototype.

## Current prototype

- Premium dark, responsive homepage
- Interactive MapLibre map centered on Lagos
- Place/address search through the public Nominatim search endpoint
- Browser location permission (only after the visitor taps "Use my location")
- Select a search result to move the map and place a marker
- Landmark Intelligence is represented in the interface but is not yet implemented

## Run locally

Requires Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Important service notes

This first prototype uses the public OpenStreetMap raster tile endpoint and public Nominatim search service. These public endpoints have usage policies, capacity limits and attribution requirements. They are suitable for cautious prototyping, not an unrestricted production launch. Before launch, choose a map tile/geocoding provider or self-host services, review their current terms, and add caching/rate limiting where required.

Search results are candidates, not guaranteed verified addresses. The prototype currently searches within a Lagos, Nigeria context.

## Next milestones

1. Replace prototype public endpoints with a production-ready map/geocoding provider.
2. Add a routing engine and turn-by-turn route presentation.
3. Add curated and community-submitted Lagos landmarks with moderation and verification.
4. Add categories and nearby-place search.
5. Add shareable destination URLs and saved places.
6. Add privacy, accessibility, abuse-prevention and operational monitoring.

## Cloudflare

This is a Next.js project. For deployment, use Cloudflare's current Next.js/OpenNext deployment guide and follow the currently supported adapter/runtime setup. Do not assume a standard static export will support all future server-side features.
