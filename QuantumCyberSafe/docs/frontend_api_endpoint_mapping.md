# Frontend Action → API Endpoint Mapping

All paths are relative to **`{VITE_API_BASE_URL}/api/v1`**, e.g. `http://43.227.181.13/api/v1`.
Status: **V** = VERIFIED (implemented in `app/` and exercised by `npm run test:api:live`) · **U** = UNVERIFIED (external CBOM backend, not in this repo) · **P** = PROPOSED.
Auth: **Bearer** = `Authorization: Bearer <token>` (sent automatically when a session exists) · **Public** = no token.

Shared behaviour for every row (from `client.js`):
- **Loading:** `useApi` → `loading`, rendered as a spinner (`apiStateView`, `scanStateView`, or the page's skeleton); action buttons are disabled and show "…ing" text while busy.
- **Error:** `ApiError` with a safe `message`; 401 clears the session and shows the session-expired banner; 403/404/422/5xx have friendly messages; 422 → `fieldErrors`; network/timeout → status 0. Page loads show an error card with **Retry**. Actions show an inline red notice.
- **Success:** the data renders. Actions show a green notice and reload the affected data silently.

## Overview `/`

| Component | Action | Method | Endpoint | Params / body | St | Auth |
|---|---|---|---|---|---|---|
| Overview | page load, 3 s poll while scanning, Retry | GET | `/dashboard/overview` | `?scan_id` (optional) | U | Bearer |
| PqcMigrationProgressWidget | load (via MigrationContext) | GET | `/migration/progress` | – | P | Bearer |
| SecurityGraphWidget | load | GET | `/dashboard/security-graph` | `?scope=preview` | P | Bearer |
| SecurityGraphWidget | Run a full search | GET | `/dashboard/security-graph` | `?scope=full&q=<filter>` | P | Bearer |
| SecurityGraphWidget | Save Graph Query | POST | `/dashboard/security-graph/queries` | `{name, query}` | P | Bearer |
| DependencyGraphWidget | load | GET | `/dashboard/dependency-graph` | `?limit` (optional) | P | Bearer |
| ComplianceStatusWidget | load | GET | `/compliance/summary` | – | P | Bearer |
| ExecutiveReportModal | open | GET | `/reports/executive` | – | P | Bearer |
| ExecutiveReportModal | Download PDF / CSV | GET | `/reports/executive/export` | `?format=pdf\|csv` → file | P | Bearer |

## CBOM Inventory `/cbom-inventory`

| Action | Method | Endpoint | Params / body | St |
|---|---|---|---|---|
| Load scan context + KPIs | GET | `/dashboard/overview` | – | U |
| Post-quantum KPI | GET | `/scans/{scan_id}/assets` | `quantum_classification=post_quantum&page_size=1` | U |
| Table, search, filters, pagination | GET | `/scans/{scan_id}/assets` | `page, page_size=…, q, quantum_classification, asset_type` | U |
| Asset detail findings | GET | `/scans/{scan_id}/findings` | `asset_id, page_size=20` | U |
| Run scan | POST | `/scans` | `{name:"On-demand CBOM inventory scan"}` | U |
| Export CBOM | GET | `/scans/{scan_id}/cbom` | `download=true` → file | U |
| Export findings CSV | GET | `/scans/{scan_id}/reports/findings.csv` | → file | U |

## Connectors `/connectors`

| Action | Method | Endpoint | Params / body | St |
|---|---|---|---|---|
| Load connectors | GET | `/scans/configurations` | `page_size=100` | U |
| Connector status | GET | `/dashboard/overview` | – | U |
| Find latest scan | GET | `/scans` | `page_size=25` | U |
| Save new connector (first) | POST | `/scans/configurations` | `ScanConfigurationIn` | U |
| Save / toggle / delete connector | PUT | `/scans/configurations/{id}` | `ScanConfigurationIn` (other providers resent with `keep_credentials`) | U |
| Delete last connector | DELETE | `/scans/configurations/{id}` | – | U |
| Test connection (saved) | POST | `/scans/validate-credentials` | `{configuration_id, provider_config_id}` | U |
| Test connection (form) | POST | `/scans/validate-credentials` | `{provider_config}` | U |
| Run scan | POST | `/scans` | `{configuration_id, name}` | U |
| Progress poll (2 s) | GET | `/scans/{id}/status` | – | U |
| Cancel scan | POST | `/scans/{id}/cancel` | – | U |
| Download CBOM | GET | `/scans/{id}/cbom` | → file | U |

## TLS Scanner `/tls-scanner`

| Action | Method | Endpoint | Params / body | St |
|---|---|---|---|---|
| History | GET | `/scans` | `page_size=50` | U |
| Start scan | POST | `/scans` | `{name, options:{kind:"tls_scanner"}, providers:[{provider:"network", auth_method:"none", settings:{targets, tls_ports, ssh_ports:[], exposure}}]}` | U |
| Poll | GET | `/scans/{id}/status` | – | U |
| Results | GET | `/scans/{id}/assets`, `/scans/{id}/findings` | `provider=network&page_size=200`, `page_size=200` | U |
| HTML report | GET | `/scans/{id}/reports/html` | opens a new tab | U |
| Findings CSV | GET | `/scans/{id}/reports/findings.csv` | → file | U |

## Analytics pages (Dependency Graph, Quantum Risk Analyzer, PQC Migration Center)

| Action | Method | Endpoint | Params | St |
|---|---|---|---|---|
| Load (`loadScanData`) | GET | `/dashboard/overview`, then `/scans/{id}/assets` and `/scans/{id}/findings` for every page | `page, page_size=500` | U |

All filters, selections and the migration-plan CSV export are LOCAL.

## Audit & Reports `/audit-reports`

| Action | Method | Endpoint | St |
|---|---|---|---|
| Scan list / pagination | GET | `/scans?page&page_size=10` | U |
| Executive HTML | GET | `/scans/{id}/reports/html` | U |
| CycloneDX CBOM | GET | `/scans/{id}/cbom?download=true` | U |
| Findings CSV | GET | `/scans/{id}/reports/findings.csv` | U |
| Findings JSON | GET | `/scans/{id}/reports/findings.json?download=true` | U |
| Summary JSON | GET | `/scans/{id}/reports/summary?download=true` | U |

## Activity Logs `/activity-logs`

| Action | Method | Endpoint | Params | St |
|---|---|---|---|---|
| Load / category / page / refresh | GET | `/audit-logs` | `page, page_size=50, action=<prefix>` | U |

## Threat Intelligence `/threat-intelligence`

| Action | Method | Endpoint | Params / body | St |
|---|---|---|---|---|
| Load | GET | `/threat-intelligence/advisories` | `page_size=100` (+ optional `q, category, severity, sort`) | P |
| Sync Feeds | POST | `/threat-intelligence/sync` | – | P |
| Queue Mitigation Playbook | POST | `/threat-intelligence/advisories/{id}/mitigation` | – | P |
| Un-queue | DELETE | `/threat-intelligence/advisories/{id}/mitigation` | – | P |

## Security Policies `/security-policies`

| Action | Method | Endpoint | Body | St |
|---|---|---|---|---|
| Load | GET | `/policies` | `?page_size=100` | P |
| Mode toggle | PATCH | `/policies/{id}` | `{mode:"enforce"\|"audit"}` | P |
| Enable switch | PATCH | `/policies/{id}` | `{enabled:bool}` | P |

## Crypto Agility `/crypto-agility`

| Action | Method | Endpoint | Body | St |
|---|---|---|---|---|
| Load systems | GET | `/crypto-agility/systems` | `?page_size=100` | P |
| Simulate Policy Hot-Swap | POST | `/crypto-agility/simulations` | `{profile_id:"hybrid"\|"pure-pqc"\|"classical"}` | P |

## NIST Compliance `/nist-compliance`

| Action | Method | Endpoint | St |
|---|---|---|---|
| Load | GET | `/compliance/summary` + `/compliance/controls?page_size=100` | P |
| Executive Report Preview | GET | `/reports/executive` (+ export) | P |

## Customer Feedback `/customer-feedback` (Public)

| Action | Method | Endpoint | Body | St |
|---|---|---|---|---|
| Load | GET | `/feedback` | `?page_size=100` | P |
| Helpful | POST | `/feedback/{id}/helpful` | – | P |
| Submit | POST | `/feedback` | `{name, role, organisation, category, rating, comment}` | P |

## Contact & Request Demo (Public)

| Page | Action | Method | Endpoint | Body | St |
|---|---|---|---|---|---|
| Contact | Send enquiry | POST | `/contact/enquiries` | `{full_name, work_email, inquiry_type, message}` | **V** |
| Request Demo | Submit secure request | POST | `/contact/enquiries` | `inquiry_type:"Demo Request: <topic>"`; organisation, role, phone, consent and message go in `message` | **V** |

These forms always call the backend, demo mode included. They never fake success.

## Header & Copilot

| Action | Method | Endpoint | St |
|---|---|---|---|
| Notifications | GET | `/dashboard/overview`, `/scans/{id}/findings?severity=critical\|high&page_size=5` | U |
| Global search | GET | `/scans/latest/assets?q&page_size=5` | U |
| Copilot | GET | overview, `/scans/{id}/assets`, `/scans/{id}/findings`, `/scans/{id}` | U |

## Authentication (no UI yet, `auth.api.js`)

| Function | Method | Endpoint | Body | St | Auth |
|---|---|---|---|---|---|
| `authApi.login` | POST | `/auth/login` | `{email, password}` | P | Public, `credentials: include` |
| `authApi.refresh` | POST | `/auth/refresh` | – (HttpOnly cookie) | P | Public, `credentials: include` |
| `authApi.logout` | POST | `/auth/logout` | – | P | Bearer |
| `authApi.me` | GET | `/auth/me` | – | P | Bearer |
