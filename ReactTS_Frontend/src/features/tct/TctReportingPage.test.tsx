import { screen, within } from '@testing-library/react'
import { LAYOUT } from '../../../../NestJS_Backend/src/modules/tct/tct-reporting-options'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { json, mockApi, renderRoute, signInWith } from '../../test/harness'
import { useAuthStore } from '../../auth/auth-store'

const PATH = '/api/v1/dev/tct/commentary'
const baseline = { year: '2026', month: '12', function: 'All' }
const options = { years: ['2026', '2027'], months: ['11', '12'], functions: ['All', 'Technology'], baseline, layout: LAYOUT }

afterEach(() => vi.unstubAllGlobals())

describe('TCT partial reporting workflow', () => {
  it('denies non-development users', async () => {
    const api = mockApi()
    signInWith([])
    renderRoute('/dev/tct/tech-to-enterprise')
    await screen.findByRole('heading', { name: 'Access denied' })
    expect(api.callsTo('GET ' + PATH + '/options')).toHaveLength(0)
  })

  it.each(['external', 'api-key'])('denies synthetic reporting to a %s principal before fetching options', async kind => {
    const api = mockApi()
    signInWith([], { username: 'sqlite-dev-admin', isExternal: kind === 'external' })
    const me = useAuthStore.getState().me!
    useAuthStore.setState({ me: { ...me, isSystemAdmin: true, authMethod: kind === 'api-key' ? 'api-key' : 'session' } })
    renderRoute('/dev/tct/tech-to-enterprise')
    await screen.findByRole('heading', { name: 'Access denied' })
    expect(api.callsTo('GET ' + PATH + '/options')).toHaveLength(0)
  })

  it('renders all fixed headings, cancels without a write, and saves selected commentary', async () => {
    const api = mockApi()
    signInWith([], { username: 'sqlite-dev-admin' })
    useAuthStore.setState({ me: { ...useAuthStore.getState().me!, isSystemAdmin: true } })
    let saved: unknown[] = []
    api.on('GET ' + PATH + '/options', json(200, options))
    api.on('GET ' + PATH, () => json(200, { items: saved }))
    api.on('PUT ' + PATH, call => {
      expect(call.body).toEqual({ ...baseline, section: '1/5', card: 'investment', text: 'Updated commentary', revision: 0 })
      const result = { section: '1/5', card: 'investment', text: 'Updated commentary', revision: 1, updatedAt: '2026-12-13T10:00:00.000Z' }
      saved = [result]
      return json(200, result)
    })
    renderRoute('/dev/tct/tech-to-enterprise')
    const edit = await screen.findByRole('button', { name: 'Edit Investment' })
    for (const group of options.layout) for (const card of group.cards) expect(screen.getByRole('heading', { name: card.label })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Edit Technology Expense' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Edit Critical-System Availability' })).not.toBeInTheDocument()
    for (const label of ['Innovation and Adoption', 'Enterprise Integration', 'Legacy Modernisation']) expect(screen.getByRole('button', { name: 'Edit ' + label })).toBeEnabled()
    await userEvent.click(edit)
    const first = await screen.findByRole('dialog', { name: 'Edit Investment' })
    await userEvent.type(within(first).getByRole('textbox', { name: 'Commentary' }), 'Do not save')
    await userEvent.click(within(first).getByRole('button', { name: 'Cancel' }))
    expect(api.callsTo('PUT ' + PATH)).toHaveLength(0)
    await userEvent.click(edit)
    const second = await screen.findByRole('dialog', { name: 'Edit Investment' })
    expect(within(second).getByRole('textbox', { name: 'Commentary' })).toHaveValue('')
    await userEvent.type(within(second).getByRole('textbox', { name: 'Commentary' }), 'Updated commentary')
    await userEvent.click(within(second).getByRole('button', { name: 'Save' }))
    await screen.findByText('Updated commentary')
    expect(api.callsTo('PUT ' + PATH)).toHaveLength(1)
    expect(screen.getByRole('heading', { name: 'Claims Savings' })).toBeInTheDocument()
  })
})
