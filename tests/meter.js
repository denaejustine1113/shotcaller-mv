// Time signature spec (Denae 2026-12-15): tempo, meter and Beat 1 detected at upload.
// Beat 1 is the first DOWNBEAT (a pickup before bar 1 doesn't shift the grid), within 30 ms.
// Fixtures are synthesized by tests/media/mkmeter.py (needs numpy).
const { chromium } = require('playwright'); const path = require('path'); const { execFileSync } = require('child_process');
const OUT = '/tmp/sc-meter';
execFileSync('python3', [path.join(__dirname, 'media/mkmeter.py'), OUT]);
const cases = [ ['k44', 120, '4/4', 1.0], ['k44pick', 120, '4/4', 2.0], ['k34', 132, '3/4', 0.955], ['k68', 210, '6/8', 0.8] ];
(async () => { const b = await chromium.launch(); let fails = 0;
  const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  for(const [f, bpm, sig, bar1] of cases){
    const pg = await b.newPage({ viewport: { width: 1600, height: 1000 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
    await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(1500);
    await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
    await pg.locator('input[type=file][accept="audio/*"]').first().setInputFiles(path.join(OUT, f + '.wav'));
    await pg.waitForFunction(() => window.__inst && __inst.state.project.audioName && !__inst.state.analyzing, null, { timeout: 30000 }).catch(() => {});
    const r = await pg.evaluate(() => ({ bpm: __inst.state.project.bpm, off: __inst.state.project.beatOffset, sig: __inst.state.project.timeSig }));
    check(f + ': tempo ' + bpm, Math.abs(r.bpm - bpm) < 0.15, r);
    check(f + ': time signature ' + sig, r.sig === sig, r);
    check(f + ': Beat 1 on the first downbeat (' + bar1 + ' s)', Math.abs(r.off - bar1) < 0.03, r);
    check(f + ': no page errors', !errs.length, errs);
    await pg.close();
  }
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
