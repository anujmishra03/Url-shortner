import { BarChart3, ExternalLink, Link2, MousePointerClick, Trash2 } from 'lucide-react'
import Button from '../ui/Button'
import CopyButton from '../ui/CopyButton'
import { formatDate, formatNumber, getHostname, getShortUrl, relativeTime, truncateMiddle } from '../../lib/utils'

function LinkAvatar({ url }) {
  const host = getHostname(url)
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-sm font-bold uppercase text-brand-700">
      {host.charAt(0) || <Link2 className="h-4 w-4" />}
    </span>
  )
}

function ActionButtons({ item, onStats, onDelete, busy }) {
  return (
    <div className="flex items-center justify-end gap-1">
      <CopyButton value={getShortUrl(item.shortCode)} showLabel={false} variant="ghost" />
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onStats(item.shortCode)}
        title="View URL statistics"
        aria-label={`View statistics for /${item.shortCode}`}
        disabled={busy}
      >
        <BarChart3 className="h-4 w-4" aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onDelete(item)}
        title="Delete URL"
        aria-label={`Delete /${item.shortCode}`}
        disabled={busy}
        className="text-slate-400 hover:bg-rose-50 hover:text-rose-600"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  )
}

export default function UrlTable({ urls, onStats, onDelete, busyCode = null }) {
  return (
    <>
      {/* Desktop / tablet table */}
      <div className="hidden overflow-x-auto scrollbar-slim md:block">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3">Original URL</th>
              <th className="px-3 py-3">Short link</th>
              <th className="px-3 py-3 text-right">Clicks</th>
              <th className="px-3 py-3">Created</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {urls.map((item) => {
              const shortUrl = getShortUrl(item.shortCode)
              return (
                <tr key={item._id ?? item.shortCode} className="group transition-colors hover:bg-slate-50/70">
                  <td className="max-w-[280px] px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <LinkAvatar url={item.originalUrl} />
                      <div className="min-w-0">
                        <a
                          href={item.originalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block truncate text-sm font-semibold text-slate-800 transition hover:text-brand-700"
                          title={item.originalUrl}
                        >
                          {getHostname(item.originalUrl)}
                        </a>
                        <p className="mt-0.5 truncate text-xs text-slate-400" title={item.originalUrl}>
                          {truncateMiddle(item.originalUrl, 54)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5">
                    <a
                      href={shortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md bg-brand-50 px-2 py-1 font-mono text-xs font-semibold text-brand-700 transition hover:bg-brand-100"
                      title={shortUrl}
                    >
                      /{item.shortCode}
                      <ExternalLink className="h-3 w-3 text-brand-400" aria-hidden="true" />
                    </a>
                  </td>
                  <td className="px-3 py-3.5 text-right">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                      <MousePointerClick className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      {formatNumber(item.clicks)}
                    </span>
                  </td>
                  <td className="px-3 py-3.5">
                    <p className="whitespace-nowrap text-sm text-slate-700">{formatDate(item.createdAt)}</p>
                    <p className="mt-0.5 whitespace-nowrap text-xs text-slate-400">{relativeTime(item.createdAt)}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <ActionButtons
                      item={item}
                      onStats={onStats}
                      onDelete={onDelete}
                      busy={busyCode === item.shortCode}
                    />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="divide-y divide-slate-100 md:hidden">
        {urls.map((item) => {
          const shortUrl = getShortUrl(item.shortCode)
          return (
            <li key={item._id ?? item.shortCode} className="px-4 py-4">
              <div className="flex items-start gap-3">
                <LinkAvatar url={item.originalUrl} />
                <div className="min-w-0 flex-1">
                  <a
                    href={item.originalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate text-sm font-semibold text-slate-800"
                  >
                    {getHostname(item.originalUrl)}
                  </a>
                  <p className="mt-0.5 truncate text-xs text-slate-400">{truncateMiddle(item.originalUrl, 48)}</p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <a
                  href={shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md bg-brand-50 px-2 py-1 font-mono text-xs font-semibold text-brand-700"
                >
                  /{item.shortCode}
                </a>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span>{formatNumber(item.clicks)} clicks</span>
                  <span>{formatDate(item.createdAt)}</span>
                </div>
              </div>

              <div className="mt-3 flex justify-end border-t border-slate-100 pt-3">
                <ActionButtons
                  item={item}
                  onStats={onStats}
                  onDelete={onDelete}
                  busy={busyCode === item.shortCode}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
