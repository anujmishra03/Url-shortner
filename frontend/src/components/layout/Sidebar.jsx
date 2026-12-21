import { BarChart3, LayoutDashboard, Link2, List, PlusCircle, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navigation = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/create', label: 'Create link', icon: PlusCircle },
  { to: '/urls', label: 'Manage URLs', icon: List },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
]

export default function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-white/5 bg-slate-950 transition-transform duration-200 ease-out lg:w-64 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <NavLink to="/" onClick={onClose} className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm shadow-brand-950/50">
              <Link2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-white">Linkly</span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                URL Shortener
              </span>
            </span>
          </NavLink>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5" aria-label="Main navigation">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Workspace</p>
          <ul className="space-y-1">
            {navigation.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    [
                      'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-white/10 text-white shadow-sm shadow-black/10'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-100',
                    ].join(' ')
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 ${isActive ? 'text-brand-300' : 'text-slate-500 group-hover:text-slate-300'}`}
                        aria-hidden="true"
                      />
                      <span>{label}</span>
                      {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-400" aria-hidden="true" />}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-white/5 p-4">
          <div className="rounded-xl border border-white/5 bg-white/[0.04] p-4">
            <p className="text-xs font-semibold text-slate-200">Built on your API</p>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Links, redirects and analytics are powered by the deployed Express backend.
            </p>
          </div>
          <p className="mt-4 px-1 text-[11px] text-slate-600">Linkly dashboard · v1.0</p>
        </div>
      </aside>
    </>
  )
}
