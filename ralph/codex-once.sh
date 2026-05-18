#!/bin/bash

commits=$(git log -n 5 --format="%H%n%ad%n%B---" --date=short 2>/dev/null || echo "No commits found")
prompt=$(cat ralph/prompt.md)

codex -a on-request \
  "Previous commits: $commits $prompt"
