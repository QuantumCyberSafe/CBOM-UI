import { useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Eye,
  EyeOff,
  Lock,
  User,
} from 'lucide-react'
import { useAuth } from '../context/useAuth'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, login } = useAuth()
  const usernameInputRef = useRef(null)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [forgotNotice, setForgotNotice] = useState(false)
  const [reportPrompt, setReportPrompt] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [loginError, setLoginError] = useState('')

  const redirectTo =
    location.state?.from && location.state.from !== '/login'
      ? location.state.from
      : '/'

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  async function handleLoginSubmit(e) {
    e.preventDefault()
    const cleanUser = username.trim()
    if (!cleanUser || !password || submitting) return

    setSubmitting(true)
    setLoginError('')
    try {
      await login({
        email: cleanUser,
        password,
        method: 'QuantumCyberSafe Credentials',
        rememberDevice: true,
      })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      // Never sign in without a backend-issued token: show why the login failed instead.
      setLoginError(err?.message || 'Sign-in failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleReadinessCta() {
    setReportPrompt(true)
    setForgotNotice(false)
    usernameInputRef.current?.focus()
  }

  function handleFillDemo() {
    setUsername('analyst@quantumcybersafe.com')
    setPassword('QuantumSafe#2026')
    setForgotNotice(false)
  }

  return (
    <div className="relative grid min-h-screen w-full grid-cols-1 overflow-x-hidden bg-[#030512] text-slate-100 lg:grid-cols-2">
      {/* ================================================================
          FULL-SCREEN BACKGROUND VIDEO LAYER
         ================================================================ */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <video
          className="h-full w-full object-cover"
          src="/login-bg.mp4"
          poster="/QUANTAM%20CYBER%20SAFE.PNG"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
        />
        {/* Readability Scrim Over Video */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#020617]/60 via-[#04071A]/48 to-[#070316]/68" />
      </div>

      {/* ================================================================
          LEFT HALF: Brand Showcase Over Full-Screen Video
         ================================================================ */}
      <section
        aria-label="QuantumCyberSafe Brand Showcase"
        className="relative z-10 flex min-h-[460px] flex-col items-center justify-center overflow-hidden border-b border-[#4B43E9]/25 px-6 py-12 sm:px-12 lg:min-h-screen lg:border-b-0 lg:border-r lg:border-[#38BDF8]/15"
      >
        {/* Ambient Cyan & Violet Glows */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="animate-aura-pulse absolute left-1/2 top-[34%] h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#38BDF8]/15 blur-[120px]" />
          <div className="absolute left-1/3 top-[46%] h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6366F1]/18 blur-[130px]" />

          {/* Network Constellation Lines & Flowing Quantum Wave SVG */}
          <svg
            className="animate-wave-drift absolute inset-0 h-full w-full opacity-45"
            viewBox="0 0 800 900"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="loginWaveCyan" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.06" />
                <stop offset="50%" stopColor="#22D3EE" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#818CF8" stopOpacity="0.12" />
              </linearGradient>
              <linearGradient id="loginWaveViolet" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6366F1" stopOpacity="0.05" />
                <stop offset="50%" stopColor="#A855F7" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.15" />
              </linearGradient>
            </defs>

            {/* Constellation Mesh Top-Right & Bottom-Left */}
            <g stroke="#38BDF8" strokeOpacity="0.22" strokeWidth="1">
              <line x1="560" y1="70" x2="670" y2="140" />
              <line x1="670" y1="140" x2="740" y2="75" />
              <line x1="670" y1="140" x2="635" y2="235" />
              <line x1="635" y1="235" x2="755" y2="220" />
              <line x1="48" y1="670" x2="140" y2="745" />
              <line x1="140" y1="745" x2="90" y2="835" />
              <line x1="140" y1="745" x2="245" y2="795" />
              <line x1="140" y1="745" x2="195" y2="650" />
            </g>
            <g fill="#38BDF8" fillOpacity="0.65">
              <circle cx="560" cy="70" r="2.8" />
              <circle cx="670" cy="140" r="3.5" />
              <circle cx="740" cy="75" r="2.2" />
              <circle cx="635" cy="235" r="2.8" />
              <circle cx="755" cy="220" r="2.2" />
              <circle cx="48" cy="670" r="2.5" />
              <circle cx="140" cy="745" r="3.6" />
              <circle cx="90" cy="835" r="2.2" />
              <circle cx="245" cy="795" r="2.6" />
              <circle cx="195" cy="650" r="2.4" />
            </g>

            {/* Flowing Quantum Wave Ribbons Behind Shield */}
            <path
              d="M-40,395 C120,315 270,455 430,365 C580,280 700,400 840,320"
              fill="none"
              stroke="url(#loginWaveCyan)"
              strokeWidth="2.2"
            />
            <path
              d="M-40,420 C140,340 285,485 450,390 C610,300 715,430 840,348"
              fill="none"
              stroke="url(#loginWaveViolet)"
              strokeWidth="1.8"
            />
            <path
              d="M-40,445 C115,380 295,495 470,412 C635,335 725,445 840,375"
              fill="none"
              stroke="url(#loginWaveCyan)"
              strokeWidth="1.2"
              strokeDasharray="4 6"
            />
          </svg>
        </div>

        {/* Centered Shield Emblem + Headline + Golden-Glow Report Pill CTA */}
        <div className="relative z-10 flex max-w-lg flex-col items-center text-center">
          {/* Glowing Company Shield Logo (Seamlessly Masked Floating Shield) */}
          <div className="animate-float-slow relative mb-7 flex h-48 w-48 items-center justify-center sm:h-56 sm:w-56">
            <div className="pointer-events-none absolute -inset-4 rounded-full bg-gradient-to-br from-[#22D3EE]/35 via-[#4B43E9]/35 to-[#A855F7]/35 blur-2xl" />
            <div
              className="relative h-full w-full overflow-hidden drop-shadow-[0_0_28px_rgba(34,211,238,0.5)]"
              style={{
                maskImage: 'radial-gradient(ellipse 68% 66% at 50% 44%, black 52%, transparent 94%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 68% 66% at 50% 44%, black 52%, transparent 94%)',
              }}
            >
              <img
                src="/QUANTAM%20CYBER%20SAFE.PNG"
                alt="QuantumCyberSafe Shield Logo"
                className="h-full w-full scale-[1.48] object-cover object-[50%_14%]"
              />
            </div>
          </div>

          <h1 className="font-display text-3xl font-extrabold leading-[1.14] tracking-tight text-white sm:text-4xl xl:text-[42px]">
            <span>Secure Today. </span>
            <span className="bg-gradient-to-r from-[#22D3EE] via-[#60A5FA] to-[#A855F7] bg-clip-text text-transparent">
              Quantum-Ready
            </span>
            <span className="block">for Tomorrow.</span>
          </h1>

          <p className="mt-3 text-sm font-medium text-slate-300 sm:text-base">
            Quantum Security Intelligence Platform
          </p>

          <button
            type="button"
            onClick={handleReadinessCta}
            className="group relative mt-7 inline-flex items-center gap-2 overflow-hidden rounded-full border border-[#E5A83C]/70 bg-gradient-to-r from-[#D99B38]/90 via-[#4C5897]/80 to-[#2EB6C9]/85 px-6 py-2.5 text-xs font-semibold text-white shadow-[0_0_28px_-4px_rgba(229,168,60,0.5)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_36px_-2px_rgba(56,189,248,0.65)] sm:text-sm"
          >
            <span
              aria-hidden="true"
              className="cbom-cta-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent"
            />
            <span className="relative">Get Your Quantum Readiness Report</span>
            <ArrowRight className="relative h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </section>

      {/* ================================================================
          RIGHT HALF: Frosted Glass Login Card + Bottom Legal Line
         ================================================================ */}
      <section
        aria-label="Account Sign In"
        className="relative z-10 flex flex-col justify-between overflow-hidden px-5 py-10 sm:px-10 lg:min-h-screen"
      >
        {/* Subtle Ambient Glows Behind Glass Login Card */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4B43E9]/16 blur-[135px]" />
          <div className="absolute left-[42%] top-[44%] h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#22D3EE]/10 blur-[110px]" />
        </div>

        {/* Vertical centering spacer */}
        <div aria-hidden="true" className="hidden lg:block" />

        {/* Centered Frosted Login Card */}
        <div className="relative z-10 mx-auto my-auto w-full max-w-[445px]">
          <div className="relative overflow-hidden rounded-2xl border border-[#6366F1]/45 bg-[#0C1026]/68 p-7 shadow-[0_26px_70px_-14px_rgba(0,0,0,0.85),0_0_45px_-12px_rgba(56,189,248,0.28),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl sm:p-8">
            {/* Subtle Cyan Left & Violet Right Vertical Edge Lights */}
            <div className="pointer-events-none absolute inset-y-4 left-0 w-px bg-gradient-to-b from-transparent via-[#22D3EE]/70 to-transparent" />
            <div className="pointer-events-none absolute inset-y-4 right-0 w-px bg-gradient-to-b from-transparent via-[#A855F7]/70 to-transparent" />

            {/* Card Brand Header */}
            <div className="flex flex-col items-center text-center">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#22D3EE]/50 bg-[#05103A] shadow-[0_0_18px_-2px_rgba(34,211,238,0.5)]">
                  <img
                    src="/QUANTAM%20CYBER%20SAFE.PNG"
                    alt="QuantumCyberSafe Company Logo"
                    className="h-full w-full scale-[1.4] object-cover object-[50%_20%]"
                  />
                </div>
                <span className="font-display text-lg font-bold tracking-tight">
                  <span className="text-white">QuantumCyber</span>
                  <span className="bg-gradient-to-r from-[#22D3EE] to-[#38BDF8] bg-clip-text text-transparent">
                    Safe
                  </span>
                </span>
              </div>
              <p className="mt-1.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.22em] text-slate-400">
                QUANTUM SECURITY INTELLIGENCE PLATFORM
              </p>

              <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-white">
                Welcome back
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Sign in to your secure account
              </p>
            </div>

            {reportPrompt && (
              <div className="animate-pop-up mt-4 flex items-center justify-between gap-2 rounded-xl border border-[#E5A83C]/45 bg-[#E5A83C]/12 px-3.5 py-2 text-[11px] text-[#F3C066]">
                <span>Sign in below to view your Quantum Readiness Report.</span>
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="shrink-0 rounded-md bg-[#E5A83C] px-2 py-0.5 font-bold text-[#040205] transition hover:brightness-105"
                >
                  Demo Fill
                </button>
              </div>
            )}

            {/* Login Form: Horizontal Username & Password Rows */}
            <form onSubmit={handleLoginSubmit} className="mt-7 space-y-4">
              {/* Username Row */}
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                <label
                  htmlFor="login-username"
                  className="w-20 shrink-0 text-xs font-medium text-slate-300"
                >
                  Username
                </label>
                <div className="relative flex-1">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    ref={usernameInputRef}
                    id="login-username"
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username"
                    className="w-full rounded-xl border border-[#6366F1]/45 bg-[#1B213F]/75 py-2.5 pl-9 pr-3 text-xs text-white placeholder-slate-400 transition focus:border-[#22D3EE] focus:outline-none focus:ring-2 focus:ring-[#22D3EE]/30 sm:text-sm"
                  />
                </div>
              </div>

              {/* Password Row */}
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                <label
                  htmlFor="login-password"
                  className="w-20 shrink-0 text-xs font-medium text-slate-300"
                >
                  Password
                </label>
                <div className="relative flex-1">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#38BDF8]" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full rounded-xl border border-[#22D3EE]/70 bg-[#1B213F]/75 py-2.5 pl-9 pr-24 text-xs text-white placeholder-slate-400 shadow-[0_0_16px_-4px_rgba(34,211,238,0.45)] transition focus:border-[#22D3EE] focus:outline-none focus:ring-2 focus:ring-[#22D3EE]/35 sm:text-sm"
                  />
                  <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setForgotNotice((prev) => !prev)}
                      className="text-[11px] font-medium text-slate-300 transition hover:text-[#22D3EE]"
                    >
                      Forgot?
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="rounded p-0.5 text-slate-300 transition hover:text-white"
                    >
                      {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {forgotNotice && (
                <div className="animate-pop-up rounded-xl border border-[#6366F1]/40 bg-[#181D3B]/90 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-300">
                  Contact your Security Administrator or use{' '}
                  <button
                    type="button"
                    onClick={handleFillDemo}
                    className="font-semibold text-[#22D3EE] underline hover:text-white"
                  >
                    demo credentials
                  </button>{' '}
                  to explore the platform.
                </div>
              )}

              {loginError && (
                <div
                  role="alert"
                  className="animate-pop-up rounded-xl border border-rose-400/40 bg-rose-950/60 px-3.5 py-2.5 text-[11px] leading-relaxed text-rose-200"
                >
                  {loginError}
                </div>
              )}

              {/* Action Buttons Row: Login -> | Contact Us ↗ */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="group relative inline-flex items-center justify-center gap-1.5 overflow-hidden rounded-xl bg-gradient-to-r from-[#8B5CF6] via-[#4F46E5] to-[#22D3EE] px-4 py-2.5 text-xs font-bold text-white shadow-[0_10px_26px_-6px_rgba(56,189,248,0.5)] transition hover:-translate-y-0.5 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[#22D3EE]/45 disabled:opacity-75 sm:text-sm"
                >
                  <span
                    aria-hidden="true"
                    className="cbom-cta-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  />
                  <span className="relative">{submitting ? 'Signing in...' : 'Login'}</span>
                  <ArrowRight className="relative h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </button>

                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#8B5CF6]/65 bg-[#0C0E20]/80 px-4 py-2.5 text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:border-[#22D3EE]/80 hover:bg-[#171A38] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/40 sm:text-sm"
                >
                  <span>Contact Us</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </form>
          </div>
        </div>

        {/* Bottom Copyright Line */}
        <footer className="relative z-10 mt-8 text-center text-[10.5px] text-slate-400">
          &copy; 2026 QuantumCyberSafe. All rights reserved. &bull; Protected by NIST FIPS 203/204 Post-Quantum Algorithms.
        </footer>
      </section>
    </div>
  )
}
