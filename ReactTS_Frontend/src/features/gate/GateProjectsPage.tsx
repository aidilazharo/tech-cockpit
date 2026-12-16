import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { useMe } from '../../auth/use-me'
import { Button, Dropdown, PageMessage, Tag, Textarea, TextField } from '../../components/qi'
import { api } from '../../lib/api'
import { BR_CHANGE_CLASS, canViewBrTracker } from '../traceability/br-change'
import { useTraceStore } from '../traceability/trace-store'
import { GateProjectSchema, GateProjectsSchema, GateStaffSchema, type GateProject } from './gate-project.schemas'

import { readProjectPreferences, rememberProject, toggleFavorite, visibleRecent, writeProjectPreferences } from './project-preferences'

const PATH = '/api/v1/dev/gate/projects'
const KEY = ['gate', 'projects'] as const
const PORTFOLIOS = ['Agency Distribution', 'Partnership Distribution', 'Corporate Solution', 'Health and Claims',
  'Marketing', 'Operations', 'Technology', 'Risk and Compliance', 'Finance and Actuarial'] as const

function Trace({ ids }: { ids: string[] }) {
  const enabled = useTraceStore(state => state.enabled)
  return enabled ? <div className="flex flex-wrap gap-2">{ids.map(id => <Tag className={BR_CHANGE_CLASS} key={id}>{id}</Tag>)}</div> : null
}

function TeamAssignment({ project }: { project: GateProject }) {
  const client = useQueryClient()
  const [workstreamLeadId, setWorkstream] = useState('')
  const [productManagerId, setProduct] = useState('')
  const staff = useQuery({ queryKey: [...KEY, project.id, 'staff'], queryFn: () => api(PATH + '/' + project.id + '/staff', { schema: GateStaffSchema }) })
  const assign = useMutation({
    mutationFn: () => api(PATH + '/' + project.id + '/team', { method: 'POST', schema: GateProjectSchema, body: { workstreamLeadId, productManagerId } }),
    onSuccess: async updated => { client.setQueryData([...KEY, project.id], updated); await client.invalidateQueries({ queryKey: KEY }) },
  })
  const options = (staff.data?.items ?? []).map(user => ({ value: user.id, label: user.name }))
  return <section className="flex flex-col gap-3">
    <h3 className="heading-4">Project Team Assignment</h3>
    <Trace ids={['BR-060', 'COC-2680', 'COC-2681']} />
    {staff.isPending && <p role="status">Loading synthetic staff…</p>}
    {staff.isError && <PageMessage variant="error" title="Unable to load staff" />}
    <Dropdown label="Workstream Lead" required value={workstreamLeadId} options={options} onValueChange={setWorkstream} disabled={!staff.isSuccess || assign.isPending} />
    <Dropdown label="Product Manager" required value={productManagerId} options={options} onValueChange={setProduct} disabled={!staff.isSuccess || assign.isPending} />
    {assign.isError && <PageMessage variant="error" title="Team assignment failed; reload and verify active staff." />}
    <Button disabled={!workstreamLeadId || !productManagerId || !staff.isSuccess} loading={assign.isPending} onClick={() => assign.mutate()}>Submit Team Assignment</Button>
    <p className="text-sm text-text-subdued">Synthetic staff only. Notifications and real staff routing are not enabled.</p>
  </section>
}

function ProjectReference({ project }: { project: GateProject }) {
  const client = useQueryClient()
  const confirm = useMutation({
    mutationFn: () => api(PATH + '/' + project.id + '/confirm-lead', { method: 'POST', schema: GateProjectSchema }),
    onSuccess: async updated => { client.setQueryData([...KEY, project.id], updated); await client.invalidateQueries({ queryKey: KEY }) },
  })
  const currentStage = project.workflowStage === 'portfolioLead' ? 1 : project.workflowStage === 'projectTeam' ? 2 : 3
  return <section className="flex flex-col gap-4 rounded-card border border-divider-default p-4">
    <h2 className="heading-3">{project.id} — {project.title}</h2>
    <Tag>{project.projectStatus}</Tag>
    <ol aria-label="Workflow progress" className="grid gap-2 md:grid-cols-7">
      {['Project Submission', 'Portfolio Lead Assignment', 'Project Team Assignment', 'Architecture Discovery Workshop', 'Draft Preparation', 'Project Approval', 'Financial Charge Code'].map((stage, index) =>
        <li key={stage} aria-current={index === currentStage ? 'step' : undefined} className="rounded-card border border-divider-default p-2 text-sm">
          <span className="font-semibold">{index + 1}. {stage}</span>
          <p className="text-text-subdued">{index < currentStage ? 'Completed · Reference only' : index === currentStage ? (currentStage === 3 ? 'Current · Workshop pending' : 'Current · Assignment pending') : index === 4 && currentStage === 3 ? 'Parallel · Draft preparation pending' : 'Locked'}</p>
        </li>)}
    </ol>
    <PageMessage variant="informative" title="Project Submission is available for reference only." />
    <dl className="grid gap-3 md:grid-cols-2">
      <div><dt className="font-semibold">Portfolio</dt><dd>{project.portfolio}</dd></div>
      <div><dt className="font-semibold">Initiative Origin</dt><dd>{project.origin}</dd></div>
      <div><dt className="font-semibold">Submitted at (Malaysia time)</dt><dd>{new Intl.DateTimeFormat('en-MY', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kuala_Lumpur' }).format(new Date(project.submittedAt))}</dd></div>
      <div><dt className="font-semibold">Portfolio Lead</dt><dd>{project.workflowStage === 'portfolioLead' ? 'Initiator proposed; confirmation pending' : 'Initiator confirmed'}</dd></div>
      <div className="md:col-span-2"><dt className="font-semibold">Project Overview</dt><dd className="whitespace-pre-wrap break-words">{project.overview}</dd></div>
    </dl>
    {project.workflowStage === 'portfolioLead' && <section className="flex flex-col gap-3">
      <h3 className="heading-4">Portfolio Lead Assignment</h3>
      <Trace ids={['BR-060', 'COC-2675', 'COC-2677']} />
      <Button loading={confirm.isPending} onClick={() => confirm.mutate()}>I will remain as Portfolio Lead</Button>
      {confirm.isError && <PageMessage variant="error" title="Lead confirmation failed" />}
      <PageMessage variant="warning" title="Replacement Portfolio Lead requires approved routing and notification configuration." />
    </section>}
    {project.workflowStage === 'projectTeam' && <TeamAssignment key={project.id} project={project} />}
    {project.workflowStage === 'architectureDiscovery' && <><PageMessage variant="success" title="Required project roles assigned" /><PageMessage variant="warning" title="Architecture workshop and draft preparation are not yet available." /></>}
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
  const me = useMe()
  if (!canViewBrTracker(me)) return <><h1 className="heading-1">Access denied</h1><PageMessage variant="warning" title="Development administrator required" /></>
  return <AuthorizedProjectsPage key={me.user.id} userId={me.user.id} />
}

function AuthorizedProjectsPage({ userId }: { userId: string }) {
  const preferenceKey = 'techcockpit:project-preferences:' + location.pathname + ':' + userId
  const [preferences, setPreferences] = useState(() => readProjectPreferences(preferenceKey))
  useEffect(() => { writeProjectPreferences(preferenceKey, preferences) }, [preferenceKey, preferences])
  const [params, setParams] = useSearchParams()
  const selected = params.get('project')
  const [search, setSearch] = useState('')
  const projects = useQuery({ queryKey: KEY, queryFn: () => api(PATH, { schema: GateProjectsSchema }) })
  const detail = useQuery({ queryKey: [...KEY, selected], queryFn: () => api(PATH + '/' + encodeURIComponent(selected!), { schema: GateProjectSchema }), enabled: !!selected })
  const items = projects.data?.items ?? []
  const currentIds = items.map(project => project.id)
  const recent = visibleRecent(preferences, currentIds)
  const openProject = (id: string) => {
    setPreferences(value => rememberProject(value, id))
    setParams({ project: id })
  }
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
        {projects.isSuccess && recent.length > 0 && <section aria-label="Recent projects" className="flex flex-col gap-2">
          <h3 className="heading-4">Recent projects</h3>
          {recent.map(id => {
            const project = items.find(item => item.id === id)!
            return <div key={id} className="flex min-w-0 items-center gap-1">
              <Button variant="secondary" className="min-w-0 flex-1" aria-label={'Open recent project ' + id + ' — ' + project.title} aria-current={selected === id ? 'page' : undefined} onClick={() => openProject(id)}>{id} — {project.title}</Button>
              <Button variant="tertiary" aria-label={(preferences.favorites.includes(id) ? 'Remove favorite ' : 'Add favorite ') + id} aria-pressed={preferences.favorites.includes(id)} onClick={() => setPreferences(value => toggleFavorite(value, id))}>{preferences.favorites.includes(id) ? '★' : '☆'}</Button>
            </div>
          })}
          <Button variant="tertiary" onClick={() => setSearch('')}>View All My Projects</Button>
        </section>}
        {projects.isPending && <p role="status">Loading projects…</p>}
        {projects.isError && <><PageMessage variant="error" title="Unable to load projects" /><Button variant="secondary" onClick={() => void projects.refetch()}>Retry</Button></>}
        {projects.isSuccess && filtered.length === 0 && <p>No matching projects.</p>}
        <div className="flex flex-col gap-2">
          {filtered.map(project => <Button key={project.id} variant="secondary" aria-current={selected === project.id ? 'page' : undefined} onClick={() => openProject(project.id)}>{project.id} — {project.title}</Button>)}
        </div>
        <p className="text-sm text-text-subdued">Showing up to 100 most recently submitted projects.</p>
      </aside>
      <div className="min-w-0">
        {!selected ? <ProjectSubmission onSubmitted={openProject} /> :
          detail.isPending ? <p role="status">Loading project…</p> :
          detail.isError ? <><PageMessage variant="error" title="Project unavailable" /><Button variant="secondary" onClick={() => void detail.refetch()}>Retry</Button></> :
          detail.data && <ProjectReference project={detail.data} />}
      </div>
    </div>
  </>
}
