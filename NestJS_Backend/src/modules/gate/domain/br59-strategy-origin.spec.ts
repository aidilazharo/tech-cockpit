import { describe, it, expect } from 'vitest';
import { eligibleInitiatives } from './br59-strategy-origin.js';

describe('BR-059 / COC-2663, COC-2666, COC-2667', () => {
  it('policy case 1', () => expect(eligibleInitiatives("tech", [{"id":"a","portfolioId":"tech","year":2027,"approved":true,"mappingVerified":true},{"id":"b","portfolioId":"tech","year":2027,"approved":true,"mappingVerified":true},{"id":"c","portfolioId":"other","year":2027,"approved":true,"mappingVerified":true}])).toEqual([{"id":"a","portfolioId":"tech","year":2027,"approved":true,"mappingVerified":true},{"id":"b","portfolioId":"tech","year":2027,"approved":true,"mappingVerified":true}]));
  it('policy case 2', () => expect(eligibleInitiatives("tech", [{"id":"a","portfolioId":"tech","year":2027,"approved":true,"mappingVerified":false},{"id":"b","portfolioId":"tech","year":2027,"approved":false,"mappingVerified":true},{"id":"c","portfolioId":"tech","year":2026,"approved":true,"mappingVerified":true}])).toEqual([]));
});
