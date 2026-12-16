import { recentProjects } from '../../../../NestJS_Backend/src/modules/gate/domain/br58-recent-projects'

export type ProjectPreferences = { recent: string[]; favorites: string[] }
export const emptyPreferences = (): ProjectPreferences => ({ recent: [], favorites: [] })

function ids(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === 'string' && id.length > 0 && id.length <= 100))] : []
}

/** Only preferences are stored locally, never project names, details or permissions. */
export function readProjectPreferences(key: string): ProjectPreferences {
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? 'null') as Partial<ProjectPreferences> | null
    return { recent: ids(raw?.recent).slice(0, 100), favorites: ids(raw?.favorites) }
  } catch { return emptyPreferences() }
}

export function writeProjectPreferences(key: string, value: ProjectPreferences): void {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Browser storage can be unavailable; retain in-memory navigation. */ }
}

export function rememberProject(value: ProjectPreferences, id: string): ProjectPreferences {
  return { ...value, recent: [id, ...value.recent.filter(other => other !== id)].slice(0, 100) }
}

export function toggleFavorite(value: ProjectPreferences, id: string): ProjectPreferences {
  return { ...value, favorites: value.favorites.includes(id) ? value.favorites.filter(other => other !== id) : [...value.favorites, id] }
}

/** A saved ID is a preference, never authorization. Only current API results may be displayed. */
export function visibleRecent(value: ProjectPreferences, visible: readonly string[]): string[] {
  return recentProjects(value.recent, visible)
}
