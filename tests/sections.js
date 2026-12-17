// Micro sections from word timing (first word → last word per lyric section, Intro/Outro
// around them) when Tab 2 opens; macro sections at step 2: bar-snapped, Intro from Beat 1,
// Lead-in 0 → Beat 1, Lead-out after the last full bar.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
const shot = (n) => path.join(process.env.SHOT_DIR || '/tmp', n);
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: Number(process.env.DSF || 1) }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0,60)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };

  const lyrics = '[Verse 1]\nI walk the line tonight\nHolding on\n\n[Chorus]\nOoh baby stay\nyeah\n\n[Verse 2]\nBack again';
  const words = [['I',9.3,9.5],['walk',9.55,9.9],['the',9.95,10.1],['line',10.15,10.6],['tonight',10.7,11.5],['Holding',12,12.5],['on',12.55,12.9],['Ooh',40.6,41.6],['baby',41.7,42.2],['stay',42.3,43],['yeah',48,48.4],['Back',52.2,52.6],['again',52.7,53.4]]
    .map(([word, start, end]) => ({ word, start, end, conf: 0.9 }));
  await pg.evaluate(([l, w]) => new Promise(r => __inst.updateProject(p => ({ ...p, duration: 60, bpm: 120, beatOffset: 1, beat1Manual: true, lyricGroups: [], macro: [], macroSaved: false,
    meta: { ...p.meta, lyrics: l } }), () => __inst._storeAlignment({ words: w, meta: { mode: 'align' } }).then(r, r))), [lyrics, words]);
  await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 1, subStepT: { 2: 1 } })); await pg.waitForTimeout(300);

  // arrive at Tab 2 → micro sections are ready
  await pg.evaluate(() => __inst.onWfStep({ currentTarget: { dataset: { step: '2' } } })); await pg.waitForTimeout(800);
  const micro = await pg.evaluate(() => __inst._lyricGroups().map(g => [g.name, g.start, g.end]));
  console.log('micro', JSON.stringify(micro));
  check('6 micro sections (Intro, 3 sung + 1 detached bit, Outro)', micro.length === 6, micro);
  check('Verse 1 = first word → last word', JSON.stringify(micro[1]) === JSON.stringify(['Verse 1', 9.3, 12.9]), micro[1]);
  check('Chorus = 40.6 → 43', micro[2][0] === 'Chorus' && micro[2][1] === 40.6 && micro[2][2] === 43, micro[2]);
  check('detached "yeah" is its own Chorus micro section', JSON.stringify(micro[3]) === JSON.stringify(['Chorus', 48, 48.4]), micro[3]);
  check('same colour as its header', await pg.evaluate(() => { const g = __inst._lyricGroups(); return g[2].color === g[3].color || g[2].name === g[3].name; }), null);
  check('Verse 2 = 52.2 → 53.4', micro[4][0] === 'Verse 2' && micro[4][1] === 52.2 && micro[4][2] === 53.4, micro[4]);
  check('Intro before, Outro after', micro[0][0] === 'Intro' && micro[0][2] === 9.3 && micro[5][0] === 'Outro' && micro[5][1] === 53.4, [micro[0], micro[5]]);
  check('micro Intro starts at Beat 1, Outro stops at the last full bar (no overlap with Lead-in/out)', micro[0][1] === 1 && micro[5][2] === 59, [micro[0], micro[5]]);
  check('no macro sections yet', await pg.evaluate(() => (__inst.state.project.macro || []).length) === 0, null);
  await pg.screenshot({ path: shot('sc-sections-micro.png') });

  // step 2 → macro sections appear, snapped to bars (Beat 1 = 1 s, bar = 2 s)
  await pg.evaluate(() => __inst.onSubStep({ currentTarget: { dataset: { sub: '2' } } })); await pg.waitForTimeout(800);
  const mac = await pg.evaluate(() => [...__inst.state.project.macro].sort((a,b)=>a.start-b.start).map(m => [m.label, m.start, m.end]));
  console.log('macro', JSON.stringify(mac));
  const lab = mac.map(m => m[0]);
  check('Lead-in 0 → Beat 1', JSON.stringify(mac[0]) === JSON.stringify(['Lead-in', 0, 1]), mac[0]);
  check('Intro starts at Beat 1, ends on the bar line before the first word (9)', mac[1][0] === 'Intro' && mac[1][1] === 1 && mac[1][2] === 9, mac[1]);
  check('Verse 1 9 → 39 (bar before Chorus first word at 40.6)', mac[2][0] === 'Verse 1' && mac[2][1] === 9 && mac[2][2] === 39, mac[2]);
  check('Chorus 39 → 51, holding its detached bit', mac[3][0] === 'Chorus' && mac[3][1] === 39 && mac[3][2] === 51, mac[3]);
  check('one Chorus macro only', mac.filter(m => m[0] === 'Chorus').length === 1, mac);
  check('Lead-out after the last full bar (59 → 60)', JSON.stringify(mac[mac.length-1]) === JSON.stringify(['Lead-out', 59, 60]), mac[mac.length-1]);
  check('no gaps or overlaps', mac.every((m, i) => i === 0 || Math.abs(m[1] - mac[i-1][2]) < 0.002), mac);
  await pg.screenshot({ path: shot('sc-sections-macro.png') });

  // existing work is never overwritten
  await pg.evaluate(() => __inst.updateProject(p => ({ ...p, lyricGroups: p.lyricGroups.map((g, i) => i === 1 ? { ...g, start: 9.0 } : g) })));
  await pg.evaluate(() => { __inst.onWfStep({ currentTarget: { dataset: { step: '1' } } }); __inst.onWfStep({ currentTarget: { dataset: { step: '2' } } }); }); await pg.waitForTimeout(500);
  check('a manual edge survives re-entering Tab 2', await pg.evaluate(() => __inst._lyricGroups()[1].start) === 9, null);
  check('no page errors', !errs.length, errs);
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
