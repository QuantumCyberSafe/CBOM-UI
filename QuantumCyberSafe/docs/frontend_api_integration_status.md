# Frontend API Integration Status

Last updated: 2026-12-14.

**Frontend wired** = the UI calls the service layer, with loading, error + retry, empty and success handling. **Backend** = state of the endpoint in this repository's FastAPI app.
"Tested against backend" is claimed **only** where `npm run test:api:live` or a browser run actually hit the local FastAPI backend.

| Page / component | Frontend wired | Demo mode | Backend status | Tested against a real backend |
|---|---|---|---|---|
| Contact (`/contact`) | ✅ `contactApi.submitEnquiry` (was a raw `fetch`) | always live | ✅ VERIFIED | ✅ validation path (422). Successful submission not run: it would send a real e-mail |
| Request Demo (`/request-demo`) | ✅ **new**: previously showed success without sending anything | always live | ✅ VERIFIED (reuses contact) | ✅ same endpoint as Contact |
| Overview: KPIs, readiness, donut, algorithms, connectors | ✅ (existing) | ✅ | ❌ missing (UNVERIFIED shape) | ✅ shows "not available" error, no sample data |
| Overview: PQC Migration Progress | ✅ **new** (MigrationContext → API) | ✅ | ❌ PROPOSED | service 404 → ApiError (smoke test, added in final audit); widget error card not individually browser-checked |
| Overview: Security Graph (load, full search, save query) | ✅ **new** | ✅ | ❌ PROPOSED | service 404 → ApiError (smoke test, added in final audit); widget error card not individually browser-checked |
| Overview: Dependency Graph widget | ✅ **new** | ✅ | ❌ PROPOSED | service 404 → ApiError (smoke test, added in final audit); widget error card not individually browser-checked |
| Overview: Compliance Status + Executive Report modal | ✅ **new** (PDF was faked before) | ✅ (PDF reported unavailable) | ❌ PROPOSED | service 404 → ApiError (smoke test, added in final audit); widget error card not individually browser-checked |
| CBOM Inventory | ✅ (existing); **"Scan" shows a fake "Scan complete", see frontend_api_missing_items.md A1** | ✅ | ❌ missing | – |
| Connectors | ✅ (existing) | ✅ | ❌ missing | – |
| TLS Scanner | ✅ (existing) | ✅ | ❌ missing | – |
| Dependency Graph / Quantum Risk Analyzer / PQC Migration Center | ✅ (existing, client-side analytics) | ✅ | ❌ missing (scan endpoints) | – |
| Audit & Reports | ✅ (existing) | ✅ | ❌ missing | – |
| Activity Logs | ✅ (existing) | ✅ | ❌ missing | – |
| Threat Intelligence (load, sync, queue/un-queue) | ✅ **new** | ✅ | ❌ PROPOSED | ✅ 404 → error card + Retry (browser) |
| Security Policies (load, mode, enable) | ✅ **new** | ✅ | ❌ PROPOSED | ✅ 404 → error card (browser) |
| Crypto Agility (load, simulate) | ✅ **new** | ✅ | ❌ PROPOSED | service 404 → ApiError (smoke test, added in final audit) |
| NIST Compliance | ✅ **new** | ✅ | ❌ PROPOSED | 404 → error (smoke test) |
| Customer Feedback (list, submit, helpful) | ✅ **new** (was localStorage only) | ✅ (localStorage, same key) | ❌ PROPOSED | ✅ 404 → error card (browser) |
| Header alerts & search | ✅ (existing); errors are shown as empty results (A2) | ✅ | ❌ missing | – |
| AI Copilot | ✅ (existing) | ✅ | ❌ missing | – |
| Auth (bearer, expiry, 401) | ✅ client + `auth.api.js`; **no sign-in UI** | n/a | ❌ PROPOSED | ✅ header/401/expiry with a stubbed 401 |
| Placeholder modules (5) | n/a | n/a | future | – |

## What changed in behaviour
- **No silent fallback.** Before this change, any 404, 5xx or network error in "live" mode quietly returned sample data, so the dashboard showed fake numbers whenever the backend was missing. Now `VITE_APP_MODE` selects exactly one source. Live errors are displayed with Retry.
- **Demo mode is labelled.** Every data page shows a "Demo mode: … sample data" banner, and the Overview "Sample data" tags appear only in demo mode.
- **Public forms never fake success.** Contact and Request Demo always call the backend.

## Verification performed
| Check | Result |
|---|---|
| `npm run lint` (oxlint) | ✅ 0 warnings, 0 errors |
| `npm run build` | ✅ builds. The existing >500 kB chunk-size warning is unchanged |
| `npm run test:api:demo` | ✅ 31/31: every service and adapter, mutations, validation |
| `npm run test:api:live` (local `uvicorn app.main:app`) | ✅ 19/19: real 422 parsing, 404s surface as errors, bearer header, 401 clears session, token expiry, unreachable backend |
| Headless Chrome, demo mode (9 routes) | ✅ all render, widgets populated, no errors, banner only on data pages |
| Headless Chrome, live mode vs local backend (CORS included) | ✅ error cards with explanatory 404 message, no sample data or badges |
| Endpoint path check | ✅ 43 paths are relative with no duplicated `/api/v1`; API root contains exactly one prefix |
| Duplicate API functions | ✅ none. Scan, connector and report methods stay only in `client.js`; services re-export (`dashboardApi.getOverview = api.overview`) |

## Remaining integration tasks
1. **Backend:** implement the endpoints in `frontend_api_missing_endpoints.md` (section A first).
2. **Sign-in screen:** `auth.api.js` and the session handling are ready, but there is no login page or route guard. Decide whether the app is public or behind login, then add `/login` and redirect on `qcs:session-expired`.
3. **CORS + HTTPS** on the production backend; then switch `.env.production` to `https://`.
4. **Successful contact submission** has not been tested end-to-end here (it sends a real e-mail through Resend). Test it once manually.
5. **Customer Feedback empty-state KPIs:** with zero reviews the existing formula shows "5.0" and "100%". That is kept unchanged on purpose; consider showing "—" once live.
6. **Server-side filtering:** Threat Intelligence, Policies and Feedback fetch one page of up to 100 items and filter locally, as the UI did before. Switch to the contract's `q` / filter parameters if the datasets grow.
7. **Unused code:** `Sidebar.jsx`, `AttackSurfaceMap.jsx`, `RemediationModal.jsx` and `data/copilotEngine.js` are not imported anywhere. They were left untouched; remove them or wire them up later.
8. **Bundle size:** consider route-level code splitting (`React.lazy`) for the 1.3 MB chunk.
