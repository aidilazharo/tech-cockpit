import { useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Button, Tag } from '../../components/qi'
import { api } from '../../lib/api'
import { BR_CHANGE_CLASS, type BrTrackerModule } from './br-change'
import { useTraceStore } from './trace-store'

interface Preview {
  uiPath: string
  apiPath: string
  label: string
}

interface ImplementationLink {
  jiraId: string
  status: 'domain-policy-only' | 'pending' | 'partial-business-implementation'
  sourcePath: string | null
  preview: Preview | null
}

interface BrEntry {
  brId: string
  module: string
  title: string
  taskIds: string[]
  domainJiraIds: string[]
  sourcePath: string
  verifiedComplete: number
  implementationStatus: string
  uiIntegrated: boolean
  apiIntegrated: boolean
  implementationLinks?: ImplementationLink[]
  preview?: Preview | null
}

const LINK_CLASS = 'text-sm underline ' + BR_CHANGE_CLASS

/** Only explicit evidence is linked. No invented business routes. */
function taskLink(entry: BrEntry, id: string): ImplementationLink {
  const mapped = entry.implementationLinks?.find(item => item.jiraId === id)
  if (mapped) return mapped
  const implemented = entry.domainJiraIds.includes(id)
  return { jiraId: id, status: implemented ? 'domain-policy-only' : 'pending',
    sourcePath: implemented ? entry.sourcePath : null, preview: null }
}

function ImplementationId({ entry, id }: { entry: BrEntry; id: string }) {
  const target = taskLink(entry, id)
  if (target.preview) return <Link className={LINK_CLASS} to={target.preview.uiPath + '?jira=' + encodeURIComponent(id)}>{id}</Link>
  if (target.sourcePath) return <span className={"text-sm " + BR_CHANGE_CLASS}>{id} — Policy only</span>
  return <span className="text-sm text-text-subdued">{id} — Pending</span>
}

/** Development-only inventory; it deliberately does not label unrelated business pages. */
export function TraceabilityPanel({ module, initialBr = 'BR-057' }: { module?: BrTrackerModule; initialBr?: string } = {}) {
  const [selected, setSelected] = useState(initialBr)
  const traceEnabled = useTraceStore(state => state.enabled)
  const catalogue = useQuery({
    queryKey: ['dev-traceability'],
    queryFn: () => api<{ items: BrEntry[] }>('/api/v1/dev/traceability'),
    retry: false,
  })
  const items = catalogue.data?.items.filter(item => !module || item.module === module)
  const detail = useQuery({
    queryKey: ['dev-traceability', selected],
    queryFn: () => api<BrEntry>('/api/v1/dev/traceability/' + selected),
    retry: false,
    enabled: !!items?.some(item => item.brId === selected),
  })
  const entry = detail.data
  return (
    <section aria-label="BR / JIRA traceability" className="flex flex-col gap-3 rounded-card border border-divider-default p-4">
      <h2 className={"heading-3 " + BR_CHANGE_CLASS}>BR / JIRA traceability</h2>
      <p className="text-sm text-text-subdued">Development inventory. Dark blue identifies BR-related menus and titles; unchanged pages retain their normal colours. Only an available application preview or API is linked. Policy-only and pending tasks have no integrated business screen.</p>
      <p role="status" className="text-sm font-semibold">{traceEnabled ? 'API trace ON — technical references and console logging enabled' : 'API trace OFF — turn on BR / JIRA to inspect technical references'}</p>
      {catalogue.isPending && <p role="status">Loading BR catalogue…</p>}
      {catalogue.isError && <p role="alert">BR catalogue unavailable. Deploy the matching development backend.</p>}
      {items && (
        <>
          <p className="text-sm">{items.length} BRs · {items.reduce((sum, item) => sum + item.taskIds.length, 0)} Jira items · {items.reduce((sum, item) => sum + item.verifiedComplete, 0)} verified complete</p>
          <label className={"flex flex-col gap-1 text-sm font-semibold " + BR_CHANGE_CLASS}>
            Select BR
            <select value={selected} onChange={event => setSelected(event.target.value)} className={"min-h-10 w-full rounded-button border border-divider-default bg-surface-default px-3 " + BR_CHANGE_CLASS}>
              {items.map(item => <option key={item.brId} value={item.brId}>{traceEnabled ? item.brId + ' — ' : ''}{item.title}</option>)}
            </select>
          </label>
          {detail.isPending && <p role="status">Loading references…</p>}
          {detail.isError && <p role="alert">BR references unavailable.</p>}
          {entry && (
            <>
              <div className="flex flex-wrap items-center gap-2">
                {traceEnabled && <span className={"text-sm " + BR_CHANGE_CLASS}>{entry.brId}</span>}
                <span className={"text-sm " + BR_CHANGE_CLASS}>{entry.module}</span>
              </div>
              {entry.preview && <Link className={LINK_CLASS} to={entry.preview.uiPath}>{entry.preview.label}</Link>}
              <h3 className={"font-semibold " + BR_CHANGE_CLASS}>{entry.title}</h3>
              <p className="text-sm">{entry.implementationStatus === 'partial-business-implementation' ? 'Partial development business workflow · Acceptance pending' : 'Domain policy only · Business integration pending'} · {entry.verifiedComplete} of {entry.taskIds.length} verified complete</p>
              {traceEnabled && <>
              <div className="flex flex-col gap-1">
                <h4 className={"text-sm font-semibold " + BR_CHANGE_CLASS}>Domain implementation references</h4>
                <div className="flex flex-wrap gap-1">
                  {entry.domainJiraIds.map(id => <Tag key={id}><ImplementationId entry={entry} id={id} /></Tag>)}
                </div>
                {traceEnabled && <p className="break-all text-sm text-text-subdued">Backend policy: <code>{entry.sourcePath}</code></p>}
              </div>
              <div className="flex flex-col gap-1">
                <h4 className={"text-sm font-semibold " + BR_CHANGE_CLASS}>Jira tasks and implementation destinations</h4>
                <ul className="flex flex-col gap-2">
                  {entry.taskIds.map(id => {
                    const target = taskLink(entry, id)
                    return (
                      <li key={id} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-divider-default pb-2">
                        <ImplementationId entry={entry} id={id} />
                        {target.status === 'partial-business-implementation' && <span className="text-sm text-text-subdued">Partial development implementation</span>}
                        {target.preview && import.meta.env.MODE !== 'offline' && <a className={LINK_CLASS} href={target.preview.apiPath} target="_blank" rel="noreferrer">{target.status === 'partial-business-implementation' ? 'Read API (GET)' : 'Run API (GET)'}</a>}
                        {!target.preview && <span className="text-sm text-text-subdued">No integrated UI/API</span>}
                        {traceEnabled && <span className="break-all text-sm text-text-subdued">Requirements: <code>JIRA/{id.toLowerCase()}.md</code></span>}
                      </li>
                    )
                  })}
                </ul>
                {traceEnabled && <p className="break-all text-sm text-text-subdued">Checklist: <code>JIRA/{entry.brId}-IMPLEMENTATION.md</code></p>}
              </div>
              <Button variant="secondary" onClick={() => void detail.refetch()}>Inspect API trace again</Button>
              </>}
            </>
          )}
        </>
      )}
    </section>
  )
}
