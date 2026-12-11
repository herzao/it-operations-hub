import { describe, expect, it } from 'vitest'
import { addDays, validateCoverage } from './coverage'

describe('coverage validation', () => {
  const rules = { minimum: 1, maximum: 1, allowed: ['A'] }
  const entry = { analyst: 'A', start: '2028-02-28', end: '2028-03-01' }

  it('handles leap days and excludes the end date', () => {
    expect(addDays(entry.start, 1)).toBe('2028-02-29')
    expect(validateCoverage([entry], entry.start, '2028-03-02', rules))
      .toEqual([{ day: '2028-03-01', kind: 'Coverage gap' }])
  })

  it('reports overlaps and disallowed analysts independently', () => {
    expect(validateCoverage([entry, { ...entry, analyst: 'B' }], entry.start, '2028-02-29', rules))
      .toEqual([{ day: entry.start, kind: 'Overlap' }, { day: entry.start, kind: 'Unexpected coverage' }])
  })
})
