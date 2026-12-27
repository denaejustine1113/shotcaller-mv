"""Hosted Auto prep for Pro customers: the same job API as app.py, for many customers at once.

app.py is one person's server with one access code. Here every customer brings a ticket. The website
(/api/prep, api/index.ts) checks the Pro key with Stripe, counts the song against the monthly number and
signs the ticket; this side only checks the signature. It never sees the key, a name or an email.

    GET  /pro/health                   {ok, server: true, features}
    PUT  /pro/upload/<sha256>/<n>      one piece of the song file (0, 1, 2 …), up to PART bytes each
    POST /pro/jobs                     JSON {name, lyrics, sections, stems, words, grid, parts} -> 202 {run}
                                       409 {need: "audio"} = send the pieces first, then ask again with parts
    GET  /pro/jobs/<run>               {state: queued|running|done|failed, step, error, refund}
    GET  /pro/jobs/<run>/result        the prep bundle
    GET  /pro/stem?job=&name=          one stem (.flac)

Nothing here knows about Modal: modal_app.py passes in the storage, the run list and a way to start a run.
Standard library only.
"""
import base64
import hashlib
import hmac
import json
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from urllib.parse import parse_qs

import app
import prep

PART = 8 * app.MB
SHA_RE = re.compile(r'[a-f0-9]{64}')
ACTIVE = ('queued', 'running')


# ---------------------------------------------------------------- tickets (made in server/prep.ts)

def _b64(b):
    return base64.urlsafe_b64encode(b).decode().rstrip('=')


def sign(kind, payload, secret):
    body = _b64(json.dumps(payload, separators=(',', ':')).encode())
    return body + '.' + hmac.new(secret.encode(), ('%s.%s' % (kind, body)).encode(), hashlib.sha256).hexdigest()


def read_ticket(raw, secret):
    """{'l': customer, 's': the song's sha256 or '', 'i': made at (ms), 'e': expiry (s)}, or None."""
    body, _, sig = (raw or '').partition('.')
    want = hmac.new(secret.encode(), ('prep.' + body).encode('utf-8', 'replace'), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(want.encode(), sig.encode('utf-8', 'replace')):
        return None
    try:
        t = json.loads(base64.urlsafe_b64decode(body + '=' * (-len(body) % 4)))
    except ValueError:
        return None
    ok = re.fullmatch(r'[a-f0-9]{24}', str(t.get('l'))) and (not t.get('s') or SHA_RE.fullmatch(str(t['s'])))
    return t if ok and t.get('e', 0) > time.time() else None


def song_id(sha):
    return 's' + sha[:24]       # the same file is the same song, so a second pass finds its stems


# ---------------------------------------------------------------- the web side (WSGI)

class Cloud:
    """files: put(path, bytes), read(path) -> iterator of bytes or None, exists(path).
    runs: a dict shared by every copy of this server. start(run) -> call id. alive(call id) -> bool."""

    def __init__(self, files, runs, start, alive, secret, origins='https://shotcallermv.com', runs_per_day=40, max_mb=300):
        if len(secret or '') < 32:
            raise SystemExit('PREP_TICKET_SECRET is missing or shorter than 32 characters.')
        self.files, self.runs, self.start, self.alive = files, runs, start, alive
        self.secret, self.runs_per_day, self.max_parts = secret, runs_per_day, -(-max_mb * app.MB // PART)
        self.allowed = app.origin_rule(origins)

    def __call__(self, env, start_response):
        head = [('Cache-Control', 'no-store'), ('X-Content-Type-Options', 'nosniff'), ('Vary', 'Origin')]
        o = env.get('HTTP_ORIGIN')
        if o and self.allowed(o):
            head += [('Access-Control-Allow-Origin', o), ('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS'),
                     ('Access-Control-Allow-Headers', 'Authorization, Content-Type'), ('Access-Control-Max-Age', '600')]
        try:
            status, kind, body = self.route(env)
        except app.Refused as e:
            status, kind, body = e.code, None, {'error': str(e)}
        except Exception as e:
            app.log('request error:', repr(e))
            status, kind, body = 500, None, {'error': 'The server hit an error. Try again in a minute.'}
        if kind is None:
            kind, body = 'application/json', [json.dumps(body).encode()]
        start_response('%d %s' % (status, 'OK' if status < 400 else 'Refused'), head + [('Content-Type', kind)])
        return body

    def route(self, env):
        method, path = env['REQUEST_METHOD'], env.get('PATH_INFO', '').rstrip('/')
        if method == 'OPTIONS':
            return 200, None, {}
        if path == '/health':
            return 200, None, {'ok': True}
        t = read_ticket((env.get('HTTP_AUTHORIZATION') or '').removeprefix('Bearer '), self.secret)
        if not t:
            raise app.Refused(401, 'This session has run out. Reload the page and try again.')
        if method == 'GET' and path == '/pro/health':
            return 200, None, {'ok': True, 'service': 'shotcaller-prep', 'server': True, 'features': prep.FEATURES}
        if method == 'GET' and path == '/pro/stem':
            q = parse_qs(env.get('QUERY_STRING', ''))
            song, name = (q.get('job') or [''])[0], (q.get('name') or [''])[0]
            if not app.SONG_RE.fullmatch(song) or not re.fullmatch(r'\w{1,40}', name, re.A):
                raise app.Refused(400, 'bad job or stem name')
            return 200, 'audio/flac', self.read('%s/songs/%s/flac/%s.flac' % (t['l'], song, name), 'no such stem')
        m = re.fullmatch(r'/pro/upload/([a-f0-9]{64})/(\d{1,3})', path)
        if m and method == 'PUT':
            self.owns(t, m.group(1))
            if int(m.group(2)) >= self.max_parts:
                raise app.Refused(413, 'This file is too large.')
            self.files.put('%s/up/%s/%d' % (t['l'], m.group(1), int(m.group(2))), self.body(env, PART))
            return 200, None, {'ok': True}
        if method == 'POST' and path == '/pro/jobs':
            return self.submit(t, env)
        m = re.fullmatch(r'/pro/jobs/([a-f0-9]{32})(/result)?', path)
        if m and method == 'GET':
            r = self.runs.get(m.group(1))
            if not r or r['l'] != t['l']:
                raise app.Refused(404, 'The server no longer has this run.')
            if not m.group(2):
                return 200, None, self.status(r)
            if r['state'] != 'done':
                raise app.Refused(409, 'This run is not finished.')
            return 200, 'application/json', self.read('%s/runs/%s.json' % (r['l'], r['run']), 'The server no longer has this run.')
        raise app.Refused(404, 'not found')

    def read(self, path, missing):
        body = self.files.read(path)
        if body is None:
            raise app.Refused(404, missing)
        return body

    @staticmethod
    def body(env, limit):
        try:
            n = int(env.get('CONTENT_LENGTH') or 0)
        except ValueError:
            n = 0
        if not 0 < n <= limit:
            raise app.Refused(413 if n > limit else 400, 'bad upload size')
        b = env['wsgi.input'].read(n)
        if len(b) != n:
            raise app.Refused(400, 'the upload was cut off')
        return b

    @staticmethod
    def owns(t, sha):
        if not t.get('s') or t['s'] != sha:
            raise app.Refused(403, 'This ticket is for a different song.')

    def submit(self, t, env):
        try:
            q = json.loads(self.body(env, app.MB))
            name, lyrics, parts, sections = str(q.get('name') or 'song')[:200], str(q.get('lyrics') or ''), int(q.get('parts') or 0), q.get('sections')
        except (ValueError, AttributeError, TypeError):
            raise app.Refused(400, 'the request could not be read')
        self.owns(t, t.get('s'))
        l, sha, song = t['l'], t['s'], song_id(t['s'])
        if t.get('i', 0) <= (self.runs.get('back:%s:%s' % (l, sha)) or 0):      # this song was given back: it has to be counted again
            raise app.Refused(401, 'This session has run out. Press ✦ Prep again.')
        busy = self.runs.get('active:' + l)
        busy = busy and self.runs.get(busy)
        if busy and self.status(busy)['state'] in ACTIVE:
            raise app.Refused(429, 'Another song on your key is still being prepared. Try again when it finishes.')
        day = 'day:%s:%s' % (l, time.strftime('%Y%m%d', time.gmtime()))
        n = self.runs.get(day) or 0
        if n >= self.runs_per_day:
            raise app.Refused(429, 'Your key has reached today’s limit of %d prep runs. Try again tomorrow.' % self.runs_per_day)
        if not self.files.exists('%s/songs/%s/ok' % (l, song)):
            if not 0 < parts <= self.max_parts or not all(self.files.exists('%s/up/%s/%d' % (l, sha, i)) for i in range(parts)):
                return 409, None, {'need': 'audio', 'part': PART}
        r = {'run': secrets.token_hex(16), 'l': l, 'sha': sha, 'song': song, 'name': name, 'state': 'queued', 'step': '', 'error': '',
             'created': time.time(), 'parts': parts}
        self.files.put('%s/runs/%s.ask' % (l, r['run']), json.dumps({
            'lyrics': lyrics, 'sections': sections, **{k: q.get(k) is not False for k in ('stems', 'words', 'grid')}}).encode())
        self.runs[r['run']] = r
        self.runs['active:' + l] = r['run']
        self.runs[day] = n + 1
        try:
            self.runs['call:' + r['run']] = self.start(r['run'])
        except Exception:
            self.runs[r['run']] = {**r, 'state': 'failed', 'error': 'The run could not be started. Try again.'}   # or it would block the next one
            raise
        return 202, None, self.status(r)

    def status(self, r):
        call = self.runs.get('call:' + r['run'])
        if r['state'] in ACTIVE and call and not self.alive(call):
            r = self.runs.get(r['run']) or r            # it may have finished between the two looks
            if r['state'] in ACTIVE:
                r = {**r, 'state': 'failed', 'step': '', 'error': 'The prep stopped unexpectedly. Try again.'}
                self.runs[r['run']] = r
        out = {k: r.get(k) for k in ('run', 'state', 'step', 'error', 'created')}
        if r['state'] == 'failed' and not self.files.exists('%s/songs/%s/ok' % (r['l'], r['song'])):
            # this song never worked: the app hands this to /api/prep/refund, so it isn't counted. Made once per
            # run and good for two minutes, and the ticket the song came in on stops working. runs_per_day caps
            # what anyone could still gain by failing songs on purpose.
            if not r.get('refund'):
                now = time.time()
                r = {**r, 'refund': sign('refund', {'l': r['l'], 's': r['sha'], 'e': int(now) + 120}, self.secret)}
                self.runs['back:%s:%s' % (r['l'], r['sha'])] = int(now * 1000)
                self.runs[r['run']] = r
            out['refund'] = r['refund']
        return out


# ---------------------------------------------------------------- one song

def run_song(data, runs, run, command=None):
    """Prepare one song on this machine's own disk, then copy the results into `data`."""
    r = runs[run]
    home = Path(data) / r['l']
    song, up = home / 'songs' / r['song'], home / 'up' / r['sha']

    def save(**kw):
        r.update(kw)
        runs[run] = r

    def fail(msg):
        save(state='failed', step='', error=msg)

    save(state='running', step='starting')
    ask = json.loads((home / 'runs' / (run + '.ask')).read_text())
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        here = tmp / 'songs' / r['song']
        (tmp / 'runs').mkdir()
        if (song / 'ok').is_file():
            shutil.copytree(song, here, ignore=shutil.ignore_patterns('flac'))
            src = next(here.glob('source.*'))
        else:
            here.mkdir(parents=True)
            ext = Path(r['name']).suffix.lower()
            src = here / ('source' + (ext if re.fullmatch(r'\.[a-z0-9]{1,5}', ext) else '.wav'))
            h = hashlib.sha256()
            with open(src, 'wb') as f:
                for i in range(r['parts']):
                    b = (up / str(i)).read_bytes()
                    h.update(b)
                    f.write(b)
            if h.hexdigest() != r['sha']:
                return fail('The song didn’t arrive in one piece. Try again.')
        (tmp / 'runs' / (run + '.json')).write_text(json.dumps({**r, **ask, 'upload': str(src)}))
        p = subprocess.Popen((command or [sys.executable, str(Path(app.__file__).resolve()), 'work']) + [str(tmp), run],
                             stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True, errors='replace')
        with p.stderr as said:      # it can hold lyrics, so only the step name leaves this loop
            for line in said:
                m = re.match(r'\[prep\] (stems|words|grid):', line)
                if m and r['step'] != m.group(1):
                    save(step=m.group(1))
        code = p.wait()
        res, err = tmp / 'runs' / (run + '.result.json'), tmp / 'runs' / (run + '.error')
        if code or not res.is_file():
            app.log('run', run[:8], 'failed with code', code)
            return fail('The server ran out of memory on this song.' if code == -9
                        else err.read_text()[:500] if err.is_file() else 'The prep stopped unexpectedly. Try again.')
        if not (song / 'flac').is_dir():        # half the download of .wav, bit for bit the same sound
            (here / 'flac').mkdir()
            for w in sorted((here / 'stems').glob('*.wav')):
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(w), str(here / 'flac' / (w.stem + '.flac'))], check=True)
        for f in (f for f in here.rglob('*') if f.is_file()):       # contents only: no dates or permissions
            (song / f.relative_to(here)).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(f, song / f.relative_to(here))
        (home / 'runs' / (run + '.json')).write_text(res.read_text())
        (song / 'used').write_text(str(time.time()))
        (song / 'ok').write_text('1')
        shutil.rmtree(up, ignore_errors=True)
    return True


def tidy(data, days=7):
    """Delete songs, results and half-finished uploads nobody has used for `days`."""
    old, n = time.time() - days * 86400, 0
    for home in (d for d in Path(data).iterdir() if d.is_dir()):
        for d in [*home.glob('songs/*'), *home.glob('up/*'), *home.glob('runs/*')]:
            used = d / 'used'
            try:
                at = float(used.read_text()) if used.is_file() else d.stat().st_mtime
            except ValueError:
                at = 0
            if at < old:
                shutil.rmtree(d, ignore_errors=True) if d.is_dir() else d.unlink(missing_ok=True)
                n += 1
    return n
