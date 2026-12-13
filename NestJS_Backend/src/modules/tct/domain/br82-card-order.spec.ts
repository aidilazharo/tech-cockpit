import { describe, it, expect } from 'vitest';
import { moveDomainCard } from './br82-card-order.js';

describe('BR-082 / COC-2905, COC-2907, COC-2908, COC-2909', () => {
  it('policy case 1', () => expect(moveDomainCard(["Technology Finance","Portfolio Management Office","System Availability","Innovation"], "Innovation", -1, false)).toEqual(["Technology Finance","Portfolio Management Office","Innovation","System Availability"]));
  it('policy case 2', () => expect(moveDomainCard(["Technology Finance","Innovation"], "Technology Finance", -1, false)).toEqual(["Technology Finance","Innovation"]));
  it('policy case 3', () => expect(moveDomainCard(["Innovation","Technology Finance"], "", 0, true)).toEqual(["Technology Finance","Innovation"]));
  it('policy case 4', () => expect(moveDomainCard(["Innovation"], "Technology Finance", -1, false)).toEqual(["Innovation"]));
});
