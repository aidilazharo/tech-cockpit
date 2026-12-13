import { describe, it, expect } from 'vitest';
import { deliveryIssues } from './br66-delivery-validation.js';

describe('BR-066 / COC-2728, COC-2730, COC-2731', () => {
  it('policy case 1', () => expect(deliveryIssues("", "", "", "")).toEqual({"issues":["activity-required","start-required","end-required"],"picPending":true}));
  it('policy case 2', () => expect(deliveryIssues("a", "2026-12-02", "2026-12-01", "p")).toEqual({"issues":["end-before-start"],"picPending":false}));
  it('policy case 3', () => expect(deliveryIssues("a", "2026-12-01", "2026-12-01", "")).toEqual({"issues":[],"picPending":true}));
});
