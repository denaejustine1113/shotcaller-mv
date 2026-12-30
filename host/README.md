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

# Hosted Auto prep for Pro (`cloud.py` on Modal)

The same engine and job API for many customers. The website checks the Pro key with Stripe, counts the
song (`server/prep.ts`, `POST /api/prep`) and gives the browser a signed ticket; the song then goes straight
from the browser to Modal. `cloud.py` has the logic (standard library only), `modal_app.py` plugs it into
Modal's storage and workers. It costs nothing while idle. Rough cost: 6 to 11 cents a song on 4 CPU cores,
an estimate from the 15-minute run in Docker.

It is off until both settings below exist on Vercel. Before switching it on:

- The licences of the vocal separation models have to allow a paid service (`STEM_MODEL`, `KARAOKE_MODEL`,
  `DEREVERB_MODEL` in prep.py). For the Demucs weights this is not settled.
- `/privacy` has to be live with its hosted Auto prep part.

Set up, from the repo root:

```bash
pip install modal && modal setup                      # signs in through the browser
# set a monthly workspace budget first: modal.com → Settings → Usage & Billing
S=$(openssl rand -hex 32)
modal secret create shotcaller-prep PREP_TICKET_SECRET="$S"      # ALLOWED_ORIGINS too, for a preview site
modal deploy host/modal_app.py                        # first build takes a while: it downloads the models
```

Then on Vercel: `PREP_CLOUD_URL` (the address `modal deploy` printed), `PREP_TICKET_SECRET` (the same value)
and, if it isn't 20, `PREP_SONGS_PER_MONTH` (50 at most). Redeploy the site. Taking `PREP_CLOUD_URL` away
switches it off again.

- A song counts once a month (UTC), by its file. Counted songs are on the customer's Stripe subscription,
  metadata `scm_prep`; clear it to give a customer their month back.
- A song that never worked is given back. One song at a time and 40 runs a day per key; 5 songs at once overall.
- Songs, lyrics and results are deleted 7 days after they were last prepped (`KEEP_DAYS`, a daily job).

Tests: `python3 tests/host/test_cloud.py`, `node tests/cloud.js`, `npm run test:api`.
