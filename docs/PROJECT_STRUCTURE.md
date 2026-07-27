# Repova Project Structure

## Repository Map

```text
.
├── .changeset/
├── .github/
├── apps/
├── docker/
├── docs/
├── packages/
├── turbo/
├── docker-compose.yml
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

## Root

| Path                  | Purpose                                                           |
| --------------------- | ----------------------------------------------------------------- |
| `.changeset/`         | Optional workspace package versioning configuration               |
| `.github/`            | GitHub issue, pull request, conduct, and contribution templates   |
| `.gitignore`          | Excludes dependencies, generated output, secrets, and local files |
| `.prettierignore`     | Excludes generated and dependency files from formatting           |
| `.editorconfig`       | Editor-neutral whitespace defaults                                |
| `.gitattributes`      | Stable line endings and text handling                             |
| `apps/`               | Deployable or independently runnable applications                 |
| `packages/`           | Reusable workspace code and tool configuration                    |
| `docs/`               | Architecture, development, style, and agent instructions          |
| `CODEOWNERS`          | Repository-wide review ownership                                  |
| `CHANGELOG.md`        | User-visible changes by release                                   |
| `LICENSE`             | MIT license                                                       |
| `README.md`           | Project entry point and setup guide                               |
| `SECURITY.md`         | Private vulnerability-reporting policy                            |
| `docker-compose.yml`  | Local PostgreSQL infrastructure                                   |
| `docker/`             | Initialization files for local container services                 |
| `eslint.config.mjs`   | Root re-export of shared ESLint rules                             |
| `package.json`        | Root scripts, engines, and development dependencies               |
| `pnpm-lock.yaml`      | Exact workspace dependency resolution                             |
| `pnpm-workspace.yaml` | Discovers `apps/*` and `packages/*`                               |
| `tsconfig.base.json`  | Root reference to shared TypeScript defaults                      |
| `turbo.json`          | Task dependencies, caching, and build outputs                     |
| `turbo/`              | Official Turborepo generator configuration and templates          |

There is no root `tooling/` directory. Shared tool configurations are
workspace packages under `packages/`; Turbo generator files live in the
conventional `turbo/generators/` path.

### `.changeset/`

| Path          | Purpose                                                   |
| ------------- | --------------------------------------------------------- |
| `config.json` | Changesets behavior for workspace versions and publishing |
| `README.md`   | Safe opt-in release instructions                          |

Changeset Markdown files created by `pnpm changeset` live here until
`pnpm version-packages` consumes them.

### `turbo/generators/`

| Path                 | Purpose                                               |
| -------------------- | ----------------------------------------------------- |
| `config.ts`          | App/package prompts, validation, and template actions |
| `templates/app/`     | Minimal runnable TypeScript application template      |
| `templates/package/` | Minimal importable TypeScript package template        |

Use `pnpm create:app <name>` or `pnpm create:package <name>`. Do not copy a
template directory manually.

## GitHub Configuration

### `.github/`

Owned by maintainers. Changes affect public collaboration or automation.

| Path                       | Purpose                                                                        |
| -------------------------- | ------------------------------------------------------------------------------ |
| `ISSUE_TEMPLATE/`          | Structured bug reports, feature requests, and private security routing         |
| `workflows/`               | GitHub Actions automation                                                      |
| `workflows/ci.yml`         | Installs from the lockfile and runs all quality, integration, and build checks |
| `workflows/release.yml`    | Manually versions or publishes opted-in packages with Changesets               |
| `CODE_OF_CONDUCT.md`       | Participation and enforcement expectations                                     |
| `CONTRIBUTING.md`          | Short link to the complete contribution guide                                  |
| `PULL_REQUEST_TEMPLATE.md` | Required change summary, verification, risk, and checklist prompts             |

## Local Infrastructure

### `docker/`

Owned with database infrastructure.

| Path                              | Purpose                                                          |
| --------------------------------- | ---------------------------------------------------------------- |
| `postgres/`                       | Files executed when the local PostgreSQL volume is first created |
| `postgres/init-test-database.sql` | Creates the isolated `repova_test` database                      |

Container configuration stays in `docker-compose.yml`. Initialization files
must be deterministic, safe for a fresh local volume, and must not contain
credentials.

## Ownership Summary

| Area                              | Logical Owner        | What Belongs There                                                                   |
| --------------------------------- | -------------------- | ------------------------------------------------------------------------------------ |
| `apps/web`                        | Frontend application | Routes, layouts, UI, styles, browser behavior, and public web configuration          |
| `apps/api`                        | API application      | HTTP routes, plugins, transport errors, runtime configuration, and process lifecycle |
| `packages/database`               | Persistence          | Prisma schema, migrations, clients, seed behavior, and database tests                |
| `packages/shared`                 | Cross-app contracts  | Browser-safe types, constants, schemas, and pure utilities with real reuse           |
| Configuration packages            | Developer tooling    | Rules that benefit all compatible workspaces                                         |
| `docker` and `docker-compose.yml` | Local infrastructure | Reproducible local service configuration and initialization                          |
| `docs`, `.github`, root metadata  | Maintainers          | Governance, public documentation, automation, and repository-wide policy             |

Rafi Zadanly is the current code owner. Logical ownership describes review
responsibility and remains useful when a template user creates a larger team.

## Applications

### `apps/web`

Next.js App Router frontend.

| Path                  | Purpose                                                             |
| --------------------- | ------------------------------------------------------------------- |
| `src/app/`            | Routes, layouts, page components, global CSS, and static app assets |
| `src/app/layout.tsx`  | Root HTML layout and metadata                                       |
| `src/app/page.tsx`    | Example home route                                                  |
| `src/app/globals.css` | Tailwind import and global theme defaults                           |
| `src/app/icon.svg`    | Repova application icon                                             |
| `public/`             | Future static files served unchanged; create when needed            |
| `.env.example`        | Safe public environment-variable example                            |
| `eslint.config.mjs`   | Next.js-specific ESLint rules                                       |
| `next.config.ts`      | Next.js configuration                                               |
| `postcss.config.mjs`  | Tailwind/PostCSS integration                                        |
| `tsconfig.json`       | Next.js compiler settings                                           |

Place a new route under `src/app/<segment>/`. Keep components close to their
route until reuse is proven; then use `src/components/` inside this app.

### `apps/api`

Fastify API and process entry point.

| Path                | Purpose                                                   |
| ------------------- | --------------------------------------------------------- |
| `src/app.ts`        | Testable Fastify composition root                         |
| `src/server.ts`     | Listen, signal handling, and shutdown                     |
| `src/config/`       | Validated runtime configuration                           |
| `src/common/types/` | App-owned type augmentation                               |
| `src/errors/`       | HTTP/application error types                              |
| `src/plugins/`      | Cross-route Fastify plugins, including OpenAPI and Scalar |
| `src/routes/`       | HTTP route modules grouped by resource                    |
| `test/`             | API unit and injection tests                              |
| `.env.example`      | Safe API configuration example                            |
| `tsconfig.json`     | Node.js build settings                                    |

Add a route to an existing resource file or create
`src/routes/<resource>.ts`. Add a plugin only for behavior shared across
multiple routes.

## Packages

### `packages/shared`

Browser-safe, app-agnostic contracts.

| Path             | Purpose                            |
| ---------------- | ---------------------------------- |
| `src/constants/` | Stable shared constants            |
| `src/types/`     | Shared TypeScript-only data shapes |
| `src/index.ts`   | Public package exports             |

Do not add database clients, server-only APIs, React components, or
app-specific business logic here.

### `packages/database`

Database schema and persistence infrastructure.

| Path                       | Purpose                                          |
| -------------------------- | ------------------------------------------------ |
| `prisma/schema.prisma`     | Current PostgreSQL data model                    |
| `prisma/migrations/`       | Ordered, immutable migration history             |
| `prisma/seed.ts`           | Idempotency-aware example seed entry point       |
| `src/client.ts`            | Prisma client types and constructors             |
| `src/health-repository.ts` | Connection readiness check                       |
| `src/index.ts`             | Public database package API                      |
| `test/`                    | Opt-in integration tests                         |
| `generated/prisma/`        | Generated client; ignored, never edited          |
| `prisma.config.ts`         | Prisma schema, migrations, and datasource config |

Add models to the schema, commit generated migrations, and expose only the
minimum client/helper surface required by consumers.

### Configuration Packages

| Path                          | Purpose                                     |
| ----------------------------- | ------------------------------------------- |
| `packages/eslint-config/`     | Shared TypeScript ESLint flat configuration |
| `packages/prettier-config/`   | Formatting defaults                         |
| `packages/typescript-config/` | Strict base compiler settings               |

Change shared defaults only when every consumer benefits. Framework-specific
rules stay with the framework app.

## Documentation

| File                   | Question answered                                     |
| ---------------------- | ----------------------------------------------------- |
| `ARCHITECTURE.md`      | How do parts interact and depend on each other?       |
| `DEVELOPMENT.md`       | How do I set up, change, verify, and release code?    |
| `CODE_STYLE.md`        | How should code be written?                           |
| `PROJECT_STRUCTURE.md` | Where does code belong?                               |
| `DECISION_LOG.md`      | How are architectural decisions recorded?             |
| `DECISIONS.md`         | Which architectural decisions are currently accepted? |
| `CONTRIBUTING.md`      | How do external contributors participate?             |
| `AI_RULES.md`          | What must AI coding agents follow?                    |

## Where Future Code Goes

Use this order:

1. Put application-specific behavior in the owning `apps/<app>`.
2. Keep code near its first consumer.
3. Move stable code to an existing package after a second consumer appears.
4. Create a package only for a distinct responsibility or ownership boundary.
5. Create a new app only when it has its own runtime or deployment.

Avoid top-level `src/`, `lib/`, `utils/`, `services/`, or `tooling/` directories.
They obscure ownership.
