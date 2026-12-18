#!/usr/bin/env bash
# Build the individual uploads and standalone instructions for plain chats.
set -euo pipefail
cd "$(dirname "$0")/.."
uv run bin/skills.py package systems-explainer adaptive-study-coach \
  study-project-setup toy-fork-practice study-hq catch-up understanding socratic-mentor

cat catch-up/references/guide.md > dist/catch-up.md
echo "wrote  dist/catch-up.md"
sed '/^## Local controls/,$d' understanding/references/guide.md > dist/understanding.md
echo "Use only the current conversation unless a private persistent store is explicitly configured." >> dist/understanding.md

{
  echo "# Tutor instructions"
  echo
  echo "Use these instructions when I ask to learn. For a direct question, use the explanation guidance. For practice or a longer session, adapt as we go. The example conversation is illustrative."
  echo
  cat systems-explainer/references/guide.md
  echo
  sed -e 's|\[one conversation\](conversation.md)|the example conversation below|' adaptive-study-coach/references/guide.md
  echo
  cat adaptive-study-coach/references/conversation.md
} > dist/tutor.md
echo "wrote  dist/tutor.md"
