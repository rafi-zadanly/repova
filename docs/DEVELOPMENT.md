# Repova Development

## First-Time Setup

### 1. Install prerequisites

- Node.js `20.19+`, `22.12+`, or `24+`
- pnpm `10.30.3`
- Docker with Compose, or PostgreSQL

Confirm versions:

```bash
node --version
corepack enable
pnpm --version
docker compose version
```

### 2. Install and configure

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
cp packages/database/.env.example packages/database/.env
docker compose up -d
pnpm db:generate
pnpm db:migrate:dev
```

### 3. Run locally

```bash
pnpm dev
```

- Web: `http://localhost:3000`
- API: `http://localhost:4000`
- Liveness: `GET /health/live`
- Readiness: `GET /health/ready`

Turborepo starts both apps. Run one package with:

```bash
pnpm --filter @repova/api dev
pnpm --filter @repova/web dev
```

API discovery is available during development:

- OpenAPI JSON: `http://localhost:4000/openapi.json`
- Scalar reference: `http://localhost:4000/docs`

## Generating Workspaces

Use the repository generators instead of manually copying workspace files:

```bash
pnpm create:app admin
pnpm create:package auth
pnpm install
```

The first command creates a minimal runnable TypeScript app. The second creates
a TypeScript library with declarations and an explicit public export.
`pnpm install` refreshes workspace links and `pnpm-lock.yaml`.

Names must use lowercase kebab-case and must not collide across `apps/` and
`packages/`. Generated workspaces must pass their `lint`, `typecheck`, and
`build` scripts before framework or product code is added.

Change `turbo/generators/templates/` only when the new convention should apply
to every future generated workspace.

## Change Workflow

```mermaid
flowchart LR
  Branch --> Change
  Change --> Verify
  Verify --> Review
  Review --> Merge
  Merge --> Release
```

1. Sync the default branch.
2. Create a short-lived branch.
3. Make one focused change.
4. Add or update tests and documentation.
5. Run the relevant package checks while iterating.
6. Run the full verification set before opening a pull request.

### Branches

Use lowercase, hyphenated names:

```text
feat/add-session-route
fix/readiness-timeout
docs/database-setup
chore/update-tooling
```

Do not mix unrelated refactors and features.

### Commits

Use Conventional Commit form:

```text
<type>(optional-scope): <imperative summary>
```

Common types: `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `build`,
`ci`, and `chore`.

Examples:

```text
feat(api): add user session endpoint
fix(database): disconnect replica client on shutdown
docs: clarify local migration workflow
```

Keep commits reviewable. Avoid generated-only noise except committed Prisma
migrations and the lockfile.

## Quality Commands

### Formatting

```bash
pnpm format
pnpm format:check
```

Prettier is authoritative. Do not manually align code against it.

### Linting

```bash
pnpm lint
pnpm --filter @repova/api lint
```

ESLint checks TypeScript correctness conventions. Next.js keeps its
framework-specific ESLint configuration in `apps/web`.

### Type Checking

```bash
pnpm typecheck
```

Strict TypeScript and `noUncheckedIndexedAccess` apply to shared Node packages.
The web app generates Next.js route types before checking with strict mode.

### Testing

```bash
pnpm test
```

API tests use Node's test runner through `tsx` and Fastify injection. They
should not listen on real ports or require PostgreSQL.

Database integration tests require the isolated test database:

```bash
docker compose up -d
pnpm test:integration
```

Never point `TEST_DATABASE_URL` at development or production data.

Test behavior, error cases, and public contracts. Avoid tests that merely
repeat implementation details.

### Build

```bash
pnpm build
```

Turborepo builds workspace dependencies first. The database build generates
Prisma code before TypeScript compilation.

## Database Workflow

After changing `packages/database/prisma/schema.prisma`:

```bash
pnpm db:migrate:dev -- --name describe_change
pnpm db:generate
pnpm typecheck
pnpm test:integration
```

Rules:

- Commit the schema and migration together.
- Review SQL before applying it outside local development.
- Never edit an applied migration; create a corrective migration.
- Use `pnpm db:migrate:deploy` in deployment, not `migrate dev`.
- Keep seeds safe to run repeatedly where practical.

## Environment Workflow

- Commit only `.env.example` files with non-secret values.
- Validate every server-side variable at startup.
- Prefix only browser-safe variables with `NEXT_PUBLIC_`.
- Update the owning `.env.example`, README table, and tests together.
- Use separate databases for development, tests, and production.

## Verification Before Review

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm test:integration
pnpm build
```

CI runs the same sequence against PostgreSQL. If local PostgreSQL is
unavailable, report that the integration test was not run; never substitute a
development or production database.

## Release

Changesets is optional and versions workspace packages only. Applications keep
their own deployment lifecycle.

For a publishable package change:

1. Run `pnpm changeset` and select only affected publishable packages.
2. Commit the generated `.changeset/*.md` file with the change.
3. Run `pnpm version-packages` on the release branch.
4. Review version and changelog changes, then run `pnpm install`.
5. Run the full verification set.
6. Run `pnpm release` only in an npm-authenticated release environment.

All packages are private by default. Publishing requires an explicit
package-level removal of `"private": true`. Changesets does not deploy the web
or API applications and Repova does not prescribe a deployment platform.

Maintainers may manually run the `Release Packages` GitHub Actions workflow.
It creates a version pull request when changesets are pending and publishes
after that pull request is merged. Publishing requires an `NPM_TOKEN`
repository secret.

## Troubleshooting

### Prisma client is missing

```bash
pnpm db:generate
```

### API readiness returns 503

Check PostgreSQL and the configured URL:

```bash
docker compose ps
pnpm db:migrate:status
```

### Cached output looks stale

Run the package command directly first. Use `pnpm clean` only when generated
state is known to be the cause; it removes dependency installation state and
requires `pnpm install` afterward.
