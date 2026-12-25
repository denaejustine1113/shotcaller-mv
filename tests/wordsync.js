// Micro sections follow the word timing: lines the aligner skipped don't shift later sections,
// sections drawn by hand (or locked) go onto their words, one edited word moves its section, an
// edge dragged afterwards stays until those words change. Also stems named by a prep.json:
// the bar over the waveform, picking the files, and the prep service handing them over.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path'), fs = require('fs'), os = require('os');
const shot = (n) => path.join(process.env.SHOT_DIR || '/tmp', n);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wordsync-'));
const wav = (name) => { const sr = 8000, n = sr * 60, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for(let i = 0; i < n; i++) b.writeInt16LE(Math.round(9000 * Math.sin(i / 20)), 44 + i * 2); const f = path.join(dir, name + '.wav'); fs.writeFileSync(f, b); return f; };
(async () => { const PAGE = await require('../tools/serve.js').serve(); const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: Number(process.env.DSF || 1) }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0, 60)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded', '1'); } }, proj);
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  const open = async () => { await pg.goto(PAGE); await pg.waitForTimeout(2500); await hook(); };
  await open();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };

  // "(sing it low now)" and the first "home by morning light" have no timing at all; the one
  // "light" at 34 belongs to the trailing repeat, not to the chorus 12 s earlier
  const lyrics = '[Verse 1]\nred lamps on the river\nwater moving slow\n\n[Chorus]\nring the bell again\n(sing it low now)\nhome by morning light\n\nhome by morning light\n\n[Verse 2]\nblue doors in the alley\nnobody at home';
  const W = [['red',5,5.3],['lamps',5.3,5.8],['on',5.8,6],['the',6,6.2],['river',6.2,7],['water',7.2,7.7],['moving',7.7,8.2],['slow',8.2,9.4],
    ['ring',10,10.4],['the',10.4,10.6],['bell',10.6,11.2],['again',11.2,12],['home',20,20.5],['by',20.5,20.8],['morning',20.8,22],['light',34,35],
    ['blue',36,36.4],['doors',36.4,37],['in',37,37.2],['the',37.2,37.4],['alley',37.4,38],['nobody',38.2,39],['at',39,39.2],['home',39.2,41]];
  const words = W.map(([word, start, end]) => ({ word, start, end, conf: 0.9 }));
  const micro = () => pg.evaluate(() => __inst._lyricGroups().map(g => [g.name, g.start, g.end]));
  // hand-drawn sections, off by a lot; Verse 1 locked; a lip sync card riding Verse 2
  await pg.evaluate((l) => new Promise(r => __inst.updateProject(p => ({ ...p, duration: 60, bpm: 60, beatOffset: 0, beat1Manual: true, macro: [], stemNames: [], meta: { ...p.meta, lyrics: l }, sections: [],
    lyricGroups: [{ id: 'g0', start: 4, end: 7, blk: 0, locked: true }, { id: 'g1', start: 9, end: 16, blk: 1 }, { id: 'g2', start: 32, end: 35.5, blk: 2 }, { id: 'g3', start: 37, end: 45, blk: 3 }] }), r)), lyrics);
  await pg.evaluate(w => __inst._loadAlignmentData({ words: w, meta: { mode: 'align' }, stems: { drums: 'C:\\Users\\Me\\shotcaller-prep\\MySong\\stems\\drums.wav', bass: 'C:\\Users\\Me\\shotcaller-prep\\MySong\\stems\\bass.wav' } }, 'file'), words); await pg.waitForTimeout(600);
  let m = await micro(); const at = (i) => m[i].slice(1).join();
  check('hand-drawn, locked Verse 1 → first word to last word', at(0) === '5,9.4', m);
  check('Chorus not stretched to a repeat 12 s later', m[1][1] === 10 && m[1][2] === 22 || at(1) === '10,22', m);
  check('trailing card: end from its word, start (word not timed) stays where it was drawn', at(2) === '32,35', m);
  check('Verse 2 exact although 10 lyric words before it have no timing', at(3) === '36,41', m);
  const warn = await pg.evaluate(() => __inst.state.measureWarn);
  check('says what moved and which edges the words can’t give', /4 micro sections moved/.test(warn) && /check by hand: Chorus .*last word.*Chorus .*first word/.test(warn), warn);

  // one word edited → only its section moves
  await pg.evaluate(async () => { const i = __inst._alignment.words.findIndex(w => w.word === 'slow'); __inst._setWordTime(i, 'end', 9.7); await __inst._storeAlignment(__inst._alignment); }); await pg.waitForTimeout(300);
  m = await micro(); check('editing the last word moves the section end', at(0) === '5,9.7' && at(3) === '36,41', m);
  // an edge set by hand afterwards stays when other words change, and gives way to its own
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, lyricGroups: p.lyricGroups.map(g => g.id === 'g3' ? { ...g, end: 42 } : g) }), r)));
  await pg.evaluate(async () => { __inst._setWordTime(0, 'start', 4.9); await __inst._storeAlignment(__inst._alignment); }); await pg.waitForTimeout(300);
  m = await micro(); check('a hand-set edge survives edits elsewhere', at(0) === '4.9,9.7' && at(3) === '36,42', m);
  await pg.evaluate(async () => { const w = __inst._alignment.words; __inst._setWordTime(w.length - 1, 'end', 40.5); await __inst._storeAlignment(__inst._alignment); }); await pg.waitForTimeout(300);
  m = await micro(); check('its own words changing takes it back', at(3) === '36,40.5', m);

  // Lyric Transcription page: lines under their headers, untimed words dashed
  const rows = await pg.evaluate(() => __inst._txRows().map(r => r.isHead ? '[' + r.head + ']' : r.words.map(w => w.i < 0 ? '~' + w.word : w.word).join(' ')));
  check('transcription page shows each line with its own words', rows.includes('~(sing ~it ~low ~now)') && rows.includes('home by morning ~light') && rows.includes('~home ~by ~morning light') && rows.includes('blue doors in the alley'), rows);

  // a project saved before this change (no ws) is put right when it opens
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, lyricGroups: p.lyricGroups.map(({ ws, ...g }) => g.id === 'g3' ? { ...g, start: 33, end: 38 } : g) }), r))); await pg.waitForTimeout(800);
  await open(); m = await micro(); check('an old project is corrected on open', m.length === 4 && at(3) === '36,40.5', m);
  await open(); m = await micro(); check('and stays put on the next open', m.length === 4 && at(3) === '36,40.5', m);

  // stems named by the prep.json: a bar above the waveform, on any tab, even with Auto prep off
  await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 2, measureWarn: '' })); await pg.waitForTimeout(400);
  const bar = pg.locator('[data-stemsbar]');
  check('stems bar shows with the folder', await bar.count() === 1 && /2 stems .*MySong\\stems/.test(await bar.innerText()), await bar.count());
  await pg.screenshot({ path: shot('sc-stemsbar.png') });
  await bar.locator('input[type=file]').setInputFiles([wav('drums'), wav('bass')]); await pg.waitForTimeout(1500);
  let r = await pg.evaluate(() => ({ lanes: __inst._stemView().lanes, rows: __inst.renderVals().stemRows.length }));
  check('picked files show as lanes, bar goes away', r.lanes.join() === 'drums,bass' && r.rows === 3 && await bar.count() === 0, r);
  await pg.screenshot({ path: shot('sc-stemsbar-lanes.png') });

  // Auto prep on + service running: the same file brings its stems by itself
  const asked = [];
  await pg.route('http://127.0.0.1:8766/**', route => { const u = new URL(route.request().url()), h = { 'Access-Control-Allow-Origin': '*' };
    if(u.pathname === '/pro/health') return route.fulfill({ status: 200, contentType: 'application/json', headers: h, body: '{"ok":true}' });
    asked.push(u.search); return route.fulfill({ status: 200, contentType: 'audio/wav', headers: h, body: fs.readFileSync(path.join(dir, u.searchParams.get('name') + '.wav')) }); });
  await pg.evaluate(async () => { __inst._stems = {}; await new Promise(r => __inst.updateProject(p => ({ ...p, stemNames: [], stemView: { lanes: [], off: {}, solo: null } }), r)); await new Promise(r => __inst.setState({ localPrep: true }, r)); await __inst._loadAlignmentData(JSON.parse(JSON.stringify(__inst._alignment)), 'file'); }); await pg.waitForTimeout(800);
  r = await pg.evaluate(() => ({ lanes: __inst._stemView().lanes, warn: __inst.state.measureWarn }));
  check('service hands over the stems of that folder', r.lanes.join() === 'drums,bass' && asked.some(q => /job=MySong/.test(q)) && /2 stems loaded/.test(r.warn), { r, asked });
  // the prep times the sheet again: words set by hand keep their times, the rest fill in around them
  let sent = null; const again = async (l, ws) => { sent = ws; await pg.evaluate(async (l) => { await new Promise(r => __inst.updateProject(p => ({ ...p, meta: { ...p.meta, lyrics: l } }), r)); await __inst._alignPass2(); }, l); await pg.waitForTimeout(300); return pg.evaluate(() => ({ w: __inst._alignment.words.map(w => [w.word, w.start, w.end, !!w.approved]), warn: __inst.state.measureWarn })); };
  await pg.route('http://127.0.0.1:8766/pro/transcribe', route => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ words: sent, meta: { mode: 'align' } }) }));
  await pg.evaluate(async (w) => { await __inst._storeAlignment({ words: w.map(x => ({ ...x, approved: true, edited: true })), meta: { mode: 'align' } }); }, words);
  await pg.evaluate(() => { __inst._callPrep = async () => (await fetch('http://127.0.0.1:8766/pro/transcribe', { method: 'POST' })).json(); });   // no song is loaded here, so skip the upload
  const text = lyrics.replace(/\[.*?\]/g, ' ').split(/\s+/).filter(Boolean);
  let q = await again(lyrics, text.map((word, i) => ({ word, start: 1 + i * 1.5, end: 2.3 + i * 1.5, score: 0.9 })));
  const same = W.every(([a, s, e]) => q.w.some(x => x[0] === a && x[1] === s && x[2] === e && x[3]));
  check('re-timing keeps every word set by hand', same && /Kept 24 word times/.test(q.warn), q);
  check('no word overlaps another', q.w.every((x, i) => !i || x[1] >= q.w[i-1][2] - 1e-6), q.w);
  // a fixed word keeps its slot under the new spelling; a line added gets the prep's times; a line removed goes
  q = await again(lyrics.replace('moving slow', 'movin slow').replace('nobody at home', 'nobody at home\nstay awhile').replace('red lamps on the river\n', ''), [...words.filter((_, i) => i > 4).map(w => ({ ...w, start: w.start + 0.3, end: w.end + 0.3 })), { word: 'stay', start: 42, end: 43 }, { word: 'awhile', start: 43, end: 44 }]);
  check('edited sheet: fixed word keeps its time, new line timed, removed line gone', q.w.some(x => x.join() === 'movin,7.7,8.2,true') && q.w.some(x => x.join() === 'awhile,43,44,false') && !q.w.some(x => x[0] === 'lamps'), q.w);
  // another song's words are not carried over
  q = await again('[Verse]\ncompletely different song here\nabout the ocean', 'completely different song here about the ocean'.split(' ').map((word, i) => ({ word, start: i + 1, end: i + 1.9 })));
  check('another song: nothing carried over', q.w.length === 7 && q.w.every(x => !x[3]), q.w);
  check('no page errors', !errs.length, errs);
  console.log(fails ? fails + ' failed' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0);
})();
