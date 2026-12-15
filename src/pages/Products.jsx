import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Award,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FileLock2,
  FileSignature,
  GraduationCap,
  KeyRound,
  Layers,
  Lock,
  Plane,
  Radar,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Truck,
} from 'lucide-react'
import {
  CountUpNumber,
  LivePulseDot,
  RevealSection,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
  TactileLink,
} from '../components/animations'

const PRODUCTS = [
  {
    num: '01',
    title: 'Quantum Operations SOC',
    icon: Shield,
    description:
      'A unified Security Operations Center console for quantum-safe visibility — SBOM assets, CBOM, scan engines, and risk all in one operator-grade workflow aligned to existing SOC practices.',
    tags: ['SBOM', 'CBOM', 'Unified Console', 'SOC-Aligned'],
    route: '/',
  },
  {
    num: '02',
    title: 'Cyber AI Threat Modeler & Fixer (PQC)',
    icon: ShieldAlert,
    description:
      'Live posture monitoring across your PKI estate — certificates, firewalls, and agent decisions. Flags Shor-vulnerable certificates and recommends hybrid ML-KEM + ML-DSA migration paths, with keys generated and stored inside an HSM root of trust.',
    metrics: [
      { value: '8', label: 'Shor-vulnerable certs' },
      { value: '12', label: 'Certs inventoried' },
      { value: '11', label: 'Pending agent decisions' },
    ],
    tags: ['HSM Root of Trust', 'Hybrid X25519+ML-KEM', 'ML-DSA'],
    route: '/pqc-migration-center',
  },
  {
    num: '03',
    title: 'Quantum PKI & CLM Shield',
    icon: ShieldCheck,
    description:
      'High-assurance certificate lifecycle management paired with quantum threat intelligence — covering cert lifecycle, firewall auditing, a quantum sandbox, and multi-agent governance, risk, and compliance.',
    metrics: [
      { value: '67', label: 'Active certificates' },
      { value: '3 Open', label: 'Firewall exposure' },
      { value: 'FIPS 140-2 L3', label: 'HSM cryptoprovider' },
    ],
    tags: ['Cert Lifecycle', 'Firewall Auditor', 'Quantum Sandbox', 'Multi-Agent GRC'],
    route: '/cbom-inventory',
  },
  {
    num: '04',
    title: 'Quantum FileSafe',
    icon: FileLock2,
    description:
      'Quantum-resistant file protection for enterprises — secure storage, encryption, and compliance-ready controls so sensitive files stay protected through the post-quantum transition.',
    tags: ['Quantum-Safe Storage', 'Enterprise Encryption', 'Compliance-Ready'],
    route: '/crypto-agility',
  },
  {
    num: '05',
    title: 'Quantum Signature',
    icon: FileSignature,
    description:
      'Quantum-safe digital signing for documents and transactions, built on NIST PQC signature algorithms — keeping signed records verifiable long after classical signatures become breakable.',
    tags: ['PQC Signing', 'Document Integrity', 'Long-Term Verifiability'],
    route: '/nist-compliance',
  },
  {
    num: '06',
    title: 'Quantum Security Posture Overview',
    icon: Activity,
    description:
      "A console-level threat detector that scores your organization's quantum readiness at a glance — surfacing legacy assets, active threat alerts, and PQC-ready systems alongside live compliance tracking.",
    metrics: [
      { value: '75%', label: 'Safety score' },
      { value: '3', label: 'Threat alerts' },
      { value: '85%', label: 'Compliance score' },
    ],
    tags: ['Threat Detector', 'Legacy Asset Tracking', 'Compliance Scoring'],
    route: '/',
  },
  {
    num: '07',
    title: 'Quantum Suite',
    icon: Layers,
    description:
      'The complete toolkit in one bundle — Quantum Key Generator, Quantum Document Signature, and Forged Document Detector — for teams that want end-to-end quantum-safe document and key operations.',
    tags: ['Key Generator', 'Document Signature', 'Forged Doc Detector'],
    route: '/request-demo',
  },
  {
    num: '08',
    title: 'Quantum Key Exchange',
    icon: KeyRound,
    description:
      'Next-generation secure communication using quantum-resistant key management. Ultra-secure infrastructure for classified and enterprise environments.',
    tags: ['QKD', 'Key Management', 'Post-Quantum', 'NIST PQC'],
    route: '/tls-scanner',
  },
  {
    num: '09',
    title: 'Quantum Hardware',
    icon: Cpu,
    description:
      'Room-temperature quantum systems with scalable architecture and enterprise deployment. Bridging the gap between classical and quantum computing today.',
    tags: ['Room Temperature', 'Scalable', 'Enterprise', 'On-Premise'],
    route: '/request-demo',
  },
  {
    num: '10',
    title: 'Quantum Sensing',
    icon: Radar,
    description:
      'High-precision sensing platforms for industrial, scientific, and defense applications. Measuring the world at quantum resolution with unmatched accuracy.',
    tags: ['High Precision', 'Industrial', 'Defense', 'Scientific'],
    route: '/request-demo',
  },
  {
    num: '11',
    title: 'Quantum P&C Insurance Profit Optimization',
    icon: Award,
    description:
      'Quantum-assisted optimization for property & casualty insurance decisions — maximizing expected profit while respecting underwriting, risk, capital, coverage, regulatory, and business constraints.',
    tags: [
      'Profit Maximization',
      'Underwriting Rules',
      'Risk Constraints',
      'Capital Limits',
      'Coverage Rules',
      'Regulatory Rules',
    ],
    route: '/request-demo',
  },
  {
    num: '12',
    title: 'Quantum Logistics Supply Chain Route Optimization',
    icon: Truck,
    description:
      'Quantum-assisted logistics and supply chain route optimization that identifies efficient delivery paths while considering vehicle capacity, delivery time windows, depot locations, distance, priority stops, driver hours, and operational constraints.',
    tags: [
      'Shortest Route',
      'Vehicle Capacity',
      'Time Windows',
      'Multi-Vehicle',
      'Distance & Cost',
      'Priority Stops',
      'Driver Hours',
    ],
    route: '/request-demo',
  },
  {
    num: '13',
    title: 'Aerospace & Defense Quantum Optimization Simulation Platform',
    icon: Plane,
    description:
      'Quantum-powered simulation and optimization for complex aerospace and defense systems, enabling high-dimensional design exploration, mission planning, trajectory optimization, and multi-constraint decision-making within existing engineering workflows.',
    tags: [
      'Mission Planning',
      'Trajectory Optimization',
      'Design Space Exploration',
      'Multi-Constraint Optimization',
      'High-Dimensional Analysis',
      'Resource Optimization',
    ],
    route: '/request-demo',
  },
  {
    num: '14',
    title: 'Certified Quantum Training Institute',
    icon: GraduationCap,
    description:
      'A flexible quantum training program designed for working professionals to build quantum skills without interrupting their careers and prepare for emerging opportunities in the quantum workforce.',
    metrics: [
      { value: '1 Year', label: 'Structured Training' },
      { value: 'Flexible', label: 'Weekend & Evening Classes' },
      { value: 'Career', label: 'Quantum Workforce' },
    ],
    tags: [
      '1 Quantum Computing',
      '2 Quantum Networking',
      '3 Quantum Sensing',
      '4 Quantum Applications',
      '5 Quantum Control',
      '6 Quantum Hardware',
    ],
    extraNote:
      'Building the Quantum Workforce — McKinsey research highlights a significant quantum talent gap, with only one qualified quantum candidate available for every three quantum job openings.',
    route: '/contact',
  },
]

const FOUR_STEPS = [
  {
    step: '1',
    title: 'Connect',
    detail: 'Link your repositories, cloud accounts, and HSMs in minutes. No agents required.',
  },
  {
    step: '2',
    title: 'Scan',
    detail: 'Quantum Cyber Safe inventories every cryptographic asset across code, infrastructure, and dependencies.',
  },
  {
    step: '3',
    title: 'Migrate',
    detail: 'Follow prioritized, NIST-aligned migration paths with hybrid fallback throughout the transition.',
  },
  {
    step: '4',
    title: 'Monitor',
    detail: 'Continuous runtime monitoring catches regressions and downgrade attacks as they happen.',
  },
]

const ENGINE_FEATURES = [
  {
    title: 'PQC Algorithms',
    detail: 'The QCSafe Quantum Engine — NIST-standardized ML-KEM, ML-DSA, SLH-DSA and more, hardware-accelerated.',
  },
  {
    title: 'Zero-Trust Security',
    detail: 'Continuous verification with no implicit trust, ever — every request authenticated and authorized.',
  },
  {
    title: 'Encrypted Cloud Vault',
    detail: 'Quantum-Cyber-safe storage for files and sensitive data, encrypted at rest and in transit.',
  },
  {
    title: 'End-to-End Encryption',
    detail: 'Absolute E2EE for messaging, communications, and file transfer across the enterprise.',
  },
  {
    title: 'PQC-Powered MFA',
    detail: 'Multi-factor authentication driven by quantum-cyber-safe keys — phishing- and quantum-resistant.',
  },
  {
    title: 'Global Compliance',
    detail: 'UK GDPR · ISO 27001 · NIST PQC · NSA/CISA-ready out of the box.',
  },
]

const ARCHITECTURE_LAYERS = [
  { layer: 'Layer 5', name: 'QCSafe Client Interface Engine' },
  { layer: 'Layer 4', name: 'QCSafe Connectivity Engine' },
  { layer: 'Layer 3', name: 'QCSafe Business Engine' },
  { layer: 'Layer 2', name: 'QCSafe Post-Quantum Crypto Engine' },
  { layer: 'Layer 1', name: 'QCSafe Data Persistence Engine' },
]

export default function Products() {
  return (
    <div className="space-y-10">
      {/* 1. Hero */}
      <section className="QuantumCyberSafe-card relative overflow-hidden rounded-3xl px-6 py-10 sm:px-10 sm:py-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#4B43E9]/25 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#E5A83C]/12 blur-[110px]" />
        <div className="relative max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#4B43E9]/45 bg-[#4B43E9]/20 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C7C3FF]">
            <LivePulseDot tone="gold" size="h-2 w-2" />
            <span>Product Suite</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[44px]">
            Our Products
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            Ten operator-grade tools covering the full quantum-safe transition — from threat discovery to PKI lifecycle
            to document integrity and quantum infrastructure.
          </p>
        </div>
      </section>

      {/* 2. Numbered Products 01 - 14 */}
      <StaggerContainer as="section" aria-label="Product Offerings" className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {PRODUCTS.map((p) => {
          const Icon = p.icon
          return (
            <StaggerItem key={p.num} as="article">
              <SpotlightCard className="QuantumCyberSafe-card flex h-full flex-col justify-between rounded-2xl p-6 transition hover:border-[#7C75FF]/60">
                <div className="relative">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-extrabold tracking-wider text-[#E5A83C]">{p.num}</span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#4B43E9]/45 bg-[#4B43E9]/20 text-[#9D96FF]">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <Link
                      to="/request-demo"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#E5A83C] hover:underline"
                    >
                      <span>Request Demo</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <h2 className="mt-4 font-display text-xl font-bold text-white">{p.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-[13.5px]">{p.description}</p>

                  {p.metrics && (
                    <div className="mt-4 grid grid-cols-3 gap-2.5">
                      {p.metrics.map((m) => (
                        <div key={m.label} className="rounded-xl border border-[#4B43E9]/35 bg-[#120D24]/90 p-3">
                          <div className="font-display text-sm font-extrabold text-[#E5A83C] sm:text-base">
                            <CountUpNumber value={m.value} />
                          </div>
                          <div className="mt-0.5 text-[10.5px] font-medium text-slate-300">{m.label}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {p.extraNote && (
                    <p className="mt-3 rounded-xl border border-blue-100 bg-[#F8FAFF] px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
                      {p.extraNote}
                    </p>
                  )}
                </div>

                <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-blue-100 pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {p.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-blue-200 bg-blue-50/70 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#0B2249]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <TactileLink
                    to={p.route}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#0284C7] transition hover:bg-blue-50"
                  >
                    <span>Open</span>
                    <ExternalLink className="h-3 w-3" />
                  </TactileLink>
                </div>
              </SpotlightCard>
            </StaggerItem>
          )
        })}
      </StaggerContainer>

      {/* 3. Under the Hood / How It Works */}
      <RevealSection className="QuantumCyberSafe-card rounded-3xl p-6 sm:p-8">
        <div className="max-w-3xl space-y-2">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">Under the Hood</p>
          <h2 className="font-display text-2xl font-bold text-[#0B2249]">Quantum-safe computation, end to end</h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Every operation — from key encapsulation to signature verification — runs on cryptographic primitives
            engineered to withstand both classical and quantum adversaries.
          </p>
        </div>

        <div className="mt-8 border-t border-blue-100 pt-6">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">How It Works</p>
          <h3 className="mt-1 font-display text-xl font-bold text-[#0B2249]">Quantum-Safe in Four Steps</h3>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Connect your infrastructure, get your risk score, migrate, and monitor — all from one platform.
          </p>

          <StaggerContainer className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FOUR_STEPS.map((s) => (
              <StaggerItem key={s.step} className="rounded-2xl border border-blue-100 bg-[#F8FAFF] p-5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4B43E9] font-mono text-xs font-bold text-white">
                  {s.step}
                </div>
                <h4 className="mt-3 font-display text-base font-bold text-[#0B2249]">{s.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{s.detail}</p>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </RevealSection>

      {/* 4. QSafe Quantum Engine + 5-Layer Architecture */}
      <RevealSection className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="QuantumCyberSafe-card rounded-3xl p-6 sm:p-8 lg:col-span-7">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
            QSafe Quantum Engine
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#0B2249]">
            Closing the Quantum Gap with Mathematical Certainty
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            NIST-approved post-quantum cryptography, zero-trust architecture, and enterprise-grade controls in one engine.
          </p>

          <StaggerContainer className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {ENGINE_FEATURES.map((f) => (
              <StaggerItem key={f.title} className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-4">
                <div className="flex items-center gap-2 font-display text-sm font-bold text-[#0B2249]">
                  <Lock className="h-4 w-4 text-[#0284C7]" />
                  <span>{f.title}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{f.detail}</p>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>

        <div className="QuantumCyberSafe-card flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-5">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
              The Blueprint
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#0B2249]">A 5-Layer Zero-Trust Architecture</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Modular by design — secure by default, crypto-agile, and drop-in ready for existing infrastructure.
            </p>

            <StaggerContainer className="mt-5 space-y-2.5">
              {ARCHITECTURE_LAYERS.map((l) => (
                <StaggerItem
                  key={l.layer}
                  className="flex items-center justify-between rounded-xl border border-blue-200/80 bg-[#F8FAFF] px-4 py-3"
                >
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                    {l.layer}
                  </span>
                  <span className="font-display text-xs font-bold text-[#0B2249] sm:text-sm">{l.name}</span>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>

          <p className="mt-5 border-t border-blue-100 pt-4 text-center font-mono text-[11px] text-slate-500">
            Bidirectional data flows protected at every layer &middot; Crypto-agile by design
          </p>
        </div>
      </RevealSection>

      {/* 5. Crypto Discovery CLI + Certificate Lifecycle */}
      <RevealSection className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="QuantumCyberSafe-card rounded-3xl p-6 sm:p-8 lg:col-span-6">
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
            <Terminal className="h-3.5 w-3.5" />
            <span>Crypto Discovery</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#0B2249]">
            Find every vulnerable cipher — automatically
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
            Quantum Cyber Safe&apos;s scanner crawls your entire stack: source code, running services, TLS handshakes,
            and HSM inventories. No agent required.
          </p>

          <div className="mt-4 rounded-2xl bg-[#0B172A] p-4 font-mono text-xs text-slate-200">
            <div className="text-cyan-300">$ qcsafe scan --target api.corp.internal</div>
            <div className="mt-2 text-slate-400">────────────────────────────────────────</div>
            <div className="mt-1">&rarr; Scanning TLS endpoints...</div>
            <div className="text-amber-300">! RSA-2048 detected on :443 [VULNERABLE]</div>
            <div className="mt-1">&rarr; Scanning codebase... 18,432 files</div>
            <div className="text-amber-300">! crypto/rsa import in auth/jwt.go:14</div>
            <div className="mt-1">&rarr; Scanning 847 dependencies...</div>
            <div className="text-emerald-300">&#10003; CBOM generated &middot; 23 crypto libs found</div>
            <div className="mt-2 border-t border-slate-700 pt-2 text-cyan-200">
              Quantum risk score: 68/100 &middot; Est. migration time: ~4 hours
            </div>
          </div>
        </div>

        <div className="QuantumCyberSafe-card flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-6">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Certificate Lifecycle</span>
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#0B2249]">
              Quantum-safe PKI — fully automated
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Issue and manage ML-DSA certificates across your fleet. Integrate with your existing CA, or use Quantum
              Cyber Safe as your root of trust.
            </p>

            <div className="mt-4 space-y-2.5 rounded-2xl border border-blue-100 bg-[#F8FAFF] p-4 text-xs">
              <div className="flex items-center justify-between border-b border-blue-100 pb-2">
                <span className="font-mono font-bold text-[#0B2249]">Certificate Health &middot; api.corp.internal</span>
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" /> Live
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-500">Algorithm: </span>
                  <strong className="font-mono text-[#0B2249]">ML-DSA-65 (FIPS 204)</strong>
                </div>
                <div>
                  <span className="text-slate-500">Key size: </span>
                  <strong className="font-mono text-[#0B2249]">3,293 bytes</strong>
                </div>
                <div>
                  <span className="text-slate-500">Hybrid fallback: </span>
                  <strong className="font-mono text-emerald-700">ECDSA P-384 &#10003;</strong>
                </div>
                <div>
                  <span className="text-slate-500">Next auto-rotate: </span>
                  <strong className="font-mono text-[#0B2249]">In 29 days</strong>
                </div>
              </div>
              <div className="pt-1">
                <div className="flex justify-between text-[11px] font-semibold text-[#0B2249]">
                  <span>Fleet migration progress</span>
                  <span>74%</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-blue-100">
                  <div className="h-full w-[74%] rounded-full bg-gradient-to-r from-[#0284C7] to-blue-600" />
                </div>
              </div>
            </div>
          </div>

          <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0284C7]" />
              <span>Automatic zero-touch rotation &amp; hybrid dual-algorithm mode</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0284C7]" />
              <span>Full cryptographically signed audit trail</span>
            </li>
          </ul>
        </div>
      </RevealSection>
    </div>
  )
}
