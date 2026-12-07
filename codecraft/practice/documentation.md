# Documentation

## One home per fact

The out-of-scope column does the work: it says where a fact does not go.

| Tier | Holds | Not |
|---|---|---|
| Root `AGENTS.md` | standing orders needed every session | stories, examples, situational procedures |
| Subtree `AGENTS.md` | orders for that subtree | anything the root says |
| `architecture.md` | map of composition and extension points | types, package detail, rationale |
| `subsystems/` | types and semantics per subsystem | behavior narration |
| Decision records | why, and what was given up | migration plans once shipped |
| `postmortem/` | incident narratives | general docs |
| `cookbook/` | numbered procedures | rationale |
| `user/` | product guides | contributor procedures |
| Package README | contract; model, token, cache effects; known limitations | JSDoc restatement |
| `development.md` | contributor setup, CI summary | runtime rationale |
| Generated reference | catalogs regenerated from source (events, tools, config, persistence, module graph) | hand edits |
| Skills | reusable workflows | product contracts |

Generate every catalog that can be generated and gate the diff. A hand-kept list is a cache.

## Decision records

Every change to behavior, architecture, a cross-file contract, process, tests, or an on-disk, wire, or config format adds or updates one in the same PR. Use the repo's record convention when it has one. The layout below is for repos adopting one.

```
notes/{proposed|implemented|rejected}/{feature|bug-fix|simplification|architecture|process|testing}/yyyy-mm-dd-topic.md
```

- Header `# Agent Note: <title>`, then `Status: proposed | implemented | rejected, <one line why>`. A gate matches status to folder.
- Body opens with `## Problem`, readable without the solution.
- No `refactor` class; `simplification` (does observable behavior change?) covers it.
- An implemented record tracks facts (paths, names) but is not edited into a different decision. Supersede and cross-link.
- Archive when the rationale stops guiding work. Archived records are frozen and not authority.
- No index file; the tree is the inventory.

## Postmortems become rules

Each incident yields one entry in a defensive-patterns file: the defect class, stated as the rule that prevents it, linked to the incident. That link is what makes a convention evidence.

## Writing

- Current state only. No "previously", "renamed from".
- One physical line per paragraph so diffs are per paragraph.
- Fenced code in docs compiles and is gated.
- Comments state behavior, failure, timing, ownership, safe use, and link the rationale. No reasoning transcripts, review history, or restated code.
- Cross-references are relative links, gated.
- Every export has a short doc comment for its non-obvious contract.

## Budgets

Root `AGENTS.md` about 2,000 words, subtree 600, architecture map 2,400. Enforced. Relocate, condense, then raise.
