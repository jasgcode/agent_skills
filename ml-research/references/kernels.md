# Kernels

Add or tune a custom accelerator kernel (JAX Pallas, Triton, CUDA) while keeping a
correct fallback. Order: establish the math, prove correctness, design a stable
wrapper, measure, then tune.

For JAX Pallas, also read only what the task needs:

- [pallas/kernel-sources.md](pallas/kernel-sources.md) when choosing examples or existing helpers;
- [pallas/api-patterns.md](pallas/api-patterns.md) before changing a public wrapper, backend selection, fallback order, or tuning config;
- [pallas/performance-workflow.md](pallas/performance-workflow.md) before benchmarking, roofline analysis, or autotuning;
- [pallas/tpu-tips.md](pallas/tpu-tips.md) for Mosaic TPU lowering, layouts, memory, and compiler dumps;
- [pallas/gpu-tips.md](pallas/gpu-tips.md) for Mosaic GPU;
- [pallas/profiling.md](pallas/profiling.md) for kernel trace comparisons;
- [pallas/llo.md](pallas/llo.md) for detailed TPU compiler analysis.

## Correctness first

1. Write or find a readable reference in plain framework code with the target public API.
2. Define the supported shapes, dtypes, backends, precision, masking, padding, and tolerances.
3. Compare values over a representative grid, including awkward and boundary shapes
   (non-multiples of the block size, length 1, empty where legal).
4. Compare gradients on small shapes when the op is differentiable.
5. Report max and mean error, not just pass/fail.
6. Test invalid and unsupported inputs for deliberate errors.

If the naive reference needs unreasonable intermediates, write a clear blockwise
reference with the same math. Test setup details are in [testing.md](testing.md).

## Kernel and wrapper

- Follow the repository's kernel conventions when they exist.
- Keep accelerator-specific validation inside the backend implementation.
- Keep a readable reference or compiler fallback for unsupported cases.
- An explicitly requested backend fails loudly instead of silently falling back.
- Normalize shapes at the API boundary, not in every caller.
- For sharded programs, state whether the kernel sees local or global arrays, and
  check that lowering adds no unintended communication.
- Give the compiler a cost estimate when the framework supports one (Pallas
  `cost_estimate`), counting the body's FLOPs and input and output bytes.

Check version-sensitive APIs against the installed framework docs and neighboring code.

## Performance

After correctness passes:

1. Estimate arithmetic intensity and a plausible roofline for the hardware.
2. Benchmark compile-inclusive and warmed steady-state time.
3. Use representative shapes, dtypes, devices, and sharding.
4. Compare against the reference, the current production path, and any vendor or library primitive.
5. Profile before broad tuning when the gap is unexplained ([profiling.md](profiling.md)).
6. Sweep a bounded tile or configuration space and record failed configs as data.
7. Repeat measurements and use stable statistics.

When runtime selection needs tuned values, use reviewable shape buckets instead of
one entry per exact shape. Define safe defaults, validation, lookup misses,
caching, and fallback on runtime failure.

## Deliverables

Reference implementation; kernel and stable wrapper; value and gradient tests;
benchmark with machine-readable results and full provenance; roofline or
bottleneck analysis; tuned config table when tuning is in scope; documented
fallback and unsupported-case behavior.

## Done when

Correctness holds on the declared grid, fallback behavior is tested, performance
evidence is reproducible, and the kernel improves a realistic target or has a
documented, evidence-backed limitation.
