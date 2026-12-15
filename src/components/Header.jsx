import { useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  Bell,
  ChevronDown,
  Layers,
  LogOut,
  Menu,
  Plug,
  Search,
  Settings,
  X,
} from 'lucide-react'
import { ALL_NAV_ITEMS, NAV_SECTIONS } from '../config/navigation'
import { api } from '../api/client'
import { formatRelative, titleCase } from '../api/format'
import { useAuth } from '../context/useAuth'
import { LivePulseDot, SlidingTabPill } from './animations'

const DROPDOWN_SECTIONS = NAV_SECTIONS.filter((s) => s.id !== 'main' && s.id !== 'feedback')

export default function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()

  const [openDropdown, setOpenDropdown] = useState(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileExpanded, setMobileExpanded] = useState('discovery')

  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [readAlertIds, setReadAlertIds] = useState([])
  const [alerts, setAlerts] = useState([])
  const [assetMatches, setAssetMatches] = useState([])

  const headerRef = useRef(null)
  const searchInputRef = useRef(null)
  const hoverCloseTimer = useRef(null)

  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
        setSearchOpen(true)
      }
      if (e.key === 'Escape') {
        setOpenDropdown(null)
        setMobileMenuOpen(false)
        setSearchOpen(false)
        setNotifOpen(false)
      }
    }

    function handleClickOutside(e) {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpenDropdown(null)
        setMobileMenuOpen(false)
        setSearchOpen(false)
        setNotifOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleClickOutside)
      if (hoverCloseTimer.current) {
        window.clearTimeout(hoverCloseTimer.current)
      }
    }
  }, [])

  const trimmed = searchQuery.trim().toLowerCase()

  // Alerts = critical/high findings of the latest completed scan (refreshed on navigation).
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const ov = await api.overview()
        if (!ov?.scan || !ov.kpis) return setAlerts([])
        const out = []
        for (const severity of ['critical', 'high']) {
          const page = await api.findings(ov.scan.id, { severity, page_size: 5 })
          out.push(...page.items)
        }
        if (!cancelled) {
          setAlerts(
            out.slice(0, 6).map((f) => ({
              id: `${ov.scan.id}:${f.finding_id}`,
              title: `${titleCase(f.severity)}: ${f.finding_name}`,
              detail: f.affected_asset?.asset_name || f.location?.resource_name || f.provider,
              time: formatRelative(ov.scan.finished_at),
              path: '/cbom-inventory',
            }))
          )
        }
      } catch {
        if (!cancelled) setAlerts([])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [location.pathname])

  // Live asset search (debounced) against the latest scan's inventory.
  useEffect(() => {
    if (trimmed.length < 2) return undefined
    const t = window.setTimeout(async () => {
      try {
        const page = await api.assets('latest', { q: trimmed, page_size: 5 })
        setAssetMatches(page.items)
      } catch {
        setAssetMatches([])
      }
    }, 250)
    return () => window.clearTimeout(t)
  }, [trimmed])

  const searchResults = useMemo(() => {
    if (!trimmed) return []

    const liveAssets = (trimmed.length >= 2 ? assetMatches : []).map((item) => ({
      key: `asset-${item.asset_id}`,
      title: `${item.asset_name}${item.algorithm ? ` (${item.algorithm})` : ''}`,
      subtitle: `${titleCase(item.quantum_classification || 'unknown')} • ${titleCase(item.provider || '')}`,
      badge: 'Asset',
      path: '/cbom-inventory',
      icon: Layers,
    }))

    const navMatches = ALL_NAV_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(trimmed) ||
        item.section.toLowerCase().includes(trimmed)
    )
      .slice(0, 3)
      .map((item) => ({
        key: `nav-${item.path}`,
        title: item.title,
        subtitle: item.section,
        badge: 'Module',
        path: item.path,
        icon: item.icon,
      }))

    return [...liveAssets, ...navMatches].slice(0, 8)
  }, [trimmed, assetMatches])

  const unreadCount = alerts.filter(
    (a) => !readAlertIds.includes(a.id)
  ).length

  function handleSelectAlert(alert) {
    setReadAlertIds((prev) =>
      prev.includes(alert.id) ? prev : [...prev, alert.id]
    )
    setNotifOpen(false)
    navigate(alert.path)
  }

  function handleDropdownEnter(sectionId) {
    if (hoverCloseTimer.current) {
      window.clearTimeout(hoverCloseTimer.current)
    }
    setOpenDropdown(sectionId)
    setNotifOpen(false)
  }

  function handleDropdownLeave() {
    hoverCloseTimer.current = window.setTimeout(() => {
      setOpenDropdown(null)
    }, 140)
  }

  function renderNavItems(compact = false) {
    const scope = compact ? 'compact' : 'desktop'
    return (
      <>
        <NavLink
          to="/"
          end
          onClick={() => setOpenDropdown(null)}
          className={({ isActive }) =>
            `relative inline-flex items-center gap-1.5 rounded-xl ${
              compact
                ? 'whitespace-nowrap px-2.5 py-1.5 text-[0.75rem]'
                : 'whitespace-nowrap px-1 py-1.5 text-[0.625rem] 2xl:px-1.25 2xl:py-1.5 2xl:text-[0.725rem]'
            } font-semibold transition-colors duration-200 ${
              isActive
                ? 'text-white'
                : 'border border-transparent text-slate-200 hover:bg-[#4B43E9]/15 hover:text-white'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <SlidingTabPill
                  layoutId={`header-nav-pill-${scope}`}
                  className="absolute inset-0 rounded-xl border border-[#7C75FF]/60 bg-[#4B43E9]/25 shadow-[0_0_20px_-4px_rgba(75,67,233,0.55)]"
                />
              )}
              <span className="relative z-10">Overview</span>
              {isActive && (
                <SlidingTabPill
                  layoutId={`header-nav-line-${scope}`}
                  className="absolute inset-x-3 -bottom-px z-10 h-0.5 rounded-full bg-gradient-to-r from-[#4B43E9] via-[#9D96FF] to-[#E5A83C]"
                />
              )}
            </>
          )}
        </NavLink>

        {DROPDOWN_SECTIONS.map((section) => {
          const isSectionActive = section.items.some(
            (item) => item.path === location.pathname
          )
          const isOpen = openDropdown === section.id

          return (
            <div
              key={section.id}
              className="relative"
              onMouseEnter={() => handleDropdownEnter(section.id)}
              onMouseLeave={handleDropdownLeave}
            >
              <button
                type="button"
                onClick={() => {
                  setOpenDropdown((prev) =>
                    prev === section.id ? null : section.id
                  )
                  setNotifOpen(false)
                }}
                aria-expanded={isOpen}
                aria-haspopup="menu"
                className={`relative inline-flex items-center gap-1 rounded-xl ${
                compact
                  ? 'whitespace-nowrap px-2.5 py-1.5 text-[0.75rem]'
                  : 'whitespace-nowrap px-1 py-1.5 text-[0.625rem] 2xl:px-1.25 2xl:py-1.5 2xl:text-[0.725rem]'
                } font-semibold transition-colors duration-200 ${
                  isSectionActive || isOpen
                    ? 'text-white'
                    : 'border border-transparent text-slate-200 hover:bg-[#4B43E9]/15 hover:text-white'
                }`}
              >
                {isSectionActive && (
                  <SlidingTabPill
                    layoutId={`header-nav-pill-${scope}`}
                    className="absolute inset-0 rounded-xl border border-[#7C75FF]/60 bg-[#4B43E9]/25 shadow-[0_0_20px_-4px_rgba(75,67,233,0.55)]"
                  />
                )}
                <span className="relative z-10">{section.label}</span>
                <ChevronDown
                  className={`relative z-10 h-3 w-3 shrink-0 transition-transform duration-200 2xl:h-3.5 2xl:w-3.5 ${
                    isOpen ? 'rotate-180 text-[#E5A83C]' : 'text-slate-500'
                  }`}
                />
                {isSectionActive && (
                  <SlidingTabPill
                    layoutId={`header-nav-line-${scope}`}
                    className="absolute inset-x-3 -bottom-px z-10 h-0.5 rounded-full bg-gradient-to-r from-[#4B43E9] via-[#9D96FF] to-[#E5A83C]"
                  />
                )}
              </button>

              {/* Smooth Animated White Dropdown */}
              <div
                role="menu"
                className={`absolute left-0 top-full z-50 mt-2 w-64 origin-top rounded-2xl border border-blue-100 bg-white p-1.5 shadow-[0_18px_40px_-10px_rgba(30,58,138,0.2),0_2px_6px_rgba(15,23,42,0.05)] transition-all duration-200 ${
                  isOpen
                    ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
                    : 'pointer-events-none -translate-y-1.5 scale-95 opacity-0'
                }`}
              >
                <div className="mb-1 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-blue-600">
                  {section.label}
                </div>
                <ul className="space-y-0.5">
                  {section.items.map((item) => {
                    const Icon = item.icon
                    return (
                      <li key={item.path}>
                        <NavLink
                          to={item.path}
                          role="menuitem"
                          onClick={() => setOpenDropdown(null)}
                          className={({ isActive }) =>
                            `group flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-all duration-150 ${
                              isActive
                                ? 'bg-blue-50 font-semibold text-blue-700 border border-blue-200'
                                : 'border border-transparent text-slate-700 hover:bg-blue-50/70 hover:text-blue-700'
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <Icon
                                className={`h-4 w-4 shrink-0 ${
                                  isActive
                                    ? 'text-blue-600'
                                    : 'text-slate-400 group-hover:text-blue-600'
                                }`}
                              />
                              <span className="truncate">{item.title}</span>
                              {isActive && (
                                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-600" />
                              )}
                            </>
                          )}
                        </NavLink>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          )
        })}

        <NavLink
          to="/customer-feedback"
          onClick={() => setOpenDropdown(null)}
          className={({ isActive }) =>
            `relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl ${
              compact
                ? 'whitespace-nowrap px-2.5 py-1.5 text-[0.75rem]'
                : 'whitespace-nowrap px-1 py-1.5 text-[0.625rem] 2xl:px-1.25 2xl:py-1.5 2xl:text-[0.725rem]'
            } font-semibold transition-colors duration-200 ${
              isActive
                ? 'text-white'
                : 'border border-transparent text-slate-200 hover:bg-[#4B43E9]/15 hover:text-white'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <SlidingTabPill
                  layoutId={`header-nav-pill-${scope}`}
                  className="absolute inset-0 rounded-xl border border-[#7C75FF]/60 bg-[#4B43E9]/25 shadow-[0_0_20px_-4px_rgba(75,67,233,0.55)]"
                />
              )}
              <span className="relative z-10">Customer Feedback</span>
              {isActive && (
                <SlidingTabPill
                  layoutId={`header-nav-line-${scope}`}
                  className="absolute inset-x-3 -bottom-px z-10 h-0.5 rounded-full bg-gradient-to-r from-[#4B43E9] via-[#9D96FF] to-[#E5A83C]"
                />
              )}
            </>
          )}
        </NavLink>
      </>
    )
  }

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-[#4B43E9]/25 bg-[#040205]/88 backdrop-blur-xl shadow-[0_12px_36px_-10px_rgba(75,67,233,0.35)]"
    >
      {/* Top Running Electric Violet -> Golden Yellow Accent Beam */}
      <div className="animate-slide-beam pointer-events-none h-0.5 w-full bg-gradient-to-r from-[#4B43E9] via-[#E5A83C] to-[#4B43E9]" />

      {/* Main Horizontal Navbar Row */}
      <div className="mx-auto flex h-16 max-w-[1800px] items-center justify-between gap-1 px-2.5 sm:h-18 sm:px-3 2xl:gap-1.5 2xl:px-4">
        {/* Left: Mobile Hamburger + Logo & Brand Name */}
        <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen((prev) => !prev)
              setNotifOpen(false)
            }}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50/70 text-[#0B2249] transition hover:border-blue-400 hover:bg-blue-100 md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-4.5 w-4.5" />
            ) : (
              <Menu className="h-4.5 w-4.5" />
            )}
          </button>

          <NavLink
            to="/"
            onClick={() => {
              setOpenDropdown(null)
              setMobileMenuOpen(false)
            }}
            className="group flex min-w-0 items-center gap-1.5 focus:outline-none sm:gap-2"
          >
            <div className="relative flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-blue-200 bg-[#061233] shadow-[0_4px_14px_-2px_rgba(37,99,235,0.35)] transition-transform duration-200 group-hover:scale-105 2xl:h-9 2xl:w-9">
              <img
                src="/QUANTAM%20CYBER%20SAFE.PNG"
                alt="QuantumCyberSafe Logo"
                className="h-full w-full scale-[1.4] object-cover object-[50%_20%]"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate font-display text-sm font-bold leading-none tracking-tight text-[#0B2249] sm:text-[0.75rem] 2xl:text-[0.925rem]">
                  QuantumCyberSafe
                </span>
                <LivePulseDot tone="gold" size="h-1.5 w-1.5" className="hidden 2xl:inline-flex" />
              </div>
              <p className="mt-0.5 hidden text-[9.5px] font-medium leading-none tracking-wide text-[#9D96FF] 2xl:block">
                Quantum Security Intelligence Platform
              </p>
            </div>
          </NavLink>
        </div>

        {/* Center: Desktop Full Horizontal Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden shrink-0 items-center gap-0 xl:flex 2xl:gap-0.5"
        >
          {renderNavItems(false)}
        </nav>

        {/* Right: Search Bar + Notification + Connectors + Settings + Login */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          {/* Search Bar (Tablet & Desktop) */}
          <div className="relative hidden w-32 md:block xl:w-18 2xl:w-24">
            <div className="group relative flex items-center">
              <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400 transition-colors group-focus-within:text-blue-600 2xl:left-3" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setSearchOpen(true)
                }}
                placeholder="Search..."
                aria-label="Global search across algorithms, assets, endpoints, and modules"
                className="h-8 w-full rounded-xl border border-blue-200 bg-[#F8FAFF] pl-7.5 pr-2 text-xs text-slate-900 placeholder-slate-400 transition-all focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 2xl:h-9 2xl:pl-8 2xl:pr-10"
              />
              <span className="pointer-events-none absolute right-2 hidden rounded border border-blue-200 bg-white px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-slate-500 2xl:inline-block">
                ⌘K
              </span>
            </div>

            {searchOpen && trimmed.length > 0 && (
              <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-blue-100 bg-white p-1.5 shadow-[0_18px_40px_-10px_rgba(30,58,138,0.2)]">
                {searchResults.length > 0 ? (
                  <ul className="max-h-80 divide-y divide-blue-50 overflow-y-auto">
                    {searchResults.map((res) => {
                      const Icon = res.icon
                      return (
                        <li key={res.key}>
                          <button
                            type="button"
                            onClick={() => {
                              navigate(res.path)
                              setSearchOpen(false)
                              setSearchQuery('')
                            }}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-blue-50"
                          >
                            <Icon className="h-4 w-4 shrink-0 text-blue-600" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate text-xs font-semibold text-slate-900">
                                  {res.title}
                                </span>
                                <span className="shrink-0 rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-blue-700">
                                  {res.badge}
                                </span>
                              </div>
                              <p className="mt-0.5 truncate text-[11px] text-slate-500">
                                {res.subtitle}
                              </p>
                            </div>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <div className="px-3 py-3 text-xs text-slate-500">
                    No matching assets, algorithms, endpoints, or modules for
                    &ldquo;{searchQuery}&rdquo;.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Notification Bell with Red Critical Badge */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev)
                setOpenDropdown(null)
              }}
              className="relative flex h-7.5 w-7.5 items-center justify-center rounded-xl border border-blue-200 bg-[#F8FAFF] text-[#0B2249] transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/25 2xl:h-9 2xl:w-9"
              aria-label={`Notifications (${unreadCount} critical alerts)`}
              aria-expanded={notifOpen}
            >
              <Bell className="h-3.5 w-3.5 2xl:h-4 2xl:w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-white bg-rose-600 px-1 text-[10px] font-bold leading-none text-white shadow-sm">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-[0_18px_40px_-10px_rgba(30,58,138,0.2)]">
                <div className="flex items-center justify-between border-b border-blue-100 bg-[#F8FAFF] px-4 py-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0B2249]">
                    Critical &amp; High Findings
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                      {unreadCount} Unread
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setReadAlertIds(alerts.map((a) => a.id))
                        }
                        className="text-[10.5px] font-semibold text-blue-600 hover:text-blue-800"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
                {alerts.length === 0 && (
                  <p className="px-4 py-6 text-center text-xs text-slate-500">
                    No critical or high findings in the latest scan.
                  </p>
                )}
                <ul className="divide-y divide-blue-50">
                  {alerts.map((item) => {
                    const isRead = readAlertIds.includes(item.id)
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectAlert(item)}
                          className={`w-full px-4 py-3 text-left transition hover:bg-blue-50/70 ${
                            isRead ? 'opacity-65' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                              <span>{item.title}</span>
                            </span>
                            <span className="shrink-0 text-[10px] text-slate-400">
                              {item.time}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                            {item.detail}
                          </p>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </div>

          {/* Connectors Shortcut (Far Right) */}
          <button
            type="button"
            onClick={() => {
              setOpenDropdown(null)
              setNotifOpen(false)
              navigate('/connectors')
            }}
            className="hidden h-7.5 w-7.5 items-center justify-center rounded-xl border border-blue-200 bg-[#F8FAFF] text-[#0B2249] transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/25 sm:flex 2xl:h-9 2xl:w-9"
            aria-label="Connectors & Integrations"
            title="Connectors & Integrations"
          >
            <Plug className="h-3.5 w-3.5 2xl:h-4 2xl:w-4" />
          </button>

          {/* Settings Shortcut (Far Right) */}
          <button
            type="button"
            onClick={() => {
              setOpenDropdown(null)
              setNotifOpen(false)
              navigate('/security-policies')
            }}
            className="hidden h-7.5 w-7.5 items-center justify-center rounded-xl border border-blue-200 bg-[#F8FAFF] text-[#0B2249] transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/25 sm:flex 2xl:h-9 2xl:w-9"
            aria-label="Security Policies & Settings"
            title="Security Policies & Settings"
          >
            <Settings className="h-3.5 w-3.5 2xl:h-4 2xl:w-4" />
          </button>

          {/* Sign Out Button */}
          <button
            type="button"
            onClick={() => {
              setOpenDropdown(null)
              setNotifOpen(false)
              logout()
              navigate('/login', { replace: true })
            }}
            title={user?.email ? `Signed in as ${user.email} — Click to sign out` : 'Sign Out'}
            aria-label="Sign out"
            className="hidden h-7.5 shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-[#E5A83C]/55 bg-[#E5A83C]/16 px-2 text-[0.625rem] font-bold text-[#F3C066] transition hover:bg-[#E5A83C] hover:text-[#040205] focus:outline-none focus:ring-2 focus:ring-[#E5A83C]/40 sm:inline-flex 2xl:h-9 2xl:px-2.5 2xl:text-[0.7rem]"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Tablet Compact Horizontal Navigation Bar (768px - 1279px) */}
      <nav
        aria-label="Compact Horizontal Navigation"
        className="hidden flex-wrap items-center justify-center gap-1 border-t border-blue-100 bg-[#F8FAFF]/95 px-4 py-1.5 md:flex xl:hidden"
      >
        {renderNavItems(true)}
      </nav>

      {/* Mobile Dropdown Navigation Drawer (<768px) */}
      {mobileMenuOpen && (
        <div className="border-t border-blue-100 bg-white px-4 py-3 shadow-2xl md:hidden">
          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setSearchOpen(true)
              }}
              placeholder="Search algorithms, assets..."
              className="h-9 w-full rounded-xl border border-blue-200 bg-[#F8FAFF] pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          {trimmed.length > 0 && searchResults.length > 0 && (
            <ul className="mb-3 divide-y divide-blue-50 rounded-xl border border-blue-100 bg-[#F8FAFF] p-1">
              {searchResults.slice(0, 4).map((res) => (
                <li key={`mob-${res.key}`}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(res.path)
                      setMobileMenuOpen(false)
                      setSearchQuery('')
                    }}
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-xs text-slate-800 hover:bg-blue-50"
                  >
                    <span className="truncate font-medium">{res.title}</span>
                    <span className="ml-2 text-[10px] font-semibold text-blue-600">
                      {res.badge}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="max-h-[65vh] space-y-1.5 overflow-y-auto">
            <NavLink
              to="/"
              end
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-[#0B2249] hover:bg-blue-50/70'
                }`
              }
            >
              Overview
            </NavLink>

            {DROPDOWN_SECTIONS.map((section) => {
              const expanded = mobileExpanded === section.id
              return (
                <div
                  key={`mob-sec-${section.id}`}
                  className="rounded-xl border border-blue-100 bg-[#F8FAFF]"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setMobileExpanded((prev) =>
                        prev === section.id ? null : section.id
                      )
                    }
                    className="flex w-full items-center justify-between px-3 py-2 text-xs font-semibold text-[#0B2249]"
                  >
                    <span>{section.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-blue-600 transition-transform ${
                        expanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {expanded && (
                    <ul className="space-y-0.5 border-t border-blue-100 bg-white p-1.5">
                      {section.items.map((item) => {
                        const Icon = item.icon
                        return (
                          <li key={`mob-item-${item.path}`}>
                            <NavLink
                              to={item.path}
                              onClick={() => setMobileMenuOpen(false)}
                              className={({ isActive }) =>
                                `flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs ${
                                  isActive
                                    ? 'bg-blue-50 font-semibold text-blue-700'
                                    : 'text-slate-700 hover:bg-blue-50/70'
                                }`
                              }
                            >
                              <Icon className="h-3.5 w-3.5 text-blue-600" />
                              <span>{item.title}</span>
                            </NavLink>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              )
            })}

            <NavLink
              to="/customer-feedback"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-[#0B2249] hover:bg-blue-50/70'
                }`
              }
            >
              Customer Feedback
            </NavLink>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false)
                logout()
                navigate('/login', { replace: true })
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E5A83C]/60 bg-[#E5A83C] px-3 py-2.5 text-xs font-bold text-[#040205]"
            >
              <LogOut className="h-3.5 w-3.5 text-[#040205]" />
              <span className="text-[#040205]">Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
