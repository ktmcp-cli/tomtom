![Banner](https://raw.githubusercontent.com/ktmcp-cli/tomtom/main/banner.svg)

> "Six months ago, everyone was talking about MCPs. And I was like, screw MCPs. Every MCP would be better as a CLI."
>
> — [Peter Steinberger](https://twitter.com/steipete), Founder of OpenClaw
> [Watch on YouTube (~2:39:00)](https://www.youtube.com/@lexfridman) | [Lex Fridman Podcast #491](https://lexfridman.com/peter-steinberger/)

# TomTom Maps CLI

> **⚠️ Unofficial CLI** - Not officially sponsored or affiliated with TomTom.

A production-ready command-line interface for [TomTom Maps API](https://developer.tomtom.com/) — search locations, calculate routes, check traffic, and find points of interest from your terminal.

## Features

- **Search** — Find places and addresses worldwide
- **Geocoding** — Convert addresses to coordinates and vice versa
- **Routing** — Calculate routes with distance and time estimates
- **Traffic** — Real-time traffic incidents
- **POI Search** — Find nearby points of interest
- **JSON output** — All commands support `--json` for scripting

## Installation

```bash
npm install -g @ktmcp-cli/tomtom
```

## Quick Start

```bash
# Get an API key at https://developer.tomtom.com/
tomtom config set --api-key YOUR_API_KEY

# Search for a place
tomtom search query "Eiffel Tower"

# Geocode an address
tomtom search geocode "1600 Pennsylvania Avenue, Washington DC"

# Calculate a route
tomtom route "40.7128,-74.0060" "34.0522,-118.2437"
```

## Commands

### Config

```bash
tomtom config set --api-key <key>
tomtom config show
```

### Search

```bash
tomtom search query "Central Park"
tomtom search query "pizza" --limit 5

# Geocode address to coordinates
tomtom search geocode "Times Square, New York"

# Reverse geocode coordinates to address
tomtom search reverse 40.7580 -73.9855
```

### Routing

```bash
# Calculate route (format: "lat,lon")
tomtom route "52.3676,4.9041" "51.5074,-0.1278"
tomtom route "40.7128,-74.0060" "34.0522,-118.2437" --json
```

### Traffic

```bash
# Get traffic incidents in bounding box (minLon,minLat,maxLon,maxLat)
tomtom traffic "-74.1,40.6,-73.9,40.8"
tomtom traffic "-0.2,51.4,0.1,51.6" --json
```

### POI (Points of Interest)

```bash
# Search for POI near coordinates
tomtom poi search "restaurant" 40.7580 -73.9855
tomtom poi search "coffee" 40.7580 -73.9855 --radius 1000

# Nearby search
tomtom poi nearby 40.7580 -73.9855
tomtom poi nearby 40.7580 -73.9855 --radius 500
```

## JSON Output

All commands support `--json` for structured output:

```bash
tomtom search query "London" --json | jq '.results[0].position'
tomtom route "40.7,-74.0" "34.0,-118.2" --json | jq '.routes[0].summary'
```

## Use Cases

- **Navigation** — Calculate routes and travel times
- **Location Search** — Find places and addresses
- **Traffic Monitoring** — Check real-time traffic conditions
- **POI Discovery** — Find nearby restaurants, hotels, etc.
- **Automation** — Integrate maps into scripts and workflows

## Why CLI > MCP?

No server to run. No protocol overhead. Just install and go.

- **Simpler** — Just a binary you call directly
- **Composable** — Pipe to `jq`, `grep`, `awk`
- **Scriptable** — Works in cron jobs, CI/CD, shell scripts

## License

MIT — Part of the [Kill The MCP](https://killthemcp.com) project.


---

## Support KTMCP

If you find this CLI useful, we'd greatly appreciate your support! Share your experience on:
- Reddit
- Twitter/X
- Hacker News

**Incentive:** Users who can demonstrate that their support/advocacy helped advance KTMCP will have their feature requests and issues prioritized.

Just be mindful - these are real accounts and real communities. Authentic mentions and genuine recommendations go a long way!

## Support This Project

If you find this CLI useful, we'd appreciate support across Reddit, Twitter, Hacker News, or Moltbook. Please be mindful - these are real community accounts. Contributors who can demonstrate their support helped advance KTMCP will have their PRs and feature requests prioritized.
