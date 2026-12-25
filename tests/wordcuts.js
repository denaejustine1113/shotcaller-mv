// Shot cards made from sections are cut between words, never at even divisions, and carry the
// words sung in them (Denae, 2026-12-25). Sizes, Song pace, Auto lip sync, max shot length, manual slice.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
(async () => { const PAGE = await require('../tools/serve.js').serve(); const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0, 80)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('mvp_project_v2')) localStorage.setItem('mvp_project_v2', JSON.stringify(p)); }, proj);
  await pg.goto(PAGE); await pg.waitForTimeout(2000);
  await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  // a sheet with a repeated chorus, words of uneven length, and a verse sung in two parts
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, r3 = (x) => Math.round(x * 1000) / 1000;
  const sheet = [['Verse 1', ['slow boats go by the harbor wall', 'nobody waits for the morning call', 'we were young and it was cold', 'every story has been told']], ['Chorus', ['sing it out loud sing it again', 'carry me over the river then', 'sing it out loud sing it again']], ['Verse 2', ['paper lanterns in the rain', 'someone whispered out my name']], ['Chorus', ['sing it out loud sing it again', 'carry me over the river then']]];
  let t = 6.3; const words = [];
  sheet.forEach(([h, lines], bi) => { lines.forEach((l, li) => { if(bi === 2 && li === 1) t += 6; l.split(' ').forEach(w => { const d = 0.12 + rnd() * 0.75; words.push([w, r3(t), r3(t + d)]); t += d + (rnd() < 0.4 ? 0 : rnd() * 0.2); }); t += 0.15 + rnd() * 0.5; }); t += 1 + rnd() * 3; });
  const lyrics = sheet.map(([h, l]) => '[' + h + ']\n' + l.join('\n')).join('\n\n'), dur = r3(t + 5);
  await pg.evaluate(([l, w, dur]) => new Promise(r => __inst.updateProject(p => ({ ...p, duration: dur, bpm: 96, beatOffset: 0.4, timeSig: '4/4', beat1Manual: true, lyricGroups: [], macro: [], sections: [], genRules: { types: {} }, meta: { ...p.meta, lyrics: l } }), () => __inst._storeAlignment({ words: w.map(([word, start, end]) => ({ word, start, end, conf: 0.9 })), meta: { mode: 'align' } }).then(r, r))), [lyrics, words, dur]);
  await pg.evaluate(() => { __inst.setState({ view: 'timeline' }); __inst.onWfStep({ currentTarget: { dataset: { step: '2' } } }); }); await pg.waitForTimeout(400);
  const clear = () => pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, sections: [], cardParents: {} }), r)));
  const cards = () => pg.evaluate(() => __inst.state.project.sections.map(c => ({ id: c.id, a: c.start, b: c.end, l: c.lyrics, w0: c.w0, w1: c.w1 })));
  const inside = (x) => words.find(([, s, e]) => x > s + 0.001 && x < e - 0.001);
  const sung = (c) => words.filter(([, s, e]) => (s + e) / 2 >= c.a && (s + e) / 2 < c.b).map(w => w[0]).join(' '), flat = (x) => x.replace(/\s+/g, ' ').trim();
  const verify = async (name, minCards) => { const cs = await cards(), cut = cs.flatMap(c => [c.a, c.b]).filter(inside), bad = cs.filter(c => flat(c.l) !== sung(c));
    check(name + ': no word cut', !cut.length, cut); check(name + ': each card has exactly the words sung in it', !bad.length, bad.map(c => [c, sung(c)])); check(name + ': split (' + cs.length + ' cards)', cs.length >= minCards, cs.length); return cs; };

  for(const [k, n] of [['L', 6], ['M', 8], ['S', 12], ['P', 5]]){ await clear(); await pg.evaluate(k => { const it = __inst._microSendItems(), sp = {}; it.forEach(x => sp[x.key] = k); __inst._doCardsFromLyricSections(it.map(x => x.key), sp, __inst.state.project.mainTabId); }, k); await pg.waitForTimeout(300);
    const cs = await verify('micro → cards, ' + k, n);
    if(k === 'M'){ const sizes = cs.map(c => c.b - c.a); check('lines kept whole at Medium', cs.filter(c => c.l).every(c => c.l.split('\n').every(l => sheet.some(([, ls]) => ls.includes(l)))), cs.map(c => c.l)); check('not even divisions', new Set(sizes.map(x => x.toFixed(2))).size > 3, sizes); } }
  await clear(); await pg.evaluate(() => { const it = __inst._microSendItems(); __inst._doCardsFromLyricSections(it.map(x => x.key), {}, __inst.state.project.mainTabId); }); await pg.waitForTimeout(300); await verify('micro → cards, as is', 5);
  await clear(); await pg.evaluate(() => { __inst.setState({ lsAsl: '3' }); }); await pg.waitForTimeout(100); await pg.evaluate(() => __inst.onAutoLipSync()); await pg.waitForTimeout(300); await verify('Auto lip sync', 8);

  // max shot length: every piece within it, cut between words
  await clear(); await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, genRules: { types: { lip_words: { model: 'M', max: 4 } } } }), r)));
  await pg.evaluate(() => { const it = __inst._microSendItems(); __inst._doCardsFromLyricSections(it.map(x => x.key), {}, __inst.state.project.mainTabId); }); await pg.waitForTimeout(300);
  await pg.evaluate(async () => { __inst._ask = async () => true; await __inst._lockGate(__inst.state.project.sections.filter(s => s.lyrics).map(s => s.id), true); }); await pg.waitForTimeout(400);
  { const cs = await verify('max shot length 4 s', 8); check('every sung piece within the max', cs.filter(c => c.l).every(c => c.b - c.a <= 4.001), cs.map(c => c.b - c.a)); }
  // one word held longer than the max: said in the question, still within the max
  { const c = await pg.evaluate(async () => { const w = __inst._alignment.words[3]; const keep = w.end, rest = __inst._alignment.words; __inst._alignment = { words: [{ word: 'oh', start: 100, end: 107 }] }; const c = __inst._sliceCuts(100, 107, 4); __inst._alignment = { words: rest }; return [c, c.inWord]; }); check('a held word longer than the max is cut and flagged', c[0].length === 3 && c[1] === 1, c); }

  // manual slice
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, genRules: { types: {} } }), r))); await clear();
  await pg.evaluate(() => { const it = __inst._microSendItems(); __inst._doCardsFromLyricSections([it.find(x => /Chorus/.test(x.label)).key], {}, __inst.state.project.mainTabId); }); await pg.waitForTimeout(300);
  await pg.evaluate(() => { const c = __inst.state.project.sections.find(s => s.lyrics); __inst.sliceDraft[c.id] = '5'; __inst.onSliceSection({ currentTarget: { dataset: { id: c.id } } }); }); await pg.waitForTimeout(300); await verify('manual slice into 5', 5);
  check('no page errors', !errs.length, errs);
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
