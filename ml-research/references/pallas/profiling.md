# Kernel Profiling Reference

Use this guide to verify that a kernel change improves representative steady-state performance and affects the trace as predicted.

## Capture

Use the repository's supported profiler integration or JAX profiling APIs. Capture after compilation and warmup unless compilation is the subject. Keep baseline and candidate shapes, dtypes, device count, sharding, flags, and surrounding workload identical.

Record source version, JAX and compiler versions, hardware, full configuration, warmup count, profile window, and raw trace location. Use approved durable storage for traces that must survive the session.

## Inspect

Use XProf, TensorBoard's profile plugin, Perfetto, HLO dumps, or backend compiler diagnostics as appropriate. Check:

- exclusive kernel time and launch count;
- time before and after the kernel;
- host-to-device and device-to-device transfers;
- collective or synchronization gaps;
- fusion and custom-call placement;
- memory traffic, spills, and register or scratch-memory pressure;
- recompilation and shape specialization;
- trace truncation or missing metadata.

Name regions with `jax.named_scope` or `jax.named_call` where that improves attribution without changing the measured path.

## Compare

Use the loop:

```text
baseline profile -> hypothesis -> one change -> correctness -> benchmark -> candidate profile
```

Report compile-including and warmed timings, repeat count, variance, exact workload, block configuration, and the trace evidence that supports the explanation. Reject comparisons whose provenance differs on an uncontrolled axis.

For whole-training analysis, see [`../profiling.md`](../profiling.md). For TPU compiler structure, see [LLO diagnostics](llo.md).
