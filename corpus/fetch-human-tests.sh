#!/usr/bin/env bash
# Human code WITH its tests, from releases before 2022: the false-positive corpus
# for rules that read a source file together with its tests (test.specialCase).
set -uo pipefail
DEST="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/human-tests"
mkdir -p "$DEST"
fetch() { # name url tag
  [[ -d "$DEST/$1" ]] && { echo "[skip] $1"; return; }
  git clone -q --depth 1 --branch "$3" "$2" "$DEST/$1" && rm -rf "$DEST/$1/.git" && echo "[ok] $1"
}
fetch requests    https://github.com/psf/requests.git              v2.25.1
fetch flask       https://github.com/pallets/flask.git             1.1.2
fetch arrow       https://github.com/arrow-py/arrow.git            1.2.1
fetch marshmallow https://github.com/marshmallow-code/marshmallow.git 3.14.1
fetch humanize    https://github.com/python-humanize/humanize.git  3.13.1
fetch date-fns    https://github.com/date-fns/date-fns.git         v2.27.0
fetch change-case https://github.com/blakeembrey/change-case.git   change-case@4.1.2
fetch slugify     https://github.com/un33k/python-slugify.git      5.0.2
# Human interface code (React) from before 2022, for rules on UI behavior (code.fakeSuccess).
fetch mastodon    https://github.com/mastodon/mastodon.git         v3.4.0
fetch excalidraw  https://github.com/excalidraw/excalidraw.git     v0.10.0
fetch react-admin https://github.com/marmelab/react-admin.git      v3.19.0
find "$DEST" -type f ! \( -name '*.py' -o -name '*.js' -o -name '*.jsx' -o -name '*.ts' -o -name '*.tsx' -o -name '*.mjs' \) -delete
# Keep only source and tests (one pass at the end, so a re-run never strips a fetched repo).
find "$DEST" -type d \( -name node_modules -o -name vendor -o -name public -o -name docs -o -name benchmark -o -name examples \) -prune -exec rm -rf {} +
