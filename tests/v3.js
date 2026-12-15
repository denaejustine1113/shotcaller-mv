const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const pg = await b.newPage({ viewport: { width: 1600, height: 1200 } });
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('NATIVE ' + d.message()); d.dismiss(); });
  await pg.addInitScript(p => { localStorage.setItem('sc_dev_phases','1'); if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  await pg.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500);
  await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  console.log('lane labels', await pg.evaluate(() => [...document.querySelectorAll('span')].filter(s => /Verse|Chorus|Bridge|Intro|Section/.test(s.textContent) && s.closest('[style*="height:20px"]')).slice(0,6).map(s => s.textContent).join(' | ')));
  await pg.locator('button[data-view="cut"]').click(); await pg.waitForTimeout(800);
  await pg.locator('label:has-text("Drop a video here") input').first().setInputFiles(require('path').resolve(__dirname,'media/clipB.mp4')); await pg.waitForTimeout(3500);   // 3s video, 3.5 shot
  const st = () => pg.evaluate(() => { const s = __inst.state.project.sections.find(x => x.id === 'b1'); const q = __inst._p3seq('b1'); return JSON.stringify({ segs: (s.p3segs||[]).map(g => [g.start, g.end, +(g.speed||1).toFixed(2), g.off ? 'off' : 'on']), blank: +q.blank.toFixed(3) }); });
  console.log('frame box default', await pg.locator('input[data-p3fd="b1"]').inputValue(), '| Full button', await pg.locator('button[data-id="b1"]', { hasText: /^Full$/ }).count());
  console.log('left btn', await pg.locator('button[data-id="b1"][title="Put this time in the Frame box"]').innerText());
  await pg.locator('button[data-id="b1"][title="Put this time in the Frame box"]').click(); await pg.waitForTimeout(200);
  console.log('frame box after left btn', await pg.locator('input[data-p3fd="b1"]').inputValue());
  // frame + edge drag
  await pg.locator('button[data-id="b1"]', { hasText: '⊞ Frame' }).click(); await pg.waitForTimeout(200);
  const r = await pg.locator('div[data-side="r"][data-id="b1"][title^="Drag to shorten"]').boundingBox();
  await pg.mouse.move(r.x + 3, r.y + 10); await pg.mouse.down(); await pg.mouse.move(r.x + 200, r.y + 10, { steps: 5 }); await pg.mouse.up(); await pg.waitForTimeout(200);
  console.log('frame after stretch', await pg.evaluate(() => JSON.stringify(__inst.state.p3frame.b1)), 'box', await pg.locator('input[data-p3fd="b1"]').inputValue());
  // speed 0.5 then confirm frame -> clip saved at 0.5
  await pg.locator('input[type=range][data-id="b1"]').evaluate(el => { el.value = '0.5'; el.dispatchEvent(new Event('input', { bubbles: true })); }); await pg.waitForTimeout(200);
  await pg.locator('button[data-id="b1"]:text-is("✓")').first().click(); await pg.waitForTimeout(300);
  console.log('after frame clip @0.5', await st());
  // duplicate clip 2
  await pg.locator('button[data-id="b1"][data-i="1"][title="Duplicate this clip"]').click(); await pg.waitForTimeout(300);
  console.log('after dup', await st(), 'msg', await pg.evaluate(() => __inst.state.measureWarn));
  console.log('locked ticks', await pg.locator('input[type=checkbox][data-id="b1"]:disabled').count());
  // marker: double click on strip
  const strip = pg.locator('div[data-id="b1"][style*="crosshair"]').first(); const sb = await strip.boundingBox();
  await pg.locator('[data-p3segrow="b1"] [data-i="0"]').first().click(); await pg.waitForTimeout(300);
  await pg.mouse.dblclick(sb.x + sb.width * 0.5, sb.y + 20); await pg.waitForTimeout(300);
  console.log('marker', await pg.evaluate(() => JSON.stringify(__inst.state.p3mark)), 'label', await pg.locator('button[title="Remove the playback marker"]').innerText().catch(() => 'none'));
  await pg.locator('[data-p3segrow="b1"]').scrollIntoViewIfNeeded(); await pg.screenshot({ path: '/tmp/sc-v3.png' });
  console.log('mark el', await pg.evaluate(() => { const els = [...document.querySelectorAll('div')].filter(d => getComputedStyle(d).backgroundColor === 'rgb(255, 210, 61)'); return els.length + ' ' + (els[0] ? JSON.stringify(els[0].getBoundingClientRect()) : ''); }));
  console.log('labels', (await pg.locator('[data-p3segrow="b1"] label').allInnerTexts()).join(' | '));
  console.log('errors', errs); await b.close(); })();
