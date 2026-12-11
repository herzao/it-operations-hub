import { useState } from 'react'
import { articles, contacts } from './fixtures'

export function CopyTemplate({ text }: { text: string }) {
  const [status, setStatus] = useState('')
  return <div className="template"><p>{text}</p><button type="button" onClick={async () => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Copied')
    } catch {
      setStatus('Select the template text to copy it manually.')
    }
  }}>Copy template</button><span role="status">{status}</span></div>
}

export function Knowledge() {
  const [query, setQuery] = useState('')
  const filtered = articles.filter((article) => Object.values(article).join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  return <div className="stack">
    <label>Search articles<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search procedures and runbooks" /></label>
    {filtered.map((article) => <details className="card" key={article.title}>
      <summary><strong>{article.title}</strong> <span className="muted">{article.category}</span></summary>
      <ul className="checklist">{article.steps.map((step) => <li key={step}><label><input type="checkbox" />{step}</label></li>)}</ul>
      <CopyTemplate text={article.template} />
    </details>)}
    {!filtered.length && <p role="status">No articles match your search.</p>}
  </div>
}

export function Escalation() {
  const [level, setLevel] = useState(1)
  const active = contacts[level - 1]
  return <div className="stack">
    <section className="card"><h2>Escalation flow</h2>
      <ol className="flow">{contacts.map((contact) => <li key={contact.level}><button aria-pressed={contact.level === level} onClick={() => setLevel(contact.level)}>L{contact.level} · {contact.role}</button></li>)}</ol>
      <p aria-live="polite"><strong>{active.role}</strong> · {active.ownership}. Contact {active.address}.</p>
    </section>
    <section className="card"><h2>Responsibility matrix</h2><div className="table-wrap"><table><thead><tr><th>Level</th><th>Contact</th><th>Scope</th><th>Responsibility</th><th>Channel</th></tr></thead><tbody>
      {contacts.map((contact) => <tr key={contact.level}><td>{contact.level}</td><td>{contact.role}</td><td>{contact.scope}</td><td>{contact.ownership}</td><td>{contact.address}</td></tr>)}
    </tbody></table></div></section>
  </div>
}
