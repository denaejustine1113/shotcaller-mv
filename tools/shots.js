const { chromium } = require('playwright');
const file = process.argv[2], outPrefix = process.argv[3] || '/home/claude/sc/ui';
const lyr = '[Intro]\nOoh yeah\n\n[Verse 1]\nI walk the line tonight\nNo one can stop me now\nEvery step a heartbeat\nEvery breath a sound\n\n[Pre-Chorus]\nHold on hold on tight\nDon’t let go\n\n[Chorus]\nWe are the fire\nWe are the light\n\n[Bridge]\nFalling slow falling fast\nNothing here is built to last\nCatch me now before I fall\nGive it all give it all\n\n[Chorus]\nWe are the fire\nWe are the light';
const peaks = Array.from({length: 1200}, (_, i) => +(0.2 + 0.6*Math.abs(Math.sin(i/7)) * (0.6 + 0.4*Math.sin(i/90))).toFixed(3));
const proj = {
  meta: { name: 'Demo', song: 'Demo', artist: 'Artist', vibe: '', treatment: '', lyrics: lyr },
  lyricVault: [], audioName: 'demo.mp3', duration: 120, peaks, bpm: 120, beatOffset: 0, beatGridOn: true, sliceGuides: [], timeSig: '4/4', placedMarks: [],
  callsheet: { date: '', callTime: '', crew: '' },
  macro: [
    { id: 'in', label: 'Intro', type: 'Intro', start: 0, end: 8, color: '#8FA3B8', locked: true },
    { id: 'v1', label: 'Verse 1', type: 'Verse', start: 8, end: 32, color: '#4CC38A', locked: true },
    { id: 'pc', label: 'Pre-Chorus', type: 'Pre-Chorus', start: 32, end: 40, color: '#F2994A', locked: true },
    { id: 'c1', label: 'Chorus', type: 'Chorus', start: 40, end: 56, color: '#F2C94C', locked: true },
    { id: 'br', label: 'Bridge', type: 'Bridge', start: 56, end: 72, color: '#A98BFF', locked: true },
    { id: 'c2', label: 'Chorus 2', type: 'Chorus', start: 72, end: 88, color: '#F2C94C', locked: true }],
  lyricGroups: [ { id: 'g0', start: 1, end: 7 }, { id: 'g1', start: 9, end: 31 }, { id: 'g2', start: 33, end: 39 }, { id: 'g3', start: 41, end: 55 }, { id: 'g4', start: 57, end: 71 }, { id: 'g5', start: 73, end: 87 } ],
  sections: [
    { id: 'b1', kind: 'Lyrical', title: 'Bridge', start: 57, end: 60.5, lyrics: 'Falling slow falling fast', w0: 30, w1: 33, lane: 'top', locked: false },
    { id: 'b2', kind: 'Lyrical', title: 'Bridge', start: 60.5, end: 64, lyrics: 'Nothing here is built to last', w0: 34, w1: 39, lane: 'top', locked: false },
    { id: 'b3', kind: 'Lyrical', title: 'Bridge', start: 64, end: 67.5, lyrics: 'Catch me now before I fall', w0: 40, w1: 45, lane: 'top', locked: false },
    { id: 'b4', kind: 'Lyrical', title: 'Bridge', start: 67.5, end: 71, lyrics: 'Give it all give it all', w0: 46, w1: 51, lane: 'top', locked: false },
    { id: 'c2a', kind: 'Lyrical', title: 'Chorus 2', start: 73, end: 80, lyrics: 'We are the fire', lane: 'top', locked: false },
    { id: 'c2b', kind: 'Lyrical', title: 'Chorus 2', start: 80, end: 87, lyrics: 'We are the light', lane: 'top', locked: false }],
  genRules: { models: [], skipped: true },
  shots: [], macroMerges: [], cardMerges: [], macroSaved: true, macrosComplete: true, lyricSpans: [], lyricBoundsSet: true,
};
module.exports = { proj };
if(require.main === module) (async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('dialog', d => d.dismiss());
  await pg.addInitScript(p => { if(!sessionStorage.getItem('seeded')){ localStorage.clear(); localStorage.setItem('mvp_project_v2', JSON.stringify(p)); sessionStorage.setItem('seeded','1'); } }, proj);
  await pg.goto('file://' + file); await pg.waitForTimeout(2500);
  await pg.evaluate(() => { let inst = null;
    for(const el of document.querySelectorAll('*')){ const k = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if(!k) continue;
      let f = el[k]; while(f){ const sn = f.stateNode; if(sn && sn.logic && sn.logic.onSliceSection){ inst = sn.logic; break; } f = f.return; } if(inst) break; }
    window.__inst = inst; });
  for(const step of [1,2,3,4]){
    await pg.evaluate((s) => { const i = __inst; const tabs = {1:'setup',2:'lyrics',3:'cards',4:'gaps'}; i.setState({ view: 'timeline', wfStep: s, subStep: 1, subTab: tabs[s] || 'setup', activePane: s >= 3 ? 'cards' : 'lyricbounds' }); }, step);
    await pg.waitForTimeout(700);
    await pg.screenshot({ path: outPrefix + step + '.png' });
  }
  console.log('errors', errs);
  await b.close();
})();
