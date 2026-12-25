#!/usr/bin/env bash
# Back up the small files (word timing, beat grid, run records) with a checksum.
# Stems and songs are left out: the app keeps its own copy, and stems can be made again.
#   host/backup.sh            reads DATA_PATH and BACKUP_PATH from .env
set -euo pipefail
cd "$(dirname "$0")/.."
val() { sed -n "s/^$1=//p" .env | tail -1; }
data=${DATA_PATH:-$(val DATA_PATH)}; to=${BACKUP_PATH:-$(val BACKUP_PATH)}; keep=${BACKUP_KEEP:-14}
[ -d "$data/songs" ] || { echo "No songs folder in '$data'. Is DATA_PATH right?" >&2; exit 1; }
[ -d "$to" ] || { echo "BACKUP_PATH '$to' is not a folder." >&2; exit 1; }
umask 077
name=shotcaller-$(date -u +%Y%m%d-%H%M%S).tar.gz
list=$(mktemp); trap 'rm -f "$list" "$to/$name.part"' EXIT
(cd "$data" && find songs runs -type f \( -path 'songs/*/*.json' -o -name grid.beats -o -path 'runs/*.json' \) -print0) > "$list"
# a file the server deletes or rewrites meanwhile is a warning (1), anything worse stops here
tar -C "$data" --null -T "$list" --ignore-failed-read -czf "$to/$name.part" || [ $? -eq 1 ]
gzip -t "$to/$name.part"
mv "$to/$name.part" "$to/$name"
(cd "$to" && sha256sum "$name" > "$name.sha256")
ls -1t "$to"/shotcaller-*.tar.gz | tail -n +$((keep + 1)) | while read -r f; do rm -f -- "$f" "$f.sha256"; done
echo "Backup complete: $to/$name ($(tar -tzf "$to/$name" | wc -l) files)"
