import { useState } from 'react'
import { addDays, civilDate, validateCoverage } from './coverage'
import type { Assignment, Rules } from './coverage'
import { analysts, roster } from './fixtures'
import { parseRoster } from './importRoster'

interface Props {
  assignments: Assignment[]
  setAssignments: (value: Assignment[]) => void
  rules: Rules
  setRules: (value: Rules) => void
}

export function Schedule({ assignments, setAssignments, rules, setRules }: Props) {
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [period, setPeriod] = useState(1)
  const [filter, setFilter] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const firstMonth = period === 3 ? Math.floor(month.getMonth() / 3) * 3 : month.getMonth()
  const year = month.getFullYear()
  const start = civilDate(new Date(year, firstMonth, 1))
  const end = civilDate(new Date(year, firstMonth + period, 1))
  const findings = validateCoverage(assignments, start, end, rules)
  const activeAssignments = assignments.filter((entry) => !filter || entry.analyst === filter)

  return <div className="stack">
    <section className="card">
      <div className="toolbar">
        <button onClick={() => setMonth(new Date(year, firstMonth - period, 1))}>Previous</button>
        <button onClick={() => setMonth(new Date(year, firstMonth + period, 1))}>Next</button>
        <label>Period<select value={period} onChange={(event) => setPeriod(Number(event.target.value))}><option value={1}>Month</option><option value={3}>Quarter</option></select></label>
        <label>Analyst<select aria-label="Analyst" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="">All analysts</option>{analysts.map((name) => <option key={name}>{name}</option>)}</select></label>
      </div>
      {Array.from({ length: period }, (_, index) => {
        const offset = firstMonth + index
        const first = new Date(year, offset, 1)
        const days = new Date(year, offset + 1, 0).getDate()
        return <section key={offset} className="calendar">
          <h2>{first.toLocaleDateString('en', { month: 'long', year: 'numeric' })}</h2>
          <div className="calendar-grid">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => <span key={day} className="weekday">{day}</span>)}
            {Array.from({ length: days }, (_, day) => {
              const date = addDays(civilDate(first), day)
              return <div className="day" key={date} style={day === 0 ? { gridColumnStart: (first.getDay() + 6) % 7 + 1 } : undefined}>
                <time dateTime={date}>{day + 1}</time>
                {activeAssignments.filter((entry) => entry.start <= date && date < entry.end).map((entry, index) =>
                  <span className={'analyst analyst-' + analysts.indexOf(entry.analyst)} key={index}>{entry.analyst}</span>)}
              </div>
            })}
          </div>
        </section>
      })}
    </section>
    <div className="columns">
      <section className="card"><h2>Coverage rules</h2>
        <form className="stack" onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const minimum = Number(data.get('minimum'))
          const maximum = Number(data.get('maximum'))
          if (minimum > maximum) { setMessage('Minimum cannot exceed maximum.'); return }
          setRules({ minimum, maximum, allowed: data.getAll('allowed').map(String) })
          setMessage('Coverage rules updated.')
        }}>
          <div className="toolbar"><label>Minimum<input type="number" name="minimum" min="0" max="20" defaultValue={rules.minimum} required /></label><label>Maximum<input type="number" name="maximum" min="0" max="20" defaultValue={rules.maximum} required /></label></div>
          <fieldset><legend>Allowed analysts</legend>{analysts.map((name) => <label className="check" key={name}><input name="allowed" value={name} type="checkbox" defaultChecked={rules.allowed.includes(name)} />{name}</label>)}</fieldset>
          <button>Apply rules</button>
        </form>
        <details><summary>{findings.length} findings in this period</summary><ul className="rows scroll-rows">{findings.map(({ day, kind }) => <li key={day + kind}>{kind}<time>{day}</time></li>)}</ul></details>
      </section>
      <section className="card"><h2>Import Excel roster</h2><p className="muted">Use the first worksheet with columns Analyst, Start, and End. End is exclusive. Use Excel dates or YYYY-MM-DD.</p>
        <p className="muted">Analysts: {analysts.join(', ')}.</p>
        <label>Workbook<input type="file" accept=".xlsx" disabled={busy} onChange={async (event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (!file) return
          if (!/\.xlsx$/i.test(file.name) || file.size > 2_000_000) { setMessage('Choose an .xlsx workbook under 2 MB.'); return }
          setBusy(true)
          try {
            const { readSheet } = await import('read-excel-file/browser')
            const imported = parseRoster(await readSheet(file, 1), analysts)
            setAssignments(imported)
            const firstDate = imported.map((entry) => entry.start).sort()[0]
            setMonth(new Date(firstDate + 'T12:00:00'))
            setMessage('Imported ' + imported.length + ' assignments for this session.')
          } catch (error) {
            setMessage(error instanceof Error && /^(Invalid analyst|The first row|Include between)/.test(error.message)
              ? error.message : 'Unable to read the workbook. Check that it is a valid .xlsx file.')
          } finally { setBusy(false) }
        }} /></label>
        <button disabled={busy} onClick={() => { setAssignments(roster); setMonth(new Date()); setMessage('Demo roster restored.') }}>Restore demo roster</button>
        <p role="status">{busy ? 'Reading workbook…' : message}</p>
      </section>
    </div>
  </div>
}
