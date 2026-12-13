import { describe, expect, it } from 'vitest';
import { GateSubmissionSchema, nextTechnologyProjectId } from './gate-project.schemas.js';

describe('BR-059 / COC-2666, COC-2669: initial Technology route', () => {
  const input = { title: 'Synthetic project', overview: 'Synthetic overview', portfolio: 'Technology', origin: 'New Initiative' };
  it('accepts and trims a valid request', () => {
    expect(GateSubmissionSchema.parse({ ...input, title: ' Test ' }).title).toBe('Test');
  });
  it('rejects missing fields, unverified portfolios, unverified origins, and caller-supplied routing', () => {
    for (const patch of [{ title: ' ' }, { overview: '' }, { portfolio: 'Unknown portfolio' }, { origin: 'Strategy Plan Y2027' }, { proposedLeadId: 'another-user' }]) {
      expect(GateSubmissionSchema.safeParse({ ...input, ...patch }).success).toBe(false);
    }
  });
  it('allocates distinct yearly IDs without reusing a gap', () => {
    expect(nextTechnologyProjectId(2027, [])).toBe('TECH-2027-000001');
    expect(nextTechnologyProjectId(2027, ['TECH-2026-999999', 'TECH-2027-000002', 'TECH-2027-000005', 'TECH-2027-invalid'])).toBe('TECH-2027-000006');
    expect(() => nextTechnologyProjectId(2027, ['TECH-2027-999999'])).toThrow(/exhausted/);
    expect(() => nextTechnologyProjectId(1, [])).toThrow(/Invalid/);
  });
});
