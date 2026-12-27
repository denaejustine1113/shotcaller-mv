// ◧ Section marks: after the lyric sheet is saved (Auto prep on) a bar asks for one start time
// per section; the marks go to the prep service, which times each section on its own lyrics.
// Prep service mocked. Also: marks follow lyric edits, order rule, skip, queue behind a busy
// prep, lyrics pasted during pass 1 survive it, older prep scripts keep the old flow.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
const shot = (n) => path.join(process.env.SHOT_DIR || '/tmp', n);
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: Number(process.env.DSF || 1) }); const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0, 60)); d.dismiss(); });
  await pg.addInitScript(() => { localStorage.setItem('sc_local_prep', '1'); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded', '1'); } }, { ...proj, meta: { ...proj.meta, lyrics: '' }, sections: [], macro: [] });
  let posts = [], features = ['sections'], up = true, hold = null;
  const head = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };
  const field = (body, n) => { const m = body.match(new RegExp('name="' + n + '"\\r\\n\\r\\n([\\s\\S]*?)\\r\\n--')); return m ? m[1] : null; };
  await pg.route('http://127.0.0.1:8766/**', async route => {
    if(!up) return route.abort();
    if(/health/.test(route.request().url())) return route.fulfill({ status: 200, contentType: 'application/json', headers: head, body: JSON.stringify({ ok: true, ...(features ? { features } : {}) }) });
    const body = (route.request().postDataBuffer() || Buffer.from('')).toString('latin1'); posts.push({ sections: field(body, 'sections'), words: field(body, 'words'), job: field(body, 'job'), lyrics: field(body, 'lyrics') });
    if(hold) await hold;
    const secs = JSON.parse(field(body, 'sections') || 'null'), lyr = field(body, 'lyrics') || '';
    const ws = field(body, 'words') === '0' ? undefined : (secs || [{ start: 1, lines: lyr ? lyr.split(/\r?\n/) : ['heard', 'words'] }]).flatMap(x => x.lines.join(' ').split(' ').map((word, i) => ({ word, start: x.start + i * 0.1, end: x.start + i * 0.1 + 0.08, score: 0.9, raw: [x.start, x.start + 0.05] })));
    await route.fulfill({ status: 200, contentType: 'application/json', headers: head, body: JSON.stringify({ job: 'song-1', ...(ws ? { words: ws, meta: { mode: secs ? 'align-sections' : lyr ? 'align' : 'transcribe', model: 'whisper-medium' } } : {}) }) });
  });
  const hook = () => pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500); await hook();
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const st = () => pg.evaluate(() => ({ on: !!__inst.state.markOn, cur: __inst.state.markCur, marks: __inst.state.project.secMarks || [], busy: !!__inst.state.txBusy, warn: __inst.state.measureWarn, modal: !!__inst.state.showLyricsModal, page: __inst.state.lyrPage, dur: __inst.state.project.duration }));
  const idle = () => pg.waitForFunction(() => !__inst.state.txBusy && !__inst._pass2Wanted, null, { timeout: 15000 });
  const sheet = '[Verse 1]\nI walk the line tonight\nHolding on\n\nstill here\n\n[Instrumental]\n\n[Chorus]\nOoh baby stay\n(count down)\n\n[Verse 2]\nOne more time';
  const setLyrics = (t) => pg.evaluate(t => new Promise(r => __inst.updateProject(p => ({ ...p, meta: { ...p.meta, lyrics: t } }), r)), t);
  const save = async () => { await pg.evaluate(() => __inst.setState({ showLyricsModal: true, lyrPage: 0 })); await pg.waitForTimeout(200); await pg.locator('button:has-text("✓ Save changes")').click(); await pg.waitForTimeout(700); };
  const upload = async () => { await pg.evaluate(() => __inst.setState({ view: 'timeline', wfStep: 1, subStep: 1 })); await pg.waitForTimeout(200); await pg.locator('label:has(input[accept="audio/*"]) input').first().setInputFiles(path.resolve(__dirname, 'media/song.wav')); await pg.waitForFunction(() => __inst.state.project.audioName === 'song.wav', null, { timeout: 15000 }); await pg.waitForTimeout(500); };
  const at = async (f) => { const w = await pg.locator('[data-markline]').count(); const bb = await pg.locator('canvas').first().boundingBox(); await pg.mouse.click(bb.x + bb.width * f, bb.y + bb.height / 2); await pg.waitForTimeout(150); return w; };

  // 1. lyrics pasted while pass 1 still runs: they survive it, and the marks are asked for
  let free; hold = new Promise(r => { free = r; });
  await upload(); for(let i = 0; i < 40 && !posts.length; i++) await pg.waitForTimeout(100); check('upload starts pass 1', posts.length === 1 && !posts[0].sections, posts);
  await setLyrics(sheet); await save();
  let s = await st();
  check('saving the sheet asks for section marks', s.on && !s.modal && s.cur === 0, s);
  check('one chip per titled section with lyrics', (await pg.locator('[data-markchip]').allInnerTexts()).map(x => x.split('\n')[0]).join('|') === 'Verse 1|Chorus|Verse 2', await pg.locator('[data-markchip]').allInnerTexts());
  check('the bar names the section and its first words', /Verse 1 starts/.test(await pg.locator('[data-marktitle]').innerText()) && /I walk the line tonight/.test(await pg.locator('[data-markbar]').innerText()), null);
  check('nothing marked: Time the words is off', await pg.locator('[data-markrun]').isDisabled(), null);

  // 2. marking
  await at(0.1); s = await st();
  check('a click marks and moves on to the next section', s.marks.length === 1 && Math.abs(s.marks[0].t - s.dur * 0.1) < s.dur * 0.01 && s.cur === 1, s);
  await at(0.05); s = await st();
  check('a section can’t start before the one above it', s.marks.length === 1 && /has to start after/.test(s.warn), s);
  await pg.evaluate(d => __inst.seek(d * 0.5), s.dur); await pg.waitForTimeout(200); await pg.keyboard.press('m'); await pg.waitForTimeout(150); s = await st();
  check('M marks at the playhead', s.marks.length === 2 && Math.abs(s.marks[1].t - s.dur * 0.5) < 0.05 && s.cur === 2, s);
  await at(0.8);
  check('a line per mark on the waveform', await pg.locator('[data-markline]').count() === 3, await pg.locator('[data-markline]').count());
  await pg.locator('[data-markchip]').nth(1).click(); await at(0.55); s = await st();
  check('click a name, then the waveform, to move its mark', s.marks.length === 3 && Math.abs(s.marks.find(m => m.blk !== 0 && m.t < s.dur * 0.7).t - s.dur * 0.55) < s.dur * 0.01, s);
  await pg.screenshot({ path: shot('section-marks.png') });

  // 3. run while pass 1 is busy → queued, then sent per section
  await pg.locator('[data-markrun]').click(); await pg.waitForTimeout(300);
  check('busy prep: the run waits its turn', posts.length === 1 && /next in line/.test((await st()).warn), posts.length);
  hold = null; free(); await pg.waitForTimeout(500); await idle(); await pg.waitForTimeout(500);
  const sent = JSON.parse((posts[1] || {}).sections || '[]');
  check('one block of lyrics per mark, trailing and backing lines included', posts.length === 2 && posts[1].job === 'song-1' && sent.map(x => x.name).join('|') === 'Verse 1|Chorus|Verse 2' && sent[0].lines.length === 3 && sent[1].lines[1] === '(count down)', posts[1]);
  check('lyrics pasted during pass 1 are kept', await pg.evaluate(() => __inst.state.project.meta.lyrics) === sheet, null);
  s = await st(); check('word timing opens the Lyric Transcription page', s.modal && s.page === 1 && !s.on, s);
  const wd = await pg.evaluate(() => { const w = __inst._alignment.words, o = __inst._prepBundle().words; return { n: w.length, raw: o[0].raw }; });
  check('words stored, untouched timing kept for the export', wd.n === 17 && wd.raw && wd.raw.length === 2, wd);

  // 4. editing the sheet: marks follow their section; only a new section is asked for
  await pg.evaluate(() => { __inst._txCloseOk = true; __inst._closeLyricsModal(); });
  const before = (await st()).marks.map(m => m.t);
  await pg.evaluate(v => __inst.onMeta({ target: { value: v, dataset: { field: 'lyrics' } }, currentTarget: { dataset: { field: 'lyrics' } } }), sheet.replace('[Verse 2]', '[Bridge]\nlet it go\n\n[Verse 2]')); await pg.waitForTimeout(200);
  s = await st(); check('marks follow their section when the sheet changes', JSON.stringify(s.marks.map(m => m.t)) === JSON.stringify(before), s.marks);
  await save(); s = await st();
  check('only the new section is asked for', s.on && s.cur === 2 && /Bridge/.test(await pg.locator('[data-marktitle]').innerText()), s);
  // unmarked section: its lyrics go with the section before it
  posts = []; await pg.locator('[data-markrun]').click(); await idle(); await pg.waitForTimeout(400);
  const s4 = JSON.parse(posts[0].sections); check('an unmarked section joins the one before it', s4.length === 3 && s4[1].lines.includes('let it go'), s4);
  await pg.evaluate(() => { __inst._txCloseOk = true; __inst._closeLyricsModal(); __inst.setState({ subStep: 2 }); }); await pg.waitForTimeout(300);

  // 5. skip = whole song, and it isn't asked again until ◧ is pressed
  await pg.locator('[data-markopen]').click(); await pg.waitForTimeout(400); posts = [];
  await pg.locator('[data-markskip]').click(); await idle(); await pg.waitForTimeout(400);
  check('Skip marks times the whole song', posts.length === 1 && !posts[0].sections && /I walk the line/.test(posts[0].lyrics), posts);
  await pg.evaluate(() => { __inst._txCloseOk = true; __inst._closeLyricsModal(); });
  await save(); check('not asked again after a skip', !(await st()).on, null); await idle();
  await pg.evaluate(() => { __inst._txCloseOk = true; __inst._closeLyricsModal(); __inst.setState({ subStep: 2 }); }); await pg.waitForTimeout(300);

  // 6. lyrics already there at upload: marks first, stems meanwhile, no word timing yet
  await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, audioName: 'other.wav', prepJob: null }), r))); posts = [];
  await upload(); for(let i = 0; i < 40 && !posts.length; i++) await pg.waitForTimeout(100); await idle(); s = await st();
  check('sheet first, then upload: marks asked at once, words not timed yet', s.on && !s.marks.length && posts.length === 1 && posts[0].words === '0', { s, posts });

  // 7. service off: marks can still be set; running explains that no JSON is needed
  up = false; await at(0.2); await pg.locator('[data-markrun]').click(); await pg.waitForTimeout(800);
  check('service off → how to start it, no file needed', /prep\.py serve/.test(await pg.evaluate(() => (__inst.state.dlg || {}).msg || '')) && /no file upload is needed/.test(await pg.evaluate(() => (__inst.state.dlg || {}).msg || '')), null);
  await pg.evaluate(() => __inst.onDlgCancel()); await idle(); up = true;

  // 8. an older prep.py doesn't know sections: old flow, with a note to update
  features = null; posts = []; await pg.evaluate(() => new Promise(r => __inst.updateProject(p => ({ ...p, secMarks: [], secMarksSkip: false, prepJob: 'song-1' }), r))); await save(); await idle(); await pg.waitForTimeout(300);
  check('older script: whole song, no marks asked, update note', posts.length === 1 && !posts[0].sections && !(await st()).on && await pg.evaluate(() => (__inst.state.dockNotes || []).some(n => n.kind === 'prepold')), posts);

  console.log('errors', errs); if(errs.length) fails++; console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails ? 1 : 0); })();
