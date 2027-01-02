// Cutting rules from "lyric-driven shots onto the beat": Song pace sizes per section,
// no cuts inside sung words, the 1 s audio lead-in, Phase 3 auto-trim.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1100 } }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0,60)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  // seed: 120 BPM, 4/4, Beat 1 at 0 → bar = 2 s. Verse 8–32, Pre-Chorus 32–40, Chorus 40–56.
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, bpm: 120, beatOffset: 0, timeSig: '4/4' }), r)));
  const pace = (a, b) => pg.evaluate(([a, b]) => __inst._splitOptions(a, b, { bars: true }).find(o => o.k === 'P') || null, [a, b]);

  let o = await pace(8, 32);
  check('verse: every 2 bars (4 s)', o && o.cuts.join(',') === '8,12,16,20,24,28,32' && /Verse 1 · 6 × 2 bars/.test(o.label), o);
  o = await pace(40, 56);
  check('chorus: every bar (2 s)', o && o.n === 8 && o.cuts.every((c, i, a) => !i || Math.abs(c - a[i-1] - 2) < 1e-6), o);
  o = await pace(32, 40);
  const lens = o ? o.cuts.slice(1).map((c, i) => c - o.cuts[i]) : [];
  check('pre-chorus accelerates', o && lens[0] > lens[lens.length - 1] && lens.every((l, i) => !i || l <= lens[i-1] + 1e-6), { label: o && o.label, lens });
  // half a bar (1 s) is under the 1.5 s floor, so the build ends on 1-bar shots, not 1 s ones
  check('pre-chorus respects min length', lens.every(l => l >= 1.5 - 1e-6), lens);

  // no BPM → no Song pace option
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, bpm: null }), r)));
  check('no Song pace without BPM', !(await pace(8, 32)), null);
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, bpm: 120 }), r)));

  // word-safe: a word sung across the 16 s cut pushes it off the word, onto a free beat
  await pg.evaluate(() => __inst._storeAlignment({ words: [{ word: 'holding', start: 15.6, end: 16.4, conf: 0.9 }, { word: 'on', start: 16.6, end: 16.9, conf: 0.9 }] }, { persist: false }));
  o = await pace(8, 32);
  check('no cut inside a sung word', o && !o.cuts.some(c => (c > 15.6 && c < 16.4) || (c > 16.6 && c < 16.9)) && /cut between words/.test(o.label), o);
  const lsm = await pg.evaluate(() => __inst._splitOptions(8, 32, { bars: true }).filter(x => x.k !== 'P'));
  check('Large/Medium/Small also protected', lsm.every(x => !x.cuts.some(c => c > 15.63 && c < 16.37)), lsm.map(x => x.cuts));

  // one button (Denae, 2027-01-02): 1 second of audio before shots that lip sync on screen, nothing else
  const ho = () => pg.evaluate(() => { const fps = __inst._fps(), s = __inst.state.project.sections.find(x => x.start === 57), x = __inst._handles()[s.id]; return { head: x.headFrames / fps, tail: x.tailFrames, start: s.start, end: s.end }; });
  let h = await ho(); const times = [h.start, h.end].join();
  check('lip sync shot: 1 s before, nothing after', h.head === 1 && h.tail === 0, h);
  const set = (patch) => pg.evaluate(patch => new Promise(r => __inst.updateProject(p => ({ ...p, sections: p.sections.map(x => x.start === 57 ? { ...x, ...patch } : x) }), r)), patch);
  await set({ mouth: 'off' }); h = await ho(); check('lyrics heard, no lip sync on screen: none', h.head === 0 && h.tail === 0, h);
  await set({ kind: 'Special', sub: 'act_lip' }); h = await ho(); check('special shot that lip syncs: 1 s', h.head === 1, h);
  await set({ kind: 'Gap' }); h = await ho(); check('gap: none', h.head === 0 && h.tail === 0, h);
  await set({ kind: 'Lyrical', mouth: 'lip', sub: undefined });
  check('a shot 0.25 s into the song gets only what there is', await pg.evaluate(() => { const p = __inst.state.project, o = p.sections; p.sections = [{ id: 'z', kind: 'Lyrical', start: 0.25, end: 3 }]; const x = __inst._handles().z.headFrames; p.sections = o; return x === 6; }), null);

  // Tab 4 step 2: the button and the patterns
  await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 4, subStepT: { 4: 2 }, subTab: 'gaps' })); await pg.waitForTimeout(500);
  const chip = pg.locator('button:has-text("1 second of audio before lip sync shots")');
  check('button on beside Find J/L cuts, Handles and 1 beat gone', /^✓/.test(await chip.innerText()) && await pg.locator('button:has-text("Find J/L cuts")').count() === 1 && await pg.locator('button:has-text("Handles:"), button:has-text("Lip-sync lead-in")').count() === 0, await chip.allInnerTexts());
  await chip.click(); await pg.waitForTimeout(200); h = await ho();
  check('off: no extra audio', h.head === 0 && !/^✓/.test(await chip.innerText()), h);
  await chip.click(); await pg.waitForTimeout(200); h = await ho();
  check('on again, shot times never moved', h.head === 1 && [h.start, h.end].join() === times, h);
  const pat = pg.locator('select:has(option[value="Drop hit"])').first(), names = await pat.locator('option').evaluateAll(a => a.map(o => o.value));
  check('15 patterns, the old four kept', names.length === 16 && new Set(names).size === 16 && ['Intensify', 'Isolate', 'Reveal', 'Opposition', 'Steady', 'Hold'].every(x => names.includes(x)), names);
  await pat.selectOption('Drop hit'); await pg.waitForTimeout(700);
  check('pattern saved on its section', await pg.evaluate(() => __inst.state.project.macro.filter(m => m.editPattern === 'Drop hit').length) === 1, null);
  await pg.screenshot({ path: '/tmp/sc-patterns.png' });

  // the download includes that second and it is remembered for Phase 3
  const dl = await pg.evaluate(async () => {
    const s = __inst.state.project.sections.find(x => x.start === 57); let got = null;
    const sr = 8000, buf = { sampleRate: sr, length: sr * 120, numberOfChannels: 1, getChannelData: () => new Float32Array(sr * 120) };
    __inst._decodedAudio = async () => buf; const orig = __inst._saveFile; __inst._saveFile = async (n, z) => { got = z.size; return 'saved'; };
    await __inst._downloadCards([s], 'wav'); __inst._saveFile = orig;
    const s2 = __inst.state.project.sections.find(x => x.id === s.id);
    return { zip: got, genHead: s2.genHead, genTail: s2.genTail, shot: s.end - s.start };
  });
  check('slice remembered with handles', dl.zip > 0 && Math.abs(dl.genHead - 1) < 0.05 && dl.genTail === 0, dl);

  // Phase 3: a clip ≈ shot + handles gets a ready-trimmed clip for the shot itself
  const seg = await pg.evaluate(() => { const s = __inst.state.project.sections.find(x => x.start === 57);
    __inst.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === s.id ? { ...x, clipFile: 'take.mp4', p3segs: [] } : x) }));
    return new Promise(r => setTimeout(() => { __inst._clipDur = { ...(__inst._clipDur || {}), [s.id]: (s.end - s.start) + 1 }; __inst._p3ensureFull(s.id); setTimeout(() => r(__inst._p3segsOf(s.id)), 200); }, 200)); });
  check('phase 3 auto-trims handles', seg.length === 2 && seg[0].full && seg[0].off && seg[1].handleTrim && Math.abs(seg[1].start - 1) < 0.05 && Math.abs(seg[1].end - seg[1].start - 3.5) < 0.05 && !seg[1].off, seg);

  // copy popup shows the Song pace size
  await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 2, subStepT: { 2: 4 }, subTab: 'design' })); await pg.waitForTimeout(400);
  await pg.getByRole('button', { name: /Send macro sections/ }).click(); await pg.waitForTimeout(400);
  await pg.locator('button[data-s="P"]').click(); await pg.waitForTimeout(300);
  const rows = await pg.evaluate(() => __inst.renderVals().sendPickRows.map(r => r.splitVal + ' ' + (r.splitOpts.find(x => x.v === r.splitVal) || {}).label));
  check('popup: Song pace picked for every section', rows.length === 6 && rows.every(r => /^P Song pace/.test(r)), rows);
  await pg.screenshot({ path: '/tmp/sc-pace-popup.png' });

  console.log('errors', errs); console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0); })();
