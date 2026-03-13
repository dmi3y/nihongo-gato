# ADR 0002: Client Utilities and Forms Standards

**Status:** proposed  
**Date:** March 12, 2026

## Context

The workspace already depends on Mantine and needs a narrow policy for client-side utility hooks and forms.

Without a default, teams tend to add overlapping helper libraries for browser APIs, event handling, and forms. That creates unnecessary dependency growth and inconsistent feature patterns across apps and libraries.

## Decision

`@mantine/hooks` is the default utility hook library for browser APIs, DOM observation, and event helpers.

Rules:

- check Mantine before writing a custom utility hook
- do not add broad helper libraries such as `react-use`
- if Mantine does not cover a narrow use case, vendor the hook into a shared workspace library instead of adding a new dependency

Mantine Form is the default form library for application forms.

Rules:

- use Mantine Form for standard CRUD, settings, and other routine app forms
- keep form abstractions close to the feature unless there is proven cross-project reuse
- introduce another form library only through a documented exception or a follow-up ADR

When shared abstractions are needed, prefer Nx libraries under `libs/` instead of ad hoc app-local duplication.

Preferred direction:

```text
libs/
├── hooks/  # vetted custom hooks not covered by Mantine
└── ui/     # shared form wrappers, providers, and UI primitives
```

## Consequences

Positive:

- common client-side helpers follow a single default path
- dependency sprawl is reduced
- form decisions are simpler for new feature work

Tradeoffs:

- some specialized libraries will need explicit justification
- teams may need to vendor narrow utilities instead of installing them directly

Exceptions are allowed when documented in the PR description with:

- why the default does not fit
- why the alternative is smaller or clearer
- what follow-up constraints apply

## References

- `@mantine/hooks`
- Mantine Form
- [README.md](/Users/dmi3y/Developer/Matternet/nihongo-gato/README.md)
