#!/usr/bin/env bash
# Sync ~/agent_skills into every harness skills dir that exists.
# Idempotent: adds links for new skills, prunes links whose source is gone.
# Only ever touches symlinks that point back into SRC — real dirs (e.g. Codex's
# .system) and links to anywhere else are left alone.
set -euo pipefail

SRC="${AGENT_SKILLS_DIR:-$HOME/agent_skills}"
TARGETS=(
  "$HOME/.claude/skills"
  "$HOME/.codex/skills"
  "$HOME/.cursor/skills"
)

DRY=0
[[ "${1:-}" == "--dry-run" || "${1:-}" == "-n" ]] && DRY=1
run() { if (( DRY )); then echo "would: $*"; else "$@"; fi; }

[[ -d "$SRC" ]] || { echo "sync-skills: no such dir: $SRC" >&2; exit 1; }

# Skill names = immediate subdirs of SRC containing a SKILL.md.
skills=()
for d in "$SRC"/*/; do
  [[ -f "$d/SKILL.md" ]] && skills+=("$(basename "$d")")
done

for target in "${TARGETS[@]}"; do
  # Only sync harnesses that are actually installed (parent dir exists).
  [[ -d "$(dirname "$target")" ]] || continue
  [[ -d "$target" ]] || run mkdir -p "$target"

  for name in "${skills[@]}"; do
    link="$target/$name"
    want="$SRC/$name"
    if [[ -L "$link" ]]; then
      [[ "$(readlink "$link")" == "$want" ]] && continue
      # Repoint only if the existing link already belongs to us.
      case "$(readlink "$link")" in
        "$SRC"/*) run ln -sfn "$want" "$link"; echo "repointed $link" ;;
        *) echo "skip (foreign symlink): $link -> $(readlink "$link")" >&2 ;;
      esac
    elif [[ -e "$link" ]]; then
      echo "skip (not a symlink): $link" >&2
    else
      run ln -s "$want" "$link"; echo "linked   $link"
    fi
  done

  # Prune: our links whose source no longer qualifies as a skill.
  for link in "$target"/*; do
    [[ -L "$link" ]] || continue
    tgt="$(readlink "$link")"
    case "$tgt" in "$SRC"/*) ;; *) continue ;; esac
    [[ -f "$tgt/SKILL.md" ]] && continue
    run rm "$link"; echo "pruned   $link"
  done
done
