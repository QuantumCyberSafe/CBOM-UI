import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import Layout from './components/Layout'
import { ALL_NAV_ITEMS } from './config/navigation'
import { MigrationProvider } from './context/MigrationContext'
import About from './pages/About'
import ActivityLogs from './pages/ActivityLogs'
import AuditReports from './pages/AuditReports'
import CbomInventory from './pages/CbomInventory'
import Connectors from './pages/Connectors'
import Contact from './pages/Contact'
import CryptoAgility from './pages/CryptoAgility'
import CustomerFeedback from './pages/CustomerFeedback'
import DependencyGraph from './pages/DependencyGraph'
import Founder from './pages/Founder'
import LegalPage from './pages/LegalPage'
import NistCompliance from './pages/NistCompliance'
import Overview from './pages/Overview'
import PlaceholderPage from './pages/PlaceholderPage'
import PqcMigrationCenter from './pages/PqcMigrationCenter'
import Products from './pages/Products'
import QuantumRiskAnalyzer from './pages/QuantumRiskAnalyzer'
import RequestDemo from './pages/RequestDemo'
import SecurityPolicies from './pages/SecurityPolicies'
import ThreatIntelligence from './pages/ThreatIntelligence'
import TlsScanner from './pages/TlsScanner'

const DEDICATED_PATHS = new Set([
  '/',
  '/cbom-inventory',
  '/connectors',
  '/dependency-graph',
  '/quantum-risk-analyzer',
  '/threat-intelligence',
  '/pqc-migration-center',
  '/tls-scanner',
  '/crypto-agility',
  '/nist-compliance',
  '/audit-reports',
  '/security-policies',
  '/activity-logs',
  '/customer-feedback',
  '/about',
  '/founder',
  '/products',
  '/contact',
  '/privacy-policy',
  '/terms',
  '/request-demo',
])

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const id = hash.slice(1)
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])
  return null
}

export default function App() {
  const placeholderRoutes = ALL_NAV_ITEMS.filter(
    (item) => !DEDICATED_PATHS.has(item.path)
  )

  return (
    <MotionConfig reducedMotion="user">
      <MigrationProvider>
        <BrowserRouter>
          <ScrollManager />
          <Routes>
            <Route path="request-demo" element={<RequestDemo />} />
            <Route element={<Layout />}>
              <Route index element={<Overview />} />
              <Route path="cbom-inventory" element={<CbomInventory />} />
              <Route path="connectors" element={<Connectors />} />
              <Route path="dependency-graph" element={<DependencyGraph />} />
              <Route
                path="quantum-risk-analyzer"
                element={<QuantumRiskAnalyzer />}
              />
              <Route
                path="threat-intelligence"
                element={<ThreatIntelligence />}
              />
              <Route
                path="pqc-migration-center"
                element={<PqcMigrationCenter />}
              />
              <Route path="tls-scanner" element={<TlsScanner />} />
              <Route path="crypto-agility" element={<CryptoAgility />} />
              <Route path="nist-compliance" element={<NistCompliance />} />
              <Route path="audit-reports" element={<AuditReports />} />
              <Route path="security-policies" element={<SecurityPolicies />} />
              <Route path="activity-logs" element={<ActivityLogs />} />
              <Route path="customer-feedback" element={<CustomerFeedback />} />
              <Route path="about" element={<About />} />
              <Route path="founder" element={<Founder />} />
              <Route path="products" element={<Products />} />
              <Route path="contact" element={<Contact />} />
              <Route path="privacy-policy" element={<LegalPage type="privacy" />} />
              <Route path="terms" element={<LegalPage type="terms" />} />
              {placeholderRoutes.map((item) => (
                <Route
                  key={item.path}
                  path={item.path.replace(/^\//, '')}
                  element={<PlaceholderPage item={item} />}
                />
              ))}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </MigrationProvider>
    </MotionConfig>
  )
}
