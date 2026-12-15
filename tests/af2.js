const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1600, height: 1100 } });
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('NATIVE ' + d.message()); d.dismiss(); });
  await pg.addInitScript(p => { localStorage.setItem('sc_dev_phases','1'); if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); }
    window.__calls = [];
    const fn = async (input, opts) => { window.__calls.push({ input: JSON.stringify(input).slice(0, 300), images: (opts && opts.images ? opts.images.length : 0) });
      const s = JSON.stringify(input);
      const text = /main_subject/.test(s) ? '{"main_subject":"one woman","setting":"a neon alley","aesthetic_style":"80s synthwave, magenta haze","key_objects":["umbrella"]}' : '{"subject":"one man on a rooftop at dusk","style":"warm film grain, golden hour"}';
      return { text, truncated: false }; };
    fn.json = async (input, opts) => { window.__calls.push({ json: true, input: String(input).slice(0, 200), images: (opts && opts.images ? opts.images.length : 0) }); return { genre_instrumentation: 'synth-pop, analog synths and drum machine', context_mood: 'longing, late-night tension building' }; };
    fn.limits = async () => ({ maxPromptBytes: 262144, images: { maxCount: 4, maxInputBytes: 2e7, mediaTypes: ['image/png','image/jpeg'] } });
    window.claude = { use: async (n) => n === 'sample' ? fn : null };
  }, proj);
  await pg.goto('file://' + require('path').resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500);
  await pg.locator('button[data-view="shots"]').click(); await pg.waitForTimeout(800);
  const ok = pg.getByRole('button', { name: 'Got it — continue' }); if(await ok.count()) await ok.click();
  // card 1: no still -> text-based
  const b1 = pg.locator('button[data-id="b1"]', { hasText: 'Auto subject' }); console.log('btn1', await b1.innerText());
  await b1.click(); await pg.waitForTimeout(800);
  console.log('subject/style', await pg.locator('input[data-id="b1"][data-field="pSubject"]').inputValue(), '|', await pg.locator('input[data-id="b1"][data-field="pStyle"]').inputValue());
  // card 2: add a still -> vision
  await pg.locator('input[type=file][accept="image/*"][data-id="b2"]').first().setInputFiles(require('path').resolve(__dirname,'media/still.png')); await pg.waitForTimeout(1200);
  const b2 = pg.locator('button[data-id="b2"]', { hasText: 'Auto subject' }); console.log('btn2', await b2.innerText());
  await b2.click(); await pg.waitForTimeout(1000);
  console.log('subject/style 2', await pg.locator('input[data-id="b2"][data-field="pSubject"]').inputValue(), '|', await pg.locator('input[data-id="b2"][data-field="pStyle"]').inputValue());
  // step 2 (manual mode shows song details)
  await pg.locator('button[data-id="b2"]', { hasText: 'Auto-fill song details' }).click(); await pg.waitForTimeout(2500);
  console.log('genre/mood', await pg.locator('input[data-id="b2"][data-field="pGenre"]').inputValue(), '|', await pg.locator('input[data-id="b2"][data-field="pMood"]').inputValue());
  console.log('calls', JSON.stringify(await pg.evaluate(() => window.__calls.map(c => ({ json: !!c.json, images: c.images })))));
  await pg.screenshot({ path: '/tmp/sc-p2fill.png', clip: { x: 0, y: 290, width: 1600, height: 560 } });
  console.log('errors', errs); await b.close(); })();
