// Word frame editor (Lyric Transcription page): zoomed ms timeline with at least 200 ms either
// side, frame dragged / resized without touching the neighbours, ⊞ Auto frame, and slowed
// playback that keeps the pitch and only uses the audio inside the frame.
const { chromium } = require('playwright'); const { proj } = require('../tools/shots.js');
const path = require('path');
const shot = (n) => path.join(process.env.SHOT_DIR || '/tmp', n);
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const pg = await (await b.newContext({ viewport: { width: 1440, height: 860 }, deviceScaleFactor: Number(process.env.DSF || 1) })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => { errs.push('DIALOG ' + d.message().slice(0,60)); d.dismiss(); });
  await pg.addInitScript(p => { if(!localStorage.getItem('seeded')){ localStorage.setItem('mvp_project_v2', JSON.stringify(p)); localStorage.setItem('seeded','1'); }
    window.__played = []; const st = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function(...a){ __played.push({ pcm: this.buffer.getChannelData(0), sr: this.buffer.sampleRate, args: a }); return st.apply(this, a); }; }, proj);
  await pg.goto('file://' + path.resolve(__dirname, '../dist/index.html')); await pg.waitForTimeout(2500);
  await pg.evaluate(() => { for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue; let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ window.__inst = sn.logic; return; } f = f.return; } } });
  let fails = 0; const check = (name, ok, got) => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ' → ' + JSON.stringify(got))); if(!ok) fails++; };
  const near = (a, b, tol) => Math.abs(a - b) <= tol;

  // a "song" where each word is its own tone, with a voice-like swell
  const words = [['I',9,9.2],['walk',9.25,9.6],['the',9.65,9.8],['line',9.85,10.3],['tonight',10.4,11.2]].map(([word, start, end], i) => ({ word, start, end, conf: i === 2 ? 0.2 : 0.9 }));
  await pg.evaluate(async (w) => {
    const sr = 44100, buf = new AudioBuffer({ length: sr * 14, sampleRate: sr, numberOfChannels: 1 }), x = buf.getChannelData(0), hz = [180, 220, 300, 260, 200];
    w.forEach((q, i) => { for(let j = Math.round(q.start * sr); j < q.end * sr; j++){ const t = j / sr, u = (t - q.start) / (q.end - q.start); x[j] = 0.6 * Math.sin(2 * Math.PI * hz[i] * t) * (0.4 + 0.6 * Math.sin(Math.PI * u)); } });
    __inst._dlBuf = buf;
    await new Promise(r => __inst.updateProject(p => ({ ...p, duration: 14, meta: { ...p.meta, lyrics: '[Verse 1]\nI walk the line tonight' } }), r));
    await __inst._storeAlignment({ words: w, meta: { mode: 'align', model: 'whisper-small' } });
    __inst.setState({ showLyricsModal: true, lyrPage: 1 });
  }, words);
  await pg.waitForTimeout(400);
  const W = (i) => pg.evaluate(i => ({ ...__inst._alignment.words[i] }), i), view = () => pg.evaluate(() => ({ v0: __inst._wf.v0, v1: __inst._wf.v1 }));
  const pick = async (i) => { await pg.locator('button[data-i="' + i + '"][title*="→"]').click(); await pg.waitForTimeout(250); };
  const box = pg.locator('[data-wfbox]'), part = (k) => pg.locator('[data-wf="' + k + '"]');
  const pxPerMs = async () => { const v = await view(); return (await box.boundingBox()).width / ((v.v1 - v.v0) * 1000); };
  const drag = async (k, ms, out) => { const r = await part(k).boundingBox(), y = r.y + r.height / 2, x = r.x + r.width / 2; const d = ms * await pxPerMs(); await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + d / 2, y, { steps: 3 }); await pg.mouse.move(x + d, out ? 850 : y, { steps: 3 }); await pg.mouse.up(); await pg.waitForTimeout(200); };

  // several words at once is the default (Denae 2026-12-23): one word alone can't be understood
  await pick(2); let v = await view(), w = await W(2);
  const shown = () => pg.locator('[data-wfw]').allInnerTexts();
  check('3 words by default, picked one in the middle', (await shown()).join(' ') === 'walk the line' && v.v0 <= 9.05 && v.v1 >= 10.5, { s: await shown(), v });
  await pg.screenshot({ path: shot('sc-wordframe-3.png') });
  await pg.evaluate(() => { __played.length = 0; }); await pg.keyboard.press('Space'); await pg.waitForTimeout(450);
  check('Space plays all the words shown, ¾ speed by default', await pg.evaluate(() => __inst._wfP && __inst._wfP.mode === 'view' && __inst._wfP.rate === 0.75), null);
  await pg.waitForTimeout(250);
  check('the word being heard lights up', (await pg.evaluate(() => { const t = __inst._wfP.at, q = [...document.querySelectorAll('[data-wfw]')].filter(e => e.style.textShadow).map(e => __inst._alignment.words[+e.dataset.wfw]); return q.length <= 1 && q.every(x => t >= x.start - 0.05 && t <= x.end + 0.05) && t > 9.25; })), null);
  await pg.keyboard.press('Space'); await pg.waitForTimeout(100);
  const v3 = v; await pg.locator('[data-wfwords] [data-i="3"]').click(); await pg.waitForTimeout(200); v = await view();
  check('clicking another word frames it, the view stays put', await pg.evaluate(() => __inst.state.wordEdit) === 3 && v.v0 === v3.v0 && v.v1 === v3.v1 && await pg.locator('[data-wflab]').innerText() === '450 ms', v);
  await pg.locator('[data-wfcount][data-v="5"]').click(); await pg.waitForTimeout(150);
  check('5 words', (await shown()).join(' ') === 'walk the line tonight', await shown());
  await pg.locator('[data-wfcount][data-v="1"]').click(); await pg.waitForTimeout(150); await pg.locator('[data-wfspeed][data-v="0.25"]').click();
  await pick(2);
  v = await view(); w = await W(2);
  check('word shows as the picture', await pg.locator('[data-wfword]').innerText() === 'the', null);
  check('at least 200 ms either side', w.start - v.v0 >= 0.2 && v.v1 - w.end >= 0.2, v);
  const fr = await part('move').boundingBox(), bx = await box.boundingBox();
  check('auto-framed on the estimate', near((fr.x - bx.x) / bx.width * (v.v1 - v.v0) + v.v0, 9.65, 0.004) && near(fr.width / bx.width * (v.v1 - v.v0), 0.15, 0.004) && await pg.locator('[data-wflab]').innerText() === '150 ms', { fr, bx });
  check('neighbours shown on the timeline', (await pg.locator('[data-wfwords] > div').allInnerTexts()).join(' ') === 'walk line', null);
  await pg.screenshot({ path: shot('sc-wordframe.png') });

  await drag('move', 30); w = await W(2);
  check('dragging the frame moves the word, same length', near(w.start, 9.68, 0.003) && near(w.end - w.start, 0.15, 0.0015), w);
  check('boxes follow', await pg.locator('input[data-wtime="start"]').inputValue() === await pg.evaluate(() => __inst.renderVals().wordStart), null);
  await drag('move', 200); w = await W(2);
  check('the frame stops 1 ms short of the next word and says why', near(w.end, 9.849, 0.0005) && /line/.test(await pg.locator('[data-wtnote]').innerText()) && (await W(3)).start === 9.85, w);
  await drag('l', -40); w = await W(2);
  check('dragging a side resizes', near(w.start, 9.659, 0.003) && near(w.end, 9.849, 0.0005), w);
  await drag('r', -60, true); w = await W(2);
  check('letting go outside the window keeps it open', near(w.end, 9.789, 0.003) && await pg.evaluate(() => __inst.state.showLyricsModal && !__inst.state.dlg), w);
  check('saved', await pg.evaluate(async () => { const r = await new Promise(res => { const o = indexedDB.open('mvp_db', 1); o.onsuccess = () => { const q = o.result.transaction('audio').objectStore('audio').get('alignment'); q.onsuccess = () => res(q.result); }; }); return JSON.parse(await r.text()).words[2].end === __inst._alignment.words[2].end; }), null);
  await pg.locator('[data-wfauto]').click(); await pg.waitForTimeout(200); w = await W(2);
  check('Auto frame goes back to the estimate', w.start === 9.65 && w.end === 9.8 && !w.approved, w);

  // the view follows when the frame runs out of room, never closer than 200 ms
  await pick(4); for(let k = 0; k < 25; k++) await pg.locator('button[data-edge="end"][data-dir="1"]').click();
  await pg.waitForTimeout(150); v = await view(); w = await W(4);
  check('25 end nudges = 250 ms longer, still 200 ms of room', near(w.end, 11.45, 0.0005) && v.v1 - w.end >= 0.199, { v, w });

  // playback: slow, same pitch, only the framed audio
  const hz = (o) => { let n = 0; const a = Math.floor(o.pcm.length * 0.3), z = Math.floor(o.pcm.length * 0.7); for(let i = a + 1; i < z; i++) if(o.pcm[i - 1] < 0 && o.pcm[i] >= 0) n++; return n / ((z - a) / o.sr); };
  const last = async () => { const o = await pg.evaluate(() => { const p = __played[__played.length - 1]; return { pcm: Array.from(p.pcm), sr: p.sr }; }); return o; };
  await pick(3); await pg.evaluate(() => { __played.length = 0; });
  await pg.locator('[data-wfplay="word"]').click(); await pg.waitForTimeout(300);
  let o = await last();
  check('¼ speed: 450 ms lasts 1.8 s', near(o.pcm.length / o.sr, 1.8, 0.01), o.pcm.length / o.sr);
  check('pitch kept (260 Hz)', near(hz(o), 260, 8), hz(o));
  const pos = () => pg.evaluate(() => __inst._wfP ? __inst._wfP.at : null), xs = [];
  for(let k = 0; k < 5; k++){ xs.push(await pos()); await pg.waitForTimeout(120); }
  check('playhead sweeps forward inside the frame', xs.every((p, i) => p != null && p >= 9.85 && p <= 10.3 && (!i || p > xs[i - 1])), xs);
  await pg.screenshot({ path: shot('sc-wordframe-play.png') });
  await pg.waitForTimeout(1500);
  check('stops by itself at the end of the frame', await pg.evaluate(() => !__inst._wfP && !__inst.state.wfPlaying) && /This word/.test(await pg.locator('[data-wfplay="word"]').innerText()), null);
  // whole view: each word's tone sits where the playhead says it is
  v = await view(); await pg.locator('[data-wfplay="view"]').click(); await pg.waitForTimeout(200); o = await last();
  const loud = (t) => { const c = Math.round((t - v.v0) / 0.25 * o.sr); let m = 0; for(let i = c - 200; i < c + 200; i++) m = Math.max(m, Math.abs(o.pcm[i] || 0)); return m; };
  check('whole view stays in step with the timeline', near(o.pcm.length / o.sr, (v.v1 - v.v0) * 4, 0.01) && loud(9.825) < 0.02 && loud(9.87) > 0.1 && loud(10.28) > 0.1 && loud(10.35) < 0.02, [9.825, 9.87, 10.28, 10.35].map(loud));
  await pg.locator('[data-wfplay="view"]').click(); await pg.waitForTimeout(100);
  check('click again stops', await pg.evaluate(() => !__inst._wfP), null);
  await pg.locator('[data-wfspeed][data-v="0.5"]').click(); await pg.waitForTimeout(100); await pg.locator('[data-wfplay="word"]').click(); await pg.waitForTimeout(200); o = await last();
  check('½ speed keeps the pitch too', near(o.pcm.length / o.sr, 0.9, 0.01) && near(hz(o), 260, 8), [o.pcm.length / o.sr, hz(o)]);
  await pg.locator('button[data-d="1"][title="Next word"]').click(); await pg.waitForTimeout(150);
  check('next word: moves on and stops the sound', await pg.evaluate(() => __inst.state.wordEdit === 4 && !__inst._wfP && !__inst.state.wfPlaying), null);

  // with the separated vocal loaded, the editor uses it instead of the mix
  await pg.evaluate(() => { const sr = 8000, n = sr * 14, d = new DataView(new ArrayBuffer(44 + n * 2)), s = (o, t) => [...t].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, sr, true); d.setUint32(28, sr * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); s(36, 'data'); d.setUint32(40, n * 2, true); for(let i = 0; i < n; i++) d.setInt16(44 + i * 2, 12000 * Math.sin(2 * Math.PI * 400 * i / sr), true); return __inst._setVocal('vocals_lead', new Blob([d.buffer], { type: 'audio/wav' })); });
  await pick(3); await pg.waitForTimeout(400); await pg.locator('[data-wfplay="word"]').click(); await pg.waitForTimeout(300); o = await last();
  check('the separated vocal is what plays', near(hz(o), 400, 10) && /Vocal only/.test(await pg.locator('[data-wfsrc]').innerText()), hz(o));
  await pg.locator('[data-wfsrc]').click(); await pg.waitForTimeout(150); await pg.locator('[data-wfplay="word"]').click(); await pg.waitForTimeout(300); o = await last();
  check('switch to the full song', near(hz(o), 260, 8), hz(o));
  await pg.evaluate(() => __inst._closeLyricsModal()); await pg.waitForTimeout(150);
  check('closing stops the sound', await pg.evaluate(() => !__inst._wfP), null);

  console.log('errors', errs); console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
