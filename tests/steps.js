const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1700, height: 1150 } }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0,60)); d.dismiss(); });
  await pg.addInitScript(p => { localStorage.setItem('sc_dev_phases','1'); if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  await pg.evaluate(() => { __inst.updateProject(p => ({ ...p, bpm: 120, timeSig: '4/4', beatOffset: 0 })); });
  await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 2, subStepT: { 2: 1 }, subTab: 'design', activePane: 'lyricbounds' }));
  await pg.waitForTimeout(500);
  console.log('T2 rail', await pg.locator('button[data-sub]').allInnerTexts().then(a => a.map(x => x.replace(/\n/g,' | '))));
  await pg.locator('button[data-sub="4"]').evaluate(el => el.click()); await pg.waitForTimeout(400);
  console.log('T2 s3 buttons', await pg.locator('button:has-text("Send micro sections"), button:has-text("Send macro sections")').allInnerTexts());
  await pg.getByRole('button', { name: /Send macro sections/ }).click(); await pg.waitForTimeout(400);
  console.log('popup', await pg.locator('text=Copy macro sections to shot cards').count());
  const rows = await pg.evaluate(() => { const sp = __inst.state.sendPick; return __inst._sendItemsOf('macro').map(it => it.label + ' ' + (it.end-it.start).toFixed(1) + 's: ' + __inst._sendOptsFor('macro', it).map(o => o.label).join(' / ')); });
  console.log(rows.join('\n'));
  console.log('dests', await pg.evaluate(() => __inst.renderVals().sendPickDests.map(d => d.label)));
  await pg.screenshot({ path: '/tmp/sc-pop1.png' });
  await pg.locator('button:has-text("Medium")').first().click(); await pg.waitForTimeout(200);
  await pg.evaluate(() => { const sc = [...document.querySelectorAll('sc-raw-select, select')]; });
  // choose new tab
  await pg.evaluate(() => __inst.setState(st => ({ sendPick: { ...st.sendPick, dest: 'new' } })));
  await pg.waitForTimeout(200);
  await pg.getByRole('button', { name: /Send \d+ to shot cards/ }).click(); await pg.waitForTimeout(900);
  console.log('tabs', await pg.evaluate(() => __inst._tabs().map(t => t.name + ':' + __inst._cardsOfTab(t).length + (t.id === __inst.state.project.mainTabId ? '*' : ''))));
  console.log('main cards', await pg.evaluate(() => __inst.state.project.sections.map(s => s.title + '@' + s.start + '-' + s.end + (s.splitN ? ' [' + (s.splitIdx+1) + '/' + s.splitN + ']' : '')).join(' ; ')));
  console.log('msg', await pg.evaluate(() => __inst.state.measureWarn));
  // naming
  console.log('names', await pg.evaluate(() => ['Chorus 2','Chorus b','Pre-Chorus 3','Verse 2','Verse 1a','Verse b','Chorus (Final)','Post chorus 2'].map(x => __inst._normSecName(x)).join(' | ')));
  // tab 3
  await pg.evaluate(() => __inst.setState({ wfStep: 3, subStepT: { 2: 1, 3: 1 }, activePane: 'cards' })); await pg.waitForTimeout(400);
  console.log('T3 rail', await pg.locator('button[data-sub]').allInnerTexts().then(a => a.map(x => x.replace(/\n/g,' | '))));
  await pg.locator('button[data-sub="2"]').evaluate(el => el.click()); await pg.waitForTimeout(400);
  await pg.evaluate(() => { const s = __inst.state.project.sections.find(x => x.kind === 'Lyrical') || __inst.state.project.sections[0]; __inst.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === s.id ? { ...x, kind: 'Lyrical', lyrics: 'Ooh ooh ahh la la', mouthAsked: false, mouth: 'lip' } : x) })); });
  await pg.waitForTimeout(400);
  console.log('pills', await pg.locator('label:has-text("Vocalizing") input[type=checkbox]').count());
  await pg.getByRole('button', { name: /Identify/ }).click(); await pg.waitForTimeout(400);
  console.log('identify msg', await pg.evaluate(() => __inst.state.measureWarn));
  await pg.screenshot({ path: '/tmp/sc-t3m.png' });
  // gaps
  await pg.evaluate(() => __inst.setState({ wfStep: 4, subStepT: { 2: 1, 3: 1, 4: 1 }, activePane: 'cards' })); await pg.waitForTimeout(300);
  await pg.evaluate(() => { const s = __inst.state.project.sections; const last = s[s.length-1]; __inst.updateProject(p => ({ ...p, sections: [...p.sections, { id: 'gap1', kind: 'Gap', title: 'Gap', start: 90, end: 106, color: '#9C90A6', lyrics: '', moodNotes: '', lane: 'bottom', locked: false, pending: false, timeSet: true }] })); });
  console.log('slice button (expect 0)', await pg.getByRole('button', { name: /Slice gaps/ }).count());
  await pg.getByRole('button', { name: /Fill gaps/ }).click(); await pg.waitForTimeout(800);
  console.log('gap result', await pg.evaluate(() => __inst.state.project.sections.filter(s => s.start >= 90 && s.start < 106).map(s => s.start + '-' + s.end).join(' ')), await pg.evaluate(() => __inst.state.measureWarn));
  console.log('errors', errs); await b.close(); })();
