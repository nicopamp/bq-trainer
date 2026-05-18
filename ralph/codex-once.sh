#!/usr/bin/env bash
set -euo pipefail

repo_root=$(git rev-parse --show-toplevel 2>/dev/null || pwd)
cd "$repo_root"

if ! command -v codex >/dev/null 2>&1; then
  echo "Codex CLI was not found. Install it with: npm install -g @openai/codex" >&2
  exit 127
fi

if ! codex --version >/dev/null 2>&1; then
  echo "Codex CLI is installed but not runnable." >&2
  echo "Reinstall it with: npm install -g @openai/codex@latest" >&2
  exit 127
fi

commits=$(git log -n 5 --format="%H%n%ad%n%B---" --date=short 2>/dev/null || echo "No commits found")

issues=$(
  gh issue list \
    --state open \
    --label ready-for-agent \
    --json number,title,url,labels,body \
    --jq '.[] | "Issue #\(.number): \(.title)\nURL: \(.url)\nLabels: \([.labels[].name] | join(", "))\nBody:\n\(.body)\n---"' \
    2>/dev/null \
  || echo "No ready-for-agent issues found, or GitHub issues could not be fetched."
)

if [ -z "$issues" ]; then
  issues="No ready-for-agent issues found."
fi

prompt=$(cat ralph/prompt.md)

codex_notes=$(cat <<'EOF'
# CODEX RUNTIME NOTES

You are running under Codex CLI, not Claude Code.

- Follow AGENTS.md and the repository git workflow.
- Interpret "Use /tdd" as: use test-driven development when practical.
- The type-check command in this repo is `npm run type-check`.
- Work one issue only. If no `ready-for-agent` issue is actionable, output `<promise>NO MORE TASKS</promise>`.
EOF
)

full_prompt=$(cat <<EOF
Previous commits:
$commits

Ready-for-agent GitHub issues:
$issues

$codex_notes

$prompt
EOF
)

exec codex exec --full-auto "$full_prompt"
