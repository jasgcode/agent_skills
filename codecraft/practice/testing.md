# Testing

## Evidence matches the surface

| Changed | Evidence |
|---|---|
| A function's behavior | focused behavior test: edge cases, error paths, ordering, races |
| Model- or user-visible output | recorded-session snapshot replayed keylessly through the shipped profile |
| A published entry path (bin, worker, shared singleton) | built-artifact smoke under the plain runtime |
| A provider against a real API | real-API e2e, self-skipping without the key |
| Model, loss, or kernel code | correctness probes on the smoke config ([numerics-and-data.md](../research/numerics-and-data.md)) |
| Training loop, checkpointing, data order | kill-and-resume on the smoke config ([training-loops.md](../research/training-loops.md)) |
| A metric or eval harness | hand-computed metric tests; recompute from saved predictions ([evaluation.md](../research/evaluation.md)) |
| Docs | the doc gates |

Run what the surface needs. The full suite is CI's job. Report only commands actually run.

## Real over mock

Mock only the expensive or nondeterministic edge (model adapter, network, clock). Registry, pipeline, store, persistence stay real. A hand-rolled stand-in proves bytes moved.

Product-visible plugins need a real-composition test: boot the actual config through the actual loader and process, mock only external services, assert model-visible, durable, or user-visible output. Hand-mounted suites missed a default export that silently dropped `inject` while every unit test stayed green.

## Verify the world

An e2e assertion re-runs the command or re-reads the file. A keyword probe on the agent's own output lets a cheating agent pass. Assert untouched files are byte-identical.

## Real entry path

A `bin` runs the built output under the plain runtime, which exposes what the dev loader hides (settle races, module resolution, swallowed load failures). A missing config exits non-zero.

## A guard guards only if the regression fails it

Introduce the regression, watch red, revert. Green without the guard is decoration.

## Coverage finds dead code

An uncovered line is usually code to delete, not a test to add. Where the repo gates coverage, gate per file, so one well-tested file cannot hide an untested one. Coverage proves lines ran, not that the feature works.

## Own every resource

Specs run concurrently in forked workers on shared hosts; only the process is isolated. Create in the test, dispose in `afterEach` even on failure or timeout. A spec that passes only alone is a defect in the spec.

## Tests describe behavior

When behavior changes on purpose, change the tests and say why in the PR. Keep contract regressions in one named file per package. Every registry gets a disposal test ([lifecycle.md](../patterns/lifecycle.md)).

## Plan tiers at design time

A new seam, lifecycle path, transcript variant, or model variant names its required tiers (unit, real composition, e2e, snapshot, smoke config) when planned, and adds missing harness support in the same change.
