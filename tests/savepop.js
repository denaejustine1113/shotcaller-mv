// 💾 Save popup: Save all, one portion = its own file, several = a .zip, word timings in the
// prep.json shape (hand fixes stay green), and each portion loads back.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path'), fs = require('fs');
const shot = (n) => path.join(process.env.SHOT_DIR || '/tmp', n);
(async () => { const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: Number(process.env.DSF || 1), acceptDownloads: true })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0,60)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500);
  await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const open = async () => { await pg.locator('[data-savebtn]').click(); await pg.waitForTimeout(200); };
  const part = (id) => pg.locator('[data-savepart][data-id="' + id + '"]');
  const grab = async (click) => { const [d] = await Promise.all([pg.waitForEvent('download'), click()]); const f = await d.path(); await pg.waitForTimeout(250); return { name: d.suggestedFilename(), buf: fs.readFileSync(f) }; };
  const load = async (name, buf, ok) => { await pg.locator('label:has-text("Open saved project") input').setInputFiles({ name, mimeType: 'application/json', buffer: buf }); await pg.waitForTimeout(400); const msg = await pg.evaluate(() => (__inst.state.dlg || {}).msg || ''); if(ok){ await pg.evaluate(() => __inst.onDlgOk()); await pg.waitForTimeout(500); } return msg; };
  const go = () => pg.locator('[data-savego]').click();

  await open();
  check('nothing to save is greyed out and can\'t be ticked', /nothing here yet/.test(await part('timing').innerText()), await part('timing').innerText());
  await part('timing').click(); check('… stays unticked', await part('timing').getAttribute('aria-checked') === 'false', null);
  await pg.evaluate(() => __inst.onSaveClose());

  await pg.evaluate(async () => {
    await __inst._storeAlignment({ version: 1, song: 'demo.mp3', stems: { vocals: '/home/me/vocals.wav' }, words: [{ word: 'Ooh', start: 1, end: 1.5, score: 0.31 }, { word: 'yeah', start: 1.6, end: 2.2, score: 0.92 }].map(w => ({ ...w, conf: w.score })), meta: { model: 'whisper-small', mode: 'align', source: 'vocals.wav', tool: 'stable-ts', device: 'cpu' } });
    __inst._setWordTime(0, 'end', 1.42);   // a hand fix → green
    await __inst._storeAlignment(__inst._alignment);
    await new Promise(res => { const r = indexedDB.open('mvp_db', 1); r.onsuccess = () => { const tx = r.result.transaction('audio', 'readwrite'); tx.objectStore('audio').put(new Blob([new Uint8Array([1, 2, 3, 4])], { type: 'audio/mpeg' }), 'current'); tx.oncomplete = res; }; });
    __inst.setState({ hasAudio: true });
  });
  await open(); await part('timing').click(); await pg.waitForTimeout(150);
  check('word timings row shows words + green count', /2 words · 1 green/.test(await part('timing').innerText()), await part('timing').innerText());
  await pg.screenshot({ path: shot('sc-save-popup.png') });
  let f = await grab(go), j = JSON.parse(f.buf);
  check('one portion = its own .prep.json', f.name === 'Demo.prep.json', f.name);
  // same keys, in the same order, as prep.py writes them
  const py = fs.readFileSync(path.resolve(__dirname, '../tools/prep/prep.py'), 'utf8');
  check('same top-level keys as prep.json', Object.keys(j).join() === 'version,song,stems,words,meta,formatted_text,grid', Object.keys(j));
  check('untouched word is exactly a prep word', JSON.stringify(j.words[1]) === '{"word":"yeah","start":1.6,"end":2.2,"score":0.92}', j.words[1]);
  check('fixed word keeps its new time and is green', j.words[0].end === 1.42 && j.words[0].approved === true && j.words[0].score === 0.31, j.words[0]);
  check('meta untouched', JSON.stringify(j.meta) === '{"model":"whisper-small","mode":"align","source":"vocals.wav","tool":"stable-ts","device":"cpu"}', j.meta);
  const g = j.grid; check('every grid key exists in prep.py', Object.keys(g).concat(Object.keys(g.beats_detail[0]), Object.keys(g.meter_segments[0])).every(k => py.includes("'" + k + "'")), Object.keys(g));
  check('grid = the app\'s BPM and Beat 1', g.bpm === 120 && g.beat_offset === 0 && g.time_sig === '4/4' && g.beats[1] === 0.5 && g.downbeats[1] === 2 && g.beats_detail[5].bar_index === 1 && g.beats_detail[5].beat_in_bar === 2, { ...g, beats: 0, beats_detail: 0, downbeats: 0 });
  check('one-space indent like prep.py', f.buf.toString().startsWith('{\n "version": 1,\n "song"'), f.buf.toString().slice(0, 40));
  check('popup closed', await pg.locator('[data-savemodal]').count() === 0, null);

  // load it back over changed timings
  await pg.evaluate(() => { __inst._setWordTime(0, 'end', 1.2); return __inst._storeAlignment(__inst._alignment); });
  let msg = await load(f.name, f.buf, true);
  check('asks before replacing the timings', /replace the 2 word timings/.test(msg), msg);
  check('timings back, still green', await pg.evaluate(() => { const w = __inst._alignment.words; return w[0].end === 1.42 && w[0].approved === true && !w[1].approved && w[0].conf === 0.31; }), await pg.evaluate(() => __inst._alignment.words));
  check('nothing else touched', await pg.evaluate(() => __inst.state.project.macro.length === 6 && __inst.state.project.sections.length === 6), null);

  // several = one zip
  await open(); check('ticks are remembered', await part('timing').getAttribute('aria-checked') === 'true', null);
  await pg.locator('[data-savepickall]').click(); await pg.waitForTimeout(150);
  check('check every box', await pg.locator('[data-savepart][aria-checked="true"]').count() === 5 && await part('stems').getAttribute('aria-checked') === 'false', null);
  await pg.screenshot({ path: shot('sc-save-popup-all.png') });
  f = await grab(go); const zip = shot('sc-save-test.zip'); fs.writeFileSync(zip, f.buf);
  const list = require('child_process').execFileSync('python3', ['-I', '-c', 'import zipfile,sys;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print("|".join(z.namelist()))', zip]).toString().trim();
  const inZip = (n) => require('child_process').execFileSync('python3', ['-I', '-c', 'import zipfile,sys;sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2]))', zip, n]);
  check('zip holds every portion', f.name === 'Demo.zip' && list === 'Demo.prep.json|Demo.lyrics.txt|Demo.sections.json|Demo.cards.json|demo.mp3', [f.name, list]);
  check('audio bytes intact', inZip('demo.mp3').equals(Buffer.from([1, 2, 3, 4])), null);

  const sec = inZip('Demo.sections.json'), cards = inZip('Demo.cards.json');
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, macro: p.macro.slice(0, 2), lyricGroups: [] }), r)));
  msg = await load('Demo.sections.json', sec, true);
  check('sections load back', /micro and macro/.test(msg) && await pg.evaluate(() => __inst.state.project.macro.length === 6 && __inst.state.project.lyricGroups.length === 6), msg);
  await load('Demo.cards.json', cards, false);
  check('shot cards open in the import preview', await pg.evaluate(() => (__inst.state.importPreview || { rows: [] }).rows.length) === 6, null);
  await pg.evaluate(() => __inst.onCancelImport());

  // a free user out of songs can't use the popup to get round the card export limit
  await pg.evaluate(() => { localStorage.setItem('sc_free_v1', JSON.stringify({ songs: { a: {}, b: {}, c: {} } })); });
  await open(); await go(); await pg.waitForTimeout(300);
  check('shot cards still count as an export', await pg.evaluate(() => __inst.state.proOpen === true && !__inst.state.savePop), null);
  await pg.evaluate(() => __inst.onProClose());

  await open(); f = await grab(() => pg.locator('[data-saveall]').click()); j = JSON.parse(f.buf);
  check('Save all = the whole project', /\.mvp\.json$/.test(f.name) && j.magic === 'mvp-project' && j.alignment.words.length === 2 && !!j.audio && j.project.macro.length === 6, [f.name, Object.keys(j)]);
  console.log('errors', errs); console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
