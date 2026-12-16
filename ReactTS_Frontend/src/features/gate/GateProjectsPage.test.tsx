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
  it('shows only authorized recent projects, caps the list at three, and toggles a favorite', async () => {
    const api = mockApi()
    devSignIn()
    const userId = useAuthStore.getState().me!.user.id
    const key = 'techcockpit:project-preferences:' + location.pathname + ':' + userId
    const projects = [1, 2, 3, 4].map(n => ({ ...project, id: 'TECH-2026-' + String(n).padStart(6, '0'), title: 'Project ' + n }))
    localStorage.setItem(key, JSON.stringify({ recent: ['TECH-2026-999999', ...projects.map(p => p.id)], favorites: [] }))
    api.on('GET ' + PATH, json(200, { items: projects }))
    renderRoute('/dev/gate/projects')
    const recent = await screen.findByRole('region', { name: 'Recent projects' })
    expect(within(recent).getAllByRole('button', { name: /^Open recent project / })).toHaveLength(3)
    expect(within(recent).queryByRole('button', { name: /999999|000004/ })).not.toBeInTheDocument()
    await userEvent.click(within(recent).getByRole('button', { name: 'Add favorite ' + projects[0].id }))
    expect(within(recent).getByRole('button', { name: 'Remove favorite ' + projects[0].id })).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() => expect(JSON.parse(localStorage.getItem(key)!).favorites).toEqual([projects[0].id]))
  })

  it('denies non-development users without calling the project API', async () => {
    const api = mockApi()
    signInWith([])
    renderRoute('/dev/gate/projects')
    await screen.findByRole('heading', { name: 'Access denied' })
    expect(api.callsTo('GET ' + PATH)).toHaveLength(0)
  })

  it('disables incomplete submission, creates a project, and opens its read-only reference', async () => {
    const api = mockApi()
    devSignIn()
    let created = false
    api.on('GET ' + PATH, () => json(200, { items: created ? [project] : [] }))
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
    expect(submit).toBeEnabled()
    await userEvent.click(submit)
    await screen.findByRole('heading', { name: project.id + ' — ' + project.title })
    expect(screen.queryByRole('button', { name: 'Submit Project Request' })).not.toBeInTheDocument()
    expect(within(screen.getByRole('list', { name: 'Workflow progress' })).getByText('Current · Assignment pending')).toBeInTheDocument()
    expect(api.callsTo('POST ' + PATH)).toHaveLength(1)
    await userEvent.type(screen.getByRole('textbox', { name: 'Search projects' }), 'not present')
    await waitFor(() => expect(screen.getByText('No matching projects.')).toBeInTheDocument())
    await userEvent.click(screen.getByRole('button', { name: 'Initiate New Project' }))
    expect(await screen.findByRole('button', { name: 'Submit Project Request' })).toBeDisabled()
  })
})
