import { describe, it, expect } from 'vitest';
import { approvalActionAllowed } from './br68-approval-action.js';

describe('BR-068 / COC-2744, COC-2746, COC-2747, COC-2752, COC-2753', () => {
  it('policy case 1', () => expect(approvalActionAllowed({"locked":true,"pending":true,"actor":"ea","project":"p","version":"1.0","step":"EA","eaApproved":false}, {"actor":"ea","project":"p","version":"1.0","step":"EA","decision":"Approve Package"})).toEqual(true));
  it('policy case 2', () => expect(approvalActionAllowed({"locked":true,"pending":true,"actor":"ea","project":"p","version":"1.0","step":"EA","eaApproved":false}, {"actor":"ea","project":"p","version":"2.0","step":"EA","decision":"Approve Package"})).toEqual(false));
  it('policy case 3', () => expect(approvalActionAllowed({"locked":true,"pending":true,"actor":"ex","project":"p","version":"1.0","step":"EXCO","eaApproved":false}, {"actor":"ex","project":"p","version":"1.0","step":"EXCO","decision":"Approve Package"})).toEqual(false));
  it('policy case 4', () => expect(approvalActionAllowed({"locked":true,"pending":false,"actor":"ea","project":"p","version":"1.0","step":"EA","eaApproved":false}, {"actor":"ea","project":"p","version":"1.0","step":"EA","decision":"Return for Amendments"})).toEqual(false));
});
