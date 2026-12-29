// Stems are not part of the app (Denae, 2026-12-29): no chips, lanes, strip or notices, also for a project
// saved when they were. Only the vocal the prep separates is fetched, for the word editor.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path'), fs = require('fs');
const STEM_DIR = process.env.STEM_DIR || require('os').tmpdir();
// test tones standing in for stems (130 s, 8 kHz mono, like tests/media/song.wav)
function writeWav(file, fn){ const sr = 8000, n = sr * 130, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for(let i = 0; i < n; i++){ const v = Math.max(-1, Math.min(1, fn(i / sr))); b.writeInt16LE(Math.round(v * 32767), 44 + i * 2); } fs.writeFileSync(file, b); }
const tones = { drums: t => (t % 0.5 < 0.1 ? ((Math.floor(t / 0.5) % 4 === 0) ? 1 : 0.4) * Math.exp(-(t % 0.5) * 60) * Math.sin(2 * Math.PI * 90 * t) : 0),
  bass: t => (Math.sin(2 * Math.PI * t / 2) > 0 ? 0.5 * Math.sin(2 * Math.PI * 55 * t) : 0),
  other: t => ((t % 16) < 10 ? 0.2 * (Math.random() * 2 - 1) : 0),
  vocals_lead: t => (t > 8 && (t % 8) < 5 ? 0.6 * Math.sin(2 * Math.PI * 440 * t) : 0),
  vocals_backing: t => (t > 8 && (t % 4) < 1 ? 0.2 * Math.sin(2 * Math.PI * 660 * t) : 0) };
for(const [id, fn] of Object.entries(tones)){ const f = path.join(STEM_DIR, 'stem_' + id + '.wav'); if(!fs.existsSync(f)) writeWav(f, fn); }
const shot = (n) => path.join(process.env.SHOT_DIR || '/tmp', n);
(async () => { const PAGE = await require('../tools/serve.js').serve(); const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: Number(process.env.DSF || 1) }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0,60)); d.dismiss(); });
  await pg.addInitScript(() => { localStorage.setItem('sc_local_prep', '1'); });   // Auto prep (local) on: these tests cover the prep service
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto(PAGE); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };

  await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 1, subStep: 1 })); await pg.waitForTimeout(300);
  await pg.locator('label:has(input[accept="audio/*"]) input').first().setInputFiles(path.resolve(__dirname, 'media/song.wav')); await pg.waitForTimeout(3000);
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, bpm: 120, beatOffset: 0, meta: { ...p.meta, lyrics: '[Verse 1]\nhello there' } }), r)));

  const ids = ['drums', 'bass', 'other', 'vocals_lead', 'vocals_backing'], asked = [];   // an older prep.py still offers every stem
  await pg.route('http://127.0.0.1:8766/**', async route => {
    const u = new URL(route.request().url()), headers = { 'Access-Control-Allow-Origin': '*' };
    if(u.pathname === '/pro/stem'){ asked.push(u.searchParams.get('name')); return route.fulfill({ status: 200, contentType: 'audio/wav', headers, body: fs.readFileSync(path.join(STEM_DIR, 'stem_' + u.searchParams.get('name') + '.wav')) }); }
    await route.fulfill({ status: 200, contentType: 'application/json', headers, body: JSON.stringify({ words: [{ word: 'hello', start: 9, end: 9.4, score: 0.9 }], meta: { mode: 'align', model: 'whisper-small' },
      stems: Object.fromEntries(ids.map(i => [i, '/x/' + i + '.wav'])), stem_urls: Object.fromEntries(ids.map(i => [i, 'http://127.0.0.1:8766/pro/stem?job=t&name=' + i])) }) });
  });
  await pg.evaluate(() => __inst.setState({ subStep: 2 })); await pg.waitForTimeout(300);
  await pg.locator('button[title^="Runs the local prep service"]').click(); await pg.waitForTimeout(3000);
  if(await pg.evaluate(() => !!__inst.state.dlg)){ await pg.evaluate(() => __inst.onDlgOk()); await pg.waitForTimeout(1500); }
  check('Lyric Transcription page opened after prep', await pg.evaluate(() => __inst.state.showLyricsModal && __inst.state.lyrPage === 1), null);
  check('only the vocal is fetched', asked.length > 0 && asked.every(x => x === 'vocals_lead'), asked);
  await pg.evaluate(() => __inst.setState({ wordEdit: 0 })); await pg.waitForTimeout(300);
  check('the word editor plays the vocal', /Vocal only/.test(await pg.locator('[data-wfsrc]').innerText()), null);
  await pg.evaluate(() => { __inst._txCloseOk = true; __inst._closeLyricsModal(); __inst.setState({ subStep: 2 }); }); await pg.waitForTimeout(400);
  const clean = async (when) => check('no stems on screen ' + when, !/\bstems?\b/i.test(await pg.evaluate(() => document.body.innerText)) && !(await pg.evaluate(() => __inst.state.dockNotes || [])).some(n => /stem/i.test(n.text)), await pg.evaluate(() => (document.body.innerText.match(/.*\bstems?\b.*/i) || [])[0]));
  await clean('after a prep'); await pg.screenshot({ path: shot('sc-nostems.png') });
  // a project from when stems were lanes, with the drums soloed: the song itself plays, the vocal is found again
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, vocalId: undefined, stemNames: ['drums', 'vocals_lead'], stemView: { lanes: ['drums'], off: { master: true }, solo: 'drums', shown: true } }), r)));
  await pg.waitForTimeout(600); await pg.reload(); await pg.waitForTimeout(3000); await hook(); await pg.waitForTimeout(500);
  await clean('in an older project');
  await pg.evaluate(() => { __inst.audio.currentTime = 2; __inst.onTogglePlay(); }); await pg.waitForTimeout(400);
  const o = await pg.evaluate(() => ({ v: (__inst._vocal || {}).id, muted: __inst.audio.muted, playing: !__inst.audio.paused })); check('older project: the song is heard and the vocal is kept', o.v === 'vocals_lead' && !o.muted && o.playing, o);
  await pg.evaluate(() => __inst.onTogglePlay());
  // another song: the old song's vocal must not follow it
  await pg.locator('label:has(input[accept="audio/*"]) input').first().setInputFiles({ name: 'other.wav', mimeType: 'audio/wav', buffer: fs.readFileSync(path.resolve(__dirname, 'media/song.wav')) }).catch(() => {});
  await pg.evaluate(() => { __inst._autoPrep = async () => {}; }); await pg.waitForTimeout(200);
  check('a new song drops the old vocal at once', await pg.evaluate(() => !__inst._vocal), null);
  check('no page errors', !errs.length, errs);
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
