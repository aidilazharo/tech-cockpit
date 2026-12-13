import { describe, it, expect } from 'vitest';
import { discoveryAccess } from './br61-discovery-access.js';

describe('BR-061 / COC-2684, COC-2686, COC-2687, COC-2688', () => {
  it('policy case 1', () => expect(discoveryAccess(true, true, false, true)).toEqual({"workshopAvailable":true,"draftPreparationAvailable":true,"architectureWriteAllowed":false}));
  it('policy case 2', () => expect(discoveryAccess(false, true, true, false)).toEqual({"workshopAvailable":false,"draftPreparationAvailable":false,"architectureWriteAllowed":false}));
  it('policy case 3', () => expect(discoveryAccess(true, true, true, true)).toEqual({"workshopAvailable":true,"draftPreparationAvailable":true,"architectureWriteAllowed":true}));
  it('policy case 4', () => expect(discoveryAccess(true, false, false, false)).toEqual({"workshopAvailable":false,"draftPreparationAvailable":false,"architectureWriteAllowed":false}));
});
