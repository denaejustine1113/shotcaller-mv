// ✦ Prep always does something you can see: starts the stems while the marks are asked for, says when
// the prep doesn't answer or is on another song; the mark bar only takes clicks on Tab 1.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js'); const path = require('path');
(async () => { const b = await chromium.launch(); let fails = 0;
  const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const open = async (ua) => {
    const pg = await (await b.newContext({ viewport: { width: 1600, height: 1000 }, ...(ua ? { userAgent: ua } : {}) })).newPage(), t = { pg, posts: [], errs: [], mode: 'up' };
    pg.on('pageerror', e => t.errs.push(String(e)));
    await pg.route('http://127.0.0.1:8766/**', async r => {
      const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }, json = (status, o) => r.fulfill({ status, headers, contentType: 'application/json', body: JSON.stringify(o) });
      if(t.mode === 'mute') return; if(t.mode === 'down') return r.abort();
      if(/health/.test(r.request().url())) return json(200, { ok: true, features: ['sections', 'extras'], busy: t.mode === 'busy' ? { song: 'x.wav', minutes: 3 } : null });
      const body = (r.request().postDataBuffer() || Buffer.from('')).toString('latin1'); t.posts.push(/name="words"\r\n\r\n0/.test(body) ? 'stems' : 'words');
      if(t.mode === 'busy') return json(409, { busy: { song: 'x.wav', minutes: 3 }, error: 'still working on "x.wav" (3 min so far).' });
      return json(200, { job: 'j1' });
    });
    await pg.addInitScript(p => { localStorage.setItem('sc_local_prep', '1'); localStorage.setItem('mvp_project_v2', JSON.stringify(p)); }, { ...proj, macro: [], sections: [], meta: { ...proj.meta, lyrics: '[Verse 1]\nI walk the line\n\n[Chorus]\nOoh baby stay' } });
    await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2000);
    await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
    t.mode = 'down';   // so the upload's own prep does nothing here
    await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 1, subStep: 1 })); await pg.waitForTimeout(200);
    await pg.locator('label:has(input[accept="audio/*"]) input').first().setInputFiles(path.resolve(__dirname, 'media/song.wav')); await pg.waitForFunction(() => __inst.state.project.audioName === 'song.wav' && !__inst.state.txBusy, null, { timeout: 15000 }); await pg.waitForTimeout(800);
    await pg.evaluate(() => { __inst._prepWait = 500; __inst.setState({ subStep: 2, markOn: false }); }); t.mode = 'up'; return t;
  };
  const press = async (t, ms) => { await t.pg.evaluate(() => { __inst.onRunPrep(); }); await t.pg.waitForTimeout(ms || 1000); };
  const text = (t) => t.pg.evaluate(() => document.body.innerText);
  const marks = (t) => t.pg.evaluate(() => (__inst.state.project.secMarks || []).length);
  await Promise.all([
    (async () => { const t = await open(), pg = t.pg;
      await press(t); check('✦ Prep starts the stems and asks for marks', t.posts.join() === 'stems' && await pg.locator('[data-markbar]').count() === 1, t.posts);
      check('the bar says word timing hasn’t started', /Word timing hasn’t started yet/.test(await pg.locator('[data-markbar]').innerText()), null);
      const click = async (f) => { const r = await pg.evaluate(() => { const r = __inst.overlayRef.current.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }); await pg.mouse.click(r.x + r.w * f, r.y + r.h * 0.6); await pg.waitForTimeout(200); };
      await click(0.1); check('a click on Tab 1 marks', await marks(t) === 1, await marks(t));
      for(const n of [2, 3, 4]){ await pg.evaluate(n => __inst.setState({ wfStep: n }), n); await pg.waitForTimeout(300); await click(0.3); await pg.keyboard.press('m'); check('Tab ' + n + ': clicks and M don’t mark, no bar', await marks(t) === 1 && await pg.locator('[data-markbar]').count() === 0, await marks(t)); }
      await pg.evaluate(() => __inst._askMarks()); await pg.waitForTimeout(300); check('asking for marks goes back to Tab 1', await pg.locator('[data-markbar]').count() === 1, null);
      check('no page errors', !t.errs.length, t.errs); })(),
    (async () => { const t = await open('Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:153.0) Gecko/20100101 Firefox/153.0');
      t.mode = 'mute'; await press(t, 1200); let x = await text(t); check('no answer: it says so, with the Firefox steps', /isn’t answering/.test(x) && /Device apps and services/.test(x) && !t.posts.length, null);
      check('and the button is free again', !await t.pg.evaluate(() => __inst.state.txBusy), null); })(),
    (async () => { const t = await open(); t.mode = 'busy'; await t.pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, secMarksSkip: true }), r)));
      await press(t); check('busy with another song: it says so', /still working on "x.wav"/.test(await text(t)), t.posts);
      await t.pg.evaluate(() => __inst.setState({ lpOpen: true, lpOs: 'win' })); await t.pg.evaluate(() => { __inst.onLpTest(); }); await t.pg.waitForTimeout(400); check('the connection test names the song', /working on “x.wav”/.test(await text(t)), null);
      check('Windows steps don’t need Activate.ps1', !/Activate\.ps1/.test(await text(t)), null); })(),
  ]);
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
