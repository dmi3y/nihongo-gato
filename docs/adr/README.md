# ADR and RFC Process

This directory stores accepted architecture decisions for the workspace.

## When to use an RFC

Use an RFC when the decision is still open and needs discussion.

Good RFC candidates:

- new architectural patterns
- new shared dependencies or tooling standards
- decisions with meaningful tradeoffs across apps or libs
- changes that need team review before implementation

RFCs belong in `docs/adr/rfc/` and should stay lightweight.

Suggested sections:

- Summary
- Problem or context
- Proposed decision
- Alternatives considered
- Open questions

## When to use an ADR

Use an ADR when the decision has been made and should guide implementation.

ADRs belong in `docs/adr/` and should record:

- the context at the time of the decision
- the decision itself
- the consequences and follow-up constraints

## Workflow

1. Draft an RFC in `docs/adr/rfc/` when a decision is still open.
2. Review and iterate until the decision is accepted.
3. Convert the accepted RFC into a numbered ADR in `docs/adr/`.
4. Remove or archive the RFC to avoid duplicated sources of truth.
5. If the decision changes later, create a new ADR that supersedes the old one instead of rewriting history.

## ADR format

Use sequential numbering with four digits.

Examples:

- `docs/adr/rfc/0001-state-management.md` — proposed
- `docs/adr/0003-nextjs-version-pinning-for-lingui-swc.md` — accepted

Recommended sections:

- Title
- Status
- Date
- Context
- Decision
- Consequences
- References

## Status values

Use one of these status values:

- `proposed`
- `accepted`
- `superseded`
- `deprecated`

## Practical rules

- Prefer one ADR per decision area.
- Keep ADRs short and normative.
- Store implementation details in code or supporting docs, not in the ADR body unless they affect the decision itself.
- If two topics can be accepted independently, they should usually be separate RFCs and separate ADRs.
