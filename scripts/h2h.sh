#!/usr/bin/env bash
# Head-to-head (R7b): run the same tells eval cases under each competitor plugin.
# Usage: scripts/h2h.sh <arms-dir> <out-dir> <tag> <arm ...>
#   <arms-dir>/<arm>/ is a plugin (a competitor copy). This repo's evals/ (without results) is
#   copied into it as tells-evals/ before each run: the runner refuses links leaving the plugin.
#   The arm "tells" is this repo itself, run with-without, so it also yields the no-plugin baseline.
# Same model (haiku), same runs per case, same graders for every arm. Each run's output files are
# copied to <out-dir>/<arm>/<case>/run-<n>/ for blind judging (scripts/h2h-judge.mjs).
set -uo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ARMS="$1"; OUT="$2"; TAG="$3"; shift 3
RUNS="${H2H_RUNS:-2}"
# Number new runs after existing ones (H2H_RUN_OFFSET=2 writes run-3, run-4...) to add runs later.
OFFSET="${H2H_RUN_OFFSET:-0}"
# Optional case filter, a glob passed to --case (H2H_CASE="*-vague").
CASEARG=(); [[ -n "${H2H_CASE:-}" ]] && CASEARG=(--case "$H2H_CASE")
mkdir -p "$OUT"
for arm in "$@"; do
  if [[ "$arm" == tells ]]; then target="$ROOT"; evdir=(); ablation=with-without
  else
    target="$ARMS/$arm"; evdir=(--eval-dir tells-evals); ablation=none
    mkdir -p "$target/tells-evals"
    (cd "$ROOT/evals" && find . -mindepth 1 -maxdepth 1 ! -name results -exec cp -r {} "$target/tells-evals/" \;)
  fi
  echo "[arm] $arm"
  claude plugin eval "$target" "${evdir[@]}" "${CASEARG[@]}" --ablation "$ablation" --tag "$TAG" --model haiku \
    --runs "$RUNS" -j 4 --allow-tools Bash Write Edit --trust-plugin --keep-temp --no-publish \
    --json "$OUT/$arm-$TAG-from$OFFSET.json" > "$OUT/$arm-$TAG-from$OFFSET.log" 2>&1
  echo "[exit $?] $arm"
  # Collect each run's files from its kept sandbox (sealed read-only by the eval runner).
  node -e '
    const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
    const [json, out, arm, offset] = process.argv.slice(1);
    const result = JSON.parse(fs.readFileSync(json, "utf8"));
    const want = /^(?:index\.html|MembersDashboard\.tsx|post\.md|README\.md|email\.txt)$/;
    for (const c of result.cases) for (const [armName, runs] of Object.entries(c.arms)) runs.forEach((run, i) => {
      if (!run.tracePath) return;
      const kept = path.dirname(path.dirname(run.tracePath));
      try { fs.chmodSync(kept, 0o700); fs.chmodSync(path.join(kept, "sealed"), 0o700); } catch {}
      const label = arm === "tells" ? (armName === "with" ? "tells" : "none") : arm;
      const dest = path.join(out, label, c.name, `run-${i + 1 + Number(offset)}`);
      fs.mkdirSync(dest, { recursive: true });
      let files = [];
      try { files = execFileSync("find", [kept, "-type", "f", "-not", "-path", "*/node_modules/*", "-not", "-path", "*/config/*"], { encoding: "utf8" }).split("\n").filter(f => want.test(path.basename(f))); } catch {}
      for (const f of files) fs.copyFileSync(f, path.join(dest, path.basename(f)));
      fs.writeFileSync(path.join(dest, "score.json"), JSON.stringify({ score: run.score, graders: run.graders.map(g => ({ name: g.name, passed: g.passed, scored: g.scored })) }, null, 1));
    });
  ' "$OUT/$arm-$TAG-from$OFFSET.json" "$OUT" "$arm" "$OFFSET"
done
