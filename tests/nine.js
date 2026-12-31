// Denae's nine macro / shot card fixes (2026-12-31), done with real clicks, drags, typing and pasting:
// clear and delete stay gone, neighbours named, sections drag, Lead-in < one measure, typed times stick,
// Create from Lyrics, + in every open stretch, dots go to their card, the tab bar never goes away.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js'); const path = require('path');
(async () => { const PAGE = await require('../tools/serve.js').serve(); const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const pg = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1 })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0, 80)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('mvp_project_v2')) localStorage.setItem('mvp_project_v2', JSON.stringify(p)); }, proj);
  pg.setDefaultTimeout(6000); await pg.goto(PAGE); await pg.waitForTimeout(2000);
  await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  const J = JSON.stringify; let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + J(got))); if(!ok) fails++; };
  const shot = async (n) => { if(process.env.SHOTS) await pg.screenshot({ path: process.env.SHOTS + '/' + n + '.png' }); };
  await pg.locator('label:has(input[accept="audio/*"]) input').first().setInputFiles(path.resolve(__dirname, 'media/song.wav'));
  await pg.waitForFunction(() => __inst._dlBuf && __inst.audio && __inst.audio.readyState >= 1, null, { timeout: 60000 }); await pg.waitForTimeout(1200);
  const lyrics = '[Intro]\n\n[Verse 1]\nslow boats go by\n\n[Chorus]\nsing it out loud\n\n[Verse 2]\nstill here now';
  const words = [['slow', 4.4, 4.7], ['boats', 4.7, 5], ['go', 6, 6.2], ['by', 7, 7.4], ['sing', 8.6, 9], ['it', 9, 9.2], ['out', 9.2, 9.6], ['loud', 9.6, 10], ['still', 15.4, 15.8], ['here', 15.8, 16.2], ['now', 16.2, 17]];
  // one measure = 1 s; Beat 1 sits two whole measures in, like Denae's song
  const load = () => pg.evaluate(([l, w]) => new Promise(r => __inst.updateProject(p => ({ ...p, duration: 24.6, bpm: 240, beatOffset: 2.25, timeSig: '4/4', beat1Manual: true, lyricGroups: [], macro: [], macroMerges: [], macroNoEnds: null, macroPins: null, macroOwn: false, macroGone: null, sections: [], meta: { ...p.meta, lyrics: l } }), () => __inst._storeAlignment({ words: w.map(([word, start, end]) => ({ word, start, end, conf: 0.9 })), meta: { mode: 'align' } }).then(r, r))), [lyrics, words]);
  const tab = async (n) => { await pg.evaluate(n => __inst.onWfStep({ currentTarget: { dataset: { step: n } } }), n); await pg.waitForTimeout(500); };
  const sub = async (n) => { await pg.evaluate(n => __inst.onSubStep({ currentTarget: { dataset: { sub: n } } }), n); await pg.waitForTimeout(500); };
  const macs = () => pg.evaluate(() => [...__inst.state.project.macro].sort((a, b) => a.start - b.start).map(m => [m.label, m.start, m.end]));
  const idOf = (l) => pg.evaluate(l => (__inst.state.project.macro.find(m => m.label === l) || {}).id, l);
  const row = async (l) => pg.locator(`[data-macrorow]:has([data-macrobars="${await idOf(l)}"])`).first();
  const fresh = async () => { await pg.evaluate(() => { if(__inst.state.mbMode) __inst.onDoneMacroBounds(); __inst.updateProject(p => ({ ...p, macro: [] })); }); await load(); await tab('2'); await sub('3'); await pg.waitForTimeout(500); };
  const ok = async () => { const y = pg.locator('button:visible', { hasText: /^(Yes|OK|Remove|Clear|Delete|Continue)/ }); if(await y.count()) await y.last().click(); await pg.waitForTimeout(400); };
  const setLock = (l, v) => pg.evaluate(([l, v]) => new Promise(r => __inst.updateProject(p => ({ ...p, macro: p.macro.map(m => m.label === l ? { ...m, locked: v } : m) }), r)), [l, v]).then(() => pg.waitForTimeout(200));

  // 4
  await fresh(); let m = await macs();
  check('4 whole measures before Beat 1 are the Intro; Lead-in is the bit before them', J(m) === J([['Lead-in', 0, 0.25], ['Intro', 0.25, 4.25], ['Verse 1', 4.25, 8.25], ['Chorus', 8.25, 15.25], ['Verse 2', 15.25, 17.25], ['Outro', 17.25, 24.25], ['Lead-out', 24.25, 24.6]]), m);
  check('4 Beat 1 itself did not move', await pg.evaluate(() => __inst.state.project.beatOffset) === 2.25); await shot('4-lead-in');

  // a project saved before: Lead-in up to Beat 1, the Intro's line moved by hand
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, macro: p.macro.map(m => m.label === 'Lead-in' ? { ...m, end: 2.25 } : m.label === 'Intro' ? { ...m, start: 2.25, end: 5.25, hand: true } : m.label === 'Verse 1' ? { ...m, start: 5.25, hand: true } : m) }), r))); await pg.waitForTimeout(500); m = await macs();
  check('4 an older project: its Lead-in measures go to the Intro, hand-moved lines stay', J(m.slice(0, 3)) === J([['Lead-in', 0, 0.25], ['Intro', 0.25, 5.25], ['Verse 1', 5.25, 8.25]]), m); await fresh();

  // 1
  const box = async (l) => { const c = (await row(l)).locator('input[type="checkbox"], [data-mbcheck]').first(); await c.click(); await pg.waitForTimeout(150); };
  await box('Chorus'); await pg.locator('button:visible', { hasText: '✕ Clear' }).first().click(); await pg.waitForTimeout(300); await ok(); await pg.waitForTimeout(800); m = await macs();
  check('1 checked section, ✕ Clear: gone', !m.some(x => x[0] === 'Chorus') && m.some(x => x[0] === 'Verse 1'), m);
  await tab('3'); await tab('2'); await sub('3'); await pg.evaluate(() => __inst.updateProject(p => ({ ...p, lyricGroups: p.lyricGroups.map(g => ({ ...g })) }))); await pg.waitForTimeout(600); m = await macs(); check('1 and still gone after other work', !m.some(x => x[0] === 'Chorus'), m);
  await pg.keyboard.press('Control+z'); await pg.waitForTimeout(500);

  // 2
  await fresh(); const v1 = await idOf('Verse 1'), up = pg.locator(`[data-macrobars="${v1}"] button[data-d="1"]`), dn = pg.locator(`[data-macrobars="${v1}"] button[data-d="-1"]`);
  await up.hover(); await pg.waitForTimeout(250); const hint = await pg.evaluate(() => [...document.querySelectorAll('[data-barhint]')].map(e => [e.dataset.macrobars, e.dataset.barhint])); const tip = await up.getAttribute('title');
  check('2 pointing at ▲ marks the section that gives it', hint.length === 1 && hint[0][0] === await idOf('Chorus') && /Chorus/.test(tip), [hint, tip]); await shot('2-neighbour');
  await up.click(); await pg.waitForTimeout(300); m = await macs(); check('2 ▲ moves the neighbour', J(m.slice(2, 4)) === J([['Verse 1', 4.25, 9.25], ['Chorus', 9.25, 15.25]]), m);
  await dn.click(); await pg.waitForTimeout(300); m = await macs(); check('2 ▼ gives it back', J(m.slice(2, 4)) === J([['Verse 1', 4.25, 8.25], ['Chorus', 8.25, 15.25]]), m);

  // 5
  const type = async (l, f, v, how) => { const i = (await row(l)).locator(`input[data-field="${f}"]`).first(); await i.click(); await i.press('Control+a'); if(how === 'paste') await pg.evaluate(v => { const el = document.activeElement; const d = new DataTransfer(); d.setData('text/plain', v); const e = new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true }); if(el.dispatchEvent(e)) document.execCommand('insertText', false, v); }, v); else await i.pressSequentially(v); await i.press('Enter'); await pg.waitForTimeout(500); };
  await type('Chorus', 'start', '00:09:600'); m = await macs(); check('5 typed start sticks, off the measure too', J(m.slice(2, 4)) === J([['Verse 1', 4.25, 9.6], ['Chorus', 9.6, 15.25]]), m);
  await tab('3'); await tab('2'); await sub('3'); await pg.evaluate(() => __inst.updateProject(p => ({ ...p, lyricGroups: p.lyricGroups.map(g => ({ ...g })) }))); await pg.waitForTimeout(500); m = await macs(); check('5 and stays after other work', m.some(x => x[0] === 'Chorus' && x[1] === 9.6), m);
  await type('Intro', 'start', '00:00:000', 'paste'); m = await macs(); check('5 Lead-in time pasted into the Intro: Intro starts at 0:00, no Lead-in left', J(m[0]) === J(['Intro', 0, 4.25]), m);

  // 3
  await fresh(); await (await row('Lead-in')).locator('button[title="Delete this macro section"]').click(); await pg.waitForTimeout(300); await ok(); await pg.waitForTimeout(600); m = await macs(); check('3 Lead-in deleted: the Intro reaches 0:00', J(m[0]) === J(['Intro', 0, 4.25]) && m.length === 6, m);
  await fresh(); await pg.locator('button:visible', { hasText: 'MANUAL EDIT OR CREATE MACRO' }).first().click(); await pg.waitForTimeout(600);
  const pxs = () => pg.evaluate(() => { const r = __inst.overlayRef.current.getBoundingClientRect(); return { x: r.left, w: r.width / __inst.state.project.duration, y: r.top, h: r.height }; });
  let p = await pxs(); const X = (t) => p.x + t * p.w, dragTo = async (t0, y, t1) => { await pg.mouse.move(X(t0), y); await pg.mouse.down(); await pg.mouse.move(X((t0 + t1) / 2), y, { steps: 5 }); await pg.mouse.move(X(t1), y, { steps: 5 }); await pg.mouse.up(); await pg.waitForTimeout(500); };
  await shot('3-manual-macro'); await dragTo(8.25, p.y + p.h / 2, 10.3); m = await macs(); check('3 a line dragged on the waveform itself', J(m.slice(2, 4)) === J([['Verse 1', 4.25, 10.25], ['Chorus', 10.25, 15.25]]), m);
  const mid = await pg.locator(`[data-macromove][data-id="${await idOf('Chorus')}"]`).first().boundingBox(); await dragTo((mid.x + mid.width / 2 - p.x) / p.w, mid.y + mid.height / 2, (mid.x + mid.width / 2 - p.x) / p.w - 1); m = await macs(); check('3 a whole section dragged by its middle', J(m.slice(2, 5)) === J([['Verse 1', 4.25, 9.25], ['Chorus', 9.25, 14.25], ['Verse 2', 14.25, 17.25]]) , m);
  await pg.keyboard.press('Control+z'); await pg.waitForTimeout(400); m = await macs(); check('3 one undo puts it back', J(m[3]) === J(['Chorus', 10.25, 15.25]), m);
  await dragTo(0.25, p.y + p.h / 2, 0); m = await macs(); check('3 Intro dragged over the Lead-in to 0:00', J(m[0]) === J(['Intro', 0, 4.25]), m);
  await pg.evaluate(() => __inst.onDoneMacroBounds()); await pg.waitForTimeout(400);

  // 6
  await fresh(); await pg.locator('[data-subtab="cards"]').first().click(); await pg.waitForTimeout(500); await sub('1');
  await pg.locator('button:visible', { hasText: /^Create from Lyrics$/ }).first().click(); await pg.waitForTimeout(700);
  const spans = pg.locator('span[data-idx]:visible'); check('6 the lyric sheet opens with every word', await spans.count() === 11, await spans.count());
  if(await spans.count() === 11){ const wb = async (i) => { const r = await spans.nth(i).boundingBox(); return [r.x + r.width / 3, r.y + r.height / 2]; };
    for(const [a, z] of [[0, 1], [4, 7]]){ await pg.mouse.move(...await wb(a)); await pg.mouse.down(); await pg.mouse.move(...await wb(z), { steps: 8 }); await pg.mouse.up(); await pg.waitForTimeout(300); }
    await shot('6-create-from-lyrics'); await pg.locator('button[title^="Populate the cards"]').click(); await pg.waitForTimeout(300); await ok(); await pg.waitForTimeout(800);
    const c = await pg.evaluate(() => __inst.state.project.sections.map(s => [s.start, s.end, (s.lyrics || '').replace(/\s+/g, ' ').trim(), s.type])); check('6 highlighted words become lip sync cards at their word times', c.length === 2 && Math.abs(c[0][0] - 4.4) <= 0.081 && Math.abs(c[0][1] - 5) < 0.05 && c[0][2] === 'slow boats' && Math.abs(c[1][0] - 8.6) <= 0.081 && Math.abs(c[1][1] - 10) < 0.05 && c[1][2] === 'sing it out loud', c); }

  // 6 again with cards already there, side by side: only the touched one changes (Denae's Count Down, 63 cards)
  { await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, sections: [['a', 4.3, 5.5, 0, 1, 'slow boats'], ['b', 5.5, 8, 2, 3, 'go by'], ['c', 8.5, 10.2, 4, 7, 'sing it out loud']].map(([id, start, end, w0, w1, lyrics]) => ({ ...p.sections[0], id, start, end, w0, w1, lyrics, moodNotes: 'mine ' + id, locked: false })) }), r))); await pg.waitForTimeout(300);
    const go = async (a, z) => { await pg.locator('button:visible', { hasText: /^Create from Lyrics$/ }).first().click(); await pg.waitForTimeout(600); const at = async (i) => { const r = await spans.nth(i).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
      if(a != null){ await pg.mouse.move(...await at(a)); await pg.mouse.down(); await pg.mouse.move(...await at(z), { steps: 6 }); await pg.mouse.up(); await pg.waitForTimeout(200); } await pg.locator('button[title^="Populate the cards"]').click(); await pg.waitForTimeout(300); await ok(); await pg.waitForTimeout(500);
      return pg.evaluate(() => [...__inst.state.project.sections].sort((a, b) => a.start - b.start).map(s => [s.id, s.start, s.end, s.lyrics, s.moodNotes])); };
    const c0 = await go(); check('6 opened and closed: every card exactly as it was', J(c0) === J([['a', 4.3, 5.5, 'slow boats', 'mine a'], ['b', 5.5, 8, 'go by', 'mine b'], ['c', 8.5, 10.2, 'sing it out loud', 'mine c']]), c0);
    const c1 = await go(6, 7); check('6 two words taken from a card: a new shot, the rest untouched', c1.length === 4 && J(c1.slice(0, 2)) === J(c0.slice(0, 2)) && J(c1[2]) === J(['c', 8.5, 9.2, 'sing it', 'mine c']) && c1[3][1] === 9.2 && c1[3][2] === 10 && c1[3][3] === 'out loud', c1);
    const c2 = await go(6, 7); check('6 the same words again: that shot is gone', c2.length === 3 && !c2.some(x => /out/.test(x[3])), c2);
    await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, sections: p.sections.filter(s => s.id !== 'b') }), r))); await pg.waitForTimeout(300); }

  // 7
  const plus = () => pg.evaluate(() => [...document.querySelectorAll('[data-plus]')].filter(e => e.offsetParent).map(e => [+e.dataset.from, +e.dataset.to])); let ps = await plus();
  check('7 a + before, between and after the cards', ps.length === 3 && ps[0][0] < 0.3 && ps[2][1] > 24, ps); await shot('7-plus');
  if(ps.length > 1){ await pg.locator('[data-plus]:visible').nth(1).click(); await pg.waitForTimeout(700); const c = await pg.evaluate(() => __inst.state.project.sections.map(s => [s.start, s.end]).sort((a, b) => a[0] - b[0])); check('7 + fills that stretch with a card, and the + is gone', c.length === 3 && Math.abs(c[1][0] - ps[1][0]) < 0.01 && Math.abs(c[1][1] - ps[1][1]) < 0.01 && (await plus()).length === 2, [c, await plus()]); }
  
  // 8 and 9, with a long list
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, sections: Array.from({ length: 24 }, (_, i) => ({ ...p.sections[0], id: 'c' + i, type: i % 3 === 0 ? 'Special' : 'Lyrical', label: 'Card ' + i, start: i + 0.25, end: i + 0.95, locked: false })) }), r))); await pg.waitForTimeout(500);
  await pg.evaluate(() => __inst.setState({ dlg: null, genRulesOpen: false })); const seen = (id) => pg.evaluate(id => [...document.querySelectorAll('[data-secid="' + id + '"],[data-cardrow="' + id + '"],#card-' + id)].some(e => { const r = e.getBoundingClientRect(); return r.height && r.top < innerHeight - 20 && r.bottom > 20 && r.left >= 0 && r.right <= innerWidth; }), id);
  for(const [id, from] of [['c21', '3'], ['c2', '3'], ['c14', '2'], ['c3', '1']]){ await tab(from); await pg.evaluate(() => scrollTo(0, 0)); await pg.locator(`[data-carddot][data-id="${id}"]`).click(); await pg.waitForTimeout(1200); check('8 dot of ' + id + ' from tab ' + from + ' shows its card', await seen(id), await pg.evaluate(() => [__inst.state.wfStep, scrollY])); }
  await shot('8-dot'); const bar = () => pg.evaluate(() => { const n = document.querySelector('[data-tabbar]'); if(!n) return 'none'; const r = n.getBoundingClientRect(), t = [...n.querySelectorAll('[data-subtab]')]; return t.length === 4 && r.top >= -1 && r.bottom < innerHeight && t.every(x => { const q = x.getBoundingClientRect(), e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return x.contains(e); }); });
  for(const w of [1280, 1440]){ await pg.setViewportSize({ width: w, height: 800 }); for(const t of ['1', '2', '3', '4']){ await tab(t); const r = []; for(const y of [0, 99999, 300, 0]){ await pg.mouse.move(w / 2, 600); await pg.evaluate(y => scrollTo(0, y), y); await pg.waitForTimeout(120); r.push(await bar()); } check('9 tab bar at ' + w + ', tab ' + t + ', all the way down and up again', r.every(x => x === true), r); } }
  await pg.evaluate(() => scrollTo(0, 99999)); await pg.waitForTimeout(150); await shot('9-tabs'); await pg.locator('[data-subtab]').first().click(); await pg.waitForTimeout(400); check('9 and it works from down there', await pg.evaluate(() => __inst.state.view) === 'timeline');
  await pg.evaluate(() => __inst.onToggleTips && __inst.onToggleTips()); await pg.waitForTimeout(300); check('tip about unlocking the neighbours', /Unlock the sections next to it first/.test(await pg.evaluate(() => document.body.innerText)));
  check('no page errors', !errs.length, errs); console.log(fails ? fails + ' FAILED' : 'all good'); await b.close(); process.exit(fails ? 1 : 0); })();
