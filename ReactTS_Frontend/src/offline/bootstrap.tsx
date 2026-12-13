/* eslint-disable react-refresh/only-export-components -- isolated static entry point; never hot-reloaded */
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { createHashRouter, Link, Outlet, RouterProvider } from 'react-router'
import { useEffect, useState } from 'react'
import { createQueryClient } from '../lib/query-client'
import { setOfflineTransport } from '../lib/api'
import { useAuthStore } from '../auth/auth-store'
import { ThemeController } from '../theme/ThemeController'
import { Brand } from '../app-shell/Brand'
import { SideNav } from '../app-shell/SideNav'
import { GateProjectsPage } from '../features/gate/GateProjectsPage'
import { TctReportingPage } from '../features/tct/TctReportingPage'
import { ProjectEligibilityPage } from '../features/traceability/ProjectEligibilityPage'
import { Br55ReadinessPage } from '../features/traceability/Br55ReadinessPage'
import { BrTrackerPage } from '../features/traceability/BrTrackerPage'
import { BR_TRACKERS } from '../features/traceability/br-change'
import { useTraceStore } from '../features/traceability/trace-store'
import { openOfflineDatabase, syntheticMe } from './database'

function Shell({ download }: { download: () => Promise<void> }) {
  const trace = useTraceStore(state => state.enabled)
  const toggle = useTraceStore(state => state.toggle)
  const [status, setStatus] = useState('')
  return <div className="min-h-dvh bg-surface-default text-text-default">
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-divider-default p-4">
      <Link to="/"><Brand /></Link>
      <div className="flex flex-wrap items-center gap-3">
        <button className="rounded-button border border-divider-default px-3 py-2" aria-label="BR / JIRA" aria-pressed={trace} onClick={toggle}>BR / JIRA {trace ? 'ON' : 'OFF'}</button>
        <button className="rounded-button border border-divider-default px-3 py-2" onClick={() => void download().then(() => setStatus('SQLite export prepared.')).catch(() => setStatus('SQLite export failed.'))}>Export SQLite</button>
      </div>
    </header>
    <div role="note" className="border-b border-divider-default p-3 text-sm font-semibold">OFFLINE EDITION · SYNTHETIC DATA ONLY · Not connected to AIA systems. Do not enter real business or personal data. {status}</div>
    <div className="flex flex-col md:flex-row">
      <nav aria-label="Offline navigation" className="shrink-0 border-b border-divider-default md:w-60 md:border-r"><SideNav /></nav>
      <main className="mx-auto flex w-full min-w-0 max-w-480 flex-col gap-6 p-4 md:p-8"><Outlet context={syntheticMe} /></main>
    </div>
  </div>
}
function Welcome() {
  const [cacheStatus, setCacheStatus] = useState(() => 'serviceWorker' in navigator ? 'Preparing offline cache…' : 'Offline cache unavailable in this browser.')
  useEffect(() => {
    let active = true
    if (!('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(async () => {
      if (!navigator.serviceWorker.controller) await new Promise<void>(resolve => {
        const changed = () => { if (navigator.serviceWorker.controller) { navigator.serviceWorker.removeEventListener('controllerchange', changed); resolve() } }
        navigator.serviceWorker.addEventListener('controllerchange', changed)
        changed()
      })
      if (active) setCacheStatus('Offline cache ready. You can disconnect the network.') }).catch(() => { if (active) setCacheStatus('Offline cache unavailable. Keep this page open or reconnect.') })
    return () => { active = false }
  }, [])
  return <><h1 className="heading-1">Tech Cockpit — Offline edition</h1>
    <p>PMO Tools and Tech Control Tower use the existing development screens and a browser-local SQLite database. After the offline cache is ready, this site works without the network.</p>
    <p id="offline-cache-status" role="status">{cacheStatus}</p>
    <p>Projects and commentary are stored on this browser only. Export a SQLite copy for backup. Clearing site data removes local records. No live authentication, approvals, TRM, SAD, vendor management, notifications or external integration is available in this edition.</p>
    <Link className="text-text-link underline" to="/dev/gate/projects">Open My Projects</Link>
    <Link className="text-text-link underline" to="/dev/tct/tech-to-enterprise">Open Tech-to-Enterprise View</Link></>
}
export async function startOffline() {
  const database = await openOfflineDatabase()
  setOfflineTransport(database.request)
  useAuthStore.setState({ status: 'signed-in', me: syntheticMe })
  const router = createHashRouter([{ element: <Shell download={database.download} />, children: [
    { index: true, element: <Welcome /> },
    { path: 'dev/gate/projects', element: <GateProjectsPage /> },
    { path: 'dev/gate/project-eligibility', element: <ProjectEligibilityPage /> },
    { path: 'dev/tct/tech-to-enterprise', element: <TctReportingPage /> },
    { path: 'dev/tct/ai-readiness', element: <Br55ReadinessPage /> },
    { path: 'dev/br/gate', element: <BrTrackerPage key="gate" tracker={BR_TRACKERS.gate} /> },
    { path: 'dev/br/tct', element: <BrTrackerPage key="tct" tracker={BR_TRACKERS.tct} /> },
    { path: '*', element: <><h1 className="heading-1">Not available offline</h1><Link to="/">Return home</Link></> },
  ] }])
  createRoot(document.getElementById('root')!).render(<QueryClientProvider client={createQueryClient(true)}><ThemeController /><RouterProvider router={router} /></QueryClientProvider>)
}
