import { describe, it, expect } from 'vitest';
import { kpiPresentation } from './br78-kpi-provenance.js';

describe('BR-078 / COC-2851, COC-2853, COC-2854, COC-2855', () => {
  it('policy case 1', () => expect(kpiPresentation("12", {"verified":true,"source":"approved result","owner":"owner","frequency":"monthly","rule":"mapped","manual":false}, {"label":"Amber","version":"v1","effectiveDate":"2026-01-01"})).toEqual({"value":"12","source":"approved result","owner":"owner","frequency":"monthly","rule":"mapped","manual":false,"rag":{"label":"Amber","version":"v1","effectiveDate":"2026-01-01"}}));
  it('policy case 2', () => expect(kpiPresentation(null, {"verified":true,"source":"manual","owner":"owner","frequency":"monthly","rule":"entered","manual":true}, null)).toEqual({"value":null,"source":"manual","owner":"owner","frequency":"monthly","rule":"entered","manual":true,"rag":null}));
  it('policy case 3', () => expect(kpiPresentation("12", {"verified":false,"source":"unknown","owner":"owner","frequency":"monthly","rule":"mapped","manual":false}, null)).toEqual(null));
  it('policy case 4', () => expect(kpiPresentation("12", {"verified":true,"source":"source","owner":"owner","frequency":"monthly","rule":"mapped","manual":false}, {"label":"Green","version":"","effectiveDate":"2026-01-01"})).toEqual(null));
});
