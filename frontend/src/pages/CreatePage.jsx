import { Check, Gauge, Link2, MousePointerClick } from 'lucide-react'
import { Card, CardContent, CardHeader } from '../components/ui/Card'
import CreateUrlForm from '../components/urls/CreateUrlForm'
import { useDataRefresh } from '../context/DataRefreshContext'
import { API_BASE_URL } from '../lib/apiClient'

const notes = [
  {
    icon: Link2,
    title: 'HTTP(S) only',
    text: 'The API accepts http:// and https:// destinations and generates a unique six-character code.',
  },
  {
    icon: Gauge,
    title: 'Rate limited',
    text: 'Creation is limited to five requests per minute per client to keep the service healthy.',
  },
  {
    icon: MousePointerClick,
    title: 'Clicks are tracked',
    text: 'Every visit to a short link increments its click count and can be viewed in analytics.',
  },
]

export default function CreatePage() {
  const { refresh } = useDataRefresh()

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">Create a short link</h1>
        <p className="mt-1 text-sm leading-6 text-slate-500">
          Turn a long URL into a clean, shareable link.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Link details"
            description="Enter the destination URL, then copy your new short link."
            icon={Link2}
          />
          <CardContent>
            <CreateUrlForm onCreated={refresh} />
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader title="Good to know" description="How this service behaves." />
          <CardContent className="py-2">
            <ul className="divide-y divide-slate-100">
              {notes.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3 py-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{title}</p>
                    <p className="mt-0.5 text-xs leading-5 text-slate-500">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span className="min-w-0 break-all">
                Connected to <span className="font-medium text-slate-700">{API_BASE_URL}</span>
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
