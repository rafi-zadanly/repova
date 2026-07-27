# Repova

[![CI](https://github.com/rafi-zadanly/repova/actions/workflows/ci.yml/badge.svg)](https://github.com/rafi-zadanly/repova/actions/workflows/ci.yml)
[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20.19%2B%20%7C%2022.12%2B%20%7C%2024%2B-339933?logo=node.js&logoColor=white)](package.json)
[![pnpm](https://img.shields.io/badge/pnpm-10.30.3-F69220?logo=pnpm&logoColor=white)](package.json)

> Build production-ready applications without rebuilding your foundation.

Repova is an opinionated, production-ready monorepo starter built for
Next.js, Fastify, TypeScript, Prisma, Turborepo, and pnpm. It provides a
complete full-stack foundation with shared packages, consistent tooling,
tests, Docker-based local infrastructure, and CI in one understandable
repository.

Its philosophy is simple: keep the architecture small, make boundaries
scalable, optimize developer experience first, and give humans and AI coding
agents the same explicit source of truth.

You do not need prior monorepo or Turborepo experience. This guide starts with
the basics and explains why each setup command exists.

## Table of Contents

1. [What Is This Repository?](#what-is-this-repository)
2. [Why Use Repova?](#why-use-repova)
3. [Features](#features)
4. [Tech Stack](#tech-stack)
5. [Folder Structure](#folder-structure)
6. [Installation](#installation)
7. [Development Workflow](#development-workflow)
8. [Generators](#generators)
9. [OpenAPI and API Documentation](#openapi-and-api-documentation)
10. [Package Versioning with Changesets](#package-versioning-with-changesets)
11. [Database](#database)
12. [Extending Repova](#extending-repova)
13. [FAQ](#faq)
14. [License](#license)
15. [Contributing](#contributing)
16. [Credits](#credits)

## What Is This Repository?

Repova is a monorepo: one Git repository containing multiple applications
and reusable packages.

The included applications are:

- `apps/web`: a Next.js website running on port `3000`.
- `apps/api`: a Fastify HTTP API running on port `4000`.

The included packages provide:

- Database schema, migrations, and a generated Prisma client.
- Browser-safe types and constants shared between applications.
- One ESLint configuration.
- One Prettier configuration.
- One strict TypeScript configuration.

Turborepo reads the workspace dependency graph and runs commands in the correct
order. For example, `pnpm build` builds shared packages before applications
that import them. It also caches completed work, making repeated commands
faster.

```mermaid
flowchart LR
  Browser --> Web["Next.js Web"]
  Web -->|HTTP| API["Fastify API"]
  API --> Database["Prisma Package"]
  Database --> PostgreSQL[(PostgreSQL)]
  Web --> Shared["Shared Package"]
  API --> Shared
```

## Why Use Repova?

Starting from Repova avoids repeating foundational work while keeping the
architecture small enough to understand.

- **Beginner-friendly:** setup is documented command by command.
- **Production-minded:** structured errors, request IDs, security headers,
  CORS, graceful shutdown, health checks, migrations, and CI are included.
- **Type-safe:** strict TypeScript is used across frontend, backend, and shared
  packages.
- **Scalable:** applications and packages have explicit ownership boundaries.
- **Minimal:** no authentication, billing, queues, or speculative business
  layers are imposed.
- **Consistent:** one package manager and one root command surface.
- **AI-agent-friendly:** architecture, code style, and editing rules are
  explicit in [`docs/AI_RULES.md`](docs/AI_RULES.md).

## Features

- Turborepo task orchestration and caching
- pnpm workspaces
- Next.js App Router and React
- Fastify API
- Strict TypeScript
- Tailwind CSS
- Prisma ORM with PostgreSQL
- Reusable Prisma client construction
- Shared browser-safe contracts
- Shared ESLint, Prettier, and TypeScript configuration
- Zod environment validation
- Environment separation for web, API, database tooling, and tests
- Docker Compose development database
- Development and test databases created on first Docker startup
- Hot reload for web and API applications
- API liveness and readiness checks
- Structured Fastify logging and request IDs
- Normalized API error responses
- CORS and security headers
- Graceful API shutdown
- Unit-style API tests and database integration tests
- Generated OpenAPI document and Scalar API reference
- Official Turborepo app and package generators
- Optional Changesets package versioning
- GitHub Actions continuous integration
- Community, security, contribution, and architecture documentation
- MIT license

## Tech Stack

Every technology below is used by the current repository.

| Area                 | Technology                                    | Why It Exists                                                      |
| -------------------- | --------------------------------------------- | ------------------------------------------------------------------ |
| Monorepo             | [Turborepo](https://turbo.build/)             | Runs workspace tasks in dependency order and caches results        |
| Package manager      | [pnpm](https://pnpm.io/) workspaces           | Installs dependencies efficiently and links local packages         |
| Language             | [TypeScript](https://www.typescriptlang.org/) | Provides static types across applications and packages             |
| Frontend             | [Next.js](https://nextjs.org/) App Router     | Supplies routing, server rendering, builds, and production serving |
| UI runtime           | [React](https://react.dev/)                   | Builds the web user interface                                      |
| Styling              | [Tailwind CSS](https://tailwindcss.com/)      | Provides utility-first styling through PostCSS                     |
| API                  | [Fastify](https://fastify.dev/)               | Provides a fast, plugin-based Node.js HTTP server                  |
| API security         | `@fastify/helmet`                             | Adds standard HTTP security headers                                |
| CORS                 | `@fastify/cors`                               | Controls which browser origin can call the API                     |
| Validation           | [Zod](https://zod.dev/)                       | Validates and types API runtime environment variables              |
| Database             | [PostgreSQL](https://www.postgresql.org/)     | Supplies the default relational datastore                          |
| ORM                  | [Prisma](https://www.prisma.io/)              | Defines the schema, migrations, and generated type-safe client     |
| PostgreSQL driver    | `pg` and `@prisma/adapter-pg`                 | Connect Prisma to PostgreSQL                                       |
| Environment loading  | `dotenv`                                      | Loads local `.env` files for Node.js processes and Prisma          |
| TypeScript execution | `tsx`                                         | Runs TypeScript API development, seed, and test files              |
| Tests                | Node.js test runner                           | Runs tests without adding a separate test framework                |
| API specification    | `@fastify/swagger`                            | Generates OpenAPI from route schemas                               |
| API reference        | Scalar                                        | Serves interactive API documentation                               |
| Code generation      | Turborepo generators                          | Creates consistent apps and packages                               |
| Package releases     | Changesets                                    | Versions and publishes opted-in workspace packages                 |
| Linting              | ESLint                                        | Detects code-quality and correctness issues                        |
| Formatting           | Prettier                                      | Enforces deterministic formatting                                  |
| Local infrastructure | Docker Compose                                | Runs reproducible development and test databases                   |
| Automation           | GitHub Actions                                | Verifies formatting, linting, types, tests, and builds             |

Version constraints and exact installed versions are recorded in
[`package.json`](package.json) and [`pnpm-lock.yaml`](pnpm-lock.yaml).

## Folder Structure

```text
.
├── .changeset/               Optional workspace package release configuration
├── .github/
│   ├── ISSUE_TEMPLATE/         Bug and feature request forms
│   ├── workflows/ci.yml        Continuous integration
│   ├── CODE_OF_CONDUCT.md      Community behavior expectations
│   ├── CONTRIBUTING.md         GitHub-facing contribution entry point
│   └── PULL_REQUEST_TEMPLATE.md
├── apps/
│   ├── api/                    Fastify API, plugins, routes, and tests
│   └── web/                    Next.js App Router frontend
├── docker/
│   └── postgres/               Local PostgreSQL initialization
├── docs/
│   ├── AI_RULES.md             Mandatory rules for AI coding agents
│   ├── ARCHITECTURE.md         Boundaries and dependency direction
│   ├── CODE_STYLE.md           TypeScript, React, Next.js, and API conventions
│   ├── CONTRIBUTING.md         Complete contribution guide
│   ├── DECISION_LOG.md         ADR process and template
│   ├── DECISIONS.md            Accepted architecture decisions
│   ├── DEVELOPMENT.md          Detailed local and release workflow
│   └── PROJECT_STRUCTURE.md    Directory-by-directory ownership guide
├── packages/
│   ├── database/               Prisma schema, migrations, client, and tests
│   ├── eslint-config/          Shared ESLint rules
│   ├── prettier-config/        Shared Prettier options
│   ├── shared/                 Browser-safe constants and TypeScript types
│   └── typescript-config/      Shared TypeScript compiler defaults
├── turbo/
│   └── generators/             Official Turbo generator config and templates
├── docker-compose.yml          Local PostgreSQL services
├── package.json                Root commands and workspace metadata
├── pnpm-workspace.yaml         Declares workspace package locations
└── turbo.json                  Declares the task graph and cached outputs
```

Applications own runtime behavior. Packages own reusable code or configuration.
Applications may depend on packages; packages never depend on applications.
See [`docs/PROJECT_STRUCTURE.md`](docs/PROJECT_STRUCTURE.md) for every
directory, its owner, and what belongs there.

```mermaid
graph TD
  Apps --> Web
  Apps --> API
  Packages --> Shared
  Packages --> Database
  Packages --> ESLint
  Packages --> TypeScript
  Packages --> Prettier
  Web --> Shared
  API --> Shared
  API --> Database
```

## Installation

The following path creates a complete local development environment.

```mermaid
flowchart LR
  Clone --> Install
  Install --> Configure
  Configure --> Database
  Database --> Generate
  Generate --> Migrate
  Migrate --> Dev
```

### 1. Install the Requirements

#### Node.js

Install one supported Node.js release:

- Node.js `20.19` or newer in the Node 20 line
- Node.js `22.12` or newer in the Node 22 line
- Node.js `24` or newer

Check the installed version:

```bash
node --version
```

#### pnpm

This repository pins pnpm `10.30.3`. Node.js includes Corepack, which can
activate the pinned package manager:

```bash
corepack enable
pnpm --version
```

The version output should be `10.30.3`.

#### Docker

Docker is recommended because it starts the expected PostgreSQL version and
creates both local databases automatically.

Check Docker:

```bash
docker compose version
```

Docker is optional if PostgreSQL is already available. In that case, create
the `repova` and `repova_test` databases yourself and update the
connection URLs in the environment files.

### 2. Get the Repository

For a new project, click **Use this template** on GitHub and clone the
repository GitHub creates for you.

To work on Repova itself:

```bash
git clone https://github.com/rafi-zadanly/repova.git
cd repova
```

`git clone` downloads the source. `cd repova` moves the terminal into the
repository so subsequent commands use its configuration.

### 3. Install Dependencies

```bash
pnpm install
```

This command reads every workspace `package.json`, downloads exact versions
from `pnpm-lock.yaml`, and links local `@repova/*` packages. Commit lockfile
changes only when dependencies intentionally change.

### 4. Create Local Environment Files

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
cp packages/database/.env.example packages/database/.env
```

Why three files?

- `apps/api/.env` configures the running Fastify process.
- `apps/web/.env.local` configures the Next.js application.
- `packages/database/.env` configures Prisma CLI commands and database tests.

These local files are ignored by Git. The committed `.env.example` files are
safe documentation; local `.env` files may contain secrets and must never be
committed.

Default values:

```env
DATABASE_URL=postgresql://postgres@localhost:5432/repova?schema=public
TEST_DATABASE_URL=postgresql://postgres@localhost:5432/repova_test?schema=public
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### 5. Start PostgreSQL

```bash
docker compose up -d
docker compose ps
```

`docker compose up -d` starts PostgreSQL in the background. On a fresh volume,
it creates:

- `repova`: the local development database.
- `repova_test`: the isolated integration-test database.

`docker compose ps` should show `repova-postgres` as `healthy`. Wait a few
seconds and run it again if the status is `starting`.

Skip this step only when the environment files point to another PostgreSQL
server.

### 6. Generate the Prisma Client

```bash
pnpm db:generate
```

Prisma reads `packages/database/prisma/schema.prisma` and generates the typed
client used by the API. Generated files are intentionally excluded from Git,
so this command is required after a fresh clone and after schema changes.

Expected output includes:

```text
Generated Prisma Client
```

### 7. Apply Database Migrations

```bash
pnpm db:migrate:dev
```

This applies the committed migration history to the development database.
When the schema has changed locally, Prisma also prompts for a migration name.

Expected output includes:

```text
Your database is now in sync with your schema
```

### 8. Start Development

```bash
pnpm dev
```

Turborepo starts the web and API development commands together. Both watch
source files and reload after changes.

Open:

| Service       | Address                              | Expected Result     |
| ------------- | ------------------------------------ | ------------------- |
| Web           | `http://localhost:3000`              | Repova welcome page |
| API example   | `http://localhost:4000/api/v1/hello` | JSON greeting       |
| API liveness  | `http://localhost:4000/health/live`  | Process status      |
| API readiness | `http://localhost:4000/health/ready` | Database status     |
| OpenAPI       | `http://localhost:4000/openapi.json` | OpenAPI JSON        |
| API docs      | `http://localhost:4000/docs`         | Scalar reference    |

Verify the API from another terminal:

```bash
curl http://localhost:4000/api/v1/hello
curl http://localhost:4000/health/live
curl http://localhost:4000/health/ready
```

Expected responses:

```json
{ "message": "Hello from Fastify!" }
```

```json
{ "status": "ok", "service": "repova-api" }
```

```json
{
  "status": "ok",
  "service": "repova-api",
  "dependencies": { "database": "ok" }
}
```

Press `Ctrl+C` in the development terminal to stop both applications. Stop
PostgreSQL later with:

```bash
docker compose down
```

This stops the container but preserves database data in the Docker volume.

### Common Installation Errors

#### `corepack: command not found`

Use a supported official Node.js installation. Alternatively install the
pinned pnpm release:

```bash
npm install --global pnpm@10.30.3
```

#### Port `3000`, `4000`, or `5432` is already in use

Stop the process using that port, or change the corresponding app command,
`API_PORT`, `NEXT_PUBLIC_API_URL`, or Docker port mapping. Keep related
configuration values synchronized.

#### `P1001` or `Can't reach database server`

Check the container and environment URL:

```bash
docker compose ps
pnpm db:migrate:status
```

The Docker container must be healthy and both API and database environment
files must reference the same development database.

#### Prisma client cannot be found

Regenerate it:

```bash
pnpm db:generate
```

#### `repova_test` does not exist

The initialization script runs only when Docker creates a fresh volume. For an
existing local container, create the database once:

```bash
docker compose exec postgres createdb -U postgres repova_test
```

#### A cached build appears stale

First run the affected package command directly. If generated state is truly
corrupt, run:

```bash
pnpm clean
pnpm install
pnpm db:generate
```

`pnpm clean` removes build outputs and installed dependencies. It does not
delete Docker database data.

## Development Workflow

A normal development day looks like this:

1. Pull the current default branch.
2. Create a focused branch such as `feat/add-profile-route`.
3. Ensure PostgreSQL is running with `docker compose up -d`.
4. Start applications with `pnpm dev`.
5. Make one coherent change and add tests.
6. Run focused checks while iterating.
7. Run the full verification set before opening a pull request.

Useful commands:

| Command                         | What It Does                                            |
| ------------------------------- | ------------------------------------------------------- |
| `pnpm dev`                      | Runs every app development server                       |
| `pnpm --filter @repova/web dev` | Runs only the web app                                   |
| `pnpm --filter @repova/api dev` | Runs only the API                                       |
| `pnpm format`                   | Rewrites supported files with Prettier                  |
| `pnpm format:check`             | Checks formatting without changing files                |
| `pnpm lint`                     | Runs ESLint across the workspace                        |
| `pnpm typecheck`                | Generates Next.js route types and checks all TypeScript |
| `pnpm test`                     | Runs the default test suites                            |
| `pnpm test:integration`         | Migrates and tests `repova_test`                        |
| `pnpm build`                    | Creates production builds in dependency order           |
| `pnpm create:app <name>`        | Generates a minimal TypeScript application              |
| `pnpm create:package <name>`    | Generates a minimal TypeScript library                  |
| `pnpm changeset`                | Describes a publishable package change                  |
| `pnpm db:migrate:dev`           | Develops and applies Prisma migrations                  |
| `pnpm db:migrate:deploy`        | Applies committed migrations in deployment              |
| `pnpm db:seed`                  | Inserts the example database row                        |
| `pnpm db:migrate:status`        | Reports migration state                                 |

Before requesting review:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm test:integration
pnpm build
```

See [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) for branches, commits,
migrations, releases, and troubleshooting.

## Generators

Repova uses official Turborepo generators to keep new workspaces consistent
without maintaining separate scaffolding scripts.

Create a minimal Node.js and TypeScript application:

```bash
pnpm create:app admin
pnpm install
```

This creates:

```text
apps/admin/
├── src/index.ts
├── package.json
├── README.md
└── tsconfig.json
```

Create a TypeScript library with declarations and a public export:

```bash
pnpm create:package auth
pnpm install
```

This creates:

```text
packages/auth/
├── src/index.ts
├── package.json
├── README.md
└── tsconfig.json
```

Names must use lowercase kebab-case. The existing `apps/*` and `packages/*`
workspace patterns register generated workspaces automatically; `pnpm install`
updates workspace links and the lockfile.

Generators intentionally create only a runnable or importable TypeScript
baseline. Add a framework only when that workspace needs one. Edit templates
under `turbo/generators/templates/` when a repository-wide convention changes.

## OpenAPI and API Documentation

The Fastify API generates OpenAPI from route schemas:

- OpenAPI JSON: `GET http://localhost:4000/openapi.json`
- Scalar API reference: `GET http://localhost:4000/docs`

`@fastify/swagger` must be registered before routes so it can discover their
schemas. Each public route owns its summary, tags, inputs, and response schemas
beside its handler. Scalar reads `/openapi.json`; it does not maintain a second
specification.

Verify the endpoints:

```bash
curl http://localhost:4000/openapi.json
open http://localhost:4000/docs
```

The second command is macOS-specific. On other systems, open `/docs` in a
browser.

## Package Versioning with Changesets

Changesets is optional and applies only to workspace packages that a project
chooses to version or publish.

1. Record a package change:

   ```bash
   pnpm changeset
   ```

2. Consume pending changesets and update package versions and changelogs:

   ```bash
   pnpm version-packages
   pnpm install
   ```

3. From an authenticated release environment, publish opted-in packages:

   ```bash
   pnpm release
   ```

All Repova workspaces are private by default, so nothing publishes
accidentally. Before publishing a package, remove `"private": true` from that
package, confirm its name and exports, and configure npm authentication.
Application deployment remains independent from Changesets.

The manually triggered `Release Packages` GitHub Actions workflow creates a
version pull request while changesets are pending, then publishes opted-in
packages after that pull request is merged. Add an `NPM_TOKEN` repository
secret before publishing. The workflow does not run on every push.

## Database

### Single Database

Repova starts with one PostgreSQL database because one explicit data source
is the simplest reliable default.

`packages/database` owns:

- The Prisma schema.
- The migration history.
- Generated client construction.
- Database health checks.
- Seed and integration-test entry points.

The API obtains its primary cached client with:

```ts
const database = getPrismaClient(process.env.DATABASE_URL);
```

### Multiple Connections to the Same Schema

Use `createPrismaClient` when the same generated schema is available through
another PostgreSQL connection:

```ts
const primary = getPrismaClient(env.DATABASE_URL);
const readReplica = createPrismaClient(env.DATABASE_URL_READONLY);
const analytics = createPrismaClient(env.DATABASE_URL_ANALYTICS);
```

Validate every added URL, name clients by role, inject them into consumers, and
disconnect explicitly created clients during shutdown. Do not add these
environment variables before the connection is implemented.

### Multiple Databases or Prisma Schemas

Create a separate package such as `packages/analytics-database` when a database
has a different schema, provider, migration history, access policy, or owner.
That package should contain its own:

- `schema.prisma`
- Prisma configuration
- Generated client
- Migration directory
- Environment variables
- Integration tests
- Small public export surface

This makes the main database, analytics database, read replica, and future
service databases explicit instead of hiding connection routing globally.

### MySQL or SQLite

Prisma supports PostgreSQL, MySQL, and SQLite, but migrations and driver
adapters are provider-specific. To change provider:

1. Change the datasource provider in `schema.prisma`.
2. Replace PostgreSQL-native field annotations.
3. Replace `@prisma/adapter-pg` with the appropriate adapter.
4. Create a new provider-specific migration baseline.
5. Update environment examples, local infrastructure, and integration tests.
6. Regenerate the Prisma client.

Never reuse PostgreSQL migration SQL for another provider.

## Extending Repova

### Add a New App

Create an app only when code has its own runtime or deployment:

```bash
pnpm create:app admin
pnpm install
```

The generated app already lints, typechecks, builds, and runs. Add Next.js,
Fastify, or another framework only when the app requires it.

### Add a New Package

Create a package for code with multiple consumers or a distinct ownership
boundary:

```bash
pnpm create:package auth
pnpm install
```

The generated package compiles declarations and exports `src/index.ts`. Keep
that public API small.

Consumers declare it explicitly:

```json
{
  "dependencies": {
    "@repova/shared": "workspace:*"
  }
}
```

### Add a Shared Library

Use `packages/shared` for browser-safe types, constants, validation schemas, and
pure functions. Keep code in its original app until a second real consumer
exists. Do not turn `shared` into a dumping ground.

Create a dedicated package when shared code requires a framework, Node.js,
database access, or independent ownership.

### Add a Database

- Same PostgreSQL schema and another connection:
  `createPrismaClient(connectionUrl)`.
- Different schema or migration lifecycle: create a separate package.
- Different provider: use a separate schema, adapter, and migration history.

Read [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) before creating a new
boundary.

## FAQ

### Do I need to understand Turborepo before using Repova?

No. Use the root `pnpm` commands. Turborepo determines package order and caches
outputs. Learn package filters only when you want to run one workspace.

### Do I need Docker?

No. Docker is the easiest local PostgreSQL path. Any reachable compatible
PostgreSQL server works when the environment URLs and databases are configured.

### Why are there three environment files?

Each tool loads configuration from its own working directory. The separation
also prevents server-only secrets from accidentally becoming browser
configuration.

### Why is generated Prisma code not committed?

It is deterministic build output. `pnpm db:generate` recreates it from the
committed schema and locked Prisma version.

### Why does the web app not access the database directly?

The API owns server-side data access and security boundaries. The web app calls
the API, which uses `packages/database`.

### Is authentication included?

No. Authentication is product-specific. Repova avoids imposing a provider
or storing example credentials.

### Can the web and API be deployed separately?

Yes. They are independent applications. Build their workspace dependencies
before building or deploying the selected app.

### Can I use npm or Yarn?

The repository is tested with pnpm and relies on pnpm workspace configuration.
Switching package managers requires replacing the lockfile, workspace config,
CI commands, and documentation.

### How do I reset local database data?

The following command deletes the Docker volume and all local database data:

```bash
docker compose down -v
```

Run it only when losing local development and test data is acceptable. Start
again with `docker compose up -d` and `pnpm db:migrate:dev`.

### What should I rename after using the template?

Rename the project-facing title, package scope, repository URLs, database
names, service name, metadata, and author/ownership files as one focused
change. Run a repository-wide search for `Repova`, `repova`, and
`@repova` afterward.

### Where should business logic go?

Start inside the application that owns the behavior. Extract it only when
reuse, dependency isolation, or independent ownership is real.

## License

Repova is available under the [MIT License](LICENSE).

Copyright © 2026 [Rafi Zadanly](https://github.com/rafi-zadanly).

## Contributing

Issues and focused pull requests are welcome. Read
[`docs/CONTRIBUTING.md`](docs/CONTRIBUTING.md), follow the
[Code of Conduct](.github/CODE_OF_CONDUCT.md), and report vulnerabilities
privately according to [`SECURITY.md`](SECURITY.md).

## Credits

Created and maintained by
[Rafi Zadanly](https://github.com/rafi-zadanly).

Repova builds on the open-source work of the Turborepo, pnpm, Next.js,
React, Fastify, Prisma, PostgreSQL, Tailwind CSS, TypeScript, ESLint, and
Prettier communities.
