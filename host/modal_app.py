"""Hosted Auto prep for Pro customers, on Modal (pay per second, nothing while idle). See host/README.md.

    modal deploy host/modal_app.py      from the repo root; prints the address for PREP_CLOUD_URL
"""
import sys
from pathlib import Path

import modal

HERE = Path(__file__).resolve().parent
KEEP_DAYS = 7                  # the privacy page and the app say 7 too
CORES, MEMORY_MB = 4, 8192
SONGS_AT_ONCE = 5              # songs past this wait in line; also the most this can cost per hour

app = modal.App('shotcaller-prep')
songs = modal.Volume.from_name('shotcaller-prep-songs', create_if_missing=True)
runs = modal.Dict.from_name('shotcaller-prep-runs', create_if_missing=True)
secret = modal.Secret.from_name('shotcaller-prep')     # PREP_TICKET_SECRET, and ALLOWED_ORIGINS if not the default


engine = web_image = None
if modal.is_local():            # images are described where `modal deploy` runs; inside them the files are already in /app
    # the same image as the self-hosted server, with the models baked in so a song never waits on a download
    engine = (modal.Image.from_dockerfile(str(HERE / 'Dockerfile'), context_dir=str(HERE.parent))
              .env({'TMPDIR': '/tmp', 'OMP_NUM_THREADS': str(CORES)})
              .run_commands('python /app/app.py warmup')
              .add_local_file(str(HERE / 'cloud.py'), '/app/cloud.py'))
    web_image = modal.Image.debian_slim(python_version='3.11')
    for f in (HERE / 'cloud.py', HERE / 'app.py', HERE.parent / 'tools' / 'prep' / 'prep.py'):
        web_image = web_image.add_local_file(str(f), '/app/' + f.name)


def code():
    sys.path.insert(0, '/app')
    import cloud
    return cloud


class Files:
    """The volume through Modal's API, so the web side always sees what a finished song just saved."""

    def put(self, path, data):
        import io
        with songs.batch_upload(force=True) as b:
            b.put_file(io.BytesIO(data), '/' + path)

    def read(self, path):
        chunks = iter(songs.read_file(path))
        try:
            first = next(chunks, b'')
        except (FileNotFoundError, modal.exception.NotFoundError):
            return None

        def body():
            yield first
            yield from chunks
        return body()

    def exists(self, path):
        folder, _, name = path.rpartition('/')
        try:
            return any(e.path.rsplit('/', 1)[-1] == name for e in songs.listdir('/' + folder))
        except (FileNotFoundError, modal.exception.NotFoundError):
            return False


def alive(call):
    try:
        modal.FunctionCall.from_id(call).get(timeout=0)
        return False
    except modal.exception.OutputExpiredError:
        return False
    except TimeoutError as e:
        return not isinstance(e, modal.exception.FunctionTimeoutError)
    except modal.exception.ConnectionError:
        return True             # couldn't ask: look again on the next poll
    except Exception:
        return False


@app.function(image=engine, volumes={'/data': songs}, cpu=(CORES, CORES), memory=(MEMORY_MB, MEMORY_MB + 2048),
              timeout=3600, max_containers=SONGS_AT_ONCE)
def prep_song(run):
    cloud = code()
    songs.reload()
    ok = cloud.run_song('/data', runs, run)
    songs.commit()              # before 'done' is said, or the app could ask for files that aren't there yet
    if ok:
        runs[run] = {**runs[run], 'state': 'done', 'step': ''}


@app.function(image=web_image, volumes={'/data': songs}, schedule=modal.Period(days=1), timeout=1800)
def tidy():
    n = code().tidy('/data', KEEP_DAYS)
    songs.commit()
    print('deleted', n, 'things past their keep time')


@app.function(image=web_image, secrets=[secret], max_containers=3, timeout=600)
@modal.concurrent(max_inputs=50)
@modal.wsgi_app()
def web():
    import os
    return code().Cloud(Files(), runs, start=lambda run: prep_song.spawn(run).object_id, alive=alive,
                        secret=os.environ.get('PREP_TICKET_SECRET', '').strip(),
                        origins=os.environ.get('ALLOWED_ORIGINS') or 'https://shotcallermv.com')
