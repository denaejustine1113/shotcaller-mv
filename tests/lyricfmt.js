// Lyric sheet format (Denae, 2026-12-17): an empty line between lyric lines under one header
// makes its own micro section (Chorus_1), folded into that header's macro; deleting a micro
// section (✕ or check + Clear) leaves the others' names and lyrics alone; Tips shows the
// example sheet with the break marked in red.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0,60)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };

  // the example sheet → 13 blocks with Chorus_1 and Pre-Chorus_1
  const ex = await pg.evaluate(() => { __inst.onOpenExample({ currentTarget: { dataset: { i: '0' } } }); return __inst._exampleVals(); });
  console.log('example', ex.exOut.map(o => o.micro + '→' + o.macro).join(' | '));
  check('example makes 13 micro sections', ex.exOut.length === 13, ex.exOut.length);
  check('Chorus_1 in the Chorus macro', ex.exOut.some(o => o.micro === 'Chorus_1' && o.macro === 'Chorus'), ex.exOut);
  check('Pre-Chorus_1 in the Pre-Chorus macro', ex.exOut.some(o => o.micro === 'Pre-Chorus_1' && o.macro === 'Pre-Chorus'), ex.exOut);
  check('break marked in red', ex.exRows.filter(r => r.text === '(SEPARATED BY A SPACE)').length === 2, ex.exRows.filter(r => /SEPARATED/.test(r.text)).length);
  await pg.waitForTimeout(300);
  check('example sheet modal shows', await pg.locator('[data-exsheet]').count() === 1, null);
  if(process.env.SHOT_DIR) await pg.screenshot({ path: path.join(process.env.SHOT_DIR, 'sc-example-sheet.png') });
  await pg.evaluate(() => __inst.onCloseExample());

  // a sheet with a break under the Chorus; word timing → micro sections → macro
  const lyrics = '[Verse 1]\nI walk the line\n\n[Chorus]\nOoh baby stay\n\nstay with me\n\n[Verse 2]\nBack again';
  const words = [['I',9.3,9.5],['walk',9.55,9.9],['the',9.95,10.1],['line',10.15,10.6],['Ooh',40.6,41.6],['baby',41.7,42.2],['stay',42.3,43],['stay',46.1,46.5],['with',46.6,46.9],['me',47,47.6],['Back',52.2,52.6],['again',52.7,53.4]]
    .map(([word, start, end]) => ({ word, start, end, conf: 0.9 }));
  await pg.evaluate(([l, w]) => new Promise(r => __inst.updateProject(p => ({ ...p, duration: 60, bpm: 120, beatOffset: 1, beat1Manual: true, lyricGroups: [], macro: [], macroSaved: false, sections: [],
    meta: { ...p.meta, lyrics: l } }), () => __inst._storeAlignment({ words: w, meta: { mode: 'align' } }).then(r, r))), [lyrics, words]);
  await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 1, subStepT: { 2: 1 } })); await pg.waitForTimeout(300);
  await pg.evaluate(() => __inst.onWfStep({ currentTarget: { dataset: { step: '2' } } })); await pg.waitForTimeout(800);
  const micro = await pg.evaluate(() => __inst._lyricGroups().map(g => [g.name, g.start, g.end, (g.lyrics || '').split('\n')[0]]));
  console.log('micro', JSON.stringify(micro));
  check('break → Chorus and Chorus_1 micro sections', micro.some(m => m[0] === 'Chorus' && m[1] === 40.6 && m[2] === 43) && micro.some(m => m[0] === 'Chorus_1' && m[1] === 46.1 && m[3] === 'stay with me'), micro);
  await pg.evaluate(() => __inst.onSubStep({ currentTarget: { dataset: { sub: '2' } } })); await pg.waitForTimeout(800);
  const mac = await pg.evaluate(() => [...__inst.state.project.macro].sort((a,b)=>a.start-b.start).map(m => [m.label, m.start, m.end]));
  console.log('macro', JSON.stringify(mac));
  const ch = mac.find(m => m[0] === 'Chorus');
  check('one Chorus macro holding Chorus_1', ch && ch[2] >= 47.6 && !mac.some(m => /_1$/.test(m[0])), mac);

  // ✕ on the Chorus: Verse 2 keeps its name and lyrics
  await pg.evaluate(() => __inst.onWfStep({ currentTarget: { dataset: { step: '2' } } }));
  await pg.evaluate(() => __inst.onSubStep({ currentTarget: { dataset: { sub: '1' } } })); await pg.waitForTimeout(400);
  const chId = await pg.evaluate(() => __inst._lyricGroups().find(g => g.name === 'Chorus').id);
  await pg.locator(`[data-lbcard="${chId}"] button[data-id="${chId}"]`, { hasText: '✕' }).click(); await pg.waitForTimeout(400);
  const m2 = await pg.evaluate(() => __inst._lyricGroups().map(g => [g.name, g.start, (g.lyrics || '').split('\n')[0]]));
  console.log('after ✕', JSON.stringify(m2));
  check('Chorus gone', !m2.some(m => m[0] === 'Chorus'), m2);
  check('Verse 2 and Chorus_1 keep their names and lyrics', m2.some(m => m[0] === 'Verse 2' && m[2] === 'Back again') && m2.some(m => m[0] === 'Chorus_1' && m[2] === 'stay with me'), m2);
  // check + Clear on Verse 1
  const v1 = await pg.evaluate(() => __inst._lyricGroups().find(g => g.name === 'Verse 1').id);
  await pg.evaluate(id => __inst.setState(st => ({ checked: { ...(st.checked || {}), [id]: true } })), v1);
  const ask = pg.evaluate(() => { const o = __inst._ask; __inst._ask = async () => true; return __inst.onClearLyricGroups().then(() => { __inst._ask = o; }); });
  await ask; await pg.waitForTimeout(400);
  const m3 = await pg.evaluate(() => __inst._lyricGroups().map(g => [g.name, (g.lyrics || '').split('\n')[0]]));
  console.log('after Clear', JSON.stringify(m3));
  check('checked Verse 1 cleared, Verse 2 unchanged', !m3.some(m => m[0] === 'Verse 1') && m3.some(m => m[0] === 'Verse 2' && m[1] === 'Back again'), m3);
  check('no page errors', !errs.length, errs);
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
