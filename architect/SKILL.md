---
name: architect
description: "Sketch types, signatures, and module structure before code, then stay in the loop while implementation fills in. Use for /architect, 'architect this', 'design this', or non-trivial work where jumping to code would lock in the wrong shape."
disable-model-invocation: true
---

Design the caller’s usage first. Follow the [phases](GUIDE.md) to trace existing systems with how and investigate changed ownership with why. Compare at least two structurally different sketches using the [runner](references/runner-prompt.md) and [red flags](references/design-red-flags.md).

Derive signatures, types and boundaries. Record the [rationale](references/rationale-template.md). Pause for design approval only when requested. Implement within scope, surfacing deviations. Repeated workarounds of the same shape call for redesign using the new constraints.
