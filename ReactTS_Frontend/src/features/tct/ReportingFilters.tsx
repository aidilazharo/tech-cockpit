import { Button, Dropdown, Tag } from '../../components/qi'
import { BR_CHANGE_CLASS } from '../traceability/br-change'
import { useTraceStore } from '../traceability/trace-store'
import { reportingFilter } from '../../../../NestJS_Backend/src/modules/tct/domain/br77-filter-context'
import type { Context, ReportingOptions } from './tct-reporting.schemas'

type References = Pick<ReportingOptions, 'years' | 'months' | 'functions' | 'baseline'>

export function contextAvailable(context: Context, options: References): boolean {
  return reportingFilter(context, options) !== null
}

export function ReportingFilters({ options, context, onChange, disabled = false }: {
  options: References
  context: Context
  onChange: (context: Context) => void
  disabled?: boolean
}) {
  const trace = useTraceStore(state => state.enabled)
  const choices = (values: string[]) => values.map(value => ({ value, label: value }))
  const available = contextAvailable(context, options)
  const change = (patch: Partial<Context>) => {
    const next = { ...context, ...patch }
    if (!disabled && available && contextAvailable(next, options)) onChange(next)
  }
  return <div className="grid items-end gap-3 rounded-card border border-divider-default p-4 md:grid-cols-4">
    <Dropdown label="Reporting Year" disabled={disabled || !available} value={context.year} options={choices(options.years)} onValueChange={year => change({ year })} />
    <Dropdown label="Reporting Month" disabled={disabled || !available} value={context.month} options={choices(options.months)} onValueChange={month => change({ month })} />
    <Dropdown label="Function" disabled={disabled || !available} value={context.function} options={choices(options.functions)} onValueChange={fn => change({ function: fn })} />
    <Button variant="secondary" disabled={disabled || !contextAvailable(options.baseline, options)} onClick={() => onChange({ ...options.baseline })}>Reset</Button>
    {trace && <div className="flex flex-wrap gap-2 md:col-span-4">{['BR-053', 'COC-2610', 'BR-077', 'COC-2846', 'COC-2848'].map(id => <Tag className={BR_CHANGE_CLASS} key={id}>{id}</Tag>)}</div>}
  </div>
}
