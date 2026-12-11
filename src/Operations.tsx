import { useState } from 'react'
import { CopyTemplate } from './Reference'
import { useStoredState } from './storage'
import { addDays } from './coverage'
import { today } from './fixtures'

type Kind = 'incidents' | 'maintenance'
interface Operation {
  id: string
  title: string
  service: string
  status: string
  start: string
  end: string
  timeline: { time: string; message: string }[]
  handover: string
  checks: string[]
}
const statuses = {
  incidents: ['Investigating', 'Mitigating', 'Monitoring', 'Resolved'],
  maintenance: ['Scheduled', 'In progress', 'Completed', 'Cancelled'],
}
const checklist = ['Impact confirmed', 'Incident lead assigned', 'Next update scheduled']
const demo: Record<Kind, Operation[]> = {
  incidents: [{ id: 'demo-incident', title: 'Reporting queue delayed', service: 'Atlas Reporting', status: 'Investigating', start: '', end: '', timeline: [{ time: today + 'T10:00:00Z', message: 'Duty analyst confirmed delayed processing.' }], handover: 'Confirm queue recovery at the next checkpoint.', checks: ['Impact confirmed'] }],
  maintenance: [{ id: 'demo-maintenance', title: 'Catalog search index rebuild', service: 'Orion Catalog', status: 'Scheduled', start: addDays(today, 4) + 'T02:00:00Z', end: addDays(today, 4) + 'T04:00:00Z', timeline: [], handover: '', checks: [] }],
}

function isOperations(value: unknown): value is Operation[] {
  return Array.isArray(value) && value.every((item) =>
    item && ['id', 'title', 'service', 'status', 'start', 'end', 'handover'].every((key) => typeof item[key] === 'string') &&
    Array.isArray(item.checks) && item.checks.every((check: unknown) => typeof check === 'string') &&
    Array.isArray(item.timeline) && item.timeline.every((entry: { time?: unknown; message?: unknown } | null) =>
      entry && typeof entry.time === 'string' && typeof entry.message === 'string'))
}

export function useOperations(kind: Kind) {
  const [records, save] = useStoredState(kind, demo[kind], isOperations)
  return { records, save }
}

export function Operations({ kind, records, save }: ReturnType<typeof useOperations> & { kind: Kind }) {
  const [message, setMessage] = useState('')
  const isIncident = kind === 'incidents'
  const label = isIncident ? 'incident' : 'maintenance'
  function update(id: string, change: Partial<Operation>) {
    const saved = save(records.map((item) => item.id === id ? { ...item, ...change } : item))
    setMessage(saved ? 'Changes saved.' : 'Unable to save changes in this browser.')
    return saved
  }
  return <div className="stack">
    <section className="card"><h2>Register {label}</h2>
      <form className="stack" onSubmit={(event) => {
        event.preventDefault()
        const form = event.currentTarget
        const data = new FormData(form)
        const title = String(data.get('title')).trim()
        const service = String(data.get('service')).trim()
        const start = String(data.get('start') ?? '')
        const end = String(data.get('end') ?? '')
        if (!title || !service || (!isIncident && !(Date.parse(start) < Date.parse(end)))) {
          setMessage('Enter a title, a service, and an ordered window where applicable.')
          return
        }
        const saved = save([...records, {
          id: crypto.randomUUID(), title, service, status: statuses[kind][0],
          start: start ? new Date(start).toISOString() : '',
          end: end ? new Date(end).toISOString() : '',
          timeline: isIncident ? [{ time: new Date().toISOString(), message: 'Incident registered.' }] : [],
          handover: '', checks: [],
        }])
        setMessage(saved ? 'Record registered.' : 'Unable to save the record in this browser.')
        if (saved) form.reset()
      }}>
        <div className="fields"><label>Title<input name="title" required maxLength={120} /></label><label>Affected service<input name="service" required maxLength={100} /></label></div>
        {!isIncident && <div className="fields"><label>Window start (local)<input type="datetime-local" name="start" required /></label><label>Window end (local)<input type="datetime-local" name="end" required /></label></div>}
        <button className="primary">Register {label}</button>
      </form>
    </section>
    <p role="status">{message}</p>
    {records.map((item) => <details className="card" key={item.id}>
      <summary><strong>{item.title}</strong> <span className="badge">{item.status}</span></summary>
      <div className="stack record">
        <p>Affected service · {item.service}</p>
        {!isIncident && <p>{new Date(item.start).toLocaleString('en')} – {new Date(item.end).toLocaleString('en')}</p>}
        <label>Status<select aria-label="Status" value={item.status} onChange={(event) => {
          const status = event.target.value
          update(item.id, isIncident ? { status, timeline: [...item.timeline, { time: new Date().toISOString(), message: 'Status changed to ' + status + '.' }] } : { status })
        }}>{statuses[kind].map((status) => <option key={status}>{status}</option>)}</select></label>
        {isIncident && <>
          <fieldset><legend>Information checklist</legend>{checklist.map((check) => <label className="check" key={check}><input type="checkbox" checked={item.checks.includes(check)} onChange={(event) => update(item.id, { checks: event.target.checked ? [...item.checks, check] : item.checks.filter((entry) => entry !== check) })} />{check}</label>)}</fieldset>
          <h3>Timeline</h3><ul className="rows">{item.timeline.map((entry, index) => <li key={index}><span>{entry.message}</span><time dateTime={entry.time}>{new Date(entry.time).toLocaleString('en')}</time></li>)}</ul>
          <form className="stack" onSubmit={(event) => {
            event.preventDefault()
            const form = event.currentTarget
            const note = String(new FormData(form).get('note')).trim()
            if (note && update(item.id, { timeline: [...item.timeline, { time: new Date().toISOString(), message: note }] })) form.reset()
          }}><label>Response update<input name="note" maxLength={500} required /></label><button>Add timeline entry</button></form>
          <form className="stack" onSubmit={(event) => {
            event.preventDefault()
            update(item.id, { handover: String(new FormData(event.currentTarget).get('handover')).trim() })
          }}><label>Handover<textarea aria-label="Handover" name="handover" defaultValue={item.handover} maxLength={1500} /></label><button>Save handover</button></form>
        </>}
        <CopyTemplate text={isIncident
          ? item.title + ' · ' + item.service + ' · ' + item.status + '. Impact: [impact]. Next update: [time]. Handover: ' + (item.handover || '[actions and owners]')
          : item.title + ' affects ' + item.service + ' from ' + item.start + ' to ' + item.end + '. Status: ' + item.status + '. Expected impact: [impact].'} />
      </div>
    </details>)}
  </div>
}
