# Debugging

Find the smallest explanation that accounts for all the evidence, then verify the
fix against the original failure. Covers software bugs, training pathologies,
distributed and accelerator faults, and flaky behavior.

## Workflow

1. State the symptom, expected behavior, impact, and first known occurrence.
2. Preserve the failing command, inputs, environment, source version, logs, and error text.
3. Reproduce with the smallest realistic case. If reproducing is unsafe or
   expensive, work from read-only evidence and say what stays uncertain.
4. Separate observations from hypotheses. Rank hypotheses by likelihood and cost to test.
5. Run the smallest probe that discriminates the leading hypothesis.
6. Trace the failure to the violated contract or wrong state transition.
7. Fix the root cause when authorized, without unrelated cleanup.
8. Add a regression test or durable diagnostic that would have caught it ([testing.md](testing.md)).
9. Rerun the original case and the narrow relevant tests.
10. Record cause, evidence, fix, verification, and remaining risk.

**Evidence ladder**, strongest first: exact reproduction; direct logs, traces, and
structured state; minimal experiments that isolate one variable; code-path
reading; prior incidents; speculation. Label inferences. Temporal correlation is
not causation until a discriminating test says so.

## Training triage

| Symptom | Check first |
| --- | --- |
| Loss becomes NaN or Inf | The first non-finite step and the batch that produced it; reduced-precision overflow and loss scaling; `log(0)` or division by zero; learning-rate schedule and warmup. Trap it with `jax_debug_nans` or `torch.autograd.set_detect_anomaly`. |
| Loss spikes or diverges | Gradient norm just before the spike; learning rate and warmup; an outlier batch; optimizer epsilon; gradient clipping. |
| Loss will not go down | Whether a tiny batch overfits; label or mask alignment (off-by-one in next-token targets); frozen or unregistered parameters; learning rate actually applied; the optimizer actually stepping. |
| Eval suspiciously good | Train/eval leakage, evaluating on the training split, metric computed on padded or masked positions. |
| Runs not reproducible | Seeds for every RNG, data order and loader workers, nondeterministic kernels (`torch.use_deterministic_algorithms`), dependency drift. |
| Out of memory | Activation memory against batch and sequence length, rematerialization or gradient checkpointing, fragmentation, a leak growing across steps. |
| Distributed hang | A rank that skipped or reordered a collective, a dead or slow host, rendezvous mismatch. Turn on collective debug logs (`NCCL_DEBUG=INFO`). |
| Resume changes the curve | Optimizer state, RNG state, LR scheduler step, and data-loader position all restored. |

## Distributed and infrastructure faults

Decide which layer holds the fault: application, data, worker process, scheduler
or control plane, network or storage, accelerator, capacity, or observability. A
stale monitor does not prove the workload is unhealthy, and a healthy controller
does not prove the workers are progressing.

Read the project's runbooks before touching shared infrastructure; restarts,
state deletion, resubmission, and capacity changes follow the authority rule in
[`../SKILL.md`](../SKILL.md).

For intermittent failures, compare passing and failing attempts by source version,
config, input shard, host, device, timing, and dependency versions. Find a stable
discriminator before adding retries.

## Done when

The original symptom is explained, the fix is verified against it, regression
coverage exists where practical, and the remaining uncertainty is written down.
For a material incident, also record the timeline and impact.
