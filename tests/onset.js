// Card ▶ plays exactly a card's own times (no pre-roll, Denae 2026-12-18), and lip sync cards
// that start right on their first word are moved up to 80 ms earlier into the silence before it
// (never into the previous word, across a macro line, or past the card before).
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0,60)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const words = [['one',2,2.5],['two',2.53,3],['three',5,5.5],['four',8,8.5],['five',8.6,9]].map(([word, start, end]) => ({ word, start, end, conf: 0.9 }));
  await pg.evaluate(w => __inst._storeAlignment({ words: w, meta: { mode: 'align' } }), words);
  const r = await pg.evaluate(() => __inst._onsetPad([
    { id: 'g', kind: 'Gap', start: 0, end: 2 }, { id: 'a', kind: 'Lyrical', start: 2, end: 2.53 },
    { id: 'b', kind: 'Lyrical', start: 2.53, end: 5 }, { id: 'c', kind: 'Lyrical', start: 5, end: 7.9 },
    { id: 'd', kind: 'Lyrical', start: 7.9, end: 9 }, { id: 'e', kind: 'Lyrical', start: 9.5, end: 10 } ],
    [{ id: 'm1', label: 'Verse 1', type: 'Verse', start: 0, end: 4.95 }, { id: 'm2', label: 'Chorus', type: 'Chorus', start: 4.95, end: 12 }]).map(c => [c.id, c.start, c.end]));
  console.log(JSON.stringify(r)); const g = (id) => r.find(c => c[0] === id);
  check('card on its first word starts 80 ms early', g('a')[1] === 1.92, r);
  check('card before it now ends there (cards still butt)', g('g')[2] === 1.92, r);
  check('never into the previous word (two: 2.5 → 2.51)', g('b')[1] === 2.51 && g('a')[2] === 2.51, r);
  check('stops at the macro line (4.95)', g('c')[1] === 4.95 && g('b')[2] === 4.95, r);
  check('a card with room before its word is left alone', g('d')[1] === 7.9, r);
  check('a card with no word in it is left alone', g('e')[1] === 9.5, r);
  await pg.locator('label:has(input[accept="audio/*"]) input').first().setInputFiles(path.resolve(__dirname, 'media/song.wav')); await pg.waitForTimeout(3500);
  const st = await pg.evaluate(() => { const i = __inst, log = []; const o = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function(w, off, d){ log.push([off, d]); return o.apply(this, arguments); };
    i.playRange('A', 10, 14); i._stopWS(); i.playRange('B', 14, 18); i._stopWS();
    AudioBufferSourceNode.prototype.start = o; return log; });
  check('card ▶ plays exactly its own span (no pre-roll, no overlap)', Math.abs(st[0][0] - 10) < 1e-6 && Math.abs(st[0][1] - 4) < 1e-6 && Math.abs(st[1][0] - 14) < 1e-6, st);
  check('no page errors', !errs.length, errs);
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
