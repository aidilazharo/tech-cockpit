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
import { openOfflineDatabase, syntheticMe } from './database'

function Shell() {
  return <div className="flex min-h-dvh flex-col bg-surface-default text-text-default">
    <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-divider-default bg-surface-default px-4 py-3">
      <Link to="/"><Brand /></Link>
    </header>
    <div className="flex flex-1 flex-col md:flex-row">
      <nav aria-label="Main navigation" className="shrink-0 border-b border-divider-default md:w-60 md:border-b-0 md:border-r"><SideNav /></nav>
      <main className="mx-auto flex w-full min-w-0 max-w-480 flex-col gap-6 p-4 md:p-8"><Outlet context={syntheticMe} /></main>
    </div>
  </div>
}
function Welcome() {
  const [cacheStatus, setCacheStatus] = useState(() => 'serviceWorker' in navigator ? 'Preparing application…' : 'Browser caching is unavailable.')
  useEffect(() => {
    let active = true
    if (!('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(async () => {
      if (!navigator.serviceWorker.controller) await new Promise<void>(resolve => {
        const changed = () => { if (navigator.serviceWorker.controller) { navigator.serviceWorker.removeEventListener('controllerchange', changed); resolve() } }
        navigator.serviceWorker.addEventListener('controllerchange', changed)
        changed()
      })
      if (active) setCacheStatus('Application ready.') }).catch(() => { if (active) setCacheStatus('Browser caching is unavailable. Reconnect if needed.') })
    return () => { active = false }
  }, [])
  return <>
    <div className="flex flex-col gap-2">
      <h1 className="heading-1">Welcome to TechCockpit</h1>
      <p className="text-text-subdued">Your workspace for technology governance, project management and enterprise reporting.</p>
      <p id="application-status" role="status" className="text-sm text-text-subdued">{cacheStatus}</p>
    </div>
    <div className="grid gap-4 md:grid-cols-2">
      <section className="flex flex-col gap-3 rounded-card border border-divider-default p-5">
        <h2 className="heading-3">PMO Tools</h2>
        <p className="text-text-subdued">Initiate projects, manage project teams and check project eligibility.</p>
        <Link className="font-semibold text-text-link underline" to="/dev/gate/projects">Open My Projects</Link>
        <Link className="text-text-link underline" to="/dev/gate/project-eligibility">Project eligibility</Link>
      </section>
      <section className="flex flex-col gap-3 rounded-card border border-divider-default p-5">
        <h2 className="heading-3">Tech Control Tower</h2>
        <p className="text-text-subdued">Review technology performance, reporting commentary and AI readiness.</p>
        <Link className="font-semibold text-text-link underline" to="/dev/tct/tech-to-enterprise">Open Tech-to-Enterprise View</Link>
        <Link className="text-text-link underline" to="/dev/tct/ai-readiness">AI update readiness</Link>
      </section>
    </div>
    <p className="text-sm text-text-subdued">Records are stored on this browser only. Use sample records only. Live enterprise integrations are not connected.</p>
  </>
}
export async function startOffline() {
  const database = await openOfflineDatabase()
  setOfflineTransport(database.request)
  useAuthStore.setState({ status: 'signed-in', me: syntheticMe })
  const router = createHashRouter([{ element: <Shell />, children: [
    { index: true, element: <Welcome /> },
    { path: 'dev/gate/projects', element: <GateProjectsPage /> },
    { path: 'dev/gate/project-eligibility', element: <ProjectEligibilityPage /> },
    { path: 'dev/tct/tech-to-enterprise', element: <TctReportingPage /> },
    { path: 'dev/tct/ai-readiness', element: <Br55ReadinessPage /> },
    { path: '*', element: <><h1 className="heading-1">Page not available</h1><Link to="/">Return home</Link></> },
  ] }])
  createRoot(document.getElementById('root')!).render(<QueryClientProvider client={createQueryClient(true)}><ThemeController /><RouterProvider router={router} /></QueryClientProvider>)
}
