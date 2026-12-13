import type { Me } from '../auth/auth-store'
import { GateProjectSchema } from '../features/gate/gate-project.schemas'
import { BR_CATALOGUE } from '../../../NestJS_Backend/src/modules/traceability/br-catalogue'
import { reportingOptions, CommentaryInputSchema, validContext } from './reporting-schema'
import { evaluateMvp1aEligibility } from '../../../NestJS_Backend/src/modules/gate/domain/lifecycle'
import { teamAssignmentReady } from '../../../NestJS_Backend/src/modules/gate/domain/br60-team-assignment'
import { canPrepareAiUpdate } from '../../../NestJS_Backend/src/modules/tct/domain/br55-ai-update-readiness'
import { z } from 'zod'
import { localPmoSource, mapLocalPmoSelection, type LocalPmoSource } from '../../../NestJS_Backend/src/modules/tct/local-pmo-adapter'
import { publishedDashboard } from '../../../NestJS_Backend/src/modules/tct/published-dashboard'
import { bindDomainRag } from '../../../NestJS_Backend/src/modules/tct/domain-rag'
import { domainCapabilities } from '../../../NestJS_Backend/src/modules/tct/domain-access'
import { workbookToCsv } from '../features/tct/xlsx-template'
import { blank, transition, WorkflowError, workflowIssues, type Snapshot, type Command, type VerifiedFile } from '../../../NestJS_Backend/src/modules/tct/reporting-workflow'
import { makeReceipt, type UploadInput } from '../../../NestJS_Backend/src/modules/tct/reporting-upload'
import { nextReport, validInput, type DomainReport } from '../../../NestJS_Backend/src/modules/tct/domain-reporting'

type Value = string | number | null
interface Statement { bind(values: Value[]): void; step(): boolean; getAsObject(): Record<string, Value>; free(): void }
interface Sqlite { run(sql: string, values?: Value[]): void; prepare(sql: string): Statement; export(): Uint8Array; close(): void }
interface Engine { Database: new (bytes?: Uint8Array) => Sqlite }
type Loader = (config: { locateFile: (name: string) => string }) => Promise<Engine>
const ADMIN = '00000000-0000-4000-8000-000000000001'
const STAFF = [{ id: ADMIN, name: 'Development Administrator' }, { id: '00000000-0000-4000-8000-000000000002', name: 'Synthetic Workstream Lead' }, { id: '00000000-0000-4000-8000-000000000003', name: 'Synthetic Product Manager' }]
export const syntheticMe: Me = { user: { id: ADMIN, username: 'sqlite-dev-admin', email: 'development@example.invalid', firstName: 'Development', lastName: 'Administrator', isExternal: false }, roles: ['offline-synthetic'], permissions: [], isSystemAdmin: true, authMethod: 'session', session: null }
const GATE = '/api/v1/dev/gate/projects'
const TCT = '/api/v1/dev/tct/commentary'
const TRACE = '/api/v1/dev/traceability'
const submission = z.strictObject({ title: z.string().trim().min(1).max(200), overview: z.string().trim().min(1).max(10000), portfolio: z.literal('Technology'), origin: z.literal('New Initiative') })
const team = z.strictObject({ workstreamLeadId: z.uuid(), productManagerId: z.uuid() })
const response = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'X-Traceability-Status': 'offline-synthetic' } })
const error = (status: number, title: string) => response({ title }, status)
function rows(db: Sqlite, sql: string, values: Value[] = []) {
  const statement = db.prepare(sql)
  try { statement.bind(values); const result: Record<string, Value>[] = []; while (statement.step()) result.push(statement.getAsObject()); return result } finally { statement.free() }
}
function schema(db: Sqlite) {
  db.run('CREATE TABLE IF NOT EXISTS tct_workflow(year TEXT NOT NULL, month TEXT NOT NULL, fn TEXT NOT NULL, revision INTEGER NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(year,month,fn,revision))')
  db.run('CREATE TABLE IF NOT EXISTS tct_upload(id TEXT PRIMARY KEY, year TEXT NOT NULL, month TEXT NOT NULL, fn TEXT NOT NULL, actor TEXT NOT NULL, receivedAt TEXT NOT NULL, receipt TEXT NOT NULL, content TEXT NOT NULL)')
  db.run('CREATE TABLE IF NOT EXISTS tct_domain_report(domain TEXT NOT NULL, year TEXT NOT NULL, month TEXT NOT NULL, revision INTEGER NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(domain,year,month,revision))')
  db.run('CREATE TABLE IF NOT EXISTS projects(id TEXT PRIMARY KEY, title TEXT NOT NULL, overview TEXT NOT NULL, portfolio TEXT NOT NULL, origin TEXT NOT NULL, submittedAt TEXT NOT NULL, projectStatus TEXT NOT NULL, workflowStage TEXT NOT NULL, workstreamLeadId TEXT, productManagerId TEXT); CREATE TABLE IF NOT EXISTS commentary(year TEXT NOT NULL, month TEXT NOT NULL, fn TEXT NOT NULL, section TEXT NOT NULL, card TEXT NOT NULL, text TEXT NOT NULL, revision INTEGER NOT NULL, updatedAt TEXT NOT NULL, PRIMARY KEY(year,month,fn,section,card))')
}
function dispatch(db: Sqlite, path: string, init: RequestInit, verified?:VerifiedFile): Response {
  const url = new URL(path, 'https://offline.invalid')
  if (!path.startsWith('/api/v1/') || url.origin !== 'https://offline.invalid') return error(501, 'Feature not available')
  const p = url.pathname, method = init.method ?? 'GET'
  const body: unknown = typeof init.body === 'string' ? JSON.parse(init.body) : undefined
  if (p === '/api/v1/me' && method === 'GET') return response(syntheticMe)
  if (p === GATE && method === 'GET') return response({ items: rows(db, 'SELECT * FROM projects ORDER BY submittedAt DESC,id DESC LIMIT 100') })
  if (p === GATE && method === 'POST') {
    const input = submission.parse(body)
    const year = new Intl.DateTimeFormat('en', {year:'numeric',timeZone:'Asia/Kuala_Lumpur'}).format(new Date())
    const last = rows(db, 'SELECT id FROM projects WHERE id LIKE ? ORDER BY id DESC LIMIT 1', ['TECH-' + year + '-%'])[0]
    const seq = last ? Number(String(last.id).split('-')[2]) + 1 : 1
    if (seq > 999999) return error(409, 'Project sequence exhausted')
    const project = GateProjectSchema.parse({ id: 'TECH-' + year + '-' + String(seq).padStart(6,'0'), ...input, submittedAt: new Date().toISOString(), projectStatus: 'Initiation & Planning', workflowStage:'portfolioLead', workstreamLeadId:null, productManagerId:null })
    db.run('INSERT INTO projects VALUES(?,?,?,?,?,?,?,?,?,?)', [project.id,project.title,project.overview,project.portfolio,project.origin,project.submittedAt,project.projectStatus,project.workflowStage,null,null])
    return response(project,201)
  }
  if (p.startsWith(GATE + '/')) {
    const [id,action,extra] = p.slice(GATE.length+1).split('/')
    if (extra !== undefined) return error(501,'Feature not available')
    const project = rows(db,'SELECT * FROM projects WHERE id=?',[id])[0]
    if (!project) return error(404,'Project not found')
    if (!action && method === 'GET') return response(project)
    if (action === 'confirm-lead' && method === 'POST') {
      if (project.workflowStage !== 'portfolioLead') return error(409,'Lead assignment is not pending')
      db.run("UPDATE projects SET workflowStage='projectTeam' WHERE id=?",[id])
    } else if (action === 'staff' && method === 'GET' && project.workflowStage === 'projectTeam') return response({items:STAFF})
    else if (action === 'team' && method === 'POST') {
      if (project.workflowStage !== 'projectTeam') return error(409,'Team assignment is not pending')
      const input = team.parse(body)
      if (!teamAssignmentReady(ADMIN,input.workstreamLeadId,input.productManagerId,STAFF.map(s=>s.id),true,ADMIN,false)) return error(400,'Invalid synthetic team')
      db.run("UPDATE projects SET workflowStage='architectureDiscovery', workstreamLeadId=?, productManagerId=? WHERE id=?",[input.workstreamLeadId,input.productManagerId,id])
    } else return error(501,'Feature not available')
    return response(rows(db,'SELECT * FROM projects WHERE id=?',[id])[0])
  }
  if (p === '/api/v1/dev/tct/domains/options' && method === 'GET') return response({...reportingOptions(),capabilities:domainCapabilities({username:syntheticMe.user.username,isExternal:false,isSystemAdmin:true,authMethod:'session',roles:[]})})
  if (p === '/api/v1/dev/tct/domains' && (method === 'GET' || method === 'PUT')) {
    if (method === 'GET') {
      const year = url.searchParams.get('year') ?? '', month = url.searchParams.get('month') ?? ''
      if (!validContext({ year, month, function: 'All' })) return error(400, 'Invalid reporting period')
      return response({ items: rows(db, 'SELECT payload FROM tct_domain_report WHERE year=? AND month=? ORDER BY domain, revision DESC', [year, month]).map(row => JSON.parse(String(row.payload))) })
    }
    if (!validInput(body) || !validContext({ year: body.year, month: body.month, function: 'All' })) return error(400, 'Invalid domain report')
    const current = rows(db, 'SELECT payload FROM tct_domain_report WHERE domain=? AND year=? AND month=? ORDER BY revision DESC LIMIT 1', [body.domain, body.year, body.month])[0]
    const previous = current ? JSON.parse(String(current.payload)) as DomainReport : undefined
    const now=new Date().toISOString()
    const workflow=previous&&(body.action==='publish'||body.action==='restate')?rows(db,'SELECT payload FROM tct_workflow WHERE year=? AND month=? AND fn=? ORDER BY revision DESC LIMIT 1',[body.year,body.month,'All'])[0]:undefined
    const binding=previous&&workflow?bindDomainRag(previous,(JSON.parse(String(workflow.payload)) as Snapshot).thresholds??[],now):null
    const next = nextReport(previous, body, ADMIN, now, binding)
    if (!next) return error(409, 'Report changed or submitted; reload before editing')
    db.run('INSERT INTO tct_domain_report(domain,year,month,revision,payload) VALUES(?,?,?,?,?)', [next.domain,next.year,next.month,next.revision,JSON.stringify(next)])
    return response(next)
  }
  if (p === '/api/v1/dev/tct/uploads' && (method === 'GET' || method === 'POST')) {
    const context = { year: url.searchParams.get('year') ?? '', month: url.searchParams.get('month') ?? '', function: url.searchParams.get('function') ?? '' }
    if (method === 'GET') {
      if (!validContext(context)) return error(400,'Invalid reporting context')
      return response({ items: rows(db,'SELECT receipt FROM tct_upload WHERE year=? AND month=? AND fn=? AND actor=? ORDER BY receivedAt DESC,id DESC LIMIT 100',[context.year,context.month,context.function,ADMIN]).map(row=>JSON.parse(String(row.receipt))) })
    }
    if (!body || typeof body !== 'object' || Object.keys(body).sort().join(',') !== 'content,filename,function,month,year') return error(400,'Invalid upload')
    const input=body as UploadInput
    if(!validContext(input))return error(400,'Invalid reporting context')
    const receipt=makeReceipt(input,crypto.randomUUID(),ADMIN,new Date().toISOString())
    if(!receipt)return error(400,'Invalid file')
    db.run('INSERT INTO tct_upload VALUES(?,?,?,?,?,?,?,?)',[receipt.id,receipt.year,receipt.month,receipt.function,ADMIN,receipt.receivedAt,JSON.stringify(receipt),input.content])
    return response(receipt,201)
  }
  if(p==='/api/v1/dev/tct/workflow/pmo-source'&&method==='GET'){
    const context={year:url.searchParams.get('year')??'',month:url.searchParams.get('month')??'',function:url.searchParams.get('function')??''}
    if(!validContext(context))return error(400,'Invalid reporting context')
    const projects=rows(db,'SELECT id,title,portfolio,submittedAt,projectStatus,workflowStage FROM projects') as unknown as LocalPmoSource[]
    return response({items:localPmoSource(projects,context)})
  }
  if (p.startsWith('/api/v1/dev/tct/workflow/versions/') && method==='GET') {
    const raw=p.slice('/api/v1/dev/tct/workflow/versions/'.length), revision=Number(raw)
    const context={year:url.searchParams.get('year')??'',month:url.searchParams.get('month')??'',function:url.searchParams.get('function')??''}
    if(!/^[1-9]\d*$/.test(raw)||!Number.isSafeInteger(revision)||!validContext(context))return error(400,'Invalid reporting revision or context')
    const row=rows(db,'SELECT payload FROM tct_workflow WHERE year=? AND month=? AND fn=? AND revision=?',[context.year,context.month,context.function,revision])[0]
    return row?response(JSON.parse(String(row.payload))):error(404,'Reporting revision not found')
  }
  if (p === '/api/v1/dev/tct/workflow' && (method === 'GET' || method === 'PUT')) {
    const context={year:url.searchParams.get('year')??'',month:url.searchParams.get('month')??'',function:url.searchParams.get('function')??''}
    if(!validContext(context))return error(400,'Invalid reporting context')
    const key=[context.year,context.month,context.function]
    const row=rows(db,'SELECT payload FROM tct_workflow WHERE year=? AND month=? AND fn=? ORDER BY revision DESC LIMIT 1',key)[0]
    const current=row?JSON.parse(String(row.payload)) as Snapshot:blank(context)
    if(method==='GET')return response(current)
    try {
      let cmd=body as Command
      if(cmd?.action==='pmo-local'){
        const projects=rows(db,'SELECT id,title,portfolio,submittedAt,projectStatus,workflowStage FROM projects') as unknown as LocalPmoSource[]
        const mapped=mapLocalPmoSelection(localPmoSource(projects,context),cmd.selection,context,cmd.reference)
        if(!mapped)return error(409,'Invalid or changed PMO source selection; reload before import')
        cmd={...cmd,action:'pmo',projects:mapped}
      }
      const next=transition(current,cmd,ADMIN,new Date().toISOString(),verified)
      db.run('INSERT INTO tct_workflow VALUES(?,?,?,?,?)',[...key,next.revision,JSON.stringify(next)])
      return response(next)
    } catch(err){if(err instanceof WorkflowError)return response({title:err.message,errors:workflowIssues(err)},400);throw err}
  }
  if (p === TCT + '/published' && method === 'GET') {
    const context={year:url.searchParams.get('year')??'',month:url.searchParams.get('month')??'',function:url.searchParams.get('function')??''}
    if(!validContext(context))return error(400,'Invalid reporting context')
    const reports=context.function==='All'?rows(db,'SELECT payload FROM tct_domain_report WHERE year=? AND month=?',[context.year,context.month]).map(r=>JSON.parse(String(r.payload)) as DomainReport):[]
    const workflow=rows(db,'SELECT payload FROM tct_workflow WHERE year=? AND month=? AND fn=? ORDER BY revision DESC LIMIT 1',[context.year,context.month,context.function])[0]
    return response(publishedDashboard(context,reports,workflow?JSON.parse(String(workflow.payload)) as Snapshot:undefined))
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
  await transact(true,()=>undefined)
  return {
    request: async (path: string, init: RequestInit) => {
      try {
        let verified:VerifiedFile|undefined
        const url=new URL(path,'https://offline.invalid')
        if(url.origin==='https://offline.invalid'&&url.pathname==='/api/v1/dev/tct/workflow'&&init.method==='PUT'&&typeof init.body==='string'){
          const cmd=JSON.parse(init.body) as Command
          if(cmd?.action==='upload'&&cmd.receiptId!==undefined){
            if(typeof cmd.receiptId!=='string')return error(400,'Invalid receipt identifier')
            const row=await transact(false,db=>rows(db,'SELECT receipt,content FROM tct_upload WHERE id=? AND year=? AND month=? AND fn=? AND actor=?',[cmd.receiptId!,url.searchParams.get('year'),url.searchParams.get('month'),url.searchParams.get('function'),ADMIN])[0])
            if(!row)return error(404,'Original file not found in this reporting context')
            const original=JSON.parse(String(row.receipt)) as {id:string;filename:string}
            try{const bytes=Uint8Array.from(atob(String(row.content)),c=>c.charCodeAt(0));const csv=original.filename.toLowerCase().endsWith('.xlsx')?await workbookToCsv(new File([bytes.buffer],original.filename)):original.filename.toLowerCase().endsWith('.csv')?new TextDecoder('utf-8',{fatal:true}).decode(bytes):null;if(csv===null)throw new Error('Convert legacy XLS to XLSX first');verified={...original,csv}}catch(err){return response({title:'Original template rejected',errors:workflowIssues(new WorkflowError(err instanceof Error?err.message:'Invalid file'))},400)}
          }
        }
        return await transact((init.method ?? 'GET')!=='GET', db=>dispatch(db,path,init,verified))
      }
      catch (err) { return error(err instanceof z.ZodError || err instanceof SyntaxError ? 400 : 500, 'SQLite request failed') }
    },
    download: async () => {
      const bytes = await transact(false,db=>db.export())
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes).buffer],{type:'application/vnd.sqlite3'}))
      const a = document.createElement('a'); a.href=url; a.download='techcockpit.sqlite'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000)
    },
  }
}
