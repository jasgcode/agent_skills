# Claude Code adapter

Preserve the hierarchy from [../source.claude.js](../source.claude.js):

```text
orchestrator  fable, medium
  -> mid-level  opus, medium
       -> dispatcher  haiku, low
            -> dsh-agent-flash  dsh-crew tier flash, effort high
  -> verifier  opus, medium for steps 1/3/5; high for steps 2/4/6
```

The Fable orchestrator plans and integrates. Opus handles bounded reasoning and
implementation. Mechanical leaves pass through the Haiku dispatcher to
`dsh_run_worker` with `tier: flash`, `effort: high`, and
`cwd: /Users/johnny/do`. If dsh-crew is unavailable, stop before edits instead
of using Haiku as the worker.

Use fresh agent contexts with self-contained prompts. Read-only work may
overlap; writers run serially. The independent Opus verifier receives no writer
conversation, does not fix findings, and uses the step-specific reasoning level
above.
