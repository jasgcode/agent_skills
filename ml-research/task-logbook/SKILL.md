---
name: task-logbook
description: Maintain an append-only technical logbook for long-running tasks or research, and publish concise decision-relevant summaries to the project's tracker when one exists.
---

# Task Logbook

Use a logbook when work spans sessions, costly runs, multiple contributors, or enough experiments that conversational history is unreliable. Do not add one to a small task without a durability need.

## Location and Ownership

Use the repository's established logbook convention. If none exists, ask for or choose a clearly scoped project-local path that does not conflict with user files. State who owns updates and which external tracker, if any, receives summaries.

The event history is append-only. A short status block or index may be updated in place when the format distinguishes it from the event record.

## Initial Record

Capture:

- title, owner, and start date;
- objective and success metrics;
- constraints, budget, and stopping conditions;
- baseline and evidence;
- initial hypothesis queue;
- important artifact and tracker locations.

## Event Entry

Append an entry for launches, results, failures, changes in direction, handoffs, and material external findings. Include only applicable fields:

```markdown
## YYYY-MM-DD HH:MM TZ: Short event

- Question or hypothesis:
- Prediction:
- Source version:
- Command and resolved config:
- Inputs, seed, environment, and hardware:
- Run, output, checkpoint, or artifact IDs:
- Result with units:
- Interpretation:
- Decision:
- Next action and owner:
```

Use exact identifiers and links. Scrub secrets. Distinguish observation, inference, and decision.

## Publication

If the project has an issue, report, ticket, or other coordinating record, publish concise updates when a result changes a decision, work needs a handoff, a costly run changes state, or the task closes. Do not mirror every log line.

A useful published update contains the result, why it matters, the decision or request, and links to the detailed evidence. Follow the communication cadence already agreed for the project; this skill does not impose a platform or schedule.

## Maintenance Rules

- Never rewrite failed or negative results to make the story cleaner.
- Correct mistakes with a later entry that points to the original.
- Record source and configuration identity before interpreting a run.
- Preserve raw evidence in its appropriate system and link to it.
- Keep speculative ideas in the hypothesis queue, not in the findings section.
- Preserve user changes and unrelated working-tree state.

## Closeout

Append a final entry with the answer, baseline versus final result, decisions, reproducibility information, artifact locations, limitations, and remaining work. Update the coordinating tracker if one exists.
