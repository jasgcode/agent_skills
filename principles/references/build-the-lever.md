# Build the Lever

Build a reusable tool when repetition, error risk, or reproducibility justifies it. Reuse an existing command when it provides equivalent results or evidence.

**Why:** Two payoffs. Throughput: a codemod, generator, or script does the work the same way every time and reruns for free. Confidence: the tool is one artifact a reviewer can read and rerun to check the work. Hand-done changes can only be re-verified by redoing them. A deterministic script turns "trust me" into "run this".

**Pattern:** Compare the cost of direct work with the cost and reliability of automation. Choose the smallest approach that completes the task and makes its result checkable.

- When building an automation, use a representative unit to establish the expected result, then compare the tool's output against it. Make the tool safe to rerun.
- Codemod or script for edits, generator for repetitive files, a dump-to-sqlite query for analysis, a rerunnable check for verification.
- A deterministic lever beats fan-out. If the tool can process every unit in one pass, run it yourself; don't fan out delegates to hand-apply what a script can do.
- Give subagents clear scope and verification criteria in their prompts. Use a shared instruction file only when repeated delegation warrants it, and keep that file outside their write scope.
- An existing command or direct inspection can be sufficient. Applying this principle does not require adding a file.
- Commit the lever when the work outlives the session, so the next run reruns it instead of redoing it.

**Balance:** A one-off can justify a script when it materially improves verification. Per the [Laziness Protocol](laziness-protocol.md), keep the tool proportional to the task.

Distinct from [Encode Lessons in Structure](encode-lessons-in-structure.md), which makes a recurring instruction a durable guardrail. This is throughput and reviewability on the work in front of you. For scripting the verification itself, see [Prove It Works](prove-it-works.md).
