// Shot cards and gaps (Denae, 2027-01-02): the dropdowns say what the vocals do on screen, Auto
// create Lip Sync Shots works without word timing, a new tab opens at once, 📋 goes after a
// paste, gaps come in at the average shot length, and a playing card follows the speed buttons
// with its pitch kept.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
const shot = (n) => path.join(process.env.SHOT_DIR || '/tmp', n);
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: Number(process.env.DSF || 1) }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0, 60)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded', '1'); } }, { ...proj, sections: [] });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500);
  await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const go = async (step, sub) => { await pg.evaluate(([s, n]) => { __inst.onWfStep({ currentTarget: { dataset: { step: String(s) } } }); __inst.onSubStep({ currentTarget: { dataset: { sub: String(n) } } }); }, [step, sub]); await pg.waitForTimeout(400); };
  const secs = () => pg.evaluate(() => __inst.state.project.sections.map(s => ({ id: s.id, kind: s.kind, a: s.start, b: s.end, l: s.lyrics, sub: s.sub, mouth: s.mouth })));
  const warn = () => pg.evaluate(() => __inst.state.measureWarn);

  // ---- gaps with nothing to measure from
  await go(4, 1);
  check('no "Slice gaps to ASL" button', await pg.getByRole('button', { name: /Slice gaps/ }).count() === 0, null);

  // ---- Auto create Lip Sync Shots, no word timing loaded, 3 typed in the box
  await go(3, 1);
  const auto = pg.getByRole('button', { name: /Auto create Lip Sync/ }), box = pg.locator('input[title="DESIRED ASL TARGET"]');
  await auto.click(); await pg.waitForTimeout(400);
  const empty = await secs();
  check('auto create makes lip sync cards without word timing', empty.length > 6 && empty.every(s => s.kind === 'Lyrical' && s.l), [empty.length, await warn()]);
  await box.pressSequentially('3'); await box.press('Enter'); await auto.click(); await pg.waitForTimeout(400);
  const three = await secs(), mean = three.reduce((t, s) => t + s.b - s.a, 0) / three.length;
  check('3 + Enter means 3 seconds, not 3 minutes', mean > 1.8 && mean < 4.5, [mean, await box.inputValue(), await warn()]);
  check('every sung line is in a card once', three.map(s => s.l).join(' ').split(/\s+/).length === proj.meta.lyrics.replace(/\[.*?\]/g, '').trim().split(/\s+/).length, three.map(s => s.l));

  // ---- dropdowns
  const id = three[3].id, row = pg.locator('[data-cardrow="' + id + '"]');
  const opts = (f) => row.locator('select[data-field="' + f + '"] option').allInnerTexts();
  await go(3, 1);
  check('lip sync options', (await opts('mouth')).join('|') === '👄 Lip sync on screen|〰 Vocalizing on screen (ooh / ahh)|🔇 Lyrics heard, no lip sync on screen', await opts('mouth'));
  await row.locator('select[data-field="mouth"]').selectOption('off'); await pg.waitForTimeout(200);
  let info = await pg.evaluate(id => { const s = __inst.state.project.sections.find(x => x.id === id); return { k: __inst._genKey(s), r: __inst._routeOf(s), kind: s.kind, l: !!s.lyrics, p: __inst._buildPrompt(id), v: __inst._vocalsOf(s) }; }, id);
  check('lyrics heard, no lip sync: stays a lip sync card with its words, no lip sync render', info.k === 'lip_off' && info.r === 'kling_i2v' && info.kind === 'Lyrical' && info.l && /no lip sync/.test(info.p), info);
  await row.scrollIntoViewIfNeeded(); await row.screenshot({ path: shot('cards3-off.png') });
  await row.locator('select[data-field="kind"]').selectOption('Special'); await pg.waitForTimeout(300);
  check('special options', (await opts('sub')).join('|') === '🎭 No vocals on screen|👄 Lip sync on screen|〰 Vocalizing heard, mouth still on screen', await opts('sub'));
  await row.locator('select[data-field="sub"]').selectOption('act_lip'); await pg.waitForTimeout(200);
  info = await pg.evaluate(id => { const s = __inst.state.project.sections.find(x => x.id === id); return { k: __inst._genKey(s), r: __inst._routeOf(s), kind: s.kind, p: __inst._buildPrompt(id) }; }, id);
  check('special shot with lip sync: special card, lip sync render', info.k === 'sp_lip' && info.r === 'omnihuman' && info.kind === 'Special' && /mouth synced/.test(info.p), info);
  await row.screenshot({ path: shot('cards3-special.png') });
  check('PDF rows carry the designation', await pg.evaluate(() => __inst.renderVals().printGroups.flatMap(g => g.rows).some(r => r.type === 'Special' && r.vocals === 'Lip sync on screen')), null);
  await go(3, 2);
  check('step 2 offers all three', await pg.locator('[data-cardrow="' + three[0].id + '"] label').filter({ hasText: /on screen/ }).count() === 3, null);

  // ---- tabs: new one opens at once, 📋 goes after the paste
  await go(3, 1);
  const paste = pg.locator('button[title^="Paste "]');
  await pg.locator('[data-cardrow="' + three[0].id + '"] input[type=checkbox]').first().click(); await pg.waitForTimeout(150);
  await pg.locator('button[title="Copy selected cards"]').first().click(); await pg.waitForTimeout(200);
  check('📋 shows after ⧉', await paste.count() > 0, await paste.count());
  const n0 = three.length;
  await pg.locator('button[title="Start another shot list"]').click(); await pg.waitForTimeout(400);
  const tab = await pg.evaluate(() => { const p = __inst.state.project; return { open: p.mainTabId === p.cardTabs[p.cardTabs.length - 1].id, n: p.sections.length, first: (p.cardTabs[0].cards || []).length }; });
  check('new tab is the open one, the first list kept', tab.open && tab.n === 0 && tab.first === n0, tab);
  await paste.last().click(); await pg.waitForTimeout(400);
  check('pasted into the new tab', (await secs()).length === 1, await secs());
  check('📋 gone after pasting', await paste.count() === 0, await paste.count());
  await pg.evaluate(() => __inst.onPickTab({ currentTarget: { dataset: { id: __inst.state.project.cardTabs[0].id } } })); await pg.waitForTimeout(300);

  // ---- gaps at the average length
  await go(4, 1);
  const asl = await pg.evaluate(() => { const s = __inst.state.project.sections; return s.reduce((t, x) => t + x.end - x.start, 0) / s.length; });
  await pg.evaluate(() => { window.__adv = __inst._autoAdvance; __inst._autoAdvance = () => {}; });
  await pg.getByRole('button', { name: /Fill gaps/ }).click(); await pg.waitForTimeout(900);
  const all = (await secs()).sort((x, y) => x.a - y.a), gaps = all.filter(s => s.kind === 'Gap');
  check('whole song covered, no overlaps', all[0].a === 0 && Math.abs(all[all.length - 1].b - 120) < 0.01 && all.every((s, i) => !i || Math.abs(s.a - all[i - 1].b) < 0.5 && s.a >= all[i - 1].b - 0.002), all.map(s => [s.a, s.b]));
  const inner = gaps.filter(s => s.b <= 88.1 || s.a >= 92);
  check('no gap card much longer than the average shot (' + asl.toFixed(2) + ' s)', gaps.length > 6 && gaps.every(s => s.b - s.a <= asl * 1.55 + 0.3), gaps.map(s => +(s.b - s.a).toFixed(2)));
  const tail = gaps.filter(s => s.a >= 88 - 0.01), tl = tail.reduce((t, s) => t + s.b - s.a, 0) / tail.length;
  check('the long end comes out at the average', Math.abs(tl - asl) < 0.35, [tl, asl, tail.length]);
  check('cuts on the beat', tail.slice(1).every(s => Math.abs(s.a * 2 - Math.round(s.a * 2)) < 0.01), tail.map(s => s.a));
  console.log('     ', await warn());
  await pg.screenshot({ path: shot('cards3-gaps.png') });
  await pg.getByRole('button', { name: /Fill gaps/ }).click(); await pg.waitForTimeout(700);
  check('pressing it again changes nothing', (await secs()).length === all.length, (await secs()).length);

  // ---- a card of your own that runs into the lead-out stays as it is
  await pg.evaluate(() => { const p0 = JSON.parse(JSON.stringify(__inst.state.project)); window.__keep = p0; __inst.updateProject(p => ({ ...p, macro: [...p.macro, { id: 'lo', label: 'Lead-out', type: 'Outro', start: 117, end: 120, color: '#888' }], sections: [
    { id: 'k1', kind: 'Lyrical', title: 'a', start: 100, end: 108, lyrics: 'x', lane: 'top', locked: false }, { id: 'k2', kind: 'Special', title: 'b', start: 110, end: 118.5, lyrics: '', lane: 'bottom', locked: false }] })); });
  await pg.waitForTimeout(200); await pg.evaluate(() => __inst._foldLeadInOut()); await pg.waitForTimeout(200);
  const lo = await secs(); check('lead-out never lays one card over another', lo.length === 2 && lo[0].b === 108 && lo[1].b === 118.5, lo);
  await pg.evaluate(() => __inst.updateProject(() => window.__keep)); await pg.waitForTimeout(200);

  // ---- speed while a card plays
  await pg.locator('label:has(input[accept="audio/*"]) input').first().setInputFiles(path.resolve(__dirname, 'media/song.wav')); await pg.waitForTimeout(3500);
  const play = await pg.evaluate(async () => { const i = __inst, wait = ms => new Promise(r => setTimeout(r, ms)), dur = i._dlBuf.duration;
    const pace = async () => { await wait(350); const a = i._wsTime(), t = performance.now(); await wait(900); return (i._wsTime() - a) / ((performance.now() - t) / 1000); };
    const o = { dur }; i.onSpeedReset(); await wait(60); i.playRange('A', 0.5, Math.min(dur, 15)); o.one = await pace();
    i.onSpeedUp(); i.setState({}); await wait(80); i.onSpeedUp(); o.fast = await pace(); o.label = i.state.playRate; o.playing = i.state.playing && i._activeId === 'A'; o.keeps = !!i._ws.el && i._ws.el.preservesPitch;
    i.onSpeedReset(); o.back = await pace(); i._stopWS(); i.setState({ playing: false, activePlayId: null }); i._activeId = null; await wait(50);
    i._setRate(1.44); await wait(80); i.playRange('B', 2, 4); o.from = i._wsTime(); const t = performance.now(); while(i.state.playing && performance.now() - t < 4000) await wait(20); o.took = (performance.now() - t) / 1000; o.end = i.state.currentTime; i._setRate(1); return o; });
  check('normal speed', Math.abs(play.one - 1) < 0.08, play);
  check('speed changes while the card plays', play.playing && Math.abs(play.fast - play.label) < 0.12 && play.label === 1.44, play);
  check('pitch kept at other speeds', play.keeps, play);
  check('back to normal while playing', Math.abs(play.back - 1) < 0.08, play);
  check('speed set first: the card starts at its start, ends at its end, right pace', play.from === 2 && play.end === 4 && Math.abs(play.took - 2 / 1.44) < 0.35, play);
  check('no page errors', !errs.length, errs);
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
