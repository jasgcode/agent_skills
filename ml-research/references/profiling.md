# Profiling

Capture a representative steady-state trace, find the dominant bottleneck, change
one bounded axis, and compare under the same workload. Works for JAX and PyTorch;
framework specifics are in their own section.

## Capture

On top of the experiment contract, record: model and input shapes, batch size,
sequence length, dtype; compiler and driver versions; relevant environment
variables and compiler flags; warmup length, profile window, and the expected
steady-state step range.

Use the project's profiler integration when one exists. Profile after compilation
and warmup unless compilation is the question. Keep the window short enough to
read and long enough to hold several representative steps. Keep raw traces in an
approved location; don't upload sensitive inputs or unbounded artifacts.

Accelerators run asynchronously, so wall-clock timing must synchronize first
(`jax.block_until_ready(x)`, `torch.cuda.synchronize()` or CUDA events), or it
measures only the time to enqueue work.

## Framework specifics

**JAX.** `jax.profiler.trace(dir)` or `start_trace`/`stop_trace`, viewed in XProf,
TensorBoard's profile plugin, or Perfetto. Map regions to source with
`jax.named_scope` / `jax.named_call` and HLO metadata. Catch recompilation with
`jax.config.update("jax_log_compiles", True)`. Device memory:
`jax.profiler.save_device_memory_profile`.

**PyTorch.** `torch.profiler.profile` with a `schedule(wait, warmup, active)` and
CPU plus CUDA activities, exported with `tensorboard_trace_handler` or
`export_chrome_trace`. Name regions with `torch.profiler.record_function` (or NVTX
ranges for Nsight Systems, `nsys profile`). Catch `torch.compile` recompiles and
graph breaks with `TORCH_LOGS="recompiles,graph_breaks"`. Memory:
`torch.cuda.memory._record_memory_history` and a memory snapshot.

APIs move between versions; check the installed version's docs before copying a call.

## Analyze

Start from the whole step, then narrow:

1. Median step time, throughput, and variability over comparable steady-state steps.
2. Split time into device compute, communication, input pipeline, host overhead,
   checkpointing, compilation, and unexplained idle.
3. Rank kernels or named regions by exclusive time, not only inclusive time.
4. Inspect collectives, synchronization gaps, transfer volume, input stalls,
   recompilations, and memory pressure.
5. Map expensive regions back to source.
6. Form a hypothesis that predicts a specific, measurable change in the trace.

Treat capped, truncated, or partial traces as limited evidence: a missing event
does not prove the work did not happen.

## Optimize

1. Save baseline metrics and the trace identity.
2. Change one meaningful axis.
3. Run correctness checks.
4. Re-profile the same workload in the same environment.
5. Compare medians, variance, throughput, compile cost, memory, and the targeted trace region.
6. Repeat enough to separate real improvement from noise.
7. Keep the change only when the evidence supports the intended use.

Store results as machine-readable rows keyed by source version, workload,
hardware, environment, and variant. Report compile-inclusive and steady-state
numbers when both affect users. For a hot spot that needs a custom kernel, go to
[kernels.md](kernels.md).

## Common mistakes

- comparing different shapes, device counts, sharding, or compiler flags;
- profiling warmup and calling it steady state;
- trusting one noisy timing, or timing without synchronizing;
- optimizing a wrapper with high inclusive time instead of its expensive child;
- reading an observability failure as a training failure;
- changing several axes at once and losing attribution;
- improving a microbenchmark while end-to-end throughput regresses.

## Done when

The profile is reproducible, trace evidence supports the named bottleneck, and a
compatible before-after comparison either shows a measurable gain or explains why
the change did not help.
