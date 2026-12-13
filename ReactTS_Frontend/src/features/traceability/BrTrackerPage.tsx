import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router'
import { useTraceStore } from './trace-store'
import { useMe } from '../../auth/use-me'
import { PageMessage } from '../../components/qi'
import { BR_CHANGE_CLASS, canViewBrTracker, type BrTrackerModule } from './br-change'
import { TraceabilityPanel } from './TraceabilityPanel'

/** Read-only implementation tracker, not an integrated GATE/PMO or TCT business module. */
export function BrTrackerPage({ tracker }: { tracker: { module: BrTrackerModule; initialBr: string; label: string } }) {
  const me = useMe()
  const traceEnabled = useTraceStore(state => state.enabled)
  const { t } = useTranslation()
  if (!canViewBrTracker(me)) {
    return (
      <>
        <h1 className="heading-1">{t('forbidden.title')}</h1>
        <PageMessage variant="warning" title={t('forbidden.title')}>{t('forbidden.body')}</PageMessage>
      </>
    )
  }
  // Turning tracing off (or opening a saved tracker URL while off)
  // returns to the corresponding feature rather than leaving a tracker visible.
  if (!traceEnabled) return <Navigate replace to={tracker.module === 'GATE / PMO' ? '/dev/gate/project-eligibility' : '/dev/tct/ai-readiness'} />
  return (
    <>
      <h1 className={'heading-1 ' + BR_CHANGE_CLASS}>{t(tracker.label)}</h1>
      <p className="text-text-subdued">Dark blue identifies BR-related menus and titles. This tracker shows implementation references, not completed business functionality.</p>
      <TraceabilityPanel module={tracker.module} initialBr={tracker.initialBr} />
    </>
  )
}
