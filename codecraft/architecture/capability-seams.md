# Capability seams

A seam is a swappable capability with three roles. Filesystem, shell, subprocess, model provider, storage, credentials, subagent, search.

| Role | Owns | Shell example |
|---|---|---|
| Definition | The interface, its vocabulary types, its service key. An abstract class or registry so it can carry identity and shared behavior. | `shell`: `ShellExecutor`, `ShellRequest`, `ShellSpec` |
| Provider | One implementation. Several coexist; config picks. | `bash-local`, `bash-sandbox` |
| Consumer | Uses the service by key. Often a model-facing tool. | `tool-bash` |

A seam is complete or it is not a seam. Roles get separate packages when they evolve independently; one package may hold several roles when they are one concern.

The payoff: one provider swap changes the whole product. Filesystem and subprocess providers share one execution world, so pointing them at a remote sandbox moves Bash, PTY, and LSP with them.

## Design the Definition for all consumers

Tool schema, loader, UI, transport, and provider quirks stay in the Consumer or Provider. No single Consumer dictates the contract.

Smell: a service method that exists for one tool's schema; a public method with one internal caller; a Definition importing a UI type.

## Required vs optional services

Required services are declared dependencies, so the plugin waits for them. Optional ones are looked up at use with the absent branch handled. A required service is never defaulted: a silent fallback Provider runs the wrong implementation and reports success.

Smell: `services.get("shell") ?? new LocalShell()` for a required service; an optional lookup with no absent branch.

## Names say the role

`<capability>` for the Definition, `<capability>-<impl>` for a Provider, `tool-<capability>` for a tool Consumer.

Python: ABC or Protocol, registry of providers, consumers typed on the ABC. Go: interface in its own package, implementations beside it, wiring in `main`. Rust: trait object behind a registry.

Check: the Definition imports no Provider; a Provider and a Consumer exist before merge; a real-composition test swaps the Provider and sees the Consumer's behavior change.
