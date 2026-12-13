import { useEffect, useState } from 'react'
import { GateAdministration } from './GateAdministration'
import { GateArchitecture } from './GateReference'
import { GateHistory } from './GateHistory'
import { GateWorkflowPanel } from './GateWorkflowPanel'
import { GateDraftWorkspace } from './GateDraftWorkspace'
import { InitiationRecord } from './gate-draft.schemas'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { useMe } from '../../auth/use-me'
import { Button, Dropdown, PageMessage, Tag, Textarea, TextField } from '../../components/qi'
import { api } from '../../lib/api'
import { BR_CHANGE_CLASS, canViewBrTracker } from '../traceability/br-change'
import { useTraceStore } from '../traceability/trace-store'
import { GateProjectSchema, GateProjectsSchema, GateStaffSchema, GateOptionsSchema, type GateProject } from './gate-project.schemas'

const PATH = '/api/v1/dev/gate/projects'
function useGateKey() { return ['gate', 'projects', useMe().user.id] as const }

type InitiationDraft = { title: string; overview: string; portfolio: string; origin?: 'New Initiative' | 'Strategy Plan Y2027'; strategyProjectId?: string }
type NavigationPrefs = { recent: string[]; favorites: string[]; collapsed: boolean }
const emptyDraft: InitiationDraft = { title: '', overview: '', portfolio: 'Technology' }
const emptyPrefs: NavigationPrefs = { recent: [], favorites: [], collapsed: false }
function readLocal<T>(key: string, fallback: T, valid: (value: unknown) => value is T): T {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    return valid(value) ? value : fallback
  } catch { return fallback }
}
function writeLocal(key: string, value: unknown): boolean {
  try { localStorage.setItem(key, JSON.stringify(value)); return true } catch { return false }
}
function isDraft(value: unknown): value is InitiationDraft {
  if (!value || typeof value !== 'object') return false
  const d = value as Partial<InitiationDraft>
  return typeof d.title === 'string' && d.title.length <= 200 && typeof d.overview === 'string' &&
    d.overview.length <= 10000 && typeof d.portfolio === 'string' && PORTFOLIOS.some(p => p === d.portfolio)
}
function isPrefs(value: unknown): value is NavigationPrefs {
  if (!value || typeof value !== 'object') return false
  const p = value as Partial<NavigationPrefs>
  return typeof p.collapsed === 'boolean' && Array.isArray(p.recent) && p.recent.every(id => typeof id === 'string') &&
    Array.isArray(p.favorites) && p.favorites.every(id => typeof id === 'string')
}
const equalDraft = (left: InitiationDraft, right: InitiationDraft) =>
  left.title === right.title && left.overview === right.overview && left.portfolio === right.portfolio &&
  (left.origin ?? 'New Initiative') === (right.origin ?? 'New Initiative') && (left.strategyProjectId ?? '') === (right.strategyProjectId ?? '')
const hasDraft = (draft: InitiationDraft) => !!(draft.title || draft.overview || draft.portfolio !== 'Technology' || draft.origin === 'Strategy Plan Y2027')
const STAGE_NAMES = ['Project Submission', 'Portfolio Lead Assignment', 'Project Team Assignment', 'Architecture Discovery Workshop', 'Draft Preparation', 'Project Approval', 'Financial Charge Code'] as const
const PORTFOLIOS = ['Agency Distribution', 'Partnership Distribution', 'Corporate Solution', 'Health and Claims',
  'Marketing', 'Operations', 'Technology', 'Risk and Compliance', 'Finance and Actuarial'] as const

function Trace({ ids }: { ids: string[] }) {
  const enabled = useTraceStore(state => state.enabled)
  return enabled ? <div className="flex flex-wrap gap-2">{ids.map(id => <Tag className={BR_CHANGE_CLASS} key={id}>{id}</Tag>)}</div> : null
}

function TeamAssignment({ project }: { project: GateProject }) {
  const client = useQueryClient()
  const KEY = useGateKey()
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
  const KEY = useGateKey()
  const confirm = useMutation({
    mutationFn: () => api(PATH + '/' + project.id + '/confirm-lead', { method: 'POST', schema: GateProjectSchema }),
    onSuccess: async updated => { client.setQueryData([...KEY, project.id], updated); await client.invalidateQueries({ queryKey: KEY }) },
  })
  const [replaceMode, setReplaceMode] = useState(false)
  const [replacement, setReplacement] = useState('')
  const [staffSearch, setStaffSearch] = useState('')
  const canConfirm = project.canConfirmLead ?? true
  const canReplace = project.canReplaceLead ?? project.portfolio === 'Technology'
  const canAssign = project.canAssignTeam ?? true
  const candidates = useQuery({ queryKey: [...KEY, project.id, 'replacement-candidates'], queryFn: () => api(PATH + '/' + project.id + '/replacement-candidates', { schema: GateStaffSchema }), enabled: replaceMode && canConfirm && canReplace && project.workflowStage === 'portfolioLead' })
  const replaceLead = useMutation({ mutationFn: () => api(PATH + '/' + project.id + '/replace-lead', { method: 'POST', schema: GateProjectSchema, body: { leadId: replacement } }), onSuccess: async updated => { setReplaceMode(false); client.setQueryData([...KEY, project.id], updated); await client.invalidateQueries({ queryKey: KEY }) } })
  const [referenceStage, setReferenceStage] = useState<number | null>(null)
  const currentStage = project.workflowStage === 'portfolioLead' ? 1 : project.workflowStage === 'projectTeam' ? 2 : project.workflowStage === 'architectureDiscovery' ? 3 : project.workflowStage === 'projectApproval' ? 5 : 6
  const [draftOpen, setDraftOpen] = useState(false)
  const shownStage = draftOpen && currentStage === 3 ? 4 : referenceStage ?? currentStage
  const isReference = shownStage < currentStage
  return <section className="flex flex-col gap-4 rounded-card border border-divider-default p-4">
    <h2 className="heading-3">{project.id} — {project.title}</h2>
    <Tag>{project.projectStatus}</Tag>
    <ol aria-label="Workflow progress" className="grid gap-2 md:grid-cols-7">
      {STAGE_NAMES.map((stage, index) =>
        <li key={stage} aria-current={index === currentStage ? 'step' : undefined} className="rounded-card border border-divider-default p-2 text-sm">
          <button type="button" className="w-full text-left font-semibold disabled:cursor-not-allowed disabled:opacity-60" disabled={index > currentStage && !(currentStage === 3 && index === 4)} aria-pressed={shownStage === index} onClick={() => { setDraftOpen(index === 4 && currentStage === 3); setReferenceStage(index >= currentStage ? null : index) }}>{index + 1}. {stage}</button>
          <p className="text-text-subdued">{index < currentStage ? 'Completed · Reference only' : index === currentStage ? (currentStage === 3 ? 'Current · Workshop pending' : currentStage >= 5 ? (project.projectStatus==='Execution'?'Completed':'Current · Governance') : 'Current · Assignment pending') : index === 4 && currentStage === 3 ? 'Parallel · Draft preparation pending' : 'Locked'}</p>
        </li>)}
    </ol>
    {isReference && <PageMessage variant="informative" title={STAGE_NAMES[shownStage] + ' is available for reference only.'} />}
    {isReference && shownStage === 1 && <p>Portfolio Lead: {project.leadIsInitiator === false ? 'Replacement assigned' : 'Initiator confirmed'}.</p>}
    {isReference && shownStage === 2 && <dl><dt>Workstream Lead ID</dt><dd>{project.workstreamLeadId}</dd><dt>Product Manager ID</dt><dd>{project.productManagerId}</dd></dl>}
    <dl className="grid gap-3 md:grid-cols-2">
      <div><dt className="font-semibold">Portfolio</dt><dd>{project.portfolio}</dd></div>
      <div><dt className="font-semibold">Initiative Origin</dt><dd>{project.origin}</dd></div>
      <div><dt className="font-semibold">Submitted at (Malaysia time)</dt><dd>{new Intl.DateTimeFormat('en-MY', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kuala_Lumpur' }).format(new Date(project.submittedAt))}</dd></div>
      <div><dt className="font-semibold">Portfolio Lead</dt><dd>{project.portfolio !== 'Technology' ? (project.workflowStage === 'portfolioLead' ? 'Configured lead; confirmation pending' : 'Configured lead confirmed') : project.workflowStage === 'portfolioLead' ? 'Initiator proposed; confirmation pending' : project.leadIsInitiator === false ? 'Replacement assigned' : 'Initiator confirmed'}</dd></div>
      <div className="md:col-span-2"><dt className="font-semibold">Project Overview</dt><dd className="whitespace-pre-wrap break-words">{project.overview}</dd></div>
    </dl>
    {!isReference && canConfirm && project.workflowStage === 'portfolioLead' && <section className="flex flex-col gap-3">
      <h3 className="heading-4">Portfolio Lead Assignment</h3>
      <Trace ids={['BR-060', 'COC-2675', 'COC-2677']} />
      <Button loading={confirm.isPending} disabled={replaceLead.isPending} onClick={() => confirm.mutate()}>{project.portfolio === 'Technology' ? 'I will remain as Portfolio Lead' : 'Accept Portfolio Lead Assignment'}</Button>
      {confirm.isError && <PageMessage variant="error" title="Lead confirmation failed" />}
      {canReplace && <Button variant="secondary" disabled={confirm.isPending || replaceLead.isPending} onClick={() => setReplaceMode(!replaceMode)} aria-expanded={replaceMode}>Assign another Portfolio Lead</Button>}
      {replaceMode && <>
        <TextField label="Search active staff" value={staffSearch} onChange={e => setStaffSearch(e.target.value)} />
        <Dropdown label="Replacement Portfolio Lead" required value={replacement} options={(candidates.data?.items ?? []).filter(user => user.name.toLowerCase().includes(staffSearch.toLowerCase())).map(user => ({ value: user.id, label: user.name }))} onValueChange={setReplacement} disabled={!candidates.isSuccess || replaceLead.isPending} />
        {candidates.isError && <PageMessage variant="error" title="Unable to load replacement candidates" />}
        {candidates.isSuccess && candidates.data.items.length === 0 && <PageMessage variant="warning" title="No other authorized synthetic staff available in this environment" />}
        <PageMessage variant="informative" title={import.meta.env.MODE==='offline'?'Browser simulation: the selected fixture lead is assigned, but the same development session acts on the project. No email is sent.':'Synthetic assignment only. Email notifications are not enabled; the replacement must sign in separately.'} />
        <Button loading={replaceLead.isPending} disabled={!replacement || !candidates.isSuccess || confirm.isPending} onClick={() => replaceLead.mutate()}>Assign Portfolio Lead</Button>
        {replaceLead.isError && <PageMessage variant="error" title="Replacement assignment failed" />}
      </>}
    </section>}
    {!isReference && canAssign && project.workflowStage === 'projectTeam' && <TeamAssignment key={project.id} project={project} />}
    {!isReference && project.workflowStage === 'projectTeam' && !canAssign && <PageMessage variant="informative" title="Awaiting team assignment by the assigned Portfolio Lead" />}
    {!isReference && project.workflowStage === 'architectureDiscovery' && <><PageMessage variant="success" title="Required project roles assigned" />{draftOpen ? <GateDraftWorkspace project={project} /> : <><h3 className="heading-4">Architecture Discovery Workshop</h3><GateArchitecture projectId={project.id}/><PageMessage variant="informative" title="Draft preparation can progress in parallel." /><Button onClick={()=>setDraftOpen(true)}>Start Draft Preparation</Button></>}</>}
    {isReference&&shownStage===3&&<GateArchitecture projectId={project.id}/>}
    {isReference&&shownStage===4&&<GateDraftWorkspace project={{...project,canEditDraft:false}}/>}
    {currentStage >= 3 && <GateWorkflowPanel project={project} readOnly={isReference} />}
    <GateHistory projectId={project.id} />
  </section>
}

function ProjectSubmission({ draft, onDraft, saved, onSubmitted, onSubmitting }: {
  draft: InitiationDraft; onDraft: (draft: InitiationDraft) => void; saved: boolean
  onSubmitted: (id: string) => void; onSubmitting: (pending: boolean) => void
}) {
  const client = useQueryClient()
  const KEY = useGateKey()
  const { title, overview, portfolio } = draft
  const storedDraft = useQuery({ queryKey: [...KEY, 'initiation-draft'], queryFn: () => api(PATH + '/initiation-draft', { schema: InitiationRecord }), staleTime: Infinity, refetchOnWindowFocus: false })
  const [syncEnabled,setSyncEnabled] = useState(false)
  const saveStoredDraft = useMutation({
    mutationFn: (value: { revision: number; data: InitiationDraft }) => api(PATH + '/initiation-draft', { method: 'PUT', schema: InitiationRecord, body: value }),
    onSuccess: record => client.setQueryData([...KEY,'initiation-draft'],record),
    onError: () => setSyncEnabled(false),
  })
  useEffect(() => {
    if (!storedDraft.data || syncEnabled || saveStoredDraft.isError) return
    if (storedDraft.data.data === null || equalDraft(storedDraft.data.data, draft)) setSyncEnabled(true)
  }, [storedDraft.data, syncEnabled, draft, saveStoredDraft.isError])
  const options = useQuery({ queryKey: [...KEY, 'options'], queryFn: () => api(PATH + '/options', { schema: GateOptionsSchema }) })
  const route = options.data?.portfolios.find(item => item.portfolio === portfolio)
  const initiatives = route?.initiatives ?? []
  const origin = initiatives.length && draft.origin === 'Strategy Plan Y2027' ? draft.origin : 'New Initiative'
  const strategy = initiatives.find(item => item.id === draft.strategyProjectId)
  const ready = !!title.trim() && !!overview.trim() && options.isSuccess && !!route?.available && (origin === 'New Initiative' || !!strategy)
  const submit = useMutation({
    mutationFn: () => api(PATH, { method: 'POST', schema: GateProjectSchema, body: { title, overview, portfolio, origin, ...(origin === 'Strategy Plan Y2027' && strategy ? { strategyProjectId: strategy.id } : {}) } }),
    onMutate: () => onSubmitting(true),
    onSuccess: async project => {
      client.setQueryData([...KEY,'initiation-draft'], { revision: 0, updatedAt: null, data: null })
      onSubmitted(project.id)
      await client.invalidateQueries({ queryKey: KEY })
    },
    onSettled: () => onSubmitting(false),
  })
  useEffect(() => {
    if (!syncEnabled || !storedDraft.data || saveStoredDraft.isPending || saveStoredDraft.isError || submit.isPending || submit.isSuccess) return
    const current = storedDraft.data
    if (current.data ? equalDraft(current.data, draft) : !hasDraft(draft)) return
    const timer = window.setTimeout(() => saveStoredDraft.mutate({ revision: current.revision, data: draft }), 750)
    return () => window.clearTimeout(timer)
  }, [syncEnabled, storedDraft.data, draft, saveStoredDraft, submit.isPending, submit.isSuccess])
  async function saveExplicitly() {
    const latest = await storedDraft.refetch()
    if (!latest.isSuccess || !latest.data) return
    if (latest.data.data && !equalDraft(latest.data.data, draft) && !window.confirm('Replace the saved SQLite draft with the current local draft?')) return
    setSyncEnabled(true)
    saveStoredDraft.mutate({ revision: latest.data.revision, data: draft })
  }
  async function restoreExplicitly() {
    const latest = await storedDraft.refetch()
    if (!latest.isSuccess || !latest.data?.data) return
    if (hasDraft(draft) && !equalDraft(latest.data.data, draft) && !window.confirm('Replace current draft with saved SQLite draft?')) return
    saveStoredDraft.reset()
    onDraft(latest.data.data)
    setSyncEnabled(true)
  }
  return <form className="flex flex-col gap-4 rounded-card border border-divider-default p-4" onSubmit={event => { event.preventDefault(); if (ready && !submit.isPending && !saveStoredDraft.isPending) submit.mutate() }}>
    <h2 className="heading-3">Project Submission</h2>
    <Trace ids={['BR-059', 'COC-2666', 'COC-2669']} />
    <TextField label="Project Title" required maxLength={200} value={title} onChange={e => onDraft({ ...draft, title: e.target.value })} disabled={submit.isPending} />
    <Dropdown label="Portfolio" value={portfolio} options={PORTFOLIOS.map(value => ({ value, label: value }))} onValueChange={value => onDraft({ ...draft, portfolio: value, origin: 'New Initiative', strategyProjectId: undefined })} disabled={submit.isPending} required />
    {!(route?.available ?? portfolio === 'Technology') && <PageMessage variant="warning" title="Portfolio Lead routing has not been configured for this portfolio." />}
    <Textarea label="Project Overview" required maxLength={10000} value={overview} onChange={e => onDraft({ ...draft, overview: e.target.value })} disabled={submit.isPending} />
    {route?.leadName && <p>Configured Portfolio Lead: {route.leadName} ({route.leadEmail})</p>}
    {initiatives.length > 0 ? <Dropdown label="Initiative Origin" value={origin} options={['New Initiative', 'Strategy Plan Y2027'].map(value => ({ value, label: value }))} onValueChange={value => onDraft({ ...draft, origin: value === 'Strategy Plan Y2027' ? value : 'New Initiative', strategyProjectId: undefined })} disabled={submit.isPending} /> : <TextField label="Initiative Origin" value="New Initiative" readOnly hint="No verified Strategy Plan Y2027 options available." />}
    {origin === 'Strategy Plan Y2027' && <Dropdown label="Strategy Plan project" required value={strategy?.id ?? ''} options={initiatives.map(item => ({ value: item.id, label: item.title }))} onValueChange={value => onDraft({ ...draft, strategyProjectId: value })} disabled={submit.isPending} />}
    {options.isError && <PageMessage variant="warning" title="Configured initiation options could not be loaded" />}
    <p role="status" className="text-sm text-text-subdued">{hasDraft(draft) ? (saved ? 'Draft saved on this device' : 'Draft not saved: browser storage unavailable. Keep this page open.') : 'Start a project request'}</p>
    <div className="flex flex-wrap gap-2"><Button type="button" variant="secondary" disabled={!storedDraft.isSuccess || saveStoredDraft.isPending || submit.isPending} onClick={()=>void saveExplicitly()}>Save draft to SQLite</Button>
      {storedDraft.data?.data && <Button type="button" variant="secondary" disabled={saveStoredDraft.isPending || submit.isPending} onClick={()=>void restoreExplicitly()}>Restore SQLite draft</Button>}</div>
    {storedDraft.data?.data && !syncEnabled && <PageMessage variant="informative" title="SQLite and local drafts differ. Restore the saved draft or explicitly replace it to resume autosave." />}
    {saveStoredDraft.isError && <PageMessage variant="error" title="SQLite draft save failed or changed; local draft retained." />}
    {saveStoredDraft.isPending && <p role="status">Saving SQLite draft…</p>}
    {storedDraft.data?.data && equalDraft(storedDraft.data.data, draft) && <p role="status">SQLite draft saved.</p>}
    {submit.isError && <PageMessage variant="error" title="Project submission failed" />}
    <div className="flex justify-end"><Button type="submit" loading={submit.isPending} disabled={!ready || saveStoredDraft.isPending}>Submit Project Request</Button></div>
  </form>
}

/** Persistent development business slice, not a completed GATE workflow. */
export function GateProjectsPage() {
  const me = useMe()
  const canInitiate = canViewBrTracker(me)
  const authorized = canInitiate || (import.meta.env.VITE_SQLITE_LOCAL_DEV === 'true' && me.authMethod === 'session' && !me.user.isExternal && me.user.email.endsWith('@example.invalid'))
  const KEY = useGateKey()
  const storageKey = 'techcockpit:gate:' + location.pathname + ':' + me.user.id
  const [draft, setDraft] = useState(() => authorized ? readLocal(storageKey + ':draft', emptyDraft, isDraft) : emptyDraft)
  const [saved, setSaved] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [prefs, setPrefs] = useState(() => authorized ? readLocal(storageKey + ':navigation', emptyPrefs, isPrefs) : emptyPrefs)
  const [viewAll, setViewAll] = useState(false)
  const [queueOnly, setQueueOnly] = useState(false)
  const [favoritesOnly,setFavoritesOnly]=useState(false)
  const [administration,setAdministration]=useState(false)
  function updateDraft(value: InitiationDraft) {
    setDraft(value)
    setSaved(writeLocal(storageKey + ':draft', value))
  }
  function updatePrefs(value: NavigationPrefs) {
    setPrefs(value)
    writeLocal(storageKey + ':navigation', value)
  }
  const [params, setParams] = useSearchParams()
  const selected = params.get('project')
  const [search, setSearch] = useState('')
  const projects = useQuery({ queryKey: KEY, queryFn: () => api(PATH, { schema: GateProjectsSchema }), enabled: authorized })
  const detail = useQuery({ queryKey: [...KEY, selected], queryFn: () => api(PATH + '/' + encodeURIComponent(selected!), { schema: GateProjectSchema }), enabled: authorized && !!selected })
  if (!authorized) return <><h1 className="heading-1">Access denied</h1><PageMessage variant="warning" title="Development administrator required" /></>
  const items = projects.data?.items ?? []
  const visible = new Set(items.map(project => project.id))
  const recentIds = [...new Set(prefs.recent.filter(id => visible.has(id)))].slice(0, 3)
  const actionable = items.filter(project => project.canWorkflowAct || (project.workflowStage === 'portfolioLead' && (project.canConfirmLead ?? true)) || (project.workflowStage === 'projectTeam' && (project.canAssignTeam ?? true)))
  const query = search.trim().toLowerCase()
  const source = queueOnly ? actionable : favoritesOnly ? items.filter(project=>prefs.favorites.includes(project.id)) : viewAll || query ? items : recentIds.map(id => items.find(project => project.id === id)!)
  const filtered = source.filter(project => (project.id + ' ' + project.title).toLowerCase().includes(query))
  function openProject(id: string) {
    if (submitting) return
    updatePrefs({ ...prefs, recent: [id, ...prefs.recent.filter(old => old !== id)].slice(0, 100) })
    setAdministration(false)
    setParams({ project: id })
  }
  function newProject() {
    if (submitting || (hasDraft(draft) && !window.confirm('Discard the saved initiation draft and start a new project?'))) return
    updateDraft(emptyDraft)
    setAdministration(false)
    setParams({})
  }
  return <>
    <h1 className={'heading-1 ' + BR_CHANGE_CLASS}>PMO Tools — My Projects</h1>
    <PageMessage variant="informative" title="Synthetic project records only. Do not enter real enterprise information." />
    <Trace ids={['BR-058', 'COC-2658', 'COC-2660']} />
    <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(15rem,1fr)_minmax(0,2fr)]">
      <aside className="flex flex-col gap-3 rounded-card border border-divider-default p-4" aria-label="Project navigation">
        <Button variant="secondary" onClick={() => updatePrefs({ ...prefs, collapsed: !prefs.collapsed })} aria-expanded={!prefs.collapsed}>{prefs.collapsed ? 'Expand My Projects' : 'Collapse My Projects'}</Button>
        <TextField label="Search projects" value={search} onChange={event => setSearch(event.target.value)} />
        {canInitiate && <><Button onClick={newProject} disabled={submitting}>Initiate New Project</Button>
        <p className="text-sm text-text-subdued">Start a project request</p></>}
        {!prefs.collapsed && <>
        <Button variant="secondary" disabled={submitting} onClick={() => { setQueueOnly(true); setFavoritesOnly(false); setViewAll(false); setSearch('') }} aria-pressed={queueOnly}>My Work Queue ({actionable.length})</Button>
        <h2 className="heading-3">My Projects</h2>
        <Button variant="secondary" onClick={() => { setQueueOnly(false); setFavoritesOnly(false); setViewAll(!viewAll); setSearch('') }} aria-pressed={viewAll && !queueOnly}>{viewAll && !queueOnly ? 'Show recent projects' : 'View All My Projects'}</Button>
        <Button variant="secondary" aria-pressed={favoritesOnly} onClick={()=>{setQueueOnly(false);setViewAll(false);setFavoritesOnly(!favoritesOnly);setSearch('')}}>Favorite Projects</Button>
        <GateAdministration.Entry onClick={()=>{setAdministration(true);setParams({})}}/>
        {projects.isPending && <p role="status">Loading projects…</p>}
        {projects.isError && <><PageMessage variant="error" title="Unable to load projects" /><Button variant="secondary" onClick={() => void projects.refetch()}>Retry</Button></>}
        {projects.isSuccess && filtered.length === 0 && <p>No matching projects.</p>}
        <div className="flex flex-col gap-2">
          {filtered.map(project => <div key={project.id} className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" disabled={submitting} aria-current={selected === project.id ? 'page' : undefined} onClick={() => openProject(project.id)}>{project.id} — {project.title}</Button>
            <button type="button" aria-label={'Favorite ' + project.id} aria-pressed={prefs.favorites.includes(project.id)} onClick={() => updatePrefs({ ...prefs, favorites: prefs.favorites.includes(project.id) ? prefs.favorites.filter(id => id !== project.id) : [...prefs.favorites, project.id] })}>{prefs.favorites.includes(project.id) ? '★' : '☆'}</button>
          </div>)}
        </div>
        <p className="text-sm text-text-subdued">{queueOnly ? 'Pending assignments and authorized governance actions in the available project list.' : viewAll || query ? 'Showing up to 100 most recently submitted projects.' : 'Up to three recently accessed projects.'}</p>
        </>}
      </aside>
      <div className="min-w-0">
        {administration ? <GateAdministration.Panel/> : !selected ? (canInitiate ? <ProjectSubmission draft={draft} onDraft={updateDraft} saved={saved} onSubmitting={setSubmitting} onSubmitted={id => { updateDraft(emptyDraft); updatePrefs({ ...prefs, recent: [id, ...prefs.recent.filter(old => old !== id)].slice(0, 100) }); setParams({ project: id }) }} /> : <PageMessage variant="informative" title="Select an assigned project" />) :
          detail.isPending ? <p role="status">Loading project…</p> :
          detail.isError ? <><PageMessage variant="error" title="Project unavailable" /><Button variant="secondary" onClick={() => void detail.refetch()}>Retry</Button></> :
          detail.data && <ProjectReference key={detail.data.id} project={detail.data} />}
      </div>
    </div>
  </>
}
