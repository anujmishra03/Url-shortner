import { useState } from 'react'
import {
  BarChart3,
  Info,
  Link2,
  MousePointerClick,
  PieChart as PieChartIcon,
  TrendingUp,
} from 'lucide-react'
import { Card, CardContent, CardHeader } from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import { ChartSkeleton, StatCardSkeleton } from '../components/ui/Skeleton'
import Button from '../components/ui/Button'
import PopularLinksChart from '../components/charts/PopularLinksChart'
import ClicksDonutChart from '../components/charts/ClicksDonutChart'
import UrlStatsDialog from '../components/urls/UrlStatsDialog'
import { useAsyncData } from '../hooks/useAsyncData'
import { useDataRefresh } from '../context/DataRefreshContext'
import { getAnalytics } from '../lib/api'
import {
  formatNumber,
  friendlyErrorMessage,
  getHostname,
  truncateMiddle,
} from '../lib/utils'

function averageLabel(value) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(value)
}

export default function AnalyticsPage() {
  const { version } = useDataRefresh()
  const [statsCode, setStatsCode] = useState(null)
  const { data, loading, error, reload } = useAsyncData(() => getAnalytics(), [version])

  const totals = data?.dashboard ?? { totalUrls: 0, totalClicks: 0 }
  const popular = data?.popularUrls ?? []
  const topFiveClicks = popular.reduce((sum, item) => sum + (Number(item.clicks) || 0), 0)
  const averageClicks = totals.totalUrls ? totals.totalClicks / totals.totalUrls : 0
  const sharePercent = totals.totalClicks ? Math.round((topFiveClicks / totals.totalClicks) * 100) : 0
  const maxClicks = Math.max(...popular.map((item) => Number(item.clicks) || 0), 0)

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Performance data returned by your backend — no sample or estimated metrics."
      />

      {!data && loading && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <StatCardSkeleton key={index} />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader title="Clicks by link" />
              <ChartSkeleton />
            </Card>
            <Card>
              <CardHeader title="Click distribution" />
              <ChartSkeleton />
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
              label="Total clicks"
              value={formatNumber(totals.totalClicks)}
              icon={MousePointerClick}
              hint="All redirects across your links"
              tone="brand"
            />
            <StatCard
              label="Total URLs"
              value={formatNumber(totals.totalUrls)}
              icon={Link2}
              hint="Short links currently stored"
              tone="slate"
            />
            <StatCard
              label="Avg. clicks / link"
              value={averageLabel(averageClicks)}
              icon={TrendingUp}
              hint="Total clicks divided by total URLs"
              tone="emerald"
            />
            <StatCard
              label="Top 5 share"
              value={`${sharePercent}%`}
              icon={PieChartIcon}
              hint="Clicks from your five most visited links"
              tone="amber"
            />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader
                title="Clicks by link"
                description="Your five most visited short links."
                icon={BarChart3}
              />
              {popular.length === 0 ? (
                <EmptyState
                  icon={BarChart3}
                  title="No links to chart yet"
                  description="Once links receive clicks, the most visited ones will appear here."
                />
              ) : (
                <CardContent className="pt-4">
                  <PopularLinksChart urls={popular} height={280} />
                </CardContent>
              )}
            </Card>

            <Card>
              <CardHeader
                title="Click distribution"
                description="Share of clicks among the top five links."
                icon={PieChartIcon}
              />
              <CardContent>
                <ClicksDonutChart urls={popular} />
              </CardContent>
            </Card>
          </div>

          <Card className="mt-6">
            <CardHeader
              title="URL performance"
              description="Ranked by clicks, using the analytics endpoint response."
              icon={BarChart3}
            />
            {popular.length === 0 ? (
              <EmptyState icon={Link2} title="No URL performance data yet" />
            ) : (
              <div className="overflow-x-auto scrollbar-slim">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="w-14 px-5 py-3">#</th>
                      <th className="px-3 py-3">Short link</th>
                      <th className="px-3 py-3">Destination</th>
                      <th className="px-3 py-3 text-right">Clicks</th>
                      <th className="px-3 py-3">Share</th>
                      <th className="px-5 py-3 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {popular.map((item, index) => {
                      const clicks = Number(item.clicks) || 0
                      const percent = totals.totalClicks ? Math.round((clicks / totals.totalClicks) * 100) : 0
                      const barWidth = maxClicks ? Math.round((clicks / maxClicks) * 100) : 0
                      return (
                        <tr key={item._id ?? item.shortCode} className="transition-colors hover:bg-slate-50/70">
                          <td className="px-5 py-3.5 text-sm font-semibold text-slate-400">{index + 1}</td>
                          <td className="px-3 py-3.5 font-mono text-xs font-semibold text-brand-700">
                            /{item.shortCode}
                          </td>
                          <td className="max-w-[280px] px-3 py-3.5">
                            <p className="truncate text-sm font-medium text-slate-700">
                              {getHostname(item.originalUrl)}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-slate-400" title={item.originalUrl}>
                              {truncateMiddle(item.originalUrl, 48)}
                            </p>
                          </td>
                          <td className="px-3 py-3.5 text-right text-sm font-semibold text-slate-800">
                            {formatNumber(clicks)}
                          </td>
                          <td className="px-3 py-3.5">
                            <div className="flex items-center gap-2">
                              <span className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                                <span
                                  className="block h-full rounded-full bg-brand-500"
                                  style={{ width: `${barWidth}%` }}
                                />
                              </span>
                              <span className="text-xs font-medium text-slate-500">{percent}%</span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setStatsCode(item.shortCode)}
                            >
                              View details
                            </Button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <div className="mt-5 flex items-start gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs leading-5 text-slate-500">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <p>
              Source: <code className="font-mono text-slate-700">GET /api/analytics</code>. Totals and the five
              most visited links come directly from the backend; averages and percentages are calculated from
              those values. No demo or synthetic data is used.
            </p>
          </div>

          {loading && <p className="mt-3 text-xs text-slate-400">Refreshing analytics…</p>}
        </>
      )}

      <UrlStatsDialog shortCode={statsCode} open={Boolean(statsCode)} onClose={() => setStatsCode(null)} />
    </div>
  )
}
