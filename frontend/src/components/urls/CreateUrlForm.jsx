import { useRef, useState } from 'react'
import { ArrowUpRight, CheckCircle2, ExternalLink, Info, Link2 } from 'lucide-react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import CopyButton from '../ui/CopyButton'
import { useToast } from '../../context/ToastContext'
import { shortenUrl } from '../../lib/api'
import { friendlyErrorMessage, getShortUrl, normalizeUrlInput, truncateMiddle } from '../../lib/utils'

const themes = {
  created: {
    panel: 'border-emerald-200 bg-emerald-50/60',
    iconWrap: 'bg-emerald-100 text-emerald-700',
    iconText: 'text-emerald-600',
    border: 'border-emerald-200',
    divider: 'border-emerald-200/70',
    label: 'text-emerald-700/70',
  },
  reused: {
    panel: 'border-brand-200 bg-brand-50/60',
    iconWrap: 'bg-brand-100 text-brand-700',
    iconText: 'text-brand-600',
    border: 'border-brand-200',
    divider: 'border-brand-200/70',
    label: 'text-brand-700/70',
  },
}

export default function CreateUrlForm({ onCreated, variant = 'full' }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const submittingRef = useRef(false)
  const toast = useToast()

  const isCompact = variant === 'compact'
  const reused = Boolean(result?.reused)
  const displayShortUrl = result ? getShortUrl(result.shortCode, result.shortUrl) : ''
  const theme = reused ? themes.reused : themes.created
  const ResultIcon = reused ? Info : CheckCircle2

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting || submittingRef.current) return

    const normalized = normalizeUrlInput(value)
    if (!normalized) {
      setError('Enter a valid URL, for example https://example.com/article')
      return
    }

    setError('')
    submittingRef.current = true
    setSubmitting(true)

    try {
      const created = await shortenUrl(normalized)
      setResult(created)
      setValue('')

      if (created.reused) {
        toast.info('We reused your existing short link', 'Link already exists')
      } else {
        toast.success('Short link created')
      }

      onCreated?.(created)
    } catch (requestError) {
      // Backend/DB errors are mapped to safe, user-facing messages.
      const message = friendlyErrorMessage(requestError)
      setError(message)
      toast.error(message, 'Could not create link')
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  const reset = () => {
    setResult(null)
    setError('')
    setValue('')
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className={isCompact ? '' : 'space-y-4'} noValidate>
        <div className={isCompact ? 'flex flex-col gap-2 sm:flex-row sm:items-start' : ''}>
          <Input
            label={isCompact ? undefined : 'Long URL'}
            aria-label="Long URL"
            value={value}
            onChange={(event) => {
              setValue(event.target.value)
              if (error) setError('')
            }}
            placeholder="https://example.com/your/very/long/url"
            autoComplete="url"
            inputMode="url"
            disabled={submitting}
            error={error}
            hint={isCompact ? undefined : 'Only http:// and https:// links are accepted.'}
            containerClassName={isCompact ? 'min-w-0 flex-1' : ''}
            className={isCompact ? 'sm:h-11' : ''}
          />
          <Button
            type="submit"
            loading={submitting}
            size={isCompact ? 'md' : 'lg'}
            className={isCompact ? 'shrink-0 sm:h-11 sm:w-auto' : 'w-full sm:w-auto'}
          >
            {!submitting && <Link2 className="h-4 w-4" aria-hidden="true" />}
            {submitting ? 'Creating…' : isCompact ? 'Shorten' : 'Generate short link'}
          </Button>
        </div>
      </form>

      {result && (
        <div
          className={
            isCompact
              ? `mt-3 flex flex-wrap items-center gap-2 rounded-xl border px-3 py-2.5 ${theme.panel}`
              : `mt-5 rounded-xl border p-5 ${theme.panel}`
          }
        >
          {isCompact ? (
            <>
              <ResultIcon className={`h-4 w-4 shrink-0 ${theme.iconText}`} aria-hidden="true" />
              <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                {reused ? 'Reused' : 'New'}
              </span>
              <a
                href={displayShortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-w-0 flex-1 truncate text-sm font-semibold text-brand-700 hover:underline"
                title={displayShortUrl}
              >
                {displayShortUrl}
              </a>
              <CopyButton value={displayShortUrl} label="Copy" showLabel={false} variant="secondary" />
              <button
                type="button"
                onClick={reset}
                className="text-xs font-semibold text-slate-500 transition hover:text-slate-800"
              >
                Clear
              </button>
            </>
          ) : (
            <>
              <div className="flex items-start gap-3">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${theme.iconWrap}`}>
                  <ResultIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {reused ? 'This link already exists' : 'Your short link is ready'}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {reused
                      ? 'We reused the existing short link instead of creating a duplicate.'
                      : 'Share it anywhere. It redirects to your original URL.'}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  readOnly
                  value={displayShortUrl}
                  aria-label={reused ? 'Existing short URL' : 'Generated short URL'}
                  onFocus={(event) => event.target.select()}
                  className={`h-11 min-w-0 flex-1 rounded-lg border bg-white px-3.5 font-mono text-sm text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10 ${theme.border}`}
                />
                <CopyButton value={displayShortUrl} label="Copy link" size="md" className="shrink-0" />
                <a
                  href={displayShortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 ${theme.border}`}
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  Open
                </a>
              </div>

              <dl className={`mt-4 grid gap-3 border-t pt-4 text-xs sm:grid-cols-2 ${theme.divider}`}>
                <div className="min-w-0">
                  <dt className={`font-semibold uppercase tracking-wider ${theme.label}`}>Short code</dt>
                  <dd className="mt-1 truncate font-mono text-slate-700">/{result.shortCode}</dd>
                </div>
                <div className="min-w-0">
                  <dt className={`font-semibold uppercase tracking-wider ${theme.label}`}>Original URL</dt>
                  <dd className="mt-1 truncate text-slate-700" title={result.originalUrl}>
                    {truncateMiddle(result.originalUrl, 54)}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={reset}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 transition hover:text-brand-800"
              >
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                Create another link
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
