# Guarded execution pipeline

A tool or action executor that gets policy, approval, sandboxing, timeouts, normalization, and rendering without knowing about any of them.

```
call logged (durable, before execution) → pending UI card
→ PRE waterfall      hooks, permission, sandbox → allow | deny | ask
    ask → one-shot approval; absent or unanswerable → deny
→ GUARDS             monotonic: deny or abstain, position protected
→ AROUND waterfall   timeout, retry, metrics
→ body               may emit tool-owned durable events; fs mutations pass a write-intent gate
→ POST waterfall     accept, block, replace, add context
→ normalize          any throw from any phase → isError on a lossless snapshot
→ finalizeContent    definition-owned, sync, content-only
→ result notification (frozen) → result logged (the model-facing outcome) → completed UI card
→ batch settled      deferred contexts injected after all results
```

Rules:

- Reorderable policy is middleware; policy that must hold its place is a guard.
- Approval resolves before guards; guards still run after an allow.
- A denial skips the body but still passes POST and normalize, so the model sees one result shape for every path.
- Normalize once, at the registry's outer edge. Consumers see no raw pipeline exception.
- Finalization is last, sync, and touches content only.
- UI cards derive from logged events plus persisted result metadata. Design the card with the tool.
- Composite calls (a "run code" transport fanning into sub-calls) send each sub-call through the same phases with the parent token.

Smell: a timeout inside a tool body; a permission check only in a hook a plugin can unregister; per-tool try/catch formatting its own error; UI rendering from the in-memory return.
Check: deny through the executor per policy; a throwing pre-hook, body, and post-hook yield the same `isError` shape; reorder two middleware and the guard outcome is unchanged.
