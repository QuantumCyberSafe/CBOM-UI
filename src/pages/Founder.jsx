import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  Code2,
  Cpu,
  ExternalLink,
  Globe,
  Layers,
  RefreshCw,
  Rocket,
  Shield,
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

const LINKEDIN_URL = 'https://www.linkedin.com/in/balasubramaniam-dakshinamoorthi-2794757/'
const QUANTUMCYBERSAFE_URL = 'https://www.quantamcybersafe.com/'
const DATAREVEAL_URL = 'https://datareveal.ai/'

const STATS = [
  { value: '30+', label: 'Years of Experience' },
  { value: '4', label: 'Continents Served' },
  { value: '10+', label: 'Global Industries' },
  { value: '100+', label: 'Enterprise Programs' },
]

const CAREER_TIMELINE = [
  {
    title: 'CEO, Quantum Cyber Safe',
    subtitle: 'Leading the post-quantum security mission',
    active: true,
  },
  {
    title: 'CEO & Founder, DataReveal AI',
    subtitle: 'Generative AI & data intelligence platform',
  },
  {
    title: 'Global Enterprise Consulting',
    subtitle: 'Banking, healthcare, telecom & more',
  },
  {
    title: 'Enterprise Architecture & Product',
    subtitle: '30+ years across 4 continents',
  },
]

const EXPERTISE = [
  { title: 'Software Development', icon: Code2 },
  { title: 'Enterprise Architecture', icon: Layers },
  { title: 'Product Development', icon: Rocket },
  { title: 'Generative AI Solutions', icon: Cpu, highlighted: true },
  { title: 'Change & Transformation', icon: RefreshCw },
  { title: 'Global Delivery', icon: Globe },
  { title: 'Quantum-Safe Strategy', icon: Shield },
  { title: 'Data Intelligence', icon: BarChart3 },
]

const INDUSTRIES_LED = ['Banking', 'Healthcare', 'Retail', 'Telecom', 'Insurance', 'IT Services']

const SELECTED_ENGAGEMENTS = [
  'CHASE',
  'BANK OF AMERICA',
  'TD',
  'DEUTSCHE TELEKOM',
  'MASTERCARD',
  'QUEST DIAGNOSTICS',
  '7-ELEVEN',
  'NTT DATA',
  'DELL',
  'CIBC',
]

export default function Founder() {
  return (
    <div className="space-y-10">
      {/* 1. Leadership Hero */}
      <section className="QuantumCyberSafe-card animate-pop-up relative overflow-hidden rounded-3xl px-6 py-10 sm:px-10 sm:py-12">
        <div className="pointer-events-none absolute -left-16 top-12 h-72 w-72 rounded-full bg-[#4B43E9]/25 blur-[110px]" />
        <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full bg-[#E5A83C]/15 blur-[110px]" />

        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Portrait Card */}
          <div className="animate-slide-left flex justify-center lg:col-span-5">
            <div className="relative w-full max-w-[340px]">
              <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-[#4B43E9]/35 blur-2xl" />
              <div className="relative overflow-hidden rounded-2xl border-2 border-[#4B43E9]/45 bg-[#0B0816] shadow-[0_20px_50px_-15px_rgba(75,67,233,0.45)]">
                <img
                  src="/bala-daks.jpg"
                  alt="Bala Daks, Chief Executive Officer of Quantum Cyber Safe"
                  className="aspect-[4/4.4] w-full object-cover object-top"
                />
                <div className="absolute inset-x-3 bottom-3 rounded-xl border border-[#4B43E9]/50 bg-[#040205]/90 px-4 py-2.5 backdrop-blur-md">
                  <p className="font-display text-sm font-bold text-white">Bala Daks</p>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E5A83C]">
                    CHIEF EXECUTIVE OFFICER
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bio & Stats */}
          <div className="animate-slide-right space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#4B43E9]/45 bg-[#4B43E9]/20 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C7C3FF]">
              <LivePulseDot tone="gold" size="h-1.5 w-1.5" />
              <span>LEADERSHIP</span>
            </div>

            <div>
              <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                Bala Daks
              </h1>
              <p className="mt-1.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#E5A83C] sm:text-sm">
                CHIEF EXECUTIVE OFFICER
              </p>
            </div>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              A seasoned global technology executive and entrepreneur with over{' '}
              <strong className="text-[#0B2249]">30 years</strong> of leadership experience across the USA, Canada,
              Europe, and Asia. As CEO and Founder of{' '}
              <a
                href={QUANTUMCYBERSAFE_URL}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#0284C7] hover:underline"
              >
                QuantumCyberSafe
              </a>{' '}
              and{' '}
              <a
                href={DATAREVEAL_URL}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#0284C7] hover:underline"
              >
                DataReveal AI
              </a>
              , he combines deep technical expertise with strategic vision and commercial acumen. His core expertise
              spans Post-Quantum Cryptography (PQC), Quantum Algorithms, Advanced Cybersecurity, Generative AI,
              Software Engineering, Enterprise Architecture, and Product Innovation. With extensive experience
              delivering enterprise-scale solutions, Bala excels at transforming emerging technologies into secure,
              scalable, and commercially viable innovations, bridging the gap between advanced technology and business
              growth.
            </p>

            <div>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0B2249] shadow-2xs transition hover:border-blue-300 hover:bg-blue-50"
              >
                <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-[#0A66C2] text-[10px] font-bold text-white">
                  in
                </span>
                <span>Connect on LinkedIn</span>
              </a>
            </div>

            {/* 4-Card Stats Row */}
            <StaggerContainer className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-4">
              {STATS.map((s, idx) => (
                <StaggerItem key={s.label}>
                  <SpotlightCard className="h-full rounded-xl border border-[#4B43E9]/40 bg-[#120D24]/90 px-4 py-3.5 shadow-[0_10px_28px_-12px_rgba(75,67,233,0.45)] hover:border-[#E5A83C]/65 hover:shadow-[0_14px_32px_-10px_rgba(229,168,60,0.28)]">
                    <div className="relative font-display text-2xl font-extrabold text-[#E5A83C] sm:text-[26px]">
                      <CountUpNumber value={s.value} duration={1250 + idx * 140} />
                    </div>
                    <div className="relative mt-1 text-[11px] font-medium leading-snug text-slate-300">{s.label}</div>
                  </SpotlightCard>
                </StaggerItem>
              ))}
            </StaggerContainer>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <TactileLink
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E5A83C] px-5 py-2.5 text-xs font-bold text-[#040205] shadow-[0_10px_24px_-6px_rgba(229,168,60,0.55)] transition hover:bg-[#F3C066] sm:text-sm"
              >
                <span>Connect with Bala</span>
                <ArrowRight className="h-4 w-4 text-[#040205]" />
              </TactileLink>
              <a
                href={QUANTUMCYBERSAFE_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#4B43E9] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_10px_24px_-6px_rgba(75,67,233,0.55)] transition hover:bg-[#6058FF] sm:text-sm"
              >
                <span>Visit Quantum Cyber Safe</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={DATAREVEAL_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#4B43E9]/45 bg-[#120D24]/90 px-5 py-2.5 text-xs font-semibold text-white transition hover:border-[#E5A83C]/65 hover:bg-[#4B43E9]/25 sm:text-sm"
              >
                <span>Visit DataReveal AI</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#E5A83C]" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Biography: Three Decades of Building What's Next */}
      <RevealSection className="QuantumCyberSafe-card rounded-3xl px-6 py-10 sm:px-10 sm:py-12">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#4B43E9]/45 bg-[#4B43E9]/20 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C7C3FF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E5A83C]" />
            <span>BIOGRAPHY</span>
          </div>
          <h2 className="mx-auto mt-3 max-w-xl font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Three Decades of Building What&apos;s Next
          </h2>
          <div className="mx-auto mt-4 h-0.5 w-12 rounded-full bg-gradient-to-r from-[#4B43E9] to-[#E5A83C]" />
        </div>

        <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="space-y-4 text-sm leading-relaxed text-slate-600 lg:col-span-7">
            <p>
              Throughout his career, Bala has led change programs across a wide range of industries — including banking,
              healthcare, retail, telecom, insurance, and IT services. His work consistently sits at the intersection of
              deep technical execution and enterprise-scale strategy, turning emerging technology into operational
              advantage.
            </p>
            <p>
              He has consulted with some of the world&apos;s leading organizations, helping them modernize platforms,
              re-architect for scale, and adopt AI responsibly. As the founder of{' '}
              <a
                href={DATAREVEAL_URL}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#0284C7] hover:underline"
              >
                DataReveal AI
              </a>
              , he has shaped a new generation of Generative AI solutions — and now brings that vision to the
              post-quantum era with{' '}
              <a
                href={QUANTUMCYBERSAFE_URL}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#0284C7] hover:underline"
              >
                Quantum Cyber Safe
              </a>
              .
            </p>

            <blockquote className="mt-4 rounded-xl border border-[#4B43E9]/35 border-l-4 border-l-[#E5A83C] bg-[#120D24]/85 p-5">
              <p className="font-display text-[15px] font-semibold italic leading-relaxed text-slate-100">
                &ldquo;The organizations that thrive in the next decade will be the ones that prepared their data for a
                future their competitors didn&apos;t see coming. Quantum-safe is not a feature — it&apos;s a
                responsibility.&rdquo;
              </p>
              <footer className="mt-3 text-xs font-semibold text-[#E5A83C]">&mdash; Bala Daks, CEO</footer>
            </blockquote>
          </div>

          <div className="rounded-2xl border border-[#4B43E9]/35 bg-[#0D091B]/95 p-6 shadow-xs lg:col-span-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              CAREER AT A GLANCE
            </p>
            <StaggerContainer as="ol" className="relative mt-5 space-y-5 before:absolute before:bottom-3 before:left-[5px] before:top-2 before:w-px before:bg-[#4B43E9]/40">
              {CAREER_TIMELINE.map((item) => (
                <StaggerItem key={item.title} as="li" className="relative pl-6">
                  <span
                    className={`absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full ${
                      item.active
                        ? 'bg-[#E5A83C] ring-4 ring-[#E5A83C]/25'
                        : 'bg-[#4B43E9]'
                    }`}
                  />
                  <div className="font-display text-sm font-bold text-white">{item.title}</div>
                  <div className="mt-0.5 text-xs text-slate-400">{item.subtitle}</div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </div>
      </RevealSection>

      {/* 3. Areas of Expertise */}
      <RevealSection className="QuantumCyberSafe-card rounded-3xl px-6 py-10 sm:px-10 sm:py-12">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#4B43E9]/45 bg-[#4B43E9]/20 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C7C3FF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E5A83C]" />
            <span>AREAS OF EXPERTISE</span>
          </div>
          <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Where Deep Experience Meets Frontier Technology
          </h2>
          <div className="mx-auto mt-4 h-0.5 w-12 rounded-full bg-gradient-to-r from-[#4B43E9] to-[#E5A83C]" />
        </div>

        <StaggerContainer className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EXPERTISE.map((item) => {
            const Icon = item.icon
            return (
              <StaggerItem key={item.title}>
                <SpotlightCard
                  className={`flex h-full flex-col items-center justify-center rounded-2xl border px-4 py-6 text-center transition hover:border-[#7C75FF]/60 ${
                    item.highlighted
                      ? 'border-[#E5A83C]/50 bg-[#E5A83C]/12 shadow-[0_0_24px_-10px_rgba(229,168,60,0.4)]'
                      : 'border-[#4B43E9]/30 bg-[#0D091B]/90'
                  }`}
                >
                  <Icon
                    className={`relative h-5 w-5 ${item.highlighted ? 'text-[#E5A83C]' : 'text-[#9D96FF]'}`}
                    strokeWidth={1.85}
                  />
                  <p className="relative mt-3 font-display text-xs font-bold text-white sm:text-[13px]">{item.title}</p>
                </SpotlightCard>
              </StaggerItem>
            )
          })}
        </StaggerContainer>
      </RevealSection>

      {/* 4. Industries Led & Selected Engagements */}
      <RevealSection className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="QuantumCyberSafe-card rounded-2xl p-6 lg:col-span-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
            INDUSTRIES LED
          </p>
          <h2 className="mt-2 font-display text-xl font-bold text-[#0B2249]">Change Programs Across Sectors</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Bala has delivered transformation across the industries that run the modern economy.
          </p>
          <StaggerContainer className="mt-4 flex flex-wrap gap-2">
            {INDUSTRIES_LED.map((sector) => (
              <StaggerItem key={sector} as="span" className="rounded-xl border border-blue-200 bg-[#F4F9FF] px-3.5 py-1.5 text-xs font-semibold text-[#0B2249]">
                {sector}
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>

        <div className="QuantumCyberSafe-card rounded-2xl p-6 lg:col-span-7">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
            SELECTED ENGAGEMENTS
          </p>
          <h2 className="mt-2 font-display text-xl font-bold text-[#0B2249]">
            Trusted by the World&apos;s Leading Organizations
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Bala has consulted with global enterprises across finance, healthcare, telecom, and technology.
          </p>
          <StaggerContainer className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {SELECTED_ENGAGEMENTS.map((org) => (
              <StaggerItem
                key={org}
                className="flex items-center justify-center rounded-xl border border-slate-200/90 bg-[#F8FAFF] px-3 py-2.5 text-center font-mono text-[11px] font-bold tracking-wider text-slate-700"
              >
                {org}
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </RevealSection>

      {/* 5. Work With Us */}
      <RevealSection className="QuantumCyberSafe-card rounded-3xl px-6 py-10 sm:px-10 sm:py-12">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E5A83C]">
              WORK WITH US
            </p>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Bring quantum-safe leadership to{' '}
              <span className="bg-gradient-to-r from-[#9D96FF] to-[#E5A83C] bg-clip-text text-transparent">
                your organization
              </span>
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-slate-300">
              Partner with Bala and the Quantum Cyber Safe team to future-proof your data, modernize your architecture,
              and lead your industry into the post-quantum era.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#E5A83C] px-5 py-2.5 text-xs font-bold text-[#040205] shadow-[0_10px_24px_-6px_rgba(229,168,60,0.5)] transition hover:bg-[#F3C066]"
              >
                <span>Request a conversation</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#040205]" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-full border border-[#4B43E9]/45 bg-[#120D24]/90 px-5 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-[#E5A83C]/60 hover:text-white"
              >
                <span>About the company</span>
              </Link>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row lg:col-span-6">
            <div className="flex w-full max-w-[200px] flex-col items-center rounded-2xl border border-[#4B43E9]/40 bg-[#0D091B]/95 px-5 py-6 text-center shadow-[0_14px_34px_-12px_rgba(75,67,233,0.45)]">
              <Shield className="h-6 w-6 text-[#E5A83C]" strokeWidth={1.85} />
              <div className="mt-3 font-display text-xs font-extrabold tracking-wider text-white">
                QUANTUM CYBER SAFE
              </div>
              <div className="mt-1 text-[11px] text-slate-400">Quantum-safe security</div>
            </div>

            <span className="font-mono text-sm font-bold text-[#E5A83C]">&times;</span>

            <div className="flex w-full max-w-[200px] flex-col items-center rounded-2xl border border-[#4B43E9]/40 bg-[#0D091B]/95 px-5 py-6 text-center shadow-[0_14px_34px_-12px_rgba(75,67,233,0.45)]">
              <Cpu className="h-6 w-6 text-[#9D96FF]" strokeWidth={1.85} />
              <div className="mt-3 font-display text-xs font-extrabold tracking-wider text-white">
                DATA REVEAL AI
              </div>
              <div className="mt-1 text-[11px] text-slate-400">Generative AI intelligence</div>
            </div>
          </div>
        </div>
      </RevealSection>
    </div>
  )
}
