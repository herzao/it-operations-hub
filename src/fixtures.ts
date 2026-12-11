import { addDays, civilDate } from './coverage'

export const analysts = ['Avery Vale', 'Morgan Flint', 'Rowan Pike', 'Jules Sable']
export const today = civilDate(new Date())
export const roster = Array.from({ length: 61 }, (_, index) => ({
  analyst: analysts[index % analysts.length],
  start: addDays(today, (index - 30) * 7 - 2),
  end: addDays(today, (index - 30) * 7 + 5),
}))
export const articles = [
  { title: 'Shift handover', category: 'Duty Management / Handover', steps: ['Review active incidents and upcoming changes', 'Confirm the incoming analyst has acknowledged coverage', 'Share unresolved actions and owners'], template: 'Shift handover: Current status [status]. Outstanding actions [actions]. Next checkpoint [time].' },
  { title: 'Service degradation triage', category: 'Incident Response / Runbooks', steps: ['Confirm impact and the affected service', 'Identify the incident lead', 'Set a time for the next update'], template: 'We are investigating degradation affecting [service]. Next update at [time].' },
  { title: 'Maintenance announcement', category: 'Change Operations / Communications', steps: ['Confirm the approved window', 'Identify impacted services', 'Include completion and rollback checkpoints'], template: 'Scheduled maintenance on [service] runs from [start] to [end]. Expected impact: [impact].' },
]
export const contacts = [
  { role: 'Duty analyst', scope: 'Internal', level: 1, ownership: 'Triage and initial coordination', address: 'duty@example.invalid' },
  { role: 'Incident lead', scope: 'Internal', level: 2, ownership: 'Incident command and communications', address: 'incident-lead@example.invalid' },
  { role: 'Service provider', scope: 'External', level: 3, ownership: 'Provider-side service recovery', address: 'provider@example.invalid' },
]
