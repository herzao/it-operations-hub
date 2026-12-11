import type { Assignment } from './coverage'

function dateCell(value: unknown) {
  const text = value instanceof Date ? value.toISOString().slice(0, 10) : value
  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return ''
  const date = new Date(text + 'T00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === text ? text : ''
}

export function parseRoster(rows: unknown[][], analysts: string[]): Assignment[] {
  const [header, ...data] = rows
  if (header?.length !== 3 || header.join('|') !== 'Analyst|Start|End') {
    throw new Error('The first row must contain Analyst, Start, End.')
  }
  if (!data.length || data.length > 5000) throw new Error('Include between 1 and 5,000 assignments.')
  return data.map(([analyst, start, end], index) => {
    const first = dateCell(start)
    const last = dateCell(end)
    if (typeof analyst !== 'string' || !analysts.includes(analyst.trim()) || !first || !last || first >= last) {
      throw new Error('Invalid analyst or date range on row ' + (index + 2) + '.')
    }
    return { analyst: analyst.trim(), start: first, end: last }
  })
}
