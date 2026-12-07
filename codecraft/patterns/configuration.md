# Configuration

## Tunables are config, invariants are constants

Ask: does this vary per deployment? Yes: a schema-validated config field. No (protocol constant, external spec, security bound): a constant, deliberately unexposed. A `DEFAULT_*` constant or a test-only setter is a hardcoded tunable with a nicer name.

```
Config = schema({ timeoutMs: int().min(0).default(30_000) })
```

The default lives in the schema, once, beside its validation.

Smell: `const DEFAULT_TIMEOUT` read by runtime code; `setTimeoutForTests()`; a config field with no schema.
Check: every runtime constant is a spec or security value, or has a config field.

## Fail loud at load

Validate self-contained config at load. Otherwise fail at the first point the referent can be resolved. A missing plugin, handler, route, or preset is an error naming the missing id. A preset that names a nonexistent plugin fails at mount, not at the first request with an unrelated error.

Smell: `registry.get(id)?.apply()`; `if handler:` on a configured name; a warning where an error belongs.
Check: reference a missing id; the load fails with that id in the message.

## Explicit value or defer

A public default, operation set, or format needs a current consumer or prior art. Without that, require an explicit value or leave the option out. Configurability alone justifies nothing.

Smell: a default chosen because something had to be there; a public option with zero call sites.
Check: grep each new option for a setter outside tests; zero hits means remove it.
