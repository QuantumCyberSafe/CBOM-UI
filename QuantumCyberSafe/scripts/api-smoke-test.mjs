// API layer smoke test: loads the real src/api modules through Vite's SSR loader (so import.meta.env is
// resolved exactly like in the app) and exercises them in one mode.
//
//   node scripts/api-smoke-test.mjs demo            -> in-browser sample backend, no network
//   node scripts/api-smoke-test.mjs live [baseUrl]  -> real backend (default http://127.0.0.1:8000)
//
// Live mode never submits a valid contact enquiry (that would send a real e-mail); it only checks that
// the backend's validation errors and missing routes surface as ApiError instead of sample data.

import { createServer } from 'vite'

const mode = process.argv[2] === 'live' ? 'live' : 'demo'
process.env.VITE_APP_MODE = mode
if (mode === 'live') process.env.VITE_API_BASE_URL = process.argv[3] || 'http://127.0.0.1:8000'

// ---- minimal browser globals for the API modules ----
const store = () => {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }
}
globalThis.window = globalThis
globalThis.location = new URL('http://localhost:5173/')
globalThis.localStorage = store()
globalThis.sessionStorage = store()
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
globalThis.dispatchEvent = () => true

let failures = 0
let passes = 0
const check = (name, cond, extra = '') => {
  if (cond) passes += 1
  else failures += 1
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? `  — ${extra}` : ''}`)
}
async function expectApiError(name, fn, statusPredicate) {
  try {
    const v = await fn()
    check(name, false, `expected ApiError, got ${JSON.stringify(v)?.slice(0, 80)}`)
  } catch (err) {
    check(name, err?.name === 'ApiError' && statusPredicate(err.status), `status ${err?.status}: ${err?.message}`)
    return err
  }
  return null
}

const server = await createServer({ mode: 'development', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const load = (p) => server.ssrLoadModule(p)

try {
  const config = await load('/src/api/config.js')
  const { ENDPOINTS } = await load('/src/api/endpoints.js')
  const { api, apiRequest } = await load('/src/api/client.js')
  const { dashboardApi } = await load('/src/api/dashboard.api.js')
  const { threatIntelligenceApi } = await load('/src/api/threat-intelligence.api.js')
  const { policiesApi } = await load('/src/api/policies.api.js')
  const { cryptoAgilityApi } = await load('/src/api/crypto-agility.api.js')
  const { complianceApi } = await load('/src/api/compliance.api.js')
  const { migrationApi } = await load('/src/api/migration.api.js')
  const { feedbackApi } = await load('/src/api/feedback.api.js')
  const { contactApi, validateEnquiry } = await load('/src/api/contact.api.js')
  const { authApi } = await load('/src/api/auth.api.js')
  const session = await load('/src/api/session.js')
  await load('/src/api/analytics.js')
  await load('/src/api/copilot.js')

  console.log(`\nmode=${config.APP_MODE}  API_ROOT=${config.API_ROOT}\n`)
  check('mode resolved from env', config.APP_MODE === mode)
  check('API root has exactly one /api/v1', (config.API_ROOT.match(/\/api\/v1/g) || []).length === 1, config.API_ROOT)

  // endpoint table: every path starts with / and never repeats the prefix
  const paths = []
  const walk = (o) => Object.values(o).forEach((v) => (typeof v === 'string' ? paths.push(v) : typeof v === 'function' ? paths.push(v('x')) : walk(v)))
  walk(ENDPOINTS)
  check('endpoint paths are relative and unprefixed', paths.every((p) => p.startsWith('/') && !p.startsWith('/api/')), `${paths.length} paths`)

  // client-side validation (both modes, no network)
  check('enquiry validation rejects bad input', Boolean(validateEnquiry({ full_name: 'A', work_email: 'x', inquiry_type: '', message: 'short' })))
  check('enquiry validation accepts good input', !validateEnquiry({ full_name: 'Ada Lovelace', work_email: 'ada@example.com', inquiry_type: 'General Inquiry', message: 'Hello there, this is a test.' }))

  if (mode === 'demo') {
    const ov = await api.overview()
    check('overview (mock) has KPIs', typeof ov?.kpis?.total_assets?.value === 'number')
    const assets = await api.assets(ov.scan.id, { page_size: 5 })
    check('assets paginated', Array.isArray(assets.items) && typeof assets.total === 'number')

    const dep = await dashboardApi.getDependencyGraph()
    check('dependency graph adapter', dep.centerNode?.label === 'RSA' && dep.nodes.length === 4 && dep.nodes[1].relation === 'At Risk')
    const sg = await dashboardApi.getSecurityGraph({ scope: 'preview' })
    check('security graph preview', sg.nodes.length > 0 && sg.vulnerabilities.length === 9 && sg.returnedResults === 50 && sg.totalResults === 840)
    const sgFull = await dashboardApi.getSecurityGraph({ scope: 'full' })
    check('security graph full scope', sgFull.returnedResults === 840)
    check('save graph query', Boolean((await dashboardApi.saveSecurityGraphQuery({ name: 'x', query: 'ECR' })).id))

    const ti = await threatIntelligenceApi.listAdvisories({ page_size: 100 })
    check('threat advisories adapter', ti.items.length > 0 && /^[A-Z]/.test(ti.items[0].severity) && ti.items[0].published.includes('2026'), ti.lastSynced)
    const q = await threatIntelligenceApi.setMitigationQueued(ti.items[0].id, true)
    check('queue mitigation', q.queued === true)
    check('queued state reflected in list', (await threatIntelligenceApi.listAdvisories()).items[0].mitigationQueued === true)
    check('un-queue mitigation', (await threatIntelligenceApi.setMitigationQueued(ti.items[0].id, false)).queued === false)
    check('sync feeds', (await threatIntelligenceApi.syncFeeds()).lastSynced !== '—')

    const pol = await policiesApi.listPolicies()
    check('policies adapter', pol.items.length === 5 && ['Enforce', 'Audit'].includes(pol.items[0].mode))
    const upd = await policiesApi.updatePolicy(pol.items[0].id, { mode: 'audit' })
    check('policy PATCH (mode)', upd.mode === 'Audit')
    check('policy PATCH (enabled)', (await policiesApi.updatePolicy(pol.items[0].id, { enabled: false })).enabled === false)

    const sys = await cryptoAgilityApi.listSystems()
    check('agility systems adapter', sys.items.length === 4 && typeof sys.items[0].agilityScore === 'number')
    const sim = await cryptoAgilityApi.simulateProfileSwap('hybrid')
    check('agility simulation', sim.total === 4 && sim.compatible === 3)

    const sum = await complianceApi.getSummary()
    check('compliance summary', sum.score === 95 && sum.items.length === 3 && sum.nextAuditDate === 'Dec 16, 2026', sum.nextAuditDate)
    const ctl = await complianceApi.listControls()
    check('compliance controls', ctl.items.length === 5 && ctl.items[1].status === 'In Progress' && ctl.items[0].coverage === '92%')
    const rep = await complianceApi.getExecutiveReport()
    check('executive report', rep.readinessPercent === 87 && rep.readinessDelta === '+12%' && rep.totalAssets === 1248 && rep.generatedAt === 'Dec 9, 2026')
    check('executive PDF is flagged simulated in demo', (await complianceApi.downloadExecutiveReport('pdf', { report: rep })).simulated === true)

    const mig = await migrationApi.getProgress()
    check('migration progress', mig.progressPercent === 68 && mig.totalCandidates === 6 && mig.milestones.length === 5)

    const fb = await feedbackApi.list()
    check('feedback list', fb.items.length === 5 && fb.items[0].date === 'Dec 11, 2026')
    const created = await feedbackApi.submit({ name: 'Test User', role: '', organisation: '', category: 'General Platform', rating: 4, comment: 'Smoke test feedback entry.' })
    check('feedback submit', created.status === 'published' && created.role === 'Security Team Member')
    check('feedback persisted', (await feedbackApi.list()).items.length === 6)
    check('feedback helpful', (await feedbackApi.markHelpful(created.id)).helpful === 1)
    let rejected = false
    try {
      await feedbackApi.submit({ name: '', role: '', organisation: '', category: 'General Platform', rating: 9, comment: 'x' })
    } catch (err) {
      rejected = Boolean(err.fieldErrors?.name && err.fieldErrors?.rating && err.fieldErrors?.comment)
    }
    check('feedback validation', rejected)
  } else {
    // Live mode runs against the QuantumCyberSafe CBOM backend (qsafecbom). It needs self-registration and the
    // offline fixture providers (ENABLE_FIXTURE_PROVIDERS=true) on a throwaway database: it registers a new
    // organisation, runs one fixture scan and calls every API the pages use. It never sends a contact e-mail.
    const email = `smoke-${Date.now()}@example.com`
    const password = 'Smoke-Test-Passw0rd!'
    await apiRequest('/auth/register', { method: 'POST', auth: false, body: { organization: 'Smoke Test Org', email, password } })
    const user = await authApi.login({ email, password })
    check('login returns the user and stores a token', user?.email === email && Boolean(session.getAccessToken()))
    check('GET /auth/me', (await authApi.me())?.email === email)

    // empty organisation: honest empty states, no sample data
    const emptyAgility = await cryptoAgilityApi.overview()
    check('agility overview empty before a scan', emptyAgility.scan === null && emptyAgility.indicators === null)
    const emptySummary = await complianceApi.getSummary()
    check('compliance score is null without evidence', emptySummary.score === null)
    const emptyProgress = await migrationApi.getProgress()
    check('migration progress 0 without a plan', emptyProgress.progressPercent === 0 && emptyProgress.milestones.every((m) => !m.completed))
    await expectApiError('POST /migration/generate without a scan -> 409', () => migrationApi.generatePlan(), (s) => s === 409)

    // one offline fixture scan (inline job backend completes it within the request)
    const scan = await api.createScan({
      name: 'Smoke test fixture scan',
      providers: [
        { provider: 'aws', label: 'aws', auth_method: 'fixture', settings: { regions: ['us-east-1'] } },
        { provider: 'network', label: 'network', auth_method: 'fixture', settings: { targets: ['10.20.0.10', '10.20.0.12:8443'], tls_ports: [443], ssh_ports: [], exposure: 'internal' } },
      ],
    })
    let status = await api.scanStatus(scan.id)
    for (let i = 0; i < 60 && !['completed', 'partial', 'failed', 'cancelled'].includes(status.status); i += 1) {
      await new Promise((r) => setTimeout(r, 1000))
      status = await api.scanStatus(scan.id)
    }
    check('fixture scan finished', ['completed', 'partial'].includes(status.status), status.status)

    const ov = await api.overview()
    check('dashboard overview has KPIs', typeof ov?.kpis?.total_assets?.value === 'number')

    const ag = await cryptoAgilityApi.overview()
    check('crypto agility overview', ag.scan?.id === scan.id && ag.total_assets > 0 && typeof ag.indicators.tls.endpoints === 'number')

    const ti = await threatIntelligenceApi.listAdvisories({ page_size: 100 })
    check('threat advisories (catalogue)', ti.items.length > 0 && ti.categories.length > 0 && ti.lastSynced !== 'Never', ti.lastSynced)
    check('advisory severity mapped', ti.items.every((a) => /^[A-Z]/.test(a.severity)))
    let blocked = false
    try {
      await threatIntelligenceApi.syncFeeds()
    } catch (err) {
      blocked = err.name !== 'ApiError'
    }
    check('feed sync is not requested from the backend', blocked)

    const pol = await policiesApi.listPolicies()
    check('policies listed with audit mode', pol.items.length > 0 && pol.items.every((x) => x.mode === 'Audit'))
    const off = await policiesApi.updatePolicy(pol.items[0].id, { enabled: false })
    check('policy PATCH (enabled)', off.enabled === false && off.violations === null)
    await policiesApi.updatePolicy(pol.items[0].id, { enabled: true })
    await expectApiError('policy enforce mode rejected (audit-only)', () => policiesApi.updatePolicy(pol.items[0].id, { mode: 'enforce' }), (s) => s === 422)

    const sum = await complianceApi.getSummary()
    check('compliance summary from evidence', typeof sum.score === 'number' && sum.items.length > 0 && Boolean(sum.disclaimer))
    const ctl = await complianceApi.listControls()
    check('compliance controls mapped', ctl.items.length > 0 && ctl.items.every((c) => c.tone && typeof c.evidence === 'string'))
    check('no control labelled "Compliant" on the live backend', ctl.items.every((c) => c.status !== 'Compliant'))

    const plan = await migrationApi.generatePlan({ scanId: scan.id })
    check('POST /migration/generate', plan.itemCount > 0 && plan.items.length === plan.itemCount)
    const latest = await migrationApi.latestPlan()
    check('GET /migration/plans (latest)', latest?.id === plan.id)
    const prog = await migrationApi.getProgress()
    check('progress counts only rescan-verified items', prog.totalCandidates === plan.itemCount && prog.migratedCount === 0 && prog.milestones[0].completed && !prog.milestones[1].completed)

    const fbList = await feedbackApi.list()
    check('feedback list is not requested (POST-only backend)', fbList.listingSupported === false && fbList.items.length === 0)
    const fb = await feedbackApi.submit({ name: 'Smoke Tester', role: '', organisation: '', category: 'General Platform', rating: 4, comment: 'Smoke test feedback entry.' })
    check('POST /feedback stored as pending_review', fb.status === 'pending_review' && Boolean(fb.id))

    const e422 = await expectApiError(
      'POST /contact/enquiries (invalid body) -> 422 from backend',
      () => apiRequest(ENDPOINTS.contact.enquiries, { method: 'POST', body: { full_name: 'A', work_email: 'not-an-email', inquiry_type: 'x', message: 'short' }, auth: false }),
      (s) => s === 422
    )
    check('422 surfaces a message', Boolean(e422?.message), e422?.message)
    let clientBlocked = false
    try {
      await contactApi.submitEnquiry({ fullName: 'A', workEmail: 'bad', inquiryType: '', message: '' })
    } catch (err) {
      clientBlocked = Boolean(err.fieldErrors) && !err.status
    }
    check('contactApi validates before sending', clientBlocked)

    // Endpoints the backend does not implement: must be errors, never sample data.
    await expectApiError('GET /dashboard/dependency-graph -> error', () => dashboardApi.getDependencyGraph(), (s) => s === 404)
    await expectApiError('GET /reports/executive -> error', () => complianceApi.getExecutiveReport(), (s) => s === 404)

    await authApi.logout()
    check('logout clears the local session', session.getAccessToken() === null)

    // Bearer token is attached and 401 clears the session
    session.setSession({ access_token: 'test-token', expires_in: 3600 })
    let sentAuth = null
    const realFetch = globalThis.fetch
    globalThis.fetch = async (url, init) => {
      sentAuth = init.headers.Authorization
      return new Response(JSON.stringify({ detail: 'Not authenticated' }), { status: 401, headers: { 'Content-Type': 'application/json' } })
    }
    await expectApiError('401 surfaces as ApiError', () => authApi.me(), (s) => s === 401)
    check('Authorization: Bearer header sent', sentAuth === 'Bearer test-token', sentAuth)
    check('401 cleared the session', session.getAccessToken() === null)
    session.setSession({ access_token: 'expired', expires_in: 1 })
    check('expired token is dropped', session.getAccessToken() === null)
    globalThis.fetch = realFetch

    // Unreachable backend -> network ApiError (status 0), not sample data
    globalThis.fetch = () => Promise.reject(new TypeError('fetch failed'))
    await expectApiError('unreachable backend -> network error', () => api.listScans(), (s) => s === 0)
    globalThis.fetch = realFetch
  }
} catch (err) {
  failures += 1
  console.error('UNEXPECTED', err)
} finally {
  await server.close()
}

console.log(`\n${passes} passed, ${failures} failed (${mode} mode)`)
process.exitCode = failures ? 1 : 0
