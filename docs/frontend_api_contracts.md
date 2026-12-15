# QuantumCyberSafe API Contracts (frontend ⇄ FastAPI)

Base URL: `{VITE_API_BASE_URL}/api/v1` (production: `http://43.227.181.13/api/v1`, use `https://` once SSL is configured).
The frontend's adapters (`src/api/*.api.js`) consume **exactly** these shapes. Demo mode (`src/api/mockModules.js`, `mockBackend.js`) returns the same shapes.

Status per endpoint:
- **VERIFIED**: implemented in `app/` in this repository, inspected, and tested (`npm run test:api:live`).
- **UNVERIFIED**: already used by the frontend and implemented by the external QuantumCyberSafe CBOM backend, whose source is not in this repository. The schemas below are reconstructed from frontend usage and the demo backend. Confirm them against that backend before relying on optional fields.
- **PROPOSED**: new. Implement as written.

---

## 0. Conventions

### Naming and types
- JSON keys are `snake_case`. Enum values are lowercase `snake_case` strings.
- Timestamps are ISO-8601 UTC (`2026-12-09T14:32:00Z`). Dates without a time are `YYYY-MM-DD`.
- Severity enum: `critical | high | medium | low | informational`.
- IDs are opaque strings.

### Pagination (all list endpoints)
Query: `page` (1-based, default 1), `page_size` (default 25, max 500), `sort` (field name, prefix `-` for descending), `q` (free-text search), plus endpoint-specific filters.
Date-range filters, where supported: `from` / `to` (ISO-8601).

```json
{ "items": [], "total": 0, "page": 1, "page_size": 25, "pages": 1 }
```
**Empty result:** `items: []`, `total: 0`, `pages: 1`, HTTP 200 (never 404). The UI shows its empty state.

```python
from datetime import date, datetime
from typing import Generic, Literal, TypeVar
from pydantic import BaseModel, ConfigDict, EmailStr, Field

T = TypeVar("T")

class Page(BaseModel, Generic[T]):
    items: list[T]
    total: int = Field(ge=0)
    page: int = Field(ge=1)
    page_size: int = Field(ge=1, le=500)
    pages: int = Field(ge=1)

Severity = Literal["critical", "high", "medium", "low", "informational"]
```

### Errors
FastAPI defaults are fine and the client parses all of them:

| Status | Body | Frontend behaviour |
|---|---|---|
| 400 / 409 | `{"detail": "Human readable message"}` | message shown |
| 401 | `{"detail": "Not authenticated"}` | session cleared, "session expired" banner |
| 403 | `{"detail": "..."}` | "You do not have permission…" or the detail |
| 404 | `{"detail": "Scan not found"}` | message shown (a route that doesn't exist yet shows "not available on the connected backend yet") |
| 422 | FastAPI validation (below) | per-field messages (`ApiError.fieldErrors`) |
| 429 | `{"detail": "..."}` + `Retry-After` | "Too many requests…" |
| 5xx | `{"detail": "..."}` | detail if it is a string, otherwise a generic message. **Never put stack traces or secrets in `detail`.** |

422 (FastAPI / Pydantic v2 default):
```json
{ "detail": [
  { "type": "string_too_short", "loc": ["body", "full_name"], "msg": "String should have at least 2 characters", "input": "A", "ctx": { "min_length": 2 } },
  { "type": "value_error", "loc": ["body", "work_email"], "msg": "value is not a valid email address: An email address must have an @-sign.", "input": "x" }
]}
```
The client also accepts `{"detail": {"message": "...", "details": [{"msg": "..."}]}}`, which the CBOM backend uses for connector validation.

### Authentication
`Authorization: Bearer <access_token>` on every request when signed in. Public endpoints: `/auth/login`, `/auth/refresh`, `/contact/enquiries`, `/feedback` (GET, POST, helpful). Everything else should require a token once auth exists.
CORS: add every frontend origin (e.g. `http://43.227.181.13`, the https origin later) to `allow_origins`. `allow_credentials=True` is required for the refresh cookie. Today `app/main.py` allows only `http://localhost:5173` and `http://127.0.0.1:5173`.

---

## 1. Authentication & users — PROPOSED

### POST `/auth/login` (public)
```json
// request
{ "email": "analyst@example.com", "password": "••••••••" }
// 200
{
  "access_token": "eyJhbGciOi...",
  "token_type": "bearer",
  "expires_in": 3600,
  "user": { "id": "usr_01", "email": "analyst@example.com", "full_name": "Ada Analyst", "role": "admin", "tenant_id": "ten_01" }
}
```
Errors: 401 `{"detail":"Invalid email or password"}`, 422, 429. Also set the refresh token as an `HttpOnly; Secure; SameSite=Strict` cookie (scoped `Path=/api/v1/auth`). **Do not return it in the body.**

### POST `/auth/refresh` (cookie) → 200 same body as login · 401 if the cookie is missing or expired
### POST `/auth/logout` → 204 (clears the cookie)
### GET `/auth/me` → `User`

```python
class User(BaseModel):
    id: str
    email: EmailStr
    full_name: str | None = None
    role: Literal["admin", "analyst", "viewer"]
    tenant_id: str | None = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=256)

class TokenResponse(BaseModel):
    access_token: str
    token_type: Literal["bearer"] = "bearer"
    expires_in: int = Field(gt=0, description="seconds")
    user: User
```
The audit log already records `auth.login`, `user.create`, `user.deactivate`, `tenant.register`, `tenant.provision` and `license.activate`, so the CBOM backend appears to implement user management. Its routes are not used by any frontend screen yet.

---

## 2. System & dashboard

### GET `/system/status` — UNVERIFIED (not used by any screen)
`{ "status": "ok", "mode": "..." }`

### GET `/dashboard/overview?scan_id=` — UNVERIFIED
`scan_id` is optional (defaults to the latest completed scan). Used by Overview, CBOM Inventory, Connectors, Header, Copilot and the analytics pages.
```json
{
  "scan": { "id": "scan-1", "name": "Enterprise CBOM & TLS Discovery Scan", "status": "completed",
            "started_at": "2026-12-14T08:40:00Z", "finished_at": "2026-12-14T08:44:00Z", "providers": ["aws","azure"] },
  "scans_in_progress": 0,
  "kpis": {
    "total_assets": { "value": 14, "delta": 2 },
    "quantum_vulnerable_assets": { "value": 9, "delta": -1 },
    "pq_migration_readiness_pct": { "value": 36, "delta": 7 },
    "critical_findings": { "value": 2 },
    "high_findings": { "value": 4 },
    "last_scan_finished_at": "2026-12-14T08:44:00Z"
  },
  "readiness": {
    "pq_migration_readiness_pct": 36, "label": "Action required", "quantum_resistant_share_pct": 36,
    "discovery_coverage_pct": 94, "classification_coverage_pct": 100, "delta_pct_points": 7,
    "reasons": ["9 quantum-vulnerable RSA/ECC assets require FIPS 203/204 migration."]
  },
  "severity_distribution": [ { "severity": "critical", "findings": 2, "assets": 2, "pct": 20 } ],
  "algorithm_preview": [ { "algorithm": "RSA-2048", "key_size": 2048, "quantum_classification": "quantum_vulnerable", "asset_count": 4, "risk_level": "critical" } ],
  "connectors": { "total": 5, "connected": 5, "attention": 0, "not_connected": 0,
                  "items": [ { "id": "prv-aws-01", "provider": "aws", "label": "aws-prod", "status": "connected", "last_run_status": "success", "last_run_finished_at": "2026-12-14T08:44:00Z" } ] },
  "limitations": []
}
```
**No completed scan yet:** `scan: null, kpis: null` (with `scans_in_progress` and `connectors`). The UI shows the "No completed scan yet" state.
`QuantumRiskDonut` consumes `severity_distribution` only.

### GET `/dashboard/dependency-graph?limit=4` — PROPOSED
Feeds the Overview "Cryptographic Dependency Graph" widget: the riskiest algorithm and the systems linked to it.
```json
{
  "center_node": { "id": "rsa", "label": "RSA", "sublabel": "RSA-2048 Core", "status": "Quantum Vulnerable",
                   "variant": "danger", "risk_score": 91, "layout": { "x": 200, "y": 145 } },
  "nodes": [
    { "id": "web-portal", "label": "Web Portal (API)", "relation": "uses", "protocol": "TLS 1.2 / JWT", "variant": "glass", "layout": { "x": 78, "y": 52 } },
    { "id": "payment-service", "label": "Payment Service", "relation": "at_risk", "protocol": "RSA-PSS Signing", "variant": "glass" }
  ]
}
```
`layout` is an optional presentation hint (400 × 290 canvas). Without it the frontend places up to 4 nodes in the corners, or more nodes in a ring. **Empty:** `{"center_node": null, "nodes": []}` → empty state.
```python
class GraphLayout(BaseModel):
    x: float | None = None
    y: float | None = None
    tone: str | None = None   # security graph only
    color: str | None = None  # edges only

class DependencyCenterNode(BaseModel):
    id: str; label: str; sublabel: str | None = None
    status: str; variant: Literal["danger", "warning", "success"] = "danger"
    risk_score: int | None = Field(default=None, ge=0, le=100)
    layout: GraphLayout | None = None

class DependencyNode(BaseModel):
    id: str; label: str
    relation: Literal["uses", "depends_on", "at_risk"]
    protocol: str | None = None
    variant: str = "glass"
    layout: GraphLayout | None = None

class DependencyGraphResponse(BaseModel):
    center_node: DependencyCenterNode | None
    nodes: list[DependencyNode]
```

### GET `/dashboard/security-graph?scope=preview|full&q=` — PROPOSED
```json
{
  "query": "", "scope": "preview", "total_results": 840, "returned_results": 50,
  "nodes": [ { "id": "k8s-pod", "label": "Kubernetes Pod", "category": "Compute", "severity": "high",
               "detail": "eks-prod-cluster / auth-pod-7f9b", "layout": { "x": 88, "y": 44, "tone": "indigo" } } ],
  "edges": [ { "from": "k8s-pod", "to": "iam-role", "layout": { "color": "#94A3B8" } } ],
  "vulnerabilities": [ { "id": "cve-2", "cve_id": "CVE-2021-3711", "severity": "critical", "package": "openssl", "asset": "Amazon ECR Image" } ]
}
```
`category` ∈ `Compute | Identity | Container | Network | Registry | Crypto | Data` (anything else renders blue). `tone` ∈ `purple, indigo, violet, blue, teal, emerald, rose, orange`. The canvas shows the first 9 vulnerabilities; the table shows all of them.
```python
class SecurityGraphNode(BaseModel):
    id: str; label: str; category: str; severity: Severity
    detail: str | None = None; layout: GraphLayout | None = None

class SecurityGraphEdge(BaseModel):
    from_: str = Field(alias="from"); to: str; layout: GraphLayout | None = None
    model_config = ConfigDict(populate_by_name=True)  # serialise with by_alias=True

class GraphVulnerability(BaseModel):
    id: str; cve_id: str; severity: Severity; package: str | None = None; asset: str | None = None

class SecurityGraphResponse(BaseModel):
    query: str = ""; scope: Literal["preview", "full"]
    total_results: int; returned_results: int
    nodes: list[SecurityGraphNode]; edges: list[SecurityGraphEdge]; vulnerabilities: list[GraphVulnerability]
```

### POST `/dashboard/security-graph/queries` — PROPOSED
Request `{ "name": "Security graph: ECR", "query": "ECR" }` (`name` 1–120 chars, `query` 0–500) → **201** `{ "id": "sgq_01", "name": "...", "query": "ECR", "created_at": "..." }`

---

## 3. Scans, results & reports — UNVERIFIED

### GET `/scans?page&page_size` → `Page[ScanSummary]`
```json
{ "id": "scan-1765...", "name": "TLS scan: example.com", "configuration_id": null, "status": "completed",
  "progress_pct": 100, "providers": ["network"], "totals": { "assets": 2, "findings": 1 },
  "started_at": "...", "created_at": "...", "finished_at": "...", "error_summary": null }
```
`status` ∈ `queued | running | completed | partial | failed | cancelled`.

### POST `/scans` → 201/202 `ScanSummary`
Three request shapes are used:
```json
{ "name": "On-demand CBOM inventory scan" }
{ "configuration_id": "cfg-managed-001", "name": "Connectors scan" }
{ "name": "TLS scan: example.com", "options": { "kind": "tls_scanner" },
  "providers": [ { "provider": "network", "label": "tls-scanner", "auth_method": "none",
                   "settings": { "targets": ["example.com","10.0.0.5:8443"], "tls_ports": [443], "ssh_ports": [], "exposure": "internet" } } ] }
```
### GET `/scans/{id}` → `ScanSummary` · POST `/scans/{id}/cancel` → `{ "id": "...", "status": "cancelled" }`
### GET `/scans/{id}/status`
```json
{ "id": "...", "status": "running", "phase": "discovery", "progress_pct": 42, "started_at": "...", "finished_at": null,
  "duration_seconds": 4.2,
  "provider_runs": [ { "provider": "aws", "label": "aws-prod", "status": "success", "resources_discovered": 12, "resources_inspected": 12,
                       "resources_unsupported": 0, "resources_inaccessible": 0, "assets_found": 3, "message": null } ],
  "history": [ { "at": "...", "message": "Scan completed." } ] }
```
### GET `/scans/{id}/assets?page&page_size&q&quantum_classification&asset_type&provider` → `Page[Asset]`
`{id}` may be `latest`. Asset fields used by the UI: `asset_id, asset_name, provider, asset_type (certificate|key|protocol|library|…), algorithm, algorithm_family, key_size, curve, signature_algorithm, quantum_classification (quantum_vulnerable|classical|post_quantum|unknown|not_assessed), classical_status, nist_quantum_level, cryptographic_purpose, exposure (internet|internal|unknown), affected_layer, evidence_source, collection_time, validity_end, location{account,subscription,project,region,service,cluster,namespace,host,ip_address,port,endpoint,repository,file_path,line_number,database,resource_name}, certificate_metadata{is_ca,chain_position,subject,issuer,public_key_algorithm,public_key_size,signature_algorithm,not_after,subject_alternative_names[]}, protocol{versions_accepted[],versions_rejected[],versions_not_tested[],key_exchange[],cipher_suites[]}, attributes{}`.
### GET `/scans/{id}/findings?page&page_size&severity&provider&asset_id&q` → `Page[Finding]`
`finding_id, finding_name, severity, provider, affected_layer, cwe, description, recommendation, location{…}, affected_asset{asset_id, asset_name}`. Sorted worst first.
### GET `/scans/{id}/pq-readiness` → the `readiness` object above
### Report files (send `Content-Disposition: attachment; filename="…"`)
| Endpoint | Type |
|---|---|
| `/scans/{id}/cbom?download=true` | `application/vnd.cyclonedx+json` (CycloneDX 1.6) |
| `/scans/{id}/reports/summary?download=true` | `application/json` |
| `/scans/{id}/reports/findings.csv` | `text/csv` |
| `/scans/{id}/reports/findings.json?download=true` | `application/json` |
| `/scans/{id}/reports/html` | `text/html` (opened in a new tab) |

## 4. Connectors (saved scan configurations) — UNVERIFIED

`GET /scans/configurations?page_size=100` → `Page[ScanConfiguration]` · `GET/PUT/DELETE /scans/configurations/{id}` · `POST /scans/configurations`
```json
{ "id": "cfg-managed-001", "name": "QuantumCyberSafe connectors", "description": "...", "options": { "managed_by": "QuantumCyberSafe-ui" },
  "providers": [ { "id": "prv-aws-01", "provider": "aws", "label": "aws-prod", "auth_method": "access_keys", "enabled": true,
                   "settings": { "regions": ["us-east-1"] }, "credential_identifiers": { "account": "1042" },
                   "credentials_configured": true, "credentials_last_validated_at": "..." } ] }
```
Request providers (`ProviderConfigIn`) add `credentials: {…}` (write-only, encrypted server-side, **never returned**) or `keep_credentials: true`. The provider and auth-method catalogue lives in `src/api/connectors.js` (aws, azure, gcp, snowflake, kubernetes, network, database, host, application).
`POST /scans/validate-credentials` with `{provider_config}` or `{configuration_id, provider_config_id}` → `{ "ok": true, "valid": true, "status": "valid", "message": "...", "checked_at": "..." }`

## 5. Audit trail — UNVERIFIED
`GET /audit-logs?page&page_size=50&action=<prefix>` → `Page[AuditLog]`
```json
{ "id": "log-1", "at": "2026-12-14T08:44:00Z", "action": "scan.create", "user_email": "user@example.com", "user_id": null,
  "target_type": "scan", "target_id": "scan-1", "details": { "providers": ["aws"], "status": "completed" } }
```
Proposed additions: `from`, `to`, `user_id`, `q`.

---

## 6. PQC migration — PROPOSED
### GET `/migration/progress`
```json
{ "progress_pct": 68, "migrated_count": 0, "total_candidates": 6,
  "milestones": [ { "id": "inventory", "label": "Inventory Analysis", "completed": true },
                  { "id": "assessment", "label": "Risk Assessment", "completed": true },
                  { "id": "plan", "label": "Migration Plan", "completed": true },
                  { "id": "implementation", "label": "Implementation", "completed": false },
                  { "id": "validation", "label": "Validation", "completed": false } ],
  "updated_at": "2026-12-14T08:44:00Z" }
```
```python
class Milestone(BaseModel):
    id: Literal["inventory", "assessment", "plan", "implementation", "validation"]; label: str; completed: bool
class MigrationProgress(BaseModel):
    progress_pct: int = Field(ge=0, le=100); migrated_count: int = Field(ge=0); total_candidates: int = Field(ge=0)
    milestones: list[Milestone]; updated_at: datetime | None = None
```
The definition of `progress_pct` is a backend decision; the frontend does not compute it in live mode. The migration backlog itself comes from scan data (`analytics.buildBacklog`).

## 7. Threat intelligence — PROPOSED
### GET `/threat-intelligence/advisories?q&category&severity&page&page_size&sort=-published_at` → `Page[Advisory]` + `last_synced_at`
```json
{ "items": [ { "id": "CVE-2026-41082", "category": "Cryptographic CVE", "severity": "critical", "cvss_score": 9.3,
               "published_at": "2026-12-09", "title": "RSA-2048 Padding & Timing Side-Channel…", "affected": "RSA-2048 / PKCS #1 v1.5",
               "source": "NVD / QuantumCyberSafe Threat Lab", "summary": "…", "mitigation": "…", "mitigation_queued": false } ],
  "total": 1, "page": 1, "page_size": 100, "pages": 1, "last_synced_at": "2026-12-09T14:32:00Z" }
```
`category` ∈ `Cryptographic CVE | Quantum Threat | PQC Standard | HNDL Advisory` (these are the page's filter values). The UI filters severities `critical | high | medium`.
### POST `/threat-intelligence/sync` → 200 `{ "status": "completed", "last_synced_at": "...", "new_advisories": 3 }` (or 202 `{"status":"queued", …}`)
### POST `/threat-intelligence/advisories/{id}/mitigation` → 201 `{ "advisory_id": "...", "mitigation_queued": true, "task_id": "rem_01", "queued_at": "..." }`
### DELETE `/threat-intelligence/advisories/{id}/mitigation` → 200 `{ "advisory_id": "...", "mitigation_queued": false, "task_id": null, "queued_at": null }` or 204
```python
class Advisory(BaseModel):
    id: str; category: str; severity: Severity; cvss_score: float | None = Field(default=None, ge=0, le=10)
    published_at: date; title: str; affected: str | None = None; source: str | None = None
    summary: str = ""; mitigation: str = ""; mitigation_queued: bool = False
class AdvisoryPage(Page[Advisory]):
    last_synced_at: datetime | None = None
```

## 8. Security policies — PROPOSED
### GET `/policies?page&page_size&enabled&mode` → `Page[Policy]`
```json
{ "id": "POL-01", "name": "Enforce Hybrid ML-KEM-768 on Public TLS Ingress", "framework": "NIST FIPS 203",
  "mode": "enforce", "enabled": true, "violations": 2, "description": "…", "updated_at": "2026-12-14T09:00:00Z" }
```
### PATCH `/policies/{id}`: `{ "enabled": false }` and/or `{ "mode": "audit" }` → 200 `Policy` · 404 · 422 (empty body or bad mode) · 403 (non-admin)
```python
class Policy(BaseModel):
    id: str; name: str; framework: str; mode: Literal["enforce", "audit"]; enabled: bool
    violations: int = Field(ge=0); description: str = ""; updated_at: datetime | None = None
class PolicyPatch(BaseModel):
    enabled: bool | None = None; mode: Literal["enforce", "audit"] | None = None
```
Changes should be written to the audit log as `policy.update`.

## 9. Crypto agility — PROPOSED
### GET `/crypto-agility/systems` → `Page[AgilitySystem]`
`{ "id": "ag-1", "system": "Edge Envoy Ingress", "layer": "Network / TLS", "abstraction": "BoringSSL + OQS Provider", "agility_score": 94, "hot_swap_ready": true, "active_profile": "X25519 + ML-KEM-768" }`
The page shows the "Enterprise Agility Score" as the rounded mean of `agility_score`, computed client-side.
### POST `/crypto-agility/simulations` (dry run, changes nothing)
Request `{ "profile_id": "hybrid" }` (`hybrid | pure-pqc | classical`) → 200
```json
{ "simulation_id": "sim_01", "profile_id": "hybrid", "status": "completed", "simulated_at": "...",
  "results": [ { "system_id": "ag-1", "compatible": true, "message": null } ] }
```
```python
class AgilitySystem(BaseModel):
    id: str; system: str; layer: str | None = None; abstraction: str | None = None
    agility_score: int = Field(ge=0, le=100); hot_swap_ready: bool; active_profile: str | None = None
class SimulationRequest(BaseModel):
    profile_id: Literal["hybrid", "pure-pqc", "classical"]
class SimulationResult(BaseModel):
    system_id: str; compatible: bool; message: str | None = None
class SimulationResponse(BaseModel):
    simulation_id: str; profile_id: str; status: Literal["completed", "queued", "failed"]
    simulated_at: datetime; results: list[SimulationResult]
```

## 10. Compliance & executive report — PROPOSED
### GET `/compliance/summary`
```json
{ "score": 95, "label": "Compliant", "next_audit_date": "2026-12-16",
  "items": [ { "id": "nist_pqc", "label": "NIST PQC", "status": "passed", "detail": "Core policy baseline verified" },
             { "id": "fips_203_204", "label": "FIPS 203/204", "status": "hybrid", "detail": "ML-KEM / ML-DSA rollout active" },
             { "id": "best_practices", "label": "Industry Best Practices", "status": "passed", "detail": "CNSA 2.0 & TLS 1.3 hygiene met" } ] }
```
`status` ∈ `passed | hybrid | failed`. The NIST page reads the item whose id matches `best_practices` (or `best-practices`) for its third card.
### GET `/compliance/controls?status&framework&page&page_size` → `Page[Control]`
`{ "id": "CTRL-203-01", "framework": "NIST FIPS 203 (ML-KEM)", "control": "Hybrid Key Encapsulation on Public TLS Gateways", "coverage_pct": 92, "status": "compliant", "evidence": "…" }`
`status` ∈ `compliant | in_progress | non_compliant`. "Controls Verified" = number of `compliant` controls / total, computed client-side.
### GET `/reports/executive`
```json
{ "generated_at": "2026-12-09T14:32:00Z",
  "compliance": { "score": 95, "label": "Compliant" },
  "readiness": { "pct": 87, "label": "PQC Ready", "delta_pct_points": 12 },
  "migration_progress_pct": 68, "total_assets": 1248,
  "kpis": [ { "id": "total-assets", "title": "Total Crypto Assets", "value": "1,248", "subtitle": "Keys, certs, libraries" } ],
  "controls": [ /* Control */ ] }
```
### GET `/reports/executive/export?format=pdf|csv`
Returns a file: `application/pdf` or `text/csv`, with `Content-Disposition: attachment; filename="QuantumCyberSafe-executive-security-report.<ext>"`. 422 for an unknown format.
```python
class ComplianceItem(BaseModel):
    id: str; label: str; status: Literal["passed", "hybrid", "failed"]; detail: str = ""
class ComplianceSummary(BaseModel):
    score: int = Field(ge=0, le=100); label: str; next_audit_date: date | None = None; items: list[ComplianceItem]
class Control(BaseModel):
    id: str; framework: str; control: str; coverage_pct: float = Field(ge=0, le=100)
    status: Literal["compliant", "in_progress", "non_compliant"]; evidence: str = ""
class ExecutiveKpi(BaseModel):
    id: str; title: str; value: str | int | float; subtitle: str = ""
class ExecutiveReport(BaseModel):
    generated_at: datetime
    compliance: dict  # {score:int, label:str}
    readiness: dict   # {pct:int, label:str, delta_pct_points:int|None}
    migration_progress_pct: int | None; total_assets: int | None
    kpis: list[ExecutiveKpi]; controls: list[Control]
```

## 11. Customer feedback — PROPOSED (public)
### GET `/feedback?category&q&page&page_size&sort=-created_at` → `Page[Feedback]` (published entries only), optional `stats`
```json
{ "items": [ { "id": "fb-001", "name": "Dr. Arthur Vance", "role": "Chief Information Officer", "organisation": "HealthIT Solutions Ltd",
               "category": "PQC Migration", "rating": 5, "comment": "…", "verified": true, "helpful_count": 18,
               "status": "published", "created_at": "2026-12-11T10:00:00Z" } ],
  "total": 1, "page": 1, "page_size": 100, "pages": 1 }
```
### POST `/feedback` → 201 `Feedback`
```json
{ "name": "Jordan Hayes", "role": null, "organisation": null, "category": "General Platform", "rating": 5, "comment": "At least ten characters." }
```
Return `status: "pending_review"` if moderation is enabled. The UI then says the feedback will appear after review and does not list it. New entries must be `verified: false`.
### POST `/feedback/{id}/helpful` → 200 `{ "id": "fb-001", "helpful_count": 19 }`
```python
FeedbackCategory = Literal["CBOM Discovery", "PQC Migration", "TLS Scanner", "Compliance & Reports", "General Platform"]
class FeedbackCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    role: str | None = Field(default=None, max_length=120)
    organisation: str | None = Field(default=None, max_length=160)
    category: FeedbackCategory
    rating: int = Field(ge=1, le=5)
    comment: str = Field(min_length=10, max_length=2000)
class Feedback(FeedbackCreate):
    id: str; verified: bool = False; helpful_count: int = 0
    status: Literal["published", "pending_review", "rejected"]; created_at: datetime
```
Rate-limit the public POSTs (per IP) and add bot protection.

## 12. Contact enquiries & demo requests — VERIFIED
### POST `/contact/enquiries` (public), as implemented in `app/api/contact.py`
```python
class ContactEnquiryRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    work_email: EmailStr
    inquiry_type: str = Field(min_length=2, max_length=100)
    message: str = Field(min_length=10, max_length=5000)
```
```json
// 200
{ "success": true, "message": "Your enquiry has been submitted successfully.", "email_id": "re_…" }
// 503 (email delivery failed or not configured)
{ "detail": "We could not submit your enquiry. Please try again later." }
// 422: FastAPI validation (verified against the running backend)
```
**Request Demo** uses the same endpoint:
```json
{ "full_name": "Ada Lovelace", "work_email": "ada@example.com", "inquiry_type": "Demo Request: Book a Personal Product Demo",
  "message": "Demo request submitted from the QuantumCyberSafe website.\nTopic: …\nOrganisation: …\nRole: …\nPhone: …\nConsent to be contacted: yes\n\nMessage:\n…" }
```
The frontend validates the same limits before sending and caps the free-text demo message at 4000 characters.
