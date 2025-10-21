# Repository Guidelines

## Project Structure & Module Organization
The Dera Taxi workspace is meant to host the rider- and driver-facing surfaces alongside the core dispatch service. As you add code, keep the layout below and update this section whenever a new top-level folder appears:
- `apps/rider-web/` Next.js web client for riders.
- `apps/driver-console/` operations dashboard and admin tooling.
- `services/api/` TypeScript REST layer (Express or Nest) plus background workers.
- `packages/shared/` cross-project utilities, schemas, and UI primitives.
- `tests/` system-level scenarios and fixtures.
- `infra/` IaaC, deployment manifests, and CI templates.
Store long-form docs under `docs/` and static assets under `apps/*/public/` to keep Git history clean.

## Build, Test, and Development Commands
Install dependencies at the root with `npm install` (switch to `pnpm install` once the lockfile lands). Start a local Next.js app from its folder with `npm run dev`. Use `npm run build` to create production bundles and `npm run start` to boot the compiled server. API services should expose `npm run start:dev` (watch mode) and `npm run migrate` for database migrations; wire those scripts in each package.json. Always run `npm test` and `npm run lint` before opening a pull request.

## Coding Style & Naming Conventions
Write new code in TypeScript, with 2-space indentation, trailing commas, and single quotes. Name files in kebab-case (`ride-request.service.ts`) and classes/components in PascalCase. Keep React hooks under `use-*.ts` inside the relevant feature folder. Centralise ESLint/Prettier config in `config/` and apply `npm run lint -- --fix` to format. Shared constants belong in `packages/shared/config`.

## Testing Guidelines
Default to Jest (or Vitest) for unit coverage and Playwright for end-to-end verification. Co-locate quick unit specs in `src/**/__tests__` while broader integration suites live under `tests/`. Follow `{subject}.spec.ts` naming, avoid implicit globals, and prune flaky tests immediately. Target at least 80% coverage on services; capture reports with `npm test -- --coverage` and surface them in CI artifacts.

## Commit & Pull Request Guidelines
Use Conventional Commits (`feat(api): add ride quoting`) so changelogs stay actionable. Each PR should include a concise summary, implementation notes, environment or migration steps, and a verified test plan (`npm test`, `npm run lint`). Link Jira/Linear issues, attach UI screenshots or API trace snippets when behaviour shifts, and request two reviewers for production-impacting changes.
