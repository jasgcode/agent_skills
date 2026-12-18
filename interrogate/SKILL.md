---
name: interrogate
description: "Use for \"interrogate\", \"adversarial review\", \"multi-model review\", \"challenge this\", \"stress test this code\", \"find blind spots\", or \"tear this apart\". Multiple LLM reviewers challenge changes from independent angles."
disable-model-invocation: true
---

Follow the [review process](GUIDE.md). Bound the diff and state the intended outcome. Give independent reviewers the same [prompt](references/reviewer-prompt.md), [rubric](references/rubric.md), [quality criteria](references/code-quality-review.md) and evidence. Disclose unavailable models or solo review.

Merge duplicates, retain disagreements and verify claims against the code. Apply [lead judgment](references/lead-judgment.md) to prioritize by impact. Report intent, reviewers, actions, tradeoffs, minor findings, dismissals with reasons and where reviewers agree. A single reproducible finding can outweigh consensus. Return the verdict without applying changes.
