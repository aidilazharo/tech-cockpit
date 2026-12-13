import { create } from 'zustand'
import type { Context, ReportingOptions } from './tct-reporting.schemas'
import { reportingFilter } from '../../../../NestJS_Backend/src/modules/tct/domain/br77-filter-context'

type ContextState = {
  selections: Record<string, Context>
  select: (account: string, context: Context) => void
}
const useSelections = create<ContextState>(set => ({
  selections: {},
  select: (account, context) => set(state => ({ selections: { ...state.selections, [account]: { ...context } } })),
}))

/** Shared in-memory account-specific context. Invalid saved choices stay visible
 * until an explicit reset, not silently redirected to a different month. */
export function useTctReportingContext(account: string, options: Pick<ReportingOptions, 'years' | 'months' | 'functions' | 'baseline'>) {
  const selected = useSelections(state => state.selections[account])
  const select = useSelections(state => state.select)
  const context = selected ?? options.baseline
  const setContext = (next: Context) => {
    if (reportingFilter(next, options)) select(account, next)
  }
  return [context, setContext] as const
}
