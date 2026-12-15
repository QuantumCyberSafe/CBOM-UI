import { useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Cpu,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Phone,
  Send,
  Shield,
} from 'lucide-react'
import { contactApi } from '../api/contact.api'
import { LivePulseDot, RevealSection, StaggerContainer, StaggerItem, TactileButton } from '../components/animations'
const QUANTUMCYBERSAFE_URL = 'https://www.quantamcybersafe.com/'
const YOUTUBE_URL = 'https://www.youtube.com/@quantamcybersafe'
const DATAREVEAL_URL = 'https://datareveal.ai/'

const INQUIRY_TYPES = [
  'Quantum Cyber Safe — Platform Demo',
  'Quantum Cyber Safe — Enterprise Pricing',
  'Data Reveal AI — Partnership',
  'Joint Quantum Cyber Safe × Data Reveal AI Solution',
  'Security Audit Consultation',
  'General Inquiry',
]

const OFFICES = [
  {
    region: 'USA Headquarters',
    lines: ['4924 Durham Dr', 'Plano, TX 75093', 'United States'],
    phone: '1-704-206-9793',
  },
  {
    region: 'Canada Office',
    lines: ['Suite 206', '4430 Bathurst Street', 'Toronto, Ontario M3J3T1, Canada'],
    phone: '1-647-781-5080',
  },
  {
    region: 'India Operations',
    lines: ['Coimbatore, India'],
    phone: '+91-7010948220',
  },
]

const FIELD_INPUT =
  'w-full rounded-xl border border-blue-200 bg-[#F8FAFF] px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-[#0284C7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20'

const FIELD_LABEL = 'mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600'

const INITIAL_FORM = {
  fullName: '',
  workEmail: '',
  inquiryType: '',
  message: '',
}

export default function Contact() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  function handleEnquireJoint() {
    setForm((prev) => ({
      ...prev,
      inquiryType: 'Joint Quantum Cyber Safe × Data Reveal AI Solution',
    }))
    document.getElementById('contact-form-section')?.scrollIntoView({ behavior: 'smooth' })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setSubmitError('')
    try {
      // POST /contact/enquiries — only report success once the backend has accepted the enquiry.
      await contactApi.submitEnquiry(form)
      setSent(true)
    } catch (err) {
      setSubmitError(err?.message || 'Your message could not be sent. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-10">
      {/* 1. Partner Ecosystem Hero */}
      <section className="QuantumCyberSafe-card animate-pop-up relative overflow-hidden rounded-3xl px-6 py-10 sm:px-10 sm:py-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#4B43E9]/25 blur-[100px]" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-56 w-56 rounded-full bg-[#E5A83C]/14 blur-[100px]" />
        <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="animate-slide-left space-y-4 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#4B43E9]/45 bg-[#4B43E9]/20 px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C7C3FF]">
              <LivePulseDot tone="gold" size="h-1.5 w-1.5" />
              <span>Partner Ecosystem</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Quantum Cyber Safe &times; <span className="text-[#E5A83C]">Data Reveal AI</span>
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Together with{' '}
              <a
                href={QUANTUMCYBERSAFE_URL}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#0284C7] hover:underline"
              >
                QuantumCyberSafe
              </a>{' '}
               
              -and-

     <a
                href={DATAREVEAL_URL}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#0284C7] hover:underline"
              >
                Data Reveal AI
              </a>
              ,{' '}
              delivers end-to-end quantum-safe data intelligence — from encrypted key exchange to AI-driven threat
              visibility. One partnership, zero exposure.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={QUANTUMCYBERSAFE_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#E5A83C] px-5 py-2.5 text-xs font-bold text-[#040205] shadow-[0_10px_24px_-6px_rgba(229,168,60,0.5)] transition hover:bg-[#F3C066]"
              >
                <span>Visit Quantum Cyber Safe</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#040205]" />
              </a>
              <a
                href={DATAREVEAL_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#4B43E9] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_10px_24px_-6px_rgba(75,67,233,0.5)] transition hover:bg-[#6058FF]"
              >
                <span>Visit Data Reveal AI</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <TactileButton
                type="button"
                onClick={handleEnquireJoint}
                className="inline-flex items-center gap-2 rounded-xl border border-[#4B43E9]/45 bg-[#120D24]/90 px-5 py-2.5 text-xs font-semibold text-white transition hover:border-[#E5A83C]/65 hover:bg-[#4B43E9]/25"
              >
                <span>Enquire joint solution</span>
              </TactileButton>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row lg:col-span-5">
            <div className="flex w-full max-w-[190px] flex-col items-center rounded-2xl border border-blue-200 bg-white/90 px-4 py-5 text-center shadow-2xs">
              <Shield className="h-6 w-6 text-[#0284C7]" />
              <div className="mt-2.5 font-display text-xs font-extrabold tracking-wider text-[#0B2249]">
                QUANTUM CYBER SAFE
              </div>
              <div className="mt-1 text-[11px] text-slate-500">Quantum-safe crypto</div>
            </div>
            <span className="font-mono text-sm font-bold text-slate-400">&times;</span>
            <div className="flex w-full max-w-[190px] flex-col items-center rounded-2xl border border-blue-200 bg-white/90 px-4 py-5 text-center shadow-2xs">
              <Cpu className="h-6 w-6 text-[#0284C7]" />
              <div className="mt-2.5 font-display text-xs font-extrabold tracking-wider text-[#0B2249]">
                DATA REVEAL AI
              </div>
              <div className="mt-1 text-[11px] text-slate-500">AI threat intelligence</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Get In Touch / Contact Us */}
      <RevealSection id="contact-form-section" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Direct Coordinates */}
        <div className="space-y-4 lg:col-span-5">
          <div className="QuantumCyberSafe-card rounded-2xl p-6">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
              Get In Touch
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#0B2249]">Contact Us</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Have questions about Quantum Cyber Safe or our Data Reveal AI partnership? Our security team responds
              within 24 hours.
            </p>

            <div className="mt-5 space-y-3 border-t border-blue-100 pt-5 text-xs">
              <div className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-3.5">
                <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                  Quantum Cyber Safe — Security Inquiries
                </p>
                <a
                  href="mailto:baladaks@quantamcybersafe.com"
                  className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#0284C7] hover:underline"
                >
                  <Mail className="h-3.5 w-3.5" />
                  baladaks@quantamcybersafe.com
                </a>
              </div>

              <div className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-3.5">
                <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                  Data Reveal AI — Partnership
                </p>
                <a
                  href="mailto:baladaks@datareveal.ai"
                  className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#0284C7] hover:underline"
                >
                  <Mail className="h-3.5 w-3.5" />
                  baladaks@datareveal.ai
                </a>
              </div>

              <div className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-3.5">
                <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                  Direct Line
                </p>
                <a
                  href="tel:+17042069793"
                  className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#0B2249] hover:text-[#0284C7]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#0284C7]" />
                  +1 704 206 9793
                </a>
              </div>

              <div className="rounded-xl border border-blue-100 bg-[#F8FAFF] p-3.5">
                <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
                  RESPONSE TIME
                </p>
                <div className="mt-1.5 space-y-1 text-slate-700">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#0284C7]" />
                    <span>Enterprise inquiries: within 4 hours</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#0284C7]" />
                    <span>General support: within 24 hours</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="QuantumCyberSafe-card rounded-2xl p-6 sm:p-8 lg:col-span-7">
          {sent ? (
            <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-6">
              <div className="flex items-center gap-2.5 text-emerald-800">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span className="font-display text-base font-bold">
                  &#10003; Message sent! We&apos;ll be in touch within 24 hours.
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Received inquiry from <span className="font-semibold text-[#0B2249]">{form.fullName}</span> (
                <span className="font-mono">{form.workEmail}</span>) regarding{' '}
                <span className="font-semibold text-[#0284C7]">{form.inquiryType}</span>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setForm(INITIAL_FORM)
                  setSent(false)
                }}
                className="rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-full-name" className={FIELD_LABEL}>
                    Full Name *
                  </label>
                  <input
                    id="contact-full-name"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                    placeholder="Full Name"
                    className={FIELD_INPUT}
                  />
                </div>

                <div>
                  <label htmlFor="contact-work-email" className={FIELD_LABEL}>
                    Work Email *
                  </label>
                  <input
                    id="contact-work-email"
                    type="email"
                    required
                    value={form.workEmail}
                    onChange={(e) => setForm((f) => ({ ...f, workEmail: e.target.value }))}
                    placeholder="Work Email"
                    className={FIELD_INPUT}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-inquiry-type" className={FIELD_LABEL}>
                  Inquiry Type *
                </label>
                <div className="relative">
                  <select
                    id="contact-inquiry-type"
                    required
                    value={form.inquiryType}
                    onChange={(e) => setForm((f) => ({ ...f, inquiryType: e.target.value }))}
                    className={`${FIELD_INPUT} appearance-none pr-10`}
                  >
                    <option value="">Select a topic…</option>
                    {INQUIRY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className={FIELD_LABEL}>
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="Tell us about your cryptographic environment, timelines, or questions..."
                  className={`${FIELD_INPUT} resize-y`}
                />
              </div>

              {submitError && (
                <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] to-blue-600 px-6 py-3.5 font-display text-sm font-bold text-white shadow-sm transition hover:from-sky-600 hover:to-blue-700 disabled:opacity-75"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          )}
        </div>
      </RevealSection>

      {/* 3. Global Quantum Security Network */}
      <RevealSection className="QuantumCyberSafe-card rounded-3xl p-6 sm:p-8">
        <div className="border-b border-blue-100 pb-4">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
            Global Quantum Security Network
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#0B2249]">
            Connect With Data Reveal AI &amp; Quantum Cyber Safe
          </h2>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Building secure quantum-ready infrastructure for enterprises, governments and critical industries.
          </p>
        </div>

        <StaggerContainer className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {OFFICES.map((office) => (
            <StaggerItem key={office.region} className="rounded-2xl border border-blue-100 bg-[#F8FAFF] p-4">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-[#0B2249]">
                <MapPin className="h-4 w-4 text-[#0284C7]" />
                <span>{office.region}</span>
              </div>
              <div className="mt-2 space-y-0.5 text-xs text-slate-600">
                {office.lines.map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </div>
              <div className="mt-3 font-mono text-xs font-semibold text-[#0284C7]">{office.phone}</div>
            </StaggerItem>
          ))}

          <StaggerItem className="rounded-2xl border border-blue-100 bg-[#F8FAFF] p-4">
            <div className="flex items-center gap-2 font-display text-sm font-bold text-[#0B2249]">
              <Globe className="h-4 w-4 text-[#0284C7]" />
              <span>Digital Connection</span>
            </div>
            <div className="mt-2 space-y-1 text-xs text-slate-600">
              <div className="font-semibold text-slate-700">Email:</div>
              <a href="mailto:baladaks@quantamcybersafe.com" className="block break-all text-[#0284C7] hover:underline">
                baladaks@quantamcybersafe.com
              </a>
              <a href="mailto:baladaks@datareveal.ai" className="block break-all text-[#0284C7] hover:underline">
                baladaks@datareveal.ai
              </a>
              <a href="mailto:bala@nationwidetechnollogy.ca" className="block break-all text-[#0284C7] hover:underline">
                bala@nationwidetechnollogy.ca
              </a>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 border-t border-blue-100 pt-2.5 text-[11px] font-semibold">
              <a
                href={YOUTUBE_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#0284C7] hover:underline"
              >
                Data Reveal AI YouTube <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href={QUANTUMCYBERSAFE_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#0284C7] hover:underline"
              >
                quantamcybersafe.com<ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </StaggerItem>
        </StaggerContainer>
      </RevealSection>
    </div>
  )
}
