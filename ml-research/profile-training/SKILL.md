---
name: profile-training
description: Profile JAX or accelerator training and turn traces into evidence-backed throughput improvements. Use for slow steps, compute or communication bottlenecks, input stalls, compilation overhead, and before-after optimization comparisons.
---

# Profile Training

Capture a representative steady-state trace, identify the dominant bottleneck, change one bounded axis, and compare under the same workload.

## Capture Contract

Before collecting a profile, record:

- source version and resolved training configuration;
- model and input shapes, batch size, sequence length, dtype, and seed;
- hardware type, device count, topology, and sharding;
- JAX, compiler, driver, and runtime versions;
- relevant environment variables and compiler flags;
- warmup duration, profile window, and expected steady-state step range.

Use the project's profiler integration when one exists. Otherwise use supported JAX profiling APIs and inspect traces with XProf, TensorBoard's profile plugin, or Perfetto. Keep raw traces in an approved location and avoid uploading sensitive inputs or unbounded artifacts.

Profile after compilation and warmup unless compilation itself is the question. Keep the window short enough to inspect and long enough to contain several representative steps.

## Analysis

Start with the whole step, then narrow down:

1. Compute median step time, throughput, and variability over comparable steady-state steps.
2. Split time into device compute, communication, input, host overhead, checkpointing, compilation, and unexplained idle time.
3. Rank kernels or semantic regions by exclusive time, not only inclusive time.
4. Inspect collective operations, synchronization gaps, transfer volume, input stalls, recompilations, and memory pressure.
5. Map expensive regions back to source with `jax.named_scope`, `jax.named_call`, HLO metadata, or compiler annotations.
6. Form a hypothesis that predicts a measurable trace change.

Treat capped, truncated, or incomplete traces as limited evidence. A missing event is not proof that work did not occur.

## Optimization Loop

1. Save baseline metrics and trace identity.
2. Change one meaningful axis.
3. Run correctness checks.
4. Re-profile the same workload and environment.
5. Compare medians, variance, throughput, compile cost, memory, and the trace region targeted by the hypothesis.
6. Repeat enough times to separate a real improvement from noise.
7. Keep the change only when the evidence supports the intended use case.

Use machine-readable rows keyed by source version, workload, hardware, environment, and variant. Report both compile-including and steady-state performance when both affect users.

## Common Failure Modes

- comparing different shapes, device counts, sharding, or compiler flags;
- profiling warmup while claiming steady-state behavior;
- relying on a single noisy timing;
- optimizing a high inclusive-time wrapper instead of its actual expensive child;
- confusing an observability failure with a training failure;
- changing several axes and losing attribution;
- improving microbenchmarks while regressing end-to-end throughput.

## Definition of Done

The profile is reproducible, the dominant bottleneck is supported by trace evidence, and a compatible before-after comparison either shows a measurable improvement or explains why the tested change did not help.

For kernel-specific benchmarking and compiler-dump analysis, use `add-pallas-kernel` when available.
