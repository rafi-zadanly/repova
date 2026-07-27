# Repova AI Coding Agent Rules

These instructions apply to Codex, Claude Code, Cursor, Gemini CLI, Windsurf,
Amp, OpenAI Agents, and other coding agents. Read this file,
`ARCHITECTURE.md`, and the nearest package files before editing.

## Rule Priority

1. Follow the user's current request.
2. Follow repository-local agent instructions and architecture constraints.
3. Follow the nearest package conventions and tests.
4. Prefer existing patterns over introducing a new pattern.

In this document, **must** and **never** are hard requirements. **Prefer**
allows an exception only when the task provides a concrete reason. If
instructions conflict or a destructive action is ambiguous, stop and ask.

## Repository Principles

- Optimize for KISS, DRY, YAGNI, maintainability, and developer experience.
- Prefer explicit code and established conventions.
- Ask: **Can this be simplified?**
- Make the smallest change that fully solves the requested problem.
- Keep changes focused; do not fix unrelated issues.
- Preserve backward compatibility when practical.
- Repova, Rafi Zadanly, and `@repova/*` are intentional repository
  identity. Do not introduce unrelated product or company branding.
- Never commit secrets, credentials, private data, local usernames, or absolute
  machine paths.
- Treat generated files, local environment files, and dependency directories
  as non-source.

## Architecture Rules

- Respect `apps/*` and `packages/*` boundaries.
- Apps may depend on packages; packages never depend on apps.
- Never import source across application boundaries.
- Use `@repova/*` package exports and declared `workspace:*` dependencies.
- Avoid circular dependencies.
- Keep app-specific logic in the owning app.
- Keep browser-safe, app-agnostic contracts in `packages/shared`.
- Keep schema, migrations, clients, and persistence helpers in
  `packages/database`.
- Use `pnpm create:app <name>` and `pnpm create:package <name>` for new
  workspaces; do not hand-copy workspace scaffolding.
- Do not create a shared abstraction until there is a real second consumer.
- Do not add domain/service/repository layers merely to match a pattern.
- Do not change framework or tool configuration locally when the rule belongs
  in a shared config package.

## Code Rules

- Inspect existing code and search for utilities before creating anything.
- Prefer modifying an existing file over creating a new file.
- Never introduce duplicate abstractions, constants, schemas, or helpers.
- Keep functions small and single-purpose.
- Prefer composition over inheritance.
- Use explicit public types and inferred local types.
- Never use `any` as an escape hatch; use `unknown` and narrow it.
- Preserve strict TypeScript settings.
- Follow existing naming and NodeNext `.js` import conventions.
- Validate untrusted input at boundaries.
- Add Fastify route schemas for every new public API route so
  `/openapi.json` and `/docs` remain accurate.
- Use the normalized API error envelope and stable error codes.
- Use structured logging; never log secrets.
- Handle promises and resource cleanup explicitly.
- Do not edit generated Prisma output.
- Do not hand-edit generated OpenAPI output; route schemas are the source.
- Do not install a dependency unless existing platform or repository
  capabilities cannot solve the problem simply.
- If a dependency is necessary, explain why and add it only to the owner
  package.

## Refactoring Rules

- Refactor only in support of the requested change.
- Preserve public exports and HTTP behavior unless the task requires a breaking
  change.
- Characterize behavior with tests before risky refactors.
- Move code only when ownership becomes clearer.
- Delete replaced code; do not keep parallel old and new paths.
- Avoid broad renames, generic base classes, registries, and factories without
  a current need.
- Do not combine formatting churn with behavioral changes.
- Re-run repository searches after renames to catch stale references.

## Performance Rules

- Measure or identify a concrete bottleneck before optimizing.
- Prefer fewer network/database round trips over micro-optimizations.
- Run independent asynchronous work concurrently when bounded.
- Avoid unbounded lists, concurrency, retries, and in-memory caches.
- Reuse the cached primary Prisma client.
- Create additional database clients explicitly and disconnect them.
- Keep frontend client bundles small; prefer Server Components.
- Do not add caching without ownership, invalidation, and failure behavior.

## Testing Rules

- Add or update tests for changed behavior.
- Test public outcomes, boundary cases, and failure paths.
- Use Fastify injection; do not open ports in API tests.
- Inject database mocks for API unit tests.
- Use `TEST_DATABASE_URL` only for database integration tests.
- Never run destructive database commands against an unverified URL.
- Keep tests deterministic and independent.
- Do not weaken, skip, or delete a failing test to make checks pass.
- Run checks proportional to the change, then the full relevant suite.

Minimum checks for code:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm test:integration
pnpm build
```

The integration command must use the isolated test database. If it cannot run,
report that limitation explicitly.

## Documentation Rules

- Update documentation when commands, structure, environment variables, public
  APIs, or architecture change.
- Keep one source of truth; link instead of duplicating detailed rules.
- Use concise headings, bullets, tables, and runnable examples.
- Keep examples generic and secret-free.
- Record durable cross-cutting decisions in `DECISION_LOG.md` and index accepted
  decisions in `DECISIONS.md`.
- Update `.env.example` files with every environment contract change.
- Update Turbo generator templates when a convention must apply to all future
  apps or packages; do not add generator variants without a current need.
- Add a changeset only for a workspace package that is intentionally versioned
  or published. Changesets does not describe application deployments.
- Add runtime variables to the owning task's `env` list in `turbo.json`; an
  undeclared shell or CI variable will not reach a strict-mode Turbo task.
- Update `CHANGELOG.md` for user-visible changes.

## Pull Request Checklist

- [ ] The change solves only the stated problem.
- [ ] Existing utilities and abstractions were reused.
- [ ] Package and application boundaries remain intact.
- [ ] No circular or undeclared dependency was introduced.
- [ ] No unnecessary dependency or file was added.
- [ ] Types are explicit at boundaries; no unjustified `any` exists.
- [ ] Inputs, errors, async work, logging, and cleanup are handled safely.
- [ ] Tests cover the success and relevant failure paths.
- [ ] Formatting, lint, typecheck, tests, and build pass.
- [ ] Documentation and environment examples match the code.
- [ ] Public API route schemas keep OpenAPI and Scalar documentation accurate.
- [ ] New workspaces were created with and remain compatible with the Turbo
      generators.
- [ ] No secret, personal path, local username, or unrelated branding is
      present.
- [ ] The diff is focused and backward compatibility was considered.

## Decision Checklist

Before adding a file, package, layer, dependency, or configuration:

```mermaid
flowchart LR
  Need["Concrete need?"] --> Existing["Existing owner?"]
  Existing --> Boundary["Boundary preserved?"]
  Boundary --> Test["Testable?"]
  Test --> Simple["Simplest solution?"]
  Simple --> Change["Make focused change"]
```

1. What concrete current problem does it solve?
2. Does an existing file or utility already own this responsibility?
3. Can the change stay inside one app?
4. Is there a real second consumer?
5. Does it preserve dependency direction?
6. What is the smallest public API?
7. What failure, security, and cleanup behavior is required?
8. How will it be tested?
9. Does it create migration or compatibility risk?
10. Can this be simplified?

If the answers are unclear, do not expand the architecture. State the
assumption or ask for the missing product decision.

## Agent Operating Procedure

1. Read the root `package.json`, relevant package manifest, and nearby tests.
2. Search the repository before choosing names or creating abstractions.
3. Check working-tree state when Git metadata is available; preserve unrelated
   user changes.
4. Plan risky or cross-package work.
5. Implement the narrowest coherent patch.
6. Format and run relevant checks.
7. Search for stale names, dead paths, secrets, and personal values.
8. Report changed behavior, validation performed, and any remaining risk.

Never claim a check passed unless it was run successfully.

## Definition of Done

An agent may report completion only when:

- Requested behavior is implemented, not left as a comment or scaffold.
- Changed code follows ownership and dependency boundaries.
- Relevant success, failure, and regression tests pass.
- Formatting, linting, type checking, and builds pass for the affected scope.
- Database integration tests pass for database changes when a safe test
  database is available.
- Documentation, examples, environment files, package metadata, and public
  exports agree with the implementation.
- Repository searches show no stale identifiers, dead references, secrets, or
  newly introduced follow-up markers.
- Any check that could not run is reported explicitly with the reason.
