import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BarChart3, Clock3, Link2, MousePointerClick, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader } from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import StatCard from '../components/ui/StatCard'
import { ChartSkeleton, Skeleton, StatCardSkeleton, TableSkeleton } from '../components/ui/Skeleton'
import { buttonClasses } from '../components/ui/Button'
import CreateUrlForm from '../components/urls/CreateUrlForm'
import UrlStatsDialog from '../components/urls/UrlStatsDialog'
import PopularLinksChart from '../components/charts/PopularLinksChart'
import { useAsyncData } from '../hooks/useAsyncData'
import { useDataRefresh } from '../context/DataRefreshContext'
import { getAnalytics, getUrls } from '../lib/api'
import { formatNumber, friendlyErrorMessage, getHostname, relativeTime } from '../lib/utils'

function averageLabel(value) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(value)
}

export default function DashboardPage() {
  const { version, refresh } = useDataRefresh()
  const [statsCode, setStatsCode] = useState(null)

  const { data, loading, error, reload } = useAsyncData(
    () => Promise.all([getAnalytics(), getUrls({ page: 1, limit: 5 })]).then(([analytics, urls]) => ({
      analytics,
      urls,
    })),
    [version],
  )

  const totals = data?.analytics.dashboard ?? { totalUrls: 0, totalClicks: 0 }
  const popular = data?.analytics.popularUrls ?? []
  const recent = data?.urls.data ?? []
  const averageClicks = totals.totalUrls ? totals.totalClicks / totals.totalUrls : 0

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">Overview</h1>
        <p className="mt-1 text-sm leading-6 text-slate-500">
          A snapshot of your links and how they perform.
        </p>
      </div>

      <Card className="mb-6 border-brand-100 bg-white">
        <CardHeader
          title="Quick shorten"
          description="Paste a long URL to create a short link in seconds."
          icon={Link2}
          action={
            <Link to="/create" className={`${buttonClasses({ variant: 'ghost', size: 'sm' })} -mt-1`}>
              Full editor
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
        <CardContent className="py-4">
          <CreateUrlForm variant="compact" onCreated={refresh} />
        </CardContent>
      </Card>

      {!data && loading && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <StatCardSkeleton key={index} />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader title="Clicks by link" />
              <ChartSkeleton />
            </Card>
            <Card>
              <CardHeader title="Recent links" />
              <TableSkeleton rows={4} />
            </Card>
          </div>
        </div>
      )}

      {!data && !loading && error && (
        <Card>
          <ErrorState message={friendlyErrorMessage(error)} onRetry={() => reload()} />
        </Card>
      )}

      {data && (
        <>
          {!loading && error && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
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
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total URLs"
              value={formatNumber(totals.totalUrls)}
              icon={Link2}
              hint="Links created across your workspace"
              tone="brand"
            />
            <StatCard
              label="Total clicks"
              value={formatNumber(totals.totalClicks)}
              icon={MousePointerClick}
              hint="Redirects across all links"
              tone="emerald"
            />
            <StatCard
              label="Avg. clicks / link"
              value={averageLabel(averageClicks)}
              icon={TrendingUp}
              hint="Calculated from backend totals"
              tone="amber"
            />
            <StatCard
              label="Most clicked"
              value={formatNumber(popular[0]?.clicks ?? 0)}
              icon={BarChart3}
              hint={
                popular[0]?.clicks > 0
                  ? `Top link /${popular[0].shortCode}`
                  : 'No clicks recorded yet'
              }
              tone="slate"
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader
                title="Click analytics"
                description="Top performing links from the analytics API."
                icon={BarChart3}
                action={
                  <Link to="/analytics" className={`${buttonClasses({ variant: 'ghost', size: 'sm' })} -mt-1`}>
                    View analytics
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                }
              />
              {popular.length === 0 ? (
                <EmptyState
                  icon={BarChart3}
                  title="No click data yet"
                  description="Create a link and share it to start seeing performance data here."
                  action={
                    <Link to="/create" className={buttonClasses({ size: 'sm' })}>
                      Create a link
                    </Link>
                  }
                />
              ) : (
                <CardContent className="pt-5">
                  <PopularLinksChart urls={popular} />
                </CardContent>
              )}
            </Card>

            <Card>
              <CardHeader
                title="Recent links"
                description="The five newest shortened URLs."
                icon={Clock3}
                action={
                  <Link to="/urls" className={`${buttonClasses({ variant: 'ghost', size: 'sm' })} -mt-1`}>
                    View all
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                }
              />
              {recent.length === 0 ? (
                <EmptyState
                  icon={Link2}
                  title="No links yet"
                  description="Your newest links will show up here."
                />
              ) : (
                <CardContent className="py-2">
                  <ul className="divide-y divide-slate-100">
                    {recent.map((item) => (
                      <li key={item._id ?? item.shortCode} className="flex items-center justify-between gap-3 py-3">
                        <button
                          type="button"
                          onClick={() => setStatsCode(item.shortCode)}
                          className="min-w-0 text-left"
                          title="View URL statistics"
                        >
                          <p className="font-mono text-xs font-semibold text-brand-700">/{item.shortCode}</p>
                          <p className="mt-0.5 truncate text-xs text-slate-500">{getHostname(item.originalUrl)}</p>
                        </button>
                        <div className="shrink-0 text-right">
                          <p className="flex items-center justify-end gap-1 text-sm font-semibold text-slate-800">
                            <MousePointerClick className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            {formatNumber(item.clicks)}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-400">{relativeTime(item.createdAt)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              )}
            </Card>
          </div>

          <p className="mt-4 text-xs text-slate-400">
            Loading the latest data? Use the refresh button in the header.
          </p>
        </>
      )}

      {loading && data && (
        <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
          <Skeleton className="h-3 w-3 rounded-full" />
          Refreshing data…
        </div>
      )}

      <UrlStatsDialog shortCode={statsCode} open={Boolean(statsCode)} onClose={() => setStatsCode(null)} />
    </div>
  )
}
