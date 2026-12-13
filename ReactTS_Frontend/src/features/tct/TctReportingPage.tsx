import { useState } from 'react'
import { isPerformanceCommentaryCard } from '../../../../NestJS_Backend/src/modules/tct/tct-reporting-options'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMe } from '../../auth/use-me'
import { Button, Dialog, PageMessage, Tag } from '../../components/qi'
import { api } from '../../lib/api'
import { dashboardRole, dashboardAllowed } from '../../../../NestJS_Backend/src/modules/tct/dashboard-access'
import { TctPublishedView, TctPublishedSummary } from './TctPublishedView'
import { BR_CHANGE_CLASS } from '../traceability/br-change'
import { useTraceStore } from '../traceability/trace-store'
import { NoteSchema, NotesSchema, OptionsSchema, type Context, type ReportingOptions } from './tct-reporting.schemas'

import { ReportingFilters, contextAvailable } from './ReportingFilters'
import { useTctReportingContext } from './reporting-context'
import { TctNarrativeEditor, TctNarrativeView } from './TctNarrative'
import { TctUploadPanel } from './TctUploadPanel'
import { TctWorkflowPanel } from './TctWorkflowPanel'
import { TctSummaryPreview } from './TctSummaryControls'
import { TctSyntheticKpi } from './TctSyntheticKpi'

const PATH = '/api/v1/dev/tct/commentary'
const KEY = ['tct', 'commentary'] as const
type Editing = { context: Context; section: string; card: string; label: string; text: string; revision: number }

function Dashboard({ options, userId, govern }: { options: ReportingOptions; userId: string; govern:boolean }) {
  const client = useQueryClient()
  const trace = useTraceStore(state => state.enabled)
  const [context, setContext] = useTctReportingContext(userId, options)
  const [editing, setEditing] = useState<Editing | null>(null)
  const valid = contextAvailable(context, options)
  const queryKey = [...KEY, userId, context] as const
  const data = useQuery({ queryKey, enabled: valid, queryFn: () => api(PATH + '?' + new URLSearchParams(context).toString(), { schema: NotesSchema }) })
  const mutation = useMutation({
    mutationFn: (draft: Editing) => api(PATH, { method: 'PUT', schema: NoteSchema, body: {
      ...draft.context, section: draft.section, card: draft.card, text: draft.text, revision: draft.revision,
    } }),
    onSuccess: async (_saved, draft) => {
      await client.invalidateQueries({ queryKey: [...KEY, userId, draft.context] })
      setEditing(null)
    },
  })
  const close = () => { if (!mutation.isPending) { setEditing(null); mutation.reset() } }
  const group = (section: string) => {
    const item = options.layout.find(item => item.section === section)!
    return <section key={section} className="flex min-w-0 flex-col gap-3">
      <h2 className="heading-3">{item.title}</h2>
      {(section==='3/5'||section==='4/5')&&(govern?<TctSummaryPreview context={context} userId={userId} section={section}/>:<TctPublishedSummary context={context} userId={userId} section={section}/>)}
      {section === '1/5' && <><TctUploadPanel key={JSON.stringify(context)} context={context} userId={userId} disabled={!!editing}/><TctWorkflowPanel key={'workflow'+JSON.stringify(context)} context={context} userId={userId} disabled={!!editing} govern={govern}/></>}
      {trace && <div className="flex flex-wrap gap-2"><Tag className={BR_CHANGE_CLASS}>BR-074</Tag><Tag className={BR_CHANGE_CLASS}>COC-2809</Tag>{section === '2/5' && <><Tag className={BR_CHANGE_CLASS}>BR-052</Tag><Tag className={BR_CHANGE_CLASS}>COC-2602</Tag><Tag className={BR_CHANGE_CLASS}>COC-2604</Tag></>}{item.editable && <><Tag className={BR_CHANGE_CLASS}>BR-050</Tag><Tag className={BR_CHANGE_CLASS}>COC-2580</Tag></>}</div>}
      <div className={item.section === '1/5' ? 'grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4' : item.section === '2/5' ? 'grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-5' : 'grid grid-cols-1 gap-2 sm:grid-cols-2'}>
        {item.cards.map(card => {
          const note = data.data?.items.find(note => note.section === section && note.card === card.id)
          const editablePerformance = isPerformanceCommentaryCard(section, card.id)
          return <article key={card.id} aria-label={card.label} className="flex min-w-0 flex-col gap-2 rounded-card border border-divider-default p-3">
            <h3 className="break-words text-sm font-semibold">{card.label}</h3>
            {section === '1/5' && <p className="text-sm text-text-subdued">KPI data unavailable</p>}
            {section === '2/5' && !editablePerformance ? <TctSyntheticKpi card={card.id} context={context} userId={userId}/> :
              <><TctNarrativeView value={note?.text ?? ''}/>
                <Button variant="tertiary" size="md" aria-label={'Edit ' + card.label} disabled={!data.isSuccess || !!editing || mutation.isPending} onClick={() => { mutation.reset(); setEditing({ context: { ...context }, section, card: card.id, label: card.label, text: note?.text ?? '', revision: note?.revision ?? 0 }) }}>Edit</Button></>}
          </article>
        })}
      </div>
    </section>
  }
  return <>
    <ReportingFilters options={options} context={context} onChange={setContext} disabled={editing !== null} />
    {!valid && <PageMessage variant="warning" title="Reporting context is no longer available">Reset the filters to use the configured baseline. Reporting is not loaded for invalid selections.</PageMessage>}
    <p className="text-sm text-text-subdued">Synthetic development reporting context: {context.year}/{context.month} · {context.function}. Commentary is not published. No KPI values are fabricated.</p>
    {valid && data.isPending && <p role="status">Loading reporting commentary…</p>}
    {valid && data.isError && <PageMessage variant="error" title="Unable to load reporting commentary" action={<Button variant="tertiary" onClick={() => void data.refetch()}>Retry</Button>} />}
    {valid && <div className="grid min-w-0 gap-6 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-4">{group('1/5')}{group('3/5')}</div>
      <div className="flex min-w-0 flex-col gap-4">{group('2/5')}{group('4/5')}</div>
    </div>}
    <Dialog open={editing !== null} onClose={close} title={'Edit ' + (editing?.label ?? 'commentary')} description="Only the selected card and reporting context will change."
      actions={<><Button variant="secondary" onClick={close} disabled={mutation.isPending}>Cancel</Button><Button loading={mutation.isPending} disabled={!editing || !contextAvailable(editing.context, options)} onClick={() => { if (editing && contextAvailable(editing.context, options)) mutation.mutate(editing) }}>Save</Button></>}>
      {editing && <TctNarrativeEditor label="Commentary" value={editing.text} disabled={mutation.isPending} onChange={text => setEditing({ ...editing, text })}/>}
      {mutation.isError && <PageMessage variant="error" title="Commentary not saved">The record may have changed. Cancel, reload, and try again.</PageMessage>}
    </Dialog>
  </>
}

export function TctReportingPage() {
  const me = useMe()
  const role=me?dashboardRole({username:me.user.username,isExternal:me.user.isExternal,isSystemAdmin:me.isSystemAdmin,authMethod:me.authMethod,roles:me.roles}):'none'
  const authorized=dashboardAllowed(role,'read-published')
  const options = useQuery({ queryKey: ['tct', 'reporting-options',me?.user.id], queryFn: () => api(PATH + '/options', { schema: OptionsSchema }), enabled: authorized })
  if (!authorized) return <><h1 className="heading-1">Access denied</h1><PageMessage variant="warning" title="Assigned synthetic reporting role required" /></>
  return <>
    <h1 className={'heading-1 ' + BR_CHANGE_CLASS}>Tech-to-Enterprise View</h1>
    <PageMessage variant="informative" title={role==='exco'?'Synthetic published-only viewer. No official enterprise data.':'Development environment: synthetic commentary only.'} />
    {options.isPending && <p role="status">Loading reporting options…</p>}
    {options.isError && <PageMessage variant="error" title="Reporting configuration unavailable" action={<Button variant="tertiary" onClick={() => void options.refetch()}>Retry</Button>} />}
    {options.data&&me&&(role==='exco'?<TctPublishedView key={me.user.id} userId={me.user.id} options={options.data}/>:<Dashboard key={me.user.id} userId={me.user.id} options={options.data} govern={role==='admin'}/>)}
  </>
}
