import { describe, expect, it } from 'vitest'
import { reportingOptions } from '../../../../NestJS_Backend/src/modules/tct/tct-reporting-options'
import { OptionsSchema } from './tct-reporting.schemas'

describe('BR-074 / COC-2813: fixed TCT structure', () => {
  const sample = () => structuredClone(reportingOptions())
  it('accepts the canonical layout', () => {
    expect(OptionsSchema.safeParse(sample()).success).toBe(true)
  })
  it('rejects reordered groups, substituted card IDs, renamed labels and changed editability', () => {
    const original = sample()
    const first = original.layout[0]
    const modifications = [
      { ...original, layout: [...original.layout].reverse() },
      { ...original, layout: [{ ...first, cards: first.cards.map((card, i) => i === 0 ? { ...card, id: 'unknown' } : card) }, ...original.layout.slice(1)] },
      { ...original, layout: [{ ...first, cards: first.cards.map((card, i) => i === 0 ? { ...card, label: 'Renamed' } : card) }, ...original.layout.slice(1)] },
      { ...original, layout: [{ ...first, title: 'Renamed' }, ...original.layout.slice(1)] },
      { ...original, layout: [{ ...first, editable: false }, ...original.layout.slice(1)] },
      { ...original, layout: [{ ...first, cards: [...first.cards].reverse() }, ...original.layout.slice(1)] },
      { ...original, layout: original.layout.slice(1) },
    ]
    for (const options of modifications) expect(OptionsSchema.safeParse(options).success).toBe(false)
  })
})

describe('BR-077 / COC-2846: reporting reference validation', () => {
  it('rejects invalid and duplicate choices or an unavailable reset baseline', () => {
    const original = reportingOptions()
    const variations = [
      { ...original, years: [] },
      { ...original, months: ['00'] },
      { ...original, months: ['01', '01'] },
      { ...original, functions: [''] },
      { ...original, baseline: { ...original.baseline, function: 'Unknown' } },
      { ...original, baseline: { ...original.baseline, month: '13' } },
    ]
    for (const item of variations) expect(OptionsSchema.safeParse(item).success).toBe(false)
  })
})
