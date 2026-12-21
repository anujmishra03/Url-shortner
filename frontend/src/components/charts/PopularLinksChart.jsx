import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompact, formatNumber, getHostname } from '../../lib/utils'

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

export default function PopularLinksChart({ urls, height = 260 }) {
  const data = urls.map((url) => ({
    name: `/${url.shortCode}`,
    clicks: Number(url.clicks) || 0,
    originalUrl: url.originalUrl,
  }))

  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid horizontal={false} stroke="#e2e8f0" strokeDasharray="3 3" />
          <XAxis
            type="number"
            allowDecimals={false}
            tickFormatter={formatCompact}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#94a3b8', fontSize: 11 }}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={76}
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f1f5f9' }} />
          <Bar dataKey="clicks" fill="#4f46e5" radius={[0, 6, 6, 0]} barSize={18} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
