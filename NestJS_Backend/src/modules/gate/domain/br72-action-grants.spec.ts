import { describe, it, expect } from 'vitest';
import { hasGateGrant } from './br72-action-grants.js';

describe('BR-072 / COC-2784, COC-2787, COC-2791, COC-2792', () => {
  it('policy case 1', () => expect(hasGateGrant(true, "read", "p1", "pf", [{"action":"read","scope":"portfolio","id":"pf"}])).toEqual(true));
  it('policy case 2', () => expect(hasGateGrant(true, "edit", "p1", "pf", [{"action":"read","scope":"enterprise","id":""}])).toEqual(false));
  it('policy case 3', () => expect(hasGateGrant(true, "read", "p1", "pf", [{"action":"read","scope":"project","id":"p2"}])).toEqual(false));
  it('policy case 4', () => expect(hasGateGrant(false, "read", "p1", "pf", [{"action":"read","scope":"enterprise","id":""}])).toEqual(false));
  it('policy case 5', () => expect(hasGateGrant(true, "edit", "p1", "pf", [{"action":"read","scope":"enterprise","id":""},{"action":"edit","scope":"project","id":"p1"}])).toEqual(true));
});
