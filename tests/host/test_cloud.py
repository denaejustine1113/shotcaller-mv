"""Hosted Auto prep (host/cloud.py): tickets, uploads in pieces, one customer's songs staying theirs, limits,
failures, cleanup. The song itself is faked.   python3 tests/host/test_cloud.py   (needs ffmpeg)"""
import hashlib, io, json, os, subprocess, sys, tempfile, time, unittest, wave
from pathlib import Path
from unittest import mock
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'host'))
import app, cloud

SECRET, SITE = 's' * 40, 'https://shotcallermv.com'
A, B = 'a' * 24, 'b' * 24
FAKE = '''
import json, os, shutil, sys
from pathlib import Path
data, run = sys.argv[1:]; runs = Path(data) / 'runs'; r = json.loads((runs / (run + '.json')).read_text())
print('[prep] words: secret lyric', file=sys.stderr, flush=True)
if 'boom' in r['lyrics']: (runs / (run + '.error')).write_text('This file could not be read as audio.'); sys.exit(1)
if 'oom' in r['lyrics']: os.kill(os.getpid(), 9)
s = Path(data) / 'songs' / r['song'] / 'stems'; again = s.is_dir(); s.mkdir(exist_ok=True)
if not again: shutil.copy(r['upload'], s / 'vocals.wav')
(runs / (run + '.result.json')).write_text(json.dumps({'job': r['song'], 'lyrics': r['lyrics'], 'grid': r['grid'], 'again': again}))
'''


def tone(n=30000, seed=1):
    b = io.BytesIO()
    with wave.open(b, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000); w.writeframes(bytes((i * seed) % 7 for i in range(n)))
    return b.getvalue()


class Files:
    def __init__(self, root): self.root = root
    def put(self, p, data): f = self.root / p; f.parent.mkdir(parents=True, exist_ok=True); f.write_bytes(data)
    def read(self, p): f = self.root / p; return iter([f.read_bytes()]) if f.is_file() else None
    def exists(self, p): return (self.root / p).exists()


class T(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory(); self.data = Path(self.dir.name) / 'data'; self.data.mkdir()
        fake = Path(self.dir.name) / 'fake.py'; fake.write_text(FAKE)
        self.runs, self.waiting, self.dead = {}, [], set()
        self.go = lambda run: (cloud.run_song(self.data, self.runs, run, [sys.executable, str(fake)]) and self.runs.update({run: {**self.runs[run], 'state': 'done'}}), self.waiting.remove(run))
        self.cloud = cloud.Cloud(Files(self.data), self.runs, lambda run: (self.waiting.append(run), run)[1], lambda c: c in self.waiting and c not in self.dead, SECRET, SITE)
        self.addCleanup(self.dir.cleanup)

    def ticket(self, l=A, s='', e=60, kind='prep', secret=SECRET): return cloud.sign(kind, {'l': l, 's': s, 'i': time.time() * 1000, 'e': time.time() + e}, secret)

    def call(self, method, path, body=b'', t=None, origin=SITE):
        path, _, q = path.partition('?'); got = {}
        env = {'REQUEST_METHOD': method, 'PATH_INFO': path, 'QUERY_STRING': q, 'CONTENT_LENGTH': str(len(body)), 'wsgi.input': io.BytesIO(body), 'HTTP_ORIGIN': origin, 'HTTP_AUTHORIZATION': 'Bearer ' + (t or '')}
        out = b''.join(self.cloud(env, lambda s, h: got.update(s=int(s[:3]), h=dict(h))))
        self.headers = got['h']
        return got['s'], json.loads(out) if got['h']['Content-Type'] == 'application/json' else out

    def send(self, audio, l=A, **q):
        sha = hashlib.sha256(audio).hexdigest(); t = self.ticket(l, sha)
        c, r = self.call('POST', '/pro/jobs', json.dumps(q).encode(), t)
        if c == 409:
            n = 0
            for i in range(0, len(audio), r['part']):
                self.assertEqual(self.call('PUT', '/pro/upload/%s/%d' % (sha, n), audio[i:i + r['part']], t)[0], 200); n += 1
            c, r = self.call('POST', '/pro/jobs', json.dumps({**q, 'parts': n}).encode(), t)
        return c, r

    def test_tickets(self):
        for bad in (None, 'x', 'x.y', self.ticket(e=-1), self.ticket(kind='refund'), self.ticket(secret='n' * 40), self.ticket(l='../x'), self.ticket() + 'a', self.ticket()[1:]):
            self.assertEqual(self.call('GET', '/pro/health', t=bad)[0], 401, bad)
        c, h = self.call('GET', '/pro/health', t=self.ticket()); self.assertTrue(c == 200 and h['server'] and 'sections' in h['features'])
        self.call('OPTIONS', '/pro/jobs'); self.assertEqual(self.headers['Access-Control-Allow-Origin'], SITE)
        self.call('OPTIONS', '/pro/jobs', origin='https://evil.com'); self.assertNotIn('Access-Control-Allow-Origin', self.headers)
        with self.assertRaises(SystemExit): cloud.Cloud(None, {}, None, None, 'short')

    def test_song_goes_through(self):
        audio = tone()
        with mock.patch.object(cloud, 'PART', 7000): c, r = self.send(audio, lyrics='la la', name='My Song.wav')
        self.assertEqual((c, r['state']), (202, 'queued')); run = r['run']; t = self.ticket()
        self.go(run)
        self.assertEqual(self.call('GET', '/pro/jobs/' + run, t=t)[1]['state'], 'done')
        res = self.call('GET', '/pro/jobs/%s/result' % run, t=t)[1]; self.assertEqual((res['lyrics'], res['again']), ('la la', False))
        c, flac = self.call('GET', '/pro/stem?job=%s&name=vocals' % res['job'], t=t); self.assertEqual((c, flac[:4]), (200, b'fLaC'))
        raw = lambda b, f: subprocess.run(['ffmpeg', '-v', 'error', '-f', f, '-i', '-', '-f', 's16le', '-'], input=b, capture_output=True, check=True).stdout
        self.assertEqual(raw(flac, 'flac'), raw(audio, 'wav'))
        self.assertFalse(list(self.data.glob('*/up/*')))                 # the pieces are gone
        self.assertNotIn('secret lyric', json.dumps(self.runs))
        # second pass: no audio sent, stems reused
        c, r2 = self.call('POST', '/pro/jobs', b'{"lyrics":"new words","grid":false}', self.ticket(s=hashlib.sha256(audio).hexdigest()))
        self.assertEqual(c, 202); self.go(r2['run'])
        res = self.call('GET', '/pro/jobs/%s/result' % r2['run'], t=t)[1]; self.assertEqual((res['lyrics'], res['again'], res['grid']), ('new words', True, False))
        # another customer sees none of it, and the same file is theirs to send
        for p in ('/pro/jobs/' + run, '/pro/jobs/%s/result' % run, '/pro/stem?job=%s&name=vocals' % res['job']): self.assertEqual(self.call('GET', p, t=self.ticket(B))[0], 404)
        self.assertEqual(self.call('POST', '/pro/jobs', b'{}', self.ticket(B, hashlib.sha256(audio).hexdigest()))[0], 409)
        for p in ('../x', 'a/b', '..'): self.assertEqual(self.call('GET', '/pro/stem?job=%s&name=vocals' % p, t=t)[0], 400)

    def test_only_the_counted_song(self):
        sha = hashlib.sha256(b'x').hexdigest()
        self.assertEqual(self.call('PUT', '/pro/upload/%s/0' % sha, b'x', self.ticket())[0], 403)
        self.assertEqual(self.call('PUT', '/pro/upload/%s/0' % sha, b'x', self.ticket(s='0' * 64))[0], 403)
        self.assertEqual(self.call('POST', '/pro/jobs', b'{}', self.ticket())[0], 403)
        # a different file sent under a counted song's ticket is caught, and nothing is kept
        t = self.ticket(s=sha); self.call('PUT', '/pro/upload/%s/0' % sha, tone(), t)
        run = self.call('POST', '/pro/jobs', b'{"parts":1}', t)[1]['run']; self.go(run)
        s = self.call('GET', '/pro/jobs/' + run, t=t)[1]; self.assertEqual(s['state'], 'failed'); self.assertIn('one piece', s['error'])
        self.assertEqual(self.call('PUT', '/pro/upload/%s/99' % sha, b'x', t)[0], 413)
        with mock.patch.object(cloud, 'PART', 3): self.assertEqual(self.call('PUT', '/pro/upload/%s/0' % sha, b'xxxx', t)[0], 413)
        for bad in (b'', b'nope', b'[1]', b'{"parts":"x"}'): self.assertEqual(self.call('POST', '/pro/jobs', bad, t)[0], 400)

    def test_failures_give_the_song_back(self):
        for lyrics, say in (('boom', 'could not be read'), ('oom', 'memory')):
            used = self.ticket(s=hashlib.sha256(tone()).hexdigest()); c, r = self.send(tone(), lyrics=lyrics); self.go(r['run'])
            s = self.call('GET', '/pro/jobs/' + r['run'], t=self.ticket())[1]
            self.assertEqual(s['state'], 'failed'); self.assertIn(say, s['error'])
            body = json.loads(cloud.base64.urlsafe_b64decode(s['refund'].split('.')[0] + '=='))
            self.assertEqual((body['l'], body['s']), (A, hashlib.sha256(tone()).hexdigest())); self.assertIsNone(cloud.read_ticket(s['refund'], SECRET))
            time.sleep(.002); self.assertEqual(self.call('GET', '/pro/jobs/' + r['run'], t=self.ticket())[1]['refund'], s['refund'])   # one per run
            # the ticket that song came in on is used up: it can't be sent again without being counted again
            self.assertEqual(self.call('POST', '/pro/jobs', b'{}', used)[0], 401)
        # a machine that vanished is noticed; it doesn't block the next try
        r = self.send(tone())[1]; self.dead.add(r['run'])
        self.assertEqual(self.call('GET', '/pro/jobs/' + r['run'], t=self.ticket())[1]['state'], 'failed'); time.sleep(.002)
        r = self.send(tone())[1]; self.go(r['run'])
        # once a song has worked, a later failure doesn't give it back
        r = self.send(tone(), lyrics='boom')[1]; self.go(r['run'])
        self.assertNotIn('refund', self.call('GET', '/pro/jobs/' + r['run'], t=self.ticket())[1])
        self.cloud.start = mock.Mock(side_effect=RuntimeError('down'))
        self.assertEqual(self.send(tone())[0], 500); self.assertEqual(self.send(tone())[0], 500)       # not 429

    def test_limits(self):
        self.send(tone()); self.assertEqual(self.send(tone(seed=2))[0], 429); self.assertEqual(self.send(tone(), l=B)[0], 202)
        self.dead.update(self.waiting); self.cloud.runs_per_day = 1
        c, r = self.send(tone(seed=2)); self.assertEqual(c, 429); self.assertIn('limit of 1', r['error'])

    def test_tidy(self):
        r = self.send(tone())[1]; self.go(r['run']); self.send(tone(seed=2), l=B)
        self.assertEqual(cloud.tidy(self.data, 7), 0)
        for f in self.data.rglob('*'): os.utime(f, (1, 1))
        song = next(self.data.glob(A + '/songs/*'))
        cloud.tidy(self.data, 7); self.assertTrue(song.is_dir())         # used today, whatever the file dates say
        (song / 'used').write_text('1'); cloud.tidy(self.data, 7)
        self.assertEqual([f for f in self.data.rglob('*') if f.is_file()], [])


if __name__ == '__main__':
    unittest.main()
