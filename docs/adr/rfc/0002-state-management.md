# ADR 0001: State Management Standards

**Status:** proposed  
**Date:** March 12, 2026

## Context

The workspace needs a clear default model for application state in a Next.js 15 App Router codebase.

Without explicit boundaries, state tends to collapse into large shared stores, duplicated URL state, or client-side copies of server truth. That increases rendering cost, weakens ownership boundaries, and makes feature code less predictable across apps and libraries.

## Decision

State is split by ownership and lifespan.

1. **Server state:** TanStack Query v5 with GraphQL Code Generator.
   - Server-backed data is the source of truth.
   - Fetch on the server when practical.
   - Hydrate client state only when a client component needs to continue working with the same query data.
2. **Navigation state:** `nuqs`.
   - Filters, search params, pagination, selected tabs, and other shareable view state belong in the URL.
   - If a user should be able to reload, share, or bookmark it, it should usually be in the URL.
3. **Global UI state:** Zustand.
   - Use only for low-frequency client UI state such as theme, modal visibility, or ephemeral cross-component UI coordination.
   - Stores must stay small and feature-scoped.

The following must not be stored in Zustand:

- server entities or query caches
- duplicated URL state
- form state that is local to a single form
- authentication or session truth owned by the server

Implementation guidance:

- prefer server-first data fetching in App Router pages and layouts
- use TanStack Query in client components when client-side cache continuity, background refetching, or mutations provide clear value
- define stable query key factories per domain
- require explicit invalidation or cache update behavior for mutations
- use stable parsers and defaults for URL state
- do not mirror URL state into Zustand

When shared abstractions are needed, prefer Nx libraries under `libs/` instead of ad hoc app-local duplication.

Preferred direction:

```text
libs/
├── api-client/  # generated GraphQL documents, query helpers, client integration
├── state/       # small Zustand stores and store helpers
└── ui/          # shared UI primitives and providers that interact with state
```

## Consequences

Positive:

- server and client ownership boundaries are clearer
- URL-driven state remains reloadable and shareable
- Zustand stays useful without becoming a catch-all store
- feature code has a narrower default path for data ownership

Tradeoffs:

- developers must think more carefully about where state belongs
- some client-only convenience patterns are intentionally discouraged
- enforcement will need follow-up lint and dependency constraints over time

Exceptions are allowed when documented in the PR description with:

- why the default does not fit
- why the alternative is smaller or clearer
- what follow-up constraints apply

## References

- `nuqs`
- TanStack Query v5
- GraphQL Code Generator
- [README.md](/Users/dmi3y/Developer/Matternet/nihongo-gato/README.md)
