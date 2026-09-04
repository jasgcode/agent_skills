# Python: always use uv

Use [uv](https://docs.astral.sh/uv/) for every Python operation. Never invoke `pip`,
`pip3`, `python -m pip`, `python -m venv`, `virtualenv`, `pipx`, `poetry`, `pdm`, or
`conda` directly, and never install packages into the system interpreter.

## Command mapping

| Instead of | Use |
| --- | --- |
| `pip install X` | `uv add X` (in a project) or `uv pip install X` (loose venv) |
| `pip install -r requirements.txt` | `uv pip install -r requirements.txt` |
| `pip uninstall X` | `uv remove X` |
| `pip freeze` | `uv pip freeze` |
| `python -m venv .venv` | `uv venv` |
| `python script.py` | `uv run script.py` |
| `pytest` / `ruff` / `mypy` | `uv run pytest` / `uv run ruff` / `uv run mypy` |
| `pipx run X` / one-off CLI | `uvx X` |
| `poetry init` / `pdm init` | `uv init` |
| `poetry lock` / `pip-compile` | `uv lock` / `uv pip compile` |
| installing a Python version | `uv python install 3.13` |

## Rules

- Run project code with `uv run` so the environment is resolved and synced first.
  Do not manually `source .venv/bin/activate` before running things.
- New projects: `uv init`, then `uv add` dependencies. Commit both `pyproject.toml`
  and `uv.lock`.
- Dev-only dependencies go in a group: `uv add --dev pytest`.
- Keep dependencies in `pyproject.toml`. Do not hand-edit `uv.lock` — regenerate it
  with `uv lock`.
- Single-file scripts: use PEP 723 inline metadata (`uv add --script foo.py requests`)
  and run with `uv run foo.py`, rather than creating a venv for one file.
- Pin the interpreter with `.python-version` / `requires-python` and let uv fetch it.
- If `uv` is genuinely unavailable in the environment, say so before falling back to
  another tool rather than silently using `pip`.

## Exceptions

Follow the repo instead of this file when a project has its own pinned toolchain
(a committed `poetry.lock`, a Conda `environment.yml`, a Bazel/Nix Python setup, or
CI that invokes something else). Don't migrate a project off its existing tool
without being asked.

## Enforcement (Claude Code)

A `PreToolUse` Bash hook (`~/agent_skills/hooks/enforce-uv.sh`, registered in
`~/.claude/settings.json`) denies `pip install`, `python -m pip`, `python -m venv`,
`virtualenv`, `poetry`, `pipenv`, `pdm`, `pipx`, and `conda install/create` when they
appear in command position. It ignores text that merely mentions them, so
`grep -r "pip install" .` is fine.

To run one of those deliberately — an exception project, or reproducing a bug —
append `# uv-ok` to the command:

    pip install -e . # uv-ok

Codex has no equivalent hook; there this file is the whole policy.

# Web/JS: always use bun or pnpm

For any JavaScript/TypeScript/web work — frontend builds, Node services, package
scripts, and one-off CLI tools from npm — prefer [bun](https://bun.sh) or
[pnpm](https://pnpm.io). Do not invoke `npm`, `npx`, `yarn`, or `yarn dlx` by
default.

## Command mapping

| Instead of | Use |
| --- | --- |
| `npm install` | `bun install` (or `pnpm install`) |
| `npm install X` | `bun add X` / `bun add -d X` (or `pnpm add X`) |
| `npm run X` | `bun run X` (or `pnpm X`) |
| `npm exec X` / `npx X` | `bunx X` (or `pnpm dlx X`) |
| `npm init` | `bun init` (or `pnpm init`) |
| `yarn` / `yarn add X` | `bun add X` / `pnpm add X` |
| `yarn dlx X` | `bunx X` / `pnpm dlx X` |

Note: the pnpm one-off runner is `pnpm dlx` (there is no `pnpmx` binary); `bunx`
is bun's equivalent of `npx`. If a project is already wired to one manager, stay
consistent with it rather than mixing the two.

## Rules

- Default to **bun** for speed and its built-in test/bundle/run. Reach for
  **pnpm** when a repo already uses pnpm (lockfile present) or needs its stricter
  isolated-content-addressable store.
- Run project scripts via `bun run <script>` / `pnpm <script>` rather than calling
  the underlying binary directly.
- For one-off tools (e.g. `create-vite`, `tailwindcss init`), use `bunx <tool>` /
  `pnpm dlx <tool>`, not `npx`.
- If neither bun nor pnpm is installed in the environment, say so before falling
  back to `npm`/`npx` — don't silently use them.

## Exceptions

Follow the repo instead of this file when a project pins its own toolchain (a
committed `package-lock.json` with npm, a `.yarnrc`/yarn lock, or CI that invokes
`npm`/`yarn`). Don't migrate a project off its existing package manager without
being asked.
