// Contact enquiries and demo requests.
//
// POST /contact/enquiries is VERIFIED: implemented in app/api/contact.py (ContactEnquiryRequest).
// Demo requests reuse the same endpoint (inquiry_type "Demo Request: <topic>") instead of adding a
// duplicate endpoint; the extra demo-form fields are sent inside `message`.
//
// Public lead-capture forms always call the real backend, in demo mode too: a sample implementation would
// tell visitors their enquiry was sent when it was not.

import { apiRequest } from './client'
import { ENDPOINTS } from './endpoints'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Limits mirror ContactEnquiryRequest in app/api/contact.py.
export const ENQUIRY_LIMITS = {
  full_name: [2, 120],
  inquiry_type: [2, 100],
  message: [10, 5000],
}

const DEMO_MESSAGE_MAX = 4000 // leaves room for the structured header within the 5000-character limit

/** Validate an enquiry payload (snake_case, as sent). Returns { field: message } or null. */
export function validateEnquiry(payload) {
  const errors = {}
  const len = (k) => String(payload[k] ?? '').trim().length
  const [nMin, nMax] = ENQUIRY_LIMITS.full_name
  if (len('full_name') < nMin || len('full_name') > nMax) errors.full_name = `Name must be ${nMin}–${nMax} characters.`
  if (!EMAIL_RE.test(String(payload.work_email || '').trim())) errors.work_email = 'Enter a valid email address.'
  const [tMin, tMax] = ENQUIRY_LIMITS.inquiry_type
  if (len('inquiry_type') < tMin || len('inquiry_type') > tMax) errors.inquiry_type = 'Select an inquiry type.'
  const [mMin, mMax] = ENQUIRY_LIMITS.message
  if (len('message') < mMin) errors.message = `Message must be at least ${mMin} characters.`
  else if (len('message') > mMax) errors.message = `Message must be at most ${mMax} characters.`
  return Object.keys(errors).length ? errors : null
}

function firstError(errors) {
  return errors ? Object.values(errors)[0] : null
}

async function postEnquiry(payload) {
  const errors = validateEnquiry(payload)
  if (errors) {
    const err = new Error(firstError(errors))
    err.fieldErrors = errors
    throw err
  }
  const result = await apiRequest(ENDPOINTS.contact.enquiries, { method: 'POST', body: payload, auth: false })
  if (result?.success !== true) throw new Error(result?.message || 'The enquiry could not be confirmed.')
  return { message: result.message, referenceId: result.email_id || null }
}

export const contactApi = {
  /** Contact page form. Fields are the form's camelCase values. */
  submitEnquiry({ fullName, workEmail, inquiryType, message }) {
    return postEnquiry({
      full_name: String(fullName || '').trim(),
      work_email: String(workEmail || '').trim(),
      inquiry_type: inquiryType,
      message: String(message || '').trim(),
    })
  },

  /** Request Demo page form. */
  submitDemoRequest({ fullName, organisation, email, phone, role, topic, message, consent }) {
    const userMessage = String(message || '').trim()
    if (userMessage.length > DEMO_MESSAGE_MAX) {
      const err = new Error(`Message must be at most ${DEMO_MESSAGE_MAX} characters.`)
      err.fieldErrors = { message: err.message }
      return Promise.reject(err)
    }
    if (!consent) {
      const err = new Error('Please confirm that we may contact you about this request.')
      err.fieldErrors = { consent: err.message }
      return Promise.reject(err)
    }
    const lines = [
      'Demo request submitted from the QuantumCyberSafe website.',
      `Topic: ${topic}`,
      `Organisation: ${String(organisation || '').trim() || '—'}`,
      `Role: ${String(role || '').trim() || '—'}`,
      `Phone: ${String(phone || '').trim() || '—'}`,
      'Consent to be contacted: yes',
      '',
      'Message:',
      userMessage || '(none provided)',
    ]
    return postEnquiry({
      full_name: String(fullName || '').trim(),
      work_email: String(email || '').trim(),
      inquiry_type: `Demo Request: ${topic}`.slice(0, ENQUIRY_LIMITS.inquiry_type[1]),
      message: lines.join('\n'),
    })
  },
}
