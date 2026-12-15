import { useEffect } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { MotionConfig } from 'motion/react'
import Layout from './components/Layout'
import { ALL_NAV_ITEMS } from './config/navigation'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'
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
import Login from './pages/Login'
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
  '/login',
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

function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search + location.hash }}
      />
    )
  }
  return children
}

function ContactRoute() {
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) {
    return (
      <Layout>
        <Contact />
      </Layout>
    )
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#040205] text-slate-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="cosmic-grid-bg absolute inset-0 opacity-70" />
        <div className="animate-aura-pulse absolute left-1/2 top-[-140px] h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-[#4B43E9]/22 blur-[155px]" />
        <div className="absolute -bottom-24 right-0 h-[380px] w-[440px] rounded-full bg-[#E5A83C]/10 blur-[145px]" />
      </div>

      <header className="sticky top-0 z-30 border-b border-[#4B43E9]/25 bg-[#040205]/90 backdrop-blur-xl">
        <div className="animate-slide-beam pointer-events-none h-0.5 w-full bg-gradient-to-r from-[#4B43E9] via-[#E5A83C] to-[#4B43E9]" />
        <div className="mx-auto flex h-16 max-w-[1536px] items-center justify-between gap-4 px-4 sm:h-18 sm:px-6 lg:px-8">
          <Link to="/login" className="flex items-center gap-3 focus:outline-none">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#22D3EE]/45 bg-[#05103A] shadow-[0_0_16px_-2px_rgba(34,211,238,0.45)]">
              <img
                src="/QUANTAM%20CYBER%20SAFE.PNG"
                alt="QuantumCyberSafe Logo"
                className="h-full w-full scale-[1.4] object-cover object-[50%_20%]"
              />
            </div>
            <div>
              <span className="font-display text-base font-bold tracking-tight text-white">
                QuantumCyber<span className="text-[#22D3EE]">Safe</span>
              </span>
              <p className="mt-0.5 text-[10px] font-medium leading-none tracking-wide text-[#9D96FF]">
                Quantum Security Intelligence Platform
              </p>
            </div>
          </Link>

          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E5A83C]/55 bg-[#E5A83C]/15 px-4 py-2 text-xs font-bold text-[#F3C066] transition hover:bg-[#E5A83C] hover:text-[#040205]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Login</span>
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1536px]">
          <Contact />
        </div>
      </main>

      <footer className="relative z-10 border-t border-[#4B43E9]/20 bg-[#040205] px-4 py-4 text-center text-[11px] text-slate-400">
        <div className="mx-auto flex max-w-[1536px] flex-col items-center justify-between gap-2 sm:flex-row">
          <span>&copy; 2026 QuantumCyberSafe. All rights reserved.</span>
          <span>Secured by Quantum Cyber Safe PQC &middot; NIST PQC Compliant</span>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  const placeholderRoutes = ALL_NAV_ITEMS.filter(
    (item) => !DEDICATED_PATHS.has(item.path)
  )

  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <MigrationProvider>
          <BrowserRouter>
            <ScrollManager />
            <Routes>
              <Route path="login" element={<Login />} />
              <Route path="contact" element={<ContactRoute />} />
              <Route
                path="request-demo"
                element={
                  <RequireAuth>
                    <RequestDemo />
                  </RequireAuth>
                }
              />
              <Route
                element={
                  <RequireAuth>
                    <Layout />
                  </RequireAuth>
                }
              >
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
      </AuthProvider>
    </MotionConfig>
  )
}
