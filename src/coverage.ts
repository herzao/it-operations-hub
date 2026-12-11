export interface Assignment {
  analyst: string
  start: string
  end: string
}

export interface Rules {
  minimum: number
  maximum: number
  allowed: string[]
}

export function civilDate(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0')).join('-')
}

export function addDays(day: string, days: number) {
  const date = new Date(day + 'T12:00:00Z')
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function validateCoverage(assignments: Assignment[], start: string, end: string, rules: Rules) {
  const findings = []
  for (let day = start; day < end; day = addDays(day, 1)) {
    const active = assignments.filter((entry) => entry.start <= day && day < entry.end)
    if (active.length < rules.minimum) findings.push({ day, kind: 'Coverage gap' })
    if (active.length > rules.maximum) findings.push({ day, kind: 'Overlap' })
    if (active.some((entry) => !rules.allowed.includes(entry.analyst))) {
      findings.push({ day, kind: 'Unexpected coverage' })
    }
  }
  return findings
}
