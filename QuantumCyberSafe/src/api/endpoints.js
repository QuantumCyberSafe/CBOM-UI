// Single source of truth for API paths. Paths are relative to API_ROOT (`${VITE_API_BASE_URL}/api/v1`)
// and are joined by the client in src/api/client.js — never prefix them with /api/v1 here.
//
// Status legend:
//   BACKEND     - implemented by the QuantumCyberSafe CBOM backend (qsafecbom, /api/v1) and checked against it.
//   UNSUPPORTED - not implemented by the backend; the UI only uses it in demo mode (sample backend).

const enc = encodeURIComponent

export const ENDPOINTS = {
  // ---- Authentication & users (BACKEND; stateless JWT: no refresh/logout endpoints) ----------------
  auth: {
    login: '/auth/login',
    me: '/auth/me',
  },

  // ---- System / dashboard ---------------------------------------------------------------------------
  system: {
    status: '/system/status', // BACKEND
  },
  dashboard: {
    overview: '/dashboard/overview', // BACKEND
    statistics: '/dashboard/statistics', // BACKEND
    dependencyGraph: '/dashboard/dependency-graph', // UNSUPPORTED (graph is built client-side: analytics.js)
    securityGraph: '/dashboard/security-graph', // UNSUPPORTED
    securityGraphQueries: '/dashboard/security-graph/queries', // UNSUPPORTED
  },

  // ---- Scans, results and reports (BACKEND) ---------------------------------------------------------
  scans: {
    list: '/scans',
    create: '/scans',
    detail: (id) => `/scans/${enc(id)}`,
    status: (id) => `/scans/${enc(id)}/status`,
    cancel: (id) => `/scans/${enc(id)}/cancel`,
    assets: (id) => `/scans/${enc(id)}/assets`,
    findings: (id) => `/scans/${enc(id)}/findings`,
    pqReadiness: (id) => `/scans/${enc(id)}/pq-readiness`,
    cbom: (id) => `/scans/${enc(id)}/cbom`,
    reportSummary: (id) => `/scans/${enc(id)}/reports/summary`,
    reportFindingsCsv: (id) => `/scans/${enc(id)}/reports/findings.csv`,
    reportFindingsJson: (id) => `/scans/${enc(id)}/reports/findings.json`,
    reportHtml: (id) => `/scans/${enc(id)}/reports/html`,
  },

  reports: {
    list: '/reports', // stored report metadata + download_url per scan report
  },
  cbom: {
    list: '/cbom',
    detail: (id) => `/cbom/${enc(id)}`,
    export: '/cbom/export',
  },

  // ---- Risk and TLS (BACKEND) -----------------------------------------------------------------------
  risk: {
    overview: '/risk/overview',
    analyze: '/risk/analyze',
  },
  tls: {
    scan: '/tls/scan',
    results: (id) => `/tls/results/${enc(id)}`,
  },

  // ---- Connectors = saved scan configurations (BACKEND) ---------------------------------------------
  configurations: {
    list: '/scans/configurations',
    create: '/scans/configurations',
    detail: (id) => `/scans/configurations/${enc(id)}`,
    validateCredentials: '/scans/validate-credentials',
  },

  // ---- Audit trail (BACKEND, admin) -----------------------------------------------------------------
  auditLogs: {
    list: '/audit-logs',
  },

  // ---- PQC migration (BACKEND) ----------------------------------------------------------------------
  migration: {
    plans: '/migration/plans',
    generate: '/migration/generate',
  },

  // ---- Threat intelligence (BACKEND: curated catalogue; sync/mitigation UNSUPPORTED) ----------------
  threatIntelligence: {
    advisories: '/threat-intelligence/advisories',
    sync: '/threat-intelligence/sync', // UNSUPPORTED
    mitigation: (advisoryId) => `/threat-intelligence/advisories/${enc(advisoryId)}/mitigation`, // UNSUPPORTED
  },

  // ---- Crypto agility (BACKEND: overview; systems/simulations UNSUPPORTED) --------------------------
  cryptoAgility: {
    overview: '/crypto-agility/overview',
    systems: '/crypto-agility/systems', // UNSUPPORTED
    simulations: '/crypto-agility/simulations', // UNSUPPORTED
  },

  // ---- Security policies (BACKEND, audit mode only; PATCH requires admin) ---------------------------
  policies: {
    list: '/policies',
    detail: (id) => `/policies/${enc(id)}`,
  },

  // ---- Compliance (BACKEND) & executive reporting (UNSUPPORTED) -------------------------------------
  compliance: {
    nist: '/compliance/nist',
    summary: '/compliance/summary',
    controls: '/compliance/controls',
  },
  executiveReport: {
    preview: '/reports/executive', // UNSUPPORTED
    export: '/reports/executive/export', // UNSUPPORTED
  },

  // ---- Customer feedback (BACKEND: POST only, public; list/helpful UNSUPPORTED) ---------------------
  feedback: {
    list: '/feedback', // UNSUPPORTED (GET)
    create: '/feedback',
    helpful: (id) => `/feedback/${enc(id)}/helpful`, // UNSUPPORTED
  },

  // ---- Contact & demo requests (BACKEND: public, e-mailed via Resend) -------------------------------
  contact: {
    enquiries: '/contact/enquiries',
  },
}
