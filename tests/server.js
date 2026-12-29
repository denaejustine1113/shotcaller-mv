// ⚙ Auto prep → My server: the app against the REAL host/app.py (the song itself is faked, so no
// audio libraries): address + code, the job line, a reload mid-run, a server that goes away, the separated vocal.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js'); const { serve } = require('../tools/serve.js');
const { spawn } = require('child_process'); const fs = require('fs'), os = require('os'), path = require('path');
const CODE = 'k'.repeat(64), HOLD = path.join(os.tmpdir(), 'sc-hold-' + process.pid);
const PY = `
import sys, threading, json
sys.path.insert(0, ${JSON.stringify(path.resolve(__dirname, '../host'))}); import app
data, origin, port = sys.argv[1:]
line = app.Line(data, min_free=0, command=[sys.executable, data + '/fake.py', data])
s = app.make_server(line, '${CODE}', origin, port=int(port), host='127.0.0.1')
threading.Thread(target=line.loop, daemon=True).start()
print(s.server_address[1], flush=True); s.serve_forever()`;
const FAKE = `
import json, sys, time, os, shutil
from pathlib import Path
data, run = sys.argv[1:]; runs = Path(data) / 'runs'; r = json.loads((runs / (run + '.json')).read_text())
print('[prep] ' + ('stems' if r['stems'] and not r['name'].startswith('x') else 'words') + ': go', file=sys.stderr, flush=True)
while os.path.exists(${JSON.stringify(HOLD)}): time.sleep(.05)
if 'BOOM' in r['lyrics']: (runs / (run + '.error')).write_text('This file could not be read as audio.'); sys.exit(1)
s = Path(data) / 'songs' / r['song'] / 'stems'; s.mkdir(parents=True, exist_ok=True)
for n in ('drums', 'vocals'): shutil.copy(r['upload'], s / (n + '.wav'))
words = [{'word': w, 'start': 1 + i * .5, 'end': 1.4 + i * .5, 'score': .9} for i, w in enumerate(r['lyrics'].split() or ['heard', 'this'])] if r['words'] else []
(runs / (run + '.result.json')).write_text(json.dumps({'version': 1, 'words': words, 'meta': {'model': 'whisper-medium', 'mode': 'align'}, 'grid': {'bpm': 96.5, 'beat_offset': .84} if r['grid'] else None,
  'song': r['name'], 'job': r['song'], 'stems': {n: 'songs/x/stems/' + n + '.wav' for n in ('drums', 'vocals')}, 'stem_urls': {n: '/pro/stem?job=' + r['song'] + '&name=' + n for n in ('drums', 'vocals')}}))
`;
(async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'sc-srv-')); fs.writeFileSync(data + '/fake.py', FAKE); fs.writeFileSync(data + '/srv.py', PY);
  const site = await serve(); let py = null;
  const up = port => new Promise(r => { py = spawn('python3', [data + '/srv.py', data, new URL(site).origin, String(port || 0)], { stdio: ['ignore', 'pipe', 'ignore'] }); py.stdout.once('data', d => r(String(d).trim())); });
  const down = () => new Promise(r => { py.once('exit', r); py.kill('SIGKILL'); });
  const port = await up(), url = 'http://127.0.0.1:' + port;
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1100 } }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  let pc = 0; await pg.route('http://127.0.0.1:8766/**', r => { pc++; r.abort(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded', '1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.renderVals){ window.__inst = sn.logic; break; } f = f.return; } if(window.__inst) break; } __inst._srvEvery = 100; });
  const open = async q => { await pg.goto(site + (q || '')); await pg.waitForFunction(() => document.querySelector('button')); await pg.waitForTimeout(700); await hook(); };
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const st = f => pg.evaluate(f), until = (f, ms) => pg.waitForFunction(f, null, { timeout: ms || 15000 }).then(() => true, () => false);
  const lyrics = t => pg.evaluate(t => new Promise(r => __inst.updateProject(p => ({ ...p, meta: { ...p.meta, lyrics: t }, secMarksSkip: true }), r)), t);

  // 1. the choice is hidden until asked for, then takes an address and a code
  await open(); await st(() => __inst.onOpenLocalPrep()); await pg.waitForTimeout(200);
  check('My server is hidden for everyone else', await pg.locator('button[data-os="srv"]').count() === 0);
  await open('?server=1'); await st(() => __inst.onOpenLocalPrep()); await pg.locator('button[data-os="srv"]').click(); await pg.waitForTimeout(200);
  check('server tab replaces the PC steps', await pg.locator('[data-lpsrv]').count() === 1 && await pg.locator('[data-lpmodal] pre').count() === 0);
  const say = async () => { await until(() => __inst.state.lpTest && __inst.state.lpTest !== 'Checking…'); return st(() => __inst.state.lpTest); };
  const go = pg.locator('[data-lpmodal] button:has-text("Use my server")');
  await go.click(); check('needs an address', /address first/.test(await say()), await say());
  await pg.locator('[data-srvurl]').fill('http://example.com'); await pg.locator('[data-srvcode]').fill('nope'); await go.click(); await pg.waitForTimeout(100);
  check('needs https', /https/.test(await say()), await say());
  await pg.locator('[data-srvurl]').fill(url + '/'); await go.click(); await pg.waitForTimeout(400);
  check('wrong code is named', /code is wrong/.test(await say()), await say());
  check('nothing turned on yet', await st(() => !__inst.state.localPrep && !localStorage.getItem('sc_prep_srv')));
  await pg.locator('[data-srvcode]').fill(CODE); await go.click(); await until(() => __inst._srvOn()); 
  check('connected', /Connected to your server/.test(await say()) && await st(() => __inst.state.localPrep), await say());
  if(process.env.SHOT) await pg.screenshot({ path: process.env.SHOT });
  await st(() => __inst.onCloseLocalPrep());

  // 2. upload with lyrics → the line, the step on the button, words + grid + stems
  await lyrics('[Verse 1]\nhello there');
  fs.writeFileSync(HOLD, '');
  await st(() => __inst.setState({ view: 'timeline', wfStep: 1, subStep: 1 })); await pg.waitForTimeout(200);
  await pg.locator('label:has(input[accept="audio/*"]) input').first().setInputFiles(path.resolve(__dirname, 'media/song.wav'));
  check('step shows on the button', await until(() => __inst.renderVals().prepBtnShort === '◌ Separating the vocal…'), await st(() => __inst.renderVals().prepBtnShort));

  // 3. reload in the middle, with the server away for a moment: the same run is picked up
  await down(); check('says it is reconnecting', await until(() => __inst.state.prepStep === 'Reconnecting'));
  await open(); await up(port); await until(() => __inst.state.txBusy);
  fs.unlinkSync(HOLD);
  check('run finishes after reload', await until(() => __inst.state.project.vocalId === 'vocals' && !__inst.state.txBusy), await st(() => [__inst.state.txBusy, __inst.state.prepStep, __inst.state.dockNotes]));
  let r = await st(() => ({ job: __inst.state.project.prepJob, left: localStorage.getItem('sc_prep_run'), bpm: __inst.state.project.bpm, marks: __inst.state.markOn }));
  check('vocal, grid and song folder arrive; section marks are asked for', /^song-/.test(r.job) && !r.left && r.bpm === 96.5 && r.marks, r);
  check('one run only', fs.readdirSync(data + '/runs').filter(f => /^[0-9a-f]+\.json$/.test(f)).length === 1, fs.readdirSync(data + '/runs'));

  // 4. sheet saved → second pass in the same song folder
  await lyrics('[Verse 1]\nhello there my love'); await st(() => __inst._alignPass2());
  r = await st(() => __inst._alignment.words.length); check('second pass times the words', r === 4 && fs.readdirSync(data + '/songs').length === 1, r);

  // 5. failures are said plainly, and never send you to a Python prompt
  await lyrics('[Verse 1]\nBOOM'); const p5 = st(() => __inst.onRunPrep()); await until(() => __inst.state.dlg);
  r = await st(() => __inst.state.dlg.msg); check('server’s reason is shown', /could not be read as audio/.test(r) && !/python/.test(r), r);
  await st(() => __inst._closeDlg(true)); await p5; check('failed run is forgotten', await st(() => !localStorage.getItem('sc_prep_run') && !__inst.state.txBusy));
  await down(); await lyrics('[Verse 1]\nhello'); const p6 = st(() => __inst.onRunPrep()); await until(() => __inst.state.dlg);
  r = await st(() => __inst.state.dlg.msg); check('unreachable → Tailscale hint', /Tailscale/.test(r), r); await st(() => __inst._closeDlg(true)); await p6;

  // 6. the code never leaves this browser, and the PC choice still works
  const saved = await pg.evaluate(async () => { let f = null; const o = __inst._saveFile; __inst._saveFile = async (n, b) => { f = b; }; await __inst.onSaveProject(); __inst._saveFile = o; return f ? f.text() : ''; });
  check('code is not in a saved project', saved.length > 100 && !saved.includes(CODE), saved.length);
  check('the PC service was never called', pc === 0, pc);
  await st(() => __inst.onOpenLocalPrep()); await pg.locator('button[data-os="linux"]').click(); await pg.locator('[data-lpmodal] button:has-text("Use this computer instead")').click(); await pg.waitForTimeout(300);
  check('back to this computer', await st(() => !__inst._srvOn() && __inst.state.localPrep) && pc > 0, pc);
  console.log('errors', errs); console.log(fails ? fails + ' FAILED' : 'all passed'); fs.rmSync(data, { recursive: true, force: true }); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
