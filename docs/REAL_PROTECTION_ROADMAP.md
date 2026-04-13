# SoftShield Real Protection Roadmap

## Purpose

This document captures the architectural direction for evolving SoftShield from a simulation-first MVP into a real open-source website protection platform that users can install on a filtering server and place in front of their web applications.

The current MVP is useful as a dashboard and learning platform, but a production-minded SoftShield needs to become a real reverse proxy with enforcement, observability, and safe deployment patterns.

## Language Direction

If SoftShield is meant to align more closely with Cloudflare's current traffic-handling architecture, the recommended language shift is:

- `Rust` for the traffic path and protection engine
- `React` for the dashboard UI
- optionally `Rust` for the control-plane API as the project matures

This does not mean every part of the project needs to become one language immediately. It does mean the critical data plane should move to Rust if the long-term goal is a serious protection reverse proxy.

### Why Rust

- memory safety matters for Internet-facing software
- high performance matters for proxying and filtering
- concurrency and backpressure behavior matter under load
- the long-term product target is closer to a programmable proxy than a dashboard app

## Reality Check

SoftShield can become a strong open-source website protection reverse proxy.

SoftShield cannot honestly become a Cloudflare-equivalent network in the usual sense unless it also has:

- global anycast distribution
- very large upstream bandwidth capacity
- globally distributed scrubbing and traffic absorption
- Internet-scale network operations

That means SoftShield should be positioned as:

`an open-source website protection reverse proxy`

Not as:

`a drop-in Cloudflare replacement for volumetric Internet-scale DDoS defense`

## What A Real SoftShield Can Protect Against

Realistically achievable on self-hosted infrastructure:

- HTTP floods
- brute force and login abuse
- bot scraping
- header abuse
- cache-busting request patterns
- origin overload
- some connection abuse with host tuning

Not realistically guaranteed on a single filtering server:

- very large L3/L4 volumetric floods
- anycast-style edge absorption
- transit-level scrubbing
- huge spoofed reflection-style attacks

## Recommended Architecture

Target monorepo structure:

```text
SoftShield/
├── softshield-proxy/      # Rust data plane / reverse proxy
├── softshield-control/    # Rust admin API
├── softshield-common/     # shared config, rule, and schema types
├── softshield-cli/        # install/bootstrap/config helper
├── frontend/              # React dashboard
└── docs/
```

Recommended architecture direction:

- build the reverse proxy in Rust
- keep the current React UI
- migrate the current backend logic into Rust services over time
- separate data plane and control plane clearly

## Recommended Proxy Foundation

The strongest match for the long-term direction is to build the real proxy on top of a Rust proxy framework such as Pingora rather than trying to stretch the current Python simulator backend into a production reverse proxy.

Desired data-plane traits:

- real reverse proxying
- request and response filters
- TLS termination
- upstream connection pooling
- graceful restarts
- structured logging
- caching hooks
- load balancing hooks

## Product Positioning

For the first real release, SoftShield should be described as:

`SoftShield: an open-source website protection reverse proxy`

That is a strong, honest positioning and still leaves room for future expansion into broader protection capabilities.

## Roadmap

### Phase A: Rust platform migration

- freeze the current Python backend as the prototype path
- create a Rust workspace
- introduce `softshield-control` for admin APIs
- keep the React frontend and point it at the new Rust control plane
- decide early whether to build directly on Pingora or on a lower-level Rust stack

### Phase B: Real reverse proxy MVP

- accept real inbound HTTP and HTTPS traffic
- forward requests to a configured origin
- support hostname-to-origin mapping
- preserve `X-Forwarded-For`, `X-Forwarded-Proto`, and request IDs
- optionally support PROXY protocol for upstream integration
- add per-site config for origin URL, TLS mode, timeouts, and allowed methods
- document how to lock the origin firewall so traffic must come through the filtering server

### Phase C: Real protection pipeline

- replace simulator-only logic with a real request-processing pipeline
- define ordered enforcement phases
- add actions such as `log`, `allow`, `throttle`, `block`, `challenge`, and `tarpit`
- evolve from per-IP-only logic toward request fingerprints and richer heuristics

Suggested evaluation order:

1. whitelist
2. blacklist
3. temporary bans
4. rate limiting
5. custom rules
6. bot score or challenge policy
7. proxy to origin or block

### Phase D: TLS and origin protection

- terminate TLS at SoftShield
- add upstream TLS modes similar to flexible/full/strict patterns
- add ACME automation for certificates
- add optional mTLS from SoftShield to origin
- later, consider separate key handling or keyless-style integrations for stronger key isolation

### Phase E: Caching and origin shielding

- add cache support for static and explicitly allowed dynamic responses
- add cache rules and bypass rules
- expose cache status such as `HIT`, `MISS`, `BYPASS`, and `EXPIRED`
- support stale-if-error and stale-while-revalidate behaviors
- add origin shielding and circuit-breaker logic so attacks cause less origin damage

### Phase F: Bot and abuse engine

- add browser and header heuristics
- add cookie and session behavior analysis
- add fingerprint hooks for richer client classification
- score requests using path targeting, burst behavior, UA quality, and anomaly patterns
- add JavaScript challenge or challenge-page flows
- add login-specific protection and credential-stuffing detection

### Phase G: Host-level network hardening

- publish Linux tuning guidance for `nftables`, SYN cookies, conntrack, and backlog sizing
- add optional eBPF or XDP fast-path drops for obviously abusive traffic
- clearly document that this is best-effort host hardening, not global network-layer DDoS absorption

### Phase H: Multi-site and multi-node operation

- support multiple protected sites on one filtering server
- move production state from SQLite to Redis and/or PostgreSQL
- synchronize bans, counters, and rules across nodes
- add origin pools, health checks, and failover behavior

### Phase I: Observability and operations

- add Prometheus metrics
- add OpenTelemetry support
- add structured audit logs
- add attack timelines and top-offender views
- add config validation and dry-run modes
- support zero-downtime reloads
- add release channels and operational documentation

### Phase J: Open-source readiness

- define a threat model
- add benchmarks and load-test suites
- publish a security policy and disclosure process
- provide hardened defaults
- add install packages and a systemd service
- publish deployment examples for VPS, dedicated servers, and sidecar setups

## Realistic First Public Release

A strong and honest first public release would include:

- Rust reverse proxy
- TLS termination
- per-site configuration
- IP lists
- rate limiting
- temporary bans
- challenge and block pages
- structured logs
- static asset caching
- Prometheus metrics
- Linux deployment hardening guidance

That would already make SoftShield a useful open-source website protection layer.

## Suggested Immediate Next Step

The next implementation milestone should be:

1. scaffold a Rust workspace
2. build `softshield-proxy`
3. proxy one hostname to one origin
4. port the existing list and rate-limit logic into Rust
5. keep the current React dashboard as the operator UI

## Notes For Positioning And Documentation

SoftShield should be documented carefully to avoid fake production claims.

Good wording:

- website protection reverse proxy
- self-hosted application shielding
- Layer 7 abuse defense
- origin protection gateway

Avoid overstating:

- global DDoS mitigation
- Cloudflare-scale volumetric protection
- full network scrubbing
- Internet-scale edge defense
