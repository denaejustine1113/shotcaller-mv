// Auto macro sections (Denae, 2026-12-25): each lyric-sheet header is one macro, from the bar line
// at or before its micro section's start to the next one's; Intro from Beat 1, Lead-in / Lead-out
// around the whole bars; lines split off by a break stay in their header's macro.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
(async () => { const PAGE = await require('../tools/serve.js').serve(); const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0, 60)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('mvp_project_v2')) localStorage.setItem('mvp_project_v2', JSON.stringify(p)); }, proj);
  await pg.goto(PAGE); await pg.waitForTimeout(2000);
  await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const macs = () => pg.evaluate(() => [...__inst.state.project.macro].sort((a, b) => a.start - b.start).map(m => [m.label, m.start, m.end]));
  const step = (tab, sub) => pg.evaluate(([t, n]) => { __inst.setState({ view: 'timeline' }); __inst.onWfStep({ currentTarget: { dataset: { step: String(t) } } }); __inst.onSubStep({ currentTarget: { dataset: { sub: String(n) } } }); }, [tab, sub]).then(() => pg.waitForTimeout(500));
  const load = async (l, w, sig) => { await pg.evaluate(([l, w, sig]) => new Promise(r => __inst.updateProject(p => ({ ...p, duration: 60.7, bpm: 120, beatOffset: 0.5, timeSig: sig, beat1Manual: true, lyricGroups: [], macro: [], macroMerges: [], sections: [], meta: { ...p.meta, lyrics: l } }), () => __inst._storeAlignment({ words: w.map(([word, start, end]) => ({ word, start, end, conf: 0.9 })), meta: { mode: 'align' } }).then(r, r))), [l, w, sig || '4/4']); await step(2, 1); await step(2, 3); };

  // bar = 2 s from 0.5. The Verse runs past the Chorus line; the Chorus has a repeat after a break
  const lyrics = '[Verse 1]\nslow boats go by\n\n[Chorus]\nsing it out loud\n\none more time\n\n[Guitar Solo]\n\n[Verse 2]\nstill here now';
  const words = [['slow', 7, 7.5], ['boats', 7.5, 8], ['go', 13, 13.5], ['by', 16, 16.7], ['sing', 18.4, 19], ['it', 19, 19.4], ['out', 19.4, 20], ['loud', 20, 21], ['one', 28.2, 28.6], ['more', 28.6, 29], ['time', 29, 31], ['still', 42.5, 43], ['here', 43, 44], ['now', 44, 45]];
  await load(lyrics, words);
  const want = [['Lead-in', 0, 0.5], ['Intro', 0.5, 6.5], ['Verse 1', 6.5, 16.5], ['Chorus', 16.5, 32.5], ['Guitar Solo', 32.5, 42.5], ['Verse 2', 42.5, 46.5], ['Outro', 46.5, 60.5], ['Lead-out', 60.5, 60.7]];
  let m = await macs();
  check('every header is one macro on bar lines, split chorus stays whole, solo header included', JSON.stringify(m) === JSON.stringify(want), m);
  check('all whole bars between Beat 1 and the Lead-out', m.slice(1, -1).every(([, a, z]) => Math.abs((z - a) / 2 - Math.round((z - a) / 2)) < 1e-6), m);

  // a word re-timed into another bar moves its macro line, and keeps the macro's identity
  const ids = () => pg.evaluate(() => __inst.state.project.macro.map(x => x.id).sort().join()); const id0 = await ids();
  await pg.evaluate(async () => { const i = __inst._alignment.words.findIndex(w => w.word === 'still'); __inst._setWordTime(i, 'start', 42.3); await __inst._storeAlignment(__inst._alignment); }); await pg.waitForTimeout(400);
  m = await macs(); check('macro follows its micro section to the bar before', m.find(x => x[0] === 'Verse 2')[1] === 40.5 && m.find(x => x[0] === 'Guitar Solo')[2] === 40.5 && await ids() === id0, m);

  // laid out by the old rules (lines on beats and words, no stamp) → put right
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, macro: p.macro.map(({ auto, ...x }) => x.label === 'Verse 1' ? { ...x, end: 18 } : x.label === 'Chorus' ? { ...x, start: 18 } : x) }), r)));
  await step(2, 4); m = await macs(); check('old off-bar macros are put on the bar', m.find(x => x[0] === 'Chorus')[1] === 16.5, m);

  // moved by hand → left alone from then on
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, macro: p.macro.map(x => x.label === 'Verse 1' ? { ...x, end: 14.5 } : x.label === 'Chorus' ? { ...x, start: 14.5 } : x) }), r)));
  await pg.evaluate(async () => { const i = __inst._alignment.words.findIndex(w => w.word === 'still'); __inst._setWordTime(i, 'start', 42.6); await __inst._storeAlignment(__inst._alignment); }); await step(2, 3);
  m = await macs(); check('a macro line you moved stays', m.find(x => x[0] === 'Chorus')[1] === 14.5, m);
  // hand-drawn macros named from the micro sections keep their own sections; only their lines go to bars
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, macro: [['A', 1, 20], ['B', 20, 41], ['C', 41, 60]].map(([label, start, end], i) => ({ id: 'h' + i, label, type: 'Verse', color: '#fff', start, end, locked: false })) }), r)));
  await pg.evaluate(async () => { __inst._ask = async () => true; await __inst.onAlignMacrosToLyrics(); }); await step(2, 4);
  m = await macs(); check('hand-drawn macros stay, on the nearest bar lines', m.map(x => x[1]).join() === '0,0.5,20.5,40.5,60.5', m);

  // 3/4: bar = 1.5 s; [Intro] and [Outro] headers without lyrics
  await load('[Intro]\n\n[Verse 1]\nslow boats go by\n\n[Outro]', words.slice(0, 4), '3/4');
  m = await macs(); check('3/4, empty [Intro] / [Outro] headers', JSON.stringify(m) === JSON.stringify([['Lead-in', 0, 0.5], ['Intro', 0.5, 6.5], ['Verse 1', 6.5, 17], ['Outro', 17, 60.5], ['Lead-out', 60.5, 60.7]]), m);
  check('no page errors', !errs.length, errs);
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
