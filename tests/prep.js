// Word timing + prep service wiring: WhisperX / stable-ts shapes, confidence flags,
// beat grid from prep.json, the Tab 1 "Stems + word timing" button (service mocked),
// and the alignment travelling inside the saved project file.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1100 } }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0,60)); d.dismiss(); });
  await pg.addInitScript(() => { localStorage.setItem('sc_local_prep', '1'); });   // Auto prep (local) on: these tests cover the prep service
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };

  // 1. WhisperX shape: segments[].words with score, one untimed word
  const wx = { segments: [{ text: 'hello there my love', words: [
    { word: 'hello', start: 1.0, end: 1.4, score: 0.95 }, { word: 'there', start: 1.5, end: 1.9, score: 0.31 },
    { word: 'my', score: 0.1 }, { word: 'love', start: 2.3, end: 2.9, score: 0.88 } ] }] };
  await pg.evaluate(d => __inst._loadAlignmentData(d, 'file'), wx); await pg.waitForTimeout(300);
  let r = await pg.evaluate(() => ({ n: __inst._alignment.words.length, conf: __inst._alignment.words.map(w => w.conf), untimed: __inst._alignment.untimed, info: __inst.state.alignInfo, warn: __inst.state.measureWarn, has: __inst.renderVals().hasAlignment }));
  check('whisperx words', r.n === 3 && r.untimed === 1, r);
  check('confidence kept', JSON.stringify(r.conf) === '[0.95,0.31,0.88]', r.conf);
  check('shaky in label', /1 shaky/.test(r.info), r.info);
  check('shaky word listed', /“there” 00:01:500/.test(r.warn) && /1 word could not be timed/.test(r.warn), r.warn);
  check('auto-fill button shown', r.has === true, r.has);

  // 2. word_segments shape + prep grid (no BPM yet → applied without asking)
  await pg.evaluate(() => new Promise(res => __inst.updateProject(p => ({ ...p, bpm: null, beatOffset: 0 }), res)));
  await pg.evaluate(() => __inst._loadAlignmentData({ word_segments: [{ word: 'la', start: 3, end: 3.2 }], grid: { bpm: 96.5, beat_offset: 0.84, time_sig: '4/4' } }, 'file'));
  await pg.waitForTimeout(300);
  r = await pg.evaluate(() => ({ bpm: __inst.state.project.bpm, off: __inst.state.project.beatOffset, n: __inst._alignment.words.length }));
  check('grid applied', r.bpm === 96.5 && r.off === 0.84 && r.n === 1, r);

  // 3. grid differs → applied without asking (prep makes the initial Beat 1); a manual Beat 1 blocks it
  await pg.evaluate(() => __inst._applyGrid({ bpm: 120, beat_offset: 1.0 }));
  check('prep grid replaces an auto grid', await pg.evaluate(() => __inst.state.project.bpm === 120 && !__inst.state.dlg), null);
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, bpm: 96.5, beatOffset: 0.84, beat1Manual: true }), r)));
  await pg.evaluate(() => __inst._applyGrid({ bpm: 120, beat_offset: 1.0 }));
  check('manual Beat 1 is kept', await pg.evaluate(() => __inst.state.project.bpm) === 96.5, null);
  // 4. Tab 1 button → mocked prep service; lyrics sent without section headers
  await pg.locator('button[data-view="timeline"]').evaluate(el => el.click()).catch(() => {});
  await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 1, subStep: 1 })); await pg.waitForTimeout(300);
  await pg.locator('label:has(input[accept="audio/*"]) input').first().setInputFiles(path.resolve(__dirname, 'media/song.wav')); await pg.waitForTimeout(2500);
  await pg.evaluate(() => new Promise(res => __inst.updateProject(p => ({ ...p, meta: { ...p.meta, lyrics: '[Verse 1]\nhello there\n\n[Chorus]\nmy love' } }), res)));
  let posted = null;
  await pg.route('http://127.0.0.1:8766/pro/transcribe', async route => { posted = route.request().postData() || ''; await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ version: 1, words: [{ word: 'hello', start: 1, end: 1.3, score: 0.9 }, { word: 'there', start: 1.4, end: 1.8, score: 0.9 }, { word: 'my', start: 2, end: 2.2, score: 0.2 }, { word: 'love', start: 2.3, end: 2.9, score: 0.9 }],
      meta: { model: 'whisper-small', mode: 'align' }, grid: { bpm: 96.5, beat_offset: 0.84 }, stems: { drums: '/x/drums.wav' }, out_dir: '/home/me/shotcaller-prep/song' }) }); });
  await pg.evaluate(() => __inst.setState({ subStep: 2 })); await pg.waitForTimeout(300);
  const btn = pg.locator('button[title^="Runs the local prep service"]');
  await pg.waitForFunction(() => !__inst.state.txBusy, null, { timeout: 15000 }).catch(() => {});
  check('stem placeholder replaced by button', await btn.count() === 1 && await pg.locator('text=Stem separation — coming soon').count() === 0, await btn.count());
  await btn.click(); await pg.waitForTimeout(1500);
  r = await pg.evaluate(() => ({ n: __inst._alignment.words.length, warn: __inst.state.measureWarn, info: __inst.state.alignInfo }));
  check('service result loaded', r.n === 4 && /aligned to your lyric sheet/.test(r.warn) && /Stems are on disk in \/home\/me/.test(r.warn), r);
  check('lyrics sent without headers', posted && /hello there\r?\nmy love/.test(posted) && !/\[Verse/.test(posted), posted && posted.slice(-300));
  await pg.evaluate(() => __inst.setState({ subStep: 1 })); await pg.waitForTimeout(200);
  check('Tab 1 label shows word count', await pg.locator('label:has-text("4 words · 1 shaky")').count() === 1, await pg.evaluate(() => __inst.renderVals().alignLabel));

  // 5. service down → in-app question (no native dialog), offering to load a file
  await pg.unroute('http://127.0.0.1:8766/pro/transcribe'); await pg.route('http://127.0.0.1:8766/pro/transcribe', route => route.abort());
  const p5 = pg.evaluate(() => __inst.onRunPrep()); await pg.waitForTimeout(800);
  check('down → explains how to start it', /prep\.py serve/.test(await pg.evaluate(() => (__inst.state.dlg || {}).msg || '')), null);
  await pg.evaluate(() => __inst.onDlgCancel()); await p5;

  // 6. saved project carries the alignment; opening a file without one clears it
  const saved = await pg.evaluate(async () => { let blob = null; const orig = __inst._saveFile; __inst._saveFile = async (n, b) => { blob = b; }; await __inst.onSaveProject(); __inst._saveFile = orig; return blob ? JSON.parse(await blob.text()) : null; });
  check('alignment in .mvp.json', saved && saved.alignment && saved.alignment.words.length === 4, saved && Object.keys(saved));
  delete saved.alignment; delete saved.audio;
  const p6 = pg.evaluate(json => { const f = new File([json], 'x.mvp.json'); __inst.onOpenProject({ target: { files: [f], value: '' } }); }, JSON.stringify(saved));
  await p6; await pg.waitForTimeout(500); await pg.evaluate(() => __inst.onDlgOk()); await pg.waitForTimeout(800);
  check('old alignment dropped on open', await pg.evaluate(() => !__inst._alignment && !__inst.state.alignInfo), null);

  // service up but a library won't load: popup names it and gives its own pip fix
  await pg.route('http://127.0.0.1:8766/pro/transcribe', r => r.fulfill({ status: 500, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ error: 'Missing or broken', missing: [{ module: 'stable_whisper', what: 'word timing', error: "ModuleNotFoundError: No module named 'whisper'", fix: 'python -m pip install "stable-ts>=2.19"' }] }) }));
  await pg.evaluate(async () => { if(__inst.state.dlg) __inst._closeDlg(true); await new Promise(res => { const r = indexedDB.open('mvp_db', 1); r.onsuccess = () => { const tx = r.result.transaction('audio', 'readwrite'); tx.objectStore('audio').put(new Blob([new Uint8Array(100)], { type: 'audio/wav' }), 'current'); tx.oncomplete = res; }; }); __inst._callPrep({}); });
  await pg.waitForTimeout(800);
  const mp = await pg.evaluate(() => (__inst.state.dlg && __inst.state.dlg.msg) || '');
  check('missing-library popup names it + fix', /stable_whisper \(word timing\)/.test(mp) && /pip install "stable-ts>=2.19"/.test(mp), mp);
  await pg.evaluate(() => __inst._closeDlg(true));
  await pg.evaluate(() => __inst._callPrep({ quiet: true })); await pg.waitForTimeout(500);
  check('dock note names the library', await pg.evaluate(() => (__inst.state.dockNotes || []).some(n => /MISSING STABLE_WHISPER/.test(n.text))), null);

  console.log('errors', errs); console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0); })();
