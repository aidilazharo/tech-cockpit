import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
const browser = await chromium.launch({headless:true})
try {
  const context = await browser.newContext()
  const page = await context.newPage()
  const base = 'http://127.0.0.1:4173/tech-cockpit/'
  const external = []
  page.on('pageerror',error=>console.error('Browser error:',error.message))
  page.on('console',msg=>{if(msg.type()==='error')console.error('Browser console:',msg.text())})
  page.on('request',req=>{if(req.url().startsWith('http')&&!req.url().startsWith(base))external.push(req.url())})
  await page.goto(base)
  await page.getByText('Application ready.',{exact:true}).waitFor({timeout:120000})
  await page.getByRole('heading',{name:'Welcome to TechCockpit',exact:true}).waitFor()
  assert.doesNotMatch(await page.locator('body').innerText(), /offline/i)
  assert.equal(await page.getByRole('button',{name:'BR / JIRA'}).count(),0)
  assert.equal(await page.getByRole('button',{name:'Export SQLite'}).count(),0)
  assert.equal(await page.getByText('Development environment · Synthetic data only. Do not enter real business or personal data.',{exact:false}).count(),0)
  await page.getByRole('link',{name:'Open My Projects'}).click()
  await page.getByLabel('Project Title').fill('Synthetic offline test')
  await page.getByLabel('Project Overview').fill('Test records only')
  await page.getByRole('button',{name:'Submit Project Request'}).click()
  await page.getByRole('button',{name:'I will remain as Portfolio Lead'}).waitFor()
  await page.getByRole('button',{name:'I will remain as Portfolio Lead'}).click()
  await page.getByRole('heading',{name:'Project Team Assignment',exact:true}).waitFor()
  await context.setOffline(true)
  await page.reload()
  await page.getByRole('heading',{name:'Project Team Assignment',exact:true}).waitFor()
  await page.goto(base+'#/dev/tct/tech-to-enterprise')
  await page.getByRole('heading',{name:'Tech-to-Enterprise View',exact:true}).waitFor()
  await page.getByRole('button',{name:'Edit Investment',exact:true}).click()
  await page.getByLabel('Commentary',{exact:true}).fill('Synthetic offline commentary')
  await page.getByRole('button',{name:'Save',exact:true}).click()
  await page.getByRole('dialog').waitFor({state:'hidden'})
  await page.getByRole('article',{name:'Investment',exact:true}).getByText('Synthetic offline commentary',{exact:true}).waitFor()
  await page.reload()
  await page.getByRole('article',{name:'Investment',exact:true}).getByText('Synthetic offline commentary',{exact:true}).waitFor()
  const entries = [['Innovation and Adoption','Synthetic innovation note'],['Enterprise Integration','Synthetic integration note'],['Legacy Modernisation','Synthetic legacy note']]
  for (const [label,text] of entries) {
    await page.getByRole('button',{name:'Edit '+label,exact:true}).click()
    await page.getByLabel('Commentary',{exact:true}).fill(text)
    await page.getByRole('button',{name:'Save',exact:true}).click()
    await page.getByRole('dialog').waitFor({state:'hidden'})
    await page.getByRole('article',{name:label,exact:true}).getByText(text,{exact:true}).waitFor()
  }
  await page.reload()
  for (const [label,text] of entries) await page.getByRole('article',{name:label,exact:true}).getByText(text,{exact:true}).waitFor()
  await page.getByRole('article',{name:'Technology Expense',exact:true}).getByText('Actual: awaiting verified Expense Ratio result',{exact:true}).waitFor()
  for (const label of ['Innovation and Adoption','Critical-System Availability','Enterprise Integration','Technology Expense','Legacy Modernisation']) await page.getByRole('heading',{name:label,exact:true}).waitFor()
  // Check the actual persisted SQLite bytes without exposing a download control.
  const sqliteHeader = await page.evaluate(async () => {
    const db = await new Promise((resolve,reject)=>{
      const request = indexedDB.open('techcockpit-offline-v1:'+location.pathname,1)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    try {
      const bytes = await new Promise((resolve,reject)=>{
        const request = db.transaction('database','readonly').objectStore('database').get('sqlite')
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })
      return Array.from(new Uint8Array(bytes).subarray(0,16))
    } finally { db.close() }
  })
  assert.equal(Buffer.from(sqliteHeader).toString(),'SQLite format 3\0')
  assert.equal(await page.getByRole('button',{name:'BR / JIRA'}).count(),0)
  assert.equal(await page.getByRole('button',{name:'Export SQLite'}).count(),0)
  assert.equal(await page.getByText('Development environment · Synthetic data only. Do not enter real business or personal data.',{exact:false}).count(),0)
  assert.deepEqual(external,[])
  console.log('Offline reload, PMO persistence, TCT persistence, SQLite storage format and simplified header verified')
} finally { await browser.close() }
