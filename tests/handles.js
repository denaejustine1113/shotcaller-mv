// Handles (Denae, 2027-01-02): spare seconds both sides of every card, only with the video phases on.
// The download, the exported shot list and Phase 3's ready-trimmed clip must agree on the lengths.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
(async () => { const b = await chromium.launch(); let fails = 0; const errs = [];
  const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const c = (id, kind, start, end, x) => ({ id, kind, title: '', start, end, lyrics: kind === 'Lyrical' ? 'la la' : '', color: '#4B6BFF', lane: 'top', timeSet: true, ...x });
  const sections = [c('z', 'Gap', 0.5, 4), c('a', 'Gap', 4, 8, { jCut: true, jFrames: 12 }), c('b', 'Lyrical', 8, 12), c('d', 'Gap', 12, 15, { lCut: true, lFrames: 6 })];
  const open = async (q) => { const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } }); const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(String(e)));
    await pg.addInitScript(p => localStorage.setItem('mvp_project_v2', JSON.stringify(p)), { ...proj, sections, cardTabs: undefined });
    await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html') + q); await pg.waitForTimeout(2500);
    await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
    await pg.evaluate(() => { __inst.onWfStep({ currentTarget: { dataset: { step: '4' } } }); __inst.onSubStep({ currentTarget: { dataset: { sub: '2' } } }); }); await pg.waitForTimeout(400); return pg; };
  const H = (pg) => pg.evaluate(() => { const f = __inst._fps(), h = __inst._handles(); return Object.fromEntries(Object.entries(h).map(([k, v]) => [k, [v.headFrames / f, v.tailFrames / f]])); });

  let pg = await open(''); const pub = await H(pg);
  check('public site: no Handles button, only the 1 second and J/L', await pg.locator('button:has-text("Handles:")').count() === 0 && JSON.stringify(pub) === JSON.stringify({ z: [0, 0], a: [0, 0], b: [1.5, .25], d: [0, 0] }), pub);

  pg = await open('?phases=1'); const btn = pg.locator('button:has-text("Handles:")'); let h = await H(pg);
  check('phases on: 1 s both sides of every card, J/L added, not stacked with the 1 second, less at the song start', await btn.innerText() === 'Handles: 1s' && JSON.stringify(h) === JSON.stringify({ z: [.5, 1], a: [1, 1], b: [1.5, 1.25], d: [1, 1] }), h);
  check('J/L cuts and Handles are the last step before export', /GAP SHOTS BY ASL.*CHECK GAP SLICES & LOCK.*J\/L CUTS, HANDLES & PATTERNS.*ROUTE & EXPORT/is.test((await pg.locator('button[data-sub]:visible').allInnerTexts()).join(' ')), await pg.locator('button[data-sub]:visible').allInnerTexts());
  await btn.click(); await btn.click(); h = await H(pg); check('2 s: longer than the 1 second, so it wins', h.b[0] === 2.5 && h.a[1] === 2, h);
  await btn.click(); h = await H(pg); check('off: back to the 1 second and J/L', JSON.stringify(h) === JSON.stringify(pub), h);
  await btn.click(); await btn.click();
  const r = await pg.evaluate(async () => { const sr = 8000, buf = { sampleRate: sr, length: sr * 120, numberOfChannels: 1, getChannelData: () => new Float32Array(sr * 120) }, wav = {};
    const o = __inst._cardAudio; __inst._decodedAudio = async () => buf; __inst._saveFile = async () => 'saved';
    __inst._cardAudio = async function(s, ...a){ const r = await o.call(this, s, ...a); wav[s.id] = (r.data.length - 44) / 2 / sr; return r; };
    await __inst._downloadCards(__inst.state.project.sections, 'wav'); await new Promise(r => setTimeout(r, 200));
    const list = Object.fromEntries(__inst._t4Payload().cards.map(c => [c.card_id, [c.duration_sec + (c.handle_in_frames + c.handle_out_frames) / __inst._fps()]])), gen = {}, seg = {};
    __inst.updateProject(p => ({ ...p, sections: p.sections.map(s => ({ ...s, clipFile: 'x.mp4', p3segs: [] })) })); await new Promise(r => setTimeout(r, 200));
    for(const s of __inst.state.project.sections){ gen[s.id] = s.end - s.start + s.genHead + s.genTail; __inst._clipDur = { ...(__inst._clipDur || {}), [s.id]: wav[s.id] }; __inst._p3ensureFull(s.id); await new Promise(r => setTimeout(r, 50));
      const g = __inst._p3segsOf(s.id), t = g.find(x => x.handleTrim); seg[s.id] = t && [t.start - s.genHead, t.end - t.start - (s.end - s.start), g[0].full && g[0].off]; }
    return { wav, list, gen, seg }; });
  check('download, shot list and remembered length agree on every card', ['z', 'a', 'b', 'd'].every(k => Math.abs(r.wav[k] - r.list[k][0]) < .005 && Math.abs(r.wav[k] - r.gen[k]) < .005), r);
  check('Phase 3 adds a clip trimmed to exactly the shot, full clip kept', ['z', 'a', 'b', 'd'].every(k => r.seg[k] && Math.abs(r.seg[k][0]) < .002 && Math.abs(r.seg[k][1]) < .002 && r.seg[k][2]), r.seg);

  // Phase 4 plays the shot itself, not the spare second in front of it, before a final cut is saved
  pg = await open('?phases=1');
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, sections: [{ id: 'q', kind: 'Gap', title: '', start: 20, end: 22, genHead: 1, genTail: 1, lane: 'top', timeSet: true, lyrics: '' }] }), r)));
  await pg.locator('button[data-view="cut"]').click(); await pg.waitForTimeout(800);
  await pg.locator('label:has-text("Drop a video here") input').first().setInputFiles(path.resolve(__dirname, 'media/clip.mp4')); await pg.waitForTimeout(3000);
  await pg.locator('button[data-view="phase4"]').click(); await pg.waitForTimeout(2000);
  await pg.evaluate(() => __inst._fxSeek(20.5)); await pg.waitForTimeout(1200);
  const at = await pg.evaluate(() => __inst._fxVids.q.currentTime); check('Phase 4 starts at the shot, not at the spare second', Math.abs(at - 1.5) < .1, at);
  await pg.locator('button:has-text("Export video")').click(); await pg.waitForTimeout(300);
  check('export time is up to the last clip, not the whole song', /about 22s/.test(await pg.evaluate(() => __inst.renderVals().fxExpNote)), await pg.evaluate(() => __inst.renderVals().fxExpNote));

  // Phase 2: the clip length to ask for (Denae, 2027-01-02)
  pg = await open('?phases=1');
  await pg.evaluate(() => { __inst._songQualities = async () => {}; __inst.analyzeDensityRange = async () => null; });
  await pg.locator('button[data-view="shots"]').click(); await pg.waitForTimeout(800);
  await pg.locator('button:has-text("Got it")').click({ timeout: 3000 }).catch(() => {});
  const card = pg.locator('[data-p2card="b"]'), box = card.locator('[data-clipask]'), sum = box.locator('[data-clipsum]'), tick = box.locator('input');
  const get = async () => { await card.getByRole('button', { name: /Get prompt/ }).click(); await pg.waitForTimeout(600); return pg.evaluate(() => { const s = __inst.state.project.sections.find(x => x.id === 'b'); return { t: s.camNotes, h: s.genHead, e: s.genTail }; }); };
  check('sum beside the lyric tick: J cut, 1 s, shot, L cut and 1 s', await sum.innerText() === '1.5s + 4s + 1.25s = 6.75s' && await card.locator('label:has-text("lyrics in prompt")').isVisible(), await sum.innerText());
  await card.locator('label:has-text("lyrics in prompt") input').click(); let pr = await get();
  check('prompt says the length, the real shot and when the lyric is sung', pr.t.includes('Clip Length: [6.75s in one continuous take]') && pr.t.includes('[0s to 1.5s: spare lead-in') && pr.t.includes('[1.5s to 5.5s: the shot itself]') && pr.t.includes('[5.5s to 6.75s: spare tail') && pr.t.includes('Lyrics (sung from 1.5s to 5.5s): "la la"'), pr);
  check('the spare is remembered for Phase 3 without downloading audio', pr.h === 1.5 && pr.e === 1.25, pr);
  check('no warning at 6.75 s, prompt up to date', await box.locator('[data-clipover],[data-clipstale]').count() === 0, await box.innerText());
  await box.locator('button').click(); await pg.waitForTimeout(300);
  check('changing handles updates the sum and says to get the prompt again', await sum.innerText() === '2s + 4s + 1.75s = 7.75s' && await box.locator('[data-clipstale]').count() === 1, await box.innerText());
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, genRules: { types: { [__inst._genKey(p.sections.find(s => s.id === 'b'))]: { model: 'Kling', max: 7 } } } }), r))); await pg.waitForTimeout(300);
  check('sum at the top of the Phase 2 card', /4s \(2 \+ 4 \+ 1.75 = 7.75s\)/.test(await card.innerText()), (await card.innerText()).slice(0, 200));
  check('over the max: said, with what to do', /7.75s is over Kling’s 7s max. Use shorter handles/.test(await box.innerText()), await box.innerText());
  if(process.env.SHOT_DIR) await card.screenshot({ path: path.join(process.env.SHOT_DIR, 'phase2-handles.png') });
  await tick.click(); await pg.waitForTimeout(200); pr = await get();
  check('unticked: shot only, nothing in the prompt, no warnings', await sum.innerText() === '4s' && !/Clip Length/.test(pr.t) && pr.t.includes('Lyrics: "la la"') && await box.locator('[data-clipover],[data-clipstale]').count() === 0, [pr, await box.innerText()]);

  // Phase 3: ⊞ Frame begins where the shot begins, the user accepts it (Denae, 2027-01-02)
  const frame = async (shot, x) => { const p = await open('?phases=1'); await p.evaluate(x => new Promise(r => __inst.updateProject(p => ({ ...p, sections: [x] }), r)), c('q', 'Gap', 20, 20 + shot, x)); await p.locator('button[data-view="cut"]').click(); await p.waitForTimeout(600);
    await p.locator('label:has-text("Drop a video here") input').first().setInputFiles(path.resolve(__dirname, 'media/clip.mp4')); await p.waitForTimeout(3000);
    await p.locator('button:has-text("⊞ Frame")').first().click(); await p.waitForTimeout(300);
    return [p, await p.evaluate(() => ({ f: __inst.state.p3frame.q, dur: __inst._clipDur.q, n: __inst._p3segsOf('q').length }))]; };
  const eq = (x, y) => Math.abs(x - y) < .003, lipx = { kind: 'Lyrical', lyrics: 'la' };
  const top = (p) => p.getByText(/^Shot Duration .*Video/).first().innerText();
  let [pf, fr] = await frame(1, {}); const D = fr.dur;
  check('not lip sync: shot + handles, in the middle, nothing cut until accepted', eq(fr.f.dur, 3) && eq(fr.f.start, (D - 3) / 2) && fr.f.hd === 1 && fr.f.tl === 1 && fr.n === 1, fr);
  check('handle sum right after the shot length', /^Shot Duration 1s \(1 \+ 1 \+ 1 = 3s\) · Video/.test(await top(pf)), await top(pf));
  check('both handles are marked inside the frame', await pf.locator('[data-spare]:visible').count() === 2);
  if(process.env.SHOT_DIR) await pf.screenshot({ path: path.join(process.env.SHOT_DIR, 'phase3-frame.png') });
  const ed = pf.locator('[data-spare="l"]').locator('xpath=..'), eb = await ed.boundingBox(), px = eb.width / 3;
  await pf.mouse.move(eb.x + eb.width - 1, eb.y + 25); await pf.mouse.down(); await pf.mouse.move(eb.x + eb.width - 1 - px * .5, eb.y + 25, { steps: 4 }); await pf.mouse.up(); await pf.waitForTimeout(200);
  let f2 = await pf.evaluate(() => __inst.state.p3frame.q); check('dragging an edge takes spare, not the shot', Math.abs(f2.tl - .5) < .03 && f2.hd === 1 && Math.abs(f2.dur - f2.hd - f2.tl - 1) < .003, f2);
  await pf.mouse.move(eb.x + px, eb.y + 30); await pf.mouse.down(); await pf.mouse.move(eb.x + px + px * .3, eb.y + 30, { steps: 4 }); await pf.mouse.up(); await pf.waitForTimeout(200);
  f2 = await pf.evaluate(() => __inst.state.p3frame.q); check('it slides, handles with it', eq(f2.hd, 1) && Math.abs(f2.start - fr.f.start - .3) < .03, f2);
  await pf.locator('button:has-text("Take clip")').first().click(); await pf.waitForTimeout(400);
  const taken = (p) => p.evaluate(() => { const s = __inst._p3segsOf('q'), g = s[s.length - 1], q = __inst._p3seq('q'); return { a: g.start, len: g.end - g.start, hd: g.hd, tl: g.tl, off: !!g.off, blank: q.blank, over: q.over, on: s.filter(x => !x.off).length }; });
  let tk = await taken(pf); check('accepted: the shot itself fills the Shot Duration, handles kept with it', eq(tk.a, f2.start + 1) && eq(tk.len, 1) && tk.hd === 1 && !tk.off && !tk.blank && !tk.over, tk);
  const dlc = await pf.evaluate(async () => { let g; __inst._p3renderSeg = async (id, sg) => { g = sg; return { ext: 'mp4', blob: new Blob(['x']) }; }; __inst._saveFile = async () => 'saved'; __inst.setState({ p3sel: { q: 1 } }); await new Promise(r => setTimeout(r, 200)); await __inst.onP3DownloadClip({ currentTarget: { dataset: { id: 'q' } } }); return g.end - g.start; }); check('that clip downloads with its handles', eq(dlc, 1 + 1 + tk.tl), dlc);
  [pf, fr] = await frame(1, { ...lipx, genHead: 1, genTail: 0.5 }); check('lip sync: the shot inside the frame starts exactly where it starts in the video', eq(fr.f.start + fr.f.hd, 1) && eq(fr.f.dur, 2.5) && eq(fr.f.tl, .5), fr);
  const song = await pf.evaluate(() => [0, 1, 2].map(t => __inst._p3songTime('q', { currentTime: t }))); check('the song runs with it: 1 s before the shot, then the shot', JSON.stringify(song) === '[19,20,21]', song);
  [, fr] = await frame(1, { ...lipx, handlesInPrompt: false }); check('lip sync without spare: starts at 0', fr.f.start === 0 && eq(fr.f.dur, 1) && !fr.f.hd, fr);
  [pf, fr] = await frame(1, { handlesInPrompt: false }); check('not lip sync, no spare: shot length, in the middle, no sum', eq(fr.f.start, (D - 1) / 2) && eq(fr.f.dur, 1) && /^Shot Duration 1s · Video/.test(await top(pf)), fr);
  [, fr] = await frame(D - 1, {}); check('video too short for both handles: whole video, smaller handles, shot intact', eq(fr.f.dur, D) && eq(fr.f.hd, .5) && eq(fr.f.tl, .5), fr);
  [pf, fr] = await frame(D - 2, { genHead: 1, genTail: 1 }); await pf.locator('button:has-text("Take clip")').first().click(); await pf.waitForTimeout(400); tk = await taken(pf);
  check('the app had already trimmed it: the accepted frame takes its place', fr.n === 2 && !tk.off && tk.on === 1 && !tk.over && !tk.blank, [fr, tk]);

  // finishing a step opens the next one on screen: lock → J/L and handles
  pg = await open(''); await pg.evaluate(() => __inst.onSubStep({ currentTarget: { dataset: { sub: '3' } } })); await pg.waitForTimeout(300);
  await pg.evaluate(() => __inst.updateProject(p => ({ ...p, sections: p.sections.map(s => ({ ...s, locked: true })) }))); await pg.waitForTimeout(1500);
  check('locking the gaps opens the J/L step', await pg.locator('button:has-text("Find J/L cuts")').isVisible(), null);
  console.log('errors', errs); console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
