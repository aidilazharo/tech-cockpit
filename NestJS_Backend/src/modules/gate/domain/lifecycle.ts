/** BR-057 / COC-2646, COC-2648, COC-2649, COC-2652.
 * Pure domain policy, not a permission grant or a database write. All facts and
 * access decisions must come from the authorized server-side service, never a client DTO.
 */
export const PROJECT_STATUSES = ['Initiation & Planning', 'Execution', 'Closure', 'Completed'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
export const STAGES = ['submission', 'portfolioLead', 'projectTeam', 'architectureDiscovery', 'draftPreparation', 'projectApproval', 'financialChargeCode'] as const;
export type Stage = (typeof STAGES)[number];
type PreparationStage = Exclude<Stage, 'projectApproval' | 'financialChargeCode'>;
export type Eligibility = 'eligible' | 'ineligible' | 'unknown';

export interface LifecycleFacts {
  /** Normalized, non-negative MYR decimal string, not a rounded floating-point amount. */
  readonly totalMyr: string | null;
  readonly completed: Readonly<Partial<Record<PreparationStage, boolean>>>;
  /** A verified initial submission of the locked approval package. */
  readonly packageSubmitted: boolean;
  /** Approval evidence must refer to the same locked package, in decision order. */
  readonly eaApproved: boolean;
  readonly excoApproved: boolean;
  readonly tbpApproved: boolean;
  /** null means the date-confirmation requirement has not been resolved. */
  readonly dateConfirmationRequired: boolean | null;
  readonly dateConfirmed: boolean;
  /** True only when the required Finance/PIC policy has been approved and satisfied. */
  readonly financePolicyResolved: boolean;
  readonly chargeCodesCreated: boolean;
  readonly financeCompleted: boolean;
}

export interface StageAccessInput {
  readonly canRead: boolean;
  /** Authorization for the specific action, checked separately from read access. */
  readonly canAdvance: boolean;
  /** Server-validated missing page/field identifiers; null means readiness is unknown. */
  readonly missingRequired: readonly string[] | null;
}

export interface StageAccess {
  readonly mode: 'blocked' | 'reference' | 'active';
  readonly canAdvance: boolean;
  readonly reasons: readonly string[];
  readonly missingRequired: readonly string[];
}

/** BR-057 eligibility is strictly below MYR 250,000. No alternate route is inferred. */
export function evaluateMvp1aEligibility(totalMyr: string | null | undefined): Eligibility {
  if (totalMyr == null || !/^\d+(?:\.\d+)?$/.test(totalMyr)) return 'unknown';
  // The threshold is an integer, so comparing the whole part is exact for any decimal scale.
  return BigInt(totalMyr.split('.')[0]) < 250000n ? 'eligible' : 'ineligible';
}

function preparationComplete(facts: LifecycleFacts, stage: PreparationStage): boolean {
  return facts.completed[stage] === true && prerequisiteReasons(facts, stage).length === 0;
}

function approvalReady(facts: LifecycleFacts): boolean {
  return preparationComplete(facts, 'architectureDiscovery') && preparationComplete(facts, 'draftPreparation') && evaluateMvp1aEligibility(facts.totalMyr) === 'eligible';
}

function approvalComplete(facts: LifecycleFacts): boolean {
  return approvalReady(facts) && facts.packageSubmitted && facts.eaApproved && facts.excoApproved;
}

/** The next decision is a workflow action, not a Project Status. */
export function nextApprovalDecision(facts: LifecycleFacts): 'ea' | 'exco' | null {
  if (!approvalReady(facts) || !facts.packageSubmitted || facts.excoApproved) return null;
  return facts.eaApproved ? 'exco' : 'ea';
}

function financePrerequisites(facts: LifecycleFacts): string[] {
  const reasons: string[] = [];
  if (!approvalComplete(facts)) reasons.push('project-approval-incomplete');
  if (!facts.tbpApproved) reasons.push('tbp-approval-required');
  if (typeof facts.dateConfirmationRequired !== 'boolean') reasons.push('date-confirmation-policy-unresolved');
  if (facts.dateConfirmationRequired === true && !facts.dateConfirmed) reasons.push('date-confirmation-required');
  if (!facts.financePolicyResolved) reasons.push('finance-policy-unresolved');
  if (facts.financeCompleted && !facts.chargeCodesCreated) reasons.push('finance-evidence-inconsistent');
  return reasons;
}

function prerequisiteReasons(facts: LifecycleFacts, stage: Stage): string[] {
  switch (stage) {
    case 'submission': return [];
    case 'portfolioLead': return preparationComplete(facts, 'submission') ? [] : ['submission-incomplete'];
    case 'projectTeam': return preparationComplete(facts, 'portfolioLead') ? [] : ['portfolio-lead-incomplete'];
    case 'architectureDiscovery':
    case 'draftPreparation': return preparationComplete(facts, 'projectTeam') ? [] : ['project-team-incomplete'];
    case 'projectApproval': {
      const reasons: string[] = [];
      if (!preparationComplete(facts, 'architectureDiscovery')) reasons.push('architecture-discovery-incomplete');
      if (!preparationComplete(facts, 'draftPreparation')) reasons.push('draft-preparation-incomplete');
      const eligibility = evaluateMvp1aEligibility(facts.totalMyr);
      if (eligibility !== 'eligible') reasons.push(eligibility === 'unknown' ? 'eligibility-unknown' : 'mvp1a-ineligible');
      if ((facts.eaApproved || facts.excoApproved) && !facts.packageSubmitted) reasons.push('package-submission-evidence-missing');
      if (facts.excoApproved && !facts.eaApproved) reasons.push('approval-evidence-inconsistent');
      return reasons;
    }
    case 'financialChargeCode': return financePrerequisites(facts);
  }
}

function completed(facts: LifecycleFacts, stage: Stage): boolean {
  if (stage === 'projectApproval') return approvalComplete(facts);
  if (stage === 'financialChargeCode') return facts.financeCompleted && facts.chargeCodesCreated;
  return facts.completed[stage] === true;
}

/** Shared navigation/mutation guard policy. Completed stages remain reference-only. */
export function stageAccess(facts: LifecycleFacts, stage: Stage, access: StageAccessInput): StageAccess {
  if (!access.canRead) return { mode: 'blocked', canAdvance: false, reasons: ['access-denied'], missingRequired: [] };
  const reasons = prerequisiteReasons(facts, stage);
  if (reasons.length) return { mode: 'blocked', canAdvance: false, reasons, missingRequired: [] };
  if (completed(facts, stage)) return { mode: 'reference', canAdvance: false, reasons: [], missingRequired: [] };
  if (!access.canAdvance) return { mode: 'active', canAdvance: false, reasons: ['action-denied'], missingRequired: [] };
  if (access.missingRequired === null) return { mode: 'active', canAdvance: false, reasons: ['readiness-unknown'], missingRequired: [] };
  if (access.missingRequired.length) return { mode: 'active', canAdvance: false, reasons: ['mandatory-information-missing'], missingRequired: access.missingRequired };
  return { mode: 'active', canAdvance: true, reasons: [], missingRequired: [] };
}

/** Permit, but do not execute, the Initiation & Planning -> Execution transition.
 * The service must persist this atomically with authorized Finance completion.
 * Closure/Completed transition rules are not specified by BR-057.
 */
export function canEnterExecution(facts: LifecycleFacts, currentStatus: ProjectStatus, authorizedFinanceAction: boolean): boolean {
  return currentStatus === 'Initiation & Planning' && authorizedFinanceAction && facts.financeCompleted && facts.chargeCodesCreated && financePrerequisites(facts).length === 0;
}
