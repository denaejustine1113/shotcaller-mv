const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
(async () => { const b = await chromium.launch(); const pg = await (await b.newContext()).newPage(); const errs=[]; pg.on('pageerror', e => errs.push(String(e)));
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  await pg.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500);
  await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.evaluate(() => __inst.updateProject(p => ({ ...p, bpm: 120, timeSig: '4/4', beatOffset: 0 })));
  for(const [a,b2,o] of [[9,31,{bars:true}],[0,8,{bars:true}],[0,16,{bars:true}],[0,22.4,{bars:true}],[0,13.3,{asl:3.5,beat:true,minLen:1,maxLen:10}],[0,13.3,{asl:3.5,beat:false,minLen:1,maxLen:10}],[0,3,{bars:true}]])
    console.log(a,b2, JSON.stringify(o), '→', await pg.evaluate(([a,b,o]) => __inst._splitOptions(a,b,o).map(x => x.label + ' ' + JSON.stringify(x.cuts.slice(0,4))).join(' || '), [a,b2,o]));
  console.log(errs); await b.close(); })();
