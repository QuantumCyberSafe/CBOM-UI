// Customer feedback. Public: no sign-in required.
//
// Live backend: only POST /feedback exists (entries are stored as pending_review for moderation). There is no
// public listing or "helpful" endpoint, so in live mode list() returns an empty, flagged result without a request
// and markHelpful() is unavailable. Demo mode serves both from the sample backend.

import { apiRequest, IS_DEMO_MODE, liveOrMock } from './client'
import { ENDPOINTS } from './endpoints'
import { formatShortDate } from './format'
import { mockModules } from './mockModules'

const E = ENDPOINTS.feedback

/** false on the live backend: published feedback is not listed and cannot be voted on. */
export const FEEDBACK_LISTING_SUPPORTED = IS_DEMO_MODE

export const FEEDBACK_LIMITS = { name: [2, 120], role: [0, 120], organisation: [0, 160], comment: [10, 2000] }

function feedbackIn(e) {
  return {
    id: e.id,
    name: e.name,
    role: e.role || 'Security Team Member',
    organisation: e.organisation || 'Enterprise Customer',
    category: e.category,
    rating: Number(e.rating) || 0,
    date: formatShortDate(e.created_at),
    verified: Boolean(e.verified),
    helpful: Number(e.helpful_count) || 0,
    comment: e.comment || '',
    status: e.status || 'published',
  }
}

/** Returns { field: message } or null. Field names are the form's keys. */
export function validateFeedback(form) {
  const errors = {}
  const len = (k) => String(form[k] ?? '').trim().length
  const [nMin, nMax] = FEEDBACK_LIMITS.name
  if (len('name') < nMin || len('name') > nMax) errors.name = `Name must be ${nMin}–${nMax} characters.`
  if (len('role') > FEEDBACK_LIMITS.role[1]) errors.role = 'Role is too long.'
  if (len('organisation') > FEEDBACK_LIMITS.organisation[1]) errors.organisation = 'Organisation is too long.'
  const rating = Number(form.rating)
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = 'Choose a rating from 1 to 5.'
  const [cMin, cMax] = FEEDBACK_LIMITS.comment
  if (len('comment') < cMin || len('comment') > cMax) errors.comment = `Feedback must be ${cMin}–${cMax} characters.`
  return Object.keys(errors).length ? errors : null
}

export const feedbackApi = {
  /** GET /feedback?category&q&page&page_size&sort */
  async list(query = { page_size: 100 }) {
    if (!FEEDBACK_LISTING_SUPPORTED) return { items: [], total: 0, listingSupported: false }
    const res = await liveOrMock(() => apiRequest(E.list, { query, auth: false }), () => mockModules.listFeedback(query))
    return { ...res, items: (res?.items || []).map(feedbackIn) }
  },

  /** POST /feedback — resolves to the created entry (status 'published' or 'pending_review'). */
  async submit(form) {
    const errors = validateFeedback(form)
    if (errors) {
      const err = new Error(Object.values(errors)[0])
      err.fieldErrors = errors
      throw err
    }
    const body = {
      name: form.name.trim(),
      role: form.role.trim() || null,
      organisation: form.organisation.trim() || null,
      category: form.category,
      rating: Number(form.rating),
      comment: form.comment.trim(),
    }
    const res = await liveOrMock(
      () => apiRequest(E.create, { method: 'POST', body, auth: false }),
      () => mockModules.submitFeedback(body)
    )
    return feedbackIn(res)
  },

  /** POST /feedback/{id}/helpful */
  async markHelpful(id) {
    if (!FEEDBACK_LISTING_SUPPORTED) throw new Error('Marking feedback as helpful is not available.')
    const res = await liveOrMock(
      () => apiRequest(E.helpful(id), { method: 'POST', auth: false }),
      () => mockModules.markFeedbackHelpful(id)
    )
    return { id, helpful: Number(res?.helpful_count) || 0 }
  },
}
