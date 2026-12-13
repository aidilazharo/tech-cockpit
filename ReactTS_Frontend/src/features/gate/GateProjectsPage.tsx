import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { useMe } from '../../auth/use-me'
import { Button, Dropdown, PageMessage, Tag, Textarea, TextField } from '../../components/qi'
import { api } from '../../lib/api'
import { BR_CHANGE_CLASS, canViewBrTracker } from '../traceability/br-change'
import { useTraceStore } from '../traceability/trace-store'
import { GateProjectSchema, GateProjectsSchema, type GateProject } from './gate-project.schemas'

const PATH = '/api/v1/dev/gate/projects'
const KEY = ['gate', 'projects'] as const
const PORTFOLIOS = ['Agency Distribution', 'Partnership Distribution', 'Corporate Solution', 'Health and Claims',
  'Marketing', 'Operations', 'Technology', 'Risk and Compliance', 'Finance and Actuarial'] as const

function Trace({ ids }: { ids: string[] }) {
  const enabled = useTraceStore(state => state.enabled)
  return enabled ? <div className="flex flex-wrap gap-2">{ids.map(id => <Tag className={BR_CHANGE_CLASS} key={id}>{id}</Tag>)}</div> : null
}

function ProjectReference({ project }: { project: GateProject }) {
  return <section className="flex flex-col gap-4 rounded-card border border-divider-default p-4">
    <h2 className="heading-3">{project.id} — {project.title}</h2>
    <Tag>{project.projectStatus}</Tag>
    <ol aria-label="Workflow progress" className="grid gap-2 md:grid-cols-7">
      {['Project Submission', 'Portfolio Lead Assignment', 'Project Team Assignment', 'Architecture Discovery Workshop', 'Draft Preparation', 'Project Approval', 'Financial Charge Code'].map((stage, index) =>
        <li key={stage} aria-current={index === 1 ? 'step' : undefined} className="rounded-card border border-divider-default p-2 text-sm">
          <span className="font-semibold">{index + 1}. {stage}</span>
          <p className="text-text-subdued">{index === 0 ? 'Completed · Reference only' : index === 1 ? 'Current · Assignment pending' : 'Locked'}</p>
        </li>)}
    </ol>
    <PageMessage variant="informative" title="Project Submission is available for reference only." />
    <dl className="grid gap-3 md:grid-cols-2">
      <div><dt className="font-semibold">Portfolio</dt><dd>{project.portfolio}</dd></div>
      <div><dt className="font-semibold">Initiative Origin</dt><dd>{project.origin}</dd></div>
      <div><dt className="font-semibold">Submitted at (Malaysia time)</dt><dd>{new Intl.DateTimeFormat('en-MY', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kuala_Lumpur' }).format(new Date(project.submittedAt))}</dd></div>
      <div><dt className="font-semibold">Portfolio Lead</dt><dd>Initiator proposed; confirmation pending</dd></div>
      <div className="md:col-span-2"><dt className="font-semibold">Project Overview</dt><dd className="whitespace-pre-wrap break-words">{project.overview}</dd></div>
    </dl>
    <PageMessage variant="warning" title="Further assignment and approval actions are not yet available." />
  </section>
}

function ProjectSubmission({ onSubmitted }: { onSubmitted: (id: string) => void }) {
  const client = useQueryClient()
  const [title, setTitle] = useState('')
  const [overview, setOverview] = useState('')
  const [portfolio, setPortfolio] = useState<string>('Technology')
  const submit = useMutation({
    mutationFn: () => api(PATH, { method: 'POST', schema: GateProjectSchema, body: { title, overview, portfolio, origin: 'New Initiative' } }),
    onSuccess: async project => {
      await client.invalidateQueries({ queryKey: KEY })
      onSubmitted(project.id)
    },
  })
  return <form className="flex flex-col gap-4 rounded-card border border-divider-default p-4" onSubmit={event => { event.preventDefault(); if (title.trim() && overview.trim() && portfolio === 'Technology' && !submit.isPending) submit.mutate() }}>
    <h2 className="heading-3">Project Submission</h2>
    <Trace ids={['BR-059', 'COC-2666', 'COC-2669']} />
    <TextField label="Project Title" required maxLength={200} value={title} onChange={e => setTitle(e.target.value)} disabled={submit.isPending} />
    <Dropdown label="Portfolio" value={portfolio} options={PORTFOLIOS.map(value => ({ value, label: value }))} onValueChange={setPortfolio} disabled={submit.isPending} required />
    {portfolio !== 'Technology' && <PageMessage variant="warning" title="Portfolio Lead routing has not been configured for this portfolio." />}
    <Textarea label="Project Overview" required maxLength={10000} value={overview} onChange={e => setOverview(e.target.value)} disabled={submit.isPending} />
    <TextField label="Initiative Origin" value="New Initiative" readOnly hint="Strategy Plan Y2027 is unavailable until approved portfolio mappings are configured." />
    {submit.isError && <PageMessage variant="error" title="Project submission failed" />}
    <div className="flex justify-end"><Button type="submit" loading={submit.isPending} disabled={!title.trim() || !overview.trim() || portfolio !== 'Technology'}>Submit Project Request</Button></div>
  </form>
}

/** Persistent development business slice, not a completed GATE workflow. */
export function GateProjectsPage() {
  const authorized = canViewBrTracker(useMe())
  const [params, setParams] = useSearchParams()
  const selected = params.get('project')
  const [search, setSearch] = useState('')
  const projects = useQuery({ queryKey: KEY, queryFn: () => api(PATH, { schema: GateProjectsSchema }), enabled: authorized })
  const detail = useQuery({ queryKey: [...KEY, selected], queryFn: () => api(PATH + '/' + encodeURIComponent(selected!), { schema: GateProjectSchema }), enabled: authorized && !!selected })
  if (!authorized) return <><h1 className="heading-1">Access denied</h1><PageMessage variant="warning" title="Development administrator required" /></>
  const items = projects.data?.items ?? []
  const filtered = items.filter(project => (project.id + ' ' + project.title).toLowerCase().includes(search.trim().toLowerCase()))
  return <>
    <h1 className={'heading-1 ' + BR_CHANGE_CLASS}>GATE / PMO — My Projects</h1>
    <PageMessage variant="informative" title="Development environment: synthetic project records only." />
    <Trace ids={['BR-058', 'COC-2658', 'COC-2660']} />
    <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(15rem,1fr)_minmax(0,2fr)]">
      <aside className="flex flex-col gap-3 rounded-card border border-divider-default p-4">
        <Button onClick={() => setParams({})} disabled={!selected}>Initiate New Project</Button>
        <h2 className="heading-3">My Projects</h2>
        <TextField label="Search projects" value={search} onChange={event => setSearch(event.target.value)} />
        {projects.isPending && <p role="status">Loading projects…</p>}
        {projects.isError && <><PageMessage variant="error" title="Unable to load projects" /><Button variant="secondary" onClick={() => void projects.refetch()}>Retry</Button></>}
        {projects.isSuccess && filtered.length === 0 && <p>No matching projects.</p>}
        <div className="flex flex-col gap-2">
          {filtered.map(project => <Button key={project.id} variant="secondary" aria-current={selected === project.id ? 'page' : undefined} onClick={() => setParams({ project: project.id })}>{project.id} — {project.title}</Button>)}
        </div>
        <p className="text-sm text-text-subdued">Showing up to 100 most recently submitted projects.</p>
      </aside>
      <div className="min-w-0">
        {!selected ? <ProjectSubmission onSubmitted={id => setParams({ project: id })} /> :
          detail.isPending ? <p role="status">Loading project…</p> :
          detail.isError ? <><PageMessage variant="error" title="Project unavailable" /><Button variant="secondary" onClick={() => void detail.refetch()}>Retry</Button></> :
          detail.data && <ProjectReference project={detail.data} />}
      </div>
    </div>
  </>
}
