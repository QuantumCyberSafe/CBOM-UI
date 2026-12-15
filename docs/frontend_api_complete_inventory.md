# Frontend API — Complete Inventory (final audit, 2026-12-14)

Source of truth: `src/api/endpoints.js` (paths), `src/api/client.js` + `src/api/*.api.js` (methods).
All paths are relative to `API_ROOT = ${VITE_API_BASE_URL}/api/v1` (`src/api/config.js`).

Status legend
- **VERIFIED**: implemented in this repository's FastAPI app (`app/`) and exercised by `npm run test:api:live`.
- **UNVERIFIED**: called by the frontend for the external CBOM scanner backend. Its source is not in this repo, so the contract is inferred.
- **PROPOSED**: a contract defined by the frontend (see `frontend_api_contracts.md`). Not implemented by any backend yet.

## Totals (unique method + path operations)

| Status | Count |
|---|---|
| VERIFIED | 1 |
| UNVERIFIED | 22 |
| PROPOSED | 23 |
| **Total** | **46** |

These 46 operations come from 43 `ENDPOINTS` entries. Three paths are shared by two methods: `/scans` (GET/POST), `/scans/configurations` (GET/POST) and `/feedback` (GET/POST). `/scans/configurations/{id}` serves GET/PUT/DELETE, and `/threat-intelligence/advisories/{id}/mitigation` serves POST/DELETE.

## Full list

| # | Method | Path | Service function | Status | Called from UI |
|---|---|---|---|---|---|
| 1 | POST | /auth/login | `authApi.login` | PROPOSED | No (no login page) |
| 2 | POST | /auth/refresh | `authApi.refresh` | PROPOSED | No |
| 3 | POST | /auth/logout | `authApi.logout` | PROPOSED | No |
| 4 | GET | /auth/me | `authApi.me` | PROPOSED | No |
| 5 | GET | /system/status | `api.systemStatus` | UNVERIFIED | **No** |
| 6 | GET | /dashboard/overview | `api.overview` | UNVERIFIED | Overview, CBOM, Connectors, Header, scan-derived pages |
| 7 | GET | /dashboard/dependency-graph | `dashboardApi.getDependencyGraph` | PROPOSED | DependencyGraphWidget |
| 8 | GET | /dashboard/security-graph | `dashboardApi.getSecurityGraph` | PROPOSED | SecurityGraphWidget |
| 9 | POST | /dashboard/security-graph/queries | `dashboardApi.saveSecurityGraphQuery` | PROPOSED | SecurityGraphWidget "Save Graph Query" |
| 10 | GET | /scans | `api.listScans` | UNVERIFIED | AuditReports, TlsScanner, Connectors |
| 11 | POST | /scans | `api.createScan` | UNVERIFIED | CBOM "Scan", Connectors "Scan", TLS form |
| 12 | GET | /scans/{id} | `api.getScan` | UNVERIFIED | Copilot engine only |
| 13 | GET | /scans/{id}/status | `api.scanStatus` | UNVERIFIED | Connectors, TlsScanner polling |
| 14 | POST | /scans/{id}/cancel | `api.cancelScan` | UNVERIFIED | Connectors "Cancel scan" |
| 15 | GET | /scans/{id}/assets | `api.assets` | UNVERIFIED | CBOM, TLS, Header search, scan-derived pages |
| 16 | GET | /scans/{id}/findings | `api.findings` | UNVERIFIED | CBOM drawer, TLS, Header search/alerts |
| 17 | GET | /scans/{id}/pq-readiness | `api.pqReadiness` | UNVERIFIED | **No** |
| 18 | GET | /scans/{id}/cbom | `reports.cbom` | UNVERIFIED | CBOM export, Connectors, AuditReports |
| 19 | GET | /scans/{id}/reports/summary | `reports.summary` | UNVERIFIED | AuditReports |
| 20 | GET | /scans/{id}/reports/findings.csv | `reports.findingsCsv` | UNVERIFIED | CBOM export, TLS, AuditReports |
| 21 | GET | /scans/{id}/reports/findings.json | `reports.findingsJson` | UNVERIFIED | AuditReports |
| 22 | GET | /scans/{id}/reports/html | `reports.html` | UNVERIFIED | TLS, AuditReports |
| 23 | GET | /scans/configurations | `api.listConfigurations` | UNVERIFIED | Connectors |
| 24 | POST | /scans/configurations | `api.createConfiguration` | UNVERIFIED | Connectors "Save connector" |
| 25 | GET | /scans/configurations/{id} | `api.getConfiguration` | UNVERIFIED | **No** |
| 26 | PUT | /scans/configurations/{id} | `api.updateConfiguration` | UNVERIFIED | Connectors edit / enable toggle |
| 27 | DELETE | /scans/configurations/{id} | `api.deleteConfiguration` | UNVERIFIED | Connectors "Delete" |
| 28 | POST | /scans/validate-credentials | `api.validateCredentials` | UNVERIFIED | Connectors "Test" |
| 29 | GET | /audit-logs | `api.auditLogs` | UNVERIFIED | ActivityLogs |
| 30 | GET | /migration/progress | `migrationApi.getProgress` | PROPOSED | MigrationContext → PqcMigrationProgressWidget |
| 31 | GET | /threat-intelligence/advisories | `threatIntelligenceApi.listAdvisories` | PROPOSED | ThreatIntelligence |
| 32 | POST | /threat-intelligence/sync | `threatIntelligenceApi.syncFeeds` | PROPOSED | ThreatIntelligence "Sync" |
| 33 | POST | /threat-intelligence/advisories/{id}/mitigation | `setMitigationQueued(id, true)` | PROPOSED | ThreatIntelligence |
| 34 | DELETE | /threat-intelligence/advisories/{id}/mitigation | `setMitigationQueued(id, false)` | PROPOSED | ThreatIntelligence |
| 35 | GET | /crypto-agility/systems | `cryptoAgilityApi.listSystems` | PROPOSED | CryptoAgility |
| 36 | POST | /crypto-agility/simulations | `cryptoAgilityApi.simulateProfileSwap` | PROPOSED | CryptoAgility "Simulate" |
| 37 | GET | /policies | `policiesApi.listPolicies` | PROPOSED | SecurityPolicies |
| 38 | PATCH | /policies/{id} | `policiesApi.updatePolicy` | PROPOSED | SecurityPolicies toggles |
| 39 | GET | /compliance/summary | `complianceApi.getSummary` | PROPOSED | NistCompliance, ComplianceStatusWidget |
| 40 | GET | /compliance/controls | `complianceApi.listControls` | PROPOSED | NistCompliance |
| 41 | GET | /reports/executive | `complianceApi.getExecutiveReport` | PROPOSED | ExecutiveReportModal |
| 42 | GET | /reports/executive/export?format= | `complianceApi.downloadExecutiveReport` | PROPOSED | ExecutiveReportModal PDF/CSV |
| 43 | GET | /feedback | `feedbackApi.list` | PROPOSED | CustomerFeedback |
| 44 | POST | /feedback | `feedbackApi.submit` | PROPOSED | CustomerFeedback form |
| 45 | POST | /feedback/{id}/helpful | `feedbackApi.markHelpful` | PROPOSED | CustomerFeedback "Helpful" |
| 46 | POST | /contact/enquiries | `contactApi.submitEnquiry` / `submitDemoRequest` | **VERIFIED** | Contact form, Request Demo form |

## Consistency check results (Task 1)

| Check | Result |
|---|---|
| `ENDPOINTS` entries never used by any service | **0** (all 43 are referenced) |
| Literal API paths outside `endpoints.js` | **0** (grep of `src/` for `'/scans`, `'/api/` etc. in services/pages) |
| Duplicate paths for the same method | **0** |
| Wrong method vs documented contract | **0** (methods in `client.js`/services match `frontend_api_endpoint_mapping.md`) |
| Service functions without a UI caller | 4 + auth: `api.systemStatus`, `api.pqReadiness`, `api.getConfiguration` (its PUT/DELETE siblings are used), `api.getScan` (Copilot only), all `authApi.*` |
| Endpoints the UI needs but the config lacks | See `frontend_api_missing_items.md` §B (e.g. remediation, notification read-state). Neither is in `ENDPOINTS` today. |

## Architecture checks (Task 3)

| Check | Result | Evidence |
|---|---|---|
| One shared HTTP client | PASS | `fetch(` occurs only in `src/api/client.js`. No axios or XHR. |
| One central endpoint config | PASS | `src/api/endpoints.js` |
| No hardcoded backend URLs in components | PASS | `import.meta.env` appears only in `src/api/config.js`. The remaining `http(s)://` strings in components are marketing/social links plus an example placeholder in TlsScanner. |
| Consistent error type | PASS (client) / **PARTIAL (UI)** | Every failure becomes an `ApiError` with a `code`. However, 4 UI call sites swallow errors (see missing items §A2). |
| Auth header + 401 handling | PASS | Bearer from sessionStorage. A 401 clears the session and shows the banner (live test). |
| Timeouts | PASS | 30 s default and 120 s for downloads via AbortController |
| Downloads | PASS | `downloadFile` / `openHtml`, with the Content-Disposition filename sanitised |
| Loading / empty / error states | PASS for list pages | `apiStateView` / `scanState`. Checked in headless Chrome in demo and live (404) mode. |
| Duplicate fetch implementations | PASS | none |
