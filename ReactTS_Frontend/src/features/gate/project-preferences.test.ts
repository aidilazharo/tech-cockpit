import { afterEach, describe, expect, it, vi } from 'vitest'
import { emptyPreferences, readProjectPreferences, rememberProject, toggleFavorite, visibleRecent, writeProjectPreferences } from './project-preferences'

afterEach(() => { vi.restoreAllMocks(); localStorage.clear() })
describe('project navigation preferences', () => {
  it('retains three distinct currently authorized recent projects in recency order', () => {
    const value = { recent: ['hidden', 'a', 'a', 'b', 'c', 'd'], favorites: [] }
    expect(visibleRecent(value, ['a', 'b', 'c', 'd'])).toEqual(['a', 'b', 'c'])
    expect(visibleRecent(value, [])).toEqual([])
    expect(rememberProject(value, 'b').recent[0]).toBe('b')
    expect(rememberProject(value, 'b').recent.filter(id => id === 'b')).toHaveLength(1)
  })
  it('stores preferences separately per user and toggles favorites', () => {
    const value = toggleFavorite(rememberProject(emptyPreferences(), 'a'), 'a')
    writeProjectPreferences('user-a', value)
    expect(readProjectPreferences('user-a')).toEqual(value)
    expect(readProjectPreferences('user-b')).toEqual(emptyPreferences())
    expect(toggleFavorite(value, 'a').favorites).toEqual([])
  })
  it('rejects invalid stored values and tolerates unavailable browser storage', () => {
    localStorage.setItem('broken', '{')
    expect(readProjectPreferences('broken')).toEqual(emptyPreferences())
    localStorage.setItem('broken', JSON.stringify({ recent: [null, 42, 'a', 'a', ''], favorites: false }))
    expect(readProjectPreferences('broken')).toEqual({ recent: ['a'], favorites: [] })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('storage denied') })
    expect(() => writeProjectPreferences('broken', emptyPreferences())).not.toThrow()
  })
})
