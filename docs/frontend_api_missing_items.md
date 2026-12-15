# Frontend API — Missing Items & Defects (final audit, 2026-12-14)

Nothing in this list has been fixed yet. Each item needs approval first, as the audit brief required.

## A. Frontend defects (code-level, small fixes)

| ID | Severity | Where | Problem | Proposed fix (no redesign, no formula change) |
|---|---|---|---|---|
| A1 | **High: fake success** | `src/pages/CbomInventory.jsx:252-284` `handleScan` | It plays 4 scripted progress phases (4 × 550 ms: "Discovering cloud KMS…", "Probing TLS…") *before* any request is made, then shows **"Scan complete (N cryptographic assets verified)"**. Live `POST /scans` returns a queued or running scan, so nothing has completed or been verified. It also sends no `configuration_id`, unlike Connectors. The CBOM backend may reject that or scan nothing (UNVERIFIED). | Remove the scripted phases. Call `createScan`, show "Scan started" and poll `/scans/{id}/status` the way Connectors/TLS already do (progress comes from the status response). Report completion or failure from the real status, and reload assets when it finishes. |
| A2 | Medium: silent errors | `Connectors.jsx:440` (`reports.cbom(...).catch(() => {})`); `Connectors.jsx:524` (latest-scan lookup); `Header.jsx:100` (alerts → `[]`); `Header.jsx:116` (search → `[]`) | Failures are hidden. A failed download does nothing, and a backend error looks like "no alerts" or "no results". | Show the error through the existing notice/flash in Connectors. In Header, keep an `error` flag and show "Search unavailable" / "Alerts unavailable" text in the existing dropdown. |
| A3 | Medium | `Connectors.jsx:530-545` status polling | `catch { /* keep polling */ }` retries every 2 s indefinitely, even on 404 or 401, and never tells the user. | Stop after N consecutive failures (or immediately on 401/403/404) and show the error. |
| A4 | Low | `AuditReports.jsx:83` | `latest` is the first finished scan *on the current page*, so the "Latest scan" cards change when the user pages. | Fetch page 1 separately for `latest` (same endpoint), or label the cards "Most recent on this page". |
| A5 | Low: stale copy | `src/api/copilot.js` compliance intent | It says QuantumCyberSafe does not map compliance frameworks, but the NIST Compliance page and the `/compliance/*` contracts now exist. | Update the answer text to point to NIST Compliance. Text only. |
| A6 | Low | `ThreatIntelligence.jsx` mitigation button | "Mitigation Queued in Remediation Center" points at `/remediation-center`, which is a placeholder page. | Say "Mitigation queued" until the Remediation Center exists. |

## B. Endpoints the UI implies but that are not in `ENDPOINTS` (PROPOSED; need backend design)

| ID | UI | Needed endpoint (proposal) | Current behaviour |
|---|---|---|---|
| B1 | Remediation Center page (placeholder) | `GET /remediation/items`, `PATCH /remediation/items/{id}` | A placeholder with sample content, flagged by the Layout banner |
| B2 | Other placeholder routes (see `Layout.jsx` `API_BACKED_PATHS` vs routes) | per page | A placeholder with a banner |
| B3 | Login / user menu | `POST /auth/login` etc. are already in `ENDPOINTS` | **No login UI exists.** `authApi` is ready but unused. If the backend enforces auth, every live page will show 401. |
| B4 | Header "Mark read" | `POST /notifications/{id}/read` or similar | Local state only. It resets on reload. |

## C. Service functions with no UI caller (not defects; documented)

`api.systemStatus` (`GET /system/status`), `api.pqReadiness` (`GET /scans/{id}/pq-readiness`), `api.getConfiguration` (`GET /scans/configurations/{id}`), `authApi.*`. `api.getScan` is used only by the Copilot engine.

## D. Backend / deployment blockers (outside the frontend; reported, not changed)

| ID | Finding | Evidence | Needed |
|---|---|---|---|
| D1 | **The deployed site at http://54.227.181.13 runs an OLD pre-refactor bundle** | It serves `index-b7CXDo-_.js`, which still contains the old strings ("Is it running on port 8000?", the "Sample content…" banner) and has no demo-mode banner. | Rebuild with the current source (`npm run build`, mode production) and redeploy `dist/`. |
| D2 | That old bundle was built with an **empty `VITE_API_BASE_URL`** | The bundle contains `` `${''.replace(/\/$/,'')}/api/v1` ``. The old client therefore ran in silent mock mode. | The current `.env.production` sets the base URL and `VITE_APP_MODE=live`. |
| D3 | The static server does not proxy `/api` | `GET http://54.227.181.13/api/v1/contact/enquiries` returns `index.html` (200), and POST returns 405. | Either reverse-proxy `/api/` to FastAPI (then `VITE_API_BASE_URL=http://54.227.181.13`), or point `VITE_API_BASE_URL` at the backend host. |
| D4 | The backend in `.env.production` (`http://43.227.181.13`) is unreachable | `GET /health` fails to connect. | **Confirm the real backend host.** The frontend is on 54.x, the config says 43.x, and this may be a typo. |
| D5 | CORS | `app/` allows only `localhost:5173` and `127.0.0.1:5173`. | Add `http://54.227.181.13` (backend config, not frontend). This is not needed if D3 uses a same-origin proxy. |
| D6 | Mixed content | — | If the site moves to https, the API must also be https. `config.js` already logs a warning. |
| D7 | Only 1 of 46 operations exists in `app/` | `POST /contact/enquiries` | In live mode, every other page shows a clear "not available on the connected backend yet (404)" error until the UNVERIFIED (CBOM backend) and PROPOSED routes exist. |
