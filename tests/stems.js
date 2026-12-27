// Stem chips in the Tab 1 step 2 dock, split waveform lanes, left lane strip (✕ / speaker / S),
// zoom across all lanes, and stems following playback. Prep service is mocked; stem audio is
// test tones written to STEM_DIR (default: the OS temp folder) on first run.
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

  // mocked prep service: words + stem urls; stems served from generated test tones
  const ids = ['drums', 'bass', 'other', 'vocals_lead', 'vocals_backing'];
  await pg.route('http://127.0.0.1:8766/**', async route => {
    const u = new URL(route.request().url());
    if(u.pathname === '/pro/stem'){ const f = path.join(STEM_DIR, 'stem_' + u.searchParams.get('name') + '.wav'); if(!fs.existsSync(f)) return route.fulfill({ status: 404, headers: { 'Access-Control-Allow-Origin': '*' }, body: '{}' }); return route.fulfill({ status: 200, contentType: 'audio/wav', headers: { 'Access-Control-Allow-Origin': '*' }, body: fs.readFileSync(f) }); }
    await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ words: [{ word: 'hello', start: 9, end: 9.4, score: 0.9 }], meta: { mode: 'align', model: 'whisper-small' },
      stems: Object.fromEntries(ids.map(i => [i, '/x/' + i + '.wav'])), stem_urls: Object.fromEntries(ids.map(i => [i, 'http://127.0.0.1:8766/pro/stem?job=t&name=' + i])) }) });
  });
  await pg.evaluate(() => __inst.setState({ subStep: 2 })); await pg.waitForTimeout(300);
  await pg.locator('button[title^="Runs the local prep service"]').click(); await pg.waitForTimeout(4000);
  if(await pg.evaluate(() => !!__inst.state.dlg)){ await pg.evaluate(() => __inst.onDlgOk()); await pg.waitForTimeout(1500); }

  // word timing against the sheet → the Lyric Transcription page opens on its own
  check('Lyric Transcription page opened after prep', await pg.evaluate(() => __inst.state.showLyricsModal && __inst.state.lyrPage === 1), null);
  await pg.evaluate(() => { __inst._txCloseOk = true; __inst._closeLyricsModal(); __inst.setState({ subStep: 2 }); }); await pg.waitForTimeout(500);
  // first load: drums, bass, other and the lead vocal show as lanes straight away (Denae 2026-12-17)
  let r0 = await pg.evaluate(() => ({ lanes: __inst._stemView().lanes, rows: __inst.renderVals().stemRows.length, warn: __inst.state.measureWarn }));
  check('stems show under the master on their own', r0.lanes.join() === 'drums,bass,other,vocals_lead' && r0.rows === 5 && /5 stems loaded/.test(r0.warn), r0);
  check('5 stem chips in the dock', await pg.locator('button[data-id][title*="Drums"], button[data-id][title*="Bass"], button[data-id][title*="Other"], button[data-id][title*="Lead vocal"], button[data-id][title*="Backing"]').count() >= 5, null);
  const wave0 = pg.locator('canvas').first(), bb0 = await wave0.boundingBox();
  await pg.screenshot({ path: shot('sc-stems-auto.png'), clip: { x: 0, y: Math.max(0, bb0.y - 120), width: 1600, height: bb0.height + 200 } });
  // a stem that can't be fetched is reported, not dropped silently
  r0 = await pg.evaluate(async () => { __inst.setState({ measureWarn: '' }); const n = await __inst._loadStemsFromPrep({ stems: { drums: 'x' }, stem_urls: { drums: 'http://127.0.0.1:8766/pro/stem?job=t&name=missing' }, out_dir: '/home/me/shotcaller-prep/x' }); await new Promise(r => setTimeout(r, 200)); return { n, warn: __inst.state.measureWarn, note: (__inst.state.dockNotes || []).map(x => x.kind) }; });
  check('failed stem load is reported', r0.n === 0 && /1 stem did not load: Drums/.test(r0.warn) && /shotcaller-prep\/x\/stems/.test(r0.warn) && r0.note.includes('stemfail'), r0);
  await pg.evaluate(() => __inst.setState({ measureWarn: '', dockNotes: (__inst.state.dockNotes || []).filter(x => x.kind !== 'stemfail') }));
  // clear the lanes with ✕, then build them up again from the chips
  for(const id of ['drums', 'bass', 'other', 'vocals_lead']){ await pg.locator('button[data-id="' + id + '"][title="Remove from view"]').click(); await pg.waitForTimeout(200); }
  const chips = pg.locator('button[data-id][title*="click to show under the waveform"]');
  check('✕ hides every lane, chips offer them again', await chips.count() === 5, await chips.count());
  check('stems notice', await pg.locator('button:has-text("STEM SEPARATION COMPLETE:")').count() === 1, null);
  const dock = pg.locator('button:has-text("STEM SEPARATION COMPLETE:")').locator('xpath=ancestor::div[contains(@style,"height: 48px")]').first();
  const dockH = await dock.evaluate(d => [d.offsetHeight, d.scrollHeight]);
  check('dock stays one line (48px, nothing wraps)', dockH[0] === 48 && dockH[1] <= 48, dockH);
  check('stem names on hover only', (await chips.first().innerText()).length <= 2 && /Drums/.test(await chips.first().getAttribute('title')), await chips.first().getAttribute('title'));
  await dock.screenshot({ path: shot('sc-stems-dock.png') });
  const wave = pg.locator('canvas').first();
  const waveArea = async (name) => { const bb = await wave.boundingBox(); await pg.screenshot({ path: shot(name), clip: { x: 0, y: Math.max(0, bb.y - 120), width: 1600, height: bb.height + 200 } }); };
  await waveArea('sc-stems-0.png');

  // 1 chip → master top half, stem bottom half; strip appears
  await pg.locator('button[data-id="drums"][title*="Drums"]').click(); await pg.waitForTimeout(500);
  let r = await pg.evaluate(() => ({ lanes: __inst._stemView().lanes, mix: __inst._mix(), rows: __inst.renderVals().stemRows.length }));
  check('one stem lane', r.lanes.join() === 'drums' && r.rows === 2, r);
  await waveArea('sc-stems-1.png');
  // three more lanes → 4 stems + master = 5 equal lanes
  for(const id of ['bass', 'vocals_lead', 'vocals_backing']){ await pg.locator('button[data-id="' + id + '"][title*="click to show"]').click(); await pg.waitForTimeout(300); }
  const rowH = await pg.evaluate(() => [...document.querySelectorAll('button[title="Remove from view"]')].map(b => b.parentElement.offsetHeight));
  check('lanes share the height evenly', rowH.length === 4 && rowH.every(h => Math.abs(h - 176 / 5) <= 1), rowH);
  await waveArea('sc-stems-4.png');
  // zoom in: same lanes, wider canvas
  const w0 = await pg.evaluate(() => __inst.state.timelineWidth);
  await pg.evaluate(() => new Promise(r => __inst.setState({ zoom: 6 }, () => { __inst._measure(); r(); }))); await pg.waitForTimeout(600);
  const w1 = await pg.evaluate(() => __inst.state.timelineWidth);
  check('zoom widens every lane', w1 > w0 * 5, { w0, w1 });
  await pg.evaluate(() => { __inst.scrollRef.current.scrollLeft = __inst.state.timelineWidth * 0.06; }); await pg.waitForTimeout(300);
  await waveArea('sc-stems-zoom.png');
  await pg.evaluate(() => new Promise(r => __inst.setState({ zoom: 1 }, () => { __inst._measure(); r(); }))); await pg.waitForTimeout(400);

  // speaker / solo / ✕
  await pg.locator('button[data-id="bass"][title^="Playing"]').click(); await pg.waitForTimeout(200);
  r = await pg.evaluate(() => __inst._mix()); check('speaker turns a lane off', r.bass === false && r.drums === true && r.master === true, r);
  await pg.locator('button[data-id="drums"][title^="Solo"]').click(); await pg.waitForTimeout(200);
  r = await pg.evaluate(() => __inst._mix()); check('solo: only that lane plays', r.drums && !r.master && !r.vocals_lead && !r.bass, r);
  // playback: soloed drums plays in step with the master, which is muted
  await pg.evaluate(() => { __inst.audio.currentTime = 20; __inst.audio.play(); }); await pg.waitForTimeout(1500);
  r = await pg.evaluate(() => ({ t: __inst.audio.currentTime, masterMuted: __inst.audio.muted, drums: !__inst._stems.drums.audio.paused, dt: Math.abs(__inst._stems.drums.audio.currentTime - __inst.audio.currentTime), lead: !__inst._stems.vocals_lead.audio.paused }));
  check('stems follow playback', r.drums && r.masterMuted && !r.lead && r.dt < 0.15, r);
  await pg.evaluate(() => __inst.audio.pause()); await pg.waitForTimeout(300);
  check('stems pause with the master', await pg.evaluate(() => __inst._stems.drums.audio.paused), null);
  await waveArea('sc-stems-solo.png');
  await pg.locator('button[data-id="vocals_backing"][title="Remove from view"]').click(); await pg.waitForTimeout(300);
  r = await pg.evaluate(() => __inst._stemView().lanes); check('✕ removes the lane', r.join() === 'drums,bass,vocals_lead', r);

  // survives reload (stems in IndexedDB, lanes in the project)
  await pg.reload(); await pg.waitForTimeout(3000); await hook(); await pg.waitForTimeout(1500);
  r = await pg.evaluate(() => ({ lanes: __inst._stemView().lanes, loaded: Object.keys(__inst._stems || {}).length }));
  check('stems + lanes restored after reload', r.lanes.join() === 'drums,bass,vocals_lead' && r.loaded === 5, r);

  console.log('errors', errs); console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0); })();
