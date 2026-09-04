---
name: debug
description: Diagnose a software, distributed-system, or accelerator failure with a structured evidence-first workflow. Use for reproducible bugs, flaky failures, infrastructure faults, and unexplained behavior.
---

# Debug

Find the smallest explanation that accounts for the evidence, then verify the fix against the original failure.

## Workflow

1. State the symptom, expected behavior, impact, and first known occurrence.
2. Preserve the failing command, inputs, environment, source version, logs, and error text.
3. Reproduce with the smallest realistic case. If reproduction is unsafe or expensive, use read-only evidence and say what remains uncertain.
4. Separate observations from hypotheses. Rank hypotheses by likelihood and cost to test.
5. Run the smallest discriminating probe for the leading hypothesis.
6. Trace the failure to the violated contract or incorrect state transition.
7. Fix the root cause when authorized. Avoid broad cleanup or unrelated refactors.
8. Add a regression test or durable diagnostic that would have caught the failure.
9. Rerun the original case and the narrow relevant test suite.
10. Record the cause, evidence, fix, verification, and remaining risk.

## Evidence Ladder

Prefer exact reproduction; direct logs, traces, and structured state; minimal experiments that isolate one variable; code-path inspection; prior incidents; then speculation. Label inferred conclusions. Do not turn temporal correlation into causation without a discriminating test.

## Distributed and Infrastructure Faults

Determine whether the fault is in the application, data, worker process, scheduler or control plane, network or storage, accelerator, capacity, or observability layer. A stale monitor is not proof that the workload is unhealthy, and a healthy controller is not proof that workers are progressing.

Consult project runbooks before mutating shared infrastructure. Restarting services, deleting state, resubmitting costly work, or changing shared capacity requires user authorization unless the user already asked for that exact action.

For intermittent failures, compare successful and failed attempts by source version, configuration, input shard, host, device, timing, and dependency versions. Look for a stable discriminator before adding retries.

## Debug Record

For a material incident, capture the symptom and impact, timeline, reproduction or evidence bundle, hypotheses and outcomes, root cause, fix, regression coverage, verification, and deferred follow-up work.

## Definition of Done

The original symptom is explained, the fix is verified against it, regression coverage exists where practical, and remaining uncertainty is explicit.
