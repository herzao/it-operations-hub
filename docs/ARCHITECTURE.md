# Architecture

The app is a React and TypeScript SPA built by Vite. Hash navigation supports direct links on static hosting. Tailwind provides the utility layer and CSS variables express theme tokens. Lucide provides consistent icons. Vitest covers pure business rules and Playwright covers browser workflows. Vite's relative base allows both local and GitHub project-page hosting.

A future spreadsheet adapter should parse Excel in the browser, validate the schema and every row, and apply only a fully validated import. Evaluate a workbook reader for file size, licensing, security maintenance, and supported formats. React state and browser storage cover the MVP without a server, router library, or third-party state manager.

## Data model

| Entity | Fields and relationships |
| --- | --- |
| Analyst | Stable ID, display name, roster color |
| Assignment | Stable ID, analyst ID, inclusive start date, exclusive end date |
| Coverage rule | Required date range, allowed analysts, minimum and maximum concurrent assignments |
| Article | ID, category, subcategory, title, steps, template |
| Contact | ID, fictional label and channel, organization scope, escalation level and ownership |
| Incident | ID, title, severity, status, affected service, checklist, timeline, handover |
| Timeline event | ID, incident ID, UTC timestamp, message |
| Maintenance | ID, title, affected service, UTC start and end, status |

The initial roster uses local civil dates to represent whole on-call days. At a boundary, the outgoing assignment ends before the incoming assignment takes effect. Validation counts assignments per day in the selected period. Incident and maintenance event times use UTC storage with local display. Browser writes should use versioned keys and recover gracefully from invalid data.

