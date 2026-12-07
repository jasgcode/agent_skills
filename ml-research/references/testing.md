# Testing

Test the behavior a user or downstream component relies on. Prefer the smallest
test that fails for the real bug and passes for the right reason.

## Workflow

1. Read the repository's test instructions and the nearest related tests.
2. State the contract in one sentence before choosing the test's shape.
3. For a regression, reproduce the failure first when practical.
4. Exercise the public API, structured output, persisted state, or observable side
   effect closest to that contract.
5. Use realistic minimal inputs and deterministic assertions.
6. Run the narrow test while iterating, then the repository's required checks.

## Numerical and ML code

- **Independent oracle.** Compare against a readable reference implementation, a
  closed-form case, or known published values, never a copy of the code under test.
- **Tolerances by dtype.** Set `rtol`/`atol` from the dtype and the op's
  accumulation, and say why (bf16 needs far looser bounds than fp32).
- **Gradients.** When gradients are part of the contract, check them against the
  reference or finite differences on small inputs (`jax.test_util.check_grads`,
  `torch.autograd.gradcheck` in float64).
- **Shapes and dtypes.** Assert output shapes, dtypes, and that values are finite.
- **Seeds.** Fix every RNG the test touches; a flaky numerical test is a bug.
- **Invariances.** Test properties that must hold, such as masking padded
  positions not changing the output, or batch size not changing per-example results.
- **Small.** Tiny models and shapes keep tests fast; boundary shapes catch the bugs.

## Good tests

- Fail when the contract breaks, not when implementation details move.
- Cover the boundary condition or interaction that caused the failure.
- Use fakes at I/O boundaries when they keep behavior better than a mock graph.
- Explain unusual tolerances, fixtures, or parametrization in the test.

Weak tests to replace: ones that repeat the formula without an independent oracle,
assert private call order, synchronize with sleeps, sweep huge default grids, or
mock states that cannot happen.

## Done when

The test shows the intended contract, fails under the broken behavior when that
can be shown safely, passes with the fix, and runs in the project's suite.
