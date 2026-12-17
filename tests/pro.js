// ★ Pro paywall: 3 free songs (same song never takes a second slot), 4th export opens the Pro window,
// key activation (licence API mocked), checkout return claims the key, Get Pro greyed until /api/config says so.
// Needs an http origin: serves dist/ itself on a free port.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const http = require('http'); const fs = require('fs'); const path = require('path');
const DIST = path.resolve(__dirname, '../dist');
const srv = http.createServer((q, r) => { const f = path.join(DIST, decodeURIComponent(q.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if(e){ r.writeHead(404); r.end(); return; } r.writeHead(200); r.end(b); }); });
(async () => { await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1500, height: 950 }, acceptDownloads: true }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0, 60)); d.dismiss(); });
  let checkoutOn = false; const acts = [];
  await pg.route('**/api/config', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ checkout: checkoutOn }) }));
  await pg.route('**/api/license/*', async r => { const body = JSON.parse(r.request().postData() || '{}'); const act = r.request().url().split('/').pop(); acts.push(act);
    const ok = /^SCM-sub_[A-Za-z0-9]+-[0-9A-F]{16}$/.test(body.key || '');
    await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(act === 'deactivate' ? { ok: true } : (ok ? { valid: true } : { valid: false, error: 'That key wasn’t accepted.' })) }); });
  await pg.route('**/api/license?session_id=*', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ key: 'SCM-sub_ABCdef123456-0123456789ABCDEF' }) }));
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify({ ...p, genRules: { types: {} } })); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto(base + '/'); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const song = (n) => pg.evaluate(n => new Promise(r => __inst.updateProject(p => ({ ...p, audioName: 'song' + n + '.wav', duration: 100 + n }), r)), n);
  const exportPdf = async () => { const before = await pg.evaluate(() => JSON.parse(localStorage.getItem('sc_free_v1') || '{"songs":{}}')); await pg.evaluate(() => __inst.onExport()); await pg.waitForTimeout(700); return before; };
  const modalOpen = async () => (await pg.locator('[data-promodal]').count()) === 1;

  check('Get Pro button in the header', (await pg.locator('[data-probtn]').innerText()).includes('Get Pro'), null);
  for(const n of [1, 2, 3]){ await song(n); await exportPdf(); }
  check('3 songs export freely', !(await modalOpen()) && (await pg.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('sc_free_v1')).songs).length)) === 3, null);
  await song(2); await exportPdf();
  check('same song again does not take a slot', !(await modalOpen()), null);
  await song(4); await exportPdf();
  check('4th song opens the Pro window', await modalOpen(), null);
  check('limit message shown', (await pg.locator('[data-promodal]').innerText()).includes('Free includes 3 songs'), null);
  check('Get Pro greyed while checkout is off', (await pg.locator('[data-promodal]').innerText()).includes('Checkout opens soon'), null);
  check('4th song not recorded', (await pg.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('sc_free_v1')).songs).length)) === 3, null);
  await pg.locator('[data-prokey]').fill('SCM-nope'); await pg.locator('[data-promodal] button:has-text("Activate")').click(); await pg.waitForTimeout(400);
  check('bad key refused', (await pg.locator('[data-promodal]').innerText()).includes('wasn’t accepted'), null);
  await pg.locator('[data-prokey]').fill('SCM-sub_ABCdef123456-0123456789ABCDEF'); await pg.locator('[data-promodal] button:has-text("Activate")').click(); await pg.waitForTimeout(400);
  check('good key → Pro on', await pg.evaluate(() => __inst.state.pro) === true && (await pg.locator('[data-probtn]').innerText()).includes('★ Pro'), null);
  await pg.locator('[data-promodal] button:has-text("✕ Close")').click();
  await exportPdf();
  check('Pro exports a 4th song', !(await modalOpen()), null);
  await pg.screenshot({ path: path.join(process.env.SHOT_DIR || '/tmp', 'sc-pro-header.png'), clip: { x: 0, y: 0, width: 1500, height: 120 } });
  await pg.locator('[data-probtn]').click(); await pg.locator('[data-promodal] button:has-text("Remove key")').click(); await pg.waitForTimeout(300);
  check('remove key → free again', await pg.evaluate(() => __inst.state.pro) === false && acts.includes('deactivate'), acts);
  await pg.locator('[data-promodal] button:has-text("✕ Close")').click();
  // back from Stripe Checkout: the key is fetched, activated and shown
  checkoutOn = true;
  await pg.goto(base + '/?checkout=cs_test_123'); await pg.waitForTimeout(3000); await hook();
  check('checkout return activates Pro and shows the key', await pg.evaluate(() => __inst.state.pro) === true && (await pg.locator('[data-promodal]').innerText()).includes('SCM-sub_ABCdef123456'), null);
  check('checkout id removed from the address', !pg.url().includes('checkout='), pg.url());
  await pg.locator('[data-promodal]').screenshot({ path: path.join(process.env.SHOT_DIR || '/tmp', 'sc-pro-thanks.png') });
  await pg.evaluate(() => { localStorage.removeItem('sc_license_v1'); }); await pg.reload(); await pg.waitForTimeout(2500); await hook();
  await pg.evaluate(() => __inst.onProOpen()); await pg.waitForTimeout(300);
  check('Get Pro live when checkout is on', !(await pg.locator('[data-promodal]').innerText()).includes('Checkout opens soon'), null);
  await pg.locator('[data-promodal]').screenshot({ path: path.join(process.env.SHOT_DIR || '/tmp', 'sc-pro-window.png') });
  check('no page errors', errs.length === 0, errs);
  await b.close(); srv.close(); console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
})();
