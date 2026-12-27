// Macro lines stay on bar lines even where a sung word runs past one (Denae, 2026-12-25),
// word-less micro → shot cards are trimmed to their macro (Intro/Outro; sub-bar
// gaps at a line closed), and a card's ▶ only resumes if it was the last thing played.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0,60)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };

  // Verse 1's last word "on" runs past the bar line (39) before the Chorus's first word (40.6)
  const lyrics = '[Verse 1]\nI walk the line tonight\nHolding on\n\n[Chorus]\nOoh baby stay\n\n[Verse 2]\nBack again';
  const words = [['I',9.3,9.5],['walk',9.55,9.9],['the',9.95,10.1],['line',10.15,10.6],['tonight',10.7,11.5],['Holding',37.5,38.6],['on',38.7,39.4],['Ooh',40.6,41.6],['baby',41.7,42.2],['stay',42.3,43],['Back',52.2,52.6],['again',52.7,53.4]]
    .map(([word, start, end]) => ({ word, start, end, conf: 0.9 }));
  await pg.evaluate(([l, w]) => new Promise(r => __inst.updateProject(p => ({ ...p, duration: 60, bpm: 120, beatOffset: 1, beat1Manual: true, lyricGroups: [], macro: [], macroSaved: false, sections: [],
    meta: { ...p.meta, lyrics: l } }), () => __inst._storeAlignment({ words: w, meta: { mode: 'align' } }).then(r, r))), [lyrics, words]);
  await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 1, subStepT: { 2: 1 } })); await pg.waitForTimeout(300);
  await pg.evaluate(() => __inst.onWfStep({ currentTarget: { dataset: { step: '2' } } })); await pg.waitForTimeout(800);
  await pg.evaluate(() => __inst.onSubStep({ currentTarget: { dataset: { sub: '3' } } })); await pg.waitForTimeout(800);
  const mac = await pg.evaluate(() => [...__inst.state.project.macro].sort((a,b)=>a.start-b.start).map(m => [m.label, m.start, m.end]));
  console.log('macro', JSON.stringify(mac));
  const V1 = mac.find(m => m[0] === 'Verse 1'), CH = mac.find(m => m[0] === 'Chorus');
  check('line stays on the bar (39) although "on" is sung until 39.4', V1 && V1[2] === 39 && CH[1] === 39, [V1, CH]);

  // sending the micro sections to shot cards leaves the macro lines where they are
  await pg.evaluate(() => __inst._doCardsFromLyricSections(null, {}, __inst.state.project.mainTabId)); await pg.waitForTimeout(600);
  const mac2 = await pg.evaluate(() => [...__inst.state.project.macro].sort((a,b)=>a.start-b.start).map(m => [m.label, m.start, m.end]));
  check('copy step moves no macro line', JSON.stringify(mac2) === JSON.stringify(mac), mac2);
  const cards = await pg.evaluate(() => __inst.state.project.sections.map(s => [s.title, s.start, s.end, __inst._cardBrs(s, __inst.state.project.macro).length]));
  console.log('cards', JSON.stringify(cards));
  check('the sung card keeps its last word past the line', cards.some(c => c[0] === 'Verse 1' && c[2] === 39.4), cards);
  check('every other card sits in one macro section', cards.filter(c => c[2] !== 39.4).every(c => c[3] === 1), cards);
  check('Intro card trimmed to the Intro macro (1 → 9)', cards.some(c => c[0] === 'Intro' && c[1] === 1 && c[2] === 9), cards);
  check('Verse 1 card starts on the line the Intro ends on', cards.some(c => c[0] === 'Verse 1' && c[1] === 9), cards);

  // ▶ resume: pausing card A part-way, then playing B, then A again → A starts from its top
  await pg.locator('label:has(input[accept="audio/*"]) input').first().setInputFiles(path.resolve(__dirname, 'media/song.wav')); await pg.waitForTimeout(3500);
  const st = await pg.evaluate(async () => {
    const i = __inst, log = []; const o = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function(w, off, d){ log.push(off); return o.apply(this, arguments); };
    i.playRange('A', 10, 14); await new Promise(r => setTimeout(r, 700)); i.playRange('A', 10, 14);   // pause A at ~10.7
    i.playRange('A', 10, 14); i.playRange('A', 10, 14);                                                  // same card → resumes, pause again
    i.playRange('B', 14, 18); i.playRange('B', 14, 18);                                                  // another card plays
    i.playRange('A', 10, 14); i._stopWS();
    AudioBufferSourceNode.prototype.start = o; return log;
  });
  console.log('starts', JSON.stringify(st));
  check('same card resumes where it was paused', st[1] > 10.5, st);
  check('after another card played, A starts exactly at its own start (no pre-roll)', Math.abs(st[st.length - 1] - 10) < 0.002, st);
  check('no page errors', !errs.length, errs);
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
