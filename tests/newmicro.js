// A micro section drawn after the others are locked (lyrics not on the sheet yet, Denae
// 2026-12-16): nothing in the list shifts, the lyric sheet opens on a new blank "[ ]"
// header, a blank title reads "<previous>_1" and folds into the previous macro, a song
// section name gets its own macro, and later sheet edits keep every section on its block.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0,60)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const lyrics = '[Verse 1]\nI walk the line tonight\nHolding on\n\n[Chorus]\nOoh baby stay\n\n[Verse 2]\nBack again';
  const words = [['I',9.3,9.5],['walk',9.55,9.9],['the',9.95,10.1],['line',10.15,10.6],['tonight',10.7,11.5],['Holding',12,12.5],['on',12.55,12.9],['Ooh',40.6,41.6],['baby',41.7,42.2],['stay',42.3,43],['Back',52.2,52.6],['again',52.7,53.4]]
    .map(([word, start, end]) => ({ word, start, end, conf: 0.9 }));
  await pg.evaluate(([l, w]) => new Promise(r => __inst.updateProject(p => ({ ...p, duration: 60, bpm: 120, beatOffset: 1, beat1Manual: true, lyricGroups: [], macro: [], macroSaved: false, sections: [],
    meta: { ...p.meta, lyrics: l } }), () => __inst._storeAlignment({ words: w, meta: { mode: 'align' } }).then(r, r))), [lyrics, words]);
  await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 1, subStepT: { 2: 1 } })); await pg.waitForTimeout(300);
  await pg.evaluate(() => __inst.onWfStep({ currentTarget: { dataset: { step: '2' } } })); await pg.waitForTimeout(800);
  await pg.evaluate(() => __inst.onSubStep({ currentTarget: { dataset: { sub: '2' } } })); await pg.waitForTimeout(800);
  // lock every micro section
  for(const id of await pg.evaluate(() => __inst._lyricGroups().map(g => g.id))) await pg.evaluate(id => __inst.onToggleLbLock({ currentTarget: { dataset: { id } } }), id);
  await pg.waitForTimeout(200);
  const names = () => pg.evaluate(() => __inst._lyricGroups().map(g => [g.name, g.start, (g.lyrics || '').split('\n')[0]]));
  const before = await names();
  console.log('before', JSON.stringify(before));

  // draw a new micro section between the Chorus and Verse 2 (51.2 → 52)
  await pg.evaluate(() => __inst._addLyricGroup(51.2, 52)); await pg.waitForTimeout(500);
  const after = await names();
  console.log('after ', JSON.stringify(after));
  const keep = (n) => before.filter(x => x[0] !== 'Intro' && x[0] !== 'Outro').every(x => after.some(y => y[0] === x[0] && y[1] === x[1] && y[2] === x[2]));
  check('existing sections keep their names and lyrics', keep(), after);
  check('new section is in the list', await pg.evaluate(() => __inst.renderVals ? true : true) && after.some(x => x[1] === 51 || x[1] === 51.2 || Math.abs(x[1] - 51.2) < 0.3), after);
  check('lyric sheet opened', await pg.evaluate(() => __inst.state.showLyricsModal && (__inst.state.lyrPage || 0) === 0), null);
  const lyr = await pg.evaluate(() => __inst.state.project.meta.lyrics);
  check('blank [ ] header inserted after the Chorus block', /\[Chorus\]\nOoh baby stay\n\n\[ \]\n/.test(lyr), lyr);
  await pg.waitForTimeout(200);
  const caret = await pg.evaluate(() => { const t = document.querySelector('textarea[data-field="lyrics"]'); return t ? [t.selectionStart, t.value.indexOf('[ ]') + 4, document.activeElement === t] : null; });
  check("cursor sits under the new header", caret && caret[0] === caret[1], caret);
  // type the lines (title left blank) and save
  await pg.evaluate(() => { const t = __inst.state.project.meta.lyrics.replace('[ ]\n', '[ ]\nhey hey'); __inst.onMeta({ target: { dataset: { field: 'lyrics' }, value: t } }); }); await pg.waitForTimeout(200);
  const nw = await pg.evaluate(() => __inst._lyricGroups().find(g => g.added));
  check('blank title reads Chorus_1 with its lyrics', nw && nw.name === 'Chorus_1' && nw.lyrics === 'hey hey', nw && [nw.name, nw.lyrics]);
  check('others still unchanged while typing', keep(), await names());
  await pg.evaluate(() => __inst.onSaveLyricsSheet()); await pg.waitForTimeout(600);
  const mac = await pg.evaluate(() => [...__inst.state.project.macro].sort((a,b)=>a.start-b.start).map(m => [m.label, m.start, m.end]));
  console.log('macro', JSON.stringify(mac));
  const ch = mac.find(m => m[0] === 'Chorus'), v2 = mac.find(m => m[0] === 'Verse 2');
  check('Chorus_1 folds into the Chorus macro (Chorus reaches past 52)', ch && ch[2] >= 52 && ch[2] <= 52.2 && v2[1] === ch[2], mac);
  check('no Chorus_1 macro', !mac.some(m => /_1$/.test(m[0])), mac);

  // a named section gets its own macro: draw one in the Outro at 56 → 57.5 named [Bridge]
  await pg.evaluate(() => __inst._addLyricGroup(56, 57.5)); await pg.waitForTimeout(400);
  await pg.evaluate(() => { const t = __inst.state.project.meta.lyrics.replace(/\[ \]\n(?!hey)/, '[Bridge]\nla la'); __inst.onMeta({ target: { dataset: { field: 'lyrics' }, value: t } }); }); await pg.waitForTimeout(200);
  await pg.evaluate(() => __inst.onSaveLyricsSheet()); await pg.waitForTimeout(600);
  const mac2 = await pg.evaluate(() => [...__inst.state.project.macro].sort((a,b)=>a.start-b.start).map(m => [m.label, m.start, m.end]));
  console.log('macro2', JSON.stringify(mac2));
  const br = mac2.find(m => m[0] === 'Bridge');
  check('Bridge gets its own macro starting on a grid line before its first word', br && br[1] <= 56 && br[1] >= 55, mac2);
  check('no gaps or overlaps in macro', mac2.every((m, i) => i === 0 || Math.abs(m[1] - mac2[i-1][2]) < 0.002), mac2);
  const fin = await names(); console.log('final ', JSON.stringify(fin));
  check('Verse 1 / Chorus / Verse 2 still on their own lyrics', keep(), fin);
  check('no page errors', !errs.length, errs);
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
