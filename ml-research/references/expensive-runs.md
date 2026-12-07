# Expensive runs

Use this when a failed launch, confused resume, lost artifact, or unattended fault
would waste real time or money. The project or user defines "expensive".

## Classify and assign

A bounded diagnostic can keep its record in the current task. A long-lived or
production run needs a durable run record and a named monitoring owner.

Identify the decision owner, spending or resource limit, monitoring cadence,
escalation channel, and which actions need approval (see the authority rule in
[`../SKILL.md`](../SKILL.md)).

## Launch

Record the experiment contract, plus for expensive runs:

- expected final condition and projected runtime or cost;
- checkpoint cadence, retention, rollback depth, and estimated storage;
- destinations for logs, traces, temporary state, and durable outputs;
- rendezvous or coordinator identity for multi-host jobs;
- monitoring owner, cadence, and escalation conditions.

Start from the nearest existing launcher and change only the intended axes. Do a
cheap dry run or validation pass when possible. Submit once, then record the
identities the scheduler actually returned.

## Monitor

At each check, look at each of these separately, because one healthy signal does
not imply the others:

- scheduler or controller state;
- worker health and how fresh the progress signal is;
- primary metrics and numerical stability (loss spikes, gradient norm, NaNs);
- throughput against a compatible baseline;
- checkpoint completion and rollback coverage;
- tracker identity and latest timestamp;
- storage, quota, and cost trajectory;
- health of the monitoring itself.

Set alert thresholds from the run contract, history, or a service objective, not
from universal percentages. Escalate sustained anomalies, repeated failures at the
same step, lineage ambiguity, numerical instability, capacity tradeoffs, and
anything that needs judgment.

## Recover and resume

Classify the failure before relaunching ([debugging.md](debugging.md)).

- A transient infrastructure interruption may resume the same lineage when
  outputs, tracker identity, and checkpoint state are still valid.
- A change to the model, optimizer, data, training loop, or anything else that
  shapes the trajectory starts a new lineage, unless the owner explicitly accepts continuity.
- A logging-only fix may keep the lineage when it cannot affect computation and
  the run contract allows it.

Resume only from complete, validated checkpoints. Parse step numbers as numbers
(`step_1000` sorts before `step_900` as text), confirm metadata and source
lineage, and never pick a newer checkpoint from a rejected branch just because it
is newer. Diff the resolved configuration against the previous instance before relaunching.

## Retain and clean up

Keep enough complete checkpoints for the declared recovery window, plus the
launch source, final output, and named milestones. Separate temporary recovery
state from durable artifacts where the platform allows.

Before cleanup, list the exact deletion candidates and get explicit confirmation.
Cleanup never removes the only known-good recovery point.

## Close

Verify the terminal job state, final metrics, final checkpoint or output
integrity, tracker state, retention coverage, and that temporary monitoring is
cleaned up. Publish a short run summary to the project's durable record.
