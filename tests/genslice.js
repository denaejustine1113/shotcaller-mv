// Ship-Phase-1 features: phases hidden, ⚙ Generation rules popup (first time into Tab 3,
// skippable), Tab 3 step 4 "On the beat", lock gate → slice on the beat into nested
// cards (lyrics by word timing), bracket header green when all pieces lock, undo slice.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
const shot = (n) => path.join(process.env.SHOT_DIR || '/tmp', n);
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: Number(process.env.DSF || 1) }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0,60)); d.dismiss(); });
  const seed = { ...proj }; delete seed.genRules;
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, seed);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };

  check('phase tabs hidden', await pg.locator('nav button[data-view]').count() === 0, null);
  check('no rules popup at load', await pg.locator('[data-grmodal]').count() === 0, null);
  await pg.evaluate(() => __inst.onWfStep({ currentTarget: { dataset: { step: '3' } } })); await pg.waitForTimeout(400);
  check('rules popup on first visit to shot cards', await pg.locator('[data-grmodal]').count() === 1, null);
  const m = pg.locator('[data-grmodal]');
  check('eight shot types listed', await m.locator('[data-grrow]').count() === 8, await m.locator('[data-grrow]').count());
  await m.screenshot({ path: shot('sc-genrules.png') });
  await m.locator('[data-grrow="lip_words"] input').nth(0).fill('OmniHuman'); await m.locator('[data-grrow="lip_words"] input').nth(1).fill('5');
  await m.locator('[data-grrow="sp_vocal"] input').nth(1).fill('4');
  await m.locator('button:has-text("Save rules")').click(); await pg.waitForTimeout(300);
  const gr = await pg.evaluate(() => __inst.state.project.genRules);
  check('rules saved per shot type', gr.types.lip_words.max === 5 && gr.types.lip_words.model === 'OmniHuman' && gr.types.sp_vocal.max === 4 && !gr.types.gap, gr);
  await pg.evaluate(() => __inst.onWfStep({ currentTarget: { dataset: { step: '1' } } })); await pg.evaluate(() => __inst.onWfStep({ currentTarget: { dataset: { step: '3' } } })); await pg.waitForTimeout(300);
  check('popup not repeated', await pg.locator('[data-grmodal]').count() === 0, null);

  // a long lip sync card with timed words (bpm 120 → a beat every 0.5 s, Beat 1 at 0)
  const words = [['one',10.2,10.6],['two',11,11.5],['three',14.3,14.8],['four',16,16.4],['five',19.6,20.1],['six',23,23.6]].map(([word,start,end]) => ({ word, start, end, conf: 0.9 }));
  await pg.evaluate(w => new Promise(r => __inst._storeAlignment({ words: w, meta: { mode: 'align' } }).then(() => __inst.updateProject(p => ({ ...p,
    sections: [...p.sections, { id: 'long', kind: 'Lyrical', title: 'Verse take', start: 10.13, end: 23.87, lyrics: 'one two\nthree four\nfive six', lane: 'top', locked: false }] }), r))), words);
  await pg.evaluate(() => __inst.setState({ subStepT: { ...(__inst.state.subStepT || {}), 3: 4 } })); await pg.waitForTimeout(300);
  await pg.locator('button:has-text("Put cards on the beat")').click(); await pg.waitForTimeout(400);
  const c = await pg.evaluate(() => __inst.state.project.sections.find(s => s.id === 'long'));
  check('card edges on the beat, words kept (10.0 → 24.0)', c.start === 10 && c.end === 24, [c.start, c.end]);

  // lock → slice popup → nested pieces
  await pg.locator('[data-cardrow="long"] button[title]').filter({ hasText: /Lock|🔒|🔓/ }).first().click(); await pg.waitForTimeout(400);
  check('slice popup on lock (names the model)', await pg.evaluate(() => !!__inst.state.dlg && /OmniHuman/.test(__inst.state.dlg.msg) && /Slice it into 3 cards/.test(__inst.state.dlg.msg || '')), await pg.evaluate(() => __inst.state.dlg && __inst.state.dlg.msg));
  await pg.evaluate(() => __inst.onDlgOk()); await pg.waitForTimeout(600);
  const kids = await pg.evaluate(() => __inst.state.project.sections.filter(s => s.gp === 'long').sort((a,b)=>a.start-b.start).map(s => ({ a: s.start, b: s.end, l: s.lyrics, k: s.locked })));
  console.log('pieces', JSON.stringify(kids));
  check('3 pieces', kids.length === 3, kids.length);
  check('each within the 5 s max', kids.every(k => k.b - k.a <= 5.0005), kids);
  // between words comes first now (Denae, 2026-12-25); the beat only decides where in that space
  check('no cut inside a word', kids.slice(1).every(k => !words.some(w => k.a > w.start + 0.001 && k.a < w.end - 0.001)), kids);
  check('gapless, same span', kids[0].a === 10 && kids[2].b === 24 && kids[0].b === kids[1].a && kids[1].b === kids[2].a, kids);
  check('lyrics divided by word timing', kids.map(k => k.l.replace(/\n/g, ' ')).join('|') === 'one two three|four|five six', kids.map(k => k.l));
  check('pieces locked', kids.every(k => k.k), null);
  check('original kept as parent', await pg.evaluate(() => !!(__inst.state.project.cardParents || {}).long && !__inst.state.project.sections.some(s => s.id === 'long')), null);
  const head = pg.locator('[data-gphead="long"]');
  check('bracket header shown', await head.count() === 1, null);
  check('bracket green when all pieces locked', /31, 227, 154|1FE39A/i.test(await pg.locator('[data-genfam="flong"]').getAttribute('style')) && /3 cards locked/.test(await head.innerText()), await head.innerText());
  await head.scrollIntoViewIfNeeded(); await pg.locator('[data-genfam="flong"]').screenshot({ path: shot('sc-gen-nested.png') });
  await head.locator('button:has-text("▸")').click(); await pg.waitForTimeout(200);
  check('original opens for viewing', /one two/.test(await head.innerText()), await head.innerText());
  // unlocking a piece turns the bracket back from green
  const k0 = await pg.evaluate(() => __inst.state.project.sections.filter(s => s.gp === 'long').sort((a,b)=>a.start-b.start)[0].id);
  await pg.evaluate(id => __inst.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, locked: false } : s) })), k0);
  check('header no longer green with a piece unlocked', !/3 cards locked/.test(await head.innerText()), null);
  // undo slice
  await head.locator('button:has-text("Undo slice")').click(); await pg.waitForTimeout(300);
  if(await pg.evaluate(() => !!__inst.state.dlg)){ await pg.evaluate(() => __inst.onDlgOk()); await pg.waitForTimeout(400); }
  const back = await pg.evaluate(() => { const s = __inst.state.project.sections.find(x => x.id === 'long'); return s && [s.start, s.end, s.locked, __inst.state.project.sections.filter(x => x.gp === 'long').length]; });
  check('undo puts the original back', back && back[0] === 10 && back[1] === 24 && back[2] === false && back[3] === 0, back);
  // card subtypes: Special and Gap dropdowns; "no sync" moved off lip sync cards
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, sections: [...p.sections,
    { id: 'sp1', kind: 'Special', title: 'Hum', start: 30, end: 36, lyrics: 'mmm', lane: 'top', locked: false },
    { id: 'gp1', kind: 'Gap', title: 'Skyline', start: 40, end: 44, lyrics: 'ooh', lane: 'bottom', locked: false }] }), r))); await pg.waitForTimeout(300);
  const spSel = pg.locator('[data-cardrow="sp1"] select[data-field="sub"]'), gpSel = pg.locator('[data-cardrow="gp1"] select[data-field="sub"]');
  check('special card has its own dropdown', await spSel.count() === 1 && (await spSel.locator('option').allInnerTexts()).join('|') === '🎭 No vocals on screen|👄 Lip sync on screen|〰 Vocalizing heard, mouth still on screen', await spSel.locator('option').allInnerTexts());
  check('gap card has its own dropdown', await gpSel.count() === 1 && (await gpSel.locator('option').allInnerTexts()).join('|') === '🎞 No vocals|〰 Vocalizing heard, no singer on screen', await gpSel.locator('option').allInnerTexts());
  check('lip sync dropdown has no "no sync"', !(await pg.locator('select[data-field="mouth"]').first().locator('option').allInnerTexts()).some(x => /No sync/.test(x)), null);
  await spSel.selectOption('vocal_still'); await pg.waitForTimeout(200);
  check('special vocalizing uses its own rule (4 s)', await pg.evaluate(() => { const s = __inst.state.project.sections.find(x => x.id === 'sp1'); return s.sub === 'vocal_still' && __inst._genRuleFor(s).max === 4; }), null);
  check('gap has no rule → no limit', await pg.evaluate(() => __inst._genRuleFor(__inst.state.project.sections.find(x => x.id === 'gp1')) === null), null);
  await pg.evaluate(() => __inst.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === 'gp1' ? { ...s, kind: 'Lyrical', mouth: 'none' } : s) })));
  await pg.evaluate(() => __inst._migrateNoSync()); await pg.waitForTimeout(200);
  check('saved "no sync" lip sync card becomes Special · vocalizing, mouth still', await pg.evaluate(() => { const s = __inst.state.project.sections.find(x => x.id === 'gp1'); return s.kind === 'Special' && s.sub === 'vocal_still'; }), null);
  await pg.locator('[data-cardrow="sp1"]').scrollIntoViewIfNeeded(); await pg.locator('[data-cardrow="sp1"]').screenshot({ path: shot('sc-special-sub.png') });
  // skipped rules → no size limit
  await pg.evaluate(() => __inst.updateProject(p => ({ ...p, genRules: { types: {}, skipped: true } }))); await pg.waitForTimeout(200);
  await pg.locator('[data-cardrow="long"] button[title]').filter({ hasText: /Lock|🔒|🔓/ }).first().click(); await pg.waitForTimeout(400);
  check('no rules → locks at any length', await pg.evaluate(() => __inst.state.project.sections.find(s => s.id === 'long').locked && !__inst.state.dlg), null);
  check('no page errors', !errs.length, errs);
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
