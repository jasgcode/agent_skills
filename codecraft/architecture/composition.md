# Composition

## No privileged core

The model adapter, tool registry, session log, and loop are plugins mounted beside the others, replaceable from config. Extension means mounting a plugin. Every plugin then follows the same rules ([lifecycle.md](../patterns/lifecycle.md), [capability-seams.md](capability-seams.md)).

## Ordered layers

A running system is a plugin tree composed at boot from layers:

- Profile: a named composition. Lists bundles, holds out-of-tree plugins, keeps the user's patch file. Shipped profiles are templates.
- Bundle: config rows plus the code they mount. Whatever it inserts stays patchable above.
- Patch: the user's overrides, last.

The loader checks that every plugin a config names is a declared dependency of its manifest, so a typo fails at load.

## One launcher

Every application starts at the one CLI with a named profile. Custom composition is a profile plus patch files, not another executable. Vendored CLIs, build and test executables, in-process mounting, and previews are classed as non-launchers, and a gate rejects a new path around the launcher. Two entrypoints means two boot sequences that drift. SDKs in other languages launch the same CLI with a profile.

## One export form per plugin kind

A class plugin default-exports the class. A function plugin named-exports `name`/`inject`/`Config`/`apply` with no default. A loader that sees both silently drops one.

Smell: a demo mounting plugins by hand; a second `main`; a core package nothing can replace; `if (process.env.X)` inside a plugin where a layer should differ.
Check: a loader smoke asserting `'default' in module === false` for function plugins, proven red by introducing the regression.
