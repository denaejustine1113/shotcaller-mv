const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const ctx = await b.newContext({ viewport: { width: 1600, height: 1100 }, acceptDownloads: true }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if(m.type() === 'error' || /fx tick|rehome/.test(m.text())) errs.push('console: ' + m.text()); });
  await pg.addInitScript(p => { localStorage.setItem('sc_dev_phases','1'); if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  console.log('nav', await pg.locator('button[data-view]').allInnerTexts());
  await pg.locator('button[data-view="cut"]').click(); await pg.waitForTimeout(800);
  console.log('bar', (await pg.locator('label:has(input[data-f])').allInnerTexts()).join(' | '), '| note left:', await pg.locator('text=only shown cards').count());
  const ins = pg.locator('label:has-text("Drop a video here") input');
  await ins.nth(0).setInputFiles(require('path').resolve(__dirname,'media/clip.mp4')); await pg.waitForTimeout(1500);
  await pg.locator('label:has-text("Drop a video here") input').nth(0).setInputFiles(require('path').resolve(__dirname,'media/clipB.mp4')); await pg.waitForTimeout(1500);
  await pg.locator('label:has-text("Drop a video here") input').nth(0).setInputFiles(require('path').resolve(__dirname,'media/clipC.mp4')); await pg.waitForTimeout(2500);
  console.log('clips', await pg.evaluate(() => __inst.state.project.sections.filter(s => s.clipFile).map(s => s.id + ':' + s.clipFile + '@' + s.start + '-' + s.end).join(', ')));
  await pg.locator('button[data-view="phase4"]').click(); await pg.waitForTimeout(2500);
  console.log('blocks', await pg.locator('[data-fxblk]').count(), 'canvas', await pg.evaluate(() => { const c = document.querySelector('canvas[data-fxcv]'); return c.width + 'x' + c.height; }));
  await pg.screenshot({ path: '/tmp/sc-fx1.png' });
  // effects on shot 2
  await pg.locator('[data-fxblk]').nth(1).click(); await pg.waitForTimeout(500);
  await pg.locator('select[data-f="light"]').selectOption('neon'); await pg.locator('select[data-f="motion"]').selectOption('zoomin'); await pg.waitForTimeout(300);
  await pg.locator('select[data-f="tr"]').selectOption('dissolve'); await pg.waitForTimeout(1100);
  await pg.screenshot({ path: '/tmp/sc-fx2.png' });
  await pg.waitForTimeout(2500);
  console.log('fx saved', await pg.evaluate(() => JSON.stringify(__inst.state.project.sections.find(s => s.fx).fx)), 'playing', await pg.evaluate(() => __inst._fxPlaying()));
  // play
  await pg.evaluate(() => __inst._fxSeek(57)); await pg.locator('canvas[data-fxcv]').click(); await pg.waitForTimeout(2000);
  console.log('t after 2s play', await pg.evaluate(() => __inst._fxNow().toFixed(2)), 'label', await pg.locator('[data-fxtime]').innerText(), 'vid t', await pg.evaluate(() => Object.entries(__inst._fxVids).map(([k,v]) => k + ':' + v.currentTime.toFixed(2) + (v.paused?'p':'▶')).join(' ')));
  await pg.locator('canvas[data-fxcv]').click(); await pg.waitForTimeout(300);
  // phase hop persistence
  await pg.locator('button[data-view="timeline"]').click(); await pg.waitForTimeout(600); await pg.locator('button[data-view="cut"]').click(); await pg.waitForTimeout(1200);
  console.log('P3 videos', await pg.locator('video[data-p3vid]').count());
  await pg.locator('button[data-view="phase4"]').click(); await pg.waitForTimeout(1500);
  console.log('P4 again: vids', await pg.evaluate(() => Object.keys(__inst._fxVids).length), 'fx kept', await pg.evaluate(() => !!__inst.state.project.sections.find(s => s.fx)));
  // export selected shot (short)
  await pg.locator('[data-fxblk]').nth(1).click(); await pg.waitForTimeout(300);
  await pg.getByRole('button', { name: '⬇ Export video' }).click(); await pg.waitForTimeout(300);
  console.log('formats', await pg.evaluate(() => __inst._fxMimes().map(m => m.mime).join(' | ')));
  await pg.screenshot({ path: '/tmp/sc-fx3.png' });
  await pg.getByRole('button', { name: 'Selected shot only' }).click();
  const dl = pg.waitForEvent('download', { timeout: 30000 }).catch(() => null);
  await pg.getByRole('button', { name: 'Start export' }).click();
  const d = await dl; if(d){ const pth = '/tmp/fxout.' + d.suggestedFilename().split('.').pop(); await d.saveAs(pth); console.log('download', d.suggestedFilename(), pth); } else console.log('no download event');
  await pg.waitForTimeout(800);
  console.log('final', await pg.evaluate(() => JSON.stringify(__inst.state.project.fxFinal)), 'msg', await pg.evaluate(() => __inst.state.measureWarn));
  await pg.reload(); await pg.waitForTimeout(2500); await hook(); await pg.locator('button[data-view="phase4"]').click(); await pg.waitForTimeout(2500);
  console.log('after reload: vids', await pg.evaluate(() => Object.keys(__inst._fxVids||{}).length), 'final kept', await pg.locator('text=⬇ Download').count(), 'fx kept', await pg.evaluate(() => !!__inst.state.project.sections.find(s => s.fx)));
  console.log('errors', errs); await b.close(); })();
