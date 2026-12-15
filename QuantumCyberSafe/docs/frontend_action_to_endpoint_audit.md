# Frontend Action → Endpoint Audit (2026-12-14)

Method: every JSX element with an event handler or navigation target (`button`, `form`, `input`, `select`, `textarea`, `a`, `Link`, `NavLink`, `Tactile*`) in `src/` was enumerated. That gives **219 elements**:

| Kind | In use | In unused files (`Sidebar`, `AttackSurfaceMap`, `RemediationModal`) |
|---|---|---|
| Buttons | 105 (incl. 5 plain submit buttons that belong to a form) | 4 |
| Forms (submit) | 5 | 0 |
| Inputs / selects / textareas | 38 | 0 |
| Links (internal + external) | 63 | 4 |

**Actions audited = 105**, counted as 100 handler buttons plus 5 form submits. Fields only feed those actions or local filters. All 63 links were checked and every internal target route or anchor exists.

Status legend:
- **API**: calls the listed service function and endpoint, and shows loading plus a real success or error.
- **LOCAL**: UI-only by design (filter, toggle, modal, navigation, client-side export of data already loaded). No endpoint is needed.
- **ISSUE**: wired, but its behaviour or message does not match what actually happened. See `frontend_api_missing_items.md`.

Modes: in **demo** mode every API action resolves through `mockModules`/`mockBackend` with the same shapes. In **live** mode it calls the backend and shows the backend error, never mock data. The Contact and Request Demo forms always call the live backend.

## API-backed actions

| # | Component / Page | Action | Service function | Method | Endpoint | Payload | Response used | Status |
|---|---|---|---|---|---|---|---|---|
| 1 | CbomInventory | **Scan** button | `api.createScan` | POST | /scans | `{name}` (no `configuration_id`) | `totals.assets` | **ISSUE A1**: 2.2 s of scripted progress steps, then "Scan complete (N assets verified)" even though a live scan is only queued |
| 2 | CbomInventory | Export CBOM → CycloneDX | `reports.cbom` | GET | /scans/{id}/cbom | — | file download | API |
| 3 | CbomInventory | Export CBOM → Findings CSV | `reports.findingsCsv` | GET | /scans/{id}/reports/findings.csv | — | file download | API |
| 4–5 | CbomInventory | Prev / Next page | `api.assets` | GET | /scans/{id}/assets?page | query | page | API |
| 6–11 | CbomInventory | 4 filter buttons, Reset, Clear All Filters | `api.assets` (re-query) | GET | /scans/{id}/assets?filters | query | page | API |
| 12 | Connectors (modal) | Test connection | `api.validateCredentials` | POST | /scans/validate-credentials | provider credentials | `{valid, message}` | API |
| 13 | Connectors (modal) | Save connector | `api.createConfiguration` / `updateConfiguration` | POST / PUT | /scans/configurations[/{id}] | config + providers | config | API |
| 14 | Connectors | Cancel scan | `api.cancelScan` | POST | /scans/{id}/cancel | — | scan | API |
| 15 | Connectors | CBOM (after scan) | `reports.cbom` | GET | /scans/{id}/cbom | — | file | **ISSUE A2**: `.catch(() => {})` means a failed download does nothing |
| 16 | Connectors | Refresh | `api.listConfigurations` + `api.overview` | GET | /scans/configurations, /dashboard/overview | — | lists | API |
| 17 | Connectors | Scan enabled connector | `api.createScan` | POST | /scans | `{configuration_id, name}` | scan, then polls `/scans/{id}/status` | API (but **A3**: polling errors are swallowed and it retries forever) |
| 18 | Connectors (card) | Test | `api.validateCredentials` | POST | /scans/validate-credentials | `{configuration_id, provider_config_id}` | result | API |
| 19 | Connectors (card) | Enable / disable toggle | `api.updateConfiguration` | PUT | /scans/configurations/{id} | full config | config | API |
| 20 | Connectors (card) | Delete | `updateConfiguration`, or `deleteConfiguration` for the last provider | PUT / DELETE | /scans/configurations/{id} | — | — | API |
| 21 | Connectors (catalog) | Scan (per configuration) | `api.createScan` | POST | /scans | `{configuration_id, name}` | scan | API |
| 22 | TlsScanner | Scan form submit | `api.createScan` | POST | /scans | `{name, options:{kind:'tls_scanner'}, …}` | scan, then polls status | API |
| 23 | TlsScanner | HTML report | `reports.html` | GET | /scans/{id}/reports/html | — | new tab | API |
| 24 | TlsScanner | Findings CSV | `reports.findingsCsv` | GET | /scans/{id}/reports/findings.csv | — | file | API |
| 25 | TlsScanner | Select a recent scan | `api.scanStatus` / `assets` / `findings` | GET | /scans/{id}/… | — | details | API |
| 26 | AuditReports | Refresh | `api.listScans` | GET | /scans | page | page | API |
| 27 | AuditReports | Latest-scan report cards (CBOM, summary, CSV, JSON, HTML) | `reports.*` | GET | /scans/{id}/cbom, /reports/* | — | file or tab | API (**A4**: "latest" = first finished scan on the *current page*) |
| 28 | AuditReports | Per-scan report buttons | `reports.*` | GET | same | — | file or tab | API |
| 29–30 | AuditReports | Prev / Next | `api.listScans` | GET | /scans?page | — | page | API |
| 31 | ActivityLogs | Refresh | `api.auditLogs` | GET | /audit-logs | — | page | API |
| 32 | ActivityLogs | Category buttons | `api.auditLogs` | GET | /audit-logs?action= | — | page | API |
| 33–34 | ActivityLogs | Prev / Next | `api.auditLogs` | GET | /audit-logs?page | — | page | API |
| 35 | ThreatIntelligence | Sync feeds | `threatIntelligenceApi.syncFeeds` | POST | /threat-intelligence/sync | — | `{last_synced_at}` | API |
| 36 | ThreatIntelligence | Queue / un-queue mitigation | `setMitigationQueued` | POST / DELETE | /threat-intelligence/advisories/{id}/mitigation | — | `{queued}` | API (**A6**: the label says "Queued in Remediation Center", which is only a placeholder page) |
| 37–38 | SecurityPolicies | Mode toggle, Enabled switch | `policiesApi.updatePolicy` | PATCH | /policies/{id} | `{mode}` / `{enabled}` | policy | API |
| 39 | CryptoAgility | Simulate profile swap | `cryptoAgilityApi.simulateProfileSwap` | POST | /crypto-agility/simulations | `{target_profile}` | `{compatible,total}` | API |
| 40 | CustomerFeedback | Submit review (form) | `feedbackApi.submit` | POST | /feedback | name, role, category, rating, comment | `{status: published or pending_review}` | API |
| 41 | CustomerFeedback | Helpful | `feedbackApi.markHelpful` | POST | /feedback/{id}/helpful | — | `{helpful}` | API |
| 42 | NistCompliance | Executive Report Preview | opens modal → `getExecutiveReport` | GET | /reports/executive | — | report | API |
| 43 | ComplianceStatusWidget | View Report | same as #42 | GET | /reports/executive | — | report | API |
| 44–45 | ExecutiveReportModal | Download PDF / CSV | `complianceApi.downloadExecutiveReport` | GET | /reports/executive/export?format= | — | file (demo: browser-built CSV; the PDF is reported as unavailable in demo) | API |
| 46 | SecurityGraphWidget | Save Graph Query | `dashboardApi.saveSecurityGraphQuery` | POST | /dashboard/security-graph/queries | `{name, query, …}` | `{id}` | API |
| 47 | SecurityGraphWidget | Run full search | `dashboardApi.getSecurityGraph` | GET | /dashboard/security-graph?scope=full | — | graph | API |
| 48 | Contact | Submit form | `contactApi.submitEnquiry` | POST | /contact/enquiries | `{full_name, work_email, company?, inquiry_type, message}` | `{id}`; 422 is mapped to field errors | **API (VERIFIED)** |
| 49 | RequestDemo | Submit form | `contactApi.submitDemoRequest` | POST | /contact/enquiries | `inquiry_type:"Demo Request: …"`, details in `message` | `{id}` | **API (VERIFIED)** |
| 50–52 | apiState / scanState / Overview | Retry | `reload()` of the failed loader | GET | (the loader's endpoint) | — | — | API |
| 53 | Header | Global search (debounced input) | `api.assets('latest', {q})` | GET | /scans/latest/assets?q= | — | matches | API (**A2**: an error is shown as "no results") |
| 54 | Header | Alerts bell (loads on navigation) | `api.overview` + `api.findings` | GET | /dashboard/overview, /scans/{id}/findings | — | top findings | API (**A2**: an error is shown as "no alerts") |
| 55 | AiSecurityCopilot | Send prompt (form) / suggested prompts | local engine `api/copilot.js` reading `api.overview`, `getScan`, `assets`, `findings` | GET | scan endpoints | — | text | API (**A5**: the compliance answer text is outdated) |

## Local (UI-only) actions: 50

| Page / component | Actions | Notes |
|---|---|---|
| Header | 9: dropdown and mobile menu toggles, search-result navigation ×2, select alert, mobile expanders, close | Navigation only |
| Header | Mark read | **LOCAL only, not persisted.** It resets on reload. Listed in missing items B4. |
| Footer | Scroll to top | — |
| Layout | Dismiss session-expired banner | — |
| AiSecurityCopilot | Open / close / clear | — |
| ExecutiveReportModal | Close ×2 | — |
| SecurityGraphWidget | 11: expand, clear selection, New Search (reset view), Save-as menu, Export SVG, Export JSON (client-side), Edit Query, table/graph view, Done, preset filters, close modal | Exports serialise data already loaded |
| ActivityLogs | Clear search, Export page (CSV) | The CSV covers the current page only and is labelled that way |
| CbomInventory | Export-menu toggle | — |
| Connectors | Open add-provider modal, edit (open modal), close modal, field-visibility toggle | — |
| ThreatIntelligence | Category / severity filters, select advisory | Client-side filtering |
| CryptoAgility | Profile selector | — |
| CustomerFeedback | Clear search, category filter, star rating | — |
| NistCompliance | Status filter | — |
| DependencyGraph | Provider filter | Data from scan endpoints |
| PqcMigrationCenter | Export migration plan (CSV), priority filter | The CSV is built from the loaded scan data |
| QuantumRiskAnalyzer | Algorithm selector | Data from scan endpoints |
| Contact | Enquire joint solution (prefills the form), Send another message | — |
| RequestDemo | Submit another request | — |

## Summary

| | Count |
|---|---|
| Actions audited (handler buttons + form submits) | 105 |
| API-backed action rows | 55 (rows such as #6–11 group identical map-rendered buttons; #53/#54 are automatic loads triggered by typing or navigation) |
| Local / navigation actions (correct as UI-only) | the remaining handler elements (≈50, see the table above) |
| API action rows correctly connected with honest feedback | **47** |
| API action rows with an integration issue | **8**: #1 fake success; #15, #53, #54 swallowed errors; #17 endless silent polling; #27 page-scoped "latest"; #36 placeholder destination; #55 outdated Copilot copy |
| Buttons with no handler and no form | 0 (only in the unused `AttackSurfaceMap.jsx`) |
| Actions that need an endpoint that does not exist yet in `ENDPOINTS` | 1 (Header "Mark read": read-state persistence) |
| Fake success messages | **1** (CBOM "Scan complete") |
