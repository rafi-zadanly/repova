# Contributing to Repova

Thanks for improving Repova. Contributions should keep the template
reusable, focused, and useful to a broad set of projects.

## Before You Start

- Search existing issues and pull requests.
- Use an issue for significant features, new dependencies, breaking changes,
  or architectural changes.
- Do not add product-specific domains such as auth, billing, or queues without
  prior agreement.
- Read [Architecture](ARCHITECTURE.md), [Code Style](CODE_STYLE.md), and
  [AI Rules](AI_RULES.md).

## Report an Issue

Use the closest issue template and include:

- Expected and actual behavior.
- Minimal reproduction steps.
- Node.js, pnpm, operating system, and database versions.
- Relevant logs with secrets and personal paths removed.
- A focused example repository when reproduction is otherwise difficult.

For vulnerabilities, follow [Security](../SECURITY.md), not a public issue.

## Make a Change

1. Fork and clone the repository.
2. Create a short-lived branch from the default branch.
3. Follow [Development](DEVELOPMENT.md) for setup.
4. Keep the change narrowly scoped.
5. Add tests and update documentation.
6. Run the verification commands.
7. Open a pull request using the template.

## Coding Standards

- Follow the existing architecture and package boundaries.
- Prefer small, explicit TypeScript with no unjustified `any`.
- Reuse existing code before adding abstractions or dependencies.
- Validate at boundaries and use structured errors/logging.
- Commit Prisma schema changes with reviewed migrations.
- Never commit secrets, local environment files, generated clients, or machine
  paths.

## Commit Messages

Use Conventional Commits:

```text
feat(web): add settings page
fix(api): preserve request ID on errors
docs: explain replica connection setup
```

Use an imperative, lowercase summary without a trailing period. Mark breaking
changes with `!` and explain migration steps in the body:

```text
feat(api)!: rename health response field
```

## Pull Requests

A good pull request:

- Explains the problem and why the approach is appropriate.
- Links related issues.
- Contains one logical change.
- Calls out breaking changes, migrations, and operational risk.
- Includes screenshots for visible UI changes.
- Includes tests for behavior changes.
- Updates docs, examples, and changelog when user-facing.

Required local checks:

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm test:integration
pnpm build
```

The integration command must target the isolated `repova_test` database.

## Reviews

Reviewers evaluate:

- Correctness and failure behavior.
- Simplicity and necessity.
- Boundary and dependency integrity.
- Security, privacy, and backward compatibility.
- Test quality and documentation accuracy.

Address feedback with new commits during review. Maintainers may squash on
merge. Approval does not replace passing automated checks.

## Architectural Changes

Discuss substantial changes before implementation and add an ADR using
[Decision Log](DECISION_LOG.md). The implementation and decision should be
reviewed together.

## Community

Participation must follow the
[Code of Conduct](../.github/CODE_OF_CONDUCT.md). Be specific, respectful, and
assume good intent.
