import { NavLink } from 'react-router-dom'
import { Sparkles, X } from 'lucide-react'
import { NAV_SECTIONS } from '../config/navigation'
import { LivePulseDot, SlidingTabPill } from './animations'

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#040205]/85 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col overflow-hidden border-r border-[#4B43E9]/30 bg-[#040205]/95 backdrop-blur-xl transition-all duration-300 ease-out lg:visible lg:translate-x-0 ${
          isOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'
        }`}
      >
        {/* Subtle top ambient glow inside sidebar */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#4B43E9]/20 via-[#4B43E9]/5 to-transparent" />

        {/* Brand Header */}
        <div className="relative flex items-center justify-between gap-2 border-b border-[#4B43E9]/25 px-4 py-3.5">
          <NavLink
            to="/"
            onClick={onClose}
            className="group flex min-w-0 flex-1 items-center gap-2.5 focus:outline-none"
          >
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#4B43E9]/55 bg-[#0B0816] shadow-[0_0_20px_-3px_rgba(75,67,233,0.6)] transition-shadow duration-300 group-hover:shadow-[0_0_26px_-2px_rgba(229,168,60,0.55)]">
              <img
                src="/QUANTAM%20CYBER%20SAFE.PNG"
                alt="QuantumCyberSafe Logo"
                className="h-full w-full scale-[1.4] object-cover object-[50%_20%]"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg font-bold leading-none tracking-tight text-white">
                  QuantumCyberSafe
                </span>
                <LivePulseDot tone="gold" size="h-1.5 w-1.5" />
              </div>
              <p className="mt-1 truncate text-[10px] font-medium leading-tight tracking-normal text-[#C7C3FF]/80">
                Quantum Security Intelligence Platform
              </p>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-[#4B43E9]/20 hover:text-[#E5A83C] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Sections */}
        <nav
          aria-label="Primary Navigation"
          className="relative flex-1 space-y-3 overflow-y-auto px-3 py-3"
        >
          {NAV_SECTIONS.map((section) => (
            <div key={section.id}>
              <div className="mb-1 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                {section.label}
              </div>
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        end={item.path === '/'}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `group relative flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-[12.5px] font-medium transition-colors duration-200 ${
                            isActive
                              ? 'text-white'
                              : 'border border-transparent text-slate-400 hover:border-[#4B43E9]/35 hover:bg-[#4B43E9]/15 hover:text-slate-100'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && (
                              <SlidingTabPill
                                layoutId="sidebar-active-pill"
                                className="QuantumCyberSafe-nav-active absolute inset-0 rounded-xl"
                              />
                            )}
                            <Icon
                              className={`relative z-10 h-4 w-4 shrink-0 transition-colors ${
                                isActive
                                  ? 'text-[#E5A83C] drop-shadow-[0_0_6px_rgba(229,168,60,0.65)]'
                                  : 'text-slate-400 group-hover:text-[#9D96FF]'
                              }`}
                              strokeWidth={1.85}
                            />
                            <span className="relative z-10 truncate">{item.title}</span>
                            {isActive && (
                              <LivePulseDot tone="gold" size="h-1.5 w-1.5" className="relative z-10 ml-auto" />
                            )}
                          </>
                        )}
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom Glowing Badge Card */}
        <div className="relative border-t border-[#4B43E9]/25 p-3">
          <div className="relative overflow-hidden rounded-xl border border-[#4B43E9]/45 bg-gradient-to-br from-[#4B43E9]/25 via-[#130E26] to-[#E5A83C]/15 p-3 shadow-[0_0_24px_-6px_rgba(75,67,233,0.45),inset_0_1px_0_0_rgba(255,255,255,0.08)] backdrop-blur-md">
            <div className="pointer-events-none absolute -right-4 -top-4 h-16 w-16 rounded-full bg-[#E5A83C]/20 blur-xl" />
            <div className="relative flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E5A83C]/45 bg-[#E5A83C]/15 shadow-[0_0_12px_rgba(229,168,60,0.35)]">
                <Sparkles className="h-4 w-4 text-[#E5A83C]" />
              </div>
              <p className="text-xs font-semibold leading-snug text-slate-100">
                Quantum Ready for a Safer Tomorrow
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
