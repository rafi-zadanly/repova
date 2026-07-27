# Repova Architecture

## Overview

This repository is a pnpm workspace coordinated by Turborepo.

```mermaid
flowchart LR
  Browser --> Web["apps/web<br/>Next.js + React"]
  Web -->|HTTP| API["apps/api<br/>Fastify"]
  API --> Database["packages/database<br/>Prisma"]
  Database --> PostgreSQL[(PostgreSQL)]
  Web --> Shared["packages/shared"]
  API --> Shared
```

The applications are independently runnable. Workspace packages contain
reusable code or configuration, not application entry points.

## Why Turborepo

Turborepo provides one task graph for independently configured packages:

- Runs dependencies before consumers through `dependsOn: ["^build"]`.
- Caches deterministic build, lint, typecheck, and test work.
- Keeps framework-native commands; Turborepo orchestrates rather than replaces
  Next.js, TypeScript, ESLint, or Prisma.
- Allows focused work, for example `pnpm --filter @repova/api test`.

Do not add orchestration scripts that duplicate an existing Turbo task.

## Boundaries

### Applications

- `apps/web` owns pages, layouts, browser behavior, styling, and frontend
  runtime configuration.
- `apps/api` owns HTTP routes, Fastify plugins, API runtime configuration,
  transport errors, and process lifecycle.
- Apps may import packages.
- Apps must not import another app's source.

### Packages

- `packages/shared` is browser-safe. It contains small constants and types with
  no Node.js, database, or framework runtime dependency.
- `packages/database` owns the Prisma schema, generated client boundary,
  migrations, seeding, connection construction, and database-only helpers.
- `packages/*-config` own shared tool defaults.
- Packages must not depend on apps.

## Dependency Direction

```mermaid
graph LR
  Apps["apps/*"] --> Packages["packages/*"]
  Packages --> Shared["packages/shared"]
  Packages --> Database["packages/database"]
```

Allowed:

```ts
import { API_V1_PREFIX } from "@repova/shared";
```

Forbidden:

```ts
import { buildApp } from "../../api/src/app";
```

Use declared `workspace:*` dependencies and package exports. Relative imports
stay within the current package.

## Shared Package Philosophy

Sharing is a cost, not a default.

- Keep code in its owning app until a second real consumer exists.
- Share stable, app-agnostic behavior.
- Keep public exports small; use the package `src/index.ts` as the boundary.
- Split a package when dependencies, ownership, or release lifecycle differ.
- Do not create generic `utils`, `common`, or `core` packages as dumping
  grounds.

## API Composition

`apps/api/src/app.ts` is the composition root. It builds a Fastify instance and
registers infrastructure before routes:

```mermaid
flowchart LR
  CORS --> Security
  Security --> RequestID["Request ID"]
  RequestID --> Database
  Database --> Errors
  Errors --> OpenAPI["OpenAPI + Scalar"]
  OpenAPI --> Health["Health Routes"]
  Health --> Routes["v1 Routes"]
```

`server.ts` owns listening and graceful shutdown. Tests call `buildApp`
directly and inject a database mock, so they do not open a port or require a
database.

`plugins/openapi.ts` registers `@fastify/swagger` before public routes, exposes
the generated document at `/openapi.json`, and mounts Scalar at `/docs`. Route
schemas remain beside route handlers so runtime validation and documentation
do not drift into separate files. Scalar routes narrowly extend Helmet's
`script-src` policy for Scalar's inline bootstrap; other API routes retain the
default policy.

The API returns one error envelope:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Route not found",
    "statusCode": 404,
    "requestId": "request-id"
  }
}
```

## Database Architecture

`packages/database` exposes two construction paths:

- `getPrismaClient(url)` caches the primary client for normal application use.
- `createPrismaClient(url)` creates an explicit additional connection.

The current schema and adapter target PostgreSQL. A different schema or
provider gets a separate package and migration history. See
[Database](../README.md#database).

```mermaid
graph TD
  API --> Primary[(Primary Database)]
  API --> Replica[(Read Replica)]
  API --> Analytics[(Analytics Database)]
```

Only the primary connection is configured by default. Replica and analytics
clients illustrate the supported extension pattern; add them only when the
application needs them.

Generated Prisma code is ignored and rebuilt with `pnpm db:generate`. Never
hand-edit it.

## Developer Tooling

### Workspace Generators

`turbo/generators/config.ts` defines two official Turborepo generators:

- `pnpm create:app <name>` creates a runnable TypeScript app in `apps/`.
- `pnpm create:package <name>` creates an importable TypeScript package in
  `packages/`.

Both reuse root TypeScript, ESLint, Prettier, pnpm, and Turbo conventions.
Workspace discovery needs no mutation because `pnpm-workspace.yaml` already
matches `apps/*` and `packages/*`.

Templates are intentionally framework-neutral. Update the templates when a
convention applies to every future workspace; do not add choices or prompts
for hypothetical variants.

### Package Versioning

Changesets owns optional workspace package versions and changelogs:

```mermaid
flowchart LR
  Change --> Changeset
  Changeset --> Version
  Version --> Publish
```

It does not deploy applications. All workspaces remain private until a project
explicitly opts a package into publishing.

## Build Pipeline

```mermaid
graph LR
  Lint --> Typecheck
  Typecheck --> Test
  Test --> Build
  Build --> Deploy
```

- The diagram shows the release verification sequence. Within each command,
  Turborepo reads the workspace graph and runs package dependencies before
  their consumers.
- `dev` is persistent and uncached; dependencies build first.
- `build` caches `.next`, `dist`, and generated Prisma outputs.
- `typecheck` follows dependency builds and typechecks.
- `test` follows dependency builds.
- `dev`, `build`, and `test` explicitly declare the environment variables they
  may receive. Turborepo forwards and hashes those values instead of silently
  dropping shell or CI configuration.
- Environment files and build artifacts are never source inputs to commit.

## Code Ownership

Ownership follows the nearest directory:

| Area                             | Owner responsibility                         |
| -------------------------------- | -------------------------------------------- |
| `apps/web`                       | User interface and browser integration       |
| `apps/api`                       | HTTP contract and API operations             |
| `packages/database`              | Schema, migrations, and persistence boundary |
| `packages/shared`                | Cross-app browser-safe contracts             |
| Tool config packages             | Repository-wide developer tooling            |
| `docs`, `.github`, root metadata | Maintainer experience and governance         |

`CODEOWNERS` assigns repository-wide ownership to
[`@rafi-zadanly`](https://github.com/rafi-zadanly). Template users should
replace that owner when they establish their own maintainership.

## Architectural Constraints

- Keep dependency flow from apps to packages.
- Avoid circular dependencies.
- Prefer composition over inheritance.
- Keep framework details at application boundaries.
- Add layers only when current behavior needs them.
- Record durable, cross-cutting changes in
  [Decision Log](DECISION_LOG.md).
