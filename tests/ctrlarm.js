// Section recording: Ctrl+click arms a start, holding Ctrl shades the span to the pointer
// (no button held), letting go hides it, the next click (Ctrl or not) ends the section.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
(async () => { const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0,60)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, sections: [], lyricGroups: [] }), r)));
  await pg.evaluate(() => __inst.setState({ view: 'timeline', zoom: 1 })); await pg.waitForTimeout(400);
  const ov = await pg.evaluate(() => { const r = __inst.overlayRef.current.getBoundingClientRect(); return { x: r.left, y: r.top + r.height / 2, w: r.width }; });
  const sel = () => pg.evaluate(() => { const el = __inst.selectionRef.current; return { show: el.style.display, w: parseFloat(el.style.width) || 0, l: parseFloat(el.style.left) || 0 }; });
  const n0 = await pg.evaluate(() => __inst.state.project.sections.length);
  // Ctrl+click at 20% → armed
  await pg.mouse.move(ov.x + ov.w * 0.2, ov.y); await pg.keyboard.down('Control'); await pg.mouse.down(); await pg.mouse.up(); await pg.keyboard.up('Control');
  check('Ctrl+click arms', await pg.evaluate(() => __inst.state.pendingStart != null), null);
  await pg.mouse.move(ov.x + ov.w * 0.4, ov.y, { steps: 4 });
  check('no shade while Ctrl is up', (await sel()).show === 'none', await sel());
  await pg.keyboard.down('Control'); await pg.waitForTimeout(50);
  let s = await sel();
  check('pressing Ctrl shows the span to the pointer', s.show === 'block' && Math.abs(s.l - 20) < 1.5 && Math.abs(s.w - 20) < 1.5, s);
  await pg.mouse.move(ov.x + ov.w * 0.5, ov.y, { steps: 4 }); s = await sel();
  check('span follows the pointer while Ctrl is held', Math.abs(s.w - 30) < 1.5, s);
  await pg.keyboard.up('Control'); await pg.waitForTimeout(50);
  check('letting go of Ctrl hides it, still armed', (await sel()).show === 'none' && await pg.evaluate(() => __inst.state.pendingStart != null), await sel());
  // Ctrl held + click ends the section (doesn't re-arm)
  await pg.keyboard.down('Control'); await pg.mouse.down(); await pg.mouse.up(); await pg.keyboard.up('Control'); await pg.waitForTimeout(400);
  const r = await pg.evaluate(() => ({ armed: __inst.state.pendingStart, n: __inst.state.project.sections.length, d: __inst.state.project.duration, s: __inst.state.project.sections.map(x => [x.start, x.end]) }));
  check('Ctrl+click while armed ends the section', r.armed == null && r.n === n0 + 1, r);
  const c = r.s[r.s.length - 1];
  check('section spans 20% → 50%', Math.abs(c[0] / r.d - 0.2) < 0.015 && Math.abs(c[1] / r.d - 0.5) < 0.015, c);
  check('shade gone after ending', (await sel()).show === 'none', await sel());
  // plain click still ends; Esc cancels
  await pg.mouse.move(ov.x + ov.w * 0.6, ov.y); await pg.keyboard.down('Control'); await pg.mouse.down(); await pg.mouse.up(); await pg.keyboard.up('Control');
  await pg.mouse.move(ov.x + ov.w * 0.7, ov.y); await pg.mouse.down(); await pg.mouse.up(); await pg.waitForTimeout(300);
  check('plain click ends an armed section', await pg.evaluate(() => __inst.state.project.sections.length) === n0 + 2, null);
  await pg.mouse.move(ov.x + ov.w * 0.75, ov.y); await pg.keyboard.down('Control'); await pg.mouse.down(); await pg.mouse.up();
  await pg.keyboard.press('Escape'); await pg.keyboard.up('Control'); await pg.mouse.move(ov.x + ov.w * 0.8, ov.y); await pg.keyboard.down('Control'); await pg.waitForTimeout(50);
  check('Esc cancels, Ctrl no longer shades', await pg.evaluate(() => __inst.state.pendingStart == null) && (await sel()).show === 'none', await sel());
  await pg.keyboard.up('Control');
  check('no page errors', !errs.length, errs);
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
