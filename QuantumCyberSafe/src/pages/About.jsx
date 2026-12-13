import { Link } from 'react-router-dom'
import { ArrowRight, Building2, Quote, ShieldCheck } from 'lucide-react'
import {
  CountUpNumber,
  LivePulseDot,
  RevealSection,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
  TactileLink,
} from '../components/animations'

const METRICS = [
  { value: '256+', label: 'Bit Security Baseline' },
  { value: 'Post-Q', label: 'NIST-Compliant Algorithms' },
  { value: 'Zero', label: 'Trust Architecture' },
  { value: 'QKD', label: 'Key Exchange Ready' },
]

const SECTORS = [
  'Government',
  'Defense',
  'Banking & Finance',
  'Healthcare',
  'Telecommunications',
  'Critical Infrastructure',
  'Research Institutions',
  'Space & Aerospace',
]

const TEAM_MEMBERS = [
  { initials: 'ER', name: 'Dr. EG Rajan', role: 'Chief Information Officer (CIO)' },
  { initials: 'BD', name: 'Bala Daks, MS (USA)', role: 'CEO & Founder' },
  { initials: 'SK', name: 'Dr. Siva Kumar', role: 'Cyber Security Head' },
  { initials: 'SS', name: 'Dr. S. Selvarajan', role: 'Managing Partner' },
  { initials: 'JA', name: 'Dr. Joseph Antony', role: 'Chief Advisor', org: 'University of Leeds' },
  { initials: 'FJ', name: 'Dr. Faizan Javed', role: 'Senior Director', org: 'SMU – Kaiser' },
  { initials: 'SC', name: 'Dr. Shaibal Chakrabarty', role: 'Quantum Scientist' },
  { initials: 'RK', name: 'Dr. Radhakrishnan', role: 'Strategic Advisor' },
]

const CUSTOMER_QUOTES = [
  {
    initials: 'SR',
    name: 'Shreya Rajan',
    title: 'CISO · FinCore Technologies',
    quote:
      'Quantum Cyber Safe found RSA-2048 in places we had no idea about — deep inside third-party SDKs and our CI pipeline signing keys. The migration playbook made it painless.',
  },
  {
    initials: 'DK',
    name: 'Dmitri Kovacs',
    title: 'Head of Platform Security · Synthex Labs',
    quote:
      'We had a 3-year quantum migration plan. Quantum Cyber Safe collapsed that to 6 weeks. The hybrid mode meant zero downtime and our auditors loved the CBOM reports.',
  },
  {
    initials: 'AM',
    name: 'Aigerim Mukhanova',
    title: 'PKI Lead · Nordenbank AG',
    quote:
      'The integration was seamless. We migrated 14,000 certificates to ML-DSA across our entire fleet in under a day — remarkable for a team of our size.',
  },
]

export default function About() {
  return (
    <div className="space-y-10">
      {/* 1. Hero Section */}
      <section className="QuantumCyberSafe-card animate-pop-up relative overflow-hidden rounded-3xl border-slate-200/80 bg-white px-6 py-10 shadow-[0_20px_50px_-15px_rgba(79,70,229,0.12)] sm:px-10 sm:py-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-200/40 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-amber-100/50 blur-[100px]" />
        <div className="animate-slide-left relative max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
            <LivePulseDot tone="gold" size="h-2 w-2" />
            <span>About Quantum Cyber Safe</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#0B2249] sm:text-4xl lg:text-[44px] lg:leading-[1.12]">
            Building the World&apos;s Quantum Security Backbone
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Quantum Cyber Safe develops advanced post-quantum security solutions, quantum communication technologies,
            quantum-safe data protection systems, and future-ready infrastructure for enterprises, governments, and
            critical industries.
          </p>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Our cryptographic frameworks are built to withstand the computational power of tomorrow&apos;s quantum
            computers — ensuring your data remains protected across every transition, from classical to quantum-native
            environments.
          </p>
        </div>

        {/* 4-Card Security Metrics Strip */}
        <StaggerContainer className="relative mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {METRICS.map((m, idx) => (
            <StaggerItem key={m.label}>
              <SpotlightCard className="h-full rounded-2xl border border-[#4B43E9]/40 bg-[#120D24]/90 px-5 py-4 shadow-xs hover:border-[#E5A83C]/65 hover:shadow-md">
                <div className="relative font-display text-2xl font-extrabold text-[#E5A83C] sm:text-3xl">
                  <CountUpNumber value={m.value} duration={1300 + idx * 140} />
                </div>
                <div className="relative mt-1 text-xs font-medium text-slate-300">{m.label}</div>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* 2. Industries */}
      <RevealSection className="QuantumCyberSafe-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-2 border-b border-blue-100 pb-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
              Industries
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#0B2249]">Protecting Every Critical Sector</h2>
            <p className="mt-1 text-sm text-slate-600">
              Quantum Cyber Safe&apos;s quantum-safe infrastructure secures the systems that the world depends on.
            </p>
          </div>
          <Building2 className="hidden h-6 w-6 text-[#0284C7] sm:block" />
        </div>

        <StaggerContainer className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {SECTORS.map((sector) => (
            <StaggerItem
              key={sector}
              className="flex items-center gap-2.5 rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 py-3 text-xs font-semibold text-[#0B2249] sm:text-sm"
            >
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#0284C7]" />
              <span>{sector}</span>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </RevealSection>

      {/* 3. Leadership Spotlight: Bala Daks */}
      <RevealSection className="QuantumCyberSafe-card rounded-3xl p-6 sm:p-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="flex justify-center lg:col-span-4">
            <div className="w-full max-w-[260px] overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm">
              <img
                src="/bala-daks.jpg"
                alt="Bala Daks, Chief Executive Officer"
                className="aspect-[4/4.3] w-full object-cover object-top"
              />
            </div>
          </div>

          <div className="space-y-3 lg:col-span-8">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
              Leadership
            </p>
            <h2 className="font-display text-2xl font-extrabold text-[#0B2249] sm:text-3xl">
              Led by Three Decades of Experience
            </h2>
            <div>
              <p className="font-display text-lg font-bold text-[#0B2249]">Bala Daks</p>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
                Chief Executive Officer
              </p>
            </div>
            <p className="text-sm leading-relaxed text-slate-600">
              A seasoned technology executive with over 30 years of global experience across the USA, Canada, Europe,
              and Asia. As CEO &amp; Founder of DataReveal AI, Bala brings deep expertise in software development,
              enterprise architecture, product development, and cutting-edge Generative AI solutions — now leading
              Quantum Cyber Safe into the post-quantum era.
            </p>
            <div className="pt-1">
              <TactileLink
                to="/founder"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E5A83C] px-5 py-2.5 text-xs font-bold text-[#040205] shadow-[0_10px_24px_-6px_rgba(229,168,60,0.5)] transition hover:bg-[#F3C066]"
              >
                <span>Read Bala&apos;s full profile</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#040205]" />
              </TactileLink>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* 4. Our Team */}
      <RevealSection className="space-y-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">Our Team</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#0B2249]">Leadership Team</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            A multidisciplinary leadership team bringing together expertise in quantum computing, cybersecurity, academia,
            and enterprise technology.
          </p>
        </div>

        <StaggerContainer className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM_MEMBERS.map((member) => (
            <StaggerItem key={member.name}>
              <SpotlightCard className="QuantumCyberSafe-card h-full rounded-2xl p-5 transition hover:border-blue-300">
                <div className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 font-display text-sm font-bold text-[#0284C7]">
                  {member.initials}
                </div>
                <h3 className="relative mt-4 font-display text-base font-bold text-[#0B2249]">{member.name}</h3>
                <p className="relative mt-0.5 text-xs font-semibold text-[#0284C7]">{member.role}</p>
                {member.org && <p className="relative mt-1 text-xs text-slate-500">{member.org}</p>}
              </SpotlightCard>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </RevealSection>

      {/* 5. Customers */}
      <RevealSection className="space-y-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">Customers</p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#0B2249]">Trusted by Security-Forward Teams</h2>
        </div>

        <StaggerContainer className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {CUSTOMER_QUOTES.map((c) => (
            <StaggerItem key={c.name}>
              <SpotlightCard className="QuantumCyberSafe-card flex h-full flex-col justify-between rounded-2xl p-6">
                <div className="relative">
                  <Quote className="h-5 w-5 text-[#0284C7]/50" />
                  <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-[13.5px]">
                    &ldquo;{c.quote}&rdquo;
                  </p>
                </div>
                <div className="relative mt-5 flex items-center gap-3 border-t border-blue-100 pt-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50 font-mono text-xs font-bold text-[#0284C7]">
                    {c.initials}
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-[#0B2249]">{c.name}</div>
                    <div className="text-[11px] text-slate-500">{c.title}</div>
                  </div>
                </div>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </RevealSection>

      {/* Bottom CTA */}
      <RevealSection className="QuantumCyberSafe-card flex flex-col items-start justify-between gap-5 rounded-2xl bg-gradient-to-r from-[#0B2249] via-blue-900 to-[#0284C7] p-6 text-white sm:p-8 lg:flex-row lg:items-center">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold sm:text-2xl">
            Explore the Quantum Cyber Safe Product Suite
          </h2>
          <p className="text-xs text-blue-100 sm:text-sm">
            Discover our operator-grade PQC tools or contact our security team directly.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-[#0B2249] transition hover:bg-blue-50"
          >
            <span>Our Products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
          >
            <span>Contact Us</span>
          </Link>
        </div>
      </RevealSection>
    </div>
  )
}
