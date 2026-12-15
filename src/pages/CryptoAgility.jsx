import { useState } from 'react'
import {
  CheckCircle2,
  Cpu,
  RefreshCw,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react'
import { CountUpNumber, RevealSection, StaggerContainer, StaggerItem } from '../components/animations'
import { AGILITY_SIMULATION_SUPPORTED, cryptoAgilityApi } from '../api/crypto-agility.api'
import { useApi } from '../api/useApi'
import ActionNotice from '../components/ActionNotice'
import { apiStateView } from '../components/apiState'
import CryptoAgilityOverview from '../components/widgets/CryptoAgilityOverview'

const POLICY_PROFILES = [
  {
    id: 'hybrid',
    label: 'Hybrid PQC (X25519 + ML-KEM-768)',
    description:
      'Enforces hybrid classical + post-quantum key encapsulation across agile providers with seamless fallback.',
    compliance: 'NIST IR 8547 Recommended',
  },
  {
    id: 'pure-pqc',
    label: 'Pure NIST PQC (FIPS 203 / 204)',
    description:
      'Strict post-quantum only policy rejecting classical RSA and ECDSA primitives at runtime.',
    compliance: 'NSA CNSA 2.0 Target',
  },
  {
    id: 'classical',
    label: 'Classical Transitional',
    description:
      'Legacy compatibility mode using X25519 / ECDSA P-256 while HSM driver upgrades complete.',
    compliance: 'Deprecation Scheduled',
  },
]

export default function CryptoAgility() {
  return AGILITY_SIMULATION_SUPPORTED ? <CryptoAgilitySample /> : <CryptoAgilityOverview />
}

/** Demo mode only: sample systems and simulated hot-swaps from the in-browser sample backend. */
function CryptoAgilitySample() {
  const [selectedProfile, setSelectedProfile] = useState('hybrid')
  const [swapApplied, setSwapApplied] = useState(false)
  const [simulating, setSimulating] = useState(false)
  const [notice, setNotice] = useState(null)

  const systemState = useApi(() => cryptoAgilityApi.listSystems({ page_size: 100 }), [])
  const systems = systemState.data?.items || []

  const currentProfile =
    POLICY_PROFILES.find((p) => p.id === selectedProfile) ??
    POLICY_PROFILES[0]

  const averageScore = systems.length
    ? Math.round(systems.reduce((sum, s) => sum + s.agilityScore, 0) / systems.length)
    : 0

  async function handleSimulate() {
    if (simulating) return
    setSimulating(true)
    setNotice(null)
    try {
      const res = await cryptoAgilityApi.simulateProfileSwap(selectedProfile)
      setSwapApplied(true)
      setNotice({
        kind: 'ok',
        text: res.total
          ? `Dry run complete: ${res.compatible} of ${res.total} systems can hot-swap to this profile.`
          : 'Dry run complete.',
      })
    } catch (err) {
      setNotice({ kind: 'error', text: `Simulation failed: ${err.message}` })
    } finally {
      setSimulating(false)
    }
  }

  const stateView = apiStateView(systemState, {
    title: 'crypto agility systems',
    isEmpty: (d) => !d?.items?.length,
    emptyText: 'No systems have reported crypto-agility telemetry yet.',
    compact: true,
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
            <span>Protection</span>
            <span className="h-1 w-1 rounded-full bg-blue-600" />
            <span>Runtime Algorithm Abstraction</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
              <RefreshCw className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2249] sm:text-3xl">
              Crypto Agility
            </h1>
          </div>
          <p className="max-w-2xl text-sm text-slate-600">
            Measure runtime cryptographic abstraction readiness and simulate
            zero-downtime policy swaps across gateways, KMS, and CI/CD pipelines.
          </p>
        </div>

        <div className="QuantumCyberSafe-card rounded-2xl px-5 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Enterprise Agility Score
          </p>
          <p className="font-display text-2xl font-bold text-[#E5A83C]">
            <CountUpNumber value={averageScore} />/100
          </p>
        </div>
      </div>

      <ActionNotice notice={notice} />

      {/* Policy Profile Switcher */}
      <RevealSection as="div" className="QuantumCyberSafe-card rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-3 border-b border-blue-100 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-blue-600" />
            <h2 className="font-display text-base font-bold text-[#0B2249]">
              Active Cryptographic Policy Profile
            </h2>
          </div>

          <button
            type="button"
            onClick={handleSimulate}
            disabled={simulating}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-sky-600"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>
              {simulating ? 'Simulating…' : swapApplied ? 'Hot-Swap Simulated ✓' : 'Simulate Policy Hot-Swap'}
            </span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {POLICY_PROFILES.map((profile) => {
            const active = profile.id === selectedProfile
            return (
              <button
                key={profile.id}
                type="button"
                onClick={() => {
                  setSelectedProfile(profile.id)
                  setSwapApplied(false)
                }}
                className={`rounded-xl border p-4 text-left transition ${
                  active
                    ? 'border-blue-500 bg-blue-50/70 shadow-sm'
                    : 'border-blue-100 bg-[#F8FAFF] hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0B2249]">
                    {profile.label}
                  </span>
                  {active && (
                    <span className="h-2 w-2 rounded-full bg-blue-600" />
                  )}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {profile.description}
                </p>
                <span className="mt-3 inline-block rounded-full border border-blue-200 bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-blue-700">
                  {profile.compliance}
                </span>
              </button>
            )
          })}
        </div>

        {swapApplied && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Simulated hot-swap to <strong>{currentProfile.label}</strong>{' '}
              succeeded across 3 of 4 runtime systems (HSM requires firmware
              maintenance window).
            </span>
          </div>
        )}
      </RevealSection>

      {/* Systems Agility Matrix */}
      <RevealSection as="div" className="QuantumCyberSafe-card rounded-2xl p-6">
        <div className="flex items-center gap-2 border-b border-blue-100 pb-4">
          <Cpu className="h-4 w-4 text-blue-600" />
          <h2 className="font-display text-base font-bold text-[#0B2249]">
            Subsystem Abstraction &amp; Hot-Swap Readiness
          </h2>
        </div>

        {stateView ? <div className="mt-4">{stateView}</div> : (
          <StaggerContainer className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {systems.map((sys) => (
              <StaggerItem
                key={sys.id}
                className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#0B2249]">
                      {sys.system}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {sys.layer} &bull; {sys.abstraction}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${
                      sys.hotSwapReady
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-rose-200 bg-rose-50 text-rose-700'
                    }`}
                  >
                    {sys.hotSwapReady ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <ShieldAlert className="h-3 w-3" />
                    )}
                    {sys.hotSwapReady ? 'Hot-Swap Ready' : 'Maintenance Req.'}
                  </span>
                </div>

                <div className="mt-3">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-500">Agility Index</span>
                    <span className="font-mono font-bold text-blue-700">
                      {sys.agilityScore}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-blue-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-500"
                      style={{ width: `${sys.agilityScore}%` }}
                    />
                  </div>
                </div>

                <p className="mt-3 font-mono text-[11px] font-medium text-slate-700">
                  Active: {sys.activeProfile}
                </p>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </RevealSection>
    </div>
  )
}
