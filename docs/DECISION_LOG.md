# Repova Decision Log

Architectural Decision Records (ADRs) capture durable choices that affect
multiple areas, constrain future work, or are expensive to reverse.

## When to Record a Decision

Create an ADR for:

- A new application or workspace package.
- A changed dependency direction or public package boundary.
- A database provider, schema ownership, or migration strategy.
- A cross-cutting security, API, deployment, or observability standard.
- Adoption or removal of a major dependency or framework.

Do not create an ADR for routine implementation choices, small refactors, or
decisions already enforced by existing configuration.

## Workflow

1. Copy the template below to `docs/adr/NNNN-short-title.md`.
2. Use the next sequential four-digit number.
3. Open the ADR with the related implementation pull request.
4. Record alternatives and consequences, not meeting transcripts.
5. Add accepted ADRs to [Decisions](DECISIONS.md).
6. Never rewrite an accepted ADR to change history. Add a new ADR that
   supersedes it.

Statuses: `Proposed`, `Accepted`, `Deprecated`, or `Superseded by ADR-NNNN`.

## Template

```md
# ADR-NNNN: Short Decision Title

- Status: Proposed
- Date: YYYY-MM-DD
- Owners: Rafi Zadanly
- Supersedes: None

## Context

What problem, constraint, and evidence require a decision?

## Decision

What will we do? State boundaries and non-goals.

## Alternatives Considered

- **Option:** Why it was not selected.

## Consequences

### Positive

- Expected benefit.

### Negative

- Cost, risk, or operational burden.

## Validation

How will the decision be tested or measured?

## Follow-Up

- [ ] Concrete action with an owner or tracking issue.
```

## Quality Bar

An ADR must be concise, implementation-neutral where possible, and clear enough
that a future contributor can understand why the choice was reasonable at the
time.
