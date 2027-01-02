// J/L cuts (Denae, 2027-01-02: "i wanted the j/l frames button to stay"): ⇄ Find J/L cuts sits beside
// the 1 second button, each cut is found once, and the frames change what each shot's audio covers.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: Number(process.env.DSF || 1) }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0, 60)); d.dismiss(); });
  // 120 BPM (beat 0.5 s). Phrases: 30.8–32 (over cut 1→2, 0.5 s to its end), 40–41 (over 2→3, began 0.25 s
  // before), 44.5–45.6 (over 3→4, both lip sync), 46–47.9, 50–51. Section lines at 32 and 40 must not matter.
  const c = (id, kind, start, end, x) => ({ id, kind, title: '', start, end, lyrics: kind === 'Lyrical' ? 'la la' : '', color: '#4B6BFF', lane: 'top', timeSet: true, ...x });
  const sections = [c('a', 'Gap', 28, 31.5), c('b', 'Special', 31.5, 40.25), c('c', 'Lyrical', 40.25, 45), c('d', 'Lyrical', 45, 48), c('e', 'Gap', 48, 50), c('f', 'Lyrical', 50, 52), c('g', 'Gap', 54, 56)];
  const W = [['one', 30.8, 31.2], ['two', 31.2, 32], ['here', 40, 40.3], ['goes', 40.3, 41], ['both', 44.5, 44.9], ['sing', 44.9, 45.6], ['last', 46, 47], ['line', 47, 47.9], ['back', 50, 51]].map(([word, start, end]) => ({ word, start, end, conf: .9 }));
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded', '1'); } }, { ...proj, sections, cardTabs: undefined });
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  const go = async (step, sub) => { await pg.evaluate(([s, n]) => { __inst.onWfStep({ currentTarget: { dataset: { step: String(s) } } }); __inst.onSubStep({ currentTarget: { dataset: { sub: String(n) } } }); }, [step, sub]); await pg.waitForTimeout(400); };
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const H = () => pg.evaluate(() => { const h = __inst._handles(); return Object.fromEntries(Object.entries(h).map(([k, v]) => [k, v.headFrames + '/' + v.tailFrames])); });
  const times = () => pg.evaluate(() => __inst.state.project.sections.map(s => s.start + '-' + s.end).join());
  await pg.evaluate(w => __inst._storeAlignment({ words: w }, { persist: false }), W); await pg.waitForTimeout(300);
  await pg.evaluate(() => __inst.setState({ grOpen: false }));
  const fps = await pg.evaluate(() => __inst._fps()), t0 = await times(), w0 = await pg.evaluate(() => JSON.stringify(__inst._alignment.words)), F = (x) => Math.round(x * fps);
  const rows = pg.locator('[data-jlrow]'), input = (id) => pg.locator('[data-jlrow] input[data-id="' + id + '"]').first(), warn = () => pg.evaluate(() => __inst.state.measureWarn);

  await go(4, 2);
  const find = pg.getByRole('button', { name: /Find J\/L cuts/ }), one = pg.getByRole('button', { name: /1 second of audio/ });
  check('Find J/L cuts is beside the 1 second button', await find.isVisible() && await one.isVisible(), null);
  await find.click(); await pg.waitForTimeout(300);
  const got = await rows.evaluateAll(a => a.map(x => x.dataset.jlrow + ' ' + x.querySelector('input').dataset.id + ' ' + x.querySelector('input').value)), txt = await rows.allInnerTexts();
  check('lengths fit the phrase or the pause, never the section line', JSON.stringify(got) === JSON.stringify(['l b ' + F(.5), 'j b ' + F(.25), 'l e ' + F(.5), 'j e ' + F(.5)]), [got, txt]);
  check('nothing between two lip sync shots, and it says so', !got.some(x => / [cd] /.test(x)) && /1 cut between two lip sync shots left alone/.test(await warn()), await warn());
  check('rows give seconds, frames and the reason', /#1 is heard 0.50 s \(12 frames\) after its picture is gone · until “one two” ends/.test(txt[0]) && /#3 is heard 0.25 s \(6 frames\) before you see it · from where “here goes” begins/.test(txt[1]) && /one beat of the pause/.test(txt[2]), txt);
  check('no mouth warnings on the suggestions', await pg.locator('[data-jlwarn]').count() === 0, null);
  let h = await H();
  check('L: the shot before runs longer. J: the next starts early, on top of its 1 second', h.a === '0/' + F(.5) && h.c === (fps + F(.25)) + '/0' && h.d === fps + '/' + F(.5) && h.f === (fps + F(.5)) + '/0', h);
  await find.click(); await pg.waitForTimeout(200); check('pressing it again adds nothing', await rows.count() === 4, null);

  const box = () => pg.locator('[data-jlrow="j"] input[data-id="b"]');
  const type = async (v) => { await box().click(); await box().fill(''); await box().pressSequentially(v); await box().press('Enter'); await pg.waitForTimeout(300); };
  await type('0.3s'); check('0.3s typed = frames at the project rate', await box().inputValue() === String(F(.3)), await box().inputValue());
  await type('18'); h = await H(); check('typing 18 changes the audio by 18 frames', h.c === (fps + 18) + '/0' && await box().inputValue() === '18', h);
  await one.click(); await pg.waitForTimeout(200); h = await H(); check('1 second off: the J cut still works', h.c === '18/0', h); await one.click();
  check('shot times and word times never move', await times() === t0 && await pg.evaluate(() => JSON.stringify(__inst._alignment.words)) === w0, null);
  await pg.evaluate(() => __inst.setState({ measureWarn: '' })); await pg.waitForTimeout(200);
  if(process.env.SHOT_DIR){ await pg.locator('[data-jlpanel]').scrollIntoViewIfNeeded(); await pg.screenshot({ path: path.join(process.env.SHOT_DIR, 'jl-cuts.png') }); await pg.locator('[data-jlpanel]').screenshot({ path: path.join(process.env.SHOT_DIR, 'jl-panel.png') }); }

  // the real files
  const len = await pg.evaluate(async () => { const sr = 8000, buf = { sampleRate: sr, length: sr * 120, numberOfChannels: 1, getChannelData: () => new Float32Array(sr * 120) }, out = {};
    const o = __inst._cardAudio; __inst._decodedAudio = async () => buf; __inst._saveFile = async () => 'saved';
    __inst._cardAudio = async function(s, ...a){ const r = await o.call(this, s, ...a); out[s.id] = r.data.byteLength || r.data.length; return r; };
    await __inst._downloadCards(__inst.state.project.sections.filter(s => 'ac'.includes(s.id)), 'wav'); __inst._cardAudio = o;
    const s = (x) => (x - 44) / 2 / sr; return { a: s(out.a), c: s(out.c), raw: out }; });
  check('wav lengths: shot + L frames, shot + 1 s + J frames', Math.abs(len.a - 4) < .06 && Math.abs(len.c - (4.75 + 1 + 18 / fps)) < .06, len);
  const pdf = await pg.evaluate(() => __inst.renderVals().printGroups.flatMap(g => g.rows.map(r => r.cuts)).join(' · '));
  check('PDF prints seconds and frames', pdf.includes('J-cut 0.75 s (18 f)') && pdf.includes('L-cut 0.50 s (12 f)'), pdf);
  await type(' '); check('emptied box goes back to the automatic length', await box().inputValue() === String(F(.25)), await box().inputValue());
  await pg.locator('[data-jlrow="l"] button[title="Not a J/L cut"]').first().click(); await pg.waitForTimeout(300);
  h = await H(); check('✕ clears one', await rows.count() === 3 && h.a === '0/0', h);
  await pg.getByRole('button', { name: /Clear all/ }).click(); await pg.waitForTimeout(300); check('Clear all', await rows.count() === 0, null);

  // ticked by hand between two lip sync shots: kept, with a warning. After the last shot before a hole: says so
  await go(3, 1); await pg.evaluate(() => __inst.setState({ grOpen: false }));
  for(const id of ['c', 'f']) await pg.locator('[data-cardrow="' + id + '"] label:has-text("J cut") input').click();
  await pg.waitForTimeout(200); await go(4, 2); const hand = await rows.allInnerTexts();
  check('by hand over a moving mouth: warned', /from where “both sing” begins/.test(hand[0]) && /#3 lip syncs on screen during this overlap/.test(hand[0]), hand);
  check('a J cut with no shot after it says so', /No shot touches this cut yet/.test(hand[1]), hand);
  await pg.evaluate(() => __inst.onT4JLClearAll()); await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === 'b' ? { ...s, jCut: true } : s) }), r)));

  // splitting a card: its start keeps the L cut, its end keeps the J cut; merging back does too
  const sp = await pg.evaluate(async () => { const i = __inst, f = () => i.state.project.sections.filter(s => s.start >= 31.4 && s.end <= 40.3).map(s => [!!s.lCut, !!s.jCut]);
    await new Promise(r => i.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === 'b' ? { ...s, lCut: true } : s) }), r));
    i.splitDraft.b = '36'; i.setState({ splitMode: { b: 'song' } }); await new Promise(r => setTimeout(r, 100));
    i.onSplitSection({ currentTarget: { dataset: { id: 'b' } }, target: { dataset: { id: 'b' } } }); await new Promise(r => setTimeout(r, 200)); const a = f();
    i.onMergeSection({ currentTarget: { dataset: { id: 'b' } } }); await new Promise(r => setTimeout(r, 200)); return [a, f()]; });
  check('split and merge keep J/L on the right edge', JSON.stringify(sp) === '[[[true,false],[false,true]],[[true,true]]]', sp);

  // no word timing: half a beat, only where the singer comes on or goes off
  await pg.evaluate(() => { __inst.onT4JLClearAll(); __inst._alignment = null; __inst.setState({}); }); await go(4, 2); await find.click(); await pg.waitForTimeout(300);
  const nt = await rows.evaluateAll(a => a.map(x => x.dataset.jlrow + x.querySelector('input').value));
  check('without word timing: half a beat', JSON.stringify(nt) === JSON.stringify(['j' + F(.25), 'l' + F(.25), 'j' + F(.25)]) && /no word timing/.test(await warn()), [nt, await warn()]);
  console.log('errors', errs); console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
