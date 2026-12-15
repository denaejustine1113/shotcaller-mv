// Stem chips in the Tab 1 step 2 dock, split waveform lanes, left lane strip (✕ / speaker / S),
// zoom across all lanes, and stems following playback. Prep service is mocked; stem audio is
// generated test tones (STEM_DIR, default /tmp/stem_<id>.wav — see tools in this test's header).
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path'), fs = require('fs');
const STEM_DIR = process.env.STEM_DIR || '/tmp';
const shot = (n) => path.join(process.env.SHOT_DIR || '/tmp', n);
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: Number(process.env.DSF || 1) }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0,60)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };

  await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 1, subStep: 1 })); await pg.waitForTimeout(300);
  await pg.locator('label:has(input[accept="audio/*"]) input').first().setInputFiles(path.resolve(__dirname, 'media/song.wav')); await pg.waitForTimeout(3000);
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, bpm: 120, beatOffset: 0, meta: { ...p.meta, lyrics: '[Verse 1]\nhello there' } }), r)));

  // mocked prep service: words + stem urls; stems served from generated test tones
  const ids = ['drums', 'bass', 'other', 'vocals_lead', 'vocals_backing'];
  await pg.route('http://localhost:8766/**', async route => {
    const u = new URL(route.request().url());
    if(u.pathname === '/pro/stem'){ const f = path.join(STEM_DIR, 'stem_' + u.searchParams.get('name') + '.wav'); return route.fulfill({ status: 200, contentType: 'audio/wav', headers: { 'Access-Control-Allow-Origin': '*' }, body: fs.readFileSync(f) }); }
    await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ words: [{ word: 'hello', start: 9, end: 9.4, score: 0.9 }], meta: { mode: 'align', model: 'whisper-small' },
      stems: Object.fromEntries(ids.map(i => [i, '/x/' + i + '.wav'])), stem_urls: Object.fromEntries(ids.map(i => [i, 'http://localhost:8766/pro/stem?job=t&name=' + i])) }) });
  });
  await pg.evaluate(() => __inst.setState({ subStep: 2 })); await pg.waitForTimeout(300);
  await pg.locator('button[title^="Runs the local prep service"]').click(); await pg.waitForTimeout(4000);
  if(await pg.evaluate(() => !!__inst.state.dlg)){ await pg.evaluate(() => __inst.onDlgOk()); await pg.waitForTimeout(1500); }

  const chips = pg.locator('button[data-id][title*="click to show under the waveform"]');
  check('5 stem chips in the dock', await chips.count() === 5, await chips.count());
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
