import http from './apiClient'
import { getShortUrl } from './utils'

/**
 * Thin service layer mirroring the existing Express routes.
 * No component talks to axios directly.
 */

export async function shortenUrl(url) {
  const { data } = await http.post('/shorten', { url })
  // `reused` is explicit so the UI can distinguish creation from reuse
  // without depending on the HTTP status code alone.
  return {
    ...data,
    reused: Boolean(data.reused),
    shortUrl: getShortUrl(data.shortCode, data.shortUrl),
  }
}

export async function getUrls({ page = 1, limit = 10 } = {}) {
  const { data } = await http.get('/urls', { params: { page, limit } })
  return {
    page: data.page ?? page,
    limit: data.limit ?? limit,
    totalUrls: data.totalUrls ?? 0,
    totalPages: data.totalPages ?? 0,
    data: Array.isArray(data.data) ? data.data : [],
  }
}

export async function getUrlStats(shortCode) {
  const { data } = await http.get(`/stats/${encodeURIComponent(shortCode)}`)
  return data.data
}

export async function deleteUrl(shortCode) {
  const { data } = await http.delete(`/urls/${encodeURIComponent(shortCode)}`)
  return data
}

export async function getAnalytics() {
  const { data } = await http.get('/analytics')
  return {
    dashboard: {
      totalUrls: data?.dashboard?.totalUrls ?? 0,
      totalClicks: data?.dashboard?.totalClicks ?? 0,
    },
    popularUrls: Array.isArray(data?.popularUrls) ? data.popularUrls : [],
  }
}
