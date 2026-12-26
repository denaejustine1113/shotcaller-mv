#!/usr/bin/env python3
"""ShotCaller MV prep server: tools/prep/prep.py behind a job line, for a machine you host.

prep.py `serve` answers one long request on your own computer. A song takes minutes, so here
the app hands the song in, gets a run number back at once, and asks how it is going:

    GET  /health                    no code needed; for Docker's healthcheck
    GET  /pro/health                same answer as prep.py serve, plus server: true
    POST /pro/jobs                  multipart, same fields as prep.py /pro/transcribe -> 202 {run}
    GET  /pro/jobs/<run>            {state: queued|running|done|failed|cancelled, step, ahead, error}
    GET  /pro/jobs/<run>/result     the prep bundle (words, grid, stem_urls, job)
    POST /pro/jobs/<run>/cancel
    GET  /pro/stem?job=&name=       one stem as .wav

Everything under /pro needs `Authorization: Bearer <ACCESS_CODE>`. One song runs at a time, in
its own process: its memory is given back afterwards, and a crash can't take the server down.

    python app.py serve | warmup | check
"""
import hmac
import json
import mmap
import os
import re
import secrets
import shutil
import signal
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

HERE = Path(__file__).resolve().parent
for _p in (HERE, HERE.parent / 'tools' / 'prep'):      # /app/prep.py in the image, tools/prep in the repo
    if (_p / 'prep.py').is_file():
        sys.path.insert(0, str(_p))
        break
import prep  # noqa: E402  (the engine; its heavy libraries load only when a song runs)

MB = 1024 * 1024
RUN_RE = re.compile(r'[a-f0-9]{32}')
SONG_RE = re.compile(r'[\w\-]{1,120}', re.A)
ACTIVE = ('queued', 'running')


def env_int(name, default):
    return int(os.environ.get(name) or default)


def log(*a):
    print('[host]', *a, file=sys.stderr, flush=True)


class Refused(Exception):
    """A request the app should show as is: (HTTP status, message)."""
    def __init__(self, code, msg):
        super().__init__(msg)
        self.code = code


# ---------------------------------------------------------------- uploads

def read_multipart(path, content_type, audio_to):
    """Split a multipart body that is already on disk. The song goes straight to audio_to,
    so a 100 MB upload never sits in memory. Returns ({field: text}, filename or None)."""
    m = re.search(r'boundary="?([^";]+)"?', content_type or '')
    if not m or not os.path.getsize(path):
        raise Refused(400, 'expected a form upload')
    mark = b'--' + m.group(1).encode('latin-1')
    fields, fname = {}, None
    with open(path, 'rb') as f, mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ) as b:
        at = b.find(mark)
        while at >= 0:
            at += len(mark)
            if b[at:at + 2] == b'--':
                break
            head_end = b.find(b'\r\n\r\n', at)
            nxt = b.find(b'\r\n' + mark, at)
            if head_end < 0 or nxt < 0:
                raise Refused(400, 'the upload was cut off')
            start = min(head_end + 4, nxt + 2)
            head = b[at:head_end].decode('utf-8', 'replace')
            name = re.search(r'[;\s]name="([^"]*)"', head)
            file = re.search(r'filename="([^"]*)"', head)
            if name and file and name.group(1) == 'audio':
                fname = file.group(1)
                with open(audio_to, 'wb') as out:
                    for i in range(start, nxt, MB):
                        out.write(b[i:min(i + MB, nxt)])
            elif name and nxt - start <= MB:
                fields[name.group(1)] = b[start:nxt].decode('utf-8', 'replace')
            at = nxt + 2
    return fields, fname


# ---------------------------------------------------------------- the job line

class Line:
    """Runs on disk, so the line survives a restart:
    <data>/runs/<run>.json, .result.json, .log and <data>/songs/<song>/ (prep.py's output folder)."""

    def __init__(self, data, keep_days=14, max_waiting=10, timeout=7200, min_free=5 * 1024 * MB, command=None):
        self.data = Path(data)
        self.runs, self.songs, self.tmp = self.data / 'runs', self.data / 'songs', self.data / 'tmp'
        for d in (self.runs, self.songs):
            d.mkdir(parents=True, exist_ok=True)
        shutil.rmtree(self.tmp, ignore_errors=True)     # half-finished uploads from before a restart
        self.tmp.mkdir()
        self.keep, self.max_waiting, self.timeout, self.min_free = keep_days * 86400, max_waiting, timeout, min_free
        self.command = command or [sys.executable, str(Path(__file__).resolve()), 'work', str(self.data)]
        self.lock = threading.RLock()
        self.wake = threading.Event()
        self.stopping = False
        self.child = None
        self.all = {}
        for f in self.runs.glob('*.json'):
            if RUN_RE.fullmatch(f.stem):
                try:
                    r = json.loads(f.read_text())
                    self.all[r['run']] = r
                except (ValueError, KeyError) as e:
                    log('skipping unreadable run', f.name, e)
        for r in list(self.all.values()):
            if r['state'] == 'running':                 # the server stopped in the middle of it
                if r.get('tries', 0) < 3:
                    self.save(r, state='queued', step='')
                else:
                    self.finish(r, 'failed', 'The server restarted several times during this song. Try again.')

    def save(self, r, **kw):
        with self.lock:
            r.update(kw)
            self.all[r['run']] = r
            f = self.runs / (r['run'] + '.json')
            t = f.with_suffix('.tmp')
            t.write_text(json.dumps(r))
            t.replace(f)

    def finish(self, r, state, error=''):
        self.save(r, state=state, error=error, step='', finished=time.time())
        Path(r['upload']).unlink(missing_ok=True)

    def check_room(self):
        with self.lock:
            if sum(r['state'] in ACTIVE for r in self.all.values()) >= self.max_waiting:
                raise Refused(429, 'The server already has %d songs in line. Try again later.' % self.max_waiting)
        if shutil.disk_usage(self.data).free < self.min_free:
            raise Refused(507, 'The server is low on disk space.')

    def add(self, fields, fname, audio):
        sections = None
        if fields.get('sections'):
            try:
                sections = json.loads(fields['sections'])
            except ValueError:
                raise Refused(400, 'the section marks could not be read')
        ext = Path(fname).suffix.lower()
        ext = ext if re.fullmatch(r'\.[a-z0-9]{1,5}', ext) else '.wav'
        run = secrets.token_hex(16)
        with self.lock:
            self.check_room()
            song = fields.get('job', '')
            if not (SONG_RE.fullmatch(song) and (self.songs / song / 'stems').is_dir()):
                base = re.sub(r'[^\w\-]+', '_', Path(fname).stem, flags=re.A).strip('_')[:60] or 'song'
                song = '%s-%s-%s' % (base, time.strftime('%Y%m%d-%H%M%S'), secrets.token_hex(3))
            upload = self.runs / (run + '.upload' + ext)
            os.replace(audio, upload)
            r = {'run': run, 'song': song, 'name': Path(fname).name[:200], 'upload': str(upload), 'state': 'queued',
                 'step': '', 'error': '', 'tries': 0, 'created': time.time(), 'lyrics': fields.get('lyrics', ''),
                 'sections': sections, **{k: fields.get(k) != '0' for k in ('stems', 'words', 'grid')}}
            self.save(r)
        self.wake.set()
        return r

    def status(self, r):
        with self.lock:
            ahead = sum(o['state'] in ACTIVE and o['created'] < r['created'] for o in self.all.values()) if r['state'] == 'queued' else 0
            out = {k: r.get(k) for k in ('run', 'state', 'step', 'error', 'created', 'started', 'finished')}
        return {**out, 'ahead': ahead}

    def cancel(self, r):
        with self.lock:
            if r['state'] not in ACTIVE:
                return
            was = r['state']
            self.finish(r, 'cancelled')
            if was == 'running' and self.child:
                self._kill(self.child)

    @staticmethod
    def _kill(p):
        try:
            os.killpg(p.pid, signal.SIGKILL)            # ffmpeg and other helpers too
        except ProcessLookupError:
            pass

    def work_one(self):
        """Run the next song in line. False when nothing is waiting."""
        with self.lock:
            waiting = sorted((r for r in self.all.values() if r['state'] == 'queued'), key=lambda r: r['created'])
            if not waiting or self.stopping:
                return False
            r = waiting[0]
            self.save(r, state='running', tries=r.get('tries', 0) + 1, started=time.time(), step='starting')
            p = self.child = subprocess.Popen(self.command + [r['run']], stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
                                              text=True, errors='replace', start_new_session=True)
        log('run', r['run'][:8], 'started')
        timed_out = threading.Event()
        timer = threading.Timer(self.timeout, lambda: (timed_out.set(), self._kill(p)))
        timer.daemon = True
        timer.start()
        # the full log can hold lyrics, so it stays in the data folder, not in `docker logs`
        with open(self.runs / (r['run'] + '.log'), 'w') as f, p.stderr as said:
            for line in said:
                f.write(line)
                f.flush()
                m = re.match(r'\[prep\] (stems|words|grid):', line)
                with self.lock:
                    if m and r['state'] == 'running' and r['step'] != m.group(1):
                        self.save(r, step=m.group(1))
        code = p.wait()
        timer.cancel()
        with self.lock:
            self.child = None
            if self.stopping and code != 0:
                return False                            # still 'running' on disk: it starts again next time
            if r['state'] == 'running':
                res = self.runs / (r['run'] + '.result.json')
                if code == 0 and res.is_file():
                    self.finish(r, 'done')
                elif timed_out.is_set():
                    self.finish(r, 'failed', 'This song took longer than the server allows (%d minutes).' % (self.timeout // 60))
                elif code == -signal.SIGKILL:
                    self.finish(r, 'failed', 'The server ran out of memory on this song.')
                else:
                    err = self.runs / (r['run'] + '.error')
                    self.finish(r, 'failed', err.read_text()[:500] if err.is_file() else 'The prep stopped unexpectedly (code %s).' % code)
        log('run', r['run'][:8], r['state'], 'after %.0fs' % (time.time() - r['started']))
        return True

    def tidy(self):
        """Delete runs and songs nobody has used for keep_days."""
        old = time.time() - self.keep
        with self.lock:
            for r in [r for r in self.all.values() if r['state'] not in ACTIVE and r.get('finished', 0) < old]:
                for f in self.runs.glob(r['run'] + '.*'):
                    f.unlink(missing_ok=True)
                del self.all[r['run']]
            busy = {r['song'] for r in self.all.values()}
            for d in self.songs.iterdir():
                if d.name not in busy and d.stat().st_mtime < old:
                    shutil.rmtree(d, ignore_errors=True)
                    log('deleted a song folder past its keep time')

    def loop(self):
        last = 0
        while not self.stopping:
            try:
                if time.time() - last > 3600:
                    last = time.time()
                    self.tidy()
                if self.work_one():
                    continue
            except Exception as e:                      # one bad run must not stop the line
                log('line error:', repr(e))
                time.sleep(2)
            self.wake.wait(30)
            self.wake.clear()

    def stop(self):
        self.stopping = True
        self.wake.set()
        if self.child:
            self._kill(self.child)


# ---------------------------------------------------------------- one song (child process)

def work(data, run):
    runs = Path(data) / 'runs'
    r = json.loads((runs / (run + '.json')).read_text())
    try:
        limit = env_int('MAX_SONG_MINUTES', 15)
        p = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', '--', r['upload']],
                           capture_output=True, text=True)
        try:
            secs = float(p.stdout.strip())
        except ValueError:
            raise Refused(400, 'This file could not be read as audio.')
        if secs > limit * 60:
            raise Refused(400, 'This song is longer than %d minutes.' % limit)
        out = Path(data) / 'songs' / r['song']
        out.mkdir(parents=True, exist_ok=True)
        whole = out / 'stems.done'                      # a run killed halfway leaves some stems but not this
        opts = {'out': out, 'model': os.environ.get('WHISPER_MODEL') or 'auto', 'device': 'cpu',
                'quality': os.environ.get('STEM_QUALITY') or 'fast'}
        if r['stems'] and not whole.is_file():          # a second pass, or a retry, keeps finished stems
            shutil.rmtree(out / 'stems', ignore_errors=True)
            prep.run(r['upload'], **opts, words=False, grid=False)
            whole.touch()
        b = prep.run(r['upload'], r['lyrics'], **opts, stems=False, words=r['words'], grid=r['grid'], sections=r['sections'])
        b['song'], b['job'] = r['name'], r['song']
        b['stem_urls'] = {k: '/pro/stem?job=%s&name=%s' % (r['song'], k) for k in b.get('stems', {})}
        b['stems'] = {k: 'songs/%s/stems/%s' % (r['song'], Path(v).name) for k, v in b.get('stems', {}).items()}
        os.utime(out)
        t = runs / (run + '.result.tmp')
        t.write_text(json.dumps(b))
        t.replace(runs / (run + '.result.json'))
    except Exception as e:
        (runs / (run + '.error')).write_text(str(e) or repr(e))
        if not isinstance(e, Refused):
            import traceback
            traceback.print_exc()
        sys.exit(1)


# ---------------------------------------------------------------- HTTP

def origin_rule(text):
    """'https://a.com, https://b-*.vercel.app' -> matcher. * stands for letters, digits and dashes."""
    pats = [re.escape(o.strip()).replace(r'\*', r'[a-z0-9\-]+') for o in text.split(',') if o.strip()]
    return re.compile('|'.join(pats) or r'(?!)').fullmatch


def make_server(line, code, origins='https://shotcallermv.com', port=8080, host='0.0.0.0', max_upload=300 * MB):
    if len(code or '') < 32:
        raise SystemExit('ACCESS_CODE is missing or shorter than 32 characters. Make one with: openssl rand -hex 32')
    allowed = origin_rule(origins)

    class H(BaseHTTPRequestHandler):
        timeout = 120
        server_version, sys_version = 'shotcaller', ''

        def head(self, status, kind, size):
            self.send_response(status)
            o = self.headers.get('Origin')
            if o and allowed(o):
                self.send_header('Access-Control-Allow-Origin', o)
                self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
                self.send_header('Access-Control-Allow-Headers', 'Authorization, Content-Type')
                self.send_header('Access-Control-Allow-Private-Network', 'true')
                self.send_header('Access-Control-Max-Age', '600')
            self.send_header('Vary', 'Origin')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('X-Content-Type-Options', 'nosniff')
            if kind:
                self.send_header('Content-Type', kind)
            self.send_header('Content-Length', str(size))
            self.end_headers()

        def json(self, status, obj):
            b = json.dumps(obj).encode()
            self.head(status, 'application/json', len(b))
            self.wfile.write(b)

        def file(self, path, kind):
            with open(path, 'rb') as f:
                self.head(200, kind, os.fstat(f.fileno()).st_size)
                shutil.copyfileobj(f, self.wfile, MB)

        def body_size(self):
            try:
                return max(0, int(self.headers.get('Content-Length') or 0))
            except ValueError:
                raise Refused(400, 'bad upload size')

        def drain(self, n):
            while n > 0:
                b = self.rfile.read(min(n, MB))
                if not b:
                    break
                n -= len(b)

        def known(self, run):
            r = line.all.get(run)
            if not r:
                raise Refused(404, 'The server no longer has this run.')
            return r

        def handle_all(self, post):
            u = urlparse(self.path)
            path = u.path.rstrip('/')
            if not post and path == '/health':
                return self.json(200, {'ok': True})
            given = self.headers.get('Authorization') or ''
            if not hmac.compare_digest(given.encode('utf-8', 'replace'), ('Bearer ' + code).encode()):
                raise Refused(401, 'The access code is wrong or missing.')
            if not post and path == '/pro/health':
                return self.json(200, {'ok': True, 'service': 'shotcaller-prep', 'server': True, 'features': prep.FEATURES,
                                       'waiting': sum(r['state'] in ACTIVE for r in list(line.all.values()))})
            if not post and path == '/pro/stem':
                q = parse_qs(u.query)
                song, name = (q.get('job') or [''])[0], (q.get('name') or [''])[0]
                if not SONG_RE.fullmatch(song) or not re.fullmatch(r'\w{1,40}', name, re.A):
                    raise Refused(400, 'bad job or stem name')
                f = line.songs / song / 'stems' / (name + '.wav')
                if not f.is_file():
                    raise Refused(404, 'no such stem')
                return self.file(f, 'audio/wav')
            if post and path == '/pro/jobs':
                return self.submit()
            m = re.fullmatch(r'/pro/jobs/([a-f0-9]{32})(/result|/cancel)?', path)
            if m and post and m.group(2) == '/cancel':
                r = self.known(m.group(1))
                line.cancel(r)
                return self.json(200, line.status(r))
            if m and not post and m.group(2) != '/cancel':
                r = self.known(m.group(1))
                if not m.group(2):
                    return self.json(200, line.status(r))
                if r['state'] != 'done':
                    raise Refused(409, 'This run is not finished.')
                return self.file(line.runs / (r['run'] + '.result.json'), 'application/json')
            raise Refused(404, 'not found')

        def submit(self):
            n = self.body_size()
            if n > max_upload:
                raise Refused(413, 'This file is over the server’s %d MB limit.' % (max_upload // MB))
            line.check_room()
            base = line.tmp / secrets.token_hex(8)
            body, audio = base.with_suffix('.body'), base.with_suffix('.audio')
            try:
                left = n
                with open(body, 'wb') as f:
                    while left:
                        b = self.rfile.read(min(left, MB))
                        if not b:
                            raise Refused(400, 'the upload was cut off')
                        f.write(b)
                        left -= len(b)
                self.unread = 0
                fields, fname = read_multipart(body, self.headers.get('Content-Type'), audio)
                if fname is None or not audio.stat().st_size:
                    raise Refused(400, 'send the song as the "audio" field')
                self.json(202, line.status(line.add(fields, fname, audio)))
            finally:
                body.unlink(missing_ok=True)
                audio.unlink(missing_ok=True)

        def answer(self, post):
            self.unread = 0
            try:
                if post:
                    self.unread = self.body_size()
                self.handle_all(post)
            except Refused as e:
                # read the rest of a refused upload, or the browser reports a dead connection instead of the reason
                if self.unread <= 2 * max_upload:
                    self.drain(self.unread)
                self.close_connection = True
                self.json(e.code, {'error': str(e)})
            except (BrokenPipeError, ConnectionResetError, TimeoutError):
                self.close_connection = True
            except Exception as e:
                log('request error:', repr(e))
                self.close_connection = True
                self.json(500, {'error': 'The server hit an error. Its log has the details.'})

        def do_GET(self):
            self.answer(False)

        def do_POST(self):
            self.answer(True)

        def do_OPTIONS(self):
            self.head(204, None, 0)

        def log_message(self, fmt, *a):
            pass                                        # no request log: addresses and song names stay out of docker logs

    s = ThreadingHTTPServer((host, port), H)
    s.daemon_threads = True
    return s


def serve():
    line = Line(os.environ.get('DATA_DIR') or '/data', keep_days=env_int('KEEP_DAYS', 14),
                max_waiting=env_int('MAX_WAITING', 10), timeout=env_int('MAX_RUN_MINUTES', 120) * 60)
    s = make_server(line, (os.environ.get('ACCESS_CODE') or '').strip(), os.environ.get('ALLOWED_ORIGINS') or 'https://shotcallermv.com',
                    port=env_int('PORT', 8080), max_upload=env_int('MAX_UPLOAD_MB', 300) * MB)

    def bye(*_):
        line.stop()
        threading.Thread(target=s.shutdown).start()
    signal.signal(signal.SIGTERM, bye)
    signal.signal(signal.SIGINT, bye)
    t = threading.Thread(target=line.loop)
    t.start()
    log('ready on port', s.server_address[1])
    s.serve_forever()
    t.join(8)


def warmup():
    """Download every model a song needs, so the first real song doesn't wait on it."""
    from audio_separator.separator import Separator
    from beat_this.inference import File2Beats
    prep.MODEL_DIR.mkdir(parents=True, exist_ok=True)
    names = [prep.STEM_MODEL, prep.KARAOKE_MODEL, prep.DEREVERB_MODEL]
    if os.environ.get('STEM_QUALITY') == 'best':
        names = [prep.STEM_MODEL_BEST, prep.VOCAL_MODEL] + names[1:]
    for name in names:
        log('model', name)
        Separator(output_dir='/tmp', model_file_dir=str(prep.MODEL_DIR), log_level=30).load_model(model_filename=name)
    log('model beat_this')
    File2Beats(checkpoint_path='final0', device='cpu', dbn=False)
    for m in dict.fromkeys([os.environ.get('WHISPER_MODEL') or 'medium', os.environ.get('WHISPER_MODEL') or 'small']):
        log('model whisper', m)
        prep._whisper(m, 'cpu')
        prep._MODELS.clear()
    log('all models are ready')


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'serve'
    if cmd == 'work':
        work(sys.argv[2], sys.argv[3])
    elif cmd == 'warmup':
        warmup()
    elif cmd == 'check':
        sys.exit(1 if prep._preflight()[1] else 0)
    else:
        serve()
