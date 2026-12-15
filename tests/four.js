const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const ctx = await b.newContext({ viewport: { width: 1600, height: 1100 }, acceptDownloads: true }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG: ' + d.message().slice(0,80)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  // PDF
  const dl = pg.waitForEvent('download', { timeout: 20000 }).catch(() => null);
  await pg.getByRole('button', { name: /Export PDF/ }).first().click();
  const d = await dl; if(d){ await d.saveAs('/tmp/sl.pdf'); console.log('pdf', d.suggestedFilename()); } else console.log('no pdf');
  console.log('msg', await pg.evaluate(() => __inst.state.measureWarn));
  // macros
  console.log('macros', await pg.evaluate(() => __inst.state.project.macro.map(m => m.label + (m.locked?'🔒':'')).join(', ')));
  // make last macro odd length & unlocked, then lock
  const r = await pg.evaluate(() => { const ms = [...__inst.state.project.macro].sort((a,b)=>a.start-b.start); const L = ms[ms.length-1]; __inst.updateProject(p => ({ ...p, macro: p.macro.map(m => m.id === L.id ? { ...m, locked: false, start: m.start + 0.37 } : m) })); return L.id; });
  await pg.waitForTimeout(300);
  await pg.evaluate((id) => __inst.onToggleMacroLock({ currentTarget: { dataset: { id } } }), r); await pg.waitForTimeout(300);
  console.log('last locked?', await pg.evaluate((id) => __inst.state.project.macro.find(m => m.id === id).locked, r));
  // names
  console.log('dropLetter', await pg.evaluate(() => ['Chorus b','Verse 1 a','Plan b','Pre-Chorus a','Lead-out b'].map(x => __inst._dropLetter(x)).join(' | ')));
  console.log('groups', await pg.evaluate(() => __inst._lyricGroups().map(g => g.name).join(', ')));
  console.log('errors', errs); await b.close(); })();
