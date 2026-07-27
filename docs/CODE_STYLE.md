# Repova Code Style

These rules are defaults. Match a stricter local convention when one already
exists.

## Principles

- Prefer simple, explicit code.
- Use composition over inheritance.
- Apply SOLID where it reduces coupling; do not create interfaces or layers
  speculatively.
- Keep code close to its owner.
- Optimize for readability before cleverness.

## TypeScript

- Keep strict mode enabled.
- Prefer inferred local types and explicit public boundary types.
- Use `unknown` for untrusted values; narrow before use.
- Never introduce `any` without a documented interoperability reason.
- Prefer `type` for data shapes and unions. Use `interface` for declaration
  merging, such as Fastify augmentation.
- Use discriminated unions for meaningful state variants.
- Use `import type` for type-only imports.
- Do not use non-null assertions to bypass missing-state handling.
- Export the smallest public surface from package index files.

```ts
type CreateItemInput = {
  name: string;
};

export async function createItem(input: CreateItemInput): Promise<Item> {
  return saveItem(input);
}
```

## Naming

| Item                     | Convention                          | Example          |
| ------------------------ | ----------------------------------- | ---------------- |
| Files and folders        | lowercase kebab-case                | `request-id.ts`  |
| Variables/functions      | camelCase                           | `parseEnv`       |
| Types/classes/components | PascalCase                          | `ApiError`       |
| Constants                | UPPER_SNAKE_CASE                    | `API_V1_PREFIX`  |
| Boolean values           | `is`, `has`, `can`, `should` prefix | `isReady`        |
| Environment variables    | UPPER_SNAKE_CASE                    | `DATABASE_URL`   |
| Workspace packages       | `@repova/<kebab-case>`              | `@repova/shared` |

Use domain-specific names. Avoid vague names such as `data`, `handler`,
`manager`, or `utils` when a precise name exists.

## Files and Folders

- One primary responsibility per file.
- Keep tests under the owning package's `test/` directory.
- Group API routes by resource.
- Keep route-specific web components near the route.
- Use `index.ts` for a deliberate public API, not to hide internal structure.
- Do not create cross-app relative imports.
- Do not create a new folder for one file unless the framework requires it.

## Imports

Order groups with one blank line:

1. Node.js built-ins.
2. Third-party packages.
3. `@repova/*` workspace packages.
4. Relative imports.

Keep type imports explicit. Let Prettier handle wrapping.

```ts
import assert from "node:assert/strict";

import Fastify from "fastify";
import type { HealthResponse } from "@repova/shared";

import { env } from "./config/env.js";
```

NodeNext packages use `.js` extensions in relative TypeScript imports because
that is the emitted runtime path. Do not remove them. Next.js source follows
Next.js module-resolution conventions.

## React and Next.js

- Use Server Components by default.
- Add `"use client"` only for browser state, effects, or browser-only APIs.
- Keep pages and layouts thin; extract a component when it becomes reusable or
  materially improves readability.
- Use semantic HTML before adding ARIA.
- Keep metadata in the owning layout/page.
- Read public environment variables through `process.env.NEXT_PUBLIC_*`.
- Avoid fetching through the browser when a Server Component can fetch safely.
- Provide loading and error UI for routes that perform fallible work.
- Use framework primitives for navigation, images, and metadata when
  applicable.

```tsx
export default function Page() {
  return <main>Content</main>;
}
```

## Fastify

- Build the app in `app.ts`; listen only in `server.ts`.
- Implement cross-route behavior as a named plugin.
- Group routes in `src/routes/<resource>.ts`.
- Inject external dependencies into `buildApp` for tests.
- Return typed response shapes from `@repova/shared` when shared with
  clients.
- Throw `ApiError` for expected HTTP failures.
- Let the global error plugin normalize responses.
- Do not leak stack traces, SQL, credentials, or internal errors to clients.
- Preserve registration order when a plugin depends on earlier decoration.

## Validation

- Treat environment variables, request data, external responses, and database
  text as untrusted input.
- Validate at the system boundary.
- Use Zod for environment validation.
- Use Fastify route schemas for HTTP validation.
- Normalize validation failures into the standard API error envelope.
- Do not validate the same value repeatedly in deeper layers.

```ts
const schema = z.object({
  API_PORT: z.coerce.number().int().positive(),
});
```

## Error Handling

- Throw errors; do not return ambiguous `false` or `null` for failures unless
  absence is part of the type.
- Catch only when adding context, translating an error, recovering, or
  releasing resources.
- Preserve the original error in structured logs.
- Use stable machine-readable error codes.
- Make client messages safe and actionable.
- Never silently swallow a promise rejection.

## Async Code

- Prefer `async`/`await`.
- Await work whose completion affects correctness.
- Use `void` only for intentionally detached work with its own failure path.
- Run independent work concurrently with `Promise.all`.
- Avoid unbounded concurrency.
- Clean up database clients, servers, timers, and subscriptions.

## Logging

- Use Fastify's structured logger in API runtime code.
- Include identifiers as fields, not interpolated strings.
- Use `error` for failures requiring action, `warn` for degraded behavior,
  `info` for lifecycle/business events, and `debug` for diagnostics.
- Never log secrets, full connection URLs, authorization headers, or sensitive
  request bodies.
- Use `console` only during process bootstrap failure or local tooling.

```ts
request.log.warn({ err: error, requestId: request.id }, "dependency failed");
```

## Comments

- Explain why, constraints, or surprising tradeoffs.
- Do not narrate obvious code.
- Keep follow-up comments actionable and link them to an issue.
- Update comments when behavior changes.
- Use TSDoc only when a public API needs information its types cannot express.

## Formatting

Prettier is authoritative:

- 80-character print width
- Semicolons
- Double quotes
- Trailing commas where valid

Run:

```bash
pnpm format
pnpm format:check
```
