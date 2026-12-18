---
name: why
description: "Investigate design rationale, regressions, postmortems, or data-backed thresholds. Start with code history and linked evidence; expand to relevant sources when gaps remain. Use how for runtime behavior."
disable-model-invocation: true
---

Anchor the question in specific lines. Trace blame through renames to introducing commits, PRs and decisions. Follow the [investigation workflow](GUIDE.md). Expand only for unresolved questions using the [source index](references/source-playbook.md), [investigator](references/investigator-prompt.md) and [incident checks](references/sources/incident-postmortem.md) for defensive code.

Apply the [confidence framework](references/epistemics.md) and [synthesis format](references/synthesizer-prompt.md). Cite claims directly. Separate documented intent, later explanations, inference and unknowns. Surface contradictions and missing access. Current behavior alone cannot establish historical intent.
