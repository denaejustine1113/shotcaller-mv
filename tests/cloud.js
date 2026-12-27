// ⚙ Auto prep → Hosted (Pro): the app against the REAL host/cloud.py (the song itself is faked) with tickets from
// the REAL server/prep.ts. Stripe's part (the count) is a small stand-in; tests/api covers the real one.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js'); const { serve } = require('../tools/serve.js');
const { spawn } = require('child_process'); const fs = require('fs'), os = require('os'), path = require('path');
const SECRET = 'q'.repeat(40), SUB = 'sub_ABCdef123456', KEY = 'SCM-' + SUB + '-0123456789ABCDEF', HOLD = path.join(os.tmpdir(), 'sc-chold-' + process.pid);
const PY = `
import sys, threading, json
from pathlib import Path
from socketserver import ThreadingMixIn
from wsgiref.simple_server import make_server, WSGIServer, WSGIRequestHandler
sys.path.insert(0, ${JSON.stringify(path.resolve(__dirname, '../host'))}); import cloud
cloud.PART = 100000
data, origin = Path(sys.argv[1]) / 'vol', sys.argv[2]; data.mkdir(); runs, live = {}, {}
class Files:
    def put(self, p, b): f = data / p; f.parent.mkdir(parents=True, exist_ok=True); f.write_bytes(b); 'up/' in p and print('piece', flush=True)
    def read(self, p): f = data / p; return iter([f.read_bytes()]) if f.is_file() else None
    def exists(self, p): return (data / p).exists()
def go(run):
    if cloud.run_song(data, runs, run, [sys.executable, sys.argv[1] + '/fake.py']): runs[run] = {**runs[run], 'state': 'done'}
def start(run): live[run] = threading.Thread(target=go, args=(run,)); live[run].start(); print('run', flush=True); return run
class S(ThreadingMixIn, WSGIServer): daemon_threads = True
class Q(WSGIRequestHandler):
    def log_message(self, *a): pass
s = make_server('127.0.0.1', 0, cloud.Cloud(Files(), runs, start, lambda c: live[c].is_alive(), '${SECRET}', origin), S, Q)
print('port', s.server_address[1], flush=True); s.serve_forever()`;
const FAKE = `
import json, sys, time, os, shutil
from pathlib import Path
data, run = sys.argv[1:]; runs = Path(data) / 'runs'; r = json.loads((runs / (run + '.json')).read_text())
print('[prep] stems: go', file=sys.stderr, flush=True)
while os.path.exists(${JSON.stringify(HOLD)}): time.sleep(.05)
if 'BOOM' in r['lyrics']: (runs / (run + '.error')).write_text('This file could not be read as audio.'); sys.exit(1)
s = Path(data) / 'songs' / r['song'] / 'stems'; s.mkdir(parents=True, exist_ok=True)
for n in ('drums', 'vocals'): shutil.copy(r['upload'], s / (n + '.wav'))
words = [{'word': w, 'start': 1 + i * .5, 'end': 1.4 + i * .5, 'score': .9} for i, w in enumerate(r['lyrics'].split() or ['heard', 'this'])] if r['words'] else []
(runs / (run + '.result.json')).write_text(json.dumps({'version': 1, 'words': words, 'meta': {'model': 'whisper-medium', 'mode': 'align'}, 'grid': {'bpm': 96.5, 'beat_offset': .84} if r['grid'] else None,
  'song': r['name'], 'job': r['song'], 'stems': {n: 'x' for n in ('drums', 'vocals')}, 'stem_urls': {n: '/pro/stem?job=' + r['song'] + '&name=' + n for n in ('drums', 'vocals')}}))
`;
(async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'sc-cloud-')); fs.writeFileSync(data + '/fake.py', FAKE); fs.writeFileSync(data + '/srv.py', PY);
  const site = await serve(); let pieces = 0, runs = 0, url = '';
  const py = spawn('python3', [data + '/srv.py', data, new URL(site).origin], { stdio: ['ignore', 'pipe', process.env.DEBUG ? 'inherit' : 'ignore'] });
  await new Promise(r => py.stdout.on('data', d => String(d).split('\n').forEach(l => { if(l === 'piece') pieces++; if(l === 'run') runs++; if(l.startsWith('port ')){ url = 'http://127.0.0.1:' + l.slice(5); r(); } })));
  Object.assign(process.env, { PREP_CLOUD_URL: url, PREP_TICKET_SECRET: SECRET, PREP_SONGS_PER_MONTH: '2' });
  const { ticket, refundedSong } = await import('../server/prep.ts');
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1100 } }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  let pc = 0, open = false, songs = [], asked = 0; await pg.route('http://127.0.0.1:8766/**', r => { pc++; r.abort(); });
  const say = (r, status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) }), count = () => ({ used: songs.length, limit: 2, resets: '2027-01-01' });
  await pg.route('**/api/config', r => say(r, 200, { checkout: true, prep: open ? { songs: 2 } : null }));
  await pg.route('**/api/license/*', r => say(r, 200, { valid: true }));
  await pg.route('**/api/prep', r => { const q = JSON.parse(r.request().postData()); asked++;
    if(q.key !== KEY) return say(r, 403, { error: 'That key wasn’t accepted.' });
    if(q.song && !songs.includes(q.song)){ if(songs.length >= 2) return say(r, 429, { error: 'You’ve used all 2 songs for this month. The count starts over on 2027-01-01.', limitReached: true, ...count() }); songs.push(q.song); }
    return say(r, 200, { ticket: ticket(SUB, q.song || ''), url, ...count() }); });
  await pg.route('**/api/prep/refund', r => { const s = refundedSong(JSON.parse(r.request().postData()).refund, SUB); songs = songs.filter(x => x !== s); return say(r, 200, count()); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded', '1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.renderVals){ window.__inst = sn.logic; break; } f = f.return; } if(window.__inst) break; } __inst._srvEvery = 100; });
  const load = async () => { await pg.goto(site); await pg.waitForFunction(() => document.querySelector('button')); await pg.waitForTimeout(700); await hook(); };
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const st = f => pg.evaluate(f), until = (f, ms) => pg.waitForFunction(f, null, { timeout: ms || 15000 }).then(() => true, () => false);
  const lyrics = t => pg.evaluate(t => new Promise(r => __inst.updateProject(p => ({ ...p, meta: { ...p.meta, lyrics: t }, secMarksSkip: true }), r)), t);
  const song = f => pg.locator('label:has(input[accept="audio/*"]) input').first().setInputFiles(f);
  const other = n => { const f = data + '/song' + n + '.wav', w = fs.readFileSync(path.resolve(__dirname, 'media/song.wav')); w[w.length - 1] ^= n; fs.writeFileSync(f, w); return f; };

  // 1. nobody sees it until the site has it set up; then free users are pointed to Pro
  await load(); await st(() => __inst.onOpenLocalPrep()); await pg.waitForTimeout(200);
  check('hidden until it is set up', await pg.locator('button[data-os="cloud"]').count() === 0);
  open = true; await load(); await st(() => __inst.onOpenLocalPrep()); await pg.locator('button[data-os="cloud"]').click(); await pg.waitForTimeout(200);
  check('the tab says what Pro includes', /2 songs a month/.test(await pg.locator('[data-lpcloud]').innerText()) && await pg.locator('[data-lpmodal] pre').count() === 0);
  await pg.locator('[data-lpmodal] button:has-text("Get Pro")').click(); await pg.waitForTimeout(200);
  check('free: opens the Pro window, nothing turned on', /Hosted Auto prep comes with Pro/.test(await pg.locator('[data-promodal]').innerText()) && await st(() => !__inst.state.localPrep) && asked === 0, asked);
  await pg.locator('[data-prokey]').fill(KEY); await pg.locator('[data-promodal] button:has-text("Activate")').click(); await until(() => __inst.state.pro); await st(() => __inst.onProClose());

  // 2. Pro: on, count shown
  await st(() => __inst.onOpenLocalPrep()); await until(() => __inst.state.cloudUse); await pg.waitForTimeout(100);
  check('opens on the hosted tab with the count', /0 of 2 songs used this month.*January 1/.test(await pg.locator('[data-lpcloud]').innerText()), await pg.locator('[data-lpcloud]').innerText().catch(e => String(e)));
  await pg.locator('[data-lpmodal] button:has-text("Use hosted Auto prep")').click(); await until(() => /Connected/.test(__inst.state.lpTest));
  check('connected', await st(() => __inst._cloudOn() && __inst.state.localPrep && /Connected/.test(__inst.state.lpTest)), await st(() => __inst.state.lpTest));
  if(process.env.SHOT) await pg.screenshot({ path: process.env.SHOT });
  await st(() => __inst.onCloseLocalPrep());

  // 3. upload: sent in pieces, the page reloads halfway, words + grid + stems still arrive
  await lyrics('[Verse 1]\nhello there'); fs.writeFileSync(HOLD, '');
  await st(() => __inst.setState({ view: 'timeline', wfStep: 1, subStep: 1 })); await pg.waitForTimeout(200); await song(path.resolve(__dirname, 'media/song.wav'));
  check('step shows on the button', await until(() => __inst.renderVals().prepBtnShort === '◌ Splitting stems…'), await st(() => [__inst.renderVals().prepBtnShort, __inst.state.dockNotes]));
  const sent = pieces; check('sent in pieces', sent === Math.ceil(fs.statSync(path.resolve(__dirname, 'media/song.wav')).size / 100000) && sent > 1, sent);
  await load(); await until(() => __inst.state.txBusy); fs.unlinkSync(HOLD);
  check('finishes after a reload', await until(() => (__inst.state.project.stemNames || []).length === 2 && !__inst.state.txBusy), await st(() => [__inst.state.prepStep, __inst.state.dockNotes]));
  check('one run, one song counted', runs === 1 && songs.length === 1, [runs, songs.length]);

  // 4. second pass: nothing sent again, nothing counted again
  await lyrics('[Verse 1]\nhello there my love'); await st(() => __inst._alignPass2());
  check('second pass is free and sends no audio', await st(() => __inst._alignment.words.length) === 4 && pieces === sent && songs.length === 1 && runs === 2, [pieces, songs.length, runs]);

  // 5. a song that fails isn't counted; at the limit the reason is said plainly
  const prep = async () => { let over = false; const p = st(() => __inst.onRunPrep()).then(() => { over = true; }); while(!over && !await st(() => !!__inst.state.dlg)) await pg.waitForTimeout(50); const m = await st(() => __inst.state.dlg ? __inst.state.dlg.msg : ''); await st(() => __inst.state.dlg && __inst._closeDlg(true)); await p; return m; };
  const put = async n => { await load(); await st(() => __inst.setState({ view: 'timeline', wfStep: 1, subStep: 1 })); await lyrics(''); await st(() => new Promise(r => __inst.setState({ localPrep: false }, r))); await song(other(n)); await pg.waitForTimeout(1500); await st(() => new Promise(r => __inst.setState({ localPrep: true }, r))); };
  await put(1); await lyrics('[Verse 1]\nBOOM'); let m = await prep();
  check('failed song: reason shown, not counted', /could not be read as audio/.test(m) && songs.length === 1, [m, songs.length]);
  await lyrics('[Verse 1]\nhello'); m = await prep(); check('a second song works', m === '' && songs.length === 2, [m, songs.length]);
  await put(2); await lyrics('[Verse 1]\nhello'); m = await prep();
  check('third song: limit is explained', /^You’ve used all 2 songs/.test(m) && songs.length === 2, m);
  await st(() => __inst.onOpenLocalPrep()); await pg.waitForTimeout(300);
  check('count is up to date', /2 of 2/.test(await pg.locator('[data-lpcloud]').innerText()));

  // 6. key removed → said plainly, never falls back to calling this computer; the PC choice still works
  await st(() => { __inst.onCloseLocalPrep(); __inst._writeLic(null); }); m = await prep();
  check('no key → points to Pro', /comes with Pro/.test(m) && pc === 0, [m, pc]);
  await st(() => __inst.onOpenLocalPrep()); await pg.locator('button[data-os="win"]').click(); await pg.locator('[data-lpmodal] button:has-text("Use this computer instead")').click(); await pg.waitForTimeout(300);
  check('back to this computer', await st(() => !__inst._srvOn() && __inst.state.localPrep) && pc > 0, pc);
  console.log('errors', errs); console.log(fails ? fails + ' FAILED' : 'all passed'); py.kill('SIGKILL'); fs.rmSync(data, { recursive: true, force: true }); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
