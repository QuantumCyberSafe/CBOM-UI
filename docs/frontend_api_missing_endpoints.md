# Endpoints the FastAPI Backend Must Implement

The backend in this repository (`app/`) currently implements only `GET /`, `GET /health` and **`POST /api/v1/contact/enquiries`**.
Everything below is called by the frontend but **missing from this backend** (verified: the live smoke test receives `404` for these routes). Schemas: `frontend_api_contracts.md`.

## A. Called today by existing pages (UNVERIFIED, from the external CBOM backend)
The frontend was built against an external "QuantumCyberSafe CBOM" backend that is not in this repository. If you are building the FastAPI backend from scratch, implement these with the documented shapes. If that backend exists, port or expose it under `/api/v1`. **These have the highest priority: Overview, CBOM Inventory, Connectors, TLS Scanner, Reports, Activity Logs, the three analytics pages, the Header and the Copilot all depend on them.**

| # | Method | Path | Used by |
|---|---|---|---|
| 1 | GET | `/dashboard/overview` | Overview, CBOM, Connectors, Header, Copilot, analytics pages |
| 2 | GET | `/scans` | Audit Reports, TLS Scanner, Connectors |
| 3 | POST | `/scans` | CBOM Inventory, Connectors, TLS Scanner |
| 4 | GET | `/scans/{id}` | Copilot |
| 5 | GET | `/scans/{id}/status` | Connectors, TLS Scanner |
| 6 | POST | `/scans/{id}/cancel` | Connectors |
| 7 | GET | `/scans/{id}/assets` (id may be `latest`) | CBOM, TLS, Header search, analytics, Copilot |
| 8 | GET | `/scans/{id}/findings` | CBOM, TLS, Header alerts, analytics, Copilot |
| 9 | GET | `/scans/{id}/pq-readiness` | (client method exists; no screen uses it yet) |
| 10 | GET | `/scans/{id}/cbom` | CBOM, Connectors, Audit Reports |
| 11 | GET | `/scans/{id}/reports/summary` | Audit Reports |
| 12 | GET | `/scans/{id}/reports/findings.csv` | CBOM, TLS, Audit Reports |
| 13 | GET | `/scans/{id}/reports/findings.json` | Audit Reports |
| 14 | GET | `/scans/{id}/reports/html` | TLS, Audit Reports |
| 15 | GET | `/scans/configurations` | Connectors |
| 16 | POST | `/scans/configurations` | Connectors |
| 17 | GET | `/scans/configurations/{id}` | (client method exists) |
| 18 | PUT | `/scans/configurations/{id}` | Connectors |
| 19 | DELETE | `/scans/configurations/{id}` | Connectors |
| 20 | POST | `/scans/validate-credentials` | Connectors |
| 21 | GET | `/audit-logs` | Activity Logs |
| 22 | GET | `/system/status` | (client method exists) |

## B. New PROPOSED endpoints (defined by this frontend work)

| # | Method | Path | Page / component | Priority |
|---|---|---|---|---|
| 23 | POST | `/auth/login` | (sign-in screen, to be built) | High: required before any non-public deployment |
| 24 | POST | `/auth/refresh` | session renewal | High |
| 25 | POST | `/auth/logout` | | High |
| 26 | GET | `/auth/me` | | High |
| 27 | GET | `/migration/progress` | Overview › PQC Migration Progress, Executive report | Medium |
| 28 | GET | `/compliance/summary` | Overview › Compliance Status, NIST Compliance | Medium |
| 29 | GET | `/compliance/controls` | NIST Compliance | Medium |
| 30 | GET | `/reports/executive` | Executive Report modal | Medium |
| 31 | GET | `/reports/executive/export?format=pdf\|csv` | Executive Report downloads | Medium |
| 32 | GET | `/dashboard/dependency-graph` | Overview › Dependency Graph widget | Medium |
| 33 | GET | `/dashboard/security-graph` | Overview › Security Graph widget | Medium |
| 34 | POST | `/dashboard/security-graph/queries` | Security Graph › Save Graph Query | Low |
| 35 | GET | `/threat-intelligence/advisories` | Threat Intelligence | Medium |
| 36 | POST | `/threat-intelligence/sync` | Threat Intelligence › Sync Feeds | Low |
| 37 | POST | `/threat-intelligence/advisories/{id}/mitigation` | Queue Mitigation Playbook | Low |
| 38 | DELETE | `/threat-intelligence/advisories/{id}/mitigation` | Un-queue | Low |
| 39 | GET | `/policies` | Security Policies | Medium |
| 40 | PATCH | `/policies/{id}` | Policy mode / enable toggles | Medium |
| 41 | GET | `/crypto-agility/systems` | Crypto Agility | Medium |
| 42 | POST | `/crypto-agility/simulations` | Simulate Policy Hot-Swap | Low |
| 43 | GET | `/feedback` | Customer Feedback | Medium (public page) |
| 44 | POST | `/feedback` | Submit feedback | Medium |
| 45 | POST | `/feedback/{id}/helpful` | Helpful button | Low |

## C. Future modules (placeholder pages, no frontend calls yet)

| Module | Route | Suggested contract |
|---|---|---|
| Cryptographic Assets | `/cryptographic-assets` | Reuse `GET /scans/{id}/assets` (no new endpoint needed) |
| Attack Surface | `/attack-surface` | `GET /attack-surface/hotspots` → `Page[{id, label, exposure, location{x,y}, severity, asset_count}]` (an unused `AttackSurfaceMap.jsx` widget already exists) |
| Supply Chain | `/supply-chain` | `GET /supply-chain/dependencies?q&severity` |
| Key Intelligence | `/key-intelligence` | `GET /keys?rotation_status&algorithm` |
| Remediation Center | `/remediation-center` | `GET /remediation/tasks`, `PATCH /remediation/tasks/{id}`; the targets of the queued threat-intel mitigation playbooks |
| User management | (none) | `GET/POST /users`, `PATCH /users/{id}` (the audit log already records `user.*` actions) |

## D. Backend configuration tasks (no frontend change needed)
1. **CORS:** add the production frontend origin(s) to `allow_origins` in `app/main.py` (currently only `localhost:5173` / `127.0.0.1:5173`).
2. **SSL:** serve the API over HTTPS and switch `VITE_API_BASE_URL` in `.env.production` to `https://…`.
3. **Errors:** keep the FastAPI `{"detail": ...}` format; never include tracebacks or secrets.
4. **Rate limiting** on the public `POST /contact/enquiries` and `POST /feedback`.
5. Write configuration, policy and scan changes to the audit log, using the action prefixes the Activity Logs page understands (`scan.`, `configuration.`, `credentials.`, `auth.`, `user.`, …, plus `policy.update`).
