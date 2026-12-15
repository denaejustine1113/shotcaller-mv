const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const pg = await b.newPage({ viewport: { width: 1600, height: 1200 } });
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('NATIVE ' + d.message()); d.dismiss(); });
  await pg.addInitScript(p => { localStorage.setItem('sc_dev_phases','1'); if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  await pg.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500);
  await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.locator('button[data-view="cut"]').click(); await pg.waitForTimeout(800);
  await pg.locator('label:has-text("Drop a video here") input').first().setInputFiles(require('path').resolve(__dirname,'media/clipC.mp4')); await pg.waitForTimeout(3500);
  // zoom in, check playback rate stays 1
  await pg.locator('button[data-id="b1"][data-dir="1"][title^="Zoom both"]').click(); await pg.locator('button[data-id="b1"][data-dir="1"][title^="Zoom both"]').click(); await pg.waitForTimeout(400);
  await pg.locator('button[data-id="b1"][title="Play / pause"]').click(); await pg.waitForTimeout(1200);
  console.log('rate at zoom 3', await pg.evaluate(() => document.querySelector('video[data-p3vid="b1"]').playbackRate), 'clip time', await pg.locator('[data-p3rt="b1"]').innerText(), 'song', await pg.locator('[data-p3song="b1"]').innerText());
  await pg.locator('button[data-id="b1"][title="Play / pause"]').click();
  // make a frame clip and click it -> frame box gets its duration
  await pg.locator('button[data-id="b1"]', { hasText: '⊞ Frame' }).click(); await pg.locator('button[data-id="b1"]:text-is("✓")').first().click(); await pg.waitForTimeout(300);
  const sec = pg.locator('input[data-p3sec="b1"]'); await sec.fill('00:00:500 - 00:01:700'); await sec.press('Enter'); await pg.waitForTimeout(300);
  await pg.locator('[data-p3segrow="b1"] [data-i="2"][data-p3th]').click(); await pg.waitForTimeout(300);
  console.log('frame box after clicking clip 3', await pg.locator('input[data-p3fd="b1"]').inputValue(), '| info', await pg.locator('span', { hasText: /^Clip 3 · / }).first().innerText());
  console.log('captions', (await pg.locator('[data-p3segrow="b1"] label').allInnerTexts()).join(' | '), 'nums', (await pg.locator('[data-p3segrow="b1"] span').allInnerTexts()).join(','));
  // complete status after save
  await pg.locator('input[type=checkbox][data-id="b1"][data-i="2"]').uncheck().catch(()=>{});
  await pg.locator('button[data-id="b1"][title*="Shot Duration exactly"]').click(); await pg.waitForTimeout(6000); console.log('flag after final cut', await pg.evaluate(() => { const sp = [...document.querySelectorAll('span')].find(x => x.textContent === '✓' && getComputedStyle(x).borderRadius === '50%'); return sp ? 'green check' : 'no check'; }));
  await pg.locator('button[data-id="b1"]', { hasText: /^Save$/ }).click(); await pg.waitForTimeout(800);
  
  await pg.locator('button[data-id="b1"]', { hasText: /Saved/ }).click(); await pg.waitForTimeout(800);
  await pg.locator('[data-p3segrow="b1"]').scrollIntoViewIfNeeded(); await pg.screenshot({ path: '/tmp/sc-v4.png' });
  console.log('errors', errs); await b.close(); })();
