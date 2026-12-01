#!/bin/sh
command -v node >/dev/null 2>&1 || exit 0
exec node "$(dirname "$0")/tells.mjs" "$@"
