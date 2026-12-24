import { API_BASE_URL } from './apiClient'

const intFormatter = new Intl.NumberFormat('en-US')
const compactFormatter = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function formatNumber(value) {
  return intFormatter.format(Number(value) || 0)
}

export function formatCompact(value) {
  return compactFormatter.format(Number(value) || 0)
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function relativeTime(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const seconds = Math.round((date.getTime() - Date.now()) / 1000)
  const formatter = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' })
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]

  if (Math.abs(seconds) < 60) return 'just now'
  for (const [unit, amount] of units) {
    if (Math.abs(seconds) >= amount) {
      return formatter.format(Math.round(seconds / amount), unit)
    }
  }
  return ''
}

/**
 * Mirrors the backend validation: HTTP(S) only, with a usable host.
 * Accepts host-only input such as "example.com/path" for convenience.
 */
export function normalizeUrlInput(raw) {
  const trimmed = String(raw ?? '').trim()
  if (!trimmed || /\s/.test(trimmed)) return null

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`

  try {
    const parsed = new URL(candidate)
    if (!['http:', 'https:'].includes(parsed.protocol)) return null

    const host = parsed.hostname.replace(/^\[|\]$/g, '')
    const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '::1'
    const isIpv4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(host)
    if (!host || (!host.includes('.') && !isLocal && !isIpv4)) return null

    return parsed.toString()
  } catch {
    return null
  }
}

/**
 * The listing and stats endpoints do not return `shortUrl`, and the create
 * endpoint can emit an invalid value (e.g. `undefined/<code>`) if `BASE_URL`
 * is unset on the backend. A valid HTTP(S) `shortUrl` from the API always wins.
 */
function isValidHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const parsed = new URL(value)
    return ['http:', 'https:'].includes(parsed.protocol)
  } catch {
    return false
  }
}

export function getShortUrl(shortCode, backendShortUrl) {
  if (isValidHttpUrl(backendShortUrl)) return backendShortUrl
  if (!shortCode) return ''

  const override = import.meta.env.VITE_SHORT_URL_BASE_URL
  let base

  if (override) {
    base = override.replace(/\/+$/, '')
  } else {
    try {
      base = new URL(API_BASE_URL).origin
    } catch {
      base = globalThis.window?.location?.origin ?? ''
    }
  }

  return `${base}/${shortCode}`
}

export function getHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return String(url ?? '')
  }
}

export function truncateMiddle(value, maxLength = 52) {
  const text = String(value ?? '')
  if (text.length <= maxLength) return text
  const half = Math.floor((maxLength - 1) / 2)
  return `${text.slice(0, half)}…${text.slice(-half)}`
}

export function getErrorMessage(error) {
  return error?.message || 'Something went wrong. Please try again.'
}

// Only these backend messages are safe to show verbatim. Everything else is
// mapped to a calm, user-facing message so raw API/DB errors never surface.
const safeApiMessages = new Set([
  'URL is required',
  'Invalid URL',
  'Only HTTP and HTTPS URLs are allowed',
  'Page and limit must be positive',
  'URL not found',
  'Short URL not found',
  'Too many URL creation requests. Try again in a minute.',
  'Could not generate a unique short code',
])

export function friendlyErrorMessage(error) {
  const raw = getErrorMessage(error)
  if (safeApiMessages.has(raw)) return raw
  if (error?.code === 'ECONNABORTED') {
    return 'The request timed out. The server may be starting up — please try again.'
  }
  if (error?.code === 'NETWORK_ERROR') {
    return 'Unable to reach the server. Check that the backend is running and allows requests from this origin.'
  }
  if (error?.status === 429) return 'Too many requests right now. Please wait a minute before trying again.'
  if (error?.status === 400) return 'Please check the URL and try again.'
  if (error?.status === 404) return 'That link could not be found.'
  if (error?.status === 503) return 'The service is temporarily unavailable. Please try again shortly.'
  if (error?.status >= 500) return 'The server encountered an error. Please try again in a moment.'
  return "We couldn't complete that request. Please try again in a moment."
}

export async function copyToClipboard(text) {
  if (!text) throw new Error('Nothing to copy')

  if (navigator.clipboard?.writeText && globalThis.isSecureContext !== false) {
    await navigator.clipboard.writeText(text)
    return
  }

  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()

  const copied = document.execCommand('copy')
  document.body.removeChild(textarea)
  if (!copied) throw new Error('Clipboard is unavailable')
}
