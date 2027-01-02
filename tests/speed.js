// The playhead and the keys stay quick on a big project (Denae, 2026-12-29: slow clicks, playhead failing).
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js'); const path = require('path');
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }), pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); let fails = 0;
  const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const sections = Array.from({ length: 80 }, (_, i) => ({ id: 's' + i, kind: i % 3 ? 'Lyrical' : 'Special', title: 'Verse 1', start: i * 1.5, end: i * 1.5 + 1.4, lyrics: 'I walk the line tonight', lane: 'top', locked: false }));
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded', '1'); } }, { ...proj, sections });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2000);
  await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.locator('label:has(input[accept="audio/*"]) input').first().setInputFiles(path.resolve(__dirname, 'media/song.wav'));
  await pg.waitForFunction(() => window.__inst && __inst._dlBuf && __inst.audio && __inst.audio.readyState >= 1, null, { timeout: 60000 }); await pg.waitForTimeout(1200);
  await pg.evaluate(() => { __inst.setState({ view: 'timeline', subTab: 'cards', wfStep: 3, subStep: 1, activePane: 'cards' }); }); await pg.waitForTimeout(500);
  const cdp = await ctx.newCDPSession(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await pg.evaluate(() => { const r = __inst.renderVals.bind(__inst); window.__rn = 0; __inst.renderVals = () => { __rn++; return r(); }; __inst.audio.currentTime = 1; __inst.onTogglePlay(); });
  await pg.waitForTimeout(400);
  const run = await pg.evaluate(() => new Promise(done => { __rn = 0; const f = [], t0 = performance.now(); let last = t0; const lp = () => { const n = performance.now(); f.push([n - last, (ph => { const r = ph.getBoundingClientRect(), q = __inst.overlayRef.current.getBoundingClientRect(); return (r.left - q.left) / q.width * 100; })(__inst.playheadRef.current), __inst.audio.currentTime / __inst.state.project.duration * 100]); last = n; if(n - t0 < 2000) requestAnimationFrame(lp); else done({ frames: f.length, renders: __rn, off: Math.max(...f.map(x => Math.abs(x[1] - x[2]))), moved: f[f.length-1][1] - f[0][1], state: __inst.state.currentTime, at: __inst.audio.currentTime }); }; requestAnimationFrame(lp); }));
  check('the playhead moves smoothly with the song (4× slower computer)', run.frames > 40 && run.moved > 0.5 && run.off < 1.5, run);
  check('playing does not redraw the page', run.renders <= 3, run);
  check('the app still knows where the song is', Math.abs(run.state - run.at) < 0.4, run);
  await pg.evaluate(() => __inst.onTogglePlay()); await pg.waitForTimeout(600);
  const one = await pg.evaluate(() => new Promise(done => { const t = performance.now(); __inst.setState({}, () => done(performance.now() - t)); }));
  check('one redraw of 80 cards stays under 300 ms on that computer', one < 300, one); console.log('     redraw ' + Math.round(one) + ' ms');
  // ▶ ❚❚ in one go: it stays stopped (play() rejects, and the fallback player must not start)
  await pg.evaluate(() => { __inst.audio.load(); __inst.onTogglePlay(); }); await pg.evaluate(() => { if(!__inst.audio.paused) __inst.onTogglePlay(); }); await pg.waitForTimeout(800);
  const q = await pg.evaluate(() => ({ playing: __inst.state.playing, paused: __inst.audio.paused, ws: !!__inst._ws })); check('a quick ▶ ❚❚ stays stopped', !q.playing && q.paused && !q.ws, q);
  // two SPACE presses 600 ms apart that a busy page only gets to afterwards are not a double-tap
  const d = await pg.evaluate(() => { let dbl = 0, tap = 0; const a = __inst._doubleSpace, c = __inst.onTogglePlay; __inst._doubleSpace = () => dbl++; __inst.onTogglePlay = () => tap++; __inst._lastSpace = 0; __inst._dblAt = 0;
    const ev = (at) => { const e = new KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true }); Object.defineProperty(e, 'timeStamp', { value: at }); return e; }; const t = performance.now(); document.body.dispatchEvent(ev(t - 700)); document.body.dispatchEvent(ev(t - 100)); const slow = { dbl, tap };
    dbl = tap = 0; __inst._lastSpace = 0; document.body.dispatchEvent(ev(t + 2000)); document.body.dispatchEvent(ev(t + 2150)); __inst._doubleSpace = a; __inst.onTogglePlay = c; return { slow, quick: { dbl, tap } }; });
  check('slow taps stay two taps; quick ones are a double-tap', d.slow.dbl === 0 && d.slow.tap === 2 && d.quick.dbl === 1, d);
  check('no page errors', !errs.length, errs);
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
