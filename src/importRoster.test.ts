import { describe, expect, it } from 'vitest'
import { parseRoster } from './importRoster'

describe('roster import', () => {
  const header = ['Analyst', 'Start', 'End']
  it('accepts Excel dates and preserves exclusive dates', () => {
    expect(parseRoster([header, ['A', new Date('2030-01-01'), '2030-01-08']], ['A']))
      .toEqual([{ analyst: 'A', start: '2030-01-01', end: '2030-01-08' }])
  })
  it('rejects the whole roster when a date is impossible', () => {
    expect(() => parseRoster([header, ['A', '2030-02-01', '2030-02-07'], ['A', '2030-02-30', '2030-03-08']], ['A']))
      .toThrow('row 3')
  })
})
