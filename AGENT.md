# TomTom Maps CLI — Agent Instructions

This is the **TomTom Maps CLI** — a command-line tool for location search, routing, traffic, and points of interest using TomTom Maps.

## What This CLI Does

TomTom Maps provides mapping and navigation services. This CLI lets you:
- Search for places and addresses
- Geocode addresses to coordinates
- Reverse geocode coordinates to addresses
- Calculate routes with distance and time estimates
- Check real-time traffic incidents
- Find nearby points of interest

## Installation

```bash
npm install -g @ktmcp-cli/tomtom
```

## Configuration

**Required:** Get an API key from https://developer.tomtom.com/

```bash
tomtom config set --api-key YOUR_API_KEY
tomtom config show
```

## Key Commands

```bash
# Search
tomtom search query "Central Park"
tomtom search geocode "1600 Pennsylvania Ave, Washington DC"
tomtom search reverse 40.7580 -73.9855

# Routing (format: "lat,lon")
tomtom route "40.7128,-74.0060" "34.0522,-118.2437"

# Traffic (format: "minLon,minLat,maxLon,maxLat")
tomtom traffic "-74.1,40.6,-73.9,40.8"

# POI
tomtom poi search "restaurant" 40.7580 -73.9855
tomtom poi nearby 40.7580 -73.9855

# JSON output
tomtom search query "London" --json
```

## When to Use This CLI

Use this CLI when you need to:
- Search for locations or addresses
- Calculate driving routes and travel times
- Monitor real-time traffic conditions
- Find nearby businesses or landmarks
- Geocode addresses for mapping applications
- Integrate location services into automation

## Output Formats

All commands support `--json` for structured output that can be parsed or piped to other tools like `jq`.

## Common Use Cases

- **Navigation** — Get directions and travel time estimates
- **Geocoding** — Convert addresses to coordinates for mapping
- **Traffic monitoring** — Check traffic before travel
- **POI search** — Find restaurants, hotels, gas stations, etc.
- **Automation** — Integrate location data into scripts
