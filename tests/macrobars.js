// Whatever happens to a project, macro sections are whole bars; only the Lead-in / Lead-out may be
// shorter (Denae, 2026-12-25). Tempo, Beat 1, meter, words, locks, card locks, drags, typed times,
// old saved projects, a real upload, and random songs.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
(async () => { const PAGE = await require('../tools/serve.js').serve(); const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0, 80)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('mvp_project_v2')) localStorage.setItem('mvp_project_v2', JSON.stringify(p)); }, proj);
  const grab = async () => { await pg.waitForTimeout(1800); await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } }); };
  await pg.goto(PAGE); await grab();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const upd = (fn, a) => pg.evaluate(([f, a]) => new Promise(r => __inst.updateProject(p => (0, eval)('(' + f + ')')(p, a), r)), [String(fn), a]).then(() => pg.waitForTimeout(150));
  // rule check: Lead-in | whole-bar macros side by side | Lead-out
  const look = () => pg.evaluate(() => { const p = __inst.state.project, bar = __inst._barSeconds(), off = p.beatOffset || 0, first = (() => { const t = off - Math.floor(off / bar + 1e-6) * bar; return t > 0.01 && bar - t > 0.01 ? t : 0; })(), ms = [...p.macro].sort((a, b) => a.start - b.start), lead = (m) => /^Lead-(in|out)$/.test(m.label), bad = [];
    const body = ms.filter(m => !lead(m)); if(!body.length) bad.push('no macros');
    body.forEach((m, i) => { const n = (m.end - m.start) / bar; if(Math.abs(n - Math.round(n)) * bar > 0.0025 || Math.round(n) < 1) bad.push(m.label + ' ' + n.toFixed(3) + ' bars'); const q = (m.start - off) / bar; if(Math.abs(q - Math.round(q)) * bar > 0.0025) bad.push(m.label + ' starts off the bar'); if(i && Math.abs(body[i-1].end - m.start) > 0.0005) bad.push('gap before ' + m.label); });
    ms.filter(lead).forEach(m => { if(m.label === 'Lead-out' && m.end - m.start > bar) bad.push('long Lead-out'); if(m.label === 'Lead-in' && (m.start !== 0 || Math.abs(m.end - first) > 0.0015)) bad.push('Lead-in is not 0 → the first bar line'); });
    if(Math.abs(body[0].start - first) > 0.0015) bad.push('first section not at the first bar line');
    return { bad, t: ms.map(m => m.label + ' ' + m.start + '-' + m.end) }; });
  const rule = async (name) => { const r = await look(); check(name, !r.bad.length, r); return r.t; };
  const lyrics = '[Verse 1]\nslow boats go by\n\n[Chorus]\nsing it out loud\n\none more time\n\n[Guitar Solo]\n\n[Verse 2]\nstill here now';
  const words = [['slow', 7, 7.5], ['boats', 7.5, 8], ['go', 13, 13.5], ['by', 16, 16.7], ['sing', 18.4, 19], ['it', 19, 19.4], ['out', 19.4, 20], ['loud', 20, 21], ['one', 28.2, 28.6], ['more', 28.6, 29], ['time', 29, 31], ['still', 42.5, 43], ['here', 43, 44], ['now', 44, 45]];
  const load = async (l, w, o) => { await pg.evaluate(([l, w, o]) => new Promise(r => __inst.updateProject(p => ({ ...p, duration: 60.7, bpm: 120, beatOffset: 0.5, timeSig: '4/4', beat1Manual: true, lyricGroups: [], macro: [], macroMerges: [], sections: [], ...o, meta: { ...p.meta, lyrics: l } }), () => __inst._storeAlignment({ words: w.map(([word, start, end]) => ({ word, start, end, conf: 0.9 })), meta: { mode: 'align' } }).then(r, r))), [l, w, o || {}]);
    await pg.evaluate(() => { __inst.setState({ view: 'timeline' }); __inst.onWfStep({ currentTarget: { dataset: { step: '2' } } }); }); await pg.waitForTimeout(200); };
  const step = (n) => pg.evaluate(n => __inst.onSubStep({ currentTarget: { dataset: { sub: String(n) } } }), n).then(() => pg.waitForTimeout(250));

  await load(lyrics, words);
  await upd(p => ({ ...p, lyricGroups: p.lyricGroups.map(g => ({ ...g, locked: true })) })); await pg.evaluate(() => __inst._maybeAutoMacros()); await pg.waitForTimeout(300);
  const base = await rule('locking every micro section makes macros by the rules');
  await step(3);
  await upd(p => ({ ...p, bpm: 97.3 })); await pg.waitForTimeout(800); await rule('tempo changed');
  await upd(p => ({ ...p, bpm: 120, beatOffset: 0.83 })); await pg.waitForTimeout(800); await rule('Beat 1 moved');
  await upd(p => ({ ...p, timeSig: '3/4' })); await rule('meter changed');
  await upd(p => ({ ...p, timeSig: '4/4', beatOffset: 0.5 })); check('back on the first grid, same sections', JSON.stringify(await rule('back to 4/4')) === JSON.stringify(base), base);
  // tempo typed digit by digit keeps locked and hand-moved sections
  await upd(p => ({ ...p, macro: p.macro.map(m => ({ ...m, locked: true })) }));
  for(const v of ['1', '12', '120']) await pg.evaluate(v => __inst.onBpm({ target: { value: v } }), v); await pg.waitForTimeout(800);
  { const t = await rule('tempo retyped'); check('locks kept', JSON.stringify(t) === JSON.stringify(base) && await pg.evaluate(() => __inst.state.project.macro.every(m => m.locked)), t); }
  await upd(p => ({ ...p, beatOffset: 0.71 })); await rule('Beat 1 moved with every macro locked');
  await upd(p => ({ ...p, beatOffset: 0.5, macro: p.macro.map(m => ({ ...m, locked: false })) }));

  // a shot card locked near a macro line leaves the line alone
  await upd(p => ({ ...p, sections: [{ id: 'c1', kind: 'Lyrical', type: 'Verse', title: 'x', label: 'Lyrical', start: 7, end: 17.1, lyrics: '', lane: 'top', locked: false }] }));
  await pg.evaluate(() => __inst.onToggleLock({ currentTarget: { dataset: { id: 'c1' } } })); await pg.waitForTimeout(300); await rule('shot card locked near a macro line');
  // typed start time, typed bars
  await pg.evaluate(() => { const m = __inst.state.project.macro.find(x => x.label === 'Chorus'); __inst.macroDrafts[m.id] = { start: '00:14:500' }; __inst.onMacroCommit({ target: { dataset: { id: m.id, field: 'start' } } }); }); await pg.waitForTimeout(200);
  { const t = await rule('typed macro start'); check('typed start stays', t.some(x => x.startsWith('Chorus 14.5')), t); }
  await upd(p => ({ ...p, lyricGroups: p.lyricGroups.map(g => ({ ...g })) })); { const t = await look(); check('hand-moved line survives a relayout', t.t.some(x => x.startsWith('Chorus 14.5')), t.t); }
  await pg.evaluate(() => { const m = __inst.state.project.macro.find(x => x.label === 'Verse 1'); __inst.onMacroBarStep({ currentTarget: { dataset: { id: m.id, d: '-1' } } }); }); await pg.waitForTimeout(200); await rule('one measure shorter');
  // title and Tab 4 pattern survive a relayout
  await pg.evaluate(() => { const m = __inst.state.project.macro.find(x => x.label === 'Verse 2'); __inst.onMacroField({ target: { value: 'My part', dataset: { id: m.id, field: 'label' } } }); }); await upd(p => ({ ...p, macro: p.macro.map(m => m.label === 'My part' ? { ...m, editPattern: 'x' } : m), duration: 59.9 }));
  check('typed title and cut pattern kept', await pg.evaluate(() => __inst.state.project.macro.some(m => m.label === 'My part' && m.editPattern === 'x')), (await look()).t); await rule('song length changed');

  // projects saved by older versions, reopened: off-bar, partly locked, dragged by card locks, old section map
  const olds = { 'old rules, some locked': (p) => ({ ...p, macro: p.macro.map((m, i) => { const { auto, hand, ...x } = m; return { ...x, start: i > 1 ? m.start + 0.4 : m.start, end: i && i < p.macro.length - 1 ? m.end + 0.4 : m.end, locked: i % 2 === 0 }; }) }),
    'lines pulled off by cards': (p) => ({ ...p, macro: p.macro.map((m, i) => ({ ...m, start: i > 1 ? m.start + 0.9 : m.start, end: i && i < p.macro.length - 1 ? m.end + 0.9 : m.end })) }),
    'old section map': (p) => ({ ...p, macro: [['Intro', 0, 7.2], ['Verse 1', 7.2, 18.1], ['Chorus', 18.1, 33], ['Verse 2', 33, 60.7]].map(([label, start, end], i) => ({ id: 'l' + i, label, type: 'Verse', color: '#fff', start, end, lyraConfidence: 0.8 })) }),
    'hand drawn': (p) => ({ ...p, macro: [['A', 0, 9.3], ['B', 9.3, 20.2], ['C', 20.2, 60.7]].map(([label, start, end], i) => ({ id: 'h' + i, label, type: 'Verse', color: '#fff', start, end, locked: i === 1 })) }) };
  for(const [n, f] of Object.entries(olds)){
    await load(lyrics, words); await step(3);
    await pg.evaluate(async ([f]) => { __inst.persist(); const p = (0, eval)('(' + f + ')')(__inst.state.project); window.__saved = JSON.stringify(p); }, [String(f)]);
    const saved = await pg.evaluate(() => window.__saved);
    await pg.waitForTimeout(700); await pg.evaluate(s => { window.__inst.persist = () => {}; localStorage.setItem('mvp_project_v2', s); }, saved);
    await pg.reload(); await grab(); const t = await rule('reopened: ' + n);
    if(n !== 'hand drawn') check('  same sections as a fresh build', JSON.stringify(t) === JSON.stringify(base), t);
  }

  // random songs, tempos, meters and section starts
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; const bad = [];
  for(let k = 0; k < 40; k++){
    const heads = ['Verse 1', 'Pre-Chorus', 'Chorus', 'Verse 2', 'Chorus', 'Bridge', 'Chorus'].slice(0, 3 + Math.floor(rnd() * 5)), bpm = Math.round((62 + rnd() * 110) * 100) / 100, off = Math.round(rnd() * 3000) / 1000;
    let t = off + rnd() * 12, w = [], l = ''; heads.forEach((h, i) => { l += '[' + h + ']\n'; for(let j = 0; j < 4; j++){ const nm = 'w' + 'abcdefg'[i] + 'xyzq'[j]; l += nm + ' '; const d = 0.2 + rnd() * 2; w.push([nm, Math.round(t * 1000) / 1000, Math.round((t + d) * 1000) / 1000]); t += d + rnd() * 1.5; } l += '\n\n'; t += rnd() * 9; });
    await load(l, w, { bpm, beatOffset: off, duration: Math.round((t + rnd() * 14) * 1000) / 1000, timeSig: ['4/4', '3/4', '6/8'][k % 3] }); await step(3); await pg.waitForTimeout(500);
    const r = await look(); const n = await pg.evaluate(() => __inst.state.project.macro.filter(m => m.microId).length);
    if(r.bad.length || n !== heads.length) bad.push([k, bpm, off, n, heads.length, ...r.bad, ...r.t]);
  }
  check('40 random songs: whole bars, one macro per header', !bad.length, bad.slice(0, 3));
  check('no page errors', !errs.length, errs);
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
