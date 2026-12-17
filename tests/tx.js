// Lyric Transcription page: words under the sheet's headers, shaky words red, word popup
// (play, nudge sooner / later with click = 1 ms and hold = half real time, approve),
// close guard while shaky words remain, Beat 1 rule, and pass 2 on lyric save (mocked).
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
const shot = (n) => path.join(process.env.SHOT_DIR || '/tmp', n);
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: Number(process.env.DSF || 1) }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0,60)); d.dismiss(); });
  await pg.addInitScript(() => { localStorage.setItem('sc_local_prep', '1'); });   // Auto prep (local) on: these tests cover the prep service
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };

  const lyrics = '[Verse 1]\nI walk the line tonight\nHolding on\n\n[Chorus]\nOoh baby stay';
  const words = [['I',9,9.2],['walk',9.25,9.6],['the',9.65,9.8],['line',9.85,10.3],['tonight',10.4,11.2],['Holding',12,12.5],['on',12.55,12.9],['Ooh',41,41.6],['baby',41.7,42.2],['stay',42.3,43]]
    .map(([word, start, end], i) => ({ word, start, end, conf: i === 8 ? 0.22 : 0.93 }));
  await pg.evaluate(([l, w]) => new Promise(r => __inst.updateProject(p => ({ ...p, meta: { ...p.meta, lyrics: l } }), () => __inst._storeAlignment({ words: w, meta: { mode: 'align', model: 'whisper-small' } }).then(r, r))), [lyrics, words]);
  console.log('seeded');

  await pg.evaluate(() => __inst.setState({ showLyricsModal: true, flashTxPage: true })); await pg.waitForTimeout(400);
  const arrow = pg.locator('button:has-text("Lyric Transcription -->")');
  check('arrow on the lyric sheet', await arrow.count() === 1, null);
  check('arrow flashes', /mvpblinkwave/.test(await arrow.getAttribute('style')), null);
  check('lyric textarea still fills the sheet', await pg.evaluate(() => Math.max(...[...document.querySelectorAll('textarea[data-field="lyrics"]')].map(t => t.offsetHeight)) > 200), null);
  await pg.screenshot({ path: shot('sc-tx-sheet.png') });
  await arrow.click(); await pg.waitForTimeout(400);
  const heads = await pg.locator('div:text-matches("^\\\\[(Verse 1|Chorus)\\\\]$")').allInnerTexts();
  check('section headers on the transcription page', heads.join('|').toLowerCase() === '[verse 1]|[chorus]', heads);
  const chips = pg.locator('button[data-i][title*="→"]');
  check('every word is a chip', await chips.count() === 10, await chips.count());
  const red = await pg.locator('button[data-i="8"][title*="→"]').getAttribute('style');
  check('shaky word in red', /255, 51, 102/.test(red), red);
  await pg.screenshot({ path: shot('sc-tx-page.png') });

  // popup for the shaky word
  await pg.locator('button[data-i="8"][title*="→"]').click(); await pg.waitForTimeout(300);
  check('popup shows times + duration', await pg.locator('text=00:41:700 → 00:42:200  ·  500 ms').count() === 1, await pg.evaluate(() => __inst.renderVals().wordTimes));
  await pg.screenshot({ path: shot('sc-tx-popup.png') });
  const later = pg.locator('button:has-text("Nudge later")'), sooner = pg.locator('button:has-text("Nudge sooner")');
  await later.click(); await pg.waitForTimeout(150);
  let w = await pg.evaluate(() => __inst._alignment.words[8]);
  check('click = 1 ms later, whole word moves', w.start === 41.701 && w.end === 42.201, w);
  await sooner.click(); await sooner.click(); await pg.waitForTimeout(150);
  w = await pg.evaluate(() => __inst._alignment.words[8]);
  check('two clicks = 2 ms sooner', w.start === 41.699 && w.end === 42.199, w);
  // hold for ~1.35 s on "tonight" (room to move) → 350 ms pause then ~500 ms at half speed
  await pg.locator('button[data-i="4"][title*="→"]').click(); await pg.waitForTimeout(200);
  const bb = await later.boundingBox();
  await pg.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await pg.mouse.down(); await pg.waitForTimeout(1350); await pg.mouse.up(); await pg.waitForTimeout(100);
  w = await pg.evaluate(() => __inst._alignment.words[4]);
  const moved = Math.round((w.start - 10.4) * 1000);
  check('hold nudges at half real time (~500 ms for 1 s held)', moved > 380 && moved < 560 && Math.round((w.end - w.start) * 1000) === 800, { moved, w });
  await pg.locator('button[data-i="8"][title*="→"]').click(); await pg.waitForTimeout(200);
  // neighbours never move; a nudge stops 1 ms short of the next word
  for(let k = 0; k < 3; k++){ await later.click(); }
  const nb = await pg.evaluate(() => [__inst._alignment.words[7], __inst._alignment.words[9]]);
  check('neighbours untouched', nb[0].start === 41 && nb[0].end === 41.6 && nb[1].start === 42.3 && nb[1].end === 43, nb);
  await pg.evaluate(() => { for(let k = 0; k < 400; k++) __inst._nudgeWord(8, 5); });
  w = await pg.evaluate(() => __inst._alignment.words[8]);
  check('stops 1 ms before the next word', w.end === 42.299, w);
  check('nudged word no longer red', !/255, 51, 102/.test(await pg.locator('button[data-i="8"][title*="→"]').getAttribute('style')), null);

  // close guard: make another word shaky, try to close
  await pg.evaluate(() => { __inst._alignment.words[2].conf = 0.1; __inst._storeAlignment(__inst._alignment); __inst.setState({ lyrPage: 0, wordEdit: null }); }); await pg.waitForTimeout(200);
  const pc = pg.evaluate(() => __inst.onCloseLyricsModal()); await pg.waitForTimeout(400);
  check('closing with shaky words → popup', /Shaky.*words exist \(1\)/.test(await pg.evaluate(() => (__inst.state.dlg || {}).msg || '')), null);
  await pg.screenshot({ path: shot('sc-tx-guard.png') });
  await pg.evaluate(() => __inst.onDlgOk()); await pc; await pg.waitForTimeout(200);
  check('OK opens the transcription page', await pg.evaluate(() => __inst.state.showLyricsModal && __inst.state.lyrPage === 1), null);
  await pg.locator('button[data-i="2"][title*="→"]').click(); await pg.locator('button:has-text("✓ Approve")').click(); await pg.waitForTimeout(200);
  await pg.evaluate(() => __inst.onCloseLyricsModal()); await pg.waitForTimeout(300);
  check('all checked → closes without asking', await pg.evaluate(() => !__inst.state.showLyricsModal && !__inst.state.dlg), null);

  // Beat 1 rule: the prep sets it at first; after a manual set it never moves it
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, bpm: 118, beatOffset: 0.3, beat1Manual: false }), r)));
  await pg.evaluate(() => __inst._applyGrid({ bpm: 120, beat_offset: 0.84 }));
  check('prep sets the initial Beat 1 without asking', await pg.evaluate(() => __inst.state.project.beatOffset === 0.84 && __inst.state.project.bpm === 120 && !__inst.state.dlg), null);
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, beatOffset: 1.5, beat1Manual: true }), r)));
  await pg.evaluate(() => __inst._applyGrid({ bpm: 96, beat_offset: 0.2 }));
  check('manual Beat 1 wins', await pg.evaluate(() => __inst.state.project.beatOffset === 1.5 && __inst.state.project.bpm === 120), null);

  // saving the lyric sheet runs pass 2 (prep job re-used) and points at the transcription page
  let posted = null;
  await pg.route('http://127.0.0.1:8766/**', async route => { posted = route.request().postData() || ''; await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ job: 'song-1', words: words.map(x => ({ ...x, score: 0.95 })), meta: { mode: 'align', model: 'whisper-small' } }) }); });
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, prepJob: 'song-1' }), r)));
  await pg.locator('label:has(input[accept="audio/*"]) input').first().setInputFiles(path.resolve(__dirname, 'media/song.wav')).catch(() => {});
  await pg.waitForTimeout(2500);
  // uploading started pass 1 automatically (mocked) — wait for it, then save the sheet
  await pg.waitForFunction(() => !__inst.state.txBusy, null, { timeout: 15000 }).catch(() => {});
  check('upload starts the prep on its own', posted !== null, null);
  posted = null;
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, prepJob: 'song-1', meta: { ...p.meta, lyrics: '[Verse 1]\nI walk the line tonight\nHolding on\n\n[Chorus]\nOoh baby stay' } }), r)));
  await pg.evaluate(() => __inst.setState({ showLyricsModal: true, lyrPage: 0 })); await pg.waitForTimeout(300);
  await pg.locator('button:has-text("✓ Save changes")').click(); await pg.waitForTimeout(2000);
  check('pass 2 re-uses the stems (job) and skips the grid', posted && /name="job"\r\n\r\nsong-1/.test(posted) && /name="grid"\r\n\r\n0/.test(posted), posted && posted.slice(-400));
  check('sheet stays open, arrow flashing', await pg.evaluate(() => __inst.state.showLyricsModal && __inst.state.flashTxPage), null);

  console.log('errors', errs); console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0); })();
