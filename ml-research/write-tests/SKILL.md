---
name: write-tests
description: Write or revise behavior-focused tests and regression coverage. Use when fixing a bug, adding a feature, reviewing test quality, or deciding what evidence proves a change works.
---

# Write Tests

Test the behavior a user or downstream component relies on. Prefer the smallest test that would fail for the real bug and pass for the correct reason.

## Workflow

1. Read the repository's test instructions and the nearest related tests.
2. State the contract in one sentence before choosing the test shape.
3. For a regression, reproduce the failure first when practical.
4. Exercise the public API, structured output, persisted state, or observable side effect closest to that contract.
5. Use realistic minimal inputs and deterministic assertions.
6. Run the narrow test during iteration, then the repository's required broader checks.

## Good Tests

- Fail when the contract is broken, not when implementation details move.
- Cover the boundary condition or interaction that caused the failure.
- Check values, shapes, dtypes, errors, and side effects that matter.
- For numerical code, compare a readable reference and test gradients when gradients are part of the contract.
- Use fakes at I/O boundaries when they preserve behavior better than a broad mock graph.
- Include a reason for unusual tolerances, fixtures, or parametrization.

Avoid tests that repeat the implementation's formula without an independent oracle, assert private call order, use sleeps for synchronization, create huge default parameter grids, or mock impossible states.

## Definition of Done

The test demonstrates the intended contract, fails under the relevant broken behavior when that can be shown safely, passes with the fix, and runs in the appropriate project test suite.
