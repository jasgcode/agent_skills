---
name: how
description: "Use for \"how does X work\", code walkthroughs before changing something, and placement / ownership / layering questions (\"where should this live\", \"which package owns this\", \"is this the right layer\"). Explains subsystem architecture, runtime flow, onboarding mental models. Can critique architecture. Use why for motivation."
disable-model-invocation: true
---

Trace a concrete input from entry through decisions and state changes to output. Cite decisive files and functions. Explain ownership, surprises and where to change behavior.

Handle narrow questions [directly](references/explainer-prompt.md). For complex systems follow the [workflow](GUIDE.md) and verify [explorers’](references/explorer-prompt.md) findings. Critique only when requested, after explaining the system. Use the [critic prompt](references/critic-prompt.md) and [rubric](references/critique-rubric.md). Judge recommendations against actual constraints.
