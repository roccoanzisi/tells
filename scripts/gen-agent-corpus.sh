#!/usr/bin/env bash
# Run real coding agents on the tasks in corpus/agent-tasks and keep what they
# produce: the final reply (reply.txt) and the files they wrote.
# No style instructions; each agent's global instructions are kept out.
# Usage: scripts/gen-agent-corpus.sh <codex|agy> [task ...]
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
AGENT="$1"; shift
TASKS=("$@")
[[ ${#TASKS[@]} -eq 0 ]] && mapfile -t TASKS < <(ls "$ROOT/corpus/agent-tasks")
OUT="$ROOT/corpus/agent/$AGENT"
mkdir -p "$OUT"

if [[ "$AGENT" == codex ]]; then
  # Fresh CODEX_HOME: auth only, so the user's AGENTS.md, skills and memories do not shape the output.
  CLEAN_HOME="$(mktemp -d)"
  trap 'rm -rf "$CLEAN_HOME"' EXIT
  cp "$HOME/.codex/auth.json" "$CLEAN_HOME/"
fi

run_task() {
  local task="$1" work dest
  work="$(mktemp -d)"
  dest="$OUT/$task"
  cp -r "$ROOT/corpus/agent-tasks/$task/." "$work/"
  rm -f "$work/prompt.txt"
  (cd "$work" && git init -q && git add -A && git -c user.name=t -c user.email=t@t commit -qm scaffold --allow-empty)
  local prompt status; prompt="$(cat "$ROOT/corpus/agent-tasks/$task/prompt.txt")"
  case "$AGENT" in
    codex)
      CODEX_HOME="$CLEAN_HOME" timeout 900 codex exec -m gpt-6.1-sol -c model_reasoning_effort=medium \
        -C "$work" -s workspace-write --skip-git-repo-check -o "$work/.reply" "$prompt" < /dev/null > "$work/.log" 2>&1
      status=$? ;;
    agy)
      (cd "$work" && timeout 900 agy -p "$prompt" --dangerously-skip-permissions < /dev/null > "$work/.reply" 2> "$work/.log")
      status=$? ;;
    *) echo "unknown agent $AGENT" >&2; return 2 ;;
  esac
  # A failed run (timeout, auth, missing CLI) keeps the previous corpus entry.
  if [[ $status -ne 0 || ! -s "$work/.reply" ]]; then
    echo "[fail] $AGENT $task (exit $status): $(tail -c 300 "$work/.log" | tr '\n' ' ')" >&2
    rm -rf "$work"; return 1
  fi
  rm -rf "$dest"; mkdir -p "$dest"
  cp "$work/.reply" "$dest/reply.txt"
  # Every file the run ends with: the scaffold (tests the agent left alone) and what it wrote.
  (cd "$work" && git add -A && git ls-files) | while read -r f; do
    [[ "$f" == .reply || "$f" == .log || "$f" == node_modules/* || "$f" == *__pycache__* ]] && continue
    mkdir -p "$dest/$(dirname "$f")"; cp "$work/$f" "$dest/$f"
  done
  rm -rf "$work"
  echo "[done] $AGENT $task"
}

failed=0
for t in "${TASKS[@]}"; do run_task "$t" & done
for job in $(jobs -p); do wait "$job" || failed=1; done
exit $failed
