---
name: blast-radius
description: "Find what a change could break somewhere else before it ships, beyond the diff, and prove the one fact it's safe because of by running real code instead of writing it up. Use for 'blast radius of X', 'what could this break', or reviewing a small diff you don't trust."
disable-model-invocation: true
---

Identify the behavior change and the fact that makes it safe. Trace indirect consumers, timing, pinned dependencies and patches. Follow the [risk and proof procedure](GUIDE.md).

Try to falsify that fact with real code. Show the check and result. Label unexecuted claims unproven. Report confirmed risks with locations, likelihood, impact and reproduction. Separate cleared concerns and recommend the cheapest pre-merge check. Strip private data.
