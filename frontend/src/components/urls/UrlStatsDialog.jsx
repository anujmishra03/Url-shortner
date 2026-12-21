import { BarChart3, CalendarDays, ExternalLink, Link2, MousePointerClick } from 'lucide-react'
import Button from '../ui/Button'
import ErrorState from '../ui/ErrorState'
import Modal from '../ui/Modal'
import CopyButton from '../ui/CopyButton'
import { Skeleton } from '../ui/Skeleton'
import { useAsyncData } from '../../hooks/useAsyncData'
import { getUrlStats } from '../../lib/api'
import { formatDateTime, formatNumber, friendlyErrorMessage, getShortUrl, truncateMiddle } from '../../lib/utils'

function DetailRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3 py-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
        <div className="mt-1 break-words text-sm text-slate-800">{children}</div>
      </div>
    </div>
  )
}

export default function UrlStatsDialog({ shortCode, open, onClose }) {
  const { data, loading, error, reload } = useAsyncData(
    () => (open && shortCode ? getUrlStats(shortCode) : Promise.resolve(null)),
    [open, shortCode],
  )

  const shortUrl = shortCode ? getShortUrl(shortCode) : ''

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="URL statistics"
      description={shortCode ? `Details for /${shortCode}` : undefined}
      icon={BarChart3}
      footer={
        <>
          <CopyButton value={shortUrl} label="Copy link" variant="secondary" size="md" />
          <Button variant="secondary" size="md" onClick={onClose}>
            Close
          </Button>
        </>
      }
    >
      {loading && (
        <div className="space-y-4" aria-label="Loading statistics">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      )}

      {!loading && error && <ErrorState message={friendlyErrorMessage(error)} onRetry={() => reload()} />}

      {!loading && !error && data && (
        <>
          <div className="flex items-center gap-4 rounded-xl border border-brand-100 bg-brand-50/70 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-brand-600 shadow-sm">
              <MousePointerClick className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-2xl font-bold tracking-tight text-slate-900">{formatNumber(data.clicks)}</p>
              <p className="text-xs font-medium text-slate-500">Total clicks</p>
            </div>
          </div>

          <div className="mt-2 divide-y divide-slate-100">
            <DetailRow icon={Link2} label="Short link">
              <a
                href={shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-brand-700 hover:underline"
              >
                {shortUrl}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </DetailRow>
            <DetailRow icon={Link2} label="Original URL">
              <a
                href={data.originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-1.5 text-brand-700 hover:underline"
                title={data.originalUrl}
              >
                <span className="min-w-0 break-all">{truncateMiddle(data.originalUrl, 90)}</span>
                <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </DetailRow>
            <DetailRow icon={Link2} label="Short code">
              <span className="font-mono text-slate-700">/{data.shortCode ?? shortCode}</span>
            </DetailRow>
            <DetailRow icon={CalendarDays} label="Created">
              {formatDateTime(data.createdAt)}
            </DetailRow>
          </div>
        </>
      )}
    </Modal>
  )
}
