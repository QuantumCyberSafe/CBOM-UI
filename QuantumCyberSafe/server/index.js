import http from 'node:http'
import { store, verifyToken } from './store.js'

const PORT = Number(process.env.PORT || 8000)
const HOST = process.env.HOST || '127.0.0.1'

function setCors(res, req) {
  const origin = req.headers.origin || '*'
  res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  res.setHeader('Vary', 'Origin')
}

function sendJson(res, status, data) {
  const body = status === 204 ? '' : JSON.stringify(data)
  res.statusCode = status
  if (status !== 204) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
  }
  res.end(body)
}

function sendAttachment(res, filename, contentType, content) {
  res.statusCode = 200
  res.setHeader('Content-Type', contentType)
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
  res.end(content)
}

async function readJsonBody(req) {
  const chunks = []
  for await (const chunk of req) {
    chunks.push(chunk)
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) return {}
  return JSON.parse(raw)
}

function bearerToken(req) {
  const auth = req.headers.authorization || ''
  return auth.startsWith('Bearer ') ? auth.slice(7).trim() : null
}

function parseQuery(searchParams) {
  const q = {}
  for (const [k, v] of searchParams.entries()) {
    q[k] = v
  }
  return q
}

const server = http.createServer(async (req, res) => {
  setCors(res, req)

  if (req.method === 'OPTIONS') {
    return sendJson(res, 204)
  }

  const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || `${HOST}:${PORT}`}`)
  const pathname = parsedUrl.pathname
  const query = parseQuery(parsedUrl.searchParams)
  const token = bearerToken(req)
  const sessionUser = token ? verifyToken(token) : null
  const actorEmail = sessionUser?.email || 'workspace@QuantumCyberSafe.io'

  try {
    // Health & System Status
    if (req.method === 'GET' && pathname === '/health') {
      return sendJson(res, 200, { status: 'ok', service: 'quantumcybersafe-api', port: PORT })
    }
    if (req.method === 'GET' && pathname === '/api/v1/system/status') {
      return sendJson(res, 200, { status: 'ok', mode: 'live-api', port: PORT })
    }

    // Auth Endpoints
    if (req.method === 'POST' && pathname === '/api/v1/auth/login') {
      const body = await readJsonBody(req)
      const email = String(body.email || body.username || '').trim()
      const password = String(body.password || '')
      if (!email || !password) {
        return sendJson(res, 422, { detail: 'Username/email and password are required.' })
      }
      const result = store.loginUser({
        email,
        method: body.method,
        rememberDevice: body.rememberDevice,
      })
      return sendJson(res, 200, result)
    }

    if (req.method === 'GET' && pathname === '/api/v1/auth/me') {
      if (!sessionUser) {
        return sendJson(res, 401, { detail: 'Not authenticated' })
      }
      return sendJson(res, 200, { user: sessionUser })
    }

    if (req.method === 'POST' && pathname === '/api/v1/auth/logout') {
      return sendJson(res, 200, store.logoutToken(token))
    }

    // Dashboard Overview
    if (req.method === 'GET' && pathname === '/api/v1/dashboard/overview') {
      return sendJson(res, 200, store.getOverview(query.scan_id))
    }

    // Saved Configurations & Credentials Validation
    if (req.method === 'GET' && pathname === '/api/v1/scans/configurations') {
      return sendJson(res, 200, store.listConfigurations(query))
    }
    if (req.method === 'POST' && pathname === '/api/v1/scans/configurations') {
      const body = await readJsonBody(req)
      return sendJson(res, 201, store.createConfiguration(body, actorEmail))
    }
    if (req.method === 'POST' && pathname === '/api/v1/scans/validate-credentials') {
      const body = await readJsonBody(req)
      return sendJson(res, 200, store.validateCredentials(body, actorEmail))
    }
    const cfgMatch = /^\/api\/v1\/scans\/configurations\/([^/]+)$/.exec(pathname)
    if (cfgMatch) {
      const cfgId = decodeURIComponent(cfgMatch[1])
      if (req.method === 'GET') {
        const cfg = store.getConfiguration(cfgId)
        return cfg ? sendJson(res, 200, cfg) : sendJson(res, 404, { detail: 'Configuration not found' })
      }
      if (req.method === 'PUT') {
        const body = await readJsonBody(req)
        const updated = store.updateConfiguration(cfgId, body, actorEmail)
        return updated ? sendJson(res, 200, updated) : sendJson(res, 404, { detail: 'Configuration not found' })
      }
      if (req.method === 'DELETE') {
        store.deleteConfiguration(cfgId, actorEmail)
        return sendJson(res, 204)
      }
    }

    // Scans
    if (req.method === 'GET' && pathname === '/api/v1/scans') {
      return sendJson(res, 200, store.listScans(query))
    }
    if (req.method === 'POST' && pathname === '/api/v1/scans') {
      const body = await readJsonBody(req)
      return sendJson(res, 201, store.createScan(body, actorEmail))
    }

    const scanSubMatch = /^\/api\/v1\/scans\/([^/]+)(?:\/(.+))?$/.exec(pathname)
    if (scanSubMatch) {
      const scanId = decodeURIComponent(scanSubMatch[1])
      const sub = scanSubMatch[2] || ''

      if (req.method === 'GET' && sub === '') {
        const scan = store.getScan(scanId)
        return scan ? sendJson(res, 200, scan) : sendJson(res, 404, { detail: 'Scan not found' })
      }
      if (req.method === 'GET' && sub === 'status') {
        const st = store.getScanStatus(scanId)
        return st ? sendJson(res, 200, st) : sendJson(res, 404, { detail: 'Scan not found' })
      }
      if (req.method === 'POST' && sub === 'cancel') {
        return sendJson(res, 200, store.cancelScan(scanId, actorEmail))
      }
      if (req.method === 'GET' && sub === 'assets') {
        return sendJson(res, 200, store.listAssets(scanId, query))
      }
      if (req.method === 'GET' && sub === 'findings') {
        return sendJson(res, 200, store.listFindings(scanId, query))
      }
      if (req.method === 'GET' && sub === 'pq-readiness') {
        return sendJson(res, 200, store.getPqReadiness(scanId))
      }
      if (req.method === 'GET' && sub === 'cbom') {
        const reports = store.getReportData(scanId)
        return sendAttachment(res, 'cbom.cdx.json', 'application/json; charset=utf-8', JSON.stringify(reports.cbom(), null, 2))
      }
      if (req.method === 'GET' && sub === 'reports/summary') {
        const reports = store.getReportData(scanId)
        return sendAttachment(res, 'summary.json', 'application/json; charset=utf-8', JSON.stringify(reports.summary(), null, 2))
      }
      if (req.method === 'GET' && sub === 'reports/findings.csv') {
        const reports = store.getReportData(scanId)
        return sendAttachment(res, 'cbom-findings.csv', 'text/csv; charset=utf-8', reports.findingsCsv())
      }
      if (req.method === 'GET' && sub === 'reports/findings.json') {
        const reports = store.getReportData(scanId)
        return sendAttachment(res, 'cbom-findings.json', 'application/json; charset=utf-8', JSON.stringify(reports.findingsJson(), null, 2))
      }
      if (req.method === 'GET' && sub === 'reports/html') {
        const reports = store.getReportData(scanId)
        res.statusCode = 200
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        return res.end(reports.html())
      }
    }

    // Audit Logs
    if (req.method === 'GET' && pathname === '/api/v1/audit-logs') {
      return sendJson(res, 200, store.listAuditLogs(query))
    }

    // Contact Us Inquiries
    if (req.method === 'GET' && pathname === '/api/v1/contact') {
      return sendJson(res, 200, { items: store.listContacts() })
    }
    if (req.method === 'POST' && pathname === '/api/v1/contact') {
      const body = await readJsonBody(req)
      if (!body.fullName || !body.workEmail || !body.message) {
        return sendJson(res, 422, { detail: 'Full name, work email, and message are required.' })
      }
      return sendJson(res, 201, store.createContact(body))
    }

    // Demo Requests
    if (req.method === 'GET' && pathname === '/api/v1/demo-requests') {
      return sendJson(res, 200, { items: store.listDemoRequests() })
    }
    if (req.method === 'POST' && pathname === '/api/v1/demo-requests') {
      const body = await readJsonBody(req)
      if (!body.fullName || !body.organisation || !body.email) {
        return sendJson(res, 422, { detail: 'Full name, organisation, and email are required.' })
      }
      return sendJson(res, 201, store.createDemoRequest(body))
    }

    // Customer Feedback
    if (req.method === 'GET' && pathname === '/api/v1/feedback') {
      return sendJson(res, 200, { items: store.listFeedback() })
    }
    if (req.method === 'POST' && pathname === '/api/v1/feedback') {
      const body = await readJsonBody(req)
      if (!body.name || !body.comment) {
        return sendJson(res, 422, { detail: 'Name and comment are required.' })
      }
      return sendJson(res, 201, store.createFeedback(body))
    }
    const fbHelpfulMatch = /^\/api\/v1\/feedback\/([^/]+)\/helpful$/.exec(pathname)
    if (req.method === 'POST' && fbHelpfulMatch) {
      const updated = store.markFeedbackHelpful(decodeURIComponent(fbHelpfulMatch[1]))
      return updated ? sendJson(res, 200, updated) : sendJson(res, 404, { detail: 'Feedback not found' })
    }

    return sendJson(res, 404, { detail: `Endpoint not found: ${req.method} ${pathname}` })
  } catch (err) {
    return sendJson(res, 500, { detail: err?.message || 'Internal server error' })
  }
})

server.listen(PORT, HOST, () => {
  console.log(`QuantumCyberSafe API server listening at http://${HOST}:${PORT}`)
})
