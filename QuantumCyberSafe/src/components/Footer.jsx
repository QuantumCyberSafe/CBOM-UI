import { Link, useLocation } from 'react-router-dom'
import { ArrowUp, Play } from 'lucide-react'
import { NAV_SECTIONS } from '../config/navigation'
import { RevealSection } from './animations'

const SECTION_BY_ID = Object.fromEntries(NAV_SECTIONS.map((s) => [s.id, s.items]))

const PLATFORM_LINKS = [
  ...(SECTION_BY_ID.main || []).map((i) => ({ label: i.title, to: i.path })),
  ...(SECTION_BY_ID.discovery || []).map((i) => ({ label: i.title, to: i.path })),
  ...(SECTION_BY_ID.intelligence || [])
    .filter((i) => i.path !== '/attack-surface')
    .map((i) => ({ label: i.title, to: i.path })),
]

const SECURITY_GOVERNANCE_LINKS = [
  ...(SECTION_BY_ID.protection || []).map((i) => ({ label: i.title, to: i.path })),
  ...(SECTION_BY_ID.governance || []).map((i) => ({ label: i.title, to: i.path })),
  { label: 'Attack Surface Map', to: '/attack-surface' },
]

const GET_STARTED_LINKS = [
  { label: 'About', to: '/about' },
  { label: 'Founder', to: '/founder' },
  { label: 'Products', to: '/products' },
  { label: 'Request a Demo', to: '/request-demo' },
  { label: 'Customer Feedback', to: '/customer-feedback' },
  { label: 'How It Works', to: '/#how-it-works' },
  { label: 'Contact', to: '/contact' },
]

const COLUMNS = [
  { heading: 'PLATFORM', links: PLATFORM_LINKS },
  { heading: 'SECURITY & GOVERNANCE', links: SECURITY_GOVERNANCE_LINKS },
  { heading: 'GET STARTED', links: GET_STARTED_LINKS },
]

export default function Footer() {
  const { pathname } = useLocation()
  const isStandaloneDarkPage = pathname === '/request-demo'

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <footer className="relative shrink-0 overflow-hidden border-t border-[#4B43E9]/25 bg-[#040205]/95 px-4 pb-8 pt-12 text-slate-300 backdrop-blur-md sm:px-6 lg:px-8">
        <div className="animate-slide-beam pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-[#4B43E9] via-[#E5A83C] to-[#4B43E9]" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#4B43E9]/18 blur-[120px]" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-[#E5A83C]/10 blur-[110px]" />
        <RevealSection as="div" y={20} className="relative mx-auto max-w-[1536px]">
          {/* 4-Column Top Grid: Brand (left) + 3 Navigation Columns (right) */}
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            {/* Left Brand Column */}
            <div className="space-y-5 lg:col-span-4">
              <Link to="/" className="inline-flex items-center gap-3 focus:outline-none">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-blue-200 bg-[#061233] shadow-sm">
                  <img
                    src="/QuantumCyberSafe-logo.png"
                    alt="QuantumCyberSafe Logo"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="leading-none">
                  <div className="font-display text-sm font-extrabold tracking-[0.16em] text-white">
                    QUANTUM
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] font-bold tracking-[0.26em] text-[#E5A83C]">
                    CYBER SAFE
                  </div>
                  <span className="sr-only">QuantumCyberSafe</span>
                </div>
              </Link>

              <p className="max-w-xs text-[13px] leading-relaxed text-slate-500">
                Securing the quantum future for enterprises, governments, and critical infrastructure worldwide.
              </p>

              {/* Social Icon Buttons */}
              <div className="flex items-center gap-2.5">
                <a
                  href="https://www.linkedin.com/in/balasubramaniam-dakshinamoorthi-2794757/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Balasubramaniam Dakshinamoorthi on LinkedIn"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-500 shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700 hover:shadow-sm"
                >
                  in
                </a>
                <a
                  href="https://x.com/DataRevealAI"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="DataReveal AI on X"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-500 shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700 hover:shadow-sm"
                >
                  X
                </a>
                <a
                  href="https://www.youtube.com/@DataRevealai"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="DataRevealai on YouTube"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-2xs transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700 hover:shadow-sm"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                </a>
              </div>
            </div>

            {/* Right 3 Link Columns */}
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-8">
              {COLUMNS.map((col) => (
                <div key={col.heading}>
                  <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                    {col.heading}
                  </h2>
                  <ul className="mt-4 space-y-2.5">
                    {col.links.map((item) => (
                      <li key={`${col.heading}-${item.label}`}>
                        <Link
                          to={item.to}
                          className="inline-block text-[13px] font-medium text-slate-600 transition duration-200 hover:translate-x-0.5 hover:text-blue-700"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Copyright & Compliance Bar */}
          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-400 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
              <span>&copy; 2026 Quantum Cyber Safe Technologies. All rights reserved.</span>
              <span>&middot;</span>
              <Link to="/privacy-policy" className="font-medium text-slate-500 transition hover:text-blue-700">
                Privacy Policy
              </Link>
              <span>&middot;</span>
              <Link to="/terms" className="font-medium text-slate-500 transition hover:text-blue-700">
                Terms
              </Link>
            </div>

            <div className="font-medium text-slate-400">
              Secured by Quantum Cyber Safe PQC &middot; NIST PQC Compliant
            </div>
          </div>
        </RevealSection>
      </footer>

      {/* Floating Circular Scroll-to-Top Button */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll to top"
        title="Scroll to top"
        className={`animate-pop-zoom fixed bottom-5 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#4B43E9]/50 bg-[#0D0A1A] text-[#E5A83C] shadow-[0_10px_28px_-5px_rgba(75,67,233,0.55)] transition hover:-translate-y-1 hover:border-[#E5A83C] hover:bg-[#4B43E9] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#4B43E9]/50 sm:bottom-6 ${
          isStandaloneDarkPage ? 'right-5 sm:right-6' : 'right-22 sm:right-24'
        }`}
      >
        <ArrowUp className="h-4.5 w-4.5" strokeWidth={2.25} />
      </button>
    </>
  )
}
