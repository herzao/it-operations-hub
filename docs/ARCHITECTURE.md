# Architecture

The app is a React and TypeScript SPA built by Vite. Hash navigation supports direct links on static hosting. Tailwind provides the utility layer and CSS variables express theme tokens. Lucide provides consistent icons. Vitest covers pure business rules and Playwright covers browser workflows. Vite's relative base allows both local and GitHub project-page hosting.

The spreadsheet adapter lazy-loads read-excel-file (MIT) for browser-based .xlsx parsing. It keeps workbook decoding outside the main bundle and supports formatted Excel date cells. The adapter checks the header and every row before replacing the roster. React renders spreadsheet values only as text. React state and browser storage cover the MVP without a server, router library, or third-party state manager.

## Data model

| Entity | Fields and relationships |
| --- | --- |
| Analyst | Display name used as the roster key, roster color |
| Assignment | Analyst key, inclusive start date, exclusive end date |
| Coverage rule | Allowed analysts, minimum and maximum concurrent assignments |
| Article | Title, category and subcategory label, steps, template |
| Contact | Fictional role and channel, organization scope, escalation level and ownership |
| Incident | ID, title, status, affected service, checklist, timeline, handover |
| Timeline event | UTC timestamp and message nested in the incident |
| Maintenance | ID, title, affected service, UTC start and end, status |

The initial roster uses local civil dates to represent whole on-call days. At a boundary, the outgoing assignment ends before the incoming assignment takes effect. Validation counts assignments per day in the selected period. Incident and maintenance event times use UTC storage with local display. Browser writes use versioned keys and recover from invalid records. Theme, incidents, and maintenance persist in local storage. Coverage configuration and imported assignments are session state. Concurrent tabs use last-write-wins storage semantics.
