import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button, Tag } from '../../components/qi'
import { api } from '../../lib/api'
import { BR_CHANGE_CLASS, type BrTrackerModule } from './br-change'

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
}

const SOURCE = 'https://github.com/aidilazharo/tech-cockpit/blob/release/'

/** Development-only inventory; it deliberately does not label unrelated business pages. */
export function TraceabilityPanel({ module, initialBr = 'BR-057' }: { module?: BrTrackerModule; initialBr?: string } = {}) {
  const [selected, setSelected] = useState(initialBr)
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
      <p className="text-sm text-text-subdued">Development inventory. Dark blue identifies BR-related menus and titles; unchanged pages retain their normal colours. Domain references do not mean end-to-end delivery.</p>
      {catalogue.isPending && <p role="status">Loading BR catalogue…</p>}
      {catalogue.isError && <p role="alert">BR catalogue unavailable. Deploy the matching development backend.</p>}
      {items && (
        <>
          <p className="text-sm">{items.length} BRs · {items.reduce((sum, item) => sum + item.taskIds.length, 0)} Jira items · {items.reduce((sum, item) => sum + item.verifiedComplete, 0)} verified complete</p>
          <label className={"flex flex-col gap-1 text-sm font-semibold " + BR_CHANGE_CLASS}>
            Select BR
            <select value={selected} onChange={event => setSelected(event.target.value)} className={"min-h-10 w-full rounded-button border border-divider-default bg-surface-default px-3 " + BR_CHANGE_CLASS}>
              {items.map(item => <option key={item.brId} value={item.brId}>{item.brId} — {item.title}</option>)}
            </select>
          </label>
          {detail.isPending && <p role="status">Loading references…</p>}
          {detail.isError && <p role="alert">BR references unavailable.</p>}
          {entry && (
            <>
              <div className="flex flex-wrap items-center gap-2"><Tag className={BR_CHANGE_CLASS}>{entry.brId}</Tag><span className={"text-sm " + BR_CHANGE_CLASS}>{entry.module}</span></div>
              <h3 className={"font-semibold " + BR_CHANGE_CLASS}>{entry.title}</h3>
              <p className="text-sm">Domain policy only · UI/API business integration pending · {entry.verifiedComplete} of {entry.taskIds.length} verified complete</p>
              <div className="flex flex-col gap-1">
                <h4 className={"text-sm font-semibold " + BR_CHANGE_CLASS}>Domain implementation references</h4>
                <div className="flex flex-wrap gap-1">
                  {entry.domainJiraIds.map(id => <Tag key={id} className={BR_CHANGE_CLASS}>{id}</Tag>)}
                </div>
                <a className="break-all text-sm text-text-link underline" href={SOURCE + entry.sourcePath} target="_blank" rel="noreferrer">View backend policy source</a>
              </div>
              <div className="flex flex-col gap-1">
                <h4 className={"text-sm font-semibold " + BR_CHANGE_CLASS}>All Jira tracker items</h4>
                <div className="flex flex-wrap gap-2">
                  {entry.taskIds.map(id => <a key={id} className={"text-sm underline " + BR_CHANGE_CLASS} href={SOURCE + 'JIRA/' + id.toLowerCase() + '.md'} target="_blank" rel="noreferrer">{id}</a>)}
                </div>
                <a className="text-sm text-text-link underline" href={SOURCE + 'JIRA/' + entry.brId + '-IMPLEMENTATION.md'} target="_blank" rel="noreferrer">Open implementation checklist</a>
              </div>
              <Button variant="tertiary" onClick={() => void detail.refetch()}>Inspect API trace again</Button>
            </>
          )}
        </>
      )}
    </section>
  )
}
