import axios from 'axios'

/**
 * Single source of truth for the backend location.
 * Accepts either an origin (https://example.com) or a full API URL
 * (https://example.com/api) and guarantees the `/api` suffix exactly once.
 */
function normalizeApiBaseUrl(value) {
  const trimmed = String(value).trim().replace(/\/+$/, '')
  return /\/api$/i.test(trimmed) ? trimmed : `${trimmed}/api`
}

export const API_BASE_URL = normalizeApiBaseUrl(
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
)

export class ApiError extends Error {
  constructor(message, { status, code } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { Accept: 'application/json' },
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error)

    const payload = error.response?.data
    const message =
      payload?.message ||
      (typeof payload === 'string' ? payload : '') ||
      error.message ||
      'Something went wrong. Please try again.'

    return Promise.reject(
      new ApiError(message, {
        status: error.response?.status,
        code: payload?.code,
      }),
    )
  },
)

export default http
