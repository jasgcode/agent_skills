# Review checklist

Every smell, flat. Each hit is fixed or named with a reason.

[Results and errors](../patterns/results-and-errors.md)
- `ok: bool` or an Error subclass that drops an independent fact
- a method documented as "may throw or return an error result"
- bare `catch {}`, or a silent catch around several statements
- a dispatcher with no per-listener catch
- a size limit applied before wrapping or serialization

[Boundaries](../patterns/boundaries.md)
- `?? default` / `.get(k, v)` on a request field inside an executor
- runtime type checks on a typed parameter
- an edge (config, queue, model JSON, file, worker, process, wire) with no parse step
- two adjacent `string` parameters named `*Id`
- `default:` on a closed union; a throwing default on an open one
- parallel values with asymmetric names or handling

[Configuration](../patterns/configuration.md)
- `DEFAULT_*` read by runtime code; a test-only setter for a tunable
- a config field absent from the schema
- `registry.get(id)?.apply()` or `if handler:` on a configured name
- a public default or option with no consumer

[State and events](../patterns/state-and-events.md)
- a request or view built from state the log lacks
- an emit before its persist call
- `projection ?? {}`
- a shared `idle`/`running` signal used as "my request finished"
- a migration for a format never shipped

[Lifecycle](../patterns/lifecycle.md)
- `register()` returning nothing; a global map written on import
- sync `dispose()` over async children; kill without await; listeners closed after kill
- several booleans plus a promise describing one operation
- `helper(ctx)` where `helper(session)` would do
- `spawn(cmd, {env: process.env})`; a predictable temp path
- recursive delete on a path that may be a link

[Enforcement](../patterns/enforcement.md)
- a capability hidden from a schema but still executable
- security policy as reorderable middleware
- a denial test through a wrapper instead of the executor
- a public service method with one internal caller

Architecture
- a Definition importing a Provider; a seam with one role ([seams](../architecture/capability-seams.md))
- a durable event carrying a live object; an undocumented dispatch mode ([events](../architecture/event-domains.md))
- a parent-scope pointer consulted during lookup ([scopes](../architecture/scoped-registration.md))
- a timeout or permission check inside a tool body ([pipeline](../architecture/execution-pipeline.md))
- "turn" meaning one request ([loop](../architecture/agent-loop.md))
- a second entrypoint; a hand-mounted demo ([composition](../architecture/composition.md))

Practice
- a non-trivial change with no decision record ([documentation](documentation.md))
- a convention with no rationale link or gate ([conventions](conventions.md))
- a new registry without a disposal test; a product-visible plugin without a real-composition test ([testing](testing.md))
- a comment narrating history or restating code
