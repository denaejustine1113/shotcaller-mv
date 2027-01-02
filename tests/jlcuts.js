// J/L cuts (Denae, 2027-01-02: "i wanted the j/l frames button to stay"): ⇄ Find J/L cuts sits beside
// the 1 second button, each cut is found once, and the frames change what each shot's audio covers.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: Number(process.env.DSF || 1) }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0, 60)); d.dismiss(); });
  // section lines at 32 and 40. 1→2 cuts 0.5 s before 32 (L), 2→3 cuts 0.25 s after 40 (J), 3→4 on no line, hole before 5
  const c = (id, kind, start, end, x) => ({ id, kind, title: '', start, end, lyrics: kind === 'Lyrical' ? 'la la' : '', color: '#4B6BFF', lane: 'top', timeSet: true, ...x });
  const sections = [c('a', 'Gap', 28, 31.5), c('b', 'Special', 31.5, 40.25), c('c', 'Lyrical', 40.25, 45), c('d', 'Gap', 45, 48), c('e', 'Gap', 50, 52)];
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded', '1'); } }, { ...proj, sections, cardTabs: undefined });
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  const go = async (step, sub) => { await pg.evaluate(([s, n]) => { __inst.onWfStep({ currentTarget: { dataset: { step: String(s) } } }); __inst.onSubStep({ currentTarget: { dataset: { sub: String(n) } } }); }, [step, sub]); await pg.waitForTimeout(400); };
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const H = () => pg.evaluate(() => { const h = __inst._handles(); return Object.fromEntries(Object.entries(h).map(([k, v]) => [k, v.headFrames + '/' + v.tailFrames])); });
  const times = () => pg.evaluate(() => __inst.state.project.sections.map(s => s.start + '-' + s.end).join());
  const fps = await pg.evaluate(() => __inst._fps()), t0 = await times();
  const rows = pg.locator('[data-jlrow]'), box = (side) => pg.locator('[data-jlrow="' + side + '"] input').first();

  await go(4, 2);
  const find = pg.getByRole('button', { name: /Find J\/L cuts/ }), one = pg.getByRole('button', { name: /1 second of audio/ });
  check('Find J/L cuts is beside the 1 second button', await find.isVisible() && await one.isVisible(), null);
  await find.click(); await pg.waitForTimeout(300);
  check('each cut found once: L before the line, J after it', JSON.stringify(await rows.evaluateAll(a => a.map(x => x.dataset.jlrow + x.querySelector('input').value))) === JSON.stringify(['l' + Math.round(.5 * fps), 'j' + Math.round(.25 * fps)]), await rows.allInnerTexts());
  let h = await H();
  check('L: the shot before runs longer. J: the next starts early, on top of its 1 second', h.a === '0/' + Math.round(.5 * fps) && h.b === '0/0' && h.c === (fps + Math.round(.25 * fps)) + '/0' && h.d === '0/0', h);
  check('the row says what the number does', /#1’s audio runs 0.50 s longer/.test(await rows.nth(0).innerText()) && /#3’s audio starts 0.25 s early/.test(await rows.nth(1).innerText()), await rows.allInnerTexts());
  await find.click(); await pg.waitForTimeout(200); check('pressing it again adds nothing', await rows.count() === 2, null);

  await box('j').click(); await box('j').fill(''); await box('j').pressSequentially('18'); await box('j').press('Enter'); await pg.waitForTimeout(300);
  h = await H(); check('typing 18 changes the audio by 18 frames', h.c === (fps + 18) + '/0' && await box('j').inputValue() === '18', h);
  await one.click(); await pg.waitForTimeout(200); h = await H(); check('1 second off: the J cut still works', h.c === '18/0', h); await one.click();
  check('shot times never move', await times() === t0, null);
  await pg.evaluate(() => __inst.setState({ measureWarn: '' })); await pg.waitForTimeout(200);
  if(process.env.SHOT_DIR) await pg.screenshot({ path: path.join(process.env.SHOT_DIR, 'jl-cuts.png') });

  // the real files
  const len = await pg.evaluate(async () => { const sr = 8000, buf = { sampleRate: sr, length: sr * 120, numberOfChannels: 1, getChannelData: () => new Float32Array(sr * 120) }, out = {};
    const o = __inst._cardAudio; __inst._decodedAudio = async () => buf; __inst._saveFile = async () => 'saved';
    __inst._cardAudio = async function(s, ...a){ const r = await o.call(this, s, ...a); out[s.id] = r.data.byteLength || r.data.length; return r; };
    await __inst._downloadCards(__inst.state.project.sections.filter(s => 'ac'.includes(s.id)), 'wav'); __inst._cardAudio = o;
    const s = (x) => (x - 44) / 2 / sr; return { a: s(out.a), c: s(out.c), raw: out }; });
  check('wav lengths: shot + L frames, shot + 1 s + J frames', Math.abs(len.a - 4) < .06 && Math.abs(len.c - (4.75 + 1 + 18 / fps)) < .06, len);
  const pdf = await pg.evaluate(() => __inst.renderVals().printGroups.flatMap(g => g.rows.map(r => r.cuts)).join(' · '));
  check('PDF prints the frames', pdf.includes('J-cut 18 f') && pdf.includes('L-cut ' + Math.round(.5 * fps) + ' f'), pdf);

  await box('j').fill(''); await box('j').press('Enter'); await pg.waitForTimeout(300);
  check('emptied box goes back to the automatic number', await box('j').inputValue() === String(Math.round(.25 * fps)), await box('j').inputValue());
  await pg.locator('[data-jlrow="l"] button[title="Not a J/L cut"]').click(); await pg.waitForTimeout(300);
  h = await H(); check('✕ clears it', await rows.count() === 1 && h.a === '0/0', h);

  // splitting a card: its start keeps the L cut, its end keeps the J cut; merging back does too
  const sp = await pg.evaluate(async () => { const i = __inst, f = () => i.state.project.sections.filter(s => s.start >= 31.4 && s.end <= 40.3).map(s => [!!s.lCut, !!s.jCut]);
    await new Promise(r => i.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === 'b' ? { ...s, lCut: true } : s) }), r));
    i.splitDraft.b = '36'; i.setState({ splitMode: { b: 'song' } }); await new Promise(r => setTimeout(r, 100));
    i.onSplitSection({ currentTarget: { dataset: { id: 'b' } }, target: { dataset: { id: 'b' } } }); await new Promise(r => setTimeout(r, 200)); const a = f();
    i.onMergeSection({ currentTarget: { dataset: { id: 'b' } } }); await new Promise(r => setTimeout(r, 200)); return [a, f()]; });
  check('split and merge keep J/L on the right edge', JSON.stringify(sp) === '[[[true,false],[false,true]],[[true,true]]]', sp);

  // ticking J cut on a card by hand
  await go(3, 1); await pg.locator('[data-cardrow="d"] label:has-text("J cut") input').click(); await pg.waitForTimeout(200); await go(4, 2);
  check('a J cut with no shot after it says so', /No shot touches this cut yet/.test(await rows.last().innerText()), await rows.allInnerTexts());
  console.log('errors', errs); console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
