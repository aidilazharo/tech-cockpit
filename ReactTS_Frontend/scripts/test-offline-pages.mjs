import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
const browser = await chromium.launch({headless:true})
try {
  const context = await browser.newContext()
  const page = await context.newPage()
  const base = 'http://127.0.0.1:4173/tech-cockpit/'
  const external = []
  page.on('request',req=>{if(req.url().startsWith('http')&&!req.url().startsWith(base))external.push(req.url())})
  await page.goto(base)
  await page.getByText('Offline cache ready. You can disconnect the network.').waitFor({timeout:120000})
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
  await page.getByText('Synthetic offline commentary',{exact:true}).waitFor()
  await page.reload()
  await page.getByText('Synthetic offline commentary',{exact:true}).waitFor()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button',{name:'Export SQLite'}).click()
  const download = await downloadPromise
  const stream = await download.createReadStream()
  const chunks=[]; for await (const chunk of stream) chunks.push(chunk)
  assert.equal(Buffer.concat(chunks).subarray(0,16).toString(),'SQLite format 3\0')
  assert.deepEqual(external,[])
  console.log('Offline reload, PMO persistence, TCT persistence and SQLite file export verified')
} finally { await browser.close() }
