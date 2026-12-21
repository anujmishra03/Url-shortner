import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import AppLayout from './components/layout/AppLayout'
import { DataRefreshProvider } from './context/DataRefreshContext'
import { ToastProvider } from './context/ToastContext'

const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const CreatePage = lazy(() => import('./pages/CreatePage'))
const ManageUrlsPage = lazy(() => import('./pages/ManageUrlsPage'))
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'))

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center gap-2 text-sm font-medium text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin text-brand-600" aria-hidden="true" />
      Loading page…
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <DataRefreshProvider>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="create" element={<CreatePage />} />
                <Route path="urls" element={<ManageUrlsPage />} />
                <Route path="analytics" element={<AnalyticsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </Suspense>
        </DataRefreshProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
