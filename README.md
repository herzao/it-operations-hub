# IT Operations Hub

[**Open the live demo**](https://herzao.github.io/it-operations-hub/) · [![CI](https://github.com/herzao/it-operations-hub/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/herzao/it-operations-hub/actions/workflows/ci.yml)

A fictional IT operations workspace for exploring on-call coverage, operational knowledge, escalation, incidents, and maintenance. Built as an independent AI Mastery 2027 portfolio project.

## Local development

Requires Node.js 24 LTS and npm.

```sh
npm ci
npm run dev
```

```sh
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

## Demo walkthrough

- Open **Overview** to inspect current coverage and the next four handovers.
- Open **On-call schedule** to switch between month and quarter views, filter by analyst, or apply coverage rules. Import the [sample Excel roster](demo/roster.xlsx), which contains assignments in March 2030. Imports and rule changes last for the current page session.
- Search **Knowledge base** for a runbook, then try its checklist and message template.
- Use **Escalation** to inspect the responsibility matrix and select a level in the flow.
- Register a **Major incident**, append a timeline update, and save its handover.
- Register a **Maintenance** window and update its status. Incident and maintenance records persist in this browser.

## Screenshots

![Light theme operations dashboard](docs/screenshots/overview.png)

![Dark theme on-call schedule](docs/screenshots/on-call-dark.png)

## Deployment

The CI workflow verifies the app on pushes and pull requests. The Pages workflow is manually dispatched and runs the checks before deploying. After release authorization, configure the repository's Pages source as GitHub Actions and dispatch the workflow. The static build uses relative asset paths and hash navigation.

See the [project charter](docs/PROJECT-CHARTER.md) for MVP acceptance criteria and the [architecture](docs/ARCHITECTURE.md) for technical decisions.

All operational content is fictional. Use only demonstration data when testing. MIT licensed.
