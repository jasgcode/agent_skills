---
name: add-pallas-kernel
description: Add, modify, validate, profile, or autotune a JAX Pallas kernel for TPU or GPU while preserving a correct fallback API.
---

# Add or Update a Pallas Kernel

Build kernels in this order: establish the math, prove correctness, design a stable wrapper, measure performance, then tune.

## Routed References

Read only what the task needs:

- [Kernel sources](docs/kernel-sources.md) when choosing examples or existing helpers.
- [API patterns](docs/api-patterns.md) before changing a public wrapper, backend selection, fallback order, or tuning configuration.
- [Performance workflow](docs/performance-workflow.md) before benchmarking, profiling, roofline analysis, or autotuning.
- [TPU tips](docs/tpu-tips.md) for Mosaic TPU lowering, layouts, memory, and compiler dumps.
- [GPU tips](docs/gpu-tips.md) for Mosaic GPU work.
- [Profiling reference](docs/reference/profiling.md) for kernel trace comparisons.
- [LLO diagnostics](docs/reference/llo.md) for detailed TPU compiler analysis.

For a multi-session kernel investigation, use `run-research` when available.

## Correctness First

1. Write or identify a readable vanilla JAX reference with the target public API.
2. Define supported shapes, dtypes, backends, precision, masking, padding, and numerical tolerances.
3. Compare values over a representative grid, including awkward and boundary shapes.
4. Compare gradients on small shapes when the operation is differentiable.
5. Report max and mean error in addition to pass/fail tolerances.
6. Test invalid and unsupported inputs with deliberate error behavior.

If the naive reference creates unreasonable intermediates, use a clear blockwise reference with the same math.

## Kernel and Wrapper

- Follow local Pallas conventions when they exist.
- Keep accelerator-specific validation in the backend implementation.
- Preserve a readable reference or XLA fallback for unsupported cases.
- Make explicit backend requests fail clearly instead of silently falling back.
- Normalize shapes at the API boundary rather than scattering special cases through callers.
- For sharded programs, make the kernel's local versus global array contract explicit and verify lowering does not introduce unintended communication.
- Add a `cost_estimate` when supported by the installed JAX/Pallas version. Estimate a body-equivalent computation and account for input and output bytes.

Do not copy version-sensitive APIs from this skill without checking the installed JAX documentation and neighboring code.

## Performance

After correctness passes:

1. Estimate arithmetic intensity and a plausible hardware roofline.
2. Benchmark compile-including and warmed steady-state time.
3. Use representative shapes, dtypes, devices, and sharding.
4. Compare against the reference, current production implementation, and relevant vendor or library primitive.
5. Profile before broad tuning when the performance gap is unexplained.
6. Sweep a bounded tile/configuration space and record failures as data.
7. Repeat measurements and use stable statistics.

When runtime selection needs tuned values, use reviewable shape buckets rather than an entry for every exact shape. Define safe defaults, validation, lookup misses, caching, and runtime-failure fallback explicitly.

## Deliverables

- readable reference implementation;
- Pallas implementation and stable wrapper;
- value and gradient tests where applicable;
- benchmark with machine-readable results and full provenance;
- roofline or bottleneck analysis;
- tuned configuration table when tuning is in scope;
- documented fallback and unsupported-case behavior.

## Definition of Done

Correctness is demonstrated on the declared grid, fallback behavior is tested, performance evidence is reproducible, and the optimized path improves a realistic target or has a documented evidence-backed limitation.
