import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { MousePointerClick } from 'lucide-react'
import EmptyState from '../ui/EmptyState'
import { formatNumber, getHostname } from '../../lib/utils'

const COLORS = ['#4f46e5', '#2563eb', '#0891b2', '#059669', '#f59e0b']

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const item = payload[0].payload

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg">
      <p className="font-mono text-xs font-semibold text-brand-700">{item.name}</p>
      <p className="mt-1 text-sm font-bold text-slate-900">{formatNumber(item.clicks)} clicks</p>
      <p className="mt-0.5 max-w-[180px] truncate text-xs text-slate-500">{getHostname(item.originalUrl)}</p>
    </div>
  )
}

export default function ClicksDonutChart({ urls }) {
  const data = urls.map((url) => ({
    name: `/${url.shortCode}`,
    clicks: Number(url.clicks) || 0,
    originalUrl: url.originalUrl,
  }))
  const total = data.reduce((sum, item) => sum + item.clicks, 0)

  if (total === 0) {
    return (
      <EmptyState
        icon={MousePointerClick}
        title="No clicks to distribute yet"
        description="Once your links receive visits, their share of clicks will appear here."
      />
    )
  }

  return (
    <div>
      <div className="relative h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="clicks"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={2}
              stroke="none"
            >
              {data.map((item, index) => (
                <Cell key={item.name} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold tracking-tight text-slate-900">{formatNumber(total)}</span>
          <span className="text-[11px] font-medium text-slate-500">top 5 clicks</span>
        </div>
      </div>

      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {data.map((item, index) => (
          <li key={item.name} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
            <span className="min-w-0 flex-1 truncate font-mono text-xs font-semibold text-slate-700">{item.name}</span>
            <span className="text-xs font-semibold text-slate-600">{formatNumber(item.clicks)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
