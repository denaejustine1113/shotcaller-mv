// Macro sections by hand, zoom and the space bar (Denae, 2026-12-30): a line you drag stays where you
// put it, ▲ ▼ change a section one measure at a time, zoom and scroll never change on their own,
// SPACE ×2 = last click / marker, ×3 = next section, micro cards keep their buttons on one line.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js'); const path = require('path');
(async () => { const PAGE = await require('../tools/serve.js').serve(); const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const pg = await (await b.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1 })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0, 80)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('mvp_project_v2')) localStorage.setItem('mvp_project_v2', JSON.stringify(p)); }, proj);
  pg.setDefaultTimeout(8000); await pg.goto(PAGE); await pg.waitForTimeout(2000);
  await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  await pg.locator('label:has(input[accept="audio/*"]) input').first().setInputFiles(path.resolve(__dirname, 'media/song.wav'));
  await pg.waitForFunction(() => __inst._dlBuf && __inst.audio && __inst.audio.readyState >= 1, null, { timeout: 60000 }); await pg.waitForTimeout(1200);
  const dur = await pg.evaluate(() => __inst.audio.duration); console.log('     song ' + dur);
  // bar = 1 s from 0.25; everything fits the test song
  const lyrics = '[Verse 1]\nslow boats go by\n\n[Chorus]\nsing it out loud\n\none more time\n\n[Verse 2]\nstill here now';
  const words = [['slow', 4.4, 4.7], ['boats', 4.7, 5], ['go', 6, 6.2], ['by', 7, 7.4], ['sing', 8.6, 9], ['it', 9, 9.2], ['out', 9.2, 9.6], ['loud', 9.6, 10], ['one', 12.4, 12.6], ['more', 12.6, 13], ['time', 13, 13.6], ['still', 15.4, 15.8], ['here', 15.8, 16.2], ['now', 16.2, 17]];
  const load = () => pg.evaluate(([l, w]) => new Promise(r => __inst.updateProject(p => ({ ...p, duration: 24.6, bpm: 240, beatOffset: 0.25, timeSig: '4/4', beat1Manual: true, lyricGroups: [], macro: [], macroMerges: [], sections: [], meta: { ...p.meta, lyrics: l } }), () => __inst._storeAlignment({ words: w.map(([word, start, end]) => ({ word, start, end, conf: 0.9 })), meta: { mode: 'align' } }).then(r, r))), [lyrics, words]);
  const step = (n) => pg.evaluate(n => { __inst.setState({ view: 'timeline' }); __inst.onWfStep({ currentTarget: { dataset: { step: '2' } } }); __inst.onSubStep({ currentTarget: { dataset: { sub: String(n) } } }); }, n).then(() => pg.waitForTimeout(500));
  const macs = () => pg.evaluate(() => [...__inst.state.project.macro].sort((a, b) => a.start - b.start).map(m => [m.label, m.start, m.end]));
  const get = async (l, k) => (await macs()).find(m => m[0] === l)[k === 'end' ? 2 : 1];
  const setLock = (l, v) => pg.evaluate(([l, v]) => new Promise(r => __inst.updateProject(p => ({ ...p, macro: p.macro.map(m => m.label === l ? { ...m, locked: v } : m) }), r)), [l, v]).then(() => pg.waitForTimeout(150));
  const J = JSON.stringify;

  // ---- micro cards
  await load(); await step(1);
  for(const w of [1280, 1600]){
    await pg.setViewportSize({ width: w, height: 1000 }); await pg.waitForTimeout(500);
    const rows = await pg.evaluate(() => [...document.querySelectorAll('[data-lbcard]')].map(c => { const r = c.getBoundingClientRect(), bt = [...c.querySelectorAll('button')].filter(x => /⏮|▶|🔓|✕|Send/.test(x.textContent)).map(x => x.getBoundingClientRect()); return { trail: c.dataset.trail, x: bt.map(q => Math.round(q.left)).join(), ys: new Set(bt.map(q => Math.round((q.top + q.bottom) / 2))).size, inside: bt.every(q => q.right <= r.right), h: Math.max(...bt.map(q => q.height)) }; }));
    check('micro cards at ' + w + ': same buttons, one line, same places on every card', rows.length === 4 && new Set(rows.map(r => r.x)).size === 1 && rows.every(r => r.ys === 1 && r.inside && r.h < 32) && rows[0].x.split(',').length === 5, rows);
  }
  if(process.env.SHOTS) await pg.locator('[data-lbcardlist]').screenshot({ path: process.env.SHOTS + '/micro-cards.png' });

  // ---- zoom and scroll
  const zoomAt = (z, t) => pg.evaluate(([z, t]) => new Promise(r => __inst.setState({ zoom: z }, () => { __inst._measure(); setTimeout(() => { const s = __inst.scrollRef.current; s.scrollLeft = t / __inst.state.project.duration * s.scrollWidth - s.clientWidth / 2; r(); }, 200); })), [z, t]);
  const look = () => pg.evaluate(() => { const s = __inst.scrollRef.current; return [__inst.state.zoom, Math.round((s.scrollLeft + s.clientWidth / 2) / s.scrollWidth * 1000)]; });
  await zoomAt(3.5, 9); const v0 = await look(); const same = async (n) => { await pg.waitForTimeout(500); const v = await look(); check('zoom and place kept: ' + n, v[0] === v0[0] && Math.abs(v[1] - v0[1]) <= 2, [v0, v]); };
  await pg.evaluate(() => { __inst.onGoLyricBounds(); setTimeout(() => __inst.setState({ dlg: null }), 100); }); await same('manual micro'); await pg.evaluate(() => __inst.setState({ lbMode: false })); await same('manual micro off');
  await step(3); await same('macro step'); await pg.evaluate(() => __inst.onGoMacroBounds()); await same('manual macro'); await pg.evaluate(() => __inst.onDoneMacroBounds()); await same('macro done');
  await pg.evaluate(() => __inst.onGoCardMode({ currentTarget: { dataset: { kind: 'Lyrical' } } })); await same('manual shot cards'); await pg.evaluate(() => __inst.onDoneCardMode()); await same('shot cards done');
  await pg.evaluate(() => __inst.onStartBeat1()); await same('setting Beat 1'); await pg.evaluate(() => __inst.onArmBeat1()); await same('Beat 1 cancelled');

  // ---- dragging macro lines
  await load(); await step(3); await pg.evaluate(() => __inst.onGoMacroBounds()); await pg.waitForTimeout(400);
  const base = await macs(); check('starting set', J(base) === J([['Lead-in', 0, 0.25], ['Intro', 0.25, 4.25], ['Verse 1', 4.25, 8.25], ['Chorus', 8.25, 15.25], ['Verse 2', 15.25, 24.25], ['Lead-out', 24.25, 24.6]]), base);
  const drag = async (l, edge, d) => { const t = await get(l, edge); await zoomAt(5, t); const id = await pg.evaluate(l => __inst.state.project.macro.find(m => m.label === l).id, l);
    const bx = await pg.locator(`[data-id="${id}"][data-edge="${edge}"][data-kind="macro"]`).first().boundingBox(), w = await pg.evaluate(() => __inst.overlayRef.current.getBoundingClientRect().width / __inst.state.project.duration), x = bx.x + 3, y = bx.y + 5;
    await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + d * w / 2, y, { steps: 4 }); await pg.mouse.move(x + d * w, y, { steps: 4 }); await pg.waitForTimeout(80); const mid = J((await macs()).filter(m => m[0])); await pg.mouse.up(); await pg.waitForTimeout(300); return mid === J((await macs()).filter(m => m[0])); };
  let still = await drag('Chorus', 'start', 2); check('dragged line stays on release, where the micro section is not', still && await get('Chorus') === 10.25 && await get('Verse 1', 'end') === 10.25, await macs());
  still = await drag('Verse 2', 'start', -3.1); check('dragged back over sung words stays too', still && await get('Verse 2') === 12.25, await macs());
  const held = await macs();
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, lyricGroups: p.lyricGroups.map(g => ({ ...g, start: g.start + 0.01, locked: true })) }), r))); await pg.evaluate(async () => { __inst._setWordTime(4, 'start', 7.6); await __inst._storeAlignment(__inst._alignment); }); await pg.evaluate(() => __inst.onDoneMacroBounds()); await step(1); await step(4); await step(3);
  check('micro sections moved, words re-timed, steps changed: lines still there', J(await macs()) === J(held), [held, await macs()]);
  await pg.evaluate(() => __inst.onGoMacroBounds());
  still = await drag('Intro', 'start', 2); let m = await macs(); check('Intro line moved off Beat 1 stays, untitled section fills in', still && J(m.slice(1, 3)) === J([['', 0.25, 2.25], ['Intro', 2.25, 4.25]]), m);
  still = await drag('Verse 2', 'end', -4); m = await macs(); check('last line moved stays, untitled section fills in', still && J(m.slice(-3)) === J([['Verse 2', 12.25, 20.25], ['', 20.25, 24.25], ['Lead-out', 24.25, 24.6]]), m);
  await setLock('Chorus', true); await drag('Verse 1', 'end', -2); m = await macs(); check('next to a locked section: space filled, lock untouched', J(m.slice(3, 6)) === J([['Verse 1', 4.25, 8.25], ['', 8.25, 10.25], ['Chorus', 10.25, 12.25]]), m);
  await drag('Verse 1', 'end', 6); m = await macs(); check('dragged back: the untitled one is used up, stops at the lock', J(m.slice(3, 5)) === J([['Verse 1', 4.25, 10.25], ['Chorus', 10.25, 12.25]]), m);

  // ---- ▲ ▼
  await pg.evaluate(() => { __inst.onDoneMacroBounds(); __inst.updateProject(p => ({ ...p, macro: [] })); }); await load(); await step(3);
  const click = async (l, d) => { const id = await pg.evaluate(l => __inst.state.project.macro.find(m => m.label === l).id, l); await pg.locator(`[data-macrobars="${id}"] button[data-d="${d}"]`).click(); await pg.waitForTimeout(200); };
  const dis = await pg.evaluate(() => [...document.querySelectorAll('[data-macrobars]')].map(e => e.querySelector('button').disabled)); check('▲ ▼ on every section but the lead-in and lead-out', J(dis) === J([true, false, false, false, false, true]), dis);
  await click('Verse 1', 1); m = await macs(); check('▲: one measure more, the next gives it', J(m.slice(2, 4)) === J([['Verse 1', 4.25, 9.25], ['Chorus', 9.25, 15.25]]), m);
  await click('Verse 1', -1); await click('Verse 1', -1); m = await macs(); check('▼ ▼: the next takes them', J(m.slice(2, 4)) === J([['Verse 1', 4.25, 7.25], ['Chorus', 7.25, 15.25]]), m);
  await setLock('Chorus', true); await click('Verse 1', -1); m = await macs(); check('▼ beside a locked section: untitled section in the space', J(m.slice(2, 5)) === J([['Verse 1', 4.25, 6.25], ['', 6.25, 7.25], ['Chorus', 7.25, 15.25]]), m);
  if(process.env.SHOTS){ await pg.locator('[data-macrorow]').first().locator('xpath=../..').screenshot({ path: process.env.SHOTS + '/macro-steppers.png' }); await pg.screenshot({ path: process.env.SHOTS + '/macro-page.png' }); }
  check('it shows no title', await pg.evaluate(() => { const r = [...document.querySelectorAll('[data-macrorow]')][3]; const i = r.querySelector('input[data-field="label"]'); return i.value === '' && i.placeholder === 'No title'; }));
  await click('Verse 1', -1); m = await macs(); check('▼ again: the untitled one grows', J(m.slice(2, 4)) === J([['Verse 1', 4.25, 5.25], ['', 5.25, 7.25]]), m);
  await click('Verse 1', 1); await click('Verse 1', 1); m = await macs(); check('▲ ▲: and is used up', J(m.slice(2, 4)) === J([['Verse 1', 4.25, 7.25], ['Chorus', 7.25, 15.25]]), m);
  await click('Verse 1', 1); m = await macs(); check('▲ against a lock takes from the section before', J(m.slice(1, 4)) === J([['Intro', 0.25, 3.25], ['Verse 1', 3.25, 7.25], ['Chorus', 7.25, 15.25]]), m);
  // random presses: whole measures, no overlaps or holes, locked ones never move, only the pressed one ± 1
  const bad = await pg.evaluate(async () => { let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, out = []; const S = () => [...__inst.state.project.macro].sort((a, b) => a.start - b.start), n = (m) => Math.round(m.end - m.start);
    for(let k = 0; k < 250; k++){ const b = S(), pick = b[1 + Math.floor(rnd() * (b.length - 2))];
      if(rnd() < 0.2){ await new Promise(r => __inst.updateProject(p => ({ ...p, macro: p.macro.map(m => m.id === pick.id ? { ...m, locked: !m.locked } : m) }), r)); await new Promise(r => setTimeout(r, 5)); continue; }
      const d = rnd() < 0.5 ? 1 : -1; __inst._stepMacroBars(pick.id, d); await new Promise(r => setTimeout(r, 12)); const a = S(), e = [], me = a.find(m => m.id === pick.id);
      a.forEach((m, i) => { if(i && Math.abs(m.start - a[i-1].end) > 0.0015) e.push('hole or overlap'); if(i && i < a.length - 1 && (Math.abs(m.end - m.start - n(m)) > 0.0025 || n(m) < 1)) e.push('not whole'); });
      b.filter(m => m.locked).forEach(m => { const q = a.find(x => x.id === m.id); if(!q || q.start !== m.start || q.end !== m.end) e.push('lock moved'); }); b.filter(m => m.label).forEach(m => { if(!a.some(x => x.id === m.id)) e.push('lost ' + m.label); });
      if(!me || ![0, d].includes(n(me) - n(pick)) || (pick.locked && n(me) !== n(pick))) e.push('wrong size'); if(d < 0 && !pick.locked && n(pick) > 1 && n(me) !== n(pick) - 1) e.push('did not shrink');
      if(e.length) out.push([k, d, pick.label, e, b.map(m => [m.label, m.start, m.end, m.locked]), a.map(m => [m.label, m.start, m.end])]); } return out; });
  check('250 random ▲ ▼ and locks hold together', !bad.length, bad.slice(0, 1));

  // ---- SPACE
  await load(); await pg.evaluate(() => { __inst.updateProject(p => ({ ...p, macro: [] })); }); await step(3); await zoomAt(1, 5);
  const clickAt = async (t) => { const box = await pg.evaluate(() => { const r = __inst.overlayRef.current.getBoundingClientRect(); return [r.left, r.width, r.top + r.height / 2]; }); await pg.mouse.click(box[0] + t / 24.6 * box[1], box[2]); await pg.waitForTimeout(150); };
  const taps = async (n) => { for(let i = 0; i < n; i++){ await pg.keyboard.press('Space'); if(i < n - 1) await pg.waitForTimeout(110); } await pg.waitForTimeout(60); }, now = () => pg.evaluate(() => ({ t: __inst.audio.currentTime, on: !__inst.audio.paused })), rest = () => pg.waitForTimeout(500);
  for(const mode of ['steps', 'manual macro']){
    if(mode === 'manual macro') await pg.evaluate(() => __inst.onGoMacroBounds()); await pg.waitForTimeout(900);
    await clickAt(2.6); await pg.evaluate(() => __inst.seek(11)); await taps(2); let s = await now(); check(mode + ': SPACE ×2 goes to the last click', !s.on && Math.abs(s.t - 2.6) < 0.2, s); await rest();
    await taps(1); await pg.waitForTimeout(700); await taps(2); s = await now(); check(mode + ': playing → back to the click and keeps playing', s.on && s.t > 2.3 && s.t < 3.2, s); await rest(); await taps(1); await rest();
    await clickAt(6); await taps(3); s = await now(); check(mode + ': SPACE ×3 goes to the next section start', !s.on && Math.abs(s.t - 8.25) < 0.05, s); await rest();
    await clickAt(6); await taps(1); await rest(); await taps(3); await pg.waitForTimeout(300); s = await now(); check(mode + ': playing → next section, still playing', s.on && s.t >= 8.2 && s.t < 9.4, s); await taps(1); await rest();
  }
  await pg.evaluate(() => __inst._spawnFromRange(18.25, 20.25)); await rest(); await taps(2); { const s = await now(); check('a section just drawn: SPACE ×2 goes to where it ended', Math.abs(s.t - 20.25) < 0.05, s); }
  await rest(); await clickAt(5); await pg.evaluate(() => { for(let i = 0; i < 8; i++) document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true, repeat: i > 0 })); }); await pg.waitForTimeout(200); { const s = await now(); check('holding SPACE is one press', s.on && s.t < 6, s); }
  check('no page errors', !errs.length, errs);
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
