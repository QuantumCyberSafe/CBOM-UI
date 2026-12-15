# Frontend API — Final Status (2026-12-14)

**Verdict: the frontend API architecture is in place and tested. It is NOT complete end-to-end.** One fake-success action and several silent-error paths remain in the frontend. The deployed site is stale, and the backend implements only 1 of the 46 operations.

## Numbers

| Metric | Value |
|---|---|
| Total endpoint operations (method + path) | **46** (43 `ENDPOINTS` entries) |
| VERIFIED | **1** (`POST /contact/enquiries`) |
| UNVERIFIED (external CBOM backend contract) | **22** |
| PROPOSED (frontend-defined contract) | **23** |
| Interactive elements enumerated | 219 (105 buttons, 5 forms, 38 fields, 67 links; 8 of these are in unused files) |
| Actions audited (handler buttons + form submits) | **105** |
| API-backed action rows | 55 |
| Correctly connected, with honest feedback | **47** |
| Wired but defective (fake success, swallowed error, endless polling, misleading copy) | **8** (see `frontend_api_missing_items.md` §A) |
| Actions that need an endpoint not yet defined | 1 (Header "Mark read") + placeholder pages (§B) |
| Fake success messages | **1** (CBOM Inventory "Scan complete") |

## Architecture checklist

| Requirement | Status |
|---|---|
| One shared HTTP client (`src/api/client.js`) | ✅ |
| One central endpoint config (`src/api/endpoints.js`) | ✅ |
| Env-based base URL, single `/api/v1` prefix | ✅ (smoke-tested) |
| Bearer auth, 401 → session cleared + banner, token expiry | ✅ (smoke-tested with a stub) |
| Timeouts (30 s / 120 s downloads) | ✅ |
| Consistent `ApiError` with 422 field errors | ✅ (tested live) |
| Loading, empty and error states on API pages | ✅ |
| No hardcoded backend URLs or duplicate fetches in components | ✅ (grep) |
| UI never swallows API errors | ❌ 4 call sites (A2, A3) |
| No fake success | ❌ CBOM Scan (A1) |
| Demo mode = mock data, with a visible banner | ✅ |
| Live mode never falls back to mock | ✅ (`liveOrMock` has no fallback; 13 live 404 checks) |
| Contact / Request Demo use `/contact/enquiries` | ✅ VERIFIED (always live, even in demo mode) |
| Login UI | ❌ not present (`authApi` ready, unused) |

## Test results (run 2026-12-14)

| Command | Result |
|---|---|
| `npm run lint` (oxlint) | ✅ exit 0, no diagnostics |
| `npm run build` | ✅ built. The existing ">500 kB chunk" advisory remains. |
| `npm run test:api:demo` | ✅ **31 passed, 0 failed** |
| `npm run test:api:live` (local `app/` via uvicorn :8000) | ✅ **27 passed, 0 failed**. 8 checks were added in this audit for migration, dependency graph, security graph, crypto agility, compliance controls, executive report, scans list and threat sync. Each surfaces a 404 `ApiError` with no mock data. |

Not covered by automated tests: component-level rendering (there is no React test runner in the project; it was checked manually in headless Chrome during the previous task), and a successful contact submission (it would send a real e-mail).

## Deployment (http://54.227.181.13)

The deployment does **not** reflect this source:
- It serves an old bundle built with an empty `VITE_API_BASE_URL`, so that build silently used mock data.
- There is no `/api` proxy.
- The configured backend `43.227.181.13` is unreachable.
- Backend CORS does not allow the site's origin.

Details are in missing items §D.

## Required before calling it complete

1. Fix A1–A6 (small, frontend-only changes; awaiting approval).
2. Confirm the backend host, then rebuild and redeploy with `.env.production`. Add an `/api` proxy or CORS.
3. Backend team: implement the 22 UNVERIFIED and 23 PROPOSED operations, or connect the CBOM backend. After that, rerun `npm run test:api:live` against it.
