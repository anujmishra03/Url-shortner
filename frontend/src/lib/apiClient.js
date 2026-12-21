import axios from 'axios'

/**
 * Single source of truth for the backend location.
 * The value should include the `/api` suffix, e.g. https://example.com/api
 */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api').replace(/\/+$/, '')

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
