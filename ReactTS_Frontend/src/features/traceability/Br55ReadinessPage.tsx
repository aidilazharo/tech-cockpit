import { useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { useMe } from '../../auth/use-me'
import { PageMessage, Button, Tag } from '../../components/qi'
import { api } from '../../lib/api'
import { BR_CHANGE_CLASS, canViewBrTracker } from './br-change'
import { useTraceStore } from './trace-store'

const PATH = '/api/v1/dev/traceability/BR-055/readiness'
const IDS = ['COC-2623', 'COC-2626', 'COC-2627']

interface ReadinessResponse {
  brId: string
  jiraIds: string[]
  sourcePath: string
  mode: string
  cases: { enabled: boolean; sourceVerified: boolean; targetsDefined: boolean; section: string; allowed: boolean }[]
}

export function Br55ReadinessPage() {
  const me = useMe()
  const traceEnabled = useTraceStore(state => state.enabled)
  const [params] = useSearchParams()
  const authorized = canViewBrTracker(me)
  const task = params.get('jira')
  const result = useQuery({
    queryKey: ['dev-br55-readiness'],
    queryFn: () => api<ReadinessResponse>(PATH),
    enabled: authorized,
    retry: false,
  })
  if (!authorized) return <><h1 className="heading-1">You do not have access to this page</h1><PageMessage variant="warning" title="Development administrator required" /></>
  return (
    <>
      {traceEnabled && <Link className="text-text-link underline" to="/dev/br/tct">Back to Tech Control Tower BR tracker</Link>}
      <h1 className={'heading-1 ' + BR_CHANGE_CLASS}>{traceEnabled ? 'BR-055 — ' : ''}AI update readiness</h1>
      {traceEnabled && <div className="flex flex-wrap gap-2">
        {IDS.map(id => <Tag key={id} className={BR_CHANGE_CLASS}>{id}{task === id ? ' (selected)' : ''}</Tag>)}
      </div>}
      <p className="text-text-subdued">Synthetic development policy preview. This executes the existing canPrepareAiUpdate function; it does not generate summaries, read PMO data, or modify reporting sections.</p>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={() => void result.refetch()} loading={result.isFetching}>Run readiness checks</Button>
        {traceEnabled && import.meta.env.MODE !== 'offline' && <a className="text-text-link underline" href={PATH} target="_blank" rel="noreferrer">Open API response (GET)</a>}

      </div>
      <p role="status" className="text-sm font-semibold">{traceEnabled ? 'API trace ON — console logging enabled' : 'API trace OFF — console logging disabled'}</p>
      {traceEnabled && result.data && <p className="break-all text-sm text-text-subdued">Backend policy: <code>{result.data.sourcePath}</code></p>}
      {result.isPending && <p role="status">Running synthetic cases…</p>}
      {result.isError && <PageMessage variant="error" title="Readiness API unavailable">Deploy the matching development backend.</PageMessage>}
      {result.data && (
        <section aria-label="Synthetic readiness results" className="flex flex-col gap-3">
          <h2 className={'heading-3 ' + BR_CHANGE_CLASS}>Section readiness results</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-divider-default">
                <th scope="col" className="p-2">Section</th><th scope="col" className="p-2">AI enabled</th>
                <th scope="col" className="p-2">Verified source</th><th scope="col" className="p-2">Defined target</th>
                <th scope="col" className="p-2">Policy result</th>
              </tr></thead>
              <tbody>{result.data.cases.map((item, index) => (
                <tr key={index} className="border-b border-divider-default">
                  <td className="p-2">{item.section}</td><td className="p-2">{item.enabled ? 'Yes' : 'No'}</td>
                  <td className="p-2">{item.sourceVerified ? 'Yes' : 'No'}</td><td className="p-2">{item.targetsDefined ? 'Yes' : 'No'}</td>
                  <td className="p-2">{item.allowed ? 'Ready to prepare' : 'Blocked'}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
      )}
    </>
  )
}
