---
name: typescript-best-practices
description: TypeScript best practices. Use when reading or editing any .ts or .tsx file.
paths: ["**/*.ts", "**/*.tsx"]
disable-model-invocation: true
---

Apply the **type-system-discipline** principle first. Choose the simplest type that makes operations total. Model variants with discriminated unions and exhaustive `never` checks. Brand validated identifiers.

Parse `unknown` inputs at boundaries with existing schemas. Derive domain types. Prefer narrowing and `satisfies` over casts. Verify every guard. Use object arguments outside hot paths.

Use structured diagnostics and real tests. Exercise UI changes in a running build. Consult the [rule table](GUIDE.md) and [examples](references/patterns.md) for edge cases.
