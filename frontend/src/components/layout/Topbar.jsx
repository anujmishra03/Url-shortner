import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Globe2, Menu, Plus, RefreshCw } from 'lucide-react'
import { useDataRefresh } from '../../context/DataRefreshContext'
import { buttonClasses } from '../ui/Button'

const titles = {
  '/': 'Dashboard',
  '/create': 'Create link',
  '/urls': 'Manage URLs',
  '/analytics': 'Analytics',
}

export default function Topbar({ onMenuClick }) {
  const { pathname } = useLocation()
  const { refresh } = useDataRefresh()
  const [spinning, setSpinning] = useState(false)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const handleRefresh = () => {
    refresh()
    setSpinning(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSpinning(false), 700)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1400px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenuClick}
          className="-ml-1 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-400">
            <span>Workspace</span>
            <span aria-hidden="true">/</span>
            <span className="truncate font-semibold text-slate-700">{titles[pathname] ?? 'Dashboard'}</span>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 md:inline-flex">
            <Globe2 className="h-4 w-4 text-slate-400" aria-hidden="true" />
            Public workspace
          </span>
          <button
            type="button"
            onClick={handleRefresh}
            title="Refresh data"
            aria-label="Refresh data"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
          >
            <RefreshCw className={`h-4 w-4 ${spinning ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>
          <Link to="/create" className={buttonClasses({ size: 'md' })}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">New link</span>
            <span className="sm:hidden">New</span>
          </Link>
        </div>
      </div>
    </header>
  )
}
