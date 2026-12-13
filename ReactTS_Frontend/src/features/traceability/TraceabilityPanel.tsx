import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button, Tag } from '../../components/qi'
import { api } from '../../lib/api'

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
export function TraceabilityPanel() {
  const [selected, setSelected] = useState('BR-057')
  const catalogue = useQuery({
    queryKey: ['dev-traceability'],
    queryFn: () => api<{ items: BrEntry[] }>('/api/v1/dev/traceability'),
    retry: false,
  })
  const detail = useQuery({
    queryKey: ['dev-traceability', selected],
    queryFn: () => api<BrEntry>('/api/v1/dev/traceability/' + selected),
    retry: false,
    enabled: !!catalogue.data,
  })
  const entry = detail.data
  return (
    <section aria-label="BR / JIRA traceability" className="flex flex-col gap-3 rounded-card border border-divider-default p-4">
      <h2 className="heading-3">BR / JIRA traceability</h2>
      <p className="text-sm text-text-subdued">Development inventory. Existing business pages are unmapped until their implementation is explicitly linked. Domain references do not mean end-to-end delivery.</p>
      {catalogue.isPending && <p role="status">Loading BR catalogue…</p>}
      {catalogue.isError && <p role="alert">BR catalogue unavailable. Deploy the matching development backend.</p>}
      {catalogue.data && (
        <>
          <p className="text-sm">{catalogue.data.items.length} BRs · {catalogue.data.items.reduce((sum, item) => sum + item.taskIds.length, 0)} Jira items · {catalogue.data.items.reduce((sum, item) => sum + item.verifiedComplete, 0)} verified complete</p>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Select BR
            <select value={selected} onChange={event => setSelected(event.target.value)} className="min-h-10 w-full rounded-button border border-divider-default bg-surface-default px-3 text-text-default">
              {catalogue.data.items.map(item => <option key={item.brId} value={item.brId}>{item.brId} — {item.title}</option>)}
            </select>
          </label>
          {detail.isPending && <p role="status">Loading references…</p>}
          {detail.isError && <p role="alert">BR references unavailable.</p>}
          {entry && (
            <>
              <div className="flex flex-wrap items-center gap-2"><Tag>{entry.brId}</Tag><span className="text-sm">{entry.module}</span></div>
              <h3 className="font-semibold">{entry.title}</h3>
              <p className="text-sm">Domain policy only · UI/API business integration pending · {entry.verifiedComplete} of {entry.taskIds.length} verified complete</p>
              <div className="flex flex-col gap-1">
                <h4 className="text-sm font-semibold">Domain implementation references</h4>
                <div className="flex flex-wrap gap-1">
                  {entry.domainJiraIds.map(id => <Tag key={id}>{id}</Tag>)}
                </div>
                <a className="break-all text-sm text-text-link underline" href={SOURCE + entry.sourcePath} target="_blank" rel="noreferrer">View backend policy source</a>
              </div>
              <div className="flex flex-col gap-1">
                <h4 className="text-sm font-semibold">All Jira tracker items</h4>
                <div className="flex flex-wrap gap-2">
                  {entry.taskIds.map(id => <a key={id} className="text-sm text-text-link underline" href={SOURCE + 'JIRA/' + id.toLowerCase() + '.md'} target="_blank" rel="noreferrer">{id}</a>)}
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
