// Cutting rules from "lyric-driven shots onto the beat": Song pace sizes per section,
// no cuts inside sung words, generation handles + lip-sync lead-in, Phase 3 auto-trim.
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

  // handles: default 1 s each side; lip sync lead-in = 1 beat (0.5 s) before the first word
  await pg.evaluate(() => __inst._storeAlignment({ words: [{ word: 'here', start: 57.1, end: 57.5 }] }, { persist: false }));
  let h = await pg.evaluate(() => { const fps = __inst._fps(), s = __inst.state.project.sections.find(x => x.start === 57); const x = __inst._handles()[s.id]; return { fps, head: x.headFrames / fps, tail: x.tailFrames / fps }; });
  check('default handles 1 s', Math.abs(h.head - 1) < 0.05 && Math.abs(h.tail - 1) < 0.05, h);
  await pg.evaluate(() => __inst._setT4({ handleSec: 0 })); await pg.waitForTimeout(100);
  h = await pg.evaluate(() => { const fps = __inst._fps(), s = __inst.state.project.sections.find(x => x.start === 57); const x = __inst._handles()[s.id]; return { head: x.headFrames / fps, tail: x.tailFrames / fps }; });
  check('lead-in: slice starts 1 beat before the first word', Math.abs(h.head - 0.4) < 0.05 && h.tail === 0, h);
  await pg.evaluate(() => __inst._setT4({ leadIn: false })); await pg.waitForTimeout(100);
  h = await pg.evaluate(() => { const s = __inst.state.project.sections.find(x => x.start === 57); return __inst._handles()[s.id]; });
  check('both off → no handles', h.headFrames === 0 && h.tailFrames === 0, h);
  await pg.evaluate(() => __inst._setT4({ leadIn: true, handleSec: 1 }));

  // Tab 4 step 2 chips
  await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 4, subStepT: { 4: 2 } })); await pg.waitForTimeout(500);
  const chip = pg.locator('button:has-text("Handles:")');
  check('handles chip', await chip.innerText() === 'Handles: 1s', await chip.count());
  await chip.click(); await pg.waitForTimeout(200);
  check('chip cycles', await chip.innerText() === 'Handles: 1.5s', await chip.innerText());
  await pg.evaluate(() => __inst._setT4({ handleSec: 1 }));
  check('lead-in chip', await pg.locator('button:has-text("Lip-sync lead-in 1 beat")').count() === 1, null);

  // download slice includes handles and is remembered for Phase 3
  const dl = await pg.evaluate(async () => {
    const s = __inst.state.project.sections.find(x => x.start === 57); let got = null;
    const sr = 8000, buf = { sampleRate: sr, length: sr * 120, numberOfChannels: 1, getChannelData: () => new Float32Array(sr * 120) };
    __inst._decodedAudio = async () => buf; const orig = __inst._saveFile; __inst._saveFile = async (n, z) => { got = z.size; return 'saved'; };
    await __inst._downloadCards([s], 'wav'); __inst._saveFile = orig;
    const s2 = __inst.state.project.sections.find(x => x.id === s.id);
    return { zip: got, genHead: s2.genHead, genTail: s2.genTail, shot: s.end - s.start };
  });
  check('slice remembered with handles', dl.zip > 0 && Math.abs(dl.genHead - 1) < 0.05 && Math.abs(dl.genTail - 1) < 0.05, dl);

  // Phase 3: a clip ≈ shot + handles gets a ready-trimmed clip for the shot itself
  const seg = await pg.evaluate(() => { const s = __inst.state.project.sections.find(x => x.start === 57);
    __inst.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === s.id ? { ...x, clipFile: 'take.mp4', p3segs: [] } : x) }));
    return new Promise(r => setTimeout(() => { __inst._clipDur = { ...(__inst._clipDur || {}), [s.id]: (s.end - s.start) + 2 }; __inst._p3ensureFull(s.id); setTimeout(() => r(__inst._p3segsOf(s.id)), 200); }, 200)); });
  check('phase 3 auto-trims handles', seg.length === 2 && seg[0].full && seg[0].off && seg[1].handleTrim && Math.abs(seg[1].start - 1) < 0.05 && Math.abs(seg[1].end - seg[1].start - 3.5) < 0.05 && !seg[1].off, seg);

  // copy popup shows the Song pace size
  await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 2, subStepT: { 2: 4 }, subTab: 'design' })); await pg.waitForTimeout(400);
  await pg.getByRole('button', { name: /Send macro sections/ }).click(); await pg.waitForTimeout(400);
  await pg.locator('button[data-s="P"]').click(); await pg.waitForTimeout(300);
  const rows = await pg.evaluate(() => __inst.renderVals().sendPickRows.map(r => r.splitVal + ' ' + (r.splitOpts.find(x => x.v === r.splitVal) || {}).label));
  check('popup: Song pace picked for every section', rows.length === 6 && rows.every(r => /^P Song pace/.test(r)), rows);
  await pg.screenshot({ path: '/tmp/sc-pace-popup.png' });

  console.log('errors', errs); console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0); })();
