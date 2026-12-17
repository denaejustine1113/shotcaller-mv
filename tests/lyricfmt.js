// Lyric-tied micro sections (Denae, 2026-12-17): every micro section is tied to its own lyric
// block, never by order. An empty line between lyric lines under one header makes a TRAILING
// card (no title, under the header's card, same bracket colour, same macro). Undrawn blocks
// are blank cards in sheet order; drawing in manual micro fills the next blank one; Done fills
// macro timings. Deleting a micro section leaves the others alone. Tips shows the example.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0,60)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };

  // the example sheet → 13 blocks; the trailing ones carry no title and sit in their header's macro
  const ex = await pg.evaluate(() => { __inst.onOpenExample({ currentTarget: { dataset: { i: '0' } } }); return __inst._exampleVals(); });
  console.log('example', ex.exOut.map(o => o.micro + '→' + o.macro).join(' | '));
  check('example makes 13 micro sections', ex.exOut.length === 13, ex.exOut.length);
  check('no _1 names anywhere', !ex.exOut.some(o => /_\d/.test(o.micro)), ex.exOut);
  check('trailing Chorus lines in the Chorus macro', ex.exOut.some(o => o.sub && /Chorus/.test(o.micro) && o.macro === 'Chorus'), ex.exOut);
  check('break marked in red', ex.exRows.filter(r => r.text === '(SEPARATED BY A SPACE)').length === 2, ex.exRows.filter(r => /SEPARATED/.test(r.text)).length);
  await pg.waitForTimeout(300);
  check('example sheet modal shows', await pg.locator('[data-exsheet]').count() === 1, null);
  if(process.env.SHOT_DIR) await pg.screenshot({ path: path.join(process.env.SHOT_DIR, 'sc-example-sheet.png') });
  await pg.evaluate(() => __inst.onCloseExample());

  // a sheet with a break under the Chorus; word timing → micro sections → macro
  const lyrics = '[Verse 1]\nI walk the line\n\n[Chorus]\nOoh baby stay\n\nstay with me\n\n[Verse 2]\nBack again';
  const words = [['I',9.3,9.5],['walk',9.55,9.9],['the',9.95,10.1],['line',10.15,10.6],['Ooh',40.6,41.6],['baby',41.7,42.2],['stay',42.3,43],['stay',46.1,46.5],['with',46.6,46.9],['me',47,47.6],['Back',52.2,52.6],['again',52.7,53.4]]
    .map(([word, start, end]) => ({ word, start, end, conf: 0.9 }));
  await pg.evaluate(([l, w]) => new Promise(r => __inst.updateProject(p => ({ ...p, duration: 60, bpm: 120, beatOffset: 1, beat1Manual: true, lyricGroups: [], macro: [], macroSaved: false, sections: [],
    meta: { ...p.meta, lyrics: l } }), () => __inst._storeAlignment({ words: w, meta: { mode: 'align' } }).then(r, r))), [lyrics, words]);
  await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 1, subStepT: { 2: 1 } })); await pg.waitForTimeout(300);
  await pg.evaluate(() => __inst.onWfStep({ currentTarget: { dataset: { step: '2' } } })); await pg.waitForTimeout(800);
  const micro = await pg.evaluate(() => __inst._lyricGroups().map(g => [g.name, g.start, g.end, (g.lyrics || '').split('\n')[0], g.trailing, g.blk]));
  console.log('micro', JSON.stringify(micro));
  check('Chorus + trailing card (same name, no _1, own lyrics)', micro.some(m => m[0] === 'Chorus' && m[1] === 40.6 && !m[4]) && micro.some(m => m[0] === 'Chorus' && m[4] && m[1] === 46.1 && m[3] === 'stay with me'), micro);
  check('every sung section pinned to its block', micro.filter(m => m[3]).every(m => m[5] != null), micro);
  const cards = await pg.evaluate(() => [...document.querySelectorAll('[data-lbcard]')].map(el => ({ id: el.dataset.lbcard, trail: el.dataset.trail, pend: el.dataset.pend, col: getComputedStyle(el).borderLeftColor, w: parseFloat(getComputedStyle(el).borderLeftWidth), title: !!el.querySelector('input[placeholder="Section name"]') })));
  console.log('cards', JSON.stringify(cards));
  const ti = cards.findIndex(c => c.trail === 'true');
  check('trailing card right under the Chorus card, same bracket colour, no title box', ti > 0 && cards.every(c => c.w > 2) && cards[ti].col === cards[ti-1].col && cards[ti].col !== cards[ti+1].col && !cards[ti].title && cards[ti-1].title, cards);
  if(process.env.SHOT_DIR) await pg.locator('[data-lbcardlist]').screenshot({ path: path.join(process.env.SHOT_DIR, 'sc-trailing-card.png') });
  // one colour per section everywhere: waveform shading (canvas), title lane, card list
  const colz = await pg.evaluate(() => { const v = __inst.renderVals(), slots = __inst._blockColSlots(__inst.parseLyrics(__inst.state.project.meta.lyrics));
    return __inst._lyricGroups().filter(g => g.blockIdx != null).map(g => { const lane = v.lyricLaneBlocks.find(x => x.id === g.id), card = v.lyricCards.find(x => x.id === g.id);
      return [g.name, __inst._microColor(g, slots), lane && (lane.style.match(/border-left:2px solid (#[0-9A-Fa-f]{6})/) || [])[1], card && card.color]; }); });
  check('canvas, lane and card share one colour per section', colz.every(c => c[1] === c[2] && c[1] === c[3]), colz);
  // Tab 2 has 4 steps; check step 2 puts the pink send button at the far right of the dock
  const rail = await pg.evaluate(() => __inst.renderVals().railSteps.map(r => r.label));
  check('Tab 2 steps: micro set up, micro check, macro set up, macro check', rail.length === 4 && /Micro set up/.test(rail[0]) && /Micro check/.test(rail[1]) && /Macro set up/.test(rail[2]) && /Macro check/.test(rail[3]), rail);
  await pg.evaluate(() => __inst.onSubStep({ currentTarget: { dataset: { sub: '2' } } })); await pg.waitForTimeout(400);
  const far = await pg.evaluate(() => { const b = document.querySelector('[data-send="micro"]'); if(!b) return null; const r = b.getBoundingClientRect();
    const others = [...b.parentElement.querySelectorAll('button')].filter(x => x !== b && x.offsetParent).map(x => x.getBoundingClientRect().right);
    return { right: r.right, maxOther: Math.max(0, ...others), bg: getComputedStyle(b).color }; });
  check('micro send button is the far-right one, in pink', far && far.right >= far.maxOther && far.bg === 'rgb(255, 79, 163)', far);
  if(process.env.SHOT_DIR){ const el = pg.locator('[data-send="micro"]').locator('xpath=..'); await el.scrollIntoViewIfNeeded(); await pg.screenshot({ path: path.join(process.env.SHOT_DIR, 'sc-tab2-step2.png'), clip: await (async () => { const bb = await el.boundingBox(); return { x: 0, y: Math.max(0, bb.y - 120), width: 1600, height: bb.height + 140 }; })() }); }
  // manual creation under way: can't leave until Done
  await pg.evaluate(() => { __inst.onSubStep({ currentTarget: { dataset: { sub: '1' } } }); __inst.setState({ lbMode: true }); }); await pg.waitForTimeout(200);
  await pg.evaluate(() => __inst.onWfStep({ currentTarget: { dataset: { step: '3' } } })); await pg.waitForTimeout(200);
  const stay = await pg.evaluate(() => [__inst.state.wfStep, ((__inst.state.subStepT || {})[2])]);
  await pg.evaluate(() => __inst.onSubStep({ currentTarget: { dataset: { sub: '3' } } })); await pg.waitForTimeout(200);
  const stay2 = await pg.evaluate(() => ((__inst.state.subStepT || {})[2]));
  const dlg = await pg.evaluate(() => __inst.state.dlg && __inst.state.dlg.msg);
  check('manual micro on → can\'t leave the step or tab', stay[0] === 2 && stay2 === 1 && /Done/.test(dlg || ''), [stay, stay2, dlg]);
  await pg.evaluate(() => __inst._closeDlg(true));
  await pg.evaluate(() => __inst.onDoneLyricBounds()); await pg.waitForTimeout(300);
  // ↻ Align sections to lyrics pairs by sung words: an order-scrambled pin is fixed
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, lyricGroups: p.lyricGroups.map(g => g.blk === 1 ? { ...g, blk: 3 } : g.blk === 3 ? { ...g, blk: 1 } : g) }), r)));
  const scr = await pg.evaluate(() => __inst._lyricGroups().find(g => g.start === 40.6).name);
  await pg.evaluate(() => { const o = __inst._ask; __inst._ask = async () => true; return __inst.onAlignSectionsToLyrics().then(() => { __inst._ask = o; }); }); await pg.waitForTimeout(300);
  const fixd = await pg.evaluate(() => __inst._lyricGroups().map(g => [g.start, g.name, g.blk]));
  check('Align puts chorus words back on the Chorus card', scr === 'Verse 2' && fixd.some(m => m[0] === 40.6 && m[1] === 'Chorus' && m[2] === 1) && fixd.some(m => m[0] === 52.2 && m[1] === 'Verse 2'), [scr, fixd]);
  await pg.evaluate(() => __inst.onSubStep({ currentTarget: { dataset: { sub: '3' } } })); await pg.waitForTimeout(800);
  const mac = await pg.evaluate(() => [...__inst.state.project.macro].sort((a,b)=>a.start-b.start).map(m => [m.label, m.start, m.end]));
  console.log('macro', JSON.stringify(mac));
  const ch = mac.filter(m => m[0] === 'Chorus');
  check('one Chorus macro holding the trailing lines', ch.length === 1 && ch[0][2] >= 47.6, mac);

  // ✕ on the Chorus: Verse 2 and the trailing card keep their lyrics; Chorus becomes a blank card in place
  await pg.evaluate(() => __inst.onWfStep({ currentTarget: { dataset: { step: '2' } } }));
  await pg.evaluate(() => __inst.onSubStep({ currentTarget: { dataset: { sub: '1' } } })); await pg.waitForTimeout(400);
  const chId = await pg.evaluate(() => __inst._lyricGroups().find(g => g.name === 'Chorus' && !g.trailing).id);
  await pg.locator(`[data-lbcard="${chId}"] button[data-id="${chId}"]`, { hasText: '✕' }).click(); await pg.waitForTimeout(400);
  const m2 = await pg.evaluate(() => __inst._lyricGroups().map(g => [g.name, g.start, (g.lyrics || '').split('\n')[0]]));
  console.log('after ✕', JSON.stringify(m2));
  check('Verse 2 and the trailing card keep their lyrics', m2.some(m => m[0] === 'Verse 2' && m[2] === 'Back again') && m2.some(m => m[2] === 'stay with me') && !m2.some(m => m[2] === 'Ooh baby stay'), m2);
  const order = await pg.evaluate(() => [...document.querySelectorAll('[data-lbcard]')].map(el => el.dataset.pend + ':' + el.textContent.replace(/\s+/g, ' ').slice(0, 40)));
  console.log('list', JSON.stringify(order));
  check('Chorus now a blank card in its place (2nd)', /^true:.*Chorus/.test(order[1] || ''), order);

  // drawing in manual micro fills the blank Chorus card, never a verse
  await pg.evaluate(() => __inst._newMicroSection(40.5, 43.1)); await pg.waitForTimeout(300);
  const m3 = await pg.evaluate(() => __inst._lyricGroups().map(g => [g.name, g.start, (g.lyrics || '').split('\n')[0]]));
  check('drawn section = Chorus with chorus lyrics', m3.some(m => m[0] === 'Chorus' && m[1] === 40.5 && m[2] === 'Ooh baby stay'), m3);
  const w0 = await pg.evaluate(() => { __inst.setState({ measureWarn: '' }); __inst._newMicroSection(55, 56); return [__inst.state.measureWarn, __inst.state.project.lyricGroups.length]; });
  check('no blank card left → nothing made, warning shown', /lyric sheet/.test(w0[0]), w0);

  // editing the sheet makes a trailing card: blank times until drawn, others unchanged
  const L2 = lyrics + '\n\nback for good';
  await pg.evaluate(L => { __inst.onMeta({ target: { dataset: { field: 'lyrics' }, value: L } }); }, L2); await pg.waitForTimeout(200);
  await pg.evaluate(() => __inst.onSaveLyricsSheet()); await pg.waitForTimeout(600);
  const m4 = await pg.evaluate(() => __inst._lyricGroups().map(g => [g.name, (g.lyrics || '').split('\n')[0]]));
  check('existing sections unchanged after the edit', m4.some(m => m[0] === 'Verse 2' && m[1] === 'Back again') && m4.some(m => m[0] === 'Chorus' && m[1] === 'Ooh baby stay'), m4);
  const pendT = await pg.evaluate(() => [...document.querySelectorAll('[data-lbcard][data-pend="true"]')].map(el => [el.dataset.trail, el.textContent.replace(/\s+/g, ' ')]));
  console.log('pending', JSON.stringify(pendT));
  if(process.env.SHOT_DIR) await pg.locator('[data-lbcardlist]').screenshot({ path: path.join(process.env.SHOT_DIR, 'sc-blank-trailing-card.png') });
  check('blank trailing card appears for the new lines', pendT.length === 1 && pendT[0][0] === 'true' && /back for good/.test(pendT[0][1]) && /— → —/.test(pendT[0][1]), pendT);
  await pg.evaluate(() => __inst.setState({ lbMode: true }));
  await pg.evaluate(() => __inst._newMicroSection(55, 57.2)); await pg.waitForTimeout(300);
  await pg.evaluate(() => __inst.onDoneLyricBounds()); await pg.waitForTimeout(600);
  const g5 = await pg.evaluate(() => __inst._lyricGroups().find(g => (g.lyrics || '').startsWith('back for good')));
  check('drawn trailing card takes the new lines', g5 && g5.trailing && g5.name === 'Verse 2', g5);
  const mac2 = await pg.evaluate(() => [...__inst.state.project.macro].sort((a,b)=>a.start-b.start).map(m => [m.label, m.start, m.end]));
  console.log('macro after Done', JSON.stringify(mac2));
  const v2 = mac2.find(m => m[0] === 'Verse 2');
  check('Verse 2 macro holds its trailing card after Done', v2 && v2[2] >= 57.2, mac2);
  check('no page errors', !errs.length, errs);
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
