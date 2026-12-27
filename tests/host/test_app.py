"""The prep server (host/app.py): sign-in, uploads, the job line, restarts and cleanup.
The song itself is faked, so this needs no audio libraries.   python3 tests/host/test_app.py"""
import json, os, sys, tempfile, threading, time, unittest, urllib.error, urllib.request
from pathlib import Path
from unittest import mock
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'host'))
import app

CODE = 'c' * 64
SITE = 'https://shotcallermv.com'
FAKE = '''
import json, sys, time, os
from pathlib import Path
data, run = sys.argv[1:]; runs = Path(data) / 'runs'
r = json.loads((runs / (run + '.json')).read_text())
print('[prep] stems: splitting', file=sys.stderr, flush=True)
if 'slow' in r['name']: time.sleep(60)
if 'boom' in r['name']: (runs / (run + '.error')).write_text('no good'); sys.exit(1)
if 'oom' in r['name']: os.kill(os.getpid(), 9)
s = Path(data) / 'songs' / r['song'] / 'stems'; s.mkdir(parents=True, exist_ok=True)
(s / 'vocals.wav').write_bytes(Path(r['upload']).read_bytes())
(runs / (run + '.result.json')).write_text(json.dumps({'job': r['song'], 'lyrics': r['lyrics'], 'sections': r['sections'], 'grid': r['grid']}))
'''


def form(name='song.wav', audio=b'RIFF\r\n--not the mark\r\n\x00\xff', **fields):
    b = b''
    for k, v in fields.items():
        b += b'--XX\r\nContent-Disposition: form-data; name="%s"\r\n\r\n%s\r\n' % (k.encode(), v.encode())
    if audio is not None:
        b += b'--XX\r\nContent-Disposition: form-data; name="audio"; filename="%s"\r\nContent-Type: audio/wav\r\n\r\n%s\r\n' % (name.encode(), audio)
    return b + b'--XX--\r\n'


class T(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory(); self.data = Path(self.dir.name)
        (self.data / 'fake.py').write_text(FAKE)
        self.lines = []; self.up()

    def up(self, work=True, **kw):
        kw = {'min_free': 0, **kw}
        self.line = app.Line(self.data, command=[sys.executable, str(self.data / 'fake.py'), str(self.data)], **kw)
        self.srv = app.make_server(self.line, CODE, SITE + ', https://shotcaller-mv-*.vercel.app', port=0, host='127.0.0.1', max_upload=app.MB)
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.t = threading.Thread(target=self.line.loop, daemon=True)
        if work: self.t.start()

    def down(self):
        self.line.stop(); self.srv.shutdown(); self.srv.server_close()
        if self.t.is_alive(): self.t.join(5)

    def tearDown(self):
        self.down(); self.dir.cleanup()

    def call(self, path, body=None, code=CODE, origin=SITE, method=None):
        h = {'Origin': origin, 'Content-Type': 'multipart/form-data; boundary=XX'}
        if code: h['Authorization'] = 'Bearer ' + code
        q = urllib.request.Request('http://127.0.0.1:%d%s' % (self.srv.server_address[1], path), data=body, headers=h, method=method)
        try: a = urllib.request.urlopen(q, timeout=10)
        except urllib.error.HTTPError as e: a = e
        self.headers = a.headers; raw = a.read()
        return a.status, json.loads(raw) if (a.headers.get('Content-Type') or '').endswith('json') else raw

    def until(self, run, *states):
        for _ in range(100):
            s = self.call('/pro/jobs/' + run)[1]
            if s['state'] in states: return s
            time.sleep(.05)
        self.fail(s)

    def submit(self, *a, **kw):
        c, r = self.call('/pro/jobs', form(*a, **kw)); self.assertEqual(c, 202, r); return r['run']

    def test_sign_in(self):
        self.assertEqual(self.call('/health', code=None), (200, {'ok': True}))
        for bad in (None, 'x' * 64, '\u00e9'):
            for p, b in (('/pro/health', None), ('/pro/jobs', form(audio=b'a' * 500000)), ('/pro/stem?job=a&name=b', None)):
                self.assertEqual(self.call(p, b, code=bad and bad.encode().decode('latin-1'))[0], 401)
        c, h = self.call('/pro/health'); self.assertTrue(c == 200 and h['server'] and 'sections' in h['features'])
        self.assertFalse(list(self.line.runs.iterdir()))
        with self.assertRaises(SystemExit): app.make_server(self.line, 'short', port=0)

    def test_only_our_sites(self):
        for o, ok in ((SITE, 1), ('https://shotcaller-mv-git-x-team.vercel.app', 1), ('https://evil.com', 0), ('https://shotcallermv.com.evil.com', 0), ('https://shotcaller-mv-a.evil.com/.vercel.app', 0)):
            c, _ = self.call('/pro/jobs', origin=o, method='OPTIONS', code=None)
            self.assertEqual((c, self.headers.get('Access-Control-Allow-Origin')), (204, o if ok else None))

    def test_song_goes_through(self):
        audio = os.urandom(300000) + b'\r\n--X\r\n'
        run = self.submit('Count Down é.wav', audio, lyrics='hello\nthere', sections='[{"name":"V","start":1,"lines":["hello"]}]', grid='0')
        s = self.until(run, 'done', 'failed'); self.assertEqual(s['state'], 'done')
        c, r = self.call('/pro/jobs/%s/result' % run)
        self.assertEqual((r['lyrics'], r['sections'][0]['start'], r['grid']), ('hello\nthere', 1, False))
        self.assertEqual(self.call('/pro/stem?job=%s&name=vocals' % r['job']), (200, audio))
        self.assertFalse(list(self.line.runs.glob('*.upload*')) + list(self.line.tmp.iterdir()))
        again = self.submit(job=r['job']); self.until(again, 'done')     # second pass: same song folder
        self.assertEqual(self.call('/pro/jobs/%s/result' % again)[1]['job'], r['job'])
        gone = self.submit(job='../../etc'); self.until(gone, 'done')
        self.assertNotIn('..', self.call('/pro/jobs/%s/result' % gone)[1]['job'])

    def test_refusals(self):
        self.assertEqual(self.call('/pro/jobs', form(audio=b'a' * 2 * app.MB))[0], 413)
        self.assertEqual(self.call('/pro/jobs', form(audio=None, lyrics='x'))[0], 400)
        self.assertEqual(self.call('/pro/jobs', form()[:-30])[0], 400)
        self.assertEqual(self.call('/pro/jobs', form(sections='{oops'))[0], 400)
        for p in ('/pro/stem?job=..&name=x', '/pro/stem?job=a&name=../x', '/pro/stem'): self.assertEqual(self.call(p)[0], 400)
        self.assertEqual(self.call('/pro/jobs/' + 'a' * 32)[0], 404)
        self.assertEqual(self.call('/../app.py')[0], 404)

    def test_failures_dont_stop_the_line(self):
        a, b, c = self.submit('boom.wav'), self.submit('oom.wav'), self.submit('fine.wav')
        self.assertEqual(self.until(a, 'failed')['error'], 'no good')
        self.assertIn('memory', self.until(b, 'failed')['error'])
        self.until(c, 'done'); self.assertEqual(self.call('/pro/jobs/%s/result' % a)[0], 409)

    def test_line_cancel_and_restart(self):
        a = self.submit('slow.wav')
        for _ in range(100):
            if self.call('/pro/jobs/' + a)[1]['step'] == 'stems': break
            time.sleep(.05)
        b = self.submit('fine.wav'); s = self.call('/pro/jobs/' + b)[1]
        self.assertEqual((s['state'], s['ahead']), ('queued', 1))
        self.down(); self.up(work=False)                                  # restart: both still in line, in order
        self.assertEqual([self.call('/pro/jobs/' + x)[1]['state'] for x in (a, b)], ['queued', 'queued'])
        self.t.start(); self.until(a, 'running')
        self.assertEqual(self.call('/pro/jobs/%s/cancel' % a, b'')[1]['state'], 'cancelled')
        self.until(b, 'done'); self.assertEqual(self.call('/pro/jobs/' + a)[1]['state'], 'cancelled')

    def test_full_line_and_disk(self):
        self.down(); self.up(work=False, max_waiting=2)
        self.submit(); self.submit(); self.assertEqual(self.call('/pro/jobs', form())[0], 429)
        self.down(); self.up(work=False, min_free=1 << 60); self.assertEqual(self.call('/pro/jobs', form())[0], 507)

    def test_timeout(self):
        self.down(); self.up(timeout=1)
        self.assertIn('longer', self.until(self.submit('slow.wav'), 'failed')['error'])

    def test_half_made_stems_are_never_reused(self):
        self.down(); self.up(work=False); r = self.line.all[self.submit()]; calls = []
        stems = self.line.songs / r['song'] / 'stems'; stems.mkdir(parents=True); (stems / 'drums.wav').touch()   # killed halfway
        def run(audio, lyrics='', out=None, stems=True, words=True, grid=True, **kw):
            calls.append((stems, words)); d = out / 'stems'
            if stems: d.mkdir(); (d / 'vocals.wav').touch()
            if words and len(calls) == 2: raise RuntimeError('died while timing words')
            return {'stems': {f.stem: str(f) for f in d.glob('*.wav')}}
        probe = type('P', (), {'stdout': '200.0'})
        with mock.patch.object(app.prep, 'run', run), mock.patch.object(app.subprocess, 'run', lambda *a, **k: probe):
            with self.assertRaises(SystemExit): app.work(self.data, r['run'])
            app.work(self.data, r['run'])
        self.assertEqual(calls, [(True, False), (False, True), (False, True)])     # the retry kept the finished stems
        res = json.loads((self.line.runs / (r['run'] + '.result.json')).read_text())
        self.assertEqual(list(res['stem_urls']), ['vocals'])

    def test_cleanup(self):
        run = self.submit(); self.until(run, 'done'); r = self.line.all[run]; song = self.line.songs / r['song']
        self.line.tidy(); self.assertTrue(song.is_dir())
        old = time.time() - 15 * 86400; self.line.save(r, finished=old); os.utime(song, (old, old))
        waiting = self.line.songs / 'keep'; waiting.mkdir(); self.line.tidy()
        self.assertFalse(song.exists() or list(self.line.runs.glob(run + '*'))); self.assertTrue(waiting.exists())


if __name__ == '__main__': unittest.main()
