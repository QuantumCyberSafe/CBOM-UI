import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, ChevronDown, FileCheck2, Lock } from 'lucide-react'
import { contactApi } from '../api/contact.api'
import Footer from '../components/Footer'
import Header from '../components/Header'

const TOPICS = [
  'Book a Personal Product Demo',
  'Quantum-Readiness Assessment',
  'PQC Migration Services',
  'Enterprise Pilot Deployment',
]

const FIELD_INPUT =
  'w-full rounded-xl border border-[#4B43E9]/35 bg-[#040205]/90 px-4 py-3 text-sm text-slate-100 placeholder-slate-500 transition focus:border-[#E5A83C] focus:outline-none focus:ring-2 focus:ring-[#E5A83C]/25'

const FIELD_LABEL = 'mb-2 block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400'

const INITIAL_FORM = {
  fullName: '',
  organisation: '',
  email: '',
  phone: '',
  role: '',
  topic: TOPICS[0],
  message: '',
  consent: false,
}

export default function RequestDemo() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [submitted, setSubmitted] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const setField = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    const payload = {
      fullName: form.fullName.trim(),
      organisation: form.organisation.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      role: form.role.trim(),
      topic: form.topic,
      message: form.message.trim(),
      consent: form.consent,
    }
    setSubmitting(true)
    setSubmitError('')
    try {
      // POST /contact/enquiries — only confirm once the backend has accepted the request.
      const saved = await contactApi.submitDemoRequest(payload)
      setSubmitted({
        fullName: payload.fullName,
        organisation: payload.organisation,
        email: payload.email,
        topic: payload.topic,
        referenceId: saved?.referenceId || null,
      })
    } catch (err) {
      setSubmitError(err?.message || 'Your request could not be submitted. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[#040205] text-slate-100">
      <Header />

      <main className="relative flex-1 overflow-hidden px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Midnight Black, Electric Violet & Golden Yellow Ambient Glow */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-24 top-0 h-[420px] w-[420px] rounded-full bg-[#4B43E9]/20 blur-[140px]" />
          <div className="absolute right-0 top-1/3 h-[380px] w-[380px] rounded-full bg-[#E5A83C]/12 blur-[140px]" />
        </div>

        <div className="relative mx-auto max-w-5xl">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[#4B43E9]/40 bg-[#0B0816] px-3.5 py-2 text-xs font-semibold text-slate-300 transition hover:border-[#E5A83C]/60 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#E5A83C]" />
            <span>Back to Overview</span>
          </Link>

          <div className="mt-6 space-y-4">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[44px] lg:leading-[1.12]">
              <span className="block">Ready to Future-Proof Your Communication?</span>
              <span className="block text-[#E5A83C]">Let&apos;s Talk.</span>
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-400 sm:text-base">
              Whether looking to secure sensitive commercial data, coordinate a pilot deployment, or get answers on
              math lattice standardizations, our expert team is fully prepared to assist.
            </p>
          </div>

          <div className="QuantumCyberSafe-card mt-8 rounded-2xl p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-2.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
              <Lock className="h-3.5 w-3.5 text-[#E5A83C]" />
              <span>ENCRYPTED MESSAGE SUBMISSION</span>
            </div>

            {submitted ? (
              <div className="space-y-5 rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
                  <div className="space-y-1.5">
                    <h2 className="font-display text-lg font-bold text-white">Secure Request Submitted</h2>
                    <p className="text-sm leading-relaxed text-slate-300">
                      Thank you, <span className="font-semibold text-white">{submitted.fullName}</span> (
                      {submitted.organisation}). Your inquiry regarding{' '}
                      <span className="font-semibold text-[#E5A83C]">{submitted.topic}</span> has been recorded. Our
                      post-quantum security team will follow up at{' '}
                      <span className="font-mono text-[#9D96FF]">{submitted.email}</span>.
                    </p>
                    {submitted.referenceId && (
                      <p className="font-mono text-xs text-slate-400">Reference: {submitted.referenceId}</p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    to="/"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#4B43E9] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#6058FF]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Return to Overview
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setForm(INITIAL_FORM)
                      setSubmitted(null)
                    }}
                    className="rounded-xl border border-slate-700 bg-[#050912] px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white"
                  >
                    Submit another request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label htmlFor="demo-full-name" className={FIELD_LABEL}>
                      FULL NAME *
                    </label>
                    <input
                      id="demo-full-name"
                      type="text"
                      required
                      value={form.fullName}
                      onChange={setField('fullName')}
                      placeholder="e.g. Dr. Arthur Vance"
                      className={FIELD_INPUT}
                    />
                  </div>

                  <div>
                    <label htmlFor="demo-organisation" className={FIELD_LABEL}>
                      ORGANISATION NAME *
                    </label>
                    <input
                      id="demo-organisation"
                      type="text"
                      required
                      value={form.organisation}
                      onChange={setField('organisation')}
                      placeholder="e.g. HealthIT Solutions Ltd"
                      className={FIELD_INPUT}
                    />
                  </div>

                  <div>
                    <label htmlFor="demo-email" className={FIELD_LABEL}>
                      EMAIL ADDRESS *
                    </label>
                    <input
                      id="demo-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={setField('email')}
                      placeholder="vance@healthit.co.uk"
                      className={FIELD_INPUT}
                    />
                  </div>

                  <div>
                    <label htmlFor="demo-phone" className={FIELD_LABEL}>
                      PHONE NUMBER (OPTIONAL)
                    </label>
                    <input
                      id="demo-phone"
                      type="tel"
                      value={form.phone}
                      onChange={setField('phone')}
                      placeholder="e.g. +44 7911 123456"
                      className={FIELD_INPUT}
                    />
                  </div>

                  <div>
                    <label htmlFor="demo-role" className={FIELD_LABEL}>
                      YOUR CORPORATE ROLE
                    </label>
                    <input
                      id="demo-role"
                      type="text"
                      value={form.role}
                      onChange={setField('role')}
                      placeholder="e.g. Chief Information Officer"
                      className={FIELD_INPUT}
                    />
                  </div>

                  <div>
                    <label htmlFor="demo-topic" className={FIELD_LABEL}>
                      PRIMARY DISCUSSION TOPIC
                    </label>
                    <div className="relative">
                      <select
                        id="demo-topic"
                        value={form.topic}
                        onChange={setField('topic')}
                        className={`${FIELD_INPUT} appearance-none pr-10`}
                      >
                        {TOPICS.map((topic) => (
                          <option key={topic} value={topic} className="bg-[#0B1222] text-slate-100">
                            {topic}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="demo-message" className={FIELD_LABEL}>
                    MESSAGE / SPECIFIC REQUEST
                  </label>
                  <textarea
                    id="demo-message"
                    rows={4}
                    value={form.message}
                    onChange={setField('message')}
                    placeholder="Provide description of your current data retention periods, target messaging setups, or key compliance standards."
                    className={`${FIELD_INPUT} resize-y font-mono text-[13px]`}
                  />
                </div>

                <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-slate-400">
                  <input
                    type="checkbox"
                    required
                    checked={form.consent}
                    onChange={setField('consent')}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#4B43E9]/50 bg-[#040205] text-[#E5A83C] focus:ring-2 focus:ring-[#E5A83C]/40"
                  />
                  <span>
                    I consent to being contacted by QuantumCyberSafe in line with GDPR privacy policy regarding my
                    cybersecurity inquiry.
                  </span>
                </label>

                {submitError && (
                  <p role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/40 px-4 py-2.5 text-xs font-medium text-rose-200">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#E5A83C] via-[#F0B851] to-[#E5A83C] px-6 py-3.5 font-display text-sm font-bold uppercase tracking-[0.12em] text-[#040205] shadow-[0_12px_28px_-6px_rgba(229,168,60,0.5)] transition hover:brightness-105 focus:outline-none focus:ring-4 focus:ring-[#E5A83C]/35 disabled:opacity-75"
                >
                  <FileCheck2 className="h-4 w-4 text-[#040205]" />
                  <span className="text-[#040205]">{submitting ? 'SUBMITTING...' : 'SUBMIT SECURE REQUEST'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
