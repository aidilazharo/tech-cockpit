import { useState } from 'react'
import { isPerformanceCommentaryCard } from '../../../../NestJS_Backend/src/modules/tct/tct-reporting-options'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMe } from '../../auth/use-me'
import { Button, Dialog, Dropdown, PageMessage, Tag, Textarea } from '../../components/qi'
import { api } from '../../lib/api'
import { BR_CHANGE_CLASS, canViewBrTracker } from '../traceability/br-change'
import { useTraceStore } from '../traceability/trace-store'
import { NoteSchema, NotesSchema, OptionsSchema, type Context, type ReportingOptions } from './tct-reporting.schemas'

const PATH = '/api/v1/dev/tct/commentary'
const KEY = ['tct', 'commentary'] as const
type Editing = { context: Context; section: string; card: string; label: string; text: string; revision: number }

function Dashboard({ options }: { options: ReportingOptions }) {
  const client = useQueryClient()
  const trace = useTraceStore(state => state.enabled)
  const [context, setContext] = useState<Context>(options.baseline)
  const [editing, setEditing] = useState<Editing | null>(null)
  const queryKey = [...KEY, context] as const
  const data = useQuery({ queryKey, queryFn: () => api(PATH + '?' + new URLSearchParams(context).toString(), { schema: NotesSchema }) })
  const mutation = useMutation({
    mutationFn: (draft: Editing) => api(PATH, { method: 'PUT', schema: NoteSchema, body: {
      ...draft.context, section: draft.section, card: draft.card, text: draft.text, revision: draft.revision,
    } }),
    onSuccess: async (_saved, draft) => {
      await client.invalidateQueries({ queryKey: [...KEY, draft.context] })
      setEditing(null)
    },
  })
  const close = () => { if (!mutation.isPending) { setEditing(null); mutation.reset() } }
  const choices = (values: string[]) => values.map(value => ({ value, label: value }))
  const group = (section: string) => {
    const item = options.layout.find(item => item.section === section)!
    return <section key={section} className="flex min-w-0 flex-col gap-3">
      <h2 className="heading-3">{item.title}</h2>
      {trace && <div className="flex flex-wrap gap-2"><Tag className={BR_CHANGE_CLASS}>BR-074</Tag><Tag className={BR_CHANGE_CLASS}>COC-2809</Tag>{section === '2/5' && <><Tag className={BR_CHANGE_CLASS}>BR-052</Tag><Tag className={BR_CHANGE_CLASS}>COC-2602</Tag><Tag className={BR_CHANGE_CLASS}>COC-2604</Tag></>}{item.editable && <><Tag className={BR_CHANGE_CLASS}>BR-050</Tag><Tag className={BR_CHANGE_CLASS}>COC-2580</Tag></>}</div>}
      <div className={item.section === '1/5' ? 'grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4' : item.section === '2/5' ? 'grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-5' : 'grid grid-cols-1 gap-2 sm:grid-cols-2'}>
        {item.cards.map(card => {
          const note = data.data?.items.find(note => note.section === section && note.card === card.id)
          const editablePerformance = isPerformanceCommentaryCard(section, card.id)
          return <article key={card.id} aria-label={card.label} className="flex min-w-0 flex-col gap-2 rounded-card border border-divider-default p-3">
            <h3 className="break-words text-sm font-semibold">{card.label}</h3>
            {section === '1/5' && <p className="text-sm text-text-subdued">KPI data unavailable</p>}
            {section === '2/5' && !editablePerformance ? <p className="text-sm text-text-subdued">{card.id === 'expense' ? 'Actual: awaiting verified Expense Ratio result' : 'Target / Actual: not available'}</p> :
              <><p className="min-h-12 whitespace-pre-wrap break-words text-sm">{note?.text || 'No commentary recorded.'}</p>
                <Button variant="tertiary" size="md" aria-label={'Edit ' + card.label} disabled={!data.isSuccess} onClick={() => { mutation.reset(); setEditing({ context: { ...context }, section, card: card.id, label: card.label, text: note?.text ?? '', revision: note?.revision ?? 0 }) }}>Edit</Button></>}
          </article>
        })}
      </div>
    </section>
  }
  return <>
    <div className="grid items-end gap-3 rounded-card border border-divider-default p-4 md:grid-cols-4">
      <Dropdown label="Reporting Year" disabled={editing !== null} value={context.year} options={choices(options.years)} onValueChange={year => setContext(current => ({ ...current, year }))} />
      <Dropdown label="Reporting Month" disabled={editing !== null} value={context.month} options={choices(options.months)} onValueChange={month => setContext(current => ({ ...current, month }))} />
      <Dropdown label="Function" disabled={editing !== null} value={context.function} options={choices(options.functions)} onValueChange={fn => setContext(current => ({ ...current, function: fn }))} />
      <Button variant="secondary" disabled={editing !== null} onClick={() => setContext(options.baseline)}>Reset</Button>
      {trace && <div className="flex flex-wrap gap-2 md:col-span-4"><Tag className={BR_CHANGE_CLASS}>BR-053</Tag><Tag className={BR_CHANGE_CLASS}>COC-2610</Tag><Tag className={BR_CHANGE_CLASS}>BR-077</Tag><Tag className={BR_CHANGE_CLASS}>COC-2845</Tag></div>}
    </div>
    <p className="text-sm text-text-subdued">Synthetic development reporting context: {context.year}/{context.month} · {context.function}. Commentary is not published. No KPI values are fabricated.</p>
    {data.isPending && <p role="status">Loading reporting commentary…</p>}
    {data.isError && <PageMessage variant="error" title="Unable to load reporting commentary" action={<Button variant="tertiary" onClick={() => void data.refetch()}>Retry</Button>} />}
    <div className="grid min-w-0 gap-6 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-4">{group('1/5')}{group('3/5')}</div>
      <div className="flex min-w-0 flex-col gap-4">{group('2/5')}{group('4/5')}</div>
    </div>
    <Dialog open={editing !== null} onClose={close} title={'Edit ' + (editing?.label ?? 'commentary')} description="Only the selected card and reporting context will change."
      actions={<><Button variant="secondary" onClick={close} disabled={mutation.isPending}>Cancel</Button><Button loading={mutation.isPending} disabled={!editing} onClick={() => { if (editing) mutation.mutate(editing) }}>Save</Button></>}>
      {editing && <Textarea label="Commentary" value={editing.text} maxLength={10000} disabled={mutation.isPending} onChange={event => setEditing({ ...editing, text: event.target.value })} />}
      {mutation.isError && <PageMessage variant="error" title="Commentary not saved">The record may have changed. Cancel, reload, and try again.</PageMessage>}
    </Dialog>
  </>
}

export function TctReportingPage() {
  const authorized = canViewBrTracker(useMe())
  const options = useQuery({ queryKey: ['tct', 'reporting-options'], queryFn: () => api(PATH + '/options', { schema: OptionsSchema }), enabled: authorized })
  if (!authorized) return <><h1 className="heading-1">Access denied</h1><PageMessage variant="warning" title="Development administrator required" /></>
  return <>
    <h1 className={'heading-1 ' + BR_CHANGE_CLASS}>Tech-to-Enterprise View</h1>
    <PageMessage variant="informative" title="Development environment: synthetic commentary only." />
    {options.isPending && <p role="status">Loading reporting options…</p>}
    {options.isError && <PageMessage variant="error" title="Reporting configuration unavailable" action={<Button variant="tertiary" onClick={() => void options.refetch()}>Retry</Button>} />}
    {options.data && <Dashboard options={options.data} />}
  </>
}
