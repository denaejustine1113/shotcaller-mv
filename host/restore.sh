#!/usr/bin/env bash
# Check a backup and unpack it into an EMPTY folder. It never writes over live data.
#   host/restore.sh <shotcaller-….tar.gz> <empty folder>
set -euo pipefail
[ $# -eq 2 ] || { echo "Usage: host/restore.sh <backup.tar.gz> <empty folder>" >&2; exit 1; }
file=$(realpath "$1"); to=$2
mkdir -p "$to"
[ -z "$(ls -A "$to")" ] || { echo "'$to' is not empty. Nothing was changed." >&2; exit 1; }
(cd "$(dirname "$file")" && sha256sum -c "$(basename "$file").sha256")
tar -C "$to" -xzf "$file"
bad=0
while IFS= read -r -d '' f; do python3 -m json.tool "$f" > /dev/null 2>&1 || { echo "Unreadable: $f" >&2; bad=1; }; done < <(find "$to" -name '*.json' -print0)
[ $bad -eq 0 ] || exit 1
echo "Restore complete: $(find "$to" -type f | wc -l) files in $to"
