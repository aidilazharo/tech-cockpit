import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { json, mockApi, renderRoute, signInWith } from '../../test/harness'
import { useAuthStore } from '../../auth/auth-store'

const PATH = '/api/v1/dev/gate/projects'
const project = { id: 'TECH-2026-000001', title: 'Synthetic initiative', overview: 'Synthetic overview',
  portfolio: 'Technology', origin: 'New Initiative', submittedAt: '2026-12-13T10:00:00.000Z',
  projectStatus: 'Initiation & Planning', workflowStage: 'portfolioLead', workstreamLeadId: null, productManagerId: null }

function devSignIn() {
  signInWith([], { username: 'sqlite-dev-admin' })
  useAuthStore.setState({ me: { ...useAuthStore.getState().me!, isSystemAdmin: true } })
}

afterEach(() => { vi.unstubAllGlobals(); localStorage.clear() })

describe('GATE / PMO persisted project workflow', () => {
  it('denies non-development users without calling the project API', async () => {
    const api = mockApi()
    signInWith([])
    renderRoute('/dev/gate/projects')
    await screen.findByRole('heading', { name: 'Access denied' })
    expect(api.callsTo('GET ' + PATH)).toHaveLength(0)
  })

  it('autosaves initiation input and explicitly confirms discarding the draft', async () => {
    const api = mockApi()
    devSignIn()
    api.on('GET ' + PATH, json(200, { items: [] }))
    api.on('GET ' + PATH + '/options', json(200, { portfolios: [{ portfolio: 'Technology', available: true, leadName: null, leadEmail: null, initiatives: [] }] }))
    api.on('GET ' + PATH + '/initiation-draft', json(200, { revision: 0, updatedAt: null, data: null }))
    api.on('PUT ' + PATH + '/initiation-draft', call => json(200, { ...(call.body as {data: unknown}), revision: 1, updatedAt: '2026-12-13T10:00:00.000Z' }))
    renderRoute('/dev/gate/projects')
    const title = await screen.findByRole('textbox', { name: 'Project Title' })
    await userEvent.type(title, 'Synthetic draft')
    expect(screen.getByText('Draft saved on this device')).toBeInTheDocument()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    try {
      await userEvent.click(screen.getByRole('button', { name: 'Initiate New Project' }))
      expect(title).toHaveValue('Synthetic draft')
      confirm.mockReturnValue(true)
      await userEvent.click(screen.getByRole('button', { name: 'Initiate New Project' }))
      expect(title).toHaveValue('')
    } finally { confirm.mockRestore() }
  })

  it('disables incomplete submission, creates a project, and opens its read-only reference', async () => {
    const api = mockApi()
    devSignIn()
    let created = false
    api.on('GET ' + PATH, () => json(200, { items: created ? [project] : [] }))
    api.on('GET ' + PATH + '/options', json(200, { portfolios: [{ portfolio: 'Technology', available: true, leadName: null, leadEmail: null, initiatives: [] }] }))
    api.on('GET ' + PATH + '/initiation-draft', json(200, { revision: 0, updatedAt: null, data: null }))
    api.on('PUT ' + PATH + '/initiation-draft', call => json(200, { ...(call.body as {data: unknown}), revision: 1, updatedAt: '2026-12-13T10:00:00.000Z' }))
    api.on('POST ' + PATH, call => {
      expect(call.body).toEqual({ title: project.title, overview: project.overview, portfolio: 'Technology', origin: 'New Initiative' })
      created = true
      return json(201, project)
    })
    api.on('GET ' + PATH + '/' + project.id, json(200, project))
    renderRoute('/dev/gate/projects')
    const submit = await screen.findByRole('button', { name: 'Submit Project Request' })
    expect(submit).toBeDisabled()
    await userEvent.type(screen.getByRole('textbox', { name: 'Project Title' }), project.title)
    await userEvent.type(screen.getByRole('textbox', { name: 'Project Overview' }), project.overview)
    await waitFor(() => expect(submit).toBeEnabled())
    await userEvent.click(submit)
    await screen.findByRole('heading', { name: project.id + ' — ' + project.title })
    expect(screen.queryByRole('button', { name: 'Submit Project Request' })).not.toBeInTheDocument()
    expect(within(screen.getByRole('list', { name: 'Workflow progress' })).getByText('Current · Assignment pending')).toBeInTheDocument()
    expect(api.callsTo('POST ' + PATH)).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: '1. Project Submission' }))
    expect(screen.getByText('Project Submission is available for reference only.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'I will remain as Portfolio Lead' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '5. Draft Preparation' })).toBeDisabled()
    await userEvent.type(screen.getByRole('textbox', { name: 'Search projects' }), 'not present')
    await waitFor(() => expect(screen.getByText('No matching projects.')).toBeInTheDocument())
    await userEvent.click(screen.getByRole('button', { name: 'Initiate New Project' }))
    expect(await screen.findByRole('button', { name: 'Submit Project Request' })).toBeDisabled()
  })
})
