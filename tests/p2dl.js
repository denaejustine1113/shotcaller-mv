const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1100 }, acceptDownloads: true }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.addInitScript(p => { localStorage.setItem('sc_dev_phases','1'); if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); }
    window.__saves = []; window.claude = { use: async (n) => n === 'downloads' ? { save: async ({ filename, data }) => { window.__saves.push(filename + ' ' + (data.size || data.length) + ' ' + (data.type || '')); return { status: 'saved' }; } } : null };
  }, proj);
  await pg.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500);
  await pg.locator('button[data-view="shots"]').click(); await pg.waitForTimeout(800);
  const ok = pg.getByRole('button', { name: 'Got it — continue' }); if(await ok.count()) await ok.click();
  await pg.locator('input[type=file][accept="image/*"][data-id="b1"]').first().setInputFiles(require('path').resolve(__dirname,'media/still.png')); await pg.waitForTimeout(800);
  await pg.locator('button[data-id="b1"]', { hasText: '⬇ save' }).click(); await pg.waitForTimeout(500);
  await pg.locator('label:has-text("generated") input[type=file], input[type=file][accept*="video"][data-id="b1"]').first().setInputFiles(require('path').resolve(__dirname,'media/clipB.mp4')); await pg.waitForTimeout(1200);
  const dlb = pg.locator('button[data-id="b1"][title^="Download this clip"]'); console.log('clip download btn', await dlb.count());
  if(await dlb.count()){ await dlb.click(); await pg.waitForTimeout(800); }
  console.log('saves', JSON.stringify(await pg.evaluate(() => window.__saves)));
  await pg.locator('button[data-view="cut"]').click(); await pg.waitForTimeout(1200);
  console.log('SOUND pod in playbar', await pg.locator('text=SOUND').count(), '| header clip sound', await pg.locator('button', { hasText: 'Clip sound' }).count());
  console.log('errors', errs); await b.close(); })();
