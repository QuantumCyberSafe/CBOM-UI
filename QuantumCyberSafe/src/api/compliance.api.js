// NIST compliance and the executive security report.
//
// Live backend: GET /compliance/summary and /compliance/controls derive control status from scan evidence
// (pass | fail | insufficient_evidence | not_applicable). It is an alignment assessment, not a certification,
// so "pass" is shown as "Aligned", never "Compliant". The executive report endpoints do not exist on the
// backend yet: EXECUTIVE_REPORT_SUPPORTED is false in live mode and the UI hides the report.

import { apiRequest, downloadFile, IS_DEMO_MODE, liveOrMock } from './client'
import { ENDPOINTS } from './endpoints'
import { formatShortDate, titleCase } from './format'
import { mockModules } from './mockModules'

const E = ENDPOINTS.compliance
const R = ENDPOINTS.executiveReport

export const EXECUTIVE_REPORT_FILENAME = 'QuantumCyberSafe-executive-security-report'

export const EXECUTIVE_REPORT_SUPPORTED = IS_DEMO_MODE

// backend status -> [label, tone]; tone drives the badge colour (ok | gap | open | na)
const STATUS = {
  pass: ['Aligned', 'ok'],
  fail: ['Gaps Found', 'gap'],
  insufficient_evidence: ['Insufficient Evidence', 'open'],
  not_applicable: ['Not Applicable', 'na'],
  compliant: ['Compliant', 'ok'], // demo sample values
  in_progress: ['In Progress', 'open'],
  non_compliant: ['Non Compliant', 'gap'],
}

function statusOf(raw) {
  const [label, tone] = STATUS[raw] || [titleCase(raw), 'open']
  return { status: label, tone }
}

function controlIn(c) {
  return {
    id: c.id,
    framework: c.framework,
    control: c.control,
    coverage: typeof c.coverage_pct === 'number' ? `${c.coverage_pct}%` : '—',
    ...statusOf(c.status),
    evidence: typeof c.evidence === 'string' ? c.evidence : c.reason || '',
  }
}

function summaryIn(s) {
  return {
    score: typeof s?.score === 'number' ? s.score : null,
    label: s?.label || '—',
    disclaimer: s?.disclaimer || '',
    nextAuditDate: s?.next_audit_date ? formatShortDate(s.next_audit_date) : 'Not scheduled',
    items: (s?.items || []).map((i) => ({
      id: i.id,
      label: i.label,
      status: i.status === 'pass' ? 'passed' : i.status,
      ...statusOf(i.status),
      detail: i.detail || '',
    })),
  }
}

function signed(n, suffix) {
  return typeof n === 'number' ? `${n > 0 ? '+' : ''}${n}${suffix}` : null
}

function reportIn(r) {
  return {
    generatedAt: r?.generated_at ? formatShortDate(r.generated_at) : '—',
    complianceScore: Number(r?.compliance?.score) || 0,
    complianceLabel: r?.compliance?.label || '—',
    readinessPercent: r?.readiness?.pct ?? null,
    readinessStatus: r?.readiness?.label || '—',
    readinessDelta: signed(r?.readiness?.delta_pct_points, '%'),
    migrationProgressPercent: r?.migration_progress_pct ?? null,
    totalAssets: typeof r?.total_assets === 'number' ? r.total_assets : null,
    kpis: r?.kpis || [],
    controls: (r?.controls || []).map(controlIn),
  }
}

/** Demo-mode CSV, built in the browser from the sample preview (same columns as before). */
function downloadSampleCsv(report, migrationProgressPercent) {
  const rows = [
    ['Section', 'Metric / Control', 'Value / Coverage', 'Status'],
    ['Executive Posture', 'Overall Quantum Readiness', `${report.readinessPercent}%`, report.readinessStatus],
    ['Executive Posture', 'PQC Migration Progress', `${migrationProgressPercent ?? report.migrationProgressPercent}%`, 'Active'],
    ['Compliance', 'Overall Compliance Score', `${report.complianceScore}%`, report.complianceLabel],
    ...report.kpis.map((kpi) => ['KPI', kpi.title, kpi.value, kpi.subtitle]),
    ...report.controls.map((ctrl) => [ctrl.framework, ctrl.control, ctrl.coverage, ctrl.status]),
  ]
  const csv = rows.map((r) => r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${EXECUTIVE_REPORT_FILENAME}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
  return link.download
}

export const complianceApi = {
  /** GET /compliance/summary */
  async getSummary() {
    return summaryIn(await liveOrMock(() => apiRequest(E.summary), () => mockModules.complianceSummary()))
  },

  /** GET /compliance/controls?status&framework&page&page_size */
  async listControls(query = { page_size: 100 }) {
    const res = await liveOrMock(() => apiRequest(E.controls, { query }), () => mockModules.complianceControls(query))
    return { ...res, items: (res?.items || []).map(controlIn) }
  },

  /** GET /reports/executive — data for the Executive Security Report preview. */
  async getExecutiveReport() {
    return reportIn(await liveOrMock(() => apiRequest(R.preview), () => mockModules.executiveReport()))
  },

  /**
   * GET /reports/executive/export?format=csv|pdf (file download).
   * Demo mode: CSV is generated in the browser from sample data; PDF generation is not available, so it
   * resolves to { simulated: true } and the UI says so.
   */
  async downloadExecutiveReport(format, { report, migrationProgressPercent } = {}) {
    if (IS_DEMO_MODE) {
      if (format === 'csv') return { filename: downloadSampleCsv(report || (await this.getExecutiveReport()), migrationProgressPercent) }
      return { filename: `${EXECUTIVE_REPORT_FILENAME}.pdf`, simulated: true }
    }
    const filename = await downloadFile(R.export, `${EXECUTIVE_REPORT_FILENAME}.${format}`, { format })
    return { filename }
  },
}
