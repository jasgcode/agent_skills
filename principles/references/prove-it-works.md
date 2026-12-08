# Prove It Works

Verify every task output by checking the real thing directly. Do not infer from proxies, self-reports, or "it compiles."

**Why:** Unverified work has unknown correctness. Indirect verification (file mtimes, output freshness, agent self-reports, cached screenshots) feels cheaper than direct observation. Acting on a wrong inference costs far more than checking the source.

**Pattern:** After completing any task, ask: "how do I prove this actually works?"

Check the real thing, not a proxy:
- Check process liveness directly, not indirectly through derived state
- Read the actual value, not a cached or derived representation
- When verification fails, suspect the observation method before suspecting the system

Choose verification based on what changed:
- Use the smallest check that demonstrates the changed behavior, preferably through existing tests.
- Inspect the actual diff or rendered artifact for documentation and presentation changes.
- Exercise the full communication path when the change affects integration behavior and the environment permits it. If it cannot be exercised, report the limitation and the closest useful evidence.
- Complete required project checks. Once they pass, broaden or repeat testing only for failures, new changes, or unresolved risks.

Delegation: trust artifacts, not self-reports.
When verifying delegated work, inspect the actual output artifact (git diff, file contents, runtime behavior), not the delegate's summary. Agents report what they intended, not always what happened.

## Freeze the test before the implementation

When a test is the spec for new work, commit it on its own first and confirm it fails for the intended reason. The implementation then leaves it untouched, which a machine can check: `git diff <test-commit> -- <test paths>` is empty at the end. A test the implementer may rewrite is a proxy for the spec, not the spec. When the test itself turns out wrong, fix it in its own commit with the reason, never inside the implementation.

## Script the check when you can

Reuse an existing test or command when it supplies the evidence. Write a deterministic script when repeatability or error risk justifies it, and run it. A new verification file is optional; the evidence is what matters.

Keep the artifact visible for the human. Commit it only for large or complex work where the trail has to be auditable later, like a big port or migration (the **show-me-your-work** skill). Most work just needs it visible, not committed.
