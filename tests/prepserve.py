# prep.py serve while a song is being worked on (run() is faked, no models needed):
# the health check answers, another song gets a clear "still working", the same song sent
# again (page reloaded) waits for the run already going, and jobs run on the main thread.
import json, sys, threading, time, tempfile, urllib.request, urllib.error
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'tools' / 'prep'))
import prep

PORT = 18766
prep.DEFAULT_OUT = Path(tempfile.mkdtemp())
prep._preflight = lambda: (None, [])
runs, free, fails = [], threading.Event(), []

def fake(src, lyrics, out=None, **o):
    runs.append((lyrics, threading.current_thread() is threading.main_thread()))
    if lyrics == 'boom':
        raise RuntimeError('boom')
    free.wait(20)
    return {'words': [], 'stems': {}, 'lyrics': lyrics}
prep.run = fake

def post(lyrics, name='a.wav'):
    b = 'x%d' % time.time_ns()
    body = ('--%s\r\nContent-Disposition: form-data; name="lyrics"\r\n\r\n%s\r\n--%s\r\nContent-Disposition: form-data; name="audio"; filename="%s"\r\nContent-Type: audio/wav\r\n\r\nRIFF\r\n--%s--\r\n' % (b, lyrics, b, name, b)).encode()
    try:
        r = urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:%d/pro/transcribe' % PORT, body, {'Content-Type': 'multipart/form-data; boundary=' + b}), timeout=30)
        return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        return e.code, json.load(e)

def health():
    return json.load(urllib.request.urlopen('http://127.0.0.1:%d/pro/health' % PORT, timeout=3))

def check(name, ok, got=None):
    print(('ok   ' if ok else 'FAIL ') + name + ('' if ok else ' -> %r' % (got,)))
    if not ok: fails.append(name)

def client():
    try:
        for _ in range(50):
            try: h = health(); break
            except OSError: time.sleep(0.1)
        check('idle: healthy, not busy', h['ok'] and h['busy'] is None, h)
        got = []
        ts = [threading.Thread(target=lambda: got.append(post('one'))) for _ in range(2)]
        ts[0].start(); time.sleep(0.5); ts[1].start(); time.sleep(0.5)
        h = health(); check('health answers during a run and names the song', (h['busy'] or {}).get('song') == 'a.wav', h)
        c, d = post('two'); check('another song is told to wait', c == 409 and 'still working' in d['error'] and d['busy']['song'] == 'a.wav', (c, d))
        free.set(); [t.join(20) for t in ts]
        check('the same song sent twice is one run, both answered', len(runs) == 1 and len(got) == 2 and all(c == 200 for c, _ in got) and got[0][1]['job'] == got[1][1]['job'], (runs, got))
        c, d = post('one'); check('asked again after it finished: same result, no new run', c == 200 and len(runs) == 1, (c, runs))
        c, d = post('boom'); check('an error is reported', c == 500 and d['error'] == 'boom', (c, d))
        c, d = post('two'); check('and the next song still runs', c == 200 and len(runs) == 3, (c, runs))
        check('runs happen on the main thread', all(m for _, m in runs), runs)
    except Exception as e:
        check('no exception', False, e)
    import os
    print('FAILED: ' + ', '.join(fails) if fails else 'all passed', flush=True)
    os._exit(1 if fails else 0)

threading.Thread(target=client, daemon=True).start()
prep.serve(PORT)
