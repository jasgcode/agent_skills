#!/usr/bin/env bash
# Sync ~/agent_skills into every harness skills dir that exists.
# Idempotent: adds links for new skills, prunes links whose source is gone or
# that SRC/.sync-exclude rules out for that harness.
# Only ever touches symlinks that point back into SRC — real dirs (e.g. Codex's
# .system) and links to anywhere else are left alone.
set -euo pipefail

SRC="${AGENT_SKILLS_DIR:-$HOME/agent_skills}"
EXCLUDE_FILE="$SRC/.sync-exclude"
TARGETS=(
  "$HOME/.claude/skills"
  "$HOME/.codex/skills"
  "$HOME/.cursor/skills"
  "$HOME/.gemini/config/plugins/agent-skills/skills"
)

DRY=0
[[ "${1:-}" == "--dry-run" || "${1:-}" == "-n" ]] && DRY=1
run() { if (( DRY )); then echo "would: $*"; else "$@"; fi; }

[[ -d "$SRC" ]] || { echo "sync-skills: no such dir: $SRC" >&2; exit 1; }

# excluded HARNESS SKILL: true if a "<harness> <glob>" rule in EXCLUDE_FILE matches.
excluded() {
  [[ -f "$EXCLUDE_FILE" ]] || return 1
  local harness glob
  while read -r harness glob || [[ -n "$harness" ]]; do
    [[ -z "$harness" || "$harness" == \#* ]] && continue
    # $glob unquoted on purpose: [[ == ]] then does glob matching.
    [[ "$harness" == "$1" && "$2" == $glob ]] && return 0
  done < "$EXCLUDE_FILE"
  return 1
}

# Skill names = immediate subdirs of SRC containing a SKILL.md.
skills=()
for d in "$SRC"/*/; do
  [[ -f "$d/SKILL.md" ]] && skills+=("$(basename "$d")")
done

for target in "${TARGETS[@]}"; do
  # Only sync harnesses that are actually installed (parent dir exists).
  [[ -d "$(dirname "$target")" ]] || continue
  [[ -d "$target" ]] || run mkdir -p "$target"
  harness="$(basename "$(dirname "$target")")"; harness="${harness#.}"

  for name in "${skills[@]}"; do
    excluded "$harness" "$name" && continue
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

  # Prune: our links whose source no longer qualifies as a skill, or is excluded here.
  for link in "$target"/*; do
    [[ -L "$link" ]] || continue
    tgt="$(readlink "$link")"
    case "$tgt" in "$SRC"/*) ;; *) continue ;; esac
    if [[ -f "$tgt/SKILL.md" ]] && ! excluded "$harness" "$(basename "$tgt")"; then continue; fi
    run rm "$link"; echo "pruned   $link"
  done
done
