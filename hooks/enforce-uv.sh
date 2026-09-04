#!/usr/bin/env bash
# PreToolUse/Bash hook: block non-uv Python package + environment commands.
# Emits a deny decision naming the uv equivalent so the model retries correctly.
#
# Matches only in COMMAND POSITION (start of a pipeline segment), so text that
# merely mentions pip — `grep -r pip install .`, `git commit -m "pip notes"` —
# passes through untouched.
set -uo pipefail

cmd=$(jq -r '.tool_input.command // empty' 2>/dev/null) || exit 0
[ -n "$cmd" ] || exit 0

case "$cmd" in *'#'*uv-ok*) exit 0 ;; esac   # escape hatch: append `# uv-ok`

deny() {
  jq -n --arg r "$1" '{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:$r}}'
  exit 0
}

# Split on command separators so each segment starts where a command would.
# tr, not sed: BSD sed reads \n in a bracket class as a literal 'n' and mangles
# every word containing one, and won't emit \n as a replacement either.
segments=$(printf '%s' "$cmd" | tr ';|()&`' '\n\n\n\n\n\n')

while IFS= read -r seg; do
  # Strip leading noise: whitespace, env assignments, and common wrappers.
  seg=$(printf '%s' "$seg" | sed -E 's/^[[:space:]]+//')
  while printf '%s' "$seg" | grep -qE '^([A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*|sudo|time|nohup|command|exec|xargs|env)[[:space:]]+'; do
    seg=$(printf '%s' "$seg" | sed -E 's/^([A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*|sudo|time|nohup|command|exec|xargs|env)[[:space:]]+//')
  done
  # Drop any leading path so /usr/bin/pip and .venv/bin/pip are still caught.
  bare=$(printf '%s' "$seg" | sed -E 's|^[^[:space:]]*/||')

  case "$bare" in uv|uv\ *|uvx|uvx\ *) continue ;; esac

  if printf '%s' "$bare" | grep -qE '^pip[0-9.]*[[:space:]]+install([[:space:]]|$)'; then
    deny 'Blocked: use uv instead of pip. `uv add <pkg>` in a project, `uv pip install <pkg>` for a loose venv, `uv pip install -r requirements.txt` for a requirements file. Append `# uv-ok` to the command to override.'
  fi
  if printf '%s' "$bare" | grep -qE '^pip[0-9.]*[[:space:]]+(uninstall|freeze)([[:space:]]|$)'; then
    deny 'Blocked: use uv instead of pip. `uv remove <pkg>` to uninstall, `uv pip freeze` to list. Append `# uv-ok` to override.'
  fi
  if printf '%s' "$bare" | grep -qE '^python[0-9.]*[[:space:]]+(-[^[:space:]]+[[:space:]]+)*-m[[:space:]]+pip([[:space:]]|$)'; then
    deny 'Blocked: `python -m pip` bypasses uv. Use `uv add <pkg>` or `uv pip install <pkg>`. Append `# uv-ok` to override.'
  fi
  if printf '%s' "$bare" | grep -qE '^(python[0-9.]*[[:space:]]+(-[^[:space:]]+[[:space:]]+)*-m[[:space:]]+venv|virtualenv)([[:space:]]|$)'; then
    deny 'Blocked: create environments with `uv venv` (or let `uv run` / `uv sync` manage .venv). Append `# uv-ok` to override.'
  fi
  if printf '%s' "$bare" | grep -qE '^poetry[[:space:]]+(add|install|remove|lock|run|init|shell)([[:space:]]|$)'; then
    deny 'Blocked: use uv instead of poetry — `uv add` / `uv remove` / `uv lock` / `uv run` / `uv init`. If this project genuinely uses poetry (committed poetry.lock), append `# uv-ok`.'
  fi
  if printf '%s' "$bare" | grep -qE '^(pipenv[[:space:]]+(install|shell)|pdm[[:space:]]+(add|install|init)|pipx[[:space:]]+(install|run))([[:space:]]|$)'; then
    deny 'Blocked: use uv — `uv add` for dependencies, `uvx <tool>` for one-off CLI runs. Append `# uv-ok` to override.'
  fi
  if printf '%s' "$bare" | grep -qE '^(conda|mamba|micromamba)[[:space:]]+(install|create)([[:space:]]|$)'; then
    deny 'Blocked: use `uv venv` + `uv add`, and `uv python install <version>` for interpreters. If this project requires conda (environment.yml), append `# uv-ok`.'
  fi
done <<< "$segments"

exit 0
