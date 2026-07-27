# Repova Accepted Decisions

This index records the architecture already expressed by the repository.
Future decisions should use the process in [Decision Log](DECISION_LOG.md).

| ID          | Decision                                                       | Rationale                                                                     |
| ----------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Baseline-01 | Use pnpm workspaces and Turborepo                              | Preserve package autonomy while orchestrating one dependency-aware task graph |
| Baseline-02 | Keep deployable code in `apps` and reusable code in `packages` | Make runtime and ownership boundaries obvious                                 |
| Baseline-03 | Use Next.js App Router for the web example                     | Provide a minimal server-first React frontend                                 |
| Baseline-04 | Use Fastify with a testable composition root                   | Keep HTTP behavior modular and testable without a live port                   |
| Baseline-05 | Use Prisma with PostgreSQL as the default                      | Provide an explicit schema, migration, and typed client workflow              |
| Baseline-06 | Normalize API errors and propagate request IDs                 | Give clients stable failures and operators traceable logs                     |
| Baseline-07 | Keep shared contracts browser-safe                             | Prevent server-only dependencies from leaking into frontend bundles           |
| Baseline-08 | Verify the workspace and PostgreSQL integration in CI          | Keep the public template continuously installable and buildable               |

These baseline entries document existing constraints; they are not retroactive
full ADRs. A change to one should add a numbered ADR under `docs/adr/`.
