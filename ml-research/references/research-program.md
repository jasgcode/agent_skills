# Research program

Run an open-ended question as a durable sequence of falsifiable experiments that
survives sessions, agents, and handoffs. The experiment contract, rules,
handoff, and close-out live in [`../SKILL.md`](../SKILL.md).

## Start

1. Define the question, success metrics, constraints, budget, and stopping conditions.
2. Establish the current baseline and the exact evidence behind it.
3. Search prior work before expensive experiments ([background-research.md](background-research.md)).
4. Build a ranked hypothesis queue. Each hypothesis predicts an observable result
   and names the smallest experiment that would discriminate it. Rank by expected
   information per unit of cost; the `research-derisk` skill orders by failure risk.
5. Choose the project's existing research record, or create a logbook with the
   user's approval when the work needs one ([record-keeping.md](record-keeping.md)).

Issues, branches, remote jobs, and external reports follow the user's request and
project policy, not this workflow.

## Loop

1. Forage for relevant prior evidence.
2. Pick the uncertainty whose reduction is worth the most.
3. Design the smallest experiment that separates the plausible explanations.
4. Validate the setup on a cheap case before scaling.
5. Run and monitor within the authorized scope ([expensive-runs.md](expensive-runs.md) when costly).
6. Compare against the declared baseline with compatible measurements.
7. Record raw evidence, negative results, anomalies, and uncertainty.
8. Keep, reject, refine, or defer the hypothesis.
9. Update the queue and write down the next decision.

## Evidence

Keep numbers in the system built for them (a tracker, a benchmark table, a
machine-readable artifact) and conclusions and decisions in the narrative record.
Record negative searches and failed experiments so nobody repeats them unknowingly.
Anything left for later (productionizing, cleanup, follow-up runs) is listed in
the close-out as separately authorized work.
