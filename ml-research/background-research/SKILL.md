---
name: background-research
description: Research internal context and external prior work before a design, decision, or experiment. Use when the user needs a cited evidence brief, contradiction check, or ranked hypotheses for what to test next.
---

# Background research

Use this skill to turn prior work into decision-ready evidence. Keep the research
proportional to the decision and end with concrete conclusions, open questions,
or experiments.

## Frame the question

Before searching, identify:

- The decision or uncertainty the research should resolve.
- The target context, including relevant scale, users, environment, and
  constraints.
- What evidence would change the decision.
- A stop rule for the research pass.

If the request is underspecified, infer low-risk details from the available
context. Ask the user only when different interpretations would lead to
materially different work.

## Choose an effort level

State the effort level in the result.

- `low` (3-7 minutes): inspect the supplied context and obvious primary sources.
  Use for narrow follow-ups or well-scoped questions.
- `medium` (10-15 minutes): default. Search internal context when available,
  targeted external sources, and at least one source or query that could
  contradict the leading view.
- `high` (30-60 minutes): use for expensive experiments, architecture or data
  decisions, safety-sensitive choices, or public claims. Broaden provenance,
  record queries and rejected sources, and use independent research tracks when
  delegation is available and authorized.

Stop when additional sources no longer change the findings, confidence, or
ranked next actions. Effort changes breadth, not the standard for evidence.

## Search strategy

Use the sources that fit the question. A useful default order is:

1. The current request, supplied files, and linked artifacts.
2. Internal project evidence such as code, documentation, decisions, issues,
   pull requests, experiment records, reports, and version history.
3. Primary external sources such as papers, official documentation, standards,
   datasets, and maintained source code.
4. Implementations, benchmarks, replications, and documented negative results.
5. Secondary sources for orientation or synthesis when primary sources do not
   answer the question directly.

Do not force an internal search when no project context is available. For
medium and high effort, include an adversarial query or contradiction pass.
Follow citations backward or forward when a central claim depends on a weak,
old, or indirect source.

## Handle evidence

- Keep raw sources as ground truth. Treat the brief as an interpretation that
  may need revision.
- Prefer primary sources and record versions or dates when they affect the
  conclusion.
- Grade evidence claim by claim. A prestigious source can still be a poor match
  for the target context.
- Judge directness using the variables that matter to the question, such as
  scale, population, hardware, data, objective, evaluation method, operating
  environment, or implementation constraints.
- Separate sourced facts, calculations, and inference.
- Record contradictions and negative results instead of smoothing them away.
- Record a meaningful "not found" when a reasonable search should have found
  evidence but did not.
- Cite the source nearest to each claim it supports.

## Turn findings into action

Build a compact evidence map around the claims that affect the decision. For
each important claim, capture:

- Supporting evidence.
- Contradictions or limitations.
- Directness to the target context.
- Confidence and why.
- The decision or experiment the claim informs.

When experiments are appropriate, rank candidates by expected information gain
relative to cost and risk. Each candidate should include:

- A falsifiable hypothesis.
- The smallest experiment that could change the decision.
- A baseline or control.
- A primary metric and expected direction.
- A clear falsifier or stop condition.
- Cost, risk, and prerequisites.
- Supporting sources.

Use confidence labels such as `exploratory`, `replicated`, or `stable` only when
the evidence supports them. Otherwise describe the uncertainty directly.

## Design research

For a design proposal, focus the brief on inputs to the design rather than
implementation steps. Include relevant existing code or systems, related
designs, reusable components, prior art for the same category of system, and
the tradeoffs that remain unresolved. Skip external prior art for a narrow
internal change when it would not affect the design.

## Output

Return the brief inline unless the user or parent workflow requires a saved
artifact. Adapt the sections to the task rather than filling empty headings.

```md
## Background research brief

- Effort:
- Question:
- Target context:
- Stop rule:

### Decision summary

### Internal context

### External prior work

### Contradictions and failed leads

### Evidence map

#### Claim: <decision-relevant claim>
- Support:
- Contradictions or limitations:
- Directness:
- Confidence:
- Action:

### Recommended next experiments

#### 1. <hypothesis>
- Minimum experiment:
- Baseline or control:
- Primary metric:
- Expected signal:
- Falsifier or stop condition:
- Cost and risk:
- Sources:

### Source ledger
| Source | Type | Version or date | Claim used for | Confidence | Notes |
|---|---|---|---|---|---|

### Open questions
```

Use tables for compact source metadata. Use prose for claims, caveats, and
hypotheses when a table would make them hard to read.

## Avoid

- Long summaries of every source when claim-level evidence is enough.
- Recommendations that require rereading the full source set to understand.
- Treating search-result snippets, uncited claims, or transient conversation as
  strong evidence.
- Producing experiments without a baseline, success signal, or falsifier.
- Continuing to search after the stop rule has been met.
