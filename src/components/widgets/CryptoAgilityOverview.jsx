import { Cpu, KeyRound, Layers, RefreshCw, ShieldCheck, Waypoints } from 'lucide-react'
import { cryptoAgilityApi } from '../../api/crypto-agility.api'
import { formatDateTime, titleCase } from '../../api/format'
import { providerName } from '../../api/analytics'
import { useApi } from '../../api/useApi'
import { CountUpNumber, RevealSection } from '../animations'
import { scanStateView } from '../scanState'

const pct = (v) => (typeof v === 'number' ? `${v}%` : '—')

/**
 * Crypto agility indicators from GET /crypto-agility/overview (latest completed scan). Every value is a count or
 * a share of observed assets; there is no composite agility score.
 */
export default function CryptoAgilityOverview() {
  const state = useApi(async () => {
    const res = await cryptoAgilityApi.overview()
    // scanStateView treats a missing overview.kpis as "no completed scan yet"
    return { overview: { kpis: res?.indicators ? true : null }, agility: res }
  }, [])
  const stateView = scanStateView(state)

  const a = state.data?.agility
  const ind = a?.indicators
  const dist = a?.algorithm_distribution

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
          <span>Protection</span>
          <span className="h-1 w-1 rounded-full bg-blue-600" />
          <span>Cryptographic Agility Indicators</span>
        </div>
        <div className="flex items-center gap-3 pt-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
            <RefreshCw className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2249] sm:text-3xl">Crypto Agility</h1>
        </div>
        <p className="max-w-2xl text-sm text-slate-600">
          {a?.scan
            ? <>Indicators from scan <span className="font-semibold text-[#0B2249]">{a.scan.name || a.scan.id}</span> ({formatDateTime(a.scan.finished_at)}). Counts of observed assets only — no composite score.</>
            : 'Indicators of how readily your cryptography can be replaced, measured from your latest completed scan.'}
        </p>
      </div>

      {stateView || (
        <>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {[
              { label: 'Assets observed', value: a.total_assets, sub: `${dist?.distinct_algorithms ?? 0} distinct algorithms`, icon: Layers },
              {
                label: 'Post-quantum assets',
                value: ind.post_quantum_assets,
                sub: `${pct(ind.post_quantum_assets_pct)} of assets`,
                icon: ShieldCheck,
              },
              { label: 'Quantum-vulnerable assets', value: ind.quantum_vulnerable_assets, sub: 'need a PQC replacement', icon: Cpu },
              {
                label: 'TLS endpoints',
                value: ind.tls.endpoints,
                sub: `${ind.tls.post_quantum_key_exchange} with PQ key exchange`,
                icon: Waypoints,
              },
            ].map((k) => (
              <div key={k.label} className="QuantumCyberSafe-card rounded-2xl p-4">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>{k.label}</span>
                  <k.icon className="h-4 w-4 text-blue-600" />
                </div>
                <p className="mt-2 font-display text-2xl font-bold text-[#0B2249]">
                  <CountUpNumber value={k.value ?? 0} />
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">{k.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <RevealSection as="div" className="QuantumCyberSafe-card space-y-3 rounded-2xl p-5">
              <div className="flex items-center gap-2 border-b border-blue-100 pb-3">
                <Waypoints className="h-4 w-4 text-blue-600" />
                <h2 className="font-display text-base font-bold text-[#0B2249]">TLS agility</h2>
              </div>
              {[
                ['Accepting TLS 1.3', ind.tls.accepting_tls13, ind.tls.accepting_tls13_pct],
                ['Accepting deprecated versions', ind.tls.accepting_deprecated_versions, ind.tls.accepting_deprecated_versions_pct],
                ['Post-quantum key exchange', ind.tls.post_quantum_key_exchange, ind.tls.post_quantum_key_exchange_pct],
              ].map(([label, n, p]) => (
                <div key={label} className="flex justify-between text-xs">
                  <span className="text-slate-600">{label}</span>
                  <span className="font-mono font-semibold text-[#0B2249]">
                    {n} / {ind.tls.endpoints} ({pct(p)})
                  </span>
                </div>
              ))}
            </RevealSection>

            <RevealSection as="div" className="QuantumCyberSafe-card space-y-3 rounded-2xl p-5">
              <div className="flex items-center gap-2 border-b border-blue-100 pb-3">
                <KeyRound className="h-4 w-4 text-blue-600" />
                <h2 className="font-display text-base font-bold text-[#0B2249]">Key rotation</h2>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">Keys with rotation enabled</span>
                <span className="font-mono font-semibold text-[#0B2249]">
                  {ind.keys.rotation_enabled} / {ind.keys.keys} ({pct(ind.keys.rotation_enabled_pct)})
                </span>
              </div>
              {Object.entries(ind.keys.rotation_status || {}).map(([status, n]) => (
                <div key={status} className="flex justify-between text-xs">
                  <span className="text-slate-500">{titleCase(status)}</span>
                  <span className="font-mono text-slate-700">{n}</span>
                </div>
              ))}
            </RevealSection>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <RevealSection as="div" className="QuantumCyberSafe-card rounded-2xl p-5">
              <h2 className="border-b border-blue-100 pb-3 font-display text-base font-bold text-[#0B2249]">
                Most common algorithms
              </h2>
              <table className="mt-3 w-full text-left text-xs">
                <thead className="text-[10.5px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-1.5">Algorithm</th>
                    <th className="py-1.5">Quantum classification</th>
                    <th className="py-1.5 text-right">Assets</th>
                  </tr>
                </thead>
                <tbody>
                  {(dist?.top_algorithms || []).map((row) => (
                    <tr key={`${row.algorithm}-${row.quantum_classification}`} className="border-t border-blue-50">
                      <td className="py-1.5 font-mono text-[#0B2249]">{row.algorithm}</td>
                      <td className="py-1.5 text-slate-600">{titleCase(row.quantum_classification)}</td>
                      <td className="py-1.5 text-right font-mono">{row.assets}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </RevealSection>

            <RevealSection as="div" className="QuantumCyberSafe-card rounded-2xl p-5">
              <h2 className="border-b border-blue-100 pb-3 font-display text-base font-bold text-[#0B2249]">By provider</h2>
              <table className="mt-3 w-full text-left text-xs">
                <thead className="text-[10.5px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-1.5">Provider</th>
                    <th className="py-1.5 text-right">Assets</th>
                    <th className="py-1.5 text-right">Quantum-vulnerable</th>
                    <th className="py-1.5 text-right">Post-quantum</th>
                  </tr>
                </thead>
                <tbody>
                  {(a.by_provider || []).map((row) => (
                    <tr key={row.provider} className="border-t border-blue-50">
                      <td className="py-1.5 text-[#0B2249]">{providerName(row.provider)}</td>
                      <td className="py-1.5 text-right font-mono">{row.assets}</td>
                      <td className="py-1.5 text-right font-mono text-rose-600">{row.quantum_vulnerable}</td>
                      <td className="py-1.5 text-right font-mono text-emerald-600">{row.post_quantum}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </RevealSection>
          </div>
        </>
      )}
    </div>
  )
}
