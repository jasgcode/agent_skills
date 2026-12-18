---
name: create-verification-skill
description: "Generate a project-local verification skill that drives your app the way a user does — any language, framework, or platform. Use for /create-verification-skill, \"make a control skill for this repo\", or when a project has no scripted way to prove UI/CLI/service behavior."
disable-model-invocation: true
---

Inspect the repo and establish a working baseline. Follow the [generation procedure](GUIDE.md) to build a project-local verify skill and [feature map](references/feature-map-example/README.md).

Document isolated launch, readiness, read-only diagnostics, real controls, observable effects and teardown. Run one mapped journey end to end. Verify side effects, including dry-run behavior. Clean up only your own resources after each attempt. Confirm evidence survives. Report untested assumptions and offer maintenance. An unexecuted skill is a draft.
