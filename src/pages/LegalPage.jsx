import { Link } from 'react-router-dom'
import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react'
import { RevealSection, StaggerContainer, StaggerItem } from '../components/animations'

const CONTENT = {
  privacy: {
    badge: 'Privacy & GDPR',
    title: 'Privacy Policy',
    icon: ShieldCheck,
    updated: 'Last updated: December 2026',
    sections: [
      {
        heading: '1. Data We Collect',
        body: 'Quantum Cyber Safe Technologies collects only the business contact details you voluntarily submit through demo or feedback forms (such as full name, corporate email, organisation, role, and inquiry notes) along with non-sensitive technical telemetry required to operate the platform.',
      },
      {
        heading: '2. How We Use Information',
        body: 'Submitted information is used strictly to respond to product demo requests, deliver quantum-readiness assessments, improve platform reliability, and maintain security audit trails. We never sell or rent customer contact data to third parties.',
      },
      {
        heading: '3. GDPR & Data Retention',
        body: 'In alignment with UK/EU GDPR and global cybersecurity standards, you may request access, correction, or deletion of your inquiry data at any time by contacting our security governance team via the Request a Demo page.',
      },
    ],
  },
  terms: {
    badge: 'Legal & Compliance',
    title: 'Terms of Service',
    icon: FileText,
    updated: 'Last updated: December 2026',
    sections: [
      {
        heading: '1. Platform Use',
        body: 'QuantumCyberSafe provides cryptographic bill of materials (CBOM) discovery, TLS posture analysis, and post-quantum readiness planning tools for authorized enterprise and government environments.',
      },
      {
        heading: '2. Authorized Scanning',
        body: 'Users must only run active network, cloud, or TLS probes against systems and domains they own or have explicit written authorization to assess.',
      },
      {
        heading: '3. Standards Alignment',
        body: 'Recommendations and readiness scores align with published NIST FIPS 203, FIPS 204, FIPS 205, and NIST IR 8547 guidance and are provided as decision support alongside your internal cryptographic governance controls.',
      },
    ],
  },
}

export default function LegalPage({ type = 'privacy' }) {
  const doc = CONTENT[type] || CONTENT.privacy
  const Icon = doc.icon

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B2249] transition hover:border-blue-400 hover:bg-blue-50"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-blue-600" />
        <span>Back to Overview</span>
      </Link>

      <RevealSection as="div" className="QuantumCyberSafe-card rounded-2xl p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
          <span>Quantum Cyber Safe Technologies</span>
          <span className="h-1 w-1 rounded-full bg-blue-600" />
          <span>{doc.badge}</span>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2249] sm:text-3xl">{doc.title}</h1>
            <p className="text-xs text-slate-500">{doc.updated}</p>
          </div>
        </div>

        <StaggerContainer className="mt-6 space-y-5 border-t border-blue-100 pt-6">
          {doc.sections.map((section) => (
            <StaggerItem key={section.heading} as="section" className="space-y-1.5">
              <h2 className="font-display text-base font-bold text-[#0B2249]">{section.heading}</h2>
              <p className="text-sm leading-relaxed text-slate-600">{section.body}</p>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </RevealSection>
    </div>
  )
}
