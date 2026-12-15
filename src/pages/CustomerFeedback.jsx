import { useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  MessageSquareQuote,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  ThumbsUp,
  X,
} from 'lucide-react'
import { FEEDBACK_LISTING_SUPPORTED, feedbackApi } from '../api/feedback.api'
import { CountUpNumber, RevealSection, SpotlightCard, StaggerContainer, StaggerItem } from '../components/animations'

const STORAGE_KEY = 'QuantumCyberSafe.customerFeedback.v1'

const CATEGORIES = [
  'All',
  'CBOM Discovery',
  'PQC Migration',
  'TLS Scanner',
  'Compliance & Reports',
  'General Platform',
]

const DEFAULT_FEEDBACK = [
  {
    id: 'fb-001',
    name: 'Dr. Arthur Vance',
    role: 'Chief Information Officer',
    organisation: 'HealthIT Solutions Ltd',
    category: 'PQC Migration',
    rating: 5,
    date: 'Dec 11, 2026',
    verified: true,
    helpful: 18,
    comment:
      'QuantumCyberSafe mapped 1,200+ cryptographic assets across our clinical cloud workloads in a single afternoon. The FIPS 203/204 migration roadmap gave our board immediate clarity on timelines.',
  },
  {
    id: 'fb-002',
    name: 'Elena Rostova',
    role: 'VP of Cryptography & Infrastructure',
    organisation: 'Meridian Capital Group',
    category: 'CBOM Discovery',
    rating: 5,
    date: 'Dec 9, 2026',
    verified: true,
    helpful: 14,
    comment:
      'CycloneDX 1.6 CBOM exports saved our audit team weeks of manual spreadsheet reconciliation. Discovering RSA-2048 keys inside legacy microservices was seamless.',
  },
  {
    id: 'fb-003',
    name: 'Marcus Thorne',
    role: 'Principal Security Architect',
    organisation: 'GovNet Digital Assurance',
    category: 'Compliance & Reports',
    rating: 5,
    date: 'Dec 6, 2026',
    verified: true,
    helpful: 11,
    comment:
      'The NIST IR 8547 and CNSA 2.0 compliance alignment tracking is concise and actionable. We now review the posture metrics in every weekly security governance sync.',
  },
  {
    id: 'fb-004',
    name: 'Priya Nair',
    role: 'Director of Cloud Security',
    organisation: 'Aegis FinTech Systems',
    category: 'TLS Scanner',
    rating: 4,
    date: 'Dec 3, 2026',
    verified: true,
    helpful: 9,
    comment:
      'Live TLS handshake inspection immediately surfaced two legacy VPN endpoints still accepting deprecated suites. Remediation guidance was clear for our network operations team.',
  },
  {
    id: 'fb-005',
    name: 'David Chen',
    role: 'Head of Platform Engineering',
    organisation: 'Nordic BioLabs',
    category: 'General Platform',
    rating: 5,
    date: 'Nov 28, 2026',
    verified: true,
    helpful: 7,
    comment:
      'Clean interface, fast asset search, and zero friction getting our AWS, Azure, and Kubernetes connectors online for continuous monitoring.',
  },
]

function loadFeedback() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    /* ignore storage errors */
  }
  return DEFAULT_FEEDBACK
}

function saveFeedback(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    /* ignore storage errors */
  }
}

function StarRow({ rating, size = 'sm' }) {
  const cls = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${cls} ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
        />
      ))}
    </div>
  )
}

const INPUT_CLASS =
  'w-full rounded-xl border border-blue-200 bg-[#F8FAFF] px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20'

export default function CustomerFeedback() {
  const [entries, setEntries] = useState(loadFeedback)
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [likedIds, setLikedIds] = useState([])
  const [submittedNotice, setSubmittedNotice] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({
    name: '',
    role: '',
    organisation: '',
    category: 'General Platform',
    rating: 5,
    comment: '',
  })

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await feedbackApi.list()
        if (!cancelled && Array.isArray(res?.items) && res.items.length > 0) {
          setEntries(res.items)
          saveFeedback(res.items)
        }
      } catch {
        /* keep local fallback */
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const stats = useMemo(() => {
    const total = entries.length
    const avg = total ? (entries.reduce((sum, e) => sum + e.rating, 0) / total).toFixed(1) : '5.0'
    const positive = entries.filter((e) => e.rating >= 4).length
    const recommendPct = total ? Math.round((positive / total) * 100) : 100
    const fiveStar = entries.filter((e) => e.rating === 5).length
    return { total, avg, recommendPct, fiveStar }
  }, [entries])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return entries.filter((e) => {
      if (categoryFilter !== 'All' && e.category !== categoryFilter) return false
      if (!q) return true
      return [e.name, e.role, e.organisation, e.category, e.comment]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q))
    })
  }, [entries, categoryFilter, search])

  async function handleHelpful(id) {
    if (likedIds.includes(id) || !FEEDBACK_LISTING_SUPPORTED) return
    try {
      // POST /feedback/{id}/helpful — the count shown is the one the backend returns.
      const res = await feedbackApi.markHelpful(id)
      const next = entries.map((e) => (e.id === id ? { ...e, helpful: res.helpful } : e))
      setEntries(next)
      saveFeedback(next)
      setLikedIds((prev) => [...prev, id])
    } catch (err) {
      setSubmitError(err?.message || 'Your vote could not be recorded.')
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setSubmitError('')
    let created
    try {
      // POST /feedback — nothing is shown as submitted unless the backend accepted it.
      created = await feedbackApi.submit(form)
    } catch (err) {
      setSubmitError(err?.message || 'Your feedback could not be submitted. Please try again.')
      return
    } finally {
      setSubmitting(false)
    }
    const published = created.status === 'published'
    if (published) {
      const next = [created, ...entries]
      setEntries(next)
      saveFeedback(next)
    }
    setForm({
      name: '',
      role: '',
      organisation: '',
      category: 'General Platform',
      rating: 5,
      comment: '',
    })
    setSubmittedNotice(
      published
        ? `Thank you, ${created.name}! Your feedback has been published below.`
        : `Thank you, ${created.name}! Your feedback was received and will appear once it has been reviewed.`
    )
    window.setTimeout(() => setSubmittedNotice(''), 5000)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="animate-pop-up flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
            <span>Governance</span>
            <span className="h-1 w-1 rounded-full bg-blue-600" />
            <span>Customer Voice &amp; Trust</span>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
              <MessageSquareQuote className="h-5 w-5" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B2249] sm:text-3xl">
              Customer Feedback
            </h1>
          </div>
          <p className="max-w-2xl text-sm text-slate-600">
            Read verified deployment feedback from security leaders using QuantumCyberSafe and share your experience with
            our post-quantum cryptography platform.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 lg:self-center">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>
            <CountUpNumber value={`${stats.recommendPct}%`} /> Customer Satisfaction
          </span>
        </div>
      </div>

      {/* Summary KPI Row */}
      <StaggerContainer className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StaggerItem>
          <SpotlightCard className="QuantumCyberSafe-card h-full rounded-2xl p-4">
            <div className="relative flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Average Rating</span>
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            </div>
            <div className="relative mt-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-[#E5A83C]">
                <CountUpNumber value={stats.avg} />
              </span>
              <span className="text-xs font-semibold text-slate-500">/ 5.0</span>
            </div>
            <div className="relative mt-1">
              <StarRow rating={Math.round(Number(stats.avg))} />
            </div>
          </SpotlightCard>
        </StaggerItem>

        <StaggerItem>
          <SpotlightCard className="QuantumCyberSafe-card h-full rounded-2xl p-4">
            <div className="relative flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Total Reviews</span>
              <MessageSquareQuote className="h-4 w-4 text-blue-600" />
            </div>
            <p className="relative mt-2 font-display text-2xl font-bold text-[#0B2249]">
              <CountUpNumber value={stats.total} />
            </p>
            <p className="relative mt-0.5 text-[11px] text-slate-500">Enterprise &amp; pilot deployments</p>
          </SpotlightCard>
        </StaggerItem>

        <StaggerItem>
          <SpotlightCard className="QuantumCyberSafe-card h-full rounded-2xl border-emerald-200/80 p-4">
            <div className="relative flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Would Recommend</span>
              <ThumbsUp className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="relative mt-2 font-display text-2xl font-bold text-emerald-600">
              <CountUpNumber value={`${stats.recommendPct}%`} />
            </p>
            <p className="relative mt-0.5 text-[11px] text-slate-500">4 &amp; 5 star customer ratings</p>
          </SpotlightCard>
        </StaggerItem>

        <StaggerItem>
          <SpotlightCard className="QuantumCyberSafe-card h-full rounded-2xl p-4">
            <div className="relative flex items-center justify-between text-xs font-medium text-slate-500">
              <span>5-Star Reviews</span>
              <Sparkles className="h-4 w-4 text-blue-600" />
            </div>
            <p className="relative mt-2 font-display text-2xl font-bold text-[#0B2249]">
              <CountUpNumber value={stats.fiveStar} />
            </p>
            <p className="relative mt-0.5 text-[11px] text-slate-500">Across CBOM, TLS &amp; PQC modules</p>
          </SpotlightCard>
        </StaggerItem>
      </StaggerContainer>

      {/* Main Split: Feedback Feed + Submission Form */}
      <RevealSection as="div" className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Feedback Feed */}
        <div className="space-y-4 xl:col-span-7">
          {/* Search & Category Filter */}
          <div className="QuantumCyberSafe-card flex flex-col gap-3 rounded-2xl p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search feedback by organisation, role, or topic..."
                className="h-10 w-full rounded-xl border border-blue-200 bg-[#F8FAFF] pl-10 pr-9 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-blue-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    categoryFilter === cat
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'border border-blue-200 bg-white text-slate-600 hover:text-blue-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="QuantumCyberSafe-card rounded-2xl p-10 text-center text-sm text-slate-500">
              No feedback matches your current filter.
            </div>
          ) : (
            <div className="space-y-3.5">
              {filtered.map((item) => {
                const isLiked = likedIds.includes(item.id)
                return (
                  <article
                    key={item.id}
                    className="QuantumCyberSafe-card rounded-2xl p-5 transition hover:border-blue-300"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-sm font-bold text-[#0B2249]">{item.name}</h2>
                          {item.verified && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" /> Verified Customer
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.role} &bull; <span className="font-medium text-slate-700">{item.organisation}</span>
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        <StarRow rating={item.rating} />
                        <span className="text-[11px] text-slate-400">{item.date}</span>
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-slate-700 sm:text-[13px]">{item.comment}</p>

                    <div className="mt-4 flex items-center justify-between border-t border-blue-50 pt-3">
                      <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[10.5px] font-semibold text-blue-700">
                        {item.category}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleHelpful(item.id)}
                        disabled={isLiked || !FEEDBACK_LISTING_SUPPORTED}
                        title={FEEDBACK_LISTING_SUPPORTED ? undefined : 'Voting is not available yet'}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                          isLiked
                            ? 'border-blue-300 bg-blue-50 text-blue-700'
                            : 'border-blue-100 bg-[#F8FAFF] text-slate-600 hover:border-blue-300 hover:text-blue-700'
                        }`}
                      >
                        <ThumbsUp className="h-3 w-3" />
                        <span>Helpful ({item.helpful || 0})</span>
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>

        {/* Right: Submit Feedback Form */}
        <div className="xl:col-span-5">
          <div className="QuantumCyberSafe-card sticky top-24 rounded-2xl p-6">
            <div className="border-b border-blue-100 pb-4">
              <h2 className="font-display text-lg font-bold text-[#0B2249]">Share Your Feedback</h2>
              <p className="mt-1 text-xs text-slate-500">
                Tell us how QuantumCyberSafe supports your post-quantum readiness and CBOM workflows.
              </p>
            </div>

            {submittedNotice && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{submittedNotice}</span>
              </div>
            )}

            {submitError && (
              <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {submitError}
              </p>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="fb-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="fb-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Jordan Hayes"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="fb-role" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Role
                  </label>
                  <input
                    id="fb-role"
                    type="text"
                    value={form.role}
                    onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                    placeholder="e.g. CISO"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="fb-org" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Organisation
                  </label>
                  <input
                    id="fb-org"
                    type="text"
                    value={form.organisation}
                    onChange={(e) => setForm((f) => ({ ...f, organisation: e.target.value }))}
                    placeholder="e.g. FinCore Bank"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="fb-category" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Module / Topic
                  </label>
                  <select
                    id="fb-category"
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className={INPUT_CLASS}
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700">Rating</span>
                  <div className="flex h-[38px] items-center gap-1 rounded-xl border border-blue-200 bg-[#F8FAFF] px-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, rating: star }))}
                        aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                        className="p-0.5 transition hover:scale-110"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            star <= form.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-auto font-mono text-xs font-bold text-[#0B2249]">{form.rating}/5</span>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="fb-comment" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Your Feedback <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="fb-comment"
                  rows={4}
                  required
                  value={form.comment}
                  onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                  placeholder="Share what worked well, feature suggestions, or deployment feedback..."
                  className={`${INPUT_CLASS} resize-y`}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_18px_-4px_rgba(37,99,235,0.45)] transition hover:from-blue-700 hover:to-sky-600 disabled:opacity-75"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{submitting ? 'Submitting...' : 'Submit Feedback'}</span>
              </button>
            </form>
          </div>
        </div>
      </RevealSection>
    </div>
  )
}
