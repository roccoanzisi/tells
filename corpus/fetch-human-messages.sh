#!/usr/bin/env bash
# Human-written pull request descriptions from before 2022: the false-positive
# corpus for conduct rules (rules that read the agent's own replies).
# Needs an authenticated `gh`. Writes corpus/human-messages/<repo>-<number>.message.txt
set -uo pipefail
DEST="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/human-messages"
mkdir -p "$DEST"
REPOS=(psf/requests pallets/flask expressjs/express sindresorhus/got BurntSushi/ripgrep
       vuejs/vue django/django rust-lang/cargo facebook/react pandas-dev/pandas
       sveltejs/svelte nodejs/node golang/go microsoft/TypeScript)
for repo in "${REPOS[@]}"; do
  gh api -X GET search/issues -f q="repo:$repo is:pr is:merged created:2016-01-01..2021-06-30" \
    -f per_page=40 --jq '.items[] | select(.body != null and (.body | length) > 120) | [.number, .body] | @json' |
  while read -r row; do
    n="$(jq -r '.[0]' <<<"$row")"
    jq -r '.[1]' <<<"$row" | tr -d '\r' > "$DEST/${repo//\//-}-$n.message.txt"
  done
  sleep 2
done
ls "$DEST" | wc -l
