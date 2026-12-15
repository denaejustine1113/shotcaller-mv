const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1600, height: 1200 } });
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('NATIVE'); d.dismiss(); });
  await pg.addInitScript(p => { localStorage.setItem('sc_dev_phases','1'); if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  await pg.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500);
  await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.locator('button[data-view="cut"]').click(); await pg.waitForTimeout(800);
  await pg.locator('label:has-text("Drop a video here") input').first().setInputFiles(require('path').resolve(__dirname,'media/clipB.mp4')); await pg.waitForTimeout(3500);   // 3s video, 3.5 shot
  await pg.locator('label:has-text("Drop a video here") input').first().setInputFiles(require('path').resolve(__dirname,'media/clipC.mp4')); await pg.waitForTimeout(3500);   // 4s video, 3.5 shot (b2)
  console.log('too short box', await pg.locator('input[data-p3fd="b1"]').inputValue(), '| too long box', await pg.locator('input[data-p3fd="b2"]').inputValue());
  await pg.locator('button[data-id="b1"][title^="Frame —"]').click(); await pg.waitForTimeout(200);
  console.log('frame on short video', await pg.evaluate(() => JSON.stringify(__inst.state.p3frame.b1)), 'popup', await pg.evaluate(() => !!__inst.state.dlg));
  console.log('errors', errs); await b.close(); })();
