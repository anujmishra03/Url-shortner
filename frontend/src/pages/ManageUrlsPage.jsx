import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, List, Plus } from 'lucide-react'
import { Card, CardContent, CardHeader } from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import { buttonClasses } from '../components/ui/Button'
import PageHeader from '../components/ui/PageHeader'
import { TableSkeleton } from '../components/ui/Skeleton'
import UrlTable from '../components/urls/UrlTable'
import DeleteUrlDialog from '../components/urls/DeleteUrlDialog'
import UrlStatsDialog from '../components/urls/UrlStatsDialog'
import { useAsyncData } from '../hooks/useAsyncData'
import { useDataRefresh } from '../context/DataRefreshContext'
import { useToast } from '../context/ToastContext'
import { deleteUrl, getUrls } from '../lib/api'
import { formatNumber, friendlyErrorMessage } from '../lib/utils'

export default function ManageUrlsPage() {
  const { version, refresh } = useDataRefresh()
  const toast = useToast()
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [target, setTarget] = useState(null)
  const [statsCode, setStatsCode] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { data, loading, error, reload } = useAsyncData(() => getUrls({ page, limit }), [version, page, limit])

  const total = data?.totalUrls ?? 0
  const totalPages = data?.totalPages ?? 0
  const rows = data?.data ?? []
  const currentPage = data?.page ?? page
  const currentLimit = data?.limit ?? limit
  const start = total === 0 ? 0 : (currentPage - 1) * currentLimit + 1
  const end = Math.min(currentPage * currentLimit, total)

  // Guard against an empty page after the last item was deleted.
  useEffect(() => {
    if (data && page > 1 && rows.length === 0 && page > data.totalPages) {
      setPage(Math.max(1, data.totalPages))
    }
  }, [data, page, rows.length])

  const handleDelete = async () => {
    if (!target) return
    setDeleting(true)

    try {
      await deleteUrl(target.shortCode)
      toast.success(`Deleted /${target.shortCode}`)
      setTarget(null)
      if (rows.length === 1 && page > 1) setPage((current) => current - 1)
      refresh()
    } catch (requestError) {
      toast.error(friendlyErrorMessage(requestError), 'Could not delete link')
    } finally {
      setDeleting(false)
    }
  }

  const handleLimitChange = (event) => {
    setLimit(Number(event.target.value))
    setPage(1)
  }

  return (
    <div>
      <PageHeader
        title="Manage URLs"
        description="Browse, copy, inspect and remove your shortened links."
        actions={
          <Link to="/create" className={buttonClasses({ size: 'md' })}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create link
          </Link>
        }
      />

      <Card>
        <CardHeader
          title="All shortened links"
          description={`${formatNumber(total)} ${total === 1 ? 'link' : 'links'} in your workspace`}
          icon={List}
          action={
            <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="hidden sm:inline">Rows per page</span>
              <select
                value={limit}
                onChange={handleLimitChange}
                className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10"
                aria-label="Rows per page"
              >
                {[10, 25, 50, 100].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          }
        />

        {!data && loading && <TableSkeleton rows={limit > 10 ? 8 : 6} />}

        {!data && !loading && error && <ErrorState message={friendlyErrorMessage(error)} onRetry={() => reload()} />}

        {data && !loading && error && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-200 bg-rose-50 px-5 py-3 text-xs text-rose-700">
            <span>Refresh failed: {friendlyErrorMessage(error)}</span>
            <button
              type="button"
              onClick={() => reload()}
              className="font-semibold underline hover:text-rose-900"
            >
              Retry
            </button>
          </div>
        )}

        {data && rows.length === 0 && (
          <EmptyState
            icon={List}
            title="No shortened links yet"
            description="Create your first short link and it will appear here for you to manage."
            action={
              <Link to="/create" className={buttonClasses({ size: 'sm' })}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create a link
              </Link>
            }
          />
        )}

        {data && rows.length > 0 && (
          <>
            {loading && (
              <div className="border-b border-slate-100 px-5 py-2 text-xs text-slate-400">Refreshing…</div>
            )}
            <UrlTable
              urls={rows}
              onStats={setStatsCode}
              onDelete={setTarget}
              busyCode={deleting ? target?.shortCode : null}
            />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
              <p className="text-xs text-slate-500">
                Showing <span className="font-semibold text-slate-700">{start}</span>–
                <span className="font-semibold text-slate-700">{end}</span> of{' '}
                <span className="font-semibold text-slate-700">{formatNumber(total)}</span> links
              </p>
              <div className="flex items-center gap-2">
                <span className="hidden text-xs text-slate-500 sm:inline">
                  Page {page} of {Math.max(totalPages, 1)}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1 || loading}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  disabled={page >= totalPages || loading}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </>
        )}
      </Card>

      <DeleteUrlDialog
        url={target}
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
      <UrlStatsDialog shortCode={statsCode} open={Boolean(statsCode)} onClose={() => setStatsCode(null)} />
    </div>
  )
}
