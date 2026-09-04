---
name: manage-expensive-run
description: Launch, monitor, hand off, resume, recover, or close an expensive or production-critical compute run with explicit lineage, ownership, retention, and safety checks.
---

# Manage an Expensive Run

Use this workflow when a failed launch, confused resume, lost artifact, or unattended fault would waste material time or money. The project or user defines what counts as expensive.

## Classify and Assign

Distinguish a bounded diagnostic from a long-lived production run. A diagnostic may keep its record in the current durable task; a production run needs a durable run record and named monitoring owner.

Identify the decision owner, spending or resource boundary, monitoring cadence, escalation channel, and actions that require approval. Do not restart shared infrastructure, delete artifacts, increase capacity, or relaunch a costly job without authority for that action.

## Launch Contract

Before submission, print and verify:

- exact command with secrets removed;
- source revision, dirty-state status, and runtime or container identity;
- resolved configuration, input and dataset revisions, seed, and hardware topology;
- unique job, tracker, output, checkpoint, and rendezvous identities;
- initialization checkpoint and its verified lineage;
- expected final condition and projected runtime or cost;
- checkpoint cadence, retention, rollback depth, and estimated storage;
- destinations for logs, traces, temporary state, and durable outputs;
- monitoring owner, cadence, and escalation conditions.

Use the nearest existing launcher and change only intended axes. Perform a cheap dry run or validation when possible. Submit once, then record the actual returned identities.

## Monitor

At each check, distinguish:

- scheduler or controller state;
- worker health and progress freshness;
- primary metrics and numerical stability;
- throughput relative to a compatible baseline;
- checkpoint completion and rollback coverage;
- tracker identity and latest timestamp;
- storage, quota, and cost trajectory;
- monitor health itself.

Set alert thresholds from the run contract, historical baseline, or service objective. Do not inherit universal percentage or time thresholds. Escalate sustained anomalies, repeated same-point failures, lineage ambiguity, numerical instability, capacity tradeoffs, and actions requiring judgment.

## Recovery and Resume

Classify the failure before relaunching.

- A transient infrastructure interruption may resume the same lineage when outputs, tracker identity, and checkpoint state remain valid.
- A semantic change to the model, optimizer, data, training loop, or other trajectory-defining behavior starts a new lineage unless the owner explicitly accepts continuity.
- Logging-only or observability fixes may preserve lineage when they cannot affect computation and the run contract permits it.

Select only complete, validated checkpoints. Parse step numbers numerically, confirm metadata and source lineage, and do not choose a newer checkpoint from a rejected branch merely because it is newer. Diff the resolved configuration against the prior instance before relaunch.

## Retention

Keep enough complete checkpoints for the declared recovery window and preserve the launch source, final output, and named milestones. Separate temporary recovery state from durable canonical artifacts when the platform supports it.

Before cleanup, list exact deletion candidates and obtain explicit confirmation. Never let cleanup remove the only known-good recovery source.

## Handoff and Close

A handoff includes current state, owner, source and config identity, active job and tracker IDs, output and checkpoint locations, latest verified progress, known hazards, next check, and pending decisions.

Before declaring completion, verify terminal job state, final metrics, final checkpoint or output integrity, tracker state, retention coverage, and cleanup of temporary monitoring. Publish a concise run summary in the project's durable record when one exists.

For a multi-session experimental program, use `run-research`; for detailed experiment metrics in W&B, use `wandb-reporting` when available.
