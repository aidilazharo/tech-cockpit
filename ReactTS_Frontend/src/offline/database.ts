import { WorkflowAction,WorkflowState,WorkflowError,transition,stageFor,malaysiaDate,actionsForStep,picActions,returnedChangesAllowed } from '../features/gate/gate-workflow'
import { activeCentre,syntheticCentres,syntheticArchitecture } from '../features/gate/gate-reference'
import { FX_KEY,FxWrite,FxRates,syntheticRates,invalidFx } from '../features/gate/gate-fx'
import { MASTER_KEY,MasterData,MasterWrite,inactiveRoutes } from '../features/gate/gate-master'
import { NoticeList,nextNotice } from '../features/gate/gate-notifications'
import { ApprovalData,ApprovalWrite, InitiationWrite } from '../features/gate/gate-draft.schemas'
import type { Me } from '../auth/auth-store'
import { GateSubmissionSchema, PORTFOLIOS, nextGateProjectId } from '../../../NestJS_Backend/src/modules/gate/gate-project.schemas'
import { GateProjectSchema } from '../features/gate/gate-project.schemas'
import { BR_CATALOGUE } from '../../../NestJS_Backend/src/modules/traceability/br-catalogue'
import { reportingOptions, CommentaryInputSchema, validContext } from './reporting-schema'
import { evaluateMvp1aEligibility } from '../../../NestJS_Backend/src/modules/gate/domain/lifecycle'
import { teamAssignmentReady } from '../../../NestJS_Backend/src/modules/gate/domain/br60-team-assignment'
import { canPrepareAiUpdate } from '../../../NestJS_Backend/src/modules/tct/domain/br55-ai-update-readiness'
import { z } from 'zod'

type Value = string | number | null
interface Statement { bind(values: Value[]): void; step(): boolean; getAsObject(): Record<string, Value>; free(): void }
interface Sqlite { run(sql: string, values?: Value[]): void; prepare(sql: string): Statement; export(): Uint8Array; close(): void }
interface Engine { Database: new (bytes?: Uint8Array) => Sqlite }
type Loader = (config: { locateFile: (name: string) => string }) => Promise<Engine>
const ADMIN = '00000000-0000-4000-8000-000000000001'
const DEMO_LEAD='00000000-0000-4000-8000-000000000004'
const STAFF = [{id:DEMO_LEAD,name:'Synthetic Portfolio Lead'}, { id: ADMIN, name: 'Development Administrator' }, { id: '00000000-0000-4000-8000-000000000002', name: 'Synthetic Workstream Lead' }, { id: '00000000-0000-4000-8000-000000000003', name: 'Synthetic Product Manager' }]
export const syntheticMe: Me = { user: { id: ADMIN, username: 'sqlite-dev-admin', email: 'development@example.invalid', firstName: 'Development', lastName: 'Administrator', isExternal: false }, roles: ['offline-synthetic'], permissions: [], isSystemAdmin: true, authMethod: 'session', session: null }
const GATE = '/api/v1/dev/gate/projects'
const TCT = '/api/v1/dev/tct/commentary'
const TRACE = '/api/v1/dev/traceability'
const submission=GateSubmissionSchema
// Public browser fixtures are invented and explicitly synthetic, never actual Strategy Plan data.
const demoOptions=PORTFOLIOS.map((portfolio,i)=>({portfolio,available:true,leadName:portfolio==='Technology'?null:'Synthetic Portfolio Lead',leadEmail:portfolio==='Technology'?null:'portfolio-lead@example.invalid',initiatives:[{id:'demo-y2027-'+(i+1),title:'Synthetic Y2027 initiative — '+portfolio}]}))
const leadId=(p:Record<string,Value>)=>String(p.proposedLeadId??ADMIN)
const team = z.strictObject({ workstreamLeadId: z.uuid(), productManagerId: z.uuid() })
const response = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'X-Traceability-Status': 'offline-synthetic' } })
const error = (status: number, title: string) => response({ title }, status)
function rows(db: Sqlite, sql: string, values: Value[] = []) {
  const statement = db.prepare(sql)
  try { statement.bind(values); const result: Record<string, Value>[] = []; while (statement.step()) result.push(statement.getAsObject()); return result } finally { statement.free() }
}
function schema(db: Sqlite) {
  db.run('CREATE TABLE IF NOT EXISTS gate_event(id INTEGER PRIMARY KEY, projectId TEXT NOT NULL, action TEXT NOT NULL, actorId TEXT NOT NULL, occurredAt TEXT NOT NULL)')
  db.run('CREATE TABLE IF NOT EXISTS gate_draft(id TEXT PRIMARY KEY, payload TEXT NOT NULL, revision INTEGER NOT NULL, updatedAt TEXT NOT NULL); CREATE TABLE IF NOT EXISTS gate_draft_audit(id INTEGER PRIMARY KEY, draftId TEXT NOT NULL, actorId TEXT NOT NULL, revision INTEGER NOT NULL, updatedAt TEXT NOT NULL)')
  db.run('CREATE TABLE IF NOT EXISTS projects(id TEXT PRIMARY KEY, title TEXT NOT NULL, overview TEXT NOT NULL, portfolio TEXT NOT NULL, origin TEXT NOT NULL, submittedAt TEXT NOT NULL, projectStatus TEXT NOT NULL, workflowStage TEXT NOT NULL, workstreamLeadId TEXT, productManagerId TEXT); CREATE TABLE IF NOT EXISTS commentary(year TEXT NOT NULL, month TEXT NOT NULL, fn TEXT NOT NULL, section TEXT NOT NULL, card TEXT NOT NULL, text TEXT NOT NULL, revision INTEGER NOT NULL, updatedAt TEXT NOT NULL, PRIMARY KEY(year,month,fn,section,card))')
  const cols=rows(db,'PRAGMA table_info(projects)')
  if(!cols.some(c=>c.name==='proposedLeadId'))db.run("ALTER TABLE projects ADD COLUMN proposedLeadId TEXT NOT NULL DEFAULT '00000000-0000-4000-8000-000000000001'")
  if(!cols.some(c=>c.name==='strategyProjectId'))db.run('ALTER TABLE projects ADD COLUMN strategyProjectId TEXT NULL')
}
function recordEvent(db:Sqlite,id:string,action:string){db.run('INSERT INTO gate_event(projectId,action,actorId,occurredAt) VALUES(?,?,?,?)',[id,action,ADMIN,new Date().toISOString()])}
function workflowRecord(db:Sqlite,id:string){const row=rows(db,'SELECT payload FROM gate_draft WHERE id=?',['workflow:'+id])[0];return row?WorkflowState.parse(JSON.parse(String(row.payload))):null}
function recordNotice(db:Sqlite,project:Record<string,Value>,state:ReturnType<typeof WorkflowState.parse>,now:Date){
 const id=String(project.id),key='notice:'+id,row=rows(db,'SELECT payload,revision FROM gate_draft WHERE id=?',[key])[0],items=row?NoticeList.parse(JSON.parse(String(row.payload))):[];
 const notice=nextNotice({id,title:String(project.title),portfolio:String(project.portfolio),proposedLeadId:leadId(project),workstreamLeadId:project.workstreamLeadId?String(project.workstreamLeadId):null,productManagerId:project.productManagerId?String(project.productManagerId):null},state,ADMIN,items,now);
 if(!notice)return;
 db.run('INSERT INTO gate_draft VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,revision=excluded.revision,updatedAt=excluded.updatedAt',[key,JSON.stringify([...items,notice]),Number(row?.revision??0)+1,now.toISOString()]);
 recordEvent(db,id,'gate.notification.'+notice.kind);
}
function runReminders(db:Sqlite){for(const project of rows(db,"SELECT * FROM projects WHERE workflowStage='projectApproval'")){const state=workflowRecord(db,String(project.id));if(state)recordNotice(db,project,state,new Date());}}
function projectView(db:Sqlite,p:Record<string,Value>){
 const stage=p.workflowStage,ready=['architectureDiscovery','projectApproval','financialChargeCode'].includes(String(stage))
 return GateProjectSchema.parse({...p,portfolioLeadId:leadId(p),canConfirmLead:stage==='portfolioLead',canReplaceLead:stage==='portfolioLead'&&p.portfolio==='Technology',canAssignTeam:stage==='projectTeam',canEditDraft:stage==='architectureDiscovery',leadIsInitiator:leadId(p)===ADMIN,canWorkflowAct:ready&&actionsForStep(workflowRecord(db,String(p.id))?.step??'Draft').length>0})
}
function draftRequest(db: Sqlite, key: string, method: string, body: unknown, approval: boolean): Response {
  const current = rows(db, 'SELECT payload,revision,updatedAt FROM gate_draft WHERE id=?', [key])[0]
  if (method === 'GET') return response(current ? { data: JSON.parse(String(current.payload)), revision: current.revision, updatedAt: current.updatedAt } : { data: null, revision: 0, updatedAt: null })
  if (method !== 'PUT') return error(405, 'Method not supported')
  const input = (approval ? ApprovalWrite : InitiationWrite).parse(body)
  if(approval&&!returnedChangesAllowed(workflowRecord(db,key.slice('approval:'.length)),ApprovalData.parse(input.data)))return error(403,'Only returned sections may be changed')
  if ((current?.revision ?? 0) !== input.revision) return error(409, 'Draft changed; reload before saving')
  const revision = input.revision + 1, updatedAt = new Date().toISOString()
  db.run('INSERT INTO gate_draft VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,revision=excluded.revision,updatedAt=excluded.updatedAt', [key, JSON.stringify(input.data), revision, updatedAt])
  db.run('INSERT INTO gate_draft_audit(draftId,actorId,revision,updatedAt) VALUES(?,?,?,?)', [key, ADMIN, revision, updatedAt])
  if(approval)recordEvent(db,key.slice('approval:'.length),'gate.approval.draft.saved')
  return response({ data: input.data, revision, updatedAt })
}
function masterRecord(db:Sqlite){
 const row=rows(db,'SELECT payload,revision FROM gate_draft WHERE id=?',[MASTER_KEY])[0];
 const defaults={master:{routes:demoOptions.filter(x=>x.portfolio!=='Technology').map(x=>({portfolio:x.portfolio,staffId:DEMO_LEAD})),initiatives:demoOptions.flatMap(x=>x.initiatives.map(i=>({...i,portfolioId:x.portfolio,year:2027,approved:true,mappingVerified:true})))},centres:syntheticCentres()};
 return {revision:Number(row?.revision??0),...MasterData.parse(row?JSON.parse(String(row.payload)):defaults)};
}
function fxRecord(db:Sqlite){const row=rows(db,'SELECT payload,revision FROM gate_draft WHERE id=?',[FX_KEY])[0];return {revision:Number(row?.revision??0),rates:row?FxRates.parse(JSON.parse(String(row.payload))):syntheticRates()};}
function dispatch(db: Sqlite, path: string, init: RequestInit): Response {
  const url = new URL(path, 'https://offline.invalid')
  if (!path.startsWith('/api/v1/') || url.origin !== 'https://offline.invalid') return error(501, 'Feature not available')
  const p = url.pathname, method = init.method ?? 'GET'
  const body: unknown = typeof init.body === 'string' ? JSON.parse(init.body) : undefined
  if (p === '/api/v1/me' && method === 'GET') return response(syntheticMe)
  if(p===GATE+'/notification-diagnostics'&&method==='GET')return response({items:rows(db,"SELECT payload FROM gate_draft WHERE id LIKE 'notice:%'").flatMap(row=>NoticeList.parse(JSON.parse(String(row.payload)))).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))})
  if(p===GATE+'/administration'){
    const current=masterRecord(db);
    if(method==='GET')return response({staff:STAFF,governance:null,...current,mode:'synthetic-configuration'});
    if(method!=='PUT')return error(405,'Method not supported');
    const input=MasterWrite.parse(body),data=MasterData.parse({master:input.master,centres:input.centres});
    if(input.revision!==current.revision)return error(409,'Master changed; reload');
    if(inactiveRoutes(data,STAFF.map(u=>u.id)).length)return error(400,'Portfolio routes require active synthetic staff');
    const revision=current.revision+1,at=new Date().toISOString();
    db.run('INSERT INTO gate_draft VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,revision=excluded.revision,updatedAt=excluded.updatedAt',[MASTER_KEY,JSON.stringify(data),revision,at]);
    db.run('INSERT INTO gate_draft_audit(draftId,actorId,revision,updatedAt) VALUES(?,?,?,?)',[MASTER_KEY,ADMIN,revision,at]);
    return response({revision,...data});
  }
  if(p===GATE+'/fx-rates'){
    const current=fxRecord(db);if(method==='GET')return response({...current,canEdit:true});
    if(method!=='PUT')return error(405,'Method not supported');
    const input=FxWrite.parse(body);if(input.revision!==current.revision)return error(409,'Exchange rates changed');
    const revision=input.revision+1,at=new Date().toISOString();
    db.run('INSERT INTO gate_draft VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,revision=excluded.revision,updatedAt=excluded.updatedAt',[FX_KEY,JSON.stringify(input.rates),revision,at]);
    db.run('INSERT INTO gate_draft_audit(draftId,actorId,revision,updatedAt) VALUES(?,?,?,?)',[FX_KEY,ADMIN,revision,at]);
    return response({revision,rates:input.rates,canEdit:true});
  }
  if (p === GATE + '/initiation-draft') return draftRequest(db, 'initiation:' + ADMIN, method, body, false)
  if(p===GATE+'/options'&&method==='GET'){
    const {master}=masterRecord(db);
    return response({portfolios:PORTFOLIOS.map(portfolio=>{
      const lead=STAFF.find(u=>u.id===master.routes.find(r=>r.portfolio===portfolio)?.staffId);
      return {portfolio,available:portfolio==='Technology'||!!lead,leadName:lead?.name??null,leadEmail:lead?'synthetic-staff@example.invalid':null,initiatives:master.initiatives.filter(i=>i.portfolioId===portfolio&&i.year===2027&&i.approved&&i.mappingVerified).map(i=>({id:i.id,title:i.title}))};
    })});
  }
  if (p === GATE && method === 'GET') return response({items:rows(db,'SELECT * FROM projects ORDER BY submittedAt DESC,id DESC LIMIT 100').map(p=>projectView(db,p))})
  if (p === GATE && method === 'POST') {
    const input = submission.parse(body)
    const year = new Intl.DateTimeFormat('en', {year:'numeric',timeZone:'Asia/Kuala_Lumpur'}).format(new Date())
    const {master}=masterRecord(db);
    if(input.origin==='Strategy Plan Y2027'&&!master.initiatives.some(x=>x.id===input.strategyProjectId&&x.portfolioId===input.portfolio&&x.year===2027&&x.approved&&x.mappingVerified))return error(400,'Strategy project not eligible for selected synthetic portfolio');
    const lead=input.portfolio==='Technology'?ADMIN:STAFF.find(u=>u.id===master.routes.find(r=>r.portfolio===input.portfolio)?.staffId)?.id;
    if(!lead)return error(400,'No active synthetic route');
    const prefix=input.portfolio==='Technology'?'TECH-':'PRJ-'
    const existing=rows(db,'SELECT id FROM projects WHERE id LIKE ?',[prefix+year+'-%']).map(r=>String(r.id))
    const id=nextGateProjectId(input.portfolio,Number(year),existing),at=new Date().toISOString()
    db.run('INSERT INTO projects(id,title,overview,portfolio,origin,submittedAt,projectStatus,workflowStage,workstreamLeadId,productManagerId,proposedLeadId,strategyProjectId) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',[id,input.title,input.overview,input.portfolio,input.origin,at,'Initiation & Planning','portfolioLead',null,null,lead,input.strategyProjectId??null])
    recordEvent(db,id,'gate.project.submitted')
    db.run('DELETE FROM gate_draft WHERE id=?', ['initiation:' + ADMIN])
    return response(projectView(db,rows(db,'SELECT * FROM projects WHERE id=?',[id])[0]),201)
  }
  if (p.startsWith(GATE + '/')) {
    const [id,action,extra] = p.slice(GATE.length+1).split('/')
    if (extra !== undefined) return error(501,'Feature not available')
    const project = rows(db,'SELECT * FROM projects WHERE id=?',[id])[0]
    if (!project) return error(404,'Project not found')
    if (!action && method === 'GET') return response(projectView(db,project))
    if(action==='reference'&&method==='GET')return response({staff:STAFF,sponsors:STAFF,centres:masterRecord(db).centres.filter(x=>x.active),architecture:syntheticArchitecture(['architectureDiscovery','projectApproval','financialChargeCode'].includes(String(project.workflowStage)))})
    if(action==='history'&&method==='GET')return response({items:rows(db,'SELECT action,actorId,occurredAt FROM gate_event WHERE projectId=? ORDER BY id',[id])})
    if(action==='workflow'){
      const key='workflow:'+id,row=rows(db,'SELECT payload,revision FROM gate_draft WHERE id=?',[key])[0]
      const prior=row?WorkflowState.parse(JSON.parse(String(row.payload))):null
      if(method==='GET')return response({state:prior,canSimulate:true,allowedActions:['architectureDiscovery','projectApproval','financialChargeCode'].includes(String(project.workflowStage))?[...actionsForStep(prior?.step??'Draft'),...picActions(prior)]:[]})
      if(method!=='POST')return error(405,'Method not supported')
      if(project.workflowStage!==(prior?stageFor(prior):'architectureDiscovery'))return error(409,'Complete required stages first')
      const draft=rows(db,'SELECT payload,revision FROM gate_draft WHERE id=?',['approval:'+id])[0]
      const now=new Date(),at=now.toISOString()
      const input=WorkflowAction.parse(body),centres=masterRecord(db).centres,architecture=syntheticArchitecture(project.workflowStage==='architectureDiscovery')
      if(input.action==='submit'){
        if(!draft||!architecture.ready)return error(409,'Synthetic source and saved draft required')
        const snapshot=ApprovalData.parse(JSON.parse(String(draft.payload)))
        if(!activeCentre(centres,snapshot.costCentre)||![snapshot.sponsor,snapshot.businessOwner,snapshot.businessProductOwner].every(id=>STAFF.some(x=>x.id===id)))return error(409,'Select active synthetic references')
        if(invalidFx(snapshot.implementationCosts,fxRecord(db).rates))return error(409,'Refresh yearly exchange rates');
        if(snapshot.delivery.some(row=>row.pic&&!STAFF.some(x=>x.id===row.pic)))return error(409,'Select active PIC')
      }
      if(input.action==='assign-pic'&&!STAFF.some(x=>x.id===input.pic))return error(409,'Select active PIC')
      if(input.action==='confirm-centre'&&!activeCentre(centres,prior?.versions.at(-1)?.snapshot.costCentre))return error(409,'Revise inactive centre')
      if(input.action==='revise-centre'&&!activeCentre(centres,input.centre))return error(409,'Select active centre')
      if(input.action==='finance-complete'&&!activeCentre(centres,prior?.centre))return error(409,'Confirm active centre')
      let next
      try{next=transition(prior,{...input,architectureConfirmed:architecture.ready},draft?{revision:Number(draft.revision),data:JSON.parse(String(draft.payload))}:null,ADMIN,at,malaysiaDate(now),architecture)}
      catch(err){if(err instanceof WorkflowError)return error(409,err.message);throw err}
      db.run('INSERT INTO gate_draft VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,revision=excluded.revision,updatedAt=excluded.updatedAt',[key,JSON.stringify(next),next.revision,at])
      db.run('UPDATE projects SET workflowStage=?,projectStatus=? WHERE id=?',[stageFor(next),next.step==='Execution'?'Execution':'Initiation & Planning',id])
      db.run('INSERT INTO gate_draft_audit(draftId,actorId,revision,updatedAt) VALUES(?,?,?,?)',[key,ADMIN,next.revision,at])
      recordEvent(db,id,'gate.synthetic.'+WorkflowAction.parse(body).action)
      recordNotice(db,project,next,now)
      return response({state:next,canSimulate:true,allowedActions:[...actionsForStep(next.step),...picActions(next)]})
    }
    if(action==='draft'&&method==='GET'&&['projectApproval','financialChargeCode'].includes(String(project.workflowStage))){const v=workflowRecord(db,id)?.versions.at(-1);if(v)return response({revision:v.draftRevision,updatedAt:v.submittedAt,data:v.snapshot})}
    if (action === 'draft') return project.workflowStage === 'architectureDiscovery' ? draftRequest(db, 'approval:' + id, method, body, true) : error(409, 'Complete team assignment first')
    // Explicit single-session simulation: assigned role is a fixture, actor remains ADMIN.
    if(action==='replacement-candidates'&&method==='GET'&&project.workflowStage==='portfolioLead'&&project.portfolio==='Technology')return response({items:STAFF.filter(x=>x.id!==ADMIN)})
    if(action==='replace-lead'&&method==='POST'){
      if(project.workflowStage!=='portfolioLead'||project.portfolio!=='Technology')return error(409,'Replacement is not pending')
      const input=z.strictObject({leadId:z.uuid()}).parse(body)
      if(input.leadId===ADMIN||!STAFF.some(x=>x.id===input.leadId))return error(400,'Select another synthetic lead')
      db.run("UPDATE projects SET proposedLeadId=?,workflowStage='projectTeam' WHERE id=?",[input.leadId,id])
      recordEvent(db,id,'gate.lead.replaced')
    } else if (action === 'confirm-lead' && method === 'POST') {
      if (project.workflowStage !== 'portfolioLead') return error(409,'Lead assignment is not pending')
      db.run("UPDATE projects SET workflowStage='projectTeam' WHERE id=?",[id])
      recordEvent(db,id,'gate.lead.confirmed')
    } else if (action === 'staff' && method === 'GET' && project.workflowStage === 'projectTeam') return response({items:STAFF})
    else if (action === 'team' && method === 'POST') {
      if (project.workflowStage !== 'projectTeam') return error(409,'Team assignment is not pending')
      const input = team.parse(body)
      if (!teamAssignmentReady(leadId(project),input.workstreamLeadId,input.productManagerId,STAFF.map(s=>s.id),project.portfolio==='Technology',ADMIN,false)) return error(400,'Invalid synthetic team')
      db.run("UPDATE projects SET workflowStage='architectureDiscovery', workstreamLeadId=?, productManagerId=? WHERE id=?",[input.workstreamLeadId,input.productManagerId,id])
      recordEvent(db,id,'gate.team.assigned')
    } else return error(501,'Feature not available')
    return response(projectView(db,rows(db,'SELECT * FROM projects WHERE id=?',[id])[0]))
  }
  if (p === TCT + '/options' && method === 'GET') return response(reportingOptions())
  if (p === TCT && (method === 'GET' || method === 'PUT')) {
    const input = method === 'PUT' ? CommentaryInputSchema.parse(body) : null
    const context = input ?? {year:url.searchParams.get('year') ?? '',month:url.searchParams.get('month') ?? '',function:url.searchParams.get('function') ?? ''}
    if (!validContext(context)) return error(400,'Invalid reporting context')
    const key = [context.year, context.month, context.function]
    if (!input) return response({items:rows(db,'SELECT section,card,text,revision,updatedAt FROM commentary WHERE year=? AND month=? AND fn=?',key)})
    const ids = [...key,input.section,input.card]
    const current = rows(db,'SELECT revision FROM commentary WHERE year=? AND month=? AND fn=? AND section=? AND card=?',ids)[0]
    if ((current?.revision ?? 0) !== input.revision) return error(409,'Commentary changed; reload')
    const note = { section:input.section,card:input.card,text:input.text,revision:input.revision+1,updatedAt:new Date().toISOString() }
    db.run('INSERT INTO commentary VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(year,month,fn,section,card) DO UPDATE SET text=excluded.text,revision=excluded.revision,updatedAt=excluded.updatedAt',[...ids,note.text,note.revision,note.updatedAt])
    return response(note)
  }
  if (p === TRACE && method === 'GET') return response({items: BR_CATALOGUE})
  if (p === TRACE + '/BR-057/eligibility' && method === 'GET') {
    const raw = url.searchParams.get('totalMyr'), totalMyr = raw && raw.length <= 64 ? raw : null
    return response({totalMyr,eligibility:evaluateMvp1aEligibility(totalMyr)})
  }
  if (p === TRACE + '/BR-055/readiness' && method === 'GET') {
    const cases = [[true,true,true,'3/5'],[true,true,true,'4/5'],[false,true,true,'3/5'],[true,false,true,'4/5'],[true,true,false,'3/5'],[true,true,true,'1/5']] as const
    const entry = BR_CATALOGUE.find(e=>e.brId==='BR-055')!
    return response({brId:entry.brId,jiraIds:entry.domainJiraIds,sourcePath:entry.sourcePath,mode:'synthetic-policy-execution',cases:cases.map(([enabled,sourceVerified,targetsDefined,section])=>({enabled,sourceVerified,targetsDefined,section,allowed:canPrepareAiUpdate(enabled,sourceVerified,targetsDefined,section)}))})
  }
  if (p.startsWith(TRACE + '/') && method === 'GET') {
    const entry = BR_CATALOGUE.find(e=>e.brId===p.slice(TRACE.length+1))
    return entry ? response(entry) : error(404,'BR not found')
  }
  return error(501,'This feature is not implemented')
}
export async function openOfflineDatabase() {
  const base = new URL('./', location.href)
  const loader = await new Promise<Loader>((resolve,reject)=>{
    const script = document.createElement('script')
    script.src = new URL('sqlite/sql-wasm.js',base).href
    script.onload = () => { const init = (window as unknown as {initSqlJs?: Loader}).initSqlJs; if (init) resolve(init); else reject(new Error('SQLite loader missing')) }
    script.onerror = () => reject(new Error('SQLite assets unavailable'))
    document.head.append(script)
  })
  const engine = await loader({locateFile:name=>new URL('sqlite/'+name,base).href})
  const storage = await new Promise<IDBDatabase>((resolve,reject)=>{
    // Scope to the site path: GitHub Pages projects share an origin.
    const req = indexedDB.open('techcockpit-offline-v1:'+base.pathname,1)
    req.onupgradeneeded = () => req.result.createObjectStore('database')
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
    req.onblocked = () => reject(new Error('Close other TechCockpit tabs and reload'))
  })
  function transact<T>(write: boolean, work: (db: Sqlite)=>T): Promise<T> {
    return new Promise((resolve,reject)=>{
      const tx = storage.transaction('database',write?'readwrite':'readonly')
      const store = tx.objectStore('database'), req = store.get('sqlite')
      let result: T
      tx.oncomplete = () => resolve(result)
      tx.onerror = () => reject(tx.error)
      tx.onabort = () => reject(tx.error ?? new Error('SQLite storage transaction aborted'))
      req.onsuccess = () => {
        let db: Sqlite | undefined
        try {
          db = new engine.Database(req.result as Uint8Array | undefined)
          schema(db)
          result = work(db)
          if (write) store.put(db.export(),'sqlite')
        } catch (err) { reject(err); tx.abort() } finally { db?.close() }
      }
    })
  }
  await transact(true,runReminders)
  const reminderTimer=window.setInterval(()=>{void transact(true,runReminders).catch(()=>{/* Retry on next interval; no email sent. */})},60000)
  window.addEventListener('pagehide',()=>window.clearInterval(reminderTimer),{once:true})
  return {
    request: async (path: string, init: RequestInit) => {
      try { return await transact((init.method ?? 'GET')!=='GET', db=>dispatch(db,path,init)) }
      catch (err) { return error(err instanceof z.ZodError || err instanceof SyntaxError ? 400 : 500, 'SQLite request failed') }
    },
    download: async () => {
      const bytes = await transact(false,db=>db.export())
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes).buffer],{type:'application/vnd.sqlite3'}))
      const a = document.createElement('a'); a.href=url; a.download='techcockpit.sqlite'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000)
    },
  }
}
