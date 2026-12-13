import type { Me } from '../../auth/auth-store'

/** Explicit visual provenance only; does not imply acceptance or grant access. */
export const BR_CHANGE_CLASS = 'br-change-title'

export const BR_TRACKERS = {
  gate: { path: '/dev/br/gate', module: 'GATE / PMO', initialBr: 'BR-057', label: 'nav.gateBrTracker' },
  tct: { path: '/dev/br/tct', module: 'Tech Control Tower', initialBr: 'BR-050', label: 'nav.tctBrTracker' },
} as const

export type BrTrackerModule = typeof BR_TRACKERS[keyof typeof BR_TRACKERS]['module']

export function canViewBrTracker(me: Me | null): boolean {
  return !!me?.isSystemAdmin && me.user.username === 'sqlite-dev-admin'
}
