---
name: tdd
description: "Use only when the user explicitly asks for TDD, a failing test, or a regression test, OR when the bug has an obvious cheap local test target. Skip when the test path is unclear, expensive, integration-heavy, or not requested."
disable-model-invocation: true
---

Reproduce the smallest observable failure. Write a focused test of intended behavior and run it before editing production code. Confirm it fails for the right reason. Freeze it in a separate commit when authorized, otherwise stage it.

Make the smallest fix. Verify the frozen test stayed unchanged, rerun it and check adjacent behavior. Report before and after evidence.

For expensive, flaky or impractical setups use the [fallback procedure](GUIDE.md). Explain the limitation first and choose the closest executable check. Never weaken assertions.
