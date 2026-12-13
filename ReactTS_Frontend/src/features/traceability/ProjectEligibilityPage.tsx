import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useMe } from '../../auth/use-me'
import { Button, PageMessage, Tag } from '../../components/qi'
import { api } from '../../lib/api'
import { BR_CHANGE_CLASS, canViewBrTracker } from './br-change'
import { useTraceStore } from './trace-store'

const PATH = '/api/v1/dev/traceability/BR-057/eligibility'
type Eligibility = 'eligible' | 'ineligible' | 'unknown'

/** A real server-side calculation, not an approval, project record or live workflow. */
export function ProjectEligibilityPage() {
  const authorized = canViewBrTracker(useMe())
  const traceEnabled = useTraceStore(state => state.enabled)
  const [amount, setAmount] = useState('')
  const result = useMutation({
    mutationFn: (totalMyr: string) => api<{ eligibility: Eligibility; totalMyr: string | null }>(PATH + '?totalMyr=' + encodeURIComponent(totalMyr)),
  })
  if (!authorized) return <><h1 className="heading-1">You do not have access to this page</h1><PageMessage variant="warning" title="Development administrator required" /></>
  return <>
    {traceEnabled && <Link className="text-text-link underline" to="/dev/br/gate">Back to GATE / PMO tracker</Link>}
    <h1 className={'heading-1 ' + BR_CHANGE_CLASS}>Project eligibility</h1>
    {traceEnabled && <div className="flex flex-wrap gap-2"><Tag className={BR_CHANGE_CLASS}>BR-057</Tag><Tag className={BR_CHANGE_CLASS}>COC-2646</Tag></div>}
    <p className="text-text-subdued">Development policy preview. Check whether an implementation cost qualifies for the MVP1a route. No project is created or approved.</p>
    <form className="flex max-w-lg flex-col gap-3 rounded-card border border-divider-default p-4" onSubmit={event => { event.preventDefault(); result.mutate(amount) }}>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Total implementation cost (MYR)
        <input className="min-h-10 rounded-button border border-divider-default bg-surface-default px-3" value={amount} maxLength={64} inputMode="decimal" onChange={event => { setAmount(event.target.value); result.reset() }} placeholder="249999.99" />
      </label>
      <p className="text-sm text-text-subdued">Enter a non-negative decimal amount without commas. The route requires a total strictly below RM250,000.</p>
      <Button type="submit" loading={result.isPending}>Check eligibility</Button>
      {result.isError && <PageMessage variant="error" title="Eligibility check unavailable" />}
      {result.data && <div role="status" className="flex flex-col gap-1">
        <h2 className="font-semibold">{result.data.eligibility === 'eligible' ? 'Eligible for MVP1a' : result.data.eligibility === 'ineligible' ? 'Not eligible for MVP1a' : 'Eligibility unknown'}</h2>
        <p className="text-sm text-text-subdued">This is a policy result only. An approval or alternative route is not inferred.</p>
      </div>}
      {traceEnabled && <p className="break-all text-sm text-text-subdued">API: <code>{PATH}</code></p>}
    </form>
  </>
}
