// ✎ Hand word timing (Denae, 2026-12-29): every word of the lyric sheet is a block, set on the waveform
// by hand; the first word of a timed section starts on that section; the auto times are a separate set.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js'); const path = require('path');
const shot = (n) => path.join(process.env.SHOT_DIR || '/tmp', n);
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const pg = await (await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: Number(process.env.DSF || 1) })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); let fails = 0;
  const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const lyrics = '[Verse 1]\nbaby I walk the line\nbaby hold on\n\n[Chorus]\nstay baby stay\n\n[Verse 2]\none more time';
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded', '1'); } }, { ...proj, duration: 30, macro: [], sections: [], lyricGroups: [{ id: 'v1', blk: 0, start: 2, end: 9 }, { id: 'c', blk: 1, start: 12, end: 18 }], secMarks: [{ blk: 2, t: 20 }], meta: { ...proj.meta, lyrics } });
  const hook = async () => { await pg.waitForTimeout(2000); await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } }
    const sr = 22050, buf = new AudioBuffer({ length: sr * 30, sampleRate: sr, numberOfChannels: 1 }), x = buf.getChannelData(0); for(let j = 0; j < x.length; j++) x[j] = 0.5 * Math.sin(j / sr * 1300) * Math.abs(Math.sin(j / sr * 5)); __inst._dlBuf = buf; }); };
  await pg.goto(await require('../tools/serve.js').serve());   // not file://: a reload there can lose localStorage on a busy computer
  await hook();
  const words = () => pg.evaluate(() => (__inst._alignment ? __inst._alignment.words : []).map(w => ({ w: w.word, tk: w.tk, s: w.start, e: w.end, ok: !!w.approved, todo: !!w.todo })));
  const st = () => pg.evaluate(() => ({ edit: __inst.state.wordEdit, modal: !!__inst.state.showLyricsModal, page: __inst.state.lyrPage, note: __inst.state.wordTimeNote, mode: (__inst._alignment && __inst._alignment.meta || {}).mode, other: ((__inst._alignment || {}).other || { words: [] }).words.length, groups: __inst.state.project.lyricGroups.map(g => [g.id, g.start, g.end]) }));
  const chip = (t, n) => pg.locator('button[data-i]:has(span + span)').filter({ hasText: t }).nth(n || 0);
  const wave = async (f, g) => { const r = await pg.locator('[data-wfbox]').boundingBox(), y = r.y + 60; await pg.mouse.move(r.x + r.width * f, y); await pg.mouse.down(); if(g) await pg.mouse.move(r.x + r.width * g, y, { steps: 4 }); await pg.mouse.up(); await pg.waitForTimeout(150); };
  const view = () => pg.evaluate(() => ({ a: __inst._wf.v0, b: __inst._wf.v1 })), near = (a, b, t) => Math.abs(a - b) < (t || 0.03);

  // auto prep off: both buttons are in the dock
  await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 1, subStep: 2 })); await pg.waitForTimeout(300);
  check('both buttons are in the Prep dock, with Auto prep off', await pg.locator('[data-opentx]').isVisible() && await pg.locator('[data-handtiming="1"]').isVisible(), null);
  await pg.screenshot({ path: shot('sc-hand-dock.png') });
  await pg.locator('[data-opentx]').click(); await pg.waitForTimeout(200); let s = await st();
  check('Lyric Transcription opens the page', s.modal && s.page === 1 && /No word timing yet/.test(await pg.evaluate(() => document.body.innerText)), s);
  await pg.locator('[data-handtiming="2"]').click(); await pg.waitForTimeout(400); let w = await words(); s = await st();
  check('every sheet word is a block', await pg.locator('button[data-i]:has(span + span)').count() === 14, await pg.locator('button[data-i]:has(span + span)').count());
  check('the first word of each timed section sits on its start (2 micro sections, 1 mark)', w.map(x => x.w + x.tk + '@' + x.s).join() === 'baby0@2,stay8@12,one11@20', w);
  check('sections don’t move', JSON.stringify(s.groups) === '[["v1",2,9],["c",12,18]]', s.groups);
  // set words
  await chip('I').click(); await pg.waitForTimeout(250); w = await words(); let v = await view();
  check('an unset word opens right after the one before it', w.find(x => x.todo).tk === 1 && v.b - v.a > 2.9, { w, v });
  await wave(0.5); w = await words(); let x = w.find(q => q.tk === 1);
  check('a click on the waveform sets its start', near(x.s, v.a + (v.b - v.a) * 0.5) && x.ok && !x.todo, { x, v });
  await wave(0.75, 0.85); x = (await words()).find(q => q.tk === 1); check('a drag sets start and end', near(x.s, v.a + (v.b - v.a) * 0.75) && near(x.e, v.a + (v.b - v.a) * 0.85), { x, v });
  await pg.screenshot({ path: shot('sc-hand-page.png') });
  await pg.keyboard.press('Enter'); await pg.waitForTimeout(200); w = await words(); check('Enter goes to the next unset word', w[(await st()).edit].tk === 2 && w[(await st()).edit].todo, w);
  await pg.locator('[data-wfpan="1"]').click(); await pg.waitForTimeout(150); const v2 = await view(); await wave(0.5); x = (await words()).find(q => q.tk === 2);
  check('Later shows more of the song, and the word can be set there', v2.a > v.a + 1 && near(x.s, (v2.a + v2.b) / 2), { v2, x });
  await chip('baby', 2).click(); await pg.waitForTimeout(200); w = await words(); check('a repeated word is the one you clicked', w[(await st()).edit].tk === 9, w);
  await pg.locator('button[title="Close"]').last().click(); await pg.waitForTimeout(200); w = await words(); check('leaving a word without setting it leaves it unset', !w.some(q => q.tk === 9 || q.todo), w);
  // finishing a section
  await pg.evaluate(() => { const put = (k, s, e) => { __inst._handPick(k); __inst._handSet(__inst._alignment.words.findIndex(w => w.tk === k), s, e); }; put(9, 13, 13.4); put(10, 14, 16.5); return __inst._storeAlignment(__inst._alignment); }); await pg.waitForTimeout(300); s = await st();
  check('a section with all its words set follows them; an unfinished one stays', s.groups.some(g => g[1] === 12 && g[2] === 16.5) && s.groups.some(g => g[0] === 'v1' && g[1] === 2 && g[2] === 9), s.groups);
  // sheet edits
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, meta: { ...p.meta, lyrics: p.meta.lyrics.replace('baby I walk', 'baby yes I walk') } }), r))); await pg.evaluate(() => __inst.onSaveLyricsSheet()); await pg.waitForTimeout(300);
  w = await words(); check('a word added to the sheet: the others keep their times', w.find(q => q.w === 'I').tk === 2 && near(w.find(q => q.w === 'I').s, v.a + (v.b - v.a) * 0.75), w);
  // auto run arrives
  const n = w.length; await pg.evaluate(async () => { const a = __inst._keepHandWords({ song: 'demo.mp3', meta: { mode: 'align', model: 'whisper-medium' }, words: 'baby yes I walk the line baby hold on stay baby stay one more time'.split(' ').map((word, i) => ({ word, start: 2 + i, end: 2.5 + i, conf: 0.9 })) }); await __inst._storeAlignment(a); __inst.onOpenTx(); }); await pg.waitForTimeout(300); s = await st();
  check('auto times never touch the hand times', s.mode === 'hand' && (await words()).length >= n && s.other === 15, s);
  await pg.locator('[data-txswap]').click(); await pg.waitForTimeout(300); s = await st(); check('⇄ switches to the auto times', s.mode === 'align' && (await words()).length === 15 && s.other >= n, s);
  await pg.reload(); await hook(); s = await st(); check('both sets survive a reload', s.mode === 'align' && s.other >= n, s);
  await pg.evaluate(() => __inst.onHandTiming()); await pg.waitForTimeout(400); w = await words(); s = await st(); check('Hand word timing comes back to your times', s.mode === 'hand' && s.other === 15 && near(w.find(q => q.w === 'I').s, v.a + (v.b - v.a) * 0.75), { s, w });
  const out = await pg.evaluate(() => { const d = __inst._prepBundle(); return { m: d.meta.mode, sheet: d.sheet.length, tk: d.words.every(w => w.tk != null) }; }); check('the saved timing file keeps it as hand timing', out.m === 'hand' && out.sheet === 15 && out.tk, out);
  check('no page errors', !errs.length, errs);
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
