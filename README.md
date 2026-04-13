# SoftShield

[![CI](https://github.com/lumiaurora/SoftShield/actions/workflows/ci.yml/badge.svg)](https://github.com/lumiaurora/SoftShield/actions/workflows/ci.yml)
[![CodeQL](https://github.com/lumiaurora/SoftShield/actions/workflows/codeql.yml/badge.svg)](https://github.com/lumiaurora/SoftShield/actions/workflows/codeql.yml)
[![Docs](https://github.com/lumiaurora/SoftShield/actions/workflows/docs.yml/badge.svg)](https://github.com/lumiaurora/SoftShield/actions/workflows/docs.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

SoftShield is a local-first educational traffic defense simulator and dashboard inspired by platforms like Cloudflare. This MVP does not sit in front of live websites and does not act as a real reverse proxy. Instead, it simulates incoming requests, stores filtering decisions, and visualizes how a protection layer could respond.

**Subtitle:** cute traffic defense simulator

## Why It Exists

SoftShield is designed for learning, portfolio presentation, and future extension. The goal is to make traffic protection concepts tangible without pretending to be a production-grade proxy. It gives you a polished control room for simulated traffic monitoring, manual IP controls, threat scoring, and rate-limiting behavior.

## MVP Scope

This project is intentionally simulation-first.

Included:
- simulated traffic generation
- SQLite-backed request logs
- per-IP rate limiting
- temporary bans for repeated abuse
- blacklist and whitelist controls
- live dashboard summary and threat level
- modular backend services that can grow into a more realistic protection stack later

Not included:
- real reverse proxying
- upstream forwarding
- TLS termination
- packet filtering
- production DDoS mitigation

## Features

- Traffic simulation modes: `idle`, `normal`, `spike`, `attack`
- Background simulator that generates mixed benign and abusive request patterns
- Enforcement outcomes: `allowed`, `allowed_whitelist`, `rate_limited`, `blocked_blacklist`, `temp_banned`, `suspicious`
- Recent request log with decision filtering
- Manual blacklist and whitelist management
- Threat scoring model with `Calm`, `Guarded`, and `Under Attack` states
- Clean FastAPI service layout built for future proxy-mode expansion
- React + Tailwind dashboard with a pastel cyber-defense aesthetic

## Open Source Project Setup

- Contributor guide: [`CONTRIBUTING.md`](CONTRIBUTING.md)
- Security policy: [`SECURITY.md`](SECURITY.md)
- Code of conduct: [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)
- Product roadmap: [`docs/REAL_PROTECTION_ROADMAP.md`](docs/REAL_PROTECTION_ROADMAP.md)
- Docs site: [lumiaurora.github.io/SoftShield](https://lumiaurora.github.io/SoftShield/)

## Screenshots

Screenshot placeholders:
- Dashboard overview
- Threat meter and summary cards
- Simulation controls and IP list management
- Request log with decision badges

## Architecture Summary

SoftShield separates simulation, enforcement, and presentation into clean layers:

- **Traffic simulator** creates realistic-looking request events in the background based on the selected mode.
- **Rate limiter service** evaluates each simulated request against whitelist, blacklist, active temp bans, and per-minute request windows.
- **Threat engine** computes summary metrics and a dashboard threat level from recent events.
- **FastAPI routes** expose the simulator state and the dashboard data contract.
- **React dashboard** polls the API every few seconds and renders the current protection posture.

### Rule Precedence

SoftShield keeps manual list behavior simple:

1. Whitelist takes priority during request evaluation.
2. Blacklist is checked next.
3. Active temporary bans are enforced next.
4. Rate limiting and suspicious pattern detection apply after that.

To keep the UI state easy to reason about, adding an IP to one manual list automatically removes it from the other.

## Tech Stack

Backend:
- Python
- FastAPI
- SQLAlchemy ORM
- SQLite

Frontend:
- React
- Vite
- Tailwind CSS

## How To Run Locally

### 1. Start the backend

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
# optional: cp .env.example .env
uvicorn backend.app.main:app --reload
```

The backend will be available at `http://127.0.0.1:8000`.

### 2. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
# optional: cp .env.example .env
npm run dev
```

The dashboard will be available at `http://127.0.0.1:5173`.

## Optional Configuration

- Copy `.env.example` to `.env` in the project root to override backend defaults.
- Copy `frontend/.env.example` to `frontend/.env` if the frontend should point to a different API base URL.

## API Overview

### Summary

- `GET /api/summary`

Returns:
- recent request counts
- blocked requests
- rate-limited requests
- suspicious IP count
- active temporary bans
- current threat level

### Logs

- `GET /api/logs?limit=50&offset=0`
- `GET /api/logs?decision=suspicious`

### Lists

- `GET /api/lists`
- `POST /api/lists/blacklist`
- `DELETE /api/lists/blacklist`
- `POST /api/lists/whitelist`
- `DELETE /api/lists/whitelist`

Body shape:

```json
{
  "ip": "203.0.113.14"
}
```

### Simulation

- `GET /api/simulation`
- `POST /api/simulation/start`
- `POST /api/simulation/stop`
- `POST /api/simulation/mode`

Mode body:

```json
{
  "mode": "attack"
}
```

## Project Structure

```text
SoftShield/
├── backend/
│   └── app/
│       ├── core/
│       ├── models/
│       ├── routes/
│       ├── schemas/
│       └── services/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── lib/
├── README.md
└── requirements.txt
```

## Current MVP Notes

- The simulator runs as a background task inside the backend process.
- SQLite is used by default for logs, simulation state, IP lists, bans, and rate-limit windows.
- The rate-limit counter storage is intentionally isolated in a service layer so Redis-backed counters can be introduced later.
- The frontend currently uses polling instead of websockets to keep the MVP simple and portable.
- The long-term roadmap is to move the traffic-handling path to Rust for a real reverse proxy and protection pipeline.

## Roadmap

Future versions could extend this foundation with:

- reverse proxy mode
- upstream request forwarding
- Redis-backed counters for distributed rate limiting
- websocket event streaming
- geo-IP heatmaps and richer visualization
- analytics charts and anomaly timelines
- custom rules engine
- authentication and team access controls
- multi-tenant dashboards
- policy presets for common attack patterns

## Portfolio Positioning

SoftShield is best presented as a simulation-first learning platform and architectural foundation. It demonstrates product thinking, dashboard design, service boundaries, enforcement logic, and extensibility without claiming to be a production traffic protection appliance.
