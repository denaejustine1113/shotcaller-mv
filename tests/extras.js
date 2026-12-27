// Lyrics in ( ) are sung lines, not headers; sung words that aren't on the sheet (extra: true from
// prep.py) show in amber on the Lyric Transcription page with ＋ Add to sheet / ✕ Not a lyric, never
// shift the pairing of sheet words; the page says whose times it shows and can show the new run.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
const shot = (n) => path.join(process.env.SHOT_DIR || '/tmp', n);
(async () => { const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: Number(process.env.DSF || 1) })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0, 60)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded', '1'); } }, { ...proj, meta: { ...proj.meta, lyrics: '' }, sections: [], macro: [], lyricGroups: [] });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500);
  await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };

  // 1. ( ) lines
  const hd = await pg.evaluate(() => ['(count down till I see you)', '(right now)', '(Chorus)', '(Verse 2)', '[Chorus]', "(don't break my heart)"].map(t => !!__inst.headerType(t)));
  check('a line in ( ) is a lyric unless it names a section', JSON.stringify(hd) === '[false,false,true,true,true,false]', hd);
  const sheet = '[Chorus]\nCount down till I see you\nThis weekend (right now)\n(count down till I see you)\nMy heart keeps the time\n\n[Verse 2]\nOne more time';
  await pg.evaluate(t => new Promise(r => __inst.updateProject(p => ({ ...p, duration: 60, meta: { ...p.meta, lyrics: t } }), r)), sheet);
  check('the ( ) line is on the sheet as a sung line', await pg.evaluate(() => __inst.parseLyrics(__inst.state.project.meta.lyrics)[0].lines.length) === 4, null);

  // 2. a run with a phrase that isn't on the sheet, between two lines
  const W = (txt, t0, o) => txt.split(' ').map((word, i) => ({ word, start: t0 + i * 0.3, end: t0 + i * 0.3 + 0.25, score: 0.9, ...(o || {}) }));
  const words = [...W('Count down till I see you', 1), ...W('This weekend (right now)', 3), ...W('(count down till I see you)', 5), ...W('Count down', 7, { extra: true }), ...W('My heart keeps the time', 9), ...W('One more time', 12)];
  await pg.evaluate(async w => { await __inst._storeAlignment({ words: w, meta: { model: 'whisper-medium', ran_at: Date.UTC(2026, 11, 25, 18) } }); __inst._openTxPage(__inst._alignment); }, words);
  await pg.waitForTimeout(400);
  const M = await pg.evaluate(() => { const m = __inst._lyricMatch(); return { miss: m.at.filter(x => x < 0).length, extraPaired: m.at.some(i => __inst._alignment.words[i].extra) }; });
  check('every sheet word pairs, and never with an extra word', M.miss === 0 && !M.extraPaired, M);
  check('extra words are not shaky and stay out of card lyrics', await pg.evaluate(() => !/shaky/.test(__inst.state.alignInfo) && __inst._timeline.words.length === 24), null);
  check('the page shows them in their own amber row with Add and Not a lyric', await pg.locator('[data-extrahead]').count() === 1 && /SUNG, BUT NOT ON YOUR SHEET/.test(await pg.locator('[data-extrahead]').innerText()), null);
  const rows = await pg.evaluate(() => __inst._txRows().map(r => (r.isExtra ? '+' : '') + r.words.map(w => w.word).join(' ')));
  check('the row sits where it is sung, between its lines', rows.indexOf('+Count down') === rows.indexOf('(count down till I see you)') + 1 && rows[rows.indexOf('+Count down') + 1] === 'My heart keeps the time', rows);
  check('the note counts them', /2 not on your sheet/.test(await pg.evaluate(() => __inst._txVals().txNote)), await pg.evaluate(() => __inst._txVals().txNote));
  check('says whose times these are', /^All times are from Whisper medium, run /.test(await pg.locator('[data-txsource]').innerText()), await pg.locator('[data-txsource]').innerText());
  await pg.screenshot({ path: shot('extras.png') });

  // 3. ＋ Add to sheet
  await pg.locator('[data-extraadd]').click(); await pg.waitForTimeout(400);
  const lyr = await pg.evaluate(() => __inst.state.project.meta.lyrics);
  check('Add puts the phrase on the sheet as its own line, where it is sung', lyr === sheet.replace('(count down till I see you)\n', '(count down till I see you)\nCount down\n'), lyr);
  check('…and its words become sheet words', await pg.evaluate(() => { const m = __inst._lyricMatch(); return !__inst._alignment.words.some(w => w.extra) && m.at.filter(x => x < 0).length === 0 && m.tokens.length === 26; }), null);

  // 4. inside a line
  const w2 = [...W('Count down till I see you', 1), ...W('oh yeah', 2.9, { extra: true }), ...W('This weekend (right now)', 3.6), ...W('(count down till I see you)', 5), ...W('Count down', 7), ...W('My heart keeps the time', 9), ...W('One more time', 12)];
  await pg.evaluate(async w => { await __inst._storeAlignment({ words: w, meta: { model: 'whisper-medium' } }); __inst.setState({ wordTick: 1 }); }, w2); await pg.waitForTimeout(300);
  await pg.locator('[data-extraadd]').click(); await pg.waitForTimeout(300);
  check('a phrase at a line break goes on the nearer line', /\noh yeah\nThis weekend|you oh yeah\n|\nThis weekend/.test(await pg.evaluate(() => __inst.state.project.meta.lyrics)), await pg.evaluate(() => __inst.state.project.meta.lyrics));

  // 5. ✕ Not a lyric, and a later run doesn't bring it back
  await pg.evaluate(t => new Promise(r => __inst.updateProject(p => ({ ...p, meta: { ...p.meta, lyrics: t } }), r)), sheet);
  await pg.evaluate(async w => { await __inst._storeAlignment({ words: w.map(x => ({ ...x })), meta: { model: 'whisper-medium' } }); __inst.setState({ wordTick: 2 }); }, words); await pg.waitForTimeout(300);
  await pg.locator('[data-extradrop]').click(); await pg.waitForTimeout(300);
  check('Not a lyric takes it off', await pg.evaluate(() => __inst._alignment.words.length === 24 && (__inst.state.project.extraNo || []).length === 2), null);
  // a word timed by hand, then a new run: the hand time stays, the dismissed phrase stays away, a new one shows
  await pg.evaluate(() => { const w = __inst._alignment.words[0]; w.start = 0.9; w.edited = true; w.approved = true; });
  const again = await pg.evaluate(w => { const d = __inst._keepHandWords({ words: [...w, { word: 'hey', start: 11.2, end: 11.5, score: 0.9, extra: true }], meta: { model: 'whisper-medium', ran_at: Date.now() } }); return { n: d.words.length, first: d.words[0].start, back: d.words.some(x => x.extra && /count/i.test(x.word)), hey: d.words.some(x => x.word === 'hey' && x.extra), fresh: (d.fresh || []).length }; }, words);
  check('a new run keeps your times, leaves out what you dismissed, adds what is new', again.first === 0.9 && !again.back && again.hey && again.fresh, again);
  await pg.evaluate(async w => { await __inst._storeAlignment(__inst._keepHandWords({ words: w, meta: { model: 'whisper-medium', ran_at: Date.now() } })); __inst.setState({ wordTick: 3 }); }, words); await pg.waitForTimeout(300);
  check('the page says which times are yours', /^1 time is yours \(green\) · 23 from Whisper medium/.test(await pg.locator('[data-txsource]').innerText()), await pg.locator('[data-txsource]').innerText());
  await pg.locator('[data-txpeek]').click(); await pg.waitForTimeout(300);
  const peek = await pg.evaluate(() => ({ src: document.querySelector('[data-txsource]').innerText, first: __inst._txRows()[1].words[0].t }));
  check('See the new Whisper times shows the run without your fixes', /Showing the new Whisper times/.test(peek.src) && peek.first === '00:01:000', peek);
  await pg.locator('[data-txpeek]').click(); await pg.waitForTimeout(200);
  check('…and back', await pg.evaluate(() => __inst._txRows()[1].words[0].t) === '00:00:900', null);

  // 6. a prep script without the extras feature is asked to update
  await pg.route('http://127.0.0.1:8766/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ ok: true, features: ['sections'] }) }));
  await pg.evaluate(() => __inst._prepCanMark()); await pg.waitForTimeout(200);
  check('a script that can’t find extra words is asked to update', await pg.evaluate(() => (__inst.state.dockNotes || []).some(n => n.kind === 'prepold')), null);
  check('no page errors', !errs.length, errs);
  console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0); })();
