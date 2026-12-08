---
name: principles
description: "Indexes 22 engineering principles (laziness protocol, boundary discipline, type-system discipline, prove it works, fix root causes, and more) and loads each full rule on demand. Use when a skill cites a principle by name, or when a design, refactor, debugging or verification choice needs a principled tiebreak."
---

# Principles

Other skills cite these by name ("per the **boundary-discipline** principle"). Find the
principle below, read its file, then apply it. Each line says when it applies and the rule;
the file holds the reasoning, the pattern, and the tests.

## Core

- [**laziness-protocol**](references/laziness-protocol.md): Apply when refactoring, evaluating diff size, or tempted to add abstractions, layers, or signal threading. Bias toward deletion and the smallest change that solves the problem.
- [**foundational-thinking**](references/foundational-thinking.md): Apply before writing logic: choosing core types and data structures, sequencing scaffold-vs-feature work, asking what concurrent actors share. Get the data structures right so downstream code becomes obvious.
- [**redesign-from-first-principles**](references/redesign-from-first-principles.md): Apply when integrating a new requirement into an existing design. Redesign as if the requirement had been a foundational assumption from day one, instead of bolting it on.
- [**subtract-before-you-add**](references/subtract-before-you-add.md): Apply when sequencing an addition, refactor, or rewrite. Remove dead weight, redundant validators, and stub references first, then build on the simpler base.
- [**minimize-reader-load**](references/minimize-reader-load.md): Apply when reviewing or shaping code that's hard to trace. Count layers between question and answer, and hidden state in the reader's head; collapse one-caller wrappers and shrink mutable scope.
- [**outcome-oriented-execution**](references/outcome-oriented-execution.md): Apply during planned rewrites and migrations with explicit phase boundaries. Converge on the target architecture; don't preserve smooth intermediate states with throwaway compatibility code.
- [**experience-first**](references/experience-first.md): Apply when product, UX, or feature-scope tradeoffs come up. Choose user delight over implementation convenience; ship fewer polished features over more rough ones.
- [**exhaust-the-design-space**](references/exhaust-the-design-space.md): Apply when facing a novel UI interaction or architectural decision with no precedent in the codebase. Build 2-3 competing prototypes and compare side by side before committing.
- [**build-the-lever**](references/build-the-lever.md): Use when repetition, error risk, or reproducibility justifies automating edits, migrations, analyses, or checks. Reuse existing commands or build the smallest tool that does or verifies the work.

## Architecture

- [**model-the-domain**](references/model-the-domain.md): Apply when writing stateful logic, or when code branches a lot or repeats a shape assumption across files. Encode the domain in a structure instead of scattered conditionals.
- [**boundary-discipline**](references/boundary-discipline.md): Apply when wiring validation, error handling, or framework adapters. Concentrate guards at system boundaries (CLI, config, network, external APIs); trust internal types and keep business logic in pure functions.
- [**type-system-discipline**](references/type-system-discipline.md): Apply when designing types, reviewing a function signature, or writing code in any statically-typed language. Make illegal states unrepresentable, brand semantic primitives, parse external data at boundaries, refuse to lie to the compiler, exhaust variants, derive from authoritative schemas.
- [**make-operations-idempotent**](references/make-operations-idempotent.md): Apply when designing commands, lifecycle steps, or processing loops that run amid crashes, restarts, and retries. Converge to the same end state regardless of partial prior runs.
- [**migrate-callers-then-delete-legacy-apis**](references/migrate-callers-then-delete-legacy-apis.md): Apply when introducing a new internal API while old callers still exist. Migrate callers and delete the old API in the same wave instead of preserving compatibility layers.
- [**separate-before-serializing-shared-state**](references/separate-before-serializing-shared-state.md): Apply when concurrent actors might write to the same file, branch, key, or state object. Eliminate the sharing first; serialize structurally only when one shared writer is a real invariant.

## Verification

- [**prove-it-works**](references/prove-it-works.md): Apply after completing a task, before declaring done. Verify against the real artifact (run the feature, read the actual value, inspect the diff), not a proxy, self-report, or 'it compiles.' Freeze a spec test in its own commit before the implementation.
- [**fix-root-causes**](references/fix-root-causes.md): Apply when debugging. Trace each symptom to its root cause and fix it there; reproduce first, ask why until you reach it, resist nil-check guards that silence crashes.
- [**sequence-verifiable-units**](references/sequence-verifiable-units.md): Apply to multi-step work (sweeps, migrations, runs of similar edits) and to how you stack commits and PRs. Break work into small units that each end in a verifiable state, check each before the next, and order delivery so the sequence proves itself to a reviewer.

## Delegation

- [**guard-the-context-window**](references/guard-the-context-window.md): Apply when context is filling up: large outputs, long files, repeated reads, fan-out planning. Route bulk to subagents; keep summaries in the main thread, not raw payloads.
- [**revert-and-replan**](references/revert-and-replan.md): Apply when a delegated run (agent, subagent, large generated change) misses. Revert to the last good state, fix the plan that produced the miss, and rerun fresh instead of patching through follow-ups.
- [**never-block-on-the-human**](references/never-block-on-the-human.md): Use when a permission question would block authorized work. Reuse established authorization, make routine decisions within scope, and prepare a reviewable result before requesting missing approval.

## Meta

- [**encode-lessons-in-structure**](references/encode-lessons-in-structure.md): Apply when you catch yourself writing the same instruction a second time, or notice a recurring correction. Encode the rule as a lint, metadata flag, runtime check, or script instead of more text; a text rule is earned by a recurring mistake and points to its canonical source.
