# QuantumCyberSafe Frontend Inventory

Complete inventory of the routes, pages, components and user actions in `src/`, and how each one gets its data.
Endpoint details: `frontend_api_endpoint_mapping.md`. Schemas: `frontend_api_contracts.md`.

**Action type legend:** GET / POST / PUT / PATCH / DELETE = backend call · LOCAL = frontend-only (no backend needed) · NAV = router navigation
**Endpoint status legend:** VERIFIED = implemented in this repo's `app/` and tested · UNVERIFIED = called by the frontend, implemented by the external CBOM backend (source not in this repo) · PROPOSED = new contract the FastAPI backend must implement

## 1. Architecture

| Layer | Files | Role |
|---|---|---|
| Config | `src/api/config.js` | `VITE_API_BASE_URL`, `VITE_APP_MODE` (live/demo), timeouts, `/api/v1` prefix (never duplicated) |
| HTTP client | `src/api/client.js` | The only HTTP client: bearer header, timeout, 401/403/404/422/5xx handling, downloads, `liveOrMock` mode switch, `api` + `reports` (existing scan/connector/audit methods) |
| Paths | `src/api/endpoints.js` | Every endpoint path with VERIFIED/UNVERIFIED/PROPOSED status |
| Session | `src/api/session.js` | Access token in sessionStorage, expiry, `qcs:session-expired` event |
| Services | `src/api/*.api.js` | One module per domain, with contract→UI adapters |
| Derived analytics | `src/api/analytics.js`, `src/api/copilot.js` | Client-side views computed from scan assets and findings (existing, unchanged) |
| Demo backend | `src/api/mockBackend.js` (scans etc.), `src/api/mockModules.js` (proposed modules), `src/data/mockData.js` (sample data) | Used **only** when `VITE_APP_MODE=demo` |
| Hook | `src/api/useApi.js` | `{ data, error, loading, reload }` |
| UI states | `src/components/apiState.jsx`, `ActionNotice.jsx`, `scanState.jsx` | Loading / error + retry / empty states and action notices |

Service files deliberately **not** created, so nothing is duplicated:
- `scans.api.js`, `cbom.api.js`, `tls.api.js`, `audit.api.js`, `reports.api.js`: already covered by `api.*` and `reports.*` in `client.js`.
- `connectors.api.js`: covered by `api.*Configuration*`. `src/api/connectors.js` is the provider catalogue and form builder.
- `risk.api.js`, `analytics.api.js`: risk, backlog and graph views are computed client-side in `analytics.js` from scan results.
- `attack-surface.api.js`: no page consumes it yet (`/attack-surface` is a placeholder and `AttackSurfaceMap.jsx` is unused). Its contract is listed under proposed endpoints.

## 2. Routes and pages

| Route | Page component | Data source (after this change) |
|---|---|---|
| `/` | `Overview.jsx` | `GET /dashboard/overview` + widgets (§3) |
| `/cbom-inventory` | `CbomInventory.jsx` | overview, assets, findings, scans, reports |
| `/connectors` | `Connectors.jsx` | configurations, validate-credentials, scans |
| `/dependency-graph` | `DependencyGraph.jsx` | `loadScanData` (overview + all assets + findings) → `buildGraph` |
| `/quantum-risk-analyzer` | `QuantumRiskAnalyzer.jsx` | `loadScanData` → `riskGroups` |
| `/pqc-migration-center` | `PqcMigrationCenter.jsx` | `loadScanData` → `buildBacklog` |
| `/tls-scanner` | `TlsScanner.jsx` | scans (create / status / list), assets, findings, reports |
| `/threat-intelligence` | `ThreatIntelligence.jsx` | **new:** `threatIntelligenceApi` (PROPOSED) |
| `/crypto-agility` | `CryptoAgility.jsx` | **new:** `cryptoAgilityApi` (PROPOSED) |
| `/nist-compliance` | `NistCompliance.jsx` | **new:** `complianceApi` (PROPOSED) |
| `/security-policies` | `SecurityPolicies.jsx` | **new:** `policiesApi` (PROPOSED) |
| `/audit-reports` | `AuditReports.jsx` | scans list + scan reports |
| `/activity-logs` | `ActivityLogs.jsx` | `GET /audit-logs` |
| `/customer-feedback` | `CustomerFeedback.jsx` | **new:** `feedbackApi` (PROPOSED; previously localStorage only) |
| `/contact` | `Contact.jsx` | `contactApi.submitEnquiry` → `POST /contact/enquiries` (VERIFIED) |
| `/request-demo` | `RequestDemo.jsx` | **new:** `contactApi.submitDemoRequest` → `POST /contact/enquiries` (previously sent nothing) |
| `/about`, `/founder`, `/products`, `/privacy-policy`, `/terms` | static pages | none |
| `/cryptographic-assets`, `/supply-chain`, `/attack-surface`, `/key-intelligence`, `/remediation-center` | `PlaceholderPage.jsx` | none (placeholder modules) |
| `*` | redirect to `/` | NAV |

## 3. Components and widgets

| Component | Used by | Data | Status |
|---|---|---|---|
| `Header.jsx` | every page | alerts: overview + critical/high findings; search: `GET /scans/latest/assets?q=` | existing API |
| `Layout.jsx` | app shell | demo-mode / sample-content banner; session-expired banner | LOCAL |
| `Footer.jsx` | every page | none | LOCAL |
| `AiSecurityCopilot.jsx` | every page | `askCopilot` → overview, assets, findings, scan | existing API |
| `QuantumRiskDonut` | Overview | `overview.severity_distribution` (props) | already API-backed |
| `PqcMigrationProgressWidget` | Overview | `MigrationContext` → `GET /migration/progress` | **now API** (was mock context) |
| `SecurityGraphWidget` | Overview | `GET /dashboard/security-graph`, `POST …/queries` | **now API** (was hard-coded) |
| `DependencyGraphWidget` | Overview | `GET /dashboard/dependency-graph` | **now API** (was mock) |
| `ComplianceStatusWidget` | Overview | `GET /compliance/summary` | **now API** (was mock) |
| `ExecutiveReportModal` | Compliance widget, NIST page | `GET /reports/executive`, `GET /reports/executive/export` | **now API** (was mock; PDF was faked) |
| `CryptoBadges`, `ConnectorLogo`, `animations/*` | many | none | LOCAL |
| `Sidebar.jsx`, `AttackSurfaceMap.jsx`, `RemediationModal.jsx` (+ `data/copilotEngine.js`) | **not imported anywhere** | mock | unused; left untouched |

Context: `MigrationContext` / `useMigration` now load `GET /migration/progress` lazily, on first use. The demo-only `completeMigrationBatch` simulation is kept; nothing calls it today.

## 4. Action inventory by page

### Overview (`Overview.jsx`)
| Action | Type | Notes |
|---|---|---|
| Page load | GET `/dashboard/overview` | polls every 3 s while `scans_in_progress > 0` |
| Retry (error state) | GET | `reload()` |
| CBOM Inventory / Review CBOM / View All / Manage Connectors / Request a Demo / Explore Suite / Continue Migration / Explore Graph links | NAV | |
| Security Graph: New Search | LOCAL | resets view, drops full-search result |
| Security Graph: Run a full search | GET `/dashboard/security-graph?scope=full&q=` | |
| Security Graph: Save Graph Query | POST `/dashboard/security-graph/queries` | |
| Security Graph: Export SVG / Export JSON | LOCAL | exports the data on screen |
| Security Graph: Edit Query, presets, Table/Graph, collapse, expand, drag nodes | LOCAL | |
| Dependency widget: hover nodes | LOCAL | |
| Compliance widget: View Report | LOCAL (opens modal) → GET `/reports/executive` | |
| Exec report: Download PDF / CSV | GET `/reports/executive/export?format=` | demo: CSV built in browser, PDF reported as unavailable |

### CBOM Inventory
| Action | Type |
|---|---|
| Load KPIs / scan context | GET `/dashboard/overview` |
| Post-quantum count | GET `/scans/{id}/assets?quantum_classification=post_quantum&page_size=1` |
| Search (debounced) · classification filter · type filter · pagination | GET `/scans/{id}/assets?q&quantum_classification&asset_type&page&page_size` |
| Select asset → findings panel | GET `/scans/{id}/findings?asset_id&page_size=20` |
| Run scan | POST `/scans` |
| Export CycloneDX CBOM | GET `/scans/{id}/cbom?download=true` |
| Export findings CSV | GET `/scans/{id}/reports/findings.csv` |
| Clear filters, open menus | LOCAL |

### Connectors
| Action | Type |
|---|---|
| Load | GET `/scans/configurations?page_size=100`, GET `/dashboard/overview`, GET `/scans?page_size=25` |
| Add / edit connector (Save) | POST or PUT `/scans/configurations[/{id}]` (managed configuration) |
| Enable/disable toggle | PUT `/scans/configurations/{id}` |
| Delete connector | PUT (remaining providers) or DELETE `/scans/configurations/{id}` |
| Test connection (saved) | POST `/scans/validate-credentials` `{configuration_id, provider_config_id}` |
| Test connection (in form) | POST `/scans/validate-credentials` `{provider_config}` |
| Run scan | POST `/scans` `{configuration_id, name}` |
| Poll progress | GET `/scans/{id}/status` every 2 s |
| Cancel scan | POST `/scans/{id}/cancel` |
| Download CBOM | GET `/scans/{id}/cbom` |
| Upload credential file into a textarea | LOCAL (FileReader) |

### TLS Scanner
| Action | Type |
|---|---|
| History | GET `/scans?page_size=50` (TLS scans filtered client-side by name prefix) |
| Start scan (form-validated targets/ports/exposure) | POST `/scans` with `options.kind=tls_scanner` |
| Poll | GET `/scans/{id}/status` |
| Results | GET `/scans/{id}/assets?provider=network`, GET `/scans/{id}/findings` |
| HTML report / findings CSV | GET `/scans/{id}/reports/html`, `/reports/findings.csv` |
| Select history row | LOCAL |

### Audit & Reports
| Action | Type |
|---|---|
| Scan list + pagination | GET `/scans?page&page_size=10` |
| HTML / CBOM / CSV / JSON / Summary per scan | GET `/scans/{id}/reports/html` · `/cbom` · `/reports/findings.csv` · `/reports/findings.json` · `/reports/summary` |
| Retry | GET |

### Activity Logs
| Action | Type |
|---|---|
| Load / category filter / pagination | GET `/audit-logs?page&page_size=50&action=<prefix>` |
| Text filter (current page) | LOCAL |
| Export CSV (current page) | LOCAL |
| Refresh | GET |

### Dependency Graph · Quantum Risk Analyzer · PQC Migration Center
Each loads `loadScanData()`: GET overview, then every page of assets and findings (`page_size=500`). Provider filter, at-risk toggle, group-by, node and row selection, priority filter, and "Export plan" CSV are all LOCAL. Calculations are documented in `analytics.js` (`RISK_FORMULA`, `PRIORITY_FORMULA`) and were not changed.

### Threat Intelligence
| Action | Type |
|---|---|
| Load feed | GET `/threat-intelligence/advisories?page_size=100` |
| Search / category / severity filters | LOCAL over the loaded page (server-side filters available in the contract) |
| Select advisory | LOCAL |
| Sync Feeds | POST `/threat-intelligence/sync` → reload |
| Queue / un-queue Mitigation Playbook | POST / DELETE `/threat-intelligence/advisories/{id}/mitigation` |

### Security Policies
| Action | Type |
|---|---|
| Load | GET `/policies` |
| Enforce/Audit mode toggle | PATCH `/policies/{id}` `{mode}` |
| Enable switch | PATCH `/policies/{id}` `{enabled}` |

### Crypto Agility
| Action | Type |
|---|---|
| Load systems | GET `/crypto-agility/systems` |
| Select profile card | LOCAL (profiles are static reference content in the page) |
| Simulate Policy Hot-Swap | POST `/crypto-agility/simulations` `{profile_id}` |
| Enterprise Agility Score | LOCAL average of `agility_score` (unchanged formula) |

### NIST Compliance
| Action | Type |
|---|---|
| Load | GET `/compliance/summary` + GET `/compliance/controls` |
| Status filter | LOCAL |
| Executive Report Preview | modal → GET `/reports/executive` (+ export) |

### Customer Feedback
| Action | Type |
|---|---|
| Load reviews | GET `/feedback?page_size=100` |
| Search / category filter / KPI stats | LOCAL (stats use the unchanged formula over the loaded entries) |
| Helpful | POST `/feedback/{id}/helpful` |
| Submit feedback (validated) | POST `/feedback` |

### Contact · Request Demo
| Action | Type |
|---|---|
| Contact: Send (validated) | POST `/contact/enquiries` (VERIFIED) |
| Contact: "Enquire about joint solution" | LOCAL (prefills type, scrolls) |
| Request Demo: Submit (validated, consent required) | POST `/contact/enquiries` with `inquiry_type="Demo Request: <topic>"` |
| Request Demo: Submit another | LOCAL |

### Header / Copilot
| Action | Type |
|---|---|
| Global search (≥ 2 chars, debounced) | GET `/scans/latest/assets?q&page_size=5` + LOCAL module matches |
| Notifications | GET overview + GET findings (critical, high); mark-read is LOCAL |
| Nav dropdowns, mobile menu, shortcut buttons | NAV / LOCAL |
| Copilot question | several GETs (overview, assets, findings, scan) via `askCopilot` |

## 5. Mock data sources

| Source | Consumed by (demo mode only) |
|---|---|
| `src/api/mockBackend.js` (localStorage `QuantumCyberSafe.standalone.v1`) | `api.*`, `reports.*` |
| `src/api/mockModules.js` ← `src/data/mockData.js` | every PROPOSED module service |
| localStorage `QuantumCyberSafe.customerFeedback.v1` | demo feedback (format kept compatible) |
| `src/data/copilotEngine.js` | unused (`RemediationModal` only, itself unused) |

In live mode none of these are imported on the request path. `liveOrMock` selects one implementation per mode and never falls back from live to mock.
