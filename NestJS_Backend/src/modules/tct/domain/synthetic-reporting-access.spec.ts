import { describe, expect, it } from 'vitest';
import { syntheticReportingIdentityAllowed, syntheticReportingActionAllowed } from './synthetic-reporting-access.js';

describe('BR-075 / COC-2824 synthetic commentary authorization', () => {
  const identity = { username: 'sqlite-dev-admin', isSystemAdmin: true, isExternal: false, authMethod: 'session' };
  it('permits existing active synthetic staff to read and edit draft commentary', () => {
    expect(syntheticReportingIdentityAllowed(identity)).toBe(true);
    expect(syntheticReportingActionAllowed(identity, 'read', true)).toBe(true);
    expect(syntheticReportingActionAllowed(identity, 'edit-narrative', true)).toBe(true);
  });
  it('denies non-synthetic, inactive, external, API-key or non-admin identities', () => {
    for (const denied of [{ ...identity, username: 'enterprise-admin' }, { ...identity, isExternal: true },
      { ...identity, isSystemAdmin: false }, { ...identity, authMethod: 'api-key' }]) {
      expect(syntheticReportingIdentityAllowed(denied)).toBe(false);
      expect(syntheticReportingActionAllowed(denied, 'read', true)).toBe(false);
      expect(syntheticReportingActionAllowed(denied, 'edit-narrative', true)).toBe(false);
    }
    expect(syntheticReportingActionAllowed(identity, 'read', false)).toBe(false);
    expect(syntheticReportingActionAllowed(identity, 'edit-narrative', false)).toBe(false);
  });
});
