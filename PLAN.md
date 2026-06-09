# Clean-Room Implementation Plan

## Target

Build an original, public TypeScript demo for a legacy-desktop RPA operations platform inspired only by public descriptions of the Minicor product concept. The demo will show how teams could onboard synthetic operators, inventory legacy apps/processes, design screen flows, queue desktop tasks, maintain bot runbooks, replay QA sessions, and inspect audit logs without touching real desktops or third-party services.

## Clean-Room Rules

- Use only public, high-level product descriptions and observable category behavior.
- Do not copy proprietary source, private data, trademarks, logos, branding, marketing copy, visual design, or assets.
- Use synthetic operators, screens, process records, tasks, logs, and connector responses.
- Mock all desktop, legacy application, RPA, AI, and integration behavior locally.
- Do not perform real screen scraping, credential handling, production automation, access-control bypasses, or external service calls.
- Keep the project non-regulated and educational: no customer data, PHI, financial account data, government identifiers, or production execution paths.
- Do not attempt GitHub Project field sync.

## Implementation Steps

1. Create a small runnable TypeScript CLI app with Node.js and no real integrations.
2. Add synthetic seed data for operators, legacy applications, business processes, screen flows, task queue items, runbooks, replay cases, and audit events.
3. Implement domain modules for onboarding, inventory, flow building, desktop task queue orchestration, mocked connectors, QA replay, and audit reporting.
4. Provide CLI commands that demonstrate the product concept through deterministic local output.
5. Add validation tests using Node's built-in test runner and TypeScript compilation.
6. Document setup, commands, synthetic-data boundaries, and clean-room/non-regulated limitations in `README.md`.

## Acceptance Criteria

- `npm install`, `npm run build`, `npm test`, and `npm run validate` complete successfully.
- The CLI can run a full synthetic demo without contacting real services.
- README and inline disclaimers clearly state clean-room, mocked, non-regulated limitations.
- The final commit lands on `main`, is pushed to `origin`, and local `HEAD` matches `origin/main` with a clean worktree.
