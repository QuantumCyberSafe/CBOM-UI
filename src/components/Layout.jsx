import { useLocation, useOutlet } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { Info } from 'lucide-react'
import { PageTransition, ScrollProgressBar } from './animations'
import Footer from './Footer'
import Header from './Header'
import AiSecurityCopilot from './widgets/AiSecurityCopilot'

// Pages backed by the QuantumCyberSafe CBOM API. Everything else still renders the built-in sample data.
const LIVE_PATHS = new Set([
  '/',
  '/cbom-inventory',
  '/audit-reports',
  '/connectors',
  '/tls-scanner',
  '/dependency-graph',
  '/pqc-migration-center',
  '/quantum-risk-analyzer',
  '/activity-logs',
  '/customer-feedback',
  '/about',
  '/founder',
  '/products',
  '/contact',
  '/privacy-policy',
  '/terms',
])

export default function Layout({ children }) {
  const { pathname } = useLocation()
  const outlet = useOutlet()
  const isLive = LIVE_PATHS.has(pathname)
  const prefersReduced = useReducedMotion()
  const { scrollY } = useScroll()
  const topAuraY = useTransform(scrollY, [0, 1200], [0, 140])
  const sideAuraY = useTransform(scrollY, [0, 1200], [0, -110])
  const bottomAuraY = useTransform(scrollY, [0, 1200], [0, -80])

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#040205] text-slate-100">
      <ScrollProgressBar />

      {/* Midnight Black Base with Scroll-Linked Parallax Electric Violet (#4B43E9) & Golden Yellow (#E5A83C) Ambient Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="cosmic-grid-bg absolute inset-0 opacity-75" />
        <motion.div
          style={prefersReduced ? undefined : { y: topAuraY }}
          className="animate-aura-pulse absolute left-1/2 top-[-140px] h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-[#4B43E9]/22 blur-[160px]"
        />
        <motion.div
          style={prefersReduced ? undefined : { y: sideAuraY }}
          className="absolute -left-32 top-1/3 h-[420px] w-[420px] rounded-full bg-[#4B43E9]/16 blur-[145px]"
        />
        <motion.div
          style={prefersReduced ? undefined : { y: bottomAuraY }}
          className="absolute -bottom-24 right-[-60px] h-[400px] w-[460px] rounded-full bg-[#E5A83C]/10 blur-[150px]"
        />
      </div>

      {/* Full-Width Content Shell with Top Horizontal Navigation */}
      <div className="relative flex min-h-screen flex-col">
        <Header />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1800px]">
            {!isLive && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-800">
                <Info className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  Sample content: the QuantumCyberSafe backend does not provide data for
                  this module yet, so the figures on this page are
                  illustrative and not from your scans.
                </span>
              </div>
            )}
            <PageTransition pageKey={pathname}>{children ?? outlet}</PageTransition>
          </div>
        </main>

        <Footer />
      </div>

      {/* Fixed Bottom-Right Floating AI Security Copilot */}
      <AiSecurityCopilot />
    </div>
  )
}
