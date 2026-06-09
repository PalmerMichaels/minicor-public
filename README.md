# minicor-public

Clean-room TypeScript demo for a public product concept: deploying AI-assisted RPA into legacy desktop workflows without touching real desktops or production systems.

This repository is an original educational implementation for the YC 2026 company target named in the issue. It does not copy proprietary code, private data, branding, logos, marketing copy, visual design, assets, customer workflows, or production behavior.

## What It Demonstrates

- Operator onboarding for synthetic sandbox desktop profiles.
- Legacy app and process inventory across mocked desktop applications.
- A screen-flow builder that previews deterministic desktop steps from seed data.
- A desktop task queue with dry-run dispatches only.
- Bot runbooks with intents, guardrails, steps, and escalation paths.
- QA replay summaries and audit reporting from local fixtures.
- Mocked legacy desktop, RPA queue, and planner connectors.

## Clean-Room And Safety Limits

- No real desktop control, screen scraping, credential handling, production automation, or access-control bypassing.
- No calls to real third-party RPA, AI, desktop, ticketing, finance, claims, or workflow services.
- No customer data, PHI, financial account data, government identifiers, or regulated records.
- All operators, screens, processes, tasks, runbooks, replay cases, and audit events are synthetic fixtures in `data/seed.json`.
- The CLI only renders local reports and dry-run messages.
- GitHub Project field sync is intentionally not implemented.

## Requirements

- Node.js 20 or newer is recommended.
- npm.

## Setup

```bash
npm install
npm run build
```

## Run The Demo

```bash
npm run demo
```

After building, you can also run individual commands:

```bash
node dist/src/index.js inventory
node dist/src/index.js flow flow-invoice-match
node dist/src/index.js queue
node dist/src/index.js runbooks
node dist/src/index.js replay
node dist/src/index.js validate
```

## Validation

```bash
npm test
npm run validate
```

The validation path compiles TypeScript, runs Node test cases, and verifies the seed data is synthetic, internally linked, and mock-only.

## Project Structure

- `PLAN.md`: clean-room implementation plan.
- `data/seed.json`: synthetic operators, apps, processes, flows, tasks, runbooks, replay cases, and audit events.
- `src/`: TypeScript CLI and domain modules.
- `tests/`: Node test runner coverage for validation boundaries and core behavior.

## Non-Regulated Demo Notice

This is not a production automation platform. It is a local prototype that demonstrates product-shaped workflows with mocked connectors and synthetic fixtures only. Do not use it to automate real desktops, scrape private applications, store credentials, process regulated data, or control production systems.
