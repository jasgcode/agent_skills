# Writing a convention

## The triple

One line, three parts: the rule stated as the target behavior, a link to the decision or postmortem behind it, and the gate that enforces it (or "review only").

```
- Registrations are effects: `register()` returns the disposer ([why](notes/...md); gate: disposal test per registry).
```

Missing the rationale, it gets argued away. Missing the gate, it decays. Phrased as a ban, it pulls attention toward the banned thing.

## Write the smell

Beside the rule, what a violation looks like in a diff. "Prefer explicit defaulting" is unreviewable. "`?? default` inside an executor" is a grep.

## Make it checkable

Can it be a lint, a type, a generated catalog diff, a test? Wire it into a top-level gate and prove it: introduce the regression, watch red, revert.

## Only what the code cannot say

A rule restating a manifest, a type, or a config is a cache that goes stale. Keep the reason behind a choice, the trap no config confesses, the line between "trust the type" and "validate".

## Budget

Instruction files are read on every task. Set a word ceiling per file and gate it. Over budget: relocate to the right tier ([documentation.md](documentation.md)), then condense, then raise with a stated reason.

## Precise nouns

Before "contract", "boundary", or "shape", look for the exact noun: response fields, JSON validation, ESM exports. "Contract" is for obligations callers rely on; "boundary" is for a literal process, wire, security, or lifecycle line. Name actors and recorded facts.

## Pre-1.0, said once

Until the first tag: foundations over compatibility. Rename freely and update every reference; reject old formats by version. Put it at the top of the root file; delete it at release.
