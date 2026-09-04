# Boundaries

Where data or control crosses a package, process, or wire.

## Request → Spec

Split what the caller asked (Request, optional fields) from what will run (Spec, resolved). One named `resolve(request) -> Spec` in the owning module does all defaulting. Executors take Specs only. With `?? default` scattered inside `run()`, the effective value depends on which path ran and no single place says what a call does.

```
resolve(req) -> Spec: Spec(cwd=req.cwd or root, timeout=req.timeout or cfg.timeout, env=scrub(req.env))
run(spec): ...
```

Smell: `options.timeout ?? 30_000` in an executor; two call sites defaulting one field differently.
Check: grep executors for `??`, `or default`, `.get(k, v)` on request fields.

## Validate at the edge, trust inside

List the places data enters from outside the type system and validate at exactly those: parser/config, queues, model or tool JSON, files, workers, child processes, wire. Past the parse, `Record<string, unknown>` and `dict[str, Any]` do not appear. Re-validating inside typed code doubles the code, drifts from the real check, and hides which one is authoritative.

TS: schema library, inferred type, no `as`. Python: Pydantic or msgspec at the edge, dataclasses inside. Go: decode into a struct with `Validate()`. Rust: serde plus `TryFrom` into the domain type.

Smell: runtime type checks on a typed parameter; hostile-input tests for an internal function; an edge with no parse step.
Check: each listed edge has a parse function and a rejected-input test.

## Branded ids

An id that crosses a boundary is its own nominal type. `sessionId` passed as `agentId` should fail to compile, not fail silently in the wrong session.

TS `Branded<string,'SessionId'>`; Python `NewType`; Go `type SessionID string`; Rust `struct SessionId(String)`. Mint only where the value is created or parsed.

Smell: two adjacent `string` parameters named `*Id`.
Check: the type checker rejects a swap.

## Closed unions end in unreachable

Decide per union: closed (all variants known here) or open (extended elsewhere). A switch on a closed union ends in `assertNever` / `assert_never` / a `match` without `_`. A switch on an open union falls through a documented default. Adding a variant then fails every closed switch at compile time.

Smell: `default:` on a closed union; a throwing default on an open one.
Check: add a variant, compile.

## Symmetry

Parallel values get parallel names, shapes, and handling. Unexplained asymmetry means a missed extraction or a hidden special case.

Smell: `stdoutLimit` beside `maxStderrBytes`; one adapter handling abort while its twin ignores it.
