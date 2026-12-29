# Prep server

Runs Auto prep (word timing, beat grid) on a machine you host, so nothing has to run on
the computer you work on. The engine is `tools/prep/prep.py`, unchanged; `app.py` puts a job line,
an access code and limits around it. The website stays on Vercel.

It is meant for a private network. The access code is one shared secret, not a user system, so
don't put this on the public internet as is.

## Install

Needs Docker with Compose, about 15 GB of disk and 8 GB of memory. From the repo root:

```bash
cp .env.example .env && chmod 600 .env      # then fill in DATA_PATH, MODELS_PATH, BACKUP_PATH
sed -i '/^ACCESS_CODE=/d' .env && printf 'ACCESS_CODE=%s\n' "$(openssl rand -hex 32)" >> .env
sudo chown 10001:10001 <DATA_PATH> <MODELS_PATH>      # the container's user
docker compose build
docker compose run --rm prep python /app/app.py warmup      # downloads the models once
docker compose up -d --wait
curl http://127.0.0.1:8081/health
```

Give it an HTTPS address on your private network, then in the app open
`https://shotcallermv.com/?server=1` once → ⚙ Auto prep → **My server**.

## How it behaves

- One song at a time, in its own process. The rest wait in line, and the line survives a restart.
- Songs, separated vocals and results nobody has used for `KEEP_DAYS` are deleted.
- The uploaded song is deleted as soon as its run ends. The separated vocal stays until the cleanup.
- `docker compose logs` never shows lyrics or song names. A run's own log is in `<DATA_PATH>/runs/`.
- All settings and their defaults are in `docker-compose.yml`.

## Backup and restore

`host/backup.sh` packs the timing and beat files (not audio) into `BACKUP_PATH` and keeps the
newest 14. `host/restore.sh <file> <empty folder>` checks and unpacks one.

## Test

`python3 tests/host/test_app.py` (no audio libraries needed) and `node tests/server.js`.
