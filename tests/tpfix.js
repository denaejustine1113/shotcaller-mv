// Transport ▶ after a card played: a leftover card player must not swallow the press,
// and a broken <audio> source falls back to the decoded song (Denae, 2026-12-17).
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const pg = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2000); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  await pg.locator('label:has(input[accept="audio/*"]) input').first().setInputFiles(path.resolve(__dirname, 'media/song.wav'));
  await pg.waitForFunction(() => window.__inst && __inst._dlBuf && __inst.audio && __inst.audio.readyState >= 1, null, { timeout: 60000 });
  await pg.evaluate(() => __inst.setState({ view: 'timeline' }));
  // a card that "finished" without telling anyone: _ws left behind, not playing
  await pg.evaluate(() => { __inst.playRange('c1', 1, 1.3); }); await pg.waitForTimeout(100);
  await pg.evaluate(() => { const w = __inst._ws; if(w){ w.src.onended = null; } __inst.setState({ playing: false }); });
  await pg.waitForTimeout(500);
  await pg.evaluate(() => { __inst._tick = __inst._tick; __inst.audio.currentTime = 5; __inst.onTogglePlay(); });
  await pg.waitForTimeout(700);
  const r1 = await pg.evaluate(() => ({ paused: __inst.audio.paused, ws: !!__inst._ws, t: __inst.audio.currentTime, playing: __inst.state.playing }));
  console.log('after ▶', JSON.stringify(r1));
  check('▶ plays the song after a card', r1.playing && (!r1.paused || (r1.ws)), r1);
  await pg.evaluate(() => __inst.onTogglePlay()); await pg.waitForTimeout(200);
  // broken <audio> source → Web Audio fallback
  await pg.evaluate(() => { __inst.audio.src = 'blob:nope'; }); await pg.waitForTimeout(500);
  await pg.evaluate(() => { __inst.onTogglePlay(); }); await pg.waitForTimeout(700);
  const r2 = await pg.evaluate(() => ({ ws: __inst._ws && __inst._ws.id, playing: __inst.state.playing, err: !!__inst.audio.error }));
  console.log('broken src', JSON.stringify(r2));
  check('broken <audio> → song plays from decoded audio', r2.ws === '__song' && r2.playing, r2);
  await pg.evaluate(() => __inst.onTogglePlay()); await pg.waitForTimeout(200);
  const r3 = await pg.evaluate(() => ({ ws: !!__inst._ws, playing: __inst.state.playing }));
  check('second press pauses it', !r3.ws && !r3.playing, r3);
  check('no page errors', !errs.length, errs);
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
