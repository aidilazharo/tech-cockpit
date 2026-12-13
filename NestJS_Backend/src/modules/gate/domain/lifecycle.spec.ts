import { describe, it } from 'vitest';
import assert from 'node:assert/strict';
import { evaluateMvp1aEligibility, stageAccess, nextApprovalDecision, canEnterExecution, PROJECT_STATUSES, type LifecycleFacts, type StageAccessInput } from './lifecycle.js';

const empty: LifecycleFacts = { totalMyr: null, completed: {}, packageSubmitted: false, eaApproved: false, excoApproved: false, tbpApproved: false, dateConfirmationRequired: null, dateConfirmed: false, financePolicyResolved: false, chargeCodesCreated: false, financeCompleted: false };
const prepared: LifecycleFacts = { ...empty, totalMyr: '249999.99', completed: { submission: true, portfolioLead: true, projectTeam: true, architectureDiscovery: true, draftPreparation: true } };
const submittedPackage: LifecycleFacts = { ...prepared, packageSubmitted: true };
const approved: LifecycleFacts = { ...submittedPackage, eaApproved: true, excoApproved: true };
const released: LifecycleFacts = { ...approved, tbpApproved: true, dateConfirmationRequired: false, financePolicyResolved: true };
const access: StageAccessInput = { canRead: true, canAdvance: true, missingRequired: [] };

describe('BR-057 / COC-2646: route eligibility', () => {
  it('compares exact decimal amounts at the boundary', () => {
    for (const [amount, expected] of [['0', 'eligible'], ['249999.99', 'eligible'], ['249999.999', 'eligible'], ['250000', 'ineligible'], ['250000.00', 'ineligible'], ['250000.01', 'ineligible'], ['9999999999999999999999', 'ineligible']] as const) assert.equal(evaluateMvp1aEligibility(amount), expected);
  });
  it('holds unknown or invalid amounts without inventing an alternative route', () => {
    for (const amount of [null, undefined, '', '-1', 'NaN', '1e5', '250,000', 'MYR 1', ' 10', '1.']) assert.equal(evaluateMvp1aEligibility(amount), 'unknown');
  });
});

describe('BR-057 / COC-2648, COC-2649: lifecycle gates', () => {
  it('allows initial submission but blocks later direct stage access', () => {
    assert.deepEqual(stageAccess(empty, 'submission', access), { mode: 'active', canAdvance: true, reasons: [], missingRequired: [] });
    for (const stage of ['portfolioLead', 'projectTeam', 'architectureDiscovery', 'draftPreparation', 'projectApproval', 'financialChargeCode'] as const) assert.equal(stageAccess(empty, stage, access).mode, 'blocked');
  });
  it('opens assignment stages in order and makes completed stages reference-only', () => {
    const submitted = { ...empty, completed: { submission: true } };
    assert.equal(stageAccess(submitted, 'submission', access).mode, 'reference');
    assert.equal(stageAccess(submitted, 'submission', access).canAdvance, false);
    assert.equal(stageAccess(submitted, 'portfolioLead', access).mode, 'active');
    assert.equal(stageAccess(submitted, 'projectTeam', access).mode, 'blocked');
    const lead = { ...submitted, completed: { ...submitted.completed, portfolioLead: true } };
    assert.equal(stageAccess(lead, 'projectTeam', access).mode, 'active');
  });
  it('opens workshop and draft in parallel only after team assignment', () => {
    const team = { ...empty, completed: { submission: true, portfolioLead: true, projectTeam: true } };
    for (const stage of ['architectureDiscovery', 'draftPreparation'] as const) assert.equal(stageAccess(team, stage, access).mode, 'active');
    assert.equal(stageAccess(team, 'projectApproval', access).mode, 'blocked');
    for (const completed of [{ ...team.completed, architectureDiscovery: true }, { ...team.completed, draftPreparation: true }]) assert.equal(stageAccess({ ...team, completed, totalMyr: '1' }, 'projectApproval', access).mode, 'blocked');
    assert.equal(stageAccess(prepared, 'projectApproval', access).mode, 'active');
  });
  it('does not allow inconsistent completion flags to bypass prerequisites', () => {
    const inconsistent = { ...empty, completed: { portfolioLead: true, projectTeam: true, architectureDiscovery: true, draftPreparation: true } };
    assert.equal(stageAccess(inconsistent, 'portfolioLead', access).mode, 'blocked');
    assert.equal(stageAccess(inconsistent, 'architectureDiscovery', access).mode, 'blocked');
  });
  it('denies unauthorized reads and mutations and identifies mandatory omissions', () => {
    assert.deepEqual(stageAccess(prepared, 'submission', { ...access, canRead: false }), { mode: 'blocked', canAdvance: false, reasons: ['access-denied'], missingRequired: [] });
    assert.equal(stageAccess(empty, 'submission', { ...access, canAdvance: false }).canAdvance, false);
    assert.deepEqual(stageAccess(empty, 'submission', { ...access, missingRequired: ['project.name'] }), { mode: 'active', canAdvance: false, reasons: ['mandatory-information-missing'], missingRequired: ['project.name'] });
    assert.equal(stageAccess(empty, 'submission', { ...access, missingRequired: null }).canAdvance, false);
  });
  it('requires the eligible route and sequential EA and EXCO approval', () => {
    assert.equal(stageAccess({ ...prepared, totalMyr: '250000' }, 'projectApproval', access).mode, 'blocked');
    assert.equal(stageAccess({ ...prepared, totalMyr: null }, 'projectApproval', access).mode, 'blocked');
    assert.equal(nextApprovalDecision(prepared), null);
    assert.equal(nextApprovalDecision(submittedPackage), 'ea');
    assert.equal(stageAccess({ ...prepared, eaApproved: true }, 'projectApproval', access).mode, 'blocked');
    assert.equal(nextApprovalDecision({ ...submittedPackage, eaApproved: true }), 'exco');
    assert.equal(nextApprovalDecision({ ...submittedPackage, excoApproved: true }), null);
    assert.equal(stageAccess({ ...submittedPackage, excoApproved: true }, 'projectApproval', access).mode, 'blocked');
    assert.equal(nextApprovalDecision(approved), null);
    assert.equal(nextApprovalDecision(empty), null);
    assert.equal(stageAccess(approved, 'projectApproval', access).mode, 'reference');
  });
  it('holds Finance until all explicit release prerequisites are met', () => {
    assert.equal(stageAccess(approved, 'financialChargeCode', access).mode, 'blocked');
    assert.equal(stageAccess({ ...approved, tbpApproved: true }, 'financialChargeCode', access).mode, 'blocked');
    assert.equal(stageAccess({ ...released, financePolicyResolved: false }, 'financialChargeCode', access).mode, 'blocked');
    assert.equal(stageAccess({ ...released, dateConfirmationRequired: null }, 'financialChargeCode', access).mode, 'blocked');
    assert.equal(stageAccess({ ...released, dateConfirmationRequired: true }, 'financialChargeCode', access).mode, 'blocked');
    assert.equal(stageAccess({ ...released, dateConfirmationRequired: true, dateConfirmed: true }, 'financialChargeCode', access).mode, 'active');
    assert.equal(stageAccess(released, 'financialChargeCode', access).mode, 'active');
  });
  it('permits Execution only after authorized Finance completion with charge codes', () => {
    assert.deepEqual(PROJECT_STATUSES, ['Initiation & Planning', 'Execution', 'Closure', 'Completed']);
    assert.equal(canEnterExecution(approved, 'Initiation & Planning', true), false);
    assert.equal(canEnterExecution({ ...released, chargeCodesCreated: true }, 'Initiation & Planning', true), false);
    assert.equal(canEnterExecution({ ...released, financeCompleted: true }, 'Initiation & Planning', true), false);
    const finished = { ...released, chargeCodesCreated: true, financeCompleted: true };
    assert.equal(canEnterExecution(finished, 'Initiation & Planning', false), false);
    assert.equal(canEnterExecution(finished, 'Initiation & Planning', true), true);
    for (const status of ['Execution', 'Closure', 'Completed'] as const) assert.equal(canEnterExecution(finished, status, true), false);
    assert.equal(stageAccess(finished, 'financialChargeCode', access).mode, 'reference');
    assert.equal(stageAccess({ ...released, financeCompleted: true }, 'financialChargeCode', access).mode, 'blocked');
  });
});
