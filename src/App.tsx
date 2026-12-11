import { useEffect, useState } from 'react'
import { Activity, BookOpen, CalendarDays, CircleAlert, LayoutDashboard, Moon, Radio, Sun, Wrench } from 'lucide-react'
import { addDays, validateCoverage } from './coverage'
import { analysts, roster, today } from './fixtures'
import { Knowledge, Escalation } from './Reference'
import { Schedule } from './Schedule'
import { Operations, useOperations } from './Operations'
import { useStoredState } from './storage'

const pages = [
  { id: 'overview', title: 'Overview', icon: LayoutDashboard },
  { id: 'on-call', title: 'On-call schedule', icon: CalendarDays },
  { id: 'knowledge', title: 'Knowledge base', icon: BookOpen },
  { id: 'escalation', title: 'Escalation', icon: Radio },
  { id: 'incidents', title: 'Major incidents', icon: CircleAlert },
  { id: 'maintenance', title: 'Maintenance', icon: Wrench },
]
const readPage = () => pages.find((page) => '#' + page.id === location.hash) ?? pages[0]

export function App() {
  const [page, setPage] = useState(readPage)
  const [theme, saveTheme] = useStoredState('theme', 'light', (value): value is string => value === 'light' || value === 'dark')
  const [assignments, setAssignments] = useState(roster)
  const [rules, setRules] = useState({ minimum: 1, maximum: 1, allowed: analysts })
  const incidents = useOperations('incidents')
  const maintenance = useOperations('maintenance')
  useEffect(() => {
    const sync = () => setPage(readPage())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])

  const current = assignments.filter((entry) => entry.start <= today && today < entry.end)
  const upcoming = assignments.filter((entry) => entry.start > today).sort((a, b) => a.start.localeCompare(b.start)).slice(0, 4)
  const findings = validateCoverage(assignments, today, addDays(today, 14), rules)

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon"><Activity size={21} /></span><div>Operations Hub<small>IT SERVICE OPERATIONS</small></div></div>
      <nav aria-label="Main navigation">{pages.map(({ id, title, icon: Icon }) =>
        <a href={'#' + id} key={id} aria-current={page.id === id ? 'page' : undefined}><Icon size={18} />{title}</a>
      )}</nav>
      <div className="side-footer"><span className="dot" /> Demo workspace</div>
    </aside>
    <div className="workspace">
      <header className="topbar"><span>Workspace <span className="slash">/</span> {page.title}</span>
        <button className="icon-button" aria-label={theme === 'light' ? 'Enable dark theme' : 'Enable light theme'} onClick={() => saveTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}</button>
      </header>
      <main id="content">
        <div className="page-heading"><h1>{page.id === 'overview' ? 'Operations overview' : page.title}</h1><p>{{
          overview: 'Track coverage, incidents, and scheduled changes across IT operations.',
          'on-call': 'Review duty coverage and resolve roster inconsistencies.',
          knowledge: 'Find procedures, operational checklists, and communication templates.',
          escalation: 'Identify who owns the next step in an escalation.',
          incidents: 'Coordinate critical incidents and keep a record of response activity.',
          maintenance: 'Plan change windows and monitor their progress.',
        }[page.id]}</p></div>
        {page.id === 'overview' && <>
          <section className="stats" aria-label="Operational indicators">
            <a className="card stat" href="#on-call"><CalendarDays /><span>On call today</span><strong>{current.map((entry) => entry.analyst).join(', ') || 'Unassigned'}</strong></a>
            <a className="card stat" href="#incidents"><CircleAlert /><span>Open major incidents</span><strong>{incidents.records.filter((item) => item.status !== 'Resolved').length}</strong></a>
            <a className="card stat" href="#maintenance"><Wrench /><span>Scheduled maintenance</span><strong>{maintenance.records.filter((item) => item.status === 'Scheduled').length}</strong></a>
          </section>
          <div className="columns">
            <section className="card"><h2>Upcoming on-call</h2><p className="muted">Next handovers on the roster</p><ul className="rows">{upcoming.map((entry, i) => <li key={i}><strong>{entry.analyst}</strong><time>{entry.start}</time></li>)}{!upcoming.length && <li>No upcoming assignments.</li>}</ul><a className="text-link" href="#on-call">Open schedule</a></section>
            <section className="card"><h2>Coverage alerts</h2><p className="muted">Next 14 days</p>{findings.length ? <ul className="rows">{findings.slice(0, 6).map((finding) => <li key={finding.day + finding.kind}><span>{finding.kind}</span><time>{finding.day}</time></li>)}</ul> : <p className="success"><span className="dot" /> No coverage issues detected</p>}</section>
          </div>
        </>}
        {page.id === 'on-call' && <Schedule assignments={assignments} setAssignments={setAssignments} rules={rules} setRules={setRules} />}
        {page.id === 'knowledge' && <Knowledge />}
        {page.id === 'escalation' && <Escalation />}
        {page.id === 'incidents' && <Operations key="incidents" kind="incidents" {...incidents} />}
        {page.id === 'maintenance' && <Operations key="maintenance" kind="maintenance" {...maintenance} />}
      </main>
    </div>
  </div>
}
