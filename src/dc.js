
// Section palette — bright, flat, matched in strength. No blue or red: those belong
// to shot types (lip sync / special), so a section can never be mistaken for one.
const SECTION_TYPES = [
  { type: 'Intro', color: '#A89BC9' },
  { type: 'Verse', color: '#3DF2C0' },
  { type: 'Pre-Chorus', color: '#C8F560' },
  { type: 'Chorus', color: '#FFE14D' },
  { type: 'Post-Chorus', color: '#FFB98A' },
  { type: 'Hook', color: '#4FE3FF' },
  { type: 'Bridge', color: '#A97BFF' },
  { type: 'Build', color: '#FF6FD0' },
  { type: 'Drop', color: '#FFC93D' },
  { type: 'Breakdown', color: '#4DF0C2' },
  { type: 'Interlude', color: '#A89BC9' },
  { type: 'Outro', color: '#9A88B8' },
];
const SECTION_PALETTE = ['#3DF2C0', '#FFE14D', '#C8F560', '#4FE3FF', '#A97BFF', '#FFB98A', '#A89BC9', '#FF6FD0'];
const SECTION_TYPE_NAMES = SECTION_TYPES.map(s => s.type);
// palette the lyrical lane on the waveform cycles through — the carve sheet reuses it
// so a block of lyrics reads in the same colour as its shaded span on the wave.
const LYRIC_LANE_COLS = SECTION_PALETTE;
// "Verse 1" → V1 · "Pre-Chorus A" → PCA · "Chorus" → C — the lane's compact section code
function shortCode(nm){
  return String(nm || '').replace(/[^A-Za-z0-9 -]/g,' ').split(/[\s-]+/).filter(Boolean)
    .map(t => /^\d+$/.test(t) ? t : t[0].toUpperCase()).join('') || '?';
}
const COLOR_BY_TYPE = Object.fromEntries(SECTION_TYPES.map(s => [s.type, s.color]));
// palette a user cycles through by clicking a bracket's colour swatch
const BRACKET_PALETTE = SECTION_PALETTE;
const SHOT_TYPES = ['Establishing','Wide','Full','Medium','Medium CU','Close-up','Extreme CU','Insert / Detail','Over-shoulder','POV','Two-shot','Aerial'];
const MOVES = ['Static','Pan','Tilt','Dolly In','Dolly Out','Tracking','Handheld','Steadicam','Crane / Jib','Zoom','Whip Pan','Orbit','Gimbal'];
const STATUSES = {
  Planned: { bg: '#33302740', color: '#D8CCDB' },
  Shot:    { bg: 'rgba(255,244,247,.16)', color: '#FFF4F7' },
  Edited:  { bg: 'rgba(46,242,220,.16)', color: '#2EF2DC' },
};
const STATUS_ORDER = ['Planned','Shot','Edited'];
const DURATION_PRESETS = [1,1.5,2,2.5,3,4,5,6,8,10,12,15,20,30];
const SLICE_LENGTHS = ['2','3','4','5','6','8','10','12','16'];
// musical slice divisions (4/4 time) — lengths are computed from BPM at slice time
// Time signatures: n = pulses per bar (BPM counts the denominator unit), unit q = quarter,
// e = eighth. groups = macro-beat grouping (compound + asymmetric meters only).
const METERS = {
  '4/4':         { n: 4,  unit: 'q', type: 'simple',   backbeat: [1, 3] },
  '3/4':         { n: 3,  unit: 'q', type: 'simple' },
  '2/4':         { n: 2,  unit: 'q', type: 'simple' },
  '6/8':         { n: 6,  unit: 'e', type: 'compound', groups: [3, 3] },
  '9/8':         { n: 9,  unit: 'e', type: 'compound', groups: [3, 3, 3] },
  '12/8':        { n: 12, unit: 'e', type: 'compound', groups: [3, 3, 3, 3] },
  '5/4 · 3+2':   { n: 5,  unit: 'q', type: 'asym',     groups: [3, 2], noPhrase: true },
  '5/4 · 2+3':   { n: 5,  unit: 'q', type: 'asym',     groups: [2, 3], noPhrase: true },
  '7/8 · 2+2+3': { n: 7,  unit: 'e', type: 'asym',     groups: [2, 2, 3], noPhrase: true },
  '7/8 · 3+2+2': { n: 7,  unit: 'e', type: 'asym',     groups: [3, 2, 2], noPhrase: true },
};
const meterOf = (ts) => METERS[ts] || METERS[String(ts||'4/4').split(' ')[0]] || (ts === '5/4' ? METERS['5/4 · 3+2'] : ts === '7/8' ? METERS['7/8 · 2+2+3'] : METERS['4/4']);
const MUSICAL_DIVS = [
  { id: '16th',  beats: 0.25, label: '1/16',    color: '#F3EBF4' },
  { id: '8th',   beats: 0.5,  label: '1/8',     color: '#D8CCDB' },
  { id: 'beat',  beats: 1,  label: 'Beat',          color: '#2EF2DC' },
  { id: 'backbeat', beats: 0, label: 'Backbeat',    color: '#FFC24D' },
  { id: 'macro', beats: 0,  label: 'Macro-beat',    color: '#FFD23D' },
  { id: 'bar',   beats: 4,  label: 'Bar', color: '#FFD23D' },
  { id: '2bar',  beats: 8,  label: '2 Bars',        color: '#3DFFB0' },
  { id: '4bar',  beats: 16, label: '4 Bars',        color: '#B77DFF' },
  { id: '8bar',  beats: 32, label: 'Phrase 8',  color: '#FFF4F7' },
  { id: '16bar', beats: 64, label: 'Phrase 16', color: '#6E8BFF' },
  { id: '24bar', beats: 96, label: 'Phrase 24', color: '#2EF2DC' },
];
const MUSICAL_DIV_MAP = Object.fromEntries(MUSICAL_DIVS.map(d => [d.id, d]));
const SECTION_SLICE_LENGTHS = ['2','3','4','5','6','8','10'];
const GUIDE_COLORS = { '2':'#2EF2DC','3':'#FFF4F7','4':'#FFD23D','5':'#B77DFF','6':'#3DFFB0','8':'#FFF4F7','10':'#6E8BFF','12':'#FFC24D','16':'#9C90A6' };
const LANE_COLORS = { top: '#6E8BFF', bottom: '#FFB020' };
// micro-section card kinds (Phase 2/3) — distinct from macro Autopilot brackets
const CARD_KINDS = ['Lyrical','Special','Gap'];
// lip sync cards: how the mouth should read on camera
const MOUTH_OPTS = [['lip','👄 Synced to words'],['vocal','〰 Vocalizing']];   // "no sync" moved to Special (Denae, 2026-12-15)
// card subtypes (Denae, 2026-12-15): Special and Gap cards say what the shot needs
const SUB_OPTS = {
  Special: [['act','🎭 Performing · no singing'], ['vocal_still','〰 Vocalizing · mouth still']],
  Gap: [['broll','🎞 B-roll'], ['broll_vocal','〰 B-roll · vocalizing, no character']] };
// the six shot types the ⚙ Generation rules size per model
const GEN_TYPES = [
  ['lip_words', 'Lip sync', 'Vocals · actual words, lip synced'],
  ['lip_vocal', 'Lip sync', 'Vocalizing non-words · mouth moves'],
  ['sp_vocal', 'Special', 'Vocalizing non-words · character in shot, no mouth movement'],
  ['sp_act', 'Special', 'Character performing a special act · no singing'],
  ['gap', 'Gap', 'B-roll'],
  ['gap_vocal', 'Gap', 'B-roll · vocalizing non-words, no character']];
const MOUTH_PROMPT = {
  lip: 'artist sings these lyrics on camera, mouth synced to each word',
  vocal: 'performer vocalizing open vowel sounds, relaxed mouth shapes held through sustained notes, no precise word articulation, timing follows the melody',
  none: 'mouth closed or neutral, no singing, emotion carried by eyes, body and movement',
};
// sounds rather than words: ooh, ahh, la la, na na, yeah, mm, hey, whoa, repeated syllables
const VOCABLE_RE = /^(o+h*|a+h+|u+h+|e+h+|m+|h+m+|mm+h*|la+|na+|da+|ba+|doo+|du+|yeah+|ye+a*h*|yeh|hey+|ay+|ey+|whoa+|wo+a*h*|woo+|hoo+|ha+|ho+|oo+h*|ya+|yo+|sh+|ooo+|ah|oh|ooh|aah|ohh|uh|wee+|ooh-?wee|bum|pa+|ra+|ta+)$/;
function isVocables(txt){
  const tk = String(txt || '').toLowerCase().replace(/[()\[\]"“”.,!?…:;~*]/g, ' ').split(/[\s\-–—]+/).map(w => w.replace(/[^a-z']/g, '')).filter(Boolean);
  if(!tk.length) return false;
  if(tk.length >= 3 && tk.every(w => w === tk[0])) return true;   // "do do do do"
  const v = tk.filter(w => VOCABLE_RE.test(w) || /^([a-z]{1,3})\1+$/.test(w)).length;
  return v / tk.length >= 0.7;
}
const CARD_KIND_OPTIONS = ['Undesignated','Lyrical','Special','Gap'];
const UNDESIGNATED_PINK = '#FFF4F7';
const KIND_META = {
  'Undesignated':     { color: UNDESIGNATED_PINK, pos: 'top' },
  'Lyrical':          { color: '#6E8BFF', pos: 'top' },
  'Special':          { color: '#FFB020', pos: 'bottom' },
  'Gap':              { color: '#9C90A6', pos: 'full' },
  'Instrumental Gap': { color: '#9C90A6', pos: 'full' }, // legacy alias — data normalizes to 'Gap'
};
const ROUTE_LABEL = { omnihuman: 'OmniHuman 1.5', kling_latentsync: 'Kling + LatentSync', kling_i2v: 'Kling i2v' };
const T4_PATTERNS = [['', '— no pattern —'], ['Intensify', 'Intensify — shots tighten, cuts quicken'], ['Isolate', 'Isolate — stay on one subject, longer shots'], ['Reveal', 'Reveal — start tight or hidden, open up'], ['Opposition', 'Opposition — alternate contrasting shots']];
const LOCK_GREEN = '#1FE39A';
// time token accepts MM:SS:mmm, M:SS.mmm, M:SS, or plain seconds
const TIME_TOKEN = '\\d{1,3}:\\d{1,2}(?::\\d{1,3})?(?:\\.\\d{1,3})?|\\d+(?:\\.\\d{1,3})?s?';
const TIME_RANGE_RE = new RegExp('('+TIME_TOKEN+')\\s*(?:-|–|—|→|>|to)\\s*('+TIME_TOKEN+')','i');
function parseClock(str){
  if(str==null) return NaN;
  let s = String(str).trim().replace(/s$/i,'');
  if(!s) return NaN;
  if(s.includes(':')){
    s = s.replace(/:+$/, '');                       // a half-typed mask ("15:") is minutes so far
    if(!s) return NaN;
    const p = s.split(':').map(x => x.trim());
    if(p.some(x => x==='' || isNaN(Number(x)))) return NaN;
    if(p.length === 3) return Number(p[0])*60 + Number(p[1]) + Number(String(p[2]).padEnd(3, '0').slice(0, 3))/1000; // MM:SS:mmm (a short ms group fills to the right: 5 → 500)
    if(p.length === 2) return Number(p[0])*60 + Number(p[1]);                      // M:SS(.mmm)
    return Number(p[0]);
  }
  const v = parseFloat(s); return isNaN(v) ? NaN : v;
}
const parseTimeToken = parseClock;
// Slice count parser: "1/8"→8 pieces, "30%"→3 pieces, "4"→4 pieces (plain number = piece count).
function parseSliceCount(str){
  const s = String(str||'').trim();
  if(!s) return 0;
  let m = s.match(/^(\d+)\s*\/\s*(\d+)$/);            // fraction 1/8 -> denominator pieces
  if(m){ const d = parseInt(m[2],10); return d > 0 ? d : 0; }
  m = s.match(/^(\d+(?:\.\d+)?)\s*%$/);                 // percent 30% -> round(100/30)
  if(m){ const pct = parseFloat(m[1]); return pct > 0 ? Math.max(1, Math.round(100/pct)) : 0; }
  const n = parseInt(s, 10);                             // plain number of pieces
  return n > 0 ? n : 0;
}
// Density (1–10) from audio peaks over a time window. Combines mean energy + transient
// activity, normalized against the track. Falls back to 5 with no audio.
function densityMaps(){
  return {
    band: (d) => d <= 3 ? 'Low' : (d <= 7 ? 'Moderate' : 'High'),
    pacing: (d) => d <= 3 ? '4.0–8.0s+ sustained' : (d <= 7 ? '2.0–4.0s standard' : '0.25–1.0s rapid'),
    physics: (d) => d <= 3 ? 'Slow pans, drone tracks, slow dollies' : (d <= 7 ? 'Steadicam glides, handheld drift, tracking' : 'Whip pans, dolly zooms, camera shake'),
    style: (d) => d <= 3 ? 'Atmospheric, sustained frames' : (d <= 7 ? 'Standard narrative pacing' : 'Flash-frame / aggressive cutting'),
    color: (d) => d <= 3 ? '#3DFFB0' : (d <= 7 ? '#FFD23D' : '#FFB020'),
  };
}
const STORAGE_KEY = 'mvp_project_v2';
const BACKUP_KEY = 'mvp_restore_points_v1';
const MAX_BACKUPS = 20;
// Rolling restore points: every meaningful save also appends a timestamped snapshot to a
// SEPARATE slot (capped, deduped). This makes any accidental overwrite recoverable.
function loadBackups(){ try { return JSON.parse(localStorage.getItem(BACKUP_KEY)) || []; } catch(e){ return []; } }
function pushBackup(projStr){
  try {
    const list = loadBackups();
    if(list.length && list[list.length-1].data === projStr) return list; // no change
    let p = {}; try { p = JSON.parse(projStr); } catch(e){}
    list.push({ id: Date.now(), at: Date.now(),
      label: (p.meta && (p.meta.song || p.meta.name)) || 'Untitled',
      sections: (p.sections||[]).length, macro: (p.macro||[]).length,
      data: projStr });
    while(list.length > MAX_BACKUPS) list.shift();
    localStorage.setItem(BACKUP_KEY, JSON.stringify(list));
    return list;
  } catch(e){ return loadBackups(); }
}
// tiny IndexedDB store for the uploaded audio blob so playback survives reloads
function idbOpen(){ return new Promise((res,rej)=>{ const r = indexedDB.open('mvp_db',1); r.onupgradeneeded=()=>r.result.createObjectStore('audio'); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
async function idbPut(key,val){ const db=await idbOpen(); return new Promise((res,rej)=>{ const tx=db.transaction('audio','readwrite'); tx.objectStore('audio').put(val,key); tx.oncomplete=()=>res(); tx.onerror=()=>rej(tx.error); }); }
async function idbGet(key){ const db=await idbOpen(); return new Promise((res,rej)=>{ const tx=db.transaction('audio','readonly'); const rq=tx.objectStore('audio').get(key); rq.onsuccess=()=>res(rq.result); rq.onerror=()=>rej(rq.error); }); }
async function idbDel(key){ const db=await idbOpen(); return new Promise((res)=>{ const tx=db.transaction('audio','readwrite'); tx.objectStore('audio').delete(key); tx.oncomplete=()=>res(); tx.onerror=()=>res(); }); }
const HEADER_WORDS = new Set(['intro','prelude','verse','pre','post','prechorus','postchorus','chorus','choruses','hook','refrain','bridge','middle','eight','interlude','instrumental','inst','vamp','solo','build','buildup','rise','riser','drop','breakdown','break','outro','coda','ending','reprise','tag','final','last','big','double','half','part','section','sec','spoken','ad','lib','adlib','skit','the','and','a','x2','x3','x4','pt','no','8','1','2','3','4','5','6','i','ii','iii','iv']);

function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,6); }
function fmt(t){ t = Math.max(0, t||0); const m = Math.floor(t/60); const s = Math.floor(t%60); return m + ':' + String(s).padStart(2,'0'); }
function fmtMs(t){ t = Math.max(0, t||0); const whole = Math.floor(t); const ms = Math.round((t - whole)*1000); return whole + 's' + (ms ? ' ' + ms + 'ms' : ''); }
function fmtDur(t){ t = Math.max(0, t||0); if(t < 60) return fmtMs(t); const m = Math.floor(t/60); const s = Math.round(t%60); return m + 'm ' + String(s).padStart(2,'0') + 's'; }
// fixed-width duration for bracket rows so times/arrows/boxes line up (ms zero-padded)
function fmtDurPad(t){ t = Math.max(0, t||0); const whole = Math.floor(t); const m = Math.floor(whole/60); const s = whole%60; const ms = Math.round((t-whole)*1000); return m>0 ? (m+'m '+String(s).padStart(2,'0')+'s') : (String(s).padStart(2,'0')+'s '+String(ms).padStart(3,'0')+'ms'); }
// ---------- word-level timing (built in — no separate module file) ----------
// Accepts the Pro transcriber's words[] and older aligner files: each word may be
// {word|text, start|t0|start_ms|startMs, end|t1|end_ms|endMs}. Times end up in seconds.
// Word-timing files come in several shapes: our prep.json / words.json ({ words }),
// WhisperX ({ word_segments } or { segments[].words }) and stable-ts / faster-whisper
// ({ segments[].words }). All become { words:[{ word, start, end, conf }] }; words the
// aligner could not time are counted in `untimed` instead of vanishing silently.
const SHAKY_CONF = 0.5;
// stems from tools/prep: chip symbol + colour (name shows on hover), in display order
const STEM_DEFS = [
  { id: 'drums',          name: 'Drums',           sym: '◉', color: '#FF6B6B' },
  { id: 'bass',           name: 'Bass',            sym: '♩', color: '#FFC24D' },
  { id: 'other',          name: 'Other (keys, guitars, synths)', sym: '❖', color: '#3DF2C0' },
  { id: 'vocals',         name: 'All vocals',      sym: '♫', color: '#A97BFF' },
  { id: 'vocals_lead',    name: 'Lead vocal',      sym: '♪', color: '#FF4FA3' },
  { id: 'vocals_backing', name: 'Backing vocals',  sym: '♬', color: '#6E8BFF' },
  { id: 'vocals_dry',     name: 'Dry lead vocal (no reverb)', sym: '◇', color: '#E0C8FF' },
];
const STEM_DEF = Object.fromEntries(STEM_DEFS.map(d => [d.id, d]));
function normAlignment(data){
  if(!data || typeof data !== 'object') return data;
  if(!Array.isArray(data.words)){
    let src = null;
    if(Array.isArray(data.word_segments)) src = data.word_segments;
    else if(Array.isArray(data.segments)) src = data.segments.flatMap(sg => Array.isArray(sg && sg.words) ? sg.words : []);
    if(!src) return data;
    data = { ...data, words: src };
  }
  const num = (v) => (v == null || v === '' || isNaN(Number(v))) ? null : Number(v);
  let untimed = 0;
  const words = data.words.map(w => {
    if(typeof w === 'string') return null;
    let a = num(w.start), b = num(w.end);
    if(a == null) a = num(w.t0); if(b == null) b = num(w.t1);
    if(a == null && num(w.start_ms != null ? w.start_ms : w.startMs) != null) a = num(w.start_ms != null ? w.start_ms : w.startMs) / 1000;
    if(b == null && num(w.end_ms != null ? w.end_ms : w.endMs) != null) b = num(w.end_ms != null ? w.end_ms : w.endMs) / 1000;
    const text = String(w.word != null ? w.word : (w.text != null ? w.text : '')).trim();
    if(!text) return null;
    if(a == null || b == null){ untimed++; return null; }
    const c = num(w.conf != null ? w.conf : (w.score != null ? w.score : (w.probability != null ? w.probability : w.confidence)));
    return { ...w, word: text, start: a, end: Math.max(a, b), conf: c };
  }).filter(Boolean).sort((x,y) => x.start - y.start);
  return { ...data, words, untimed: (data.untimed || 0) + untimed };
}
// words the aligner was unsure of (low confidence), for the review list
function shakyWords(data){ return ((data && data.words) || []).filter(w => w.conf != null && w.conf < SHAKY_CONF && !w.approved); }
class LyricsTimeline {
  constructor(data){ this.words = (normAlignment(data) || {}).words || []; }
  // words overlapping [a,b]; a word cut by the edge is marked with a dash (split-word rule)
  matchSlot(a, b){
    const ws = this.words.filter(w => Math.min(b, w.end) - Math.max(a, w.start) > 0.02);
    if(!ws.length) return null;
    const first = ws[0], last = ws[ws.length - 1];
    const splitStart = first.start < a - 0.05;
    const splitEnd = last.end > b + 0.05;
    const txt = ws.map(w => w.word);
    if(splitStart) txt[0] = '—' + txt[0];
    if(splitEnd) txt[txt.length - 1] = txt[txt.length - 1] + '—';
    return { text: txt.join(' '), words: ws, start: first.start, end: last.end, splitStart, splitEnd };
  }
}
// lamejs 1.2.1 (LGPL) bundled — initialised on first MP3 export
function lamejs(){function X(c){return new Int32Array(c)}function K(c){return new Float32Array(c)}function ca(c){if(1==c.length)return K(c[0]);var k=c[0];c=c.slice(1);for(var n=[],u=0;u<k;u++)n.push(ca(c));return n}function Ia(c){if(1==c.length)return X(c[0]);var k=c[0];c=c.slice(1);for(var n=[],u=0;u<k;u++)n.push(Ia(c));return n}function dc(c){if(1==c.length)return new Int16Array(c[0]);var k=c[0];c=c.slice(1);for(var n=[],u=0;u<k;u++)n.push(dc(c));return n}function Ob(c){if(1==c.length)return Array(c[0]);
var k=c[0];c=c.slice(1);for(var n=[],u=0;u<k;u++)n.push(Ob(c));return n}function ra(c){this.ordinal=c}function G(c){this.ordinal=c}function la(c){this.ordinal=function(){return c}}function mc(){this.getLameVersion=function(){return"3.98.4"};this.getLameShortVersion=function(){return"3.98.4"};this.getLameVeryShortVersion=function(){return"LAME3.98r"};this.getPsyVersion=function(){return"0.93"};this.getLameUrl=function(){return"http://www.mp3dev.org/"};this.getLameOsBitness=function(){return"32bits"}}
function Y(){function c(f,b,c,a,m,k){for(;0!=m--;)c[a]=1E-10+f[b+0]*k[0]-c[a-1]*k[1]+f[b-1]*k[2]-c[a-2]*k[3]+f[b-2]*k[4]-c[a-3]*k[5]+f[b-3]*k[6]-c[a-4]*k[7]+f[b-4]*k[8]-c[a-5]*k[9]+f[b-5]*k[10]-c[a-6]*k[11]+f[b-6]*k[12]-c[a-7]*k[13]+f[b-7]*k[14]-c[a-8]*k[15]+f[b-8]*k[16]-c[a-9]*k[17]+f[b-9]*k[18]-c[a-10]*k[19]+f[b-10]*k[20],++a,++b}function k(f,b,c,a,m,k){for(;0!=m--;)c[a]=f[b+0]*k[0]-c[a-1]*k[1]+f[b-1]*k[2]-c[a-2]*k[3]+f[b-2]*k[4],++a,++b}function n(f){return f*f}var V=Y.RMS_WINDOW_TIME_NUMERATOR,
E=Y.RMS_WINDOW_TIME_DENOMINATOR,B=[[.038575994352,-3.84664617118067,-.02160367184185,7.81501653005538,-.00123395316851,-11.34170355132042,-9.291677959E-5,13.05504219327545,-.01655260341619,-12.28759895145294,.02161526843274,9.4829380631979,-.02074045215285,-5.87257861775999,.00594298065125,2.75465861874613,.00306428023191,-.86984376593551,1.2025322027E-4,.13919314567432,.00288463683916],[.0541865640643,-3.47845948550071,-.02911007808948,6.36317777566148,-.00848709379851,-8.54751527471874,-.00851165645469,
9.4769360780128,-.00834990904936,-8.81498681370155,.02245293253339,6.85401540936998,-.02596338512915,-4.39470996079559,.01624864962975,2.19611684890774,-.00240879051584,-.75104302451432,.00674613682247,.13149317958808,-.00187763777362],[.15457299681924,-2.37898834973084,-.09331049056315,2.84868151156327,-.06247880153653,-2.64577170229825,.02163541888798,2.23697657451713,-.05588393329856,-1.67148153367602,.04781476674921,1.00595954808547,.00222312597743,-.45953458054983,.03174092540049,.16378164858596,
-.01390589421898,-.05032077717131,.00651420667831,.0234789740702,-.00881362733839],[.30296907319327,-1.61273165137247,-.22613988682123,1.0797749225997,-.08587323730772,-.2565625775407,.03282930172664,-.1627671912044,-.00915702933434,-.22638893773906,-.02364141202522,.39120800788284,-.00584456039913,-.22138138954925,.06276101321749,.04500235387352,-8.28086748E-6,.02005851806501,.00205861885564,.00302439095741,-.02950134983287],[.33642304856132,-1.49858979367799,-.2557224142557,.87350271418188,-.11828570177555,
.12205022308084,.11921148675203,-.80774944671438,-.07834489609479,.47854794562326,-.0046997791438,-.12453458140019,-.0058950022444,-.04067510197014,.05724228140351,.08333755284107,.00832043980773,-.04237348025746,-.0163538138454,.02977207319925,-.0176017656815],[.4491525660845,-.62820619233671,-.14351757464547,.29661783706366,-.22784394429749,-.372563729424,-.01419140100551,.00213767857124,.04078262797139,-.42029820170918,-.12398163381748,.22199650564824,.04097565135648,.00613424350682,.10478503600251,
.06747620744683,-.01863887810927,.05784820375801,-.03193428438915,.03222754072173,.00541907748707],[.56619470757641,-1.04800335126349,-.75464456939302,.29156311971249,.1624213774223,-.26806001042947,.16744243493672,.00819999645858,-.18901604199609,.45054734505008,.3093178284183,-.33032403314006,-.27562961986224,.0673936833311,.00647310677246,-.04784254229033,.08647503780351,.01639907836189,-.0378898455484,.01807364323573,-.00588215443421],[.58100494960553,-.51035327095184,-.53174909058578,-.31863563325245,
-.14289799034253,-.20256413484477,.17520704835522,.1472815413433,.02377945217615,.38952639978999,.15558449135573,-.23313271880868,-.25344790059353,-.05246019024463,.01628462406333,-.02505961724053,.06920467763959,.02442357316099,-.03721611395801,.01818801111503,-.00749618797172],[.53648789255105,-.2504987195602,-.42163034350696,-.43193942311114,-.00275953611929,-.03424681017675,.04267842219415,-.04678328784242,-.10214864179676,.26408300200955,.14590772289388,.15113130533216,-.02459864859345,-.17556493366449,
-.11202315195388,-.18823009262115,-.04060034127,.05477720428674,.0478866554818,.0470440968812,-.02217936801134]],w=[[.98621192462708,-1.97223372919527,-1.97242384925416,.97261396931306,.98621192462708],[.98500175787242,-1.96977855582618,-1.97000351574484,.9702284756635,.98500175787242],[.97938932735214,-1.95835380975398,-1.95877865470428,.95920349965459,.97938932735214],[.97531843204928,-1.95002759149878,-1.95063686409857,.95124613669835,.97531843204928],[.97316523498161,-1.94561023566527,-1.94633046996323,
.94705070426118,.97316523498161],[.96454515552826,-1.92783286977036,-1.92909031105652,.93034775234268,.96454515552826],[.96009142950541,-1.91858953033784,-1.92018285901082,.92177618768381,.96009142950541],[.95856916599601,-1.9154210807478,-1.91713833199203,.91885558323625,.95856916599601],[.94597685600279,-1.88903307939452,-1.89195371200558,.89487434461664,.94597685600279]];this.InitGainAnalysis=function(f,b){a:{for(var c=0;c<MAX_ORDER;c++)f.linprebuf[c]=f.lstepbuf[c]=f.loutbuf[c]=f.rinprebuf[c]=
f.rstepbuf[c]=f.routbuf[c]=0;switch(0|b){case 48E3:f.reqindex=0;break;case 44100:f.reqindex=1;break;case 32E3:f.reqindex=2;break;case 24E3:f.reqindex=3;break;case 22050:f.reqindex=4;break;case 16E3:f.reqindex=5;break;case 12E3:f.reqindex=6;break;case 11025:f.reqindex=7;break;case 8E3:f.reqindex=8;break;default:b=INIT_GAIN_ANALYSIS_ERROR;break a}f.sampleWindow=0|(b*V+E-1)/E;f.lsum=0;f.rsum=0;f.totsamp=0;na.ill(f.A,0);b=INIT_GAIN_ANALYSIS_OK}if(b!=INIT_GAIN_ANALYSIS_OK)return INIT_GAIN_ANALYSIS_ERROR;
f.linpre=MAX_ORDER;f.rinpre=MAX_ORDER;f.lstep=MAX_ORDER;f.rstep=MAX_ORDER;f.lout=MAX_ORDER;f.rout=MAX_ORDER;na.fill(f.B,0);return INIT_GAIN_ANALYSIS_OK};this.AnalyzeSamples=function(f,b,v,a,m,u,e){if(0==u)return GAIN_ANALYSIS_OK;var l=0;var d=u;switch(e){case 1:a=b;m=v;break;case 2:break;default:return GAIN_ANALYSIS_ERROR}u<MAX_ORDER?(T.arraycopy(b,v,f.linprebuf,MAX_ORDER,u),T.arraycopy(a,m,f.rinprebuf,MAX_ORDER,u)):(T.arraycopy(b,v,f.linprebuf,MAX_ORDER,MAX_ORDER),T.arraycopy(a,m,f.rinprebuf,MAX_ORDER,
MAX_ORDER));for(;0<d;){var g=d>f.sampleWindow-f.totsamp?f.sampleWindow-f.totsamp:d;if(l<MAX_ORDER){e=f.linpre+l;var q=f.linprebuf;var D=f.rinpre+l;var p=f.rinprebuf;g>MAX_ORDER-l&&(g=MAX_ORDER-l)}else e=v+l,q=b,D=m+l,p=a;c(q,e,f.lstepbuf,f.lstep+f.totsamp,g,B[f.reqindex]);c(p,D,f.rstepbuf,f.rstep+f.totsamp,g,B[f.reqindex]);k(f.lstepbuf,f.lstep+f.totsamp,f.loutbuf,f.lout+f.totsamp,g,w[f.reqindex]);k(f.rstepbuf,f.rstep+f.totsamp,f.routbuf,f.rout+f.totsamp,g,w[f.reqindex]);e=f.lout+f.totsamp;q=f.loutbuf;
D=f.rout+f.totsamp;p=f.routbuf;for(var r=g%8;0!=r--;)f.lsum+=n(q[e++]),f.rsum+=n(p[D++]);for(r=g/8;0!=r--;)f.lsum+=n(q[e+0])+n(q[e+1])+n(q[e+2])+n(q[e+3])+n(q[e+4])+n(q[e+5])+n(q[e+6])+n(q[e+7]),e+=8,f.rsum+=n(p[D+0])+n(p[D+1])+n(p[D+2])+n(p[D+3])+n(p[D+4])+n(p[D+5])+n(p[D+6])+n(p[D+7]),D+=8;d-=g;l+=g;f.totsamp+=g;f.totsamp==f.sampleWindow&&(e=10*Y.STEPS_per_dB*Math.log10((f.lsum+f.rsum)/f.totsamp*.5+1E-37),e=0>=e?0:0|e,e>=f.A.length&&(e=f.A.length-1),f.A[e]++,f.lsum=f.rsum=0,T.arraycopy(f.loutbuf,
f.totsamp,f.loutbuf,0,MAX_ORDER),T.arraycopy(f.routbuf,f.totsamp,f.routbuf,0,MAX_ORDER),T.arraycopy(f.lstepbuf,f.totsamp,f.lstepbuf,0,MAX_ORDER),T.arraycopy(f.rstepbuf,f.totsamp,f.rstepbuf,0,MAX_ORDER),f.totsamp=0);if(f.totsamp>f.sampleWindow)return GAIN_ANALYSIS_ERROR}u<MAX_ORDER?(T.arraycopy(f.linprebuf,u,f.linprebuf,0,MAX_ORDER-u),T.arraycopy(f.rinprebuf,u,f.rinprebuf,0,MAX_ORDER-u),T.arraycopy(b,v,f.linprebuf,MAX_ORDER-u,u),T.arraycopy(a,m,f.rinprebuf,MAX_ORDER-u,u)):(T.arraycopy(b,v+u-MAX_ORDER,
f.linprebuf,0,MAX_ORDER),T.arraycopy(a,m+u-MAX_ORDER,f.rinprebuf,0,MAX_ORDER));return GAIN_ANALYSIS_OK};this.GetTitleGain=function(f){var b=f.A;var c=f.A.length,a,m=0;for(a=0;a<c;a++)m+=b[a];if(0==m)b=GAIN_NOT_ENOUGH_SAMPLES;else{m=0|Math.ceil(m*(1-.95));for(a=c;0<a--&&!(0>=(m-=b[a])););b=64.82-a/Y.STEPS_per_dB}for(c=0;c<f.A.length;c++)f.B[c]+=f.A[c],f.A[c]=0;for(c=0;c<MAX_ORDER;c++)f.linprebuf[c]=f.lstepbuf[c]=f.loutbuf[c]=f.rinprebuf[c]=f.rstepbuf[c]=f.routbuf[c]=0;f.totsamp=0;f.lsum=f.rsum=0;return b}}
function wc(){function c(b,c,a,f,k,e,l,d,g,q,D,p,r,t,J){this.vbr_q=b;this.quant_comp=c;this.quant_comp_s=a;this.expY=f;this.st_lrm=k;this.st_s=e;this.masking_adj=l;this.masking_adj_short=d;this.ath_lower=g;this.ath_curve=q;this.ath_sensitivity=D;this.interch=p;this.safejoint=r;this.sfb21mod=t;this.msfix=J}function k(b,c,a,f,k,e,l,d,g,q,D,p,r,t){this.quant_comp=c;this.quant_comp_s=a;this.safejoint=f;this.nsmsfix=k;this.st_lrm=e;this.st_s=l;this.nsbass=d;this.scale=g;this.masking_adj=q;this.ath_lower=
D;this.ath_curve=p;this.interch=r;this.sfscale=t}function n(b,c,a){var f=b.VBR==G.vbr_rh?B:w,k=b.VBR_q_frac,e=f[c];f=f[c+1];e.st_lrm+=k*(f.st_lrm-e.st_lrm);e.st_s+=k*(f.st_s-e.st_s);e.masking_adj+=k*(f.masking_adj-e.masking_adj);e.masking_adj_short+=k*(f.masking_adj_short-e.masking_adj_short);e.ath_lower+=k*(f.ath_lower-e.ath_lower);e.ath_curve+=k*(f.ath_curve-e.ath_curve);e.ath_sensitivity+=k*(f.ath_sensitivity-e.ath_sensitivity);e.interch+=k*(f.interch-e.interch);e.msfix+=k*(f.msfix-e.msfix);f=
e.vbr_q;0>f&&(f=0);9<f&&(f=9);b.VBR_q=f;b.VBR_q_frac=0;0!=a?b.quant_comp=e.quant_comp:0<Math.abs(b.quant_comp- -1)||(b.quant_comp=e.quant_comp);0!=a?b.quant_comp_short=e.quant_comp_s:0<Math.abs(b.quant_comp_short- -1)||(b.quant_comp_short=e.quant_comp_s);0!=e.expY&&(b.experimentalY=0!=e.expY);0!=a?b.internal_flags.nsPsy.attackthre=e.st_lrm:0<Math.abs(b.internal_flags.nsPsy.attackthre- -1)||(b.internal_flags.nsPsy.attackthre=e.st_lrm);0!=a?b.internal_flags.nsPsy.attackthre_s=e.st_s:0<Math.abs(b.internal_flags.nsPsy.attackthre_s-
-1)||(b.internal_flags.nsPsy.attackthre_s=e.st_s);0!=a?b.maskingadjust=e.masking_adj:0<Math.abs(b.maskingadjust-0)||(b.maskingadjust=e.masking_adj);0!=a?b.maskingadjust_short=e.masking_adj_short:0<Math.abs(b.maskingadjust_short-0)||(b.maskingadjust_short=e.masking_adj_short);0!=a?b.ATHlower=-e.ath_lower/10:0<Math.abs(10*-b.ATHlower)||(b.ATHlower=-e.ath_lower/10);0!=a?b.ATHcurve=e.ath_curve:0<Math.abs(b.ATHcurve- -1)||(b.ATHcurve=e.ath_curve);0!=a?b.athaa_sensitivity=e.ath_sensitivity:0<Math.abs(b.athaa_sensitivity-
-1)||(b.athaa_sensitivity=e.ath_sensitivity);0<e.interch&&(0!=a?b.interChRatio=e.interch:0<Math.abs(b.interChRatio- -1)||(b.interChRatio=e.interch));0<e.safejoint&&(b.exp_nspsytune|=e.safejoint);0<e.sfb21mod&&(b.exp_nspsytune|=e.sfb21mod<<20);0!=a?b.msfix=e.msfix:0<Math.abs(b.msfix- -1)||(b.msfix=e.msfix);0==a&&(b.VBR_q=c,b.VBR_q_frac=k)}function V(b,c,a){var m=E.nearestBitrateFullIndex(c);b.VBR=G.vbr_abr;b.VBR_mean_bitrate_kbps=c;b.VBR_mean_bitrate_kbps=Math.min(b.VBR_mean_bitrate_kbps,320);b.VBR_mean_bitrate_kbps=
Math.max(b.VBR_mean_bitrate_kbps,8);b.brate=b.VBR_mean_bitrate_kbps;320<b.VBR_mean_bitrate_kbps&&(b.disable_reservoir=!0);0<f[m].safejoint&&(b.exp_nspsytune|=2);0<f[m].sfscale&&(b.internal_flags.noise_shaping=2);if(0<Math.abs(f[m].nsbass)){var k=int(4*f[m].nsbass);0>k&&(k+=64);b.exp_nspsytune|=k<<2}0!=a?b.quant_comp=f[m].quant_comp:0<Math.abs(b.quant_comp- -1)||(b.quant_comp=f[m].quant_comp);0!=a?b.quant_comp_short=f[m].quant_comp_s:0<Math.abs(b.quant_comp_short- -1)||(b.quant_comp_short=f[m].quant_comp_s);
0!=a?b.msfix=f[m].nsmsfix:0<Math.abs(b.msfix- -1)||(b.msfix=f[m].nsmsfix);0!=a?b.internal_flags.nsPsy.attackthre=f[m].st_lrm:0<Math.abs(b.internal_flags.nsPsy.attackthre- -1)||(b.internal_flags.nsPsy.attackthre=f[m].st_lrm);0!=a?b.internal_flags.nsPsy.attackthre_s=f[m].st_s:0<Math.abs(b.internal_flags.nsPsy.attackthre_s- -1)||(b.internal_flags.nsPsy.attackthre_s=f[m].st_s);0!=a?b.scale=f[m].scale:0<Math.abs(b.scale- -1)||(b.scale=f[m].scale);0!=a?b.maskingadjust=f[m].masking_adj:0<Math.abs(b.maskingadjust-
0)||(b.maskingadjust=f[m].masking_adj);0<f[m].masking_adj?0!=a?b.maskingadjust_short=.9*f[m].masking_adj:0<Math.abs(b.maskingadjust_short-0)||(b.maskingadjust_short=.9*f[m].masking_adj):0!=a?b.maskingadjust_short=1.1*f[m].masking_adj:0<Math.abs(b.maskingadjust_short-0)||(b.maskingadjust_short=1.1*f[m].masking_adj);0!=a?b.ATHlower=-f[m].ath_lower/10:0<Math.abs(10*-b.ATHlower)||(b.ATHlower=-f[m].ath_lower/10);0!=a?b.ATHcurve=f[m].ath_curve:0<Math.abs(b.ATHcurve- -1)||(b.ATHcurve=f[m].ath_curve);0!=
a?b.interChRatio=f[m].interch:0<Math.abs(b.interChRatio- -1)||(b.interChRatio=f[m].interch);return c}var E;this.setModules=function(b){E=b};var B=[new c(0,9,9,0,5.2,125,-4.2,-6.3,4.8,1,0,0,2,21,.97),new c(1,9,9,0,5.3,125,-3.6,-5.6,4.5,1.5,0,0,2,21,1.35),new c(2,9,9,0,5.6,125,-2.2,-3.5,2.8,2,0,0,2,21,1.49),new c(3,9,9,1,5.8,130,-1.8,-2.8,2.6,3,-4,0,2,20,1.64),new c(4,9,9,1,6,135,-.7,-1.1,1.1,3.5,-8,0,2,0,1.79),new c(5,9,9,1,6.4,140,.5,.4,-7.5,4,-12,2E-4,0,0,1.95),new c(6,9,9,1,6.6,145,.67,.65,-14.7,
6.5,-19,4E-4,0,0,2.3),new c(7,9,9,1,6.6,145,.8,.75,-19.7,8,-22,6E-4,0,0,2.7),new c(8,9,9,1,6.6,145,1.2,1.15,-27.5,10,-23,7E-4,0,0,0),new c(9,9,9,1,6.6,145,1.6,1.6,-36,11,-25,8E-4,0,0,0),new c(10,9,9,1,6.6,145,2,2,-36,12,-25,8E-4,0,0,0)],w=[new c(0,9,9,0,4.2,25,-7,-4,7.5,1,0,0,2,26,.97),new c(1,9,9,0,4.2,25,-5.6,-3.6,4.5,1.5,0,0,2,21,1.35),new c(2,9,9,0,4.2,25,-4.4,-1.8,2,2,0,0,2,18,1.49),new c(3,9,9,1,4.2,25,-3.4,-1.25,1.1,3,-4,0,2,15,1.64),new c(4,9,9,1,4.2,25,-2.2,.1,0,3.5,-8,0,2,0,1.79),new c(5,
9,9,1,4.2,25,-1,1.65,-7.7,4,-12,2E-4,0,0,1.95),new c(6,9,9,1,4.2,25,-0,2.47,-7.7,6.5,-19,4E-4,0,0,2),new c(7,9,9,1,4.2,25,.5,2,-14.5,8,-22,6E-4,0,0,2),new c(8,9,9,1,4.2,25,1,2.4,-22,10,-23,7E-4,0,0,2),new c(9,9,9,1,4.2,25,1.5,2.95,-30,11,-25,8E-4,0,0,2),new c(10,9,9,1,4.2,25,2,2.95,-36,12,-30,8E-4,0,0,2)],f=[new k(8,9,9,0,0,6.6,145,0,.95,0,-30,11,.0012,1),new k(16,9,9,0,0,6.6,145,0,.95,0,-25,11,.001,1),new k(24,9,9,0,0,6.6,145,0,.95,0,-20,11,.001,1),new k(32,9,9,0,0,6.6,145,0,.95,0,-15,11,.001,1),
new k(40,9,9,0,0,6.6,145,0,.95,0,-10,11,9E-4,1),new k(48,9,9,0,0,6.6,145,0,.95,0,-10,11,9E-4,1),new k(56,9,9,0,0,6.6,145,0,.95,0,-6,11,8E-4,1),new k(64,9,9,0,0,6.6,145,0,.95,0,-2,11,8E-4,1),new k(80,9,9,0,0,6.6,145,0,.95,0,0,8,7E-4,1),new k(96,9,9,0,2.5,6.6,145,0,.95,0,1,5.5,6E-4,1),new k(112,9,9,0,2.25,6.6,145,0,.95,0,2,4.5,5E-4,1),new k(128,9,9,0,1.95,6.4,140,0,.95,0,3,4,2E-4,1),new k(160,9,9,1,1.79,6,135,0,.95,-2,5,3.5,0,1),new k(192,9,9,1,1.49,5.6,125,0,.97,-4,7,3,0,0),new k(224,9,9,1,1.25,5.2,
125,0,.98,-6,9,2,0,0),new k(256,9,9,1,.97,5.2,125,0,1,-8,10,1,0,0),new k(320,9,9,1,.9,5.2,125,0,1,-10,12,0,0,0)];this.apply_preset=function(b,c,a){switch(c){case W.R3MIX:c=W.V3;b.VBR=G.vbr_mtrh;break;case W.MEDIUM:c=W.V4;b.VBR=G.vbr_rh;break;case W.MEDIUM_FAST:c=W.V4;b.VBR=G.vbr_mtrh;break;case W.STANDARD:c=W.V2;b.VBR=G.vbr_rh;break;case W.STANDARD_FAST:c=W.V2;b.VBR=G.vbr_mtrh;break;case W.EXTREME:c=W.V0;b.VBR=G.vbr_rh;break;case W.EXTREME_FAST:c=W.V0;b.VBR=G.vbr_mtrh;break;case W.INSANE:return c=
320,b.preset=c,V(b,c,a),b.VBR=G.vbr_off,c}b.preset=c;switch(c){case W.V9:return n(b,9,a),c;case W.V8:return n(b,8,a),c;case W.V7:return n(b,7,a),c;case W.V6:return n(b,6,a),c;case W.V5:return n(b,5,a),c;case W.V4:return n(b,4,a),c;case W.V3:return n(b,3,a),c;case W.V2:return n(b,2,a),c;case W.V1:return n(b,1,a),c;case W.V0:return n(b,0,a),c}if(8<=c&&320>=c)return V(b,c,a);b.preset=0;return c}}function qb(){function u(a){this.bits=0|a}function k(a,d,p,b,e,c){d=.5946/d;for(a>>=1;0!=a--;)e[c++]=d>p[b++]?
0:1,e[c++]=d>p[b++]?0:1}function n(a,d,b,e,c,l){a>>=1;var h=a%2;for(a>>=1;0!=a--;){var p=b[e++]*d;var r=b[e++]*d;var t=0|p;var f=b[e++]*d;var g=0|r;var J=b[e++]*d;var D=0|f;p+=B.adj43[t];t=0|J;r+=B.adj43[g];c[l++]=0|p;f+=B.adj43[D];c[l++]=0|r;J+=B.adj43[t];c[l++]=0|f;c[l++]=0|J}0!=h&&(p=b[e++]*d,r=b[e++]*d,p+=B.adj43[0|p],r+=B.adj43[0|r],c[l++]=0|p,c[l++]=0|r)}function V(a,d,b,e){var p,c=d,h=p=0;do{var r=a[c++],l=a[c++];p<r&&(p=r);h<l&&(h=l)}while(c<b);p<h&&(p=h);switch(p){case 0:return p;case 1:c=
d;d=0;p=w.ht[1].hlen;do h=2*a[c+0]+a[c+1],c+=2,d+=p[h];while(c<b);e.bits+=d;return 1;case 2:case 3:c=d;d=f[p-1];p=0;h=w.ht[d].xlen;r=2==d?w.table23:w.table56;do l=a[c+0]*h+a[c+1],c+=2,p+=r[l];while(c<b);a=p&65535;p>>=16;p>a&&(p=a,d++);e.bits+=p;return d;case 4:case 5:case 6:case 7:case 8:case 9:case 10:case 11:case 12:case 13:case 14:case 15:c=d;d=f[p-1];r=h=p=0;l=w.ht[d].xlen;var g=w.ht[d].hlen,D=w.ht[d+1].hlen,q=w.ht[d+2].hlen;do{var m=a[c+0]*l+a[c+1];c+=2;p+=g[m];h+=D[m];r+=q[m]}while(c<b);a=d;
p>h&&(p=h,a++);p>r&&(p=r,a=d+2);e.bits+=p;return a;default:if(p>ia.IXMAX_VAL)return e.bits=ia.LARGE_BITS,-1;p-=15;for(c=24;32>c&&!(w.ht[c].linmax>=p);c++);for(h=c-8;24>h&&!(w.ht[h].linmax>=p);h++);p=h;r=65536*w.ht[p].xlen+w.ht[c].xlen;h=0;do l=a[d++],g=a[d++],0!=l&&(14<l&&(l=15,h+=r),l*=16),0!=g&&(14<g&&(g=15,h+=r),l+=g),h+=w.largetbl[l];while(d<b);a=h&65535;h>>=16;h>a&&(h=a,p=c);e.bits+=h;return p}}function E(a,d,p,b,e,l,h,g){for(var r=d.big_values,f=2;f<c.SBMAX_l+1;f++){var x=a.scalefac_band.l[f];
if(x>=r)break;var t=e[f-2]+d.count1bits;if(p.part2_3_length<=t)break;t=new u(t);x=V(b,x,r,t);t=t.bits;p.part2_3_length<=t||(p.assign(d),p.part2_3_length=t,p.region0_count=l[f-2],p.region1_count=f-2-l[f-2],p.table_select[0]=h[f-2],p.table_select[1]=g[f-2],p.table_select[2]=x)}}var B=null;this.qupvt=null;this.setModules=function(a){B=this.qupvt=a};var ha=[[0,0],[0,0],[0,0],[0,0],[0,0],[0,1],[1,1],[1,1],[1,2],[2,2],[2,3],[2,3],[3,4],[3,4],[3,4],[4,5],[4,5],[4,6],[5,6],[5,6],[5,7],[6,7],[6,7]],f=[1,2,
5,7,7,10,10,13,13,13,13,13,13,13,13];this.noquant_count_bits=function(a,d,p){var b=d.l3_enc,e=Math.min(576,d.max_nonzero_coeff+2>>1<<1);null!=p&&(p.sfb_count1=0);for(;1<e&&0==(b[e-1]|b[e-2]);e-=2);d.count1=e;for(var l=0,h=0;3<e&&!(1<((b[e-1]|b[e-2]|b[e-3]|b[e-4])&2147483647));e-=4){var f=2*(2*(2*b[e-4]+b[e-3])+b[e-2])+b[e-1];l+=w.t32l[f];h+=w.t33l[f]}f=l;d.count1table_select=0;l>h&&(f=h,d.count1table_select=1);d.count1bits=f;d.big_values=e;if(0==e)return f;d.block_type==c.SHORT_TYPE?(l=3*a.scalefac_band.s[3],
l>d.big_values&&(l=d.big_values),h=d.big_values):d.block_type==c.NORM_TYPE?(l=d.region0_count=a.bv_scf[e-2],h=d.region1_count=a.bv_scf[e-1],h=a.scalefac_band.l[l+h+2],l=a.scalefac_band.l[l+1],h<e&&(f=new u(f),d.table_select[2]=V(b,h,e,f),f=f.bits)):(d.region0_count=7,d.region1_count=c.SBMAX_l-1-7-1,l=a.scalefac_band.l[8],h=e,l>h&&(l=h));l=Math.min(l,e);h=Math.min(h,e);0<l&&(f=new u(f),d.table_select[0]=V(b,0,l,f),f=f.bits);l<h&&(f=new u(f),d.table_select[1]=V(b,l,h,f),f=f.bits);2==a.use_best_huffman&&
(d.part2_3_length=f,best_huffman_divide(a,d),f=d.part2_3_length);if(null!=p&&d.block_type==c.NORM_TYPE){for(b=0;a.scalefac_band.l[b]<d.big_values;)b++;p.sfb_count1=b}return f};this.count_bits=function(a,d,e,b){var p=e.l3_enc,l=ia.IXMAX_VAL/B.IPOW20(e.global_gain);if(e.xrpow_max>l)return ia.LARGE_BITS;l=B.IPOW20(e.global_gain);var h,f=0,g=0,r=0,D=0,m=0,q=p,v=0,C=d,I=0;var Q=null!=b&&e.global_gain==b.global_gain;var S=e.block_type==c.SHORT_TYPE?38:21;for(h=0;h<=S;h++){var u=-1;if(Q||e.block_type==c.NORM_TYPE)u=
e.global_gain-(e.scalefac[h]+(0!=e.preflag?B.pretab[h]:0)<<e.scalefac_scale+1)-8*e.subblock_gain[e.window[h]];if(Q&&b.step[h]==u)0!=g&&(n(g,l,C,I,q,v),g=0),0!=r&&(k(r,l,C,I,q,v),r=0);else{var Z=e.width[h];f+e.width[h]>e.max_nonzero_coeff&&(h=e.max_nonzero_coeff-f+1,na.fill(p,e.max_nonzero_coeff,576,0),Z=h,0>Z&&(Z=0),h=S+1);0==g&&0==r&&(q=p,v=m,C=d,I=D);null!=b&&0<b.sfb_count1&&h>=b.sfb_count1&&0<b.step[h]&&u>=b.step[h]?(0!=g&&(n(g,l,C,I,q,v),g=0,q=p,v=m,C=d,I=D),r+=Z):(0!=r&&(k(r,l,C,I,q,v),r=0,q=
p,v=m,C=d,I=D),g+=Z);if(0>=Z){0!=r&&(k(r,l,C,I,q,v),r=0);0!=g&&(n(g,l,C,I,q,v),g=0);break}}h<=S&&(m+=e.width[h],D+=e.width[h],f+=e.width[h])}0!=g&&n(g,l,C,I,q,v);0!=r&&k(r,l,C,I,q,v);if(0!=(a.substep_shaping&2))for(l=0,S=.634521682242439/B.IPOW20(e.global_gain+e.scalefac_scale),f=0;f<e.sfbmax;f++)if(Q=e.width[f],0==a.pseudohalf[f])l+=Q;else for(g=l,l+=Q;g<l;++g)p[g]=d[g]>=S?p[g]:0;return this.noquant_count_bits(a,e,b)};this.best_huffman_divide=function(a,d){var e=new rb,b=d.l3_enc,l=X(23),f=X(23),
h=X(23),g=X(23);if(d.block_type!=c.SHORT_TYPE||1!=a.mode_gr){e.assign(d);if(d.block_type==c.NORM_TYPE){for(var y=d.big_values,m=0;22>=m;m++)l[m]=ia.LARGE_BITS;for(m=0;16>m;m++){var D=a.scalefac_band.l[m+1];if(D>=y)break;var q=0,k=new u(q),v=V(b,0,D,k);q=k.bits;for(var C=0;8>C;C++){var I=a.scalefac_band.l[m+C+2];if(I>=y)break;k=q;k=new u(k);I=V(b,D,I,k);k=k.bits;l[m+C]>k&&(l[m+C]=k,f[m+C]=m,h[m+C]=v,g[m+C]=I)}}E(a,e,d,b,l,f,h,g)}y=e.big_values;if(!(0==y||1<(b[y-2]|b[y-1])||(y=d.count1+2,576<y))){e.assign(d);
e.count1=y;for(D=m=0;y>e.big_values;y-=4)q=2*(2*(2*b[y-4]+b[y-3])+b[y-2])+b[y-1],m+=w.t32l[q],D+=w.t33l[q];e.big_values=y;e.count1table_select=0;m>D&&(m=D,e.count1table_select=1);e.count1bits=m;e.block_type==c.NORM_TYPE?E(a,e,d,b,l,f,h,g):(e.part2_3_length=m,m=a.scalefac_band.l[8],m>y&&(m=y),0<m&&(a=new u(e.part2_3_length),e.table_select[0]=V(b,0,m,a),e.part2_3_length=a.bits),y>m&&(a=new u(e.part2_3_length),e.table_select[1]=V(b,m,y,a),e.part2_3_length=a.bits),d.part2_3_length>e.part2_3_length&&d.assign(e))}}};
var b=[1,1,1,1,8,2,2,2,4,4,4,8,8,8,16,16],v=[1,2,4,8,1,2,4,8,2,4,8,2,4,8,4,8],a=[0,0,0,0,3,1,1,1,2,2,2,3,3,3,4,4],m=[0,1,2,3,0,1,2,3,1,2,3,1,2,3,2,3];qb.slen1_tab=a;qb.slen2_tab=m;this.best_scalefac_store=function(d,e,p,l){var f=l.tt[e][p],g,h,r=0;for(g=h=0;g<f.sfbmax;g++){var y=f.width[g];h+=y;for(y=-y;0>y&&0==f.l3_enc[y+h];y++);0==y&&(f.scalefac[g]=r=-2)}if(0==f.scalefac_scale&&0==f.preflag){for(g=h=0;g<f.sfbmax;g++)0<f.scalefac[g]&&(h|=f.scalefac[g]);if(0==(h&1)&&0!=h){for(g=0;g<f.sfbmax;g++)0<
f.scalefac[g]&&(f.scalefac[g]>>=1);f.scalefac_scale=r=1}}if(0==f.preflag&&f.block_type!=c.SHORT_TYPE&&2==d.mode_gr){for(g=11;g<c.SBPSY_l&&!(f.scalefac[g]<B.pretab[g]&&-2!=f.scalefac[g]);g++);if(g==c.SBPSY_l){for(g=11;g<c.SBPSY_l;g++)0<f.scalefac[g]&&(f.scalefac[g]-=B.pretab[g]);f.preflag=r=1}}for(g=0;4>g;g++)l.scfsi[p][g]=0;if(2==d.mode_gr&&1==e&&l.tt[0][p].block_type!=c.SHORT_TYPE&&l.tt[1][p].block_type!=c.SHORT_TYPE){e=l.tt[1][p];h=l.tt[0][p];for(r=0;r<w.scfsi_band.length-1;r++){for(g=w.scfsi_band[r];g<
w.scfsi_band[r+1]&&!(h.scalefac[g]!=e.scalefac[g]&&0<=e.scalefac[g]);g++);if(g==w.scfsi_band[r+1]){for(g=w.scfsi_band[r];g<w.scfsi_band[r+1];g++)e.scalefac[g]=-1;l.scfsi[p][r]=1}}for(g=l=p=0;11>g;g++)-1!=e.scalefac[g]&&(l++,p<e.scalefac[g]&&(p=e.scalefac[g]));for(y=h=0;g<c.SBPSY_l;g++)-1!=e.scalefac[g]&&(y++,h<e.scalefac[g]&&(h=e.scalefac[g]));for(r=0;16>r;r++)p<b[r]&&h<v[r]&&(g=a[r]*l+m[r]*y,e.part2_length>g&&(e.part2_length=g,e.scalefac_compress=r));r=0}for(g=0;g<f.sfbmax;g++)-2==f.scalefac[g]&&
(f.scalefac[g]=0);0!=r&&(2==d.mode_gr?this.scale_bitcount(f):this.scale_bitcount_lsf(d,f))};var z=[0,18,36,54,54,36,54,72,54,72,90,72,90,108,108,126],e=[0,18,36,54,51,35,53,71,52,70,88,69,87,105,104,122],l=[0,10,20,30,33,21,31,41,32,42,52,43,53,63,64,74];this.scale_bitcount=function(a){var d,g=0,f=0,t=a.scalefac;if(a.block_type==c.SHORT_TYPE){var m=z;0!=a.mixed_block_flag&&(m=e)}else if(m=l,0==a.preflag){for(d=11;d<c.SBPSY_l&&!(t[d]<B.pretab[d]);d++);if(d==c.SBPSY_l)for(a.preflag=1,d=11;d<c.SBPSY_l;d++)t[d]-=
B.pretab[d]}for(d=0;d<a.sfbdivide;d++)g<t[d]&&(g=t[d]);for(;d<a.sfbmax;d++)f<t[d]&&(f=t[d]);a.part2_length=ia.LARGE_BITS;for(d=0;16>d;d++)g<b[d]&&f<v[d]&&a.part2_length>m[d]&&(a.part2_length=m[d],a.scalefac_compress=d);return a.part2_length==ia.LARGE_BITS};var d=[[15,15,7,7],[15,15,7,0],[7,3,0,0],[15,31,31,0],[7,7,7,0],[3,3,0,0]];this.scale_bitcount_lsf=function(a,e){var b,f,l,m,h=X(4),x=e.scalefac;a=0!=e.preflag?2:0;for(l=0;4>l;l++)h[l]=0;if(e.block_type==c.SHORT_TYPE){var y=1;var k=B.nr_of_sfb_block[a][y];
for(b=m=0;4>b;b++){var q=k[b]/3;for(l=0;l<q;l++,m++)for(f=0;3>f;f++)x[3*m+f]>h[b]&&(h[b]=x[3*m+f])}}else for(y=0,k=B.nr_of_sfb_block[a][y],b=m=0;4>b;b++)for(q=k[b],l=0;l<q;l++,m++)x[m]>h[b]&&(h[b]=x[m]);q=!1;for(b=0;4>b;b++)h[b]>d[a][b]&&(q=!0);if(!q){e.sfb_partition_table=B.nr_of_sfb_block[a][y];for(b=0;4>b;b++)e.slen[b]=g[h[b]];y=e.slen[0];b=e.slen[1];h=e.slen[2];f=e.slen[3];switch(a){case 0:e.scalefac_compress=(5*y+b<<4)+(h<<2)+f;break;case 1:e.scalefac_compress=400+(5*y+b<<2)+h;break;case 2:e.scalefac_compress=
500+3*y+b;break;default:T.err.printf("intensity stereo not implemented yet\n")}}if(!q)for(b=e.part2_length=0;4>b;b++)e.part2_length+=e.slen[b]*e.sfb_partition_table[b];return q};var g=[0,1,2,2,3,3,3,3,4,4,4,4,4,4,4,4];this.huffman_init=function(a){for(var d=2;576>=d;d+=2){for(var e=0,b;a.scalefac_band.l[++e]<d;);for(b=ha[e][0];a.scalefac_band.l[b+1]>d;)b--;0>b&&(b=ha[e][0]);a.bv_scf[d-2]=b;for(b=ha[e][1];a.scalefac_band.l[b+a.bv_scf[d-2]+2]>d;)b--;0>b&&(b=ha[e][1]);a.bv_scf[d-1]=b}}}function xc(){var c;
this.setModules=function(k){c=k};this.ResvFrameBegin=function(k,n){var u=k.internal_flags,E=u.l3_side,B=c.getframebits(k);n.bits=(B-8*u.sideinfo_len)/u.mode_gr;var w=2048*u.mode_gr-8;if(320<k.brate)var f=8*int(1E3*k.brate/(k.out_samplerate/1152)/8+.5);else f=11520,k.strict_ISO&&(f=8*int(32E4/(k.out_samplerate/1152)/8+.5));u.ResvMax=f-B;u.ResvMax>w&&(u.ResvMax=w);if(0>u.ResvMax||k.disable_reservoir)u.ResvMax=0;k=n.bits*u.mode_gr+Math.min(u.ResvSize,u.ResvMax);k>f&&(k=f);E.resvDrain_pre=0;null!=u.pinfo&&
(u.pinfo.mean_bits=n.bits/2,u.pinfo.resvsize=u.ResvSize);return k};this.ResvMaxBits=function(c,n,u,E){var k=c.internal_flags,w=k.ResvSize,f=k.ResvMax;0!=E&&(w+=n);0!=(k.substep_shaping&1)&&(f*=.9);u.bits=n;10*w>9*f?(E=w-9*f/10,u.bits+=E,k.substep_shaping|=128):(E=0,k.substep_shaping&=127,c.disable_reservoir||0!=(k.substep_shaping&1)||(u.bits-=.1*n));c=w<6*k.ResvMax/10?w:6*k.ResvMax/10;c-=E;0>c&&(c=0);return c};this.ResvAdjust=function(c,n){c.ResvSize-=n.part2_3_length+n.part2_length};this.ResvFrameEnd=
function(c,n){var k,u=c.l3_side;c.ResvSize+=n*c.mode_gr;n=0;u.resvDrain_post=0;u.resvDrain_pre=0;0!=(k=c.ResvSize%8)&&(n+=k);k=c.ResvSize-n-c.ResvMax;0<k&&(n+=k);k=Math.min(8*u.main_data_begin,n)/8;u.resvDrain_pre+=8*k;n-=8*k;c.ResvSize-=8*k;u.main_data_begin-=k;u.resvDrain_post+=n;c.ResvSize-=n}}function qa(){function u(a,e,b){for(;0<b;){if(0==D){D=8;q++;if(a.header[a.w_ptr].write_timing==g){var c=a;T.arraycopy(c.header[c.w_ptr].buf,0,d,q,c.sideinfo_len);q+=c.sideinfo_len;g+=8*c.sideinfo_len;c.w_ptr=
c.w_ptr+1&da.MAX_HEADER_BUF-1}d[q]=0}c=Math.min(b,D);b-=c;D-=c;d[q]|=e>>b<<D;g+=c}}function k(a,d){var b=a.internal_flags,c;8<=d&&(u(b,76,8),d-=8);8<=d&&(u(b,65,8),d-=8);8<=d&&(u(b,77,8),d-=8);8<=d&&(u(b,69,8),d-=8);if(32<=d){var h=e.getLameShortVersion();if(32<=d)for(c=0;c<h.length&&8<=d;++c)d-=8,u(b,h.charAt(c),8)}for(;1<=d;--d)u(b,b.ancillary_flag,1),b.ancillary_flag^=a.disable_reservoir?0:1}function n(a,d,e){for(var b=a.header[a.h_ptr].ptr;0<e;){var h=Math.min(e,8-(b&7));e-=h;a.header[a.h_ptr].buf[b>>
3]|=d>>e<<8-(b&7)-h;b+=h}a.header[a.h_ptr].ptr=b}function V(a,d){a<<=8;for(var e=0;8>e;e++)a<<=1,d<<=1,0!=((d^a)&65536)&&(d^=32773);return d}function E(a,d){var e=w.ht[d.count1table_select+32],b,h=0,c=d.big_values,g=d.big_values;for(b=(d.count1-d.big_values)/4;0<b;--b){var l=0,f=0;var p=d.l3_enc[c+0];0!=p&&(f+=8,0>d.xr[g+0]&&l++);p=d.l3_enc[c+1];0!=p&&(f+=4,l*=2,0>d.xr[g+1]&&l++);p=d.l3_enc[c+2];0!=p&&(f+=2,l*=2,0>d.xr[g+2]&&l++);p=d.l3_enc[c+3];0!=p&&(f++,l*=2,0>d.xr[g+3]&&l++);c+=4;g+=4;u(a,l+e.table[f],
e.hlen[f]);h+=e.hlen[f]}return h}function B(a,d,e,b,h){var c=w.ht[d],g=0;if(0==d)return g;for(;e<b;e+=2){var l=0,f=0,p=c.xlen,r=c.xlen,m=0,C=h.l3_enc[e],k=h.l3_enc[e+1];0!=C&&(0>h.xr[e]&&m++,l--);15<d&&(14<C&&(m|=C-15<<1,f=p,C=15),14<k&&(r=k-15,m<<=p,m|=r,f+=p,k=15),r=16);0!=k&&(m<<=1,0>h.xr[e+1]&&m++,l--);C=C*r+k;f-=l;l+=c.hlen[C];u(a,c.table[C],l);u(a,m,f);g+=l+f}return g}function K(a,d){var e=3*a.scalefac_band.s[3];e>d.big_values&&(e=d.big_values);var b=B(a,d.table_select[0],0,e,d);return b+=B(a,
d.table_select[1],e,d.big_values,d)}function f(a,d){var e=d.big_values;var b=d.region0_count+1;var h=a.scalefac_band.l[b];b+=d.region1_count+1;var c=a.scalefac_band.l[b];h>e&&(h=e);c>e&&(c=e);b=B(a,d.table_select[0],0,h,d);b+=B(a,d.table_select[1],h,c,d);return b+=B(a,d.table_select[2],c,e,d)}function b(){this.total=0}function v(d,e){var b=d.internal_flags;var c=b.w_ptr;var h=b.h_ptr-1;-1==h&&(h=da.MAX_HEADER_BUF-1);var l=b.header[h].write_timing-g;e.total=l;if(0<=l){var f=1+h-c;h<c&&(f=1+h-c+da.MAX_HEADER_BUF);
l-=8*f*b.sideinfo_len}d=a.getframebits(d);l+=d;e.total+=d;e.total=0!=e.total%8?1+e.total/8:e.total/8;e.total+=q+1;0>l&&T.err.println("strange error flushing buffer ... \n");return l}var a=this,m=null,z=null,e=null,l=null;this.setModules=function(a,d,b,c){m=a;z=d;e=b;l=c};var d=null,g=0,q=0,D=0;this.getframebits=function(a){var d=a.internal_flags;return 8*(0|72E3*(a.version+1)*(0!=d.bitrate_index?w.bitrate_table[a.version][d.bitrate_index]:a.brate)/a.out_samplerate+d.padding)};this.CRC_writeheader=
function(a,d){var e=V(d[2]&255,65535);e=V(d[3]&255,e);for(var b=6;b<a.sideinfo_len;b++)e=V(d[b]&255,e);d[4]=byte(e>>8);d[5]=byte(e&255)};this.flush_bitstream=function(a){var d=a.internal_flags,e;var c=d.l3_side;0>(e=v(a,new b))||(k(a,e),d.ResvSize=0,c.main_data_begin=0,d.findReplayGain&&(c=m.GetTitleGain(d.rgdata),d.RadioGain=Math.floor(10*c+.5)|0),d.findPeakSample&&(d.noclipGainChange=Math.ceil(200*Math.log10(d.PeakSample/32767))|0,0<d.noclipGainChange?EQ(a.scale,1)||EQ(a.scale,0)?d.noclipScale=
Math.floor(32767/d.PeakSample*100)/100:d.noclipScale=-1:d.noclipScale=-1))};this.add_dummy_byte=function(a,e,b){a=a.internal_flags;for(var c;0<b--;){c=e;for(var h=8;0<h;){0==D&&(D=8,q++,d[q]=0);var l=Math.min(h,D);h-=l;D-=l;d[q]|=c>>h<<D;g+=l}for(c=0;c<da.MAX_HEADER_BUF;++c)a.header[c].write_timing+=8}};this.format_bitstream=function(a){var d=a.internal_flags;var e=d.l3_side;var l=this.getframebits(a);k(a,e.resvDrain_pre);var h=a.internal_flags,p,y;var m=h.l3_side;h.header[h.h_ptr].ptr=0;na.fill(h.header[h.h_ptr].buf,
0,h.sideinfo_len,0);16E3>a.out_samplerate?n(h,4094,12):n(h,4095,12);n(h,a.version,1);n(h,1,2);n(h,a.error_protection?0:1,1);n(h,h.bitrate_index,4);n(h,h.samplerate_index,2);n(h,h.padding,1);n(h,a.extension,1);n(h,a.mode.ordinal(),2);n(h,h.mode_ext,2);n(h,a.copyright,1);n(h,a.original,1);n(h,a.emphasis,2);a.error_protection&&n(h,0,16);if(1==a.version){n(h,m.main_data_begin,9);2==h.channels_out?n(h,m.private_bits,3):n(h,m.private_bits,5);for(y=0;y<h.channels_out;y++)for(p=0;4>p;p++)n(h,m.scfsi[y][p],
1);for(p=0;2>p;p++)for(y=0;y<h.channels_out;y++){var q=m.tt[p][y];n(h,q.part2_3_length+q.part2_length,12);n(h,q.big_values/2,9);n(h,q.global_gain,8);n(h,q.scalefac_compress,4);q.block_type!=c.NORM_TYPE?(n(h,1,1),n(h,q.block_type,2),n(h,q.mixed_block_flag,1),14==q.table_select[0]&&(q.table_select[0]=16),n(h,q.table_select[0],5),14==q.table_select[1]&&(q.table_select[1]=16),n(h,q.table_select[1],5),n(h,q.subblock_gain[0],3),n(h,q.subblock_gain[1],3),n(h,q.subblock_gain[2],3)):(n(h,0,1),14==q.table_select[0]&&
(q.table_select[0]=16),n(h,q.table_select[0],5),14==q.table_select[1]&&(q.table_select[1]=16),n(h,q.table_select[1],5),14==q.table_select[2]&&(q.table_select[2]=16),n(h,q.table_select[2],5),n(h,q.region0_count,4),n(h,q.region1_count,3));n(h,q.preflag,1);n(h,q.scalefac_scale,1);n(h,q.count1table_select,1)}}else for(n(h,m.main_data_begin,8),n(h,m.private_bits,h.channels_out),y=p=0;y<h.channels_out;y++)q=m.tt[p][y],n(h,q.part2_3_length+q.part2_length,12),n(h,q.big_values/2,9),n(h,q.global_gain,8),n(h,
q.scalefac_compress,9),q.block_type!=c.NORM_TYPE?(n(h,1,1),n(h,q.block_type,2),n(h,q.mixed_block_flag,1),14==q.table_select[0]&&(q.table_select[0]=16),n(h,q.table_select[0],5),14==q.table_select[1]&&(q.table_select[1]=16),n(h,q.table_select[1],5),n(h,q.subblock_gain[0],3),n(h,q.subblock_gain[1],3),n(h,q.subblock_gain[2],3)):(n(h,0,1),14==q.table_select[0]&&(q.table_select[0]=16),n(h,q.table_select[0],5),14==q.table_select[1]&&(q.table_select[1]=16),n(h,q.table_select[1],5),14==q.table_select[2]&&
(q.table_select[2]=16),n(h,q.table_select[2],5),n(h,q.region0_count,4),n(h,q.region1_count,3)),n(h,q.scalefac_scale,1),n(h,q.count1table_select,1);a.error_protection&&CRC_writeheader(h,h.header[h.h_ptr].buf);m=h.h_ptr;h.h_ptr=m+1&da.MAX_HEADER_BUF-1;h.header[h.h_ptr].write_timing=h.header[m].write_timing+l;h.h_ptr==h.w_ptr&&T.err.println("Error: MAX_HEADER_BUF too small in bitstream.c \n");h=8*d.sideinfo_len;var D=0,B=a.internal_flags,z=B.l3_side;if(1==a.version)for(m=0;2>m;m++)for(y=0;y<B.channels_out;y++){var C=
z.tt[m][y],I=qb.slen1_tab[C.scalefac_compress],Q=qb.slen2_tab[C.scalefac_compress];for(p=q=0;p<C.sfbdivide;p++)-1!=C.scalefac[p]&&(u(B,C.scalefac[p],I),q+=I);for(;p<C.sfbmax;p++)-1!=C.scalefac[p]&&(u(B,C.scalefac[p],Q),q+=Q);q=C.block_type==c.SHORT_TYPE?q+K(B,C):q+f(B,C);q+=E(B,C);D+=q}else for(y=m=0;y<B.channels_out;y++){C=z.tt[m][y];var S=0;Q=p=q=0;if(C.block_type==c.SHORT_TYPE){for(;4>Q;Q++){var w=C.sfb_partition_table[Q]/3,Z=C.slen[Q];for(I=0;I<w;I++,p++)u(B,Math.max(C.scalefac[3*p],0),Z),u(B,
Math.max(C.scalefac[3*p+1],0),Z),u(B,Math.max(C.scalefac[3*p+2],0),Z),S+=3*Z}q+=K(B,C)}else{for(;4>Q;Q++)for(w=C.sfb_partition_table[Q],Z=C.slen[Q],I=0;I<w;I++,p++)u(B,Math.max(C.scalefac[p],0),Z),S+=Z;q+=f(B,C)}q+=E(B,C);D+=S+q}h+=D;k(a,e.resvDrain_post);h+=e.resvDrain_post;e.main_data_begin+=(l-h)/8;v(a,new b)!=d.ResvSize&&T.err.println("Internal buffer inconsistency. flushbits <> ResvSize");8*e.main_data_begin!=d.ResvSize&&(T.err.printf("bit reservoir error: \nl3_side.main_data_begin: %d \nResvoir size:             %d \nresv drain (post)         %d \nresv drain (pre)          %d \nheader and sideinfo:      %d \ndata bits:                %d \ntotal bits:               %d (remainder: %d) \nbitsperframe:             %d \n",
8*e.main_data_begin,d.ResvSize,e.resvDrain_post,e.resvDrain_pre,8*d.sideinfo_len,h-e.resvDrain_post-8*d.sideinfo_len,h,h%8,l),T.err.println("This is a fatal error.  It has several possible causes:"),T.err.println("90%%  LAME compiled with buggy version of gcc using advanced optimizations"),T.err.println(" 9%%  Your system is overclocked"),T.err.println(" 1%%  bug in LAME encoding library"),d.ResvSize=8*e.main_data_begin);if(1E9<g){for(a=0;a<da.MAX_HEADER_BUF;++a)d.header[a].write_timing-=g;g=0}return 0};
this.copy_buffer=function(a,e,b,c,h){var g=q+1;if(0>=g)return 0;if(0!=c&&g>c)return-1;T.arraycopy(d,0,e,b,g);q=-1;D=0;if(0!=h&&(c=X(1),c[0]=a.nMusicCRC,l.updateMusicCRC(c,e,b,g),a.nMusicCRC=c[0],0<g&&(a.VBR_seek_table.nBytesWritten+=g),a.decode_on_the_fly)){c=ca([2,1152]);h=g;for(var f=-1,p;0!=f;)if(f=z.hip_decode1_unclipped(a.hip,e,b,h,c[0],c[1]),h=0,-1==f&&(f=0),0<f){if(a.findPeakSample){for(p=0;p<f;p++)c[0][p]>a.PeakSample?a.PeakSample=c[0][p]:-c[0][p]>a.PeakSample&&(a.PeakSample=-c[0][p]);if(1<
a.channels_out)for(p=0;p<f;p++)c[1][p]>a.PeakSample?a.PeakSample=c[1][p]:-c[1][p]>a.PeakSample&&(a.PeakSample=-c[1][p])}if(a.findReplayGain&&m.AnalyzeSamples(a.rgdata,c[0],0,c[1],0,f,a.channels_out)==Y.GAIN_ANALYSIS_ERROR)return-6}}return g};this.init_bit_stream_w=function(a){d=new Int8Array(W.LAME_MAXMP3BUFFER);a.h_ptr=a.w_ptr=0;a.header[a.h_ptr].write_timing=0;q=-1;g=D=0}}function zb(){function c(a,b){var d=a[b+0]&255;d=d<<8|a[b+1]&255;d=d<<8|a[b+2]&255;return d=d<<8|a[b+3]&255}function k(a,b,d){a[b+
0]=d>>24&255;a[b+1]=d>>16&255;a[b+2]=d>>8&255;a[b+3]=d&255}function n(a,b,d){a[b+0]=d>>8&255;a[b+1]=d&255}function V(a,b,d){return 255&(a<<b|d&~(-1<<b))}function E(a,b){var d=a.internal_flags;b[0]=V(b[0],8,255);b[1]=V(b[1],3,7);b[1]=V(b[1],1,16E3>a.out_samplerate?0:1);b[1]=V(b[1],1,a.version);b[1]=V(b[1],2,1);b[1]=V(b[1],1,a.error_protection?0:1);b[2]=V(b[2],4,d.bitrate_index);b[2]=V(b[2],2,d.samplerate_index);b[2]=V(b[2],1,0);b[2]=V(b[2],1,a.extension);b[3]=V(b[3],2,a.mode.ordinal());b[3]=V(b[3],
2,d.mode_ext);b[3]=V(b[3],1,a.copyright);b[3]=V(b[3],1,a.original);b[3]=V(b[3],2,a.emphasis);b[0]=255;d=b[1]&241;var e=1==a.version?128:16E3>a.out_samplerate?32:64;a.VBR==G.vbr_off&&(e=a.brate);e=a.free_format?0:255&16*K.BitrateIndex(e,a.version,a.out_samplerate);b[1]=1==a.version?255&(d|10):255&(d|2);d=b[2]&13;b[2]=255&(e|d)}function B(a,b){return b=b>>8^z[(b^a)&255]}var K,f,b;this.setModules=function(a,c,d){K=a;f=c;b=d};var v=zb.NUMTOCENTRIES,a=zb.MAXFRAMESIZE,m=v+4+4+4+4+4+9+1+1+8+1+1+3+1+1+2+
4+2+2,z=[0,49345,49537,320,49921,960,640,49729,50689,1728,1920,51009,1280,50625,50305,1088,52225,3264,3456,52545,3840,53185,52865,3648,2560,51905,52097,2880,51457,2496,2176,51265,55297,6336,6528,55617,6912,56257,55937,6720,7680,57025,57217,8E3,56577,7616,7296,56385,5120,54465,54657,5440,55041,6080,5760,54849,53761,4800,4992,54081,4352,53697,53377,4160,61441,12480,12672,61761,13056,62401,62081,12864,13824,63169,63361,14144,62721,13760,13440,62529,15360,64705,64897,15680,65281,16320,16E3,65089,64001,
15040,15232,64321,14592,63937,63617,14400,10240,59585,59777,10560,60161,11200,10880,59969,60929,11968,12160,61249,11520,60865,60545,11328,58369,9408,9600,58689,9984,59329,59009,9792,8704,58049,58241,9024,57601,8640,8320,57409,40961,24768,24960,41281,25344,41921,41601,25152,26112,42689,42881,26432,42241,26048,25728,42049,27648,44225,44417,27968,44801,28608,28288,44609,43521,27328,27520,43841,26880,43457,43137,26688,30720,47297,47489,31040,47873,31680,31360,47681,48641,32448,32640,48961,32E3,48577,
48257,31808,46081,29888,30080,46401,30464,47041,46721,30272,29184,45761,45953,29504,45313,29120,28800,45121,20480,37057,37249,20800,37633,21440,21120,37441,38401,22208,22400,38721,21760,38337,38017,21568,39937,23744,23936,40257,24320,40897,40577,24128,23040,39617,39809,23360,39169,22976,22656,38977,34817,18624,18816,35137,19200,35777,35457,19008,19968,36545,36737,20288,36097,19904,19584,35905,17408,33985,34177,17728,34561,18368,18048,34369,33281,17088,17280,33601,16640,33217,32897,16448];this.addVbrFrame=
function(a){var b=a.internal_flags;var d=b.VBR_seek_table;a=w.bitrate_table[a.version][b.bitrate_index];d.nVbrNumFrames++;d.sum+=a;d.seen++;if(!(d.seen<d.want)&&(d.pos<d.size&&(d.bag[d.pos]=d.sum,d.pos++,d.seen=0),d.pos==d.size)){for(a=1;a<d.size;a+=2)d.bag[a/2]=d.bag[a];d.want*=2;d.pos/=2}};this.getVbrTag=function(a){var b=new VBRTagData,d=0;b.flags=0;var e=a[d+1]>>3&1,f=a[d+2]>>2&3,m=a[d+3]>>6&3,p=a[d+2]>>4&15;p=w.bitrate_table[e][p];b.samprate=14==a[d+1]>>4?w.samplerate_table[2][f]:w.samplerate_table[e][f];
f=d=0!=e?3!=m?d+36:d+21:3!=m?d+21:d+13;if(!(new String(a,f,4(),null)).equals("Xing")&&!(new String(a,f,4(),null)).equals("Info"))return null;d+=4;b.hId=e;f=b.flags=c(a,d);d+=4;0!=(f&1)&&(b.frames=c(a,d),d+=4);0!=(f&2)&&(b.bytes=c(a,d),d+=4);if(0!=(f&4)){if(null!=b.toc)for(m=0;m<v;m++)b.toc[m]=a[d+m];d+=v}b.vbrScale=-1;0!=(f&8)&&(b.vbrScale=c(a,d),d+=4);b.headersize=72E3*(e+1)*p/b.samprate;d+=21;e=a[d+0]<<4;e+=a[d+1]>>4;p=(a[d+1]&15)<<8;p+=a[d+2]&255;if(0>e||3E3<e)e=-1;if(0>p||3E3<p)p=-1;b.encDelay=
e;b.encPadding=p;return b};this.InitVbrTag=function(b){var e=b.internal_flags;var d=1==b.version?128:16E3>b.out_samplerate?32:64;b.VBR==G.vbr_off&&(d=b.brate);d=72E3*(b.version+1)*d/b.out_samplerate;var c=e.sideinfo_len+m;e.VBR_seek_table.TotalFrameSize=d;if(d<c||d>a)b.bWriteVbrTag=!1;else for(e.VBR_seek_table.nVbrNumFrames=0,e.VBR_seek_table.nBytesWritten=0,e.VBR_seek_table.sum=0,e.VBR_seek_table.seen=0,e.VBR_seek_table.want=1,e.VBR_seek_table.pos=0,null==e.VBR_seek_table.bag&&(e.VBR_seek_table.bag=
new int[400],e.VBR_seek_table.size=400),d=new Int8Array(a),E(b,d),e=e.VBR_seek_table.TotalFrameSize,c=0;c<e;++c)f.add_dummy_byte(b,d[c]&255,1)};this.updateMusicCRC=function(a,b,d,c){for(var e=0;e<c;++e)a[0]=B(b[d+e],a[0])};this.getLameTagFrame=function(a,c){var d=a.internal_flags;if(!a.bWriteVbrTag||d.Class_ID!=W.LAME_ID||0>=d.VBR_seek_table.pos)return 0;if(c.length<d.VBR_seek_table.TotalFrameSize)return d.VBR_seek_table.TotalFrameSize;na.fill(c,0,d.VBR_seek_table.TotalFrameSize,0);E(a,c);var e=new Int8Array(v);
if(a.free_format)for(var l=1;l<v;++l)e[l]=255&255*l/100;else{var m=d.VBR_seek_table;if(!(0>=m.pos))for(l=1;l<v;++l){var p=0|Math.floor(l/v*m.pos);p>m.pos-1&&(p=m.pos-1);p=0|256*m.bag[p]/m.sum;255<p&&(p=255);e[l]=255&p}}p=d.sideinfo_len;a.error_protection&&(p-=2);c[p++]=0;c[p++]=0;c[p++]=0;c[p++]=0;k(c,p,15);p+=4;k(c,p,d.VBR_seek_table.nVbrNumFrames);p+=4;m=d.VBR_seek_table.nBytesWritten+d.VBR_seek_table.TotalFrameSize;k(c,p,0|m);p+=4;T.arraycopy(e,0,c,p,e.length);p+=e.length;a.error_protection&&f.CRC_writeheader(d,
c);var r=0;for(l=0;l<p;l++)r=B(c[l],r);e=p;l=r;var t=a.internal_flags;p=0;r=a.encoder_delay;var u=a.encoder_padding,h=100-10*a.VBR_q-a.quality,x=b.getLameVeryShortVersion();var y=[1,5,3,2,4,0,3];var A=0|(255<a.lowpassfreq/100+.5?255:a.lowpassfreq/100+.5),z=0,w=0,O=a.internal_flags.noise_shaping,F=0,C,I=0!=(a.exp_nspsytune&1);var Q=0!=(a.exp_nspsytune&2);var S=C=!1,ma=a.internal_flags.nogap_total,Z=a.internal_flags.nogap_current,L=a.ATHtype;switch(a.VBR){case vbr_abr:var V=a.VBR_mean_bitrate_kbps;
break;case vbr_off:V=a.brate;break;default:V=a.VBR_min_bitrate_kbps}y=0+(a.VBR.ordinal()<y.length?y[a.VBR.ordinal()]:0);t.findReplayGain&&(510<t.RadioGain&&(t.RadioGain=510),-510>t.RadioGain&&(t.RadioGain=-510),w=11264,w=0<=t.RadioGain?w|t.RadioGain:w|512|-t.RadioGain);t.findPeakSample&&(z=Math.abs(0|t.PeakSample/32767*Math.pow(2,23)+.5));-1!=ma&&(0<Z&&(S=!0),Z<ma-1&&(C=!0));I=L+((I?1:0)<<4)+((Q?1:0)<<5)+((C?1:0)<<6)+((S?1:0)<<7);0>h&&(h=0);switch(a.mode){case MONO:Q=0;break;case STEREO:Q=1;break;
case DUAL_CHANNEL:Q=2;break;case JOINT_STEREO:Q=a.force_ms?4:3;break;default:Q=7}C=32E3>=a.in_samplerate?0:48E3==a.in_samplerate?2:48E3<a.in_samplerate?3:1;if(a.short_blocks==ra.short_block_forced||a.short_blocks==ra.short_block_dispensed||-1==a.lowpassfreq&&-1==a.highpassfreq||a.scale_left<a.scale_right||a.scale_left>a.scale_right||a.disable_reservoir&&320>a.brate||a.noATH||a.ATHonly||0==L||32E3>=a.in_samplerate)F=1;O=O+(Q<<2)+(F<<5)+(C<<6);t=t.nMusicCRC;k(c,e+p,h);p+=4;for(h=0;9>h;h++)c[e+p+h]=
255&x.charAt(h);p+=9;c[e+p]=255&y;p++;c[e+p]=255&A;p++;k(c,e+p,z);p+=4;n(c,e+p,w);p+=2;n(c,e+p,0);p+=2;c[e+p]=255&I;p++;c[e+p]=255<=V?255:255&V;p++;c[e+p]=255&r>>4;c[e+p+1]=255&(r<<4)+(u>>8);c[e+p+2]=255&u;p+=3;c[e+p]=255&O;p++;c[e+p++]=0;n(c,e+p,a.preset);p+=2;k(c,e+p,m);p+=4;n(c,e+p,t);p+=2;for(a=0;a<p;a++)l=B(c[e+a],l);n(c,e+p,l);return d.VBR_seek_table.TotalFrameSize};this.putVbrTag=function(b,c){if(0>=b.internal_flags.VBR_seek_table.pos)return-1;c.seek(c.length());if(0==c.length())return-1;c.seek(0);
var d=new Int8Array(10);c.readFully(d);d=(new String(d,"ISO-8859-1")).startsWith("ID3")?0:((d[6]&127)<<21|(d[7]&127)<<14|(d[8]&127)<<7|d[9]&127)+d.length;c.seek(d);d=new Int8Array(a);b=getLameTagFrame(b,d);if(b>d.length)return-1;if(1>b)return 0;c.write(d,0,b);return 0}}function U(c,k,n,w){this.xlen=c;this.linmax=k;this.table=n;this.hlen=w}function xa(c){this.bits=c}function yc(){this.setModules=function(c,k){}}function sb(){this.bits=this.over_SSD=this.over_count=this.max_noise=this.tot_noise=this.over_noise=
0}function zc(){this.scale_right=this.scale_left=this.scale=this.out_samplerate=this.in_samplerate=this.num_channels=this.num_samples=this.class_id=0;this.decode_only=this.bWriteVbrTag=this.analysis=!1;this.quality=0;this.mode=la.STEREO;this.write_id3tag_automatic=this.decode_on_the_fly=this.findReplayGain=this.free_format=this.force_ms=!1;this.error_protection=this.emphasis=this.extension=this.original=this.copyright=this.compression_ratio=this.brate=0;this.disable_reservoir=this.strict_ISO=!1;this.quant_comp_short=
this.quant_comp=0;this.experimentalY=!1;this.preset=this.exp_nspsytune=this.experimentalZ=0;this.VBR=null;this.maskingadjust_short=this.maskingadjust=this.highpasswidth=this.lowpasswidth=this.highpassfreq=this.lowpassfreq=this.VBR_hard_min=this.VBR_max_bitrate_kbps=this.VBR_min_bitrate_kbps=this.VBR_mean_bitrate_kbps=this.VBR_q=this.VBR_q_frac=0;this.noATH=this.ATHshort=this.ATHonly=!1;this.athaa_sensitivity=this.athaa_loudapprox=this.athaa_type=this.ATHlower=this.ATHcurve=this.ATHtype=0;this.short_blocks=
null;this.useTemporal=!1;this.msfix=this.interChRatio=0;this.tune=!1;this.lame_allocated_gfp=this.frameNum=this.framesize=this.encoder_padding=this.encoder_delay=this.version=this.tune_value_a=0;this.internal_flags=null}function Ac(){this.linprebuf=K(2*Y.MAX_ORDER);this.linpre=0;this.lstepbuf=K(Y.MAX_SAMPLES_PER_WINDOW+Y.MAX_ORDER);this.lstep=0;this.loutbuf=K(Y.MAX_SAMPLES_PER_WINDOW+Y.MAX_ORDER);this.lout=0;this.rinprebuf=K(2*Y.MAX_ORDER);this.rinpre=0;this.rstepbuf=K(Y.MAX_SAMPLES_PER_WINDOW+Y.MAX_ORDER);
this.rstep=0;this.routbuf=K(Y.MAX_SAMPLES_PER_WINDOW+Y.MAX_ORDER);this.first=this.freqindex=this.rsum=this.lsum=this.totsamp=this.sampleWindow=this.rout=0;this.A=X(0|Y.STEPS_per_dB*Y.MAX_dB);this.B=X(0|Y.STEPS_per_dB*Y.MAX_dB)}function Bc(u){this.quantize=u;this.iteration_loop=function(k,n,u,w){var B=k.internal_flags,E=K(sa.SFBMAX),f=K(576),b=X(2),v=B.l3_side;var a=new xa(0);this.quantize.rv.ResvFrameBegin(k,a);a=a.bits;for(var m=0;m<B.mode_gr;m++){var z=this.quantize.qupvt.on_pe(k,n,b,a,m,m);B.mode_ext==
c.MPG_MD_MS_LR&&(this.quantize.ms_convert(B.l3_side,m),this.quantize.qupvt.reduce_side(b,u[m],a,z));for(z=0;z<B.channels_out;z++){var e=v.tt[m][z];if(e.block_type!=c.SHORT_TYPE){var l=0;l=B.PSY.mask_adjust-l}else l=0,l=B.PSY.mask_adjust_short-l;B.masking_lower=Math.pow(10,.1*l);this.quantize.init_outer_loop(B,e);this.quantize.init_xrpow(B,e,f)&&(this.quantize.qupvt.calc_xmin(k,w[m][z],e,E),this.quantize.outer_loop(k,e,E,f,z,b[z]));this.quantize.iteration_finish_one(B,m,z)}}this.quantize.rv.ResvFrameEnd(B,
a)}}function Cc(){this.floor=this.decay=this.adjustLimit=this.adjust=this.aaSensitivityP=this.useAdjust=0;this.l=K(c.SBMAX_l);this.s=K(c.SBMAX_s);this.psfb21=K(c.PSFB21);this.psfb12=K(c.PSFB12);this.cb_l=K(c.CBANDS);this.cb_s=K(c.CBANDS);this.eql_w=K(c.BLKSIZE/2)}function za(u,k,n,w){this.l=X(1+c.SBMAX_l);this.s=X(1+c.SBMAX_s);this.psfb21=X(1+c.PSFB21);this.psfb12=X(1+c.PSFB12);var E=this.l,B=this.s;4==arguments.length&&(this.arrL=arguments[0],this.arrS=arguments[1],this.arr21=arguments[2],this.arr12=
arguments[3],T.arraycopy(this.arrL,0,E,0,Math.min(this.arrL.length,this.l.length)),T.arraycopy(this.arrS,0,B,0,Math.min(this.arrS.length,this.s.length)),T.arraycopy(this.arr21,0,this.psfb21,0,Math.min(this.arr21.length,this.psfb21.length)),T.arraycopy(this.arr12,0,this.psfb12,0,Math.min(this.arr12.length,this.psfb12.length)))}function ia(){function u(a,b){b=E.ATHformula(b,a);return b=Math.pow(10,(b-100)/10+a.ATHlower)}function k(a){this.s=a}var n=null,w=null,E=null;this.setModules=function(a,b,d){n=
a;w=b;E=d};this.IPOW20=function(b){return a[b]};var B=ia.IXMAX_VAL+2,ha=ia.Q_MAX,f=ia.Q_MAX2;this.nr_of_sfb_block=[[[6,5,5,5],[9,9,9,9],[6,9,9,9]],[[6,5,7,3],[9,9,12,6],[6,9,12,6]],[[11,10,0,0],[18,18,0,0],[15,18,0,0]],[[7,7,7,0],[12,12,12,0],[6,15,12,0]],[[6,6,6,3],[12,9,9,6],[6,12,9,6]],[[8,8,5,0],[15,12,9,0],[6,18,9,0]]];var b=[0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,2,2,3,3,3,2,0];this.pretab=b;this.sfBandIndex=[new za([0,6,12,18,24,30,36,44,54,66,80,96,116,140,168,200,238,284,336,396,464,522,576],[0,4,
8,12,18,24,32,42,56,74,100,132,174,192],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]),new za([0,6,12,18,24,30,36,44,54,66,80,96,114,136,162,194,232,278,332,394,464,540,576],[0,4,8,12,18,26,36,48,62,80,104,136,180,192],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]),new za([0,6,12,18,24,30,36,44,54,66,80,96,116,140,168,200,238,284,336,396,464,522,576],[0,4,8,12,18,26,36,48,62,80,104,134,174,192],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]),new za([0,4,8,12,16,20,24,30,36,44,52,62,74,90,110,134,162,196,238,288,342,418,576],[0,4,8,12,16,22,
30,40,52,66,84,106,136,192],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]),new za([0,4,8,12,16,20,24,30,36,42,50,60,72,88,106,128,156,190,230,276,330,384,576],[0,4,8,12,16,22,28,38,50,64,80,100,126,192],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]),new za([0,4,8,12,16,20,24,30,36,44,54,66,82,102,126,156,194,240,296,364,448,550,576],[0,4,8,12,16,22,30,42,58,78,104,138,180,192],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]),new za([0,6,12,18,24,30,36,44,54,66,80,96,116,140,168,200,238,284,336,396,464,522,576],[0,4,8,12,18,26,36,48,62,80,104,
134,174,192],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]),new za([0,6,12,18,24,30,36,44,54,66,80,96,116,140,168,200,238,284,336,396,464,522,576],[0,4,8,12,18,26,36,48,62,80,104,134,174,192],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]),new za([0,12,24,36,48,60,72,88,108,132,160,192,232,280,336,400,476,566,568,570,572,574,576],[0,8,16,24,36,52,72,96,124,160,162,164,166,192],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0])];var v=K(ha+f+1),a=K(ha),m=K(B),z=K(B);this.adj43=z;this.iteration_init=function(b){var e=b.internal_flags,d=e.l3_side;
if(0==e.iteration_init_init){e.iteration_init_init=1;d.main_data_begin=0;d=b.internal_flags.ATH.l;for(var g=b.internal_flags.ATH.psfb21,q=b.internal_flags.ATH.s,k=b.internal_flags.ATH.psfb12,p=b.internal_flags,r=b.out_samplerate,t=0;t<c.SBMAX_l;t++){var J=p.scalefac_band.l[t],h=p.scalefac_band.l[t+1];for(d[t]=Ma.MAX_VALUE;J<h;J++){var x=J*r/1152;x=u(b,x);d[t]=Math.min(d[t],x)}}for(t=0;t<c.PSFB21;t++)for(J=p.scalefac_band.psfb21[t],h=p.scalefac_band.psfb21[t+1],g[t]=Ma.MAX_VALUE;J<h;J++)x=J*r/1152,
x=u(b,x),g[t]=Math.min(g[t],x);for(t=0;t<c.SBMAX_s;t++){J=p.scalefac_band.s[t];h=p.scalefac_band.s[t+1];for(q[t]=Ma.MAX_VALUE;J<h;J++)x=J*r/384,x=u(b,x),q[t]=Math.min(q[t],x);q[t]*=p.scalefac_band.s[t+1]-p.scalefac_band.s[t]}for(t=0;t<c.PSFB12;t++){J=p.scalefac_band.psfb12[t];h=p.scalefac_band.psfb12[t+1];for(k[t]=Ma.MAX_VALUE;J<h;J++)x=J*r/384,x=u(b,x),k[t]=Math.min(k[t],x);k[t]*=p.scalefac_band.s[13]-p.scalefac_band.s[12]}if(b.noATH){for(t=0;t<c.SBMAX_l;t++)d[t]=1E-20;for(t=0;t<c.PSFB21;t++)g[t]=
1E-20;for(t=0;t<c.SBMAX_s;t++)q[t]=1E-20;for(t=0;t<c.PSFB12;t++)k[t]=1E-20}p.ATH.floor=10*Math.log10(u(b,-1));m[0]=0;for(d=1;d<B;d++)m[d]=Math.pow(d,4/3);for(d=0;d<B-1;d++)z[d]=d+1-Math.pow(.5*(m[d]+m[d+1]),.75);z[d]=.5;for(d=0;d<ha;d++)a[d]=Math.pow(2,-.1875*(d-210));for(d=0;d<=ha+f;d++)v[d]=Math.pow(2,.25*(d-210-f));n.huffman_init(e);d=b.exp_nspsytune>>2&63;32<=d&&(d-=64);g=Math.pow(10,d/4/10);d=b.exp_nspsytune>>8&63;32<=d&&(d-=64);q=Math.pow(10,d/4/10);d=b.exp_nspsytune>>14&63;32<=d&&(d-=64);k=
Math.pow(10,d/4/10);d=b.exp_nspsytune>>20&63;32<=d&&(d-=64);b=k*Math.pow(10,d/4/10);for(d=0;d<c.SBMAX_l;d++)p=6>=d?g:13>=d?q:20>=d?k:b,e.nsPsy.longfact[d]=p;for(d=0;d<c.SBMAX_s;d++)p=5>=d?g:10>=d?q:11>=d?k:b,e.nsPsy.shortfact[d]=p}};this.on_pe=function(a,b,d,c,f,m){var e=a.internal_flags,g=0,l=X(2),q;g=new xa(g);a=w.ResvMaxBits(a,c,g,m);g=g.bits;var h=g+a;h>da.MAX_BITS_PER_GRANULE&&(h=da.MAX_BITS_PER_GRANULE);for(q=m=0;q<e.channels_out;++q)d[q]=Math.min(da.MAX_BITS_PER_CHANNEL,g/e.channels_out),l[q]=
0|d[q]*b[f][q]/700-d[q],l[q]>3*c/4&&(l[q]=3*c/4),0>l[q]&&(l[q]=0),l[q]+d[q]>da.MAX_BITS_PER_CHANNEL&&(l[q]=Math.max(0,da.MAX_BITS_PER_CHANNEL-d[q])),m+=l[q];if(m>a)for(q=0;q<e.channels_out;++q)l[q]=a*l[q]/m;for(q=0;q<e.channels_out;++q)d[q]+=l[q],a-=l[q];for(q=m=0;q<e.channels_out;++q)m+=d[q];if(m>da.MAX_BITS_PER_GRANULE)for(q=0;q<e.channels_out;++q)d[q]*=da.MAX_BITS_PER_GRANULE,d[q]/=m;return h};this.reduce_side=function(a,b,d,c){b=.33*(.5-b)/.5;0>b&&(b=0);.5<b&&(b=.5);b=0|.5*b*(a[0]+a[1]);b>da.MAX_BITS_PER_CHANNEL-
a[0]&&(b=da.MAX_BITS_PER_CHANNEL-a[0]);0>b&&(b=0);125<=a[1]&&(125<a[1]-b?(a[0]<d&&(a[0]+=b),a[1]-=b):(a[0]+=a[1]-125,a[1]=125));b=a[0]+a[1];b>c&&(a[0]=c*a[0]/b,a[1]=c*a[1]/b)};this.athAdjust=function(a,b,d){b=aa.FAST_LOG10_X(b,10);a*=a;var c=0;b-=d;1E-20<a&&(c=1+aa.FAST_LOG10_X(a,10/90.30873362));0>c&&(c=0);return Math.pow(10,.1*(b*c+(d+90.30873362-94.82444863)))};this.calc_xmin=function(a,b,d,f){var e=0,g=a.internal_flags,m,l=0,k=0,v=g.ATH,h=d.xr,x=a.VBR==G.vbr_mtrh?1:0,y=g.masking_lower;if(a.VBR==
G.vbr_mtrh||a.VBR==G.vbr_mt)y=1;for(m=0;m<d.psy_lmax;m++){var A=a.VBR==G.vbr_rh||a.VBR==G.vbr_mtrh?athAdjust(v.adjust,v.l[m],v.floor):v.adjust*v.l[m];var n=d.width[m];var u=A/n;var B=2.220446049250313E-16;var z=n>>1;var C=0;do{var I=h[l]*h[l];C+=I;B+=I<u?I:u;l++;I=h[l]*h[l];C+=I;B+=I<u?I:u;l++}while(0<--z);C>A&&k++;m==c.SBPSY_l&&(u=A*g.nsPsy.longfact[m],B<u&&(B=u));0!=x&&(A=B);a.ATHonly||(B=b.en.l[m],0<B&&(u=C*b.thm.l[m]*y/B,0!=x&&(u*=g.nsPsy.longfact[m]),A<u&&(A=u)));0!=x?f[e++]=A:f[e++]=A*g.nsPsy.longfact[m]}C=
575;if(d.block_type!=c.SHORT_TYPE)for(A=576;0!=A--&&qa.EQ(h[A],0);)C=A;d.max_nonzero_coeff=C;for(var Q=d.sfb_smin;m<d.psymax;Q++,m+=3){var S;var w=a.VBR==G.vbr_rh||a.VBR==G.vbr_mtrh?athAdjust(v.adjust,v.s[Q],v.floor):v.adjust*v.s[Q];n=d.width[m];for(S=0;3>S;S++){C=0;z=n>>1;u=w/n;B=2.220446049250313E-16;do I=h[l]*h[l],C+=I,B+=I<u?I:u,l++,I=h[l]*h[l],C+=I,B+=I<u?I:u,l++;while(0<--z);C>w&&k++;Q==c.SBPSY_s&&(u=w*g.nsPsy.shortfact[Q],B<u&&(B=u));A=0!=x?B:w;a.ATHonly||a.ATHshort||(B=b.en.s[Q][S],0<B&&(u=
C*b.thm.s[Q][S]*y/B,0!=x&&(u*=g.nsPsy.shortfact[Q]),A<u&&(A=u)));0!=x?f[e++]=A:f[e++]=A*g.nsPsy.shortfact[Q]}a.useTemporal&&(f[e-3]>f[e-3+1]&&(f[e-3+1]+=(f[e-3]-f[e-3+1])*g.decay),f[e-3+1]>f[e-3+2]&&(f[e-3+2]+=(f[e-3+1]-f[e-3+2])*g.decay))}return k};this.calc_noise_core=function(a,b,d,c){var e=0,f=b.s,g=a.l3_enc;if(f>a.count1)for(;0!=d--;){var l=a.xr[f];f++;e+=l*l;l=a.xr[f];f++;e+=l*l}else if(f>a.big_values){var k=K(2);k[0]=0;for(k[1]=c;0!=d--;)l=Math.abs(a.xr[f])-k[g[f]],f++,e+=l*l,l=Math.abs(a.xr[f])-
k[g[f]],f++,e+=l*l}else for(;0!=d--;)l=Math.abs(a.xr[f])-m[g[f]]*c,f++,e+=l*l,l=Math.abs(a.xr[f])-m[g[f]]*c,f++,e+=l*l;b.s=f;return e};this.calc_noise=function(a,c,d,f,m){var e=0,g=0,l,q=0,u=0,h=0,x=-20,y=0,A=a.scalefac,n=0;for(l=f.over_SSD=0;l<a.psymax;l++){var B=a.global_gain-(A[n++]+(0!=a.preflag?b[l]:0)<<a.scalefac_scale+1)-8*a.subblock_gain[a.window[l]];if(null!=m&&m.step[l]==B){var z=m.noise[l];y+=a.width[l];d[e++]=z/c[g++];z=m.noise_log[l]}else{z=v[B+ia.Q_MAX2];var w=a.width[l]>>1;y+a.width[l]>
a.max_nonzero_coeff&&(w=a.max_nonzero_coeff-y+1,w=0<w?w>>1:0);y=new k(y);z=this.calc_noise_core(a,y,w,z);y=y.s;null!=m&&(m.step[l]=B,m.noise[l]=z);z=d[e++]=z/c[g++];z=aa.FAST_LOG10(Math.max(z,1E-20));null!=m&&(m.noise_log[l]=z)}null!=m&&(m.global_gain=a.global_gain);h+=z;0<z&&(B=Math.max(0|10*z+.5,1),f.over_SSD+=B*B,q++,u+=z);x=Math.max(x,z)}f.over_count=q;f.tot_noise=h;f.over_noise=u;f.max_noise=x;return q};this.set_pinfo=function(a,f,d,g,m){var e=a.internal_flags,l,k,q=0==f.scalefac_scale?.5:1,
v=f.scalefac,h=K(sa.SFBMAX),x=K(sa.SFBMAX),y=new sb;calc_xmin(a,d,f,h);calc_noise(f,h,x,y,null);var u=0;var n=f.sfb_lmax;f.block_type!=c.SHORT_TYPE&&0==f.mixed_block_flag&&(n=22);for(l=0;l<n;l++){var B=e.scalefac_band.l[l],z=e.scalefac_band.l[l+1],w=z-B;for(k=0;u<z;u++)k+=f.xr[u]*f.xr[u];k/=w;var C=1E15;e.pinfo.en[g][m][l]=C*k;e.pinfo.xfsf[g][m][l]=C*h[l]*x[l]/w;k=0<d.en.l[l]&&!a.ATHonly?k/d.en.l[l]:0;e.pinfo.thr[g][m][l]=C*Math.max(k*d.thm.l[l],e.ATH.l[l]);e.pinfo.LAMEsfb[g][m][l]=0;0!=f.preflag&&
11<=l&&(e.pinfo.LAMEsfb[g][m][l]=-q*b[l]);l<c.SBPSY_l&&(e.pinfo.LAMEsfb[g][m][l]-=q*v[l])}if(f.block_type==c.SHORT_TYPE)for(n=l,l=f.sfb_smin;l<c.SBMAX_s;l++){B=e.scalefac_band.s[l];z=e.scalefac_band.s[l+1];w=z-B;for(var I=0;3>I;I++){k=0;for(C=B;C<z;C++)k+=f.xr[u]*f.xr[u],u++;k=Math.max(k/w,1E-20);C=1E15;e.pinfo.en_s[g][m][3*l+I]=C*k;e.pinfo.xfsf_s[g][m][3*l+I]=C*h[n]*x[n]/w;k=0<d.en.s[l][I]?k/d.en.s[l][I]:0;if(a.ATHonly||a.ATHshort)k=0;e.pinfo.thr_s[g][m][3*l+I]=C*Math.max(k*d.thm.s[l][I],e.ATH.s[l]);
e.pinfo.LAMEsfb_s[g][m][3*l+I]=-2*f.subblock_gain[I];l<c.SBPSY_s&&(e.pinfo.LAMEsfb_s[g][m][3*l+I]-=q*v[n]);n++}}e.pinfo.LAMEqss[g][m]=f.global_gain;e.pinfo.LAMEmainbits[g][m]=f.part2_3_length+f.part2_length;e.pinfo.LAMEsfbits[g][m]=f.part2_length;e.pinfo.over[g][m]=y.over_count;e.pinfo.max_noise[g][m]=10*y.max_noise;e.pinfo.over_noise[g][m]=10*y.over_noise;e.pinfo.tot_noise[g][m]=10*y.tot_noise;e.pinfo.over_SSD[g][m]=y.over_SSD}}function Dc(){this.sfb_count1=this.global_gain=0;this.step=X(39);this.noise=
K(39);this.noise_log=K(39)}function rb(){this.xr=K(576);this.l3_enc=X(576);this.scalefac=X(sa.SFBMAX);this.mixed_block_flag=this.block_type=this.scalefac_compress=this.global_gain=this.count1=this.big_values=this.part2_3_length=this.xrpow_max=0;this.table_select=X(3);this.subblock_gain=X(4);this.sfbdivide=this.psymax=this.sfbmax=this.psy_lmax=this.sfb_smin=this.sfb_lmax=this.part2_length=this.count1table_select=this.scalefac_scale=this.preflag=this.region1_count=this.region0_count=0;this.width=X(sa.SFBMAX);
this.window=X(sa.SFBMAX);this.count1bits=0;this.sfb_partition_table=null;this.slen=X(4);this.max_nonzero_coeff=0;var c=this;this.assign=function(k){c.xr=new Float32Array(k.xr);c.l3_enc=new Int32Array(k.l3_enc);c.scalefac=new Int32Array(k.scalefac);c.xrpow_max=k.xrpow_max;c.part2_3_length=k.part2_3_length;c.big_values=k.big_values;c.count1=k.count1;c.global_gain=k.global_gain;c.scalefac_compress=k.scalefac_compress;c.block_type=k.block_type;c.mixed_block_flag=k.mixed_block_flag;c.table_select=new Int32Array(k.table_select);
c.subblock_gain=new Int32Array(k.subblock_gain);c.region0_count=k.region0_count;c.region1_count=k.region1_count;c.preflag=k.preflag;c.scalefac_scale=k.scalefac_scale;c.count1table_select=k.count1table_select;c.part2_length=k.part2_length;c.sfb_lmax=k.sfb_lmax;c.sfb_smin=k.sfb_smin;c.psy_lmax=k.psy_lmax;c.sfbmax=k.sfbmax;c.psymax=k.psymax;c.sfbdivide=k.sfbdivide;c.width=new Int32Array(k.width);c.window=new Int32Array(k.window);c.count1bits=k.count1bits;c.sfb_partition_table=k.sfb_partition_table.slice(0);
c.slen=new Int32Array(k.slen);c.max_nonzero_coeff=k.max_nonzero_coeff}}function Ec(){function u(c){this.ordinal=c}function k(c){for(var b=0;b<c.sfbmax;b++)if(0==c.scalefac[b]+c.subblock_gain[c.window[b]])return!1;return!0}var n;this.rv=null;var w;this.qupvt=null;var E,B=new yc,ha;this.setModules=function(c,b,k,a){n=c;this.rv=w=b;this.qupvt=E=k;ha=a;B.setModules(E,ha)};this.ms_convert=function(c,b){for(var f=0;576>f;++f){var a=c.tt[b][0].xr[f],m=c.tt[b][1].xr[f];c.tt[b][0].xr[f]=.5*(a+m)*aa.SQRT2;
c.tt[b][1].xr[f]=.5*(a-m)*aa.SQRT2}};this.init_xrpow=function(c,b,k){var a=0|b.max_nonzero_coeff;b.xrpow_max=0;na.fill(k,a,576,0);for(var f,v=f=0;v<=a;++v){var e=Math.abs(b.xr[v]);f+=e;k[v]=Math.sqrt(e*Math.sqrt(e));k[v]>b.xrpow_max&&(b.xrpow_max=k[v])}if(1E-20<f){k=0;0!=(c.substep_shaping&2)&&(k=1);for(a=0;a<b.psymax;a++)c.pseudohalf[a]=k;return!0}na.fill(b.l3_enc,0,576,0);return!1};this.init_outer_loop=function(f,b){b.part2_3_length=0;b.big_values=0;b.count1=0;b.global_gain=210;b.scalefac_compress=
0;b.table_select[0]=0;b.table_select[1]=0;b.table_select[2]=0;b.subblock_gain[0]=0;b.subblock_gain[1]=0;b.subblock_gain[2]=0;b.subblock_gain[3]=0;b.region0_count=0;b.region1_count=0;b.preflag=0;b.scalefac_scale=0;b.count1table_select=0;b.part2_length=0;b.sfb_lmax=c.SBPSY_l;b.sfb_smin=c.SBPSY_s;b.psy_lmax=f.sfb21_extra?c.SBMAX_l:c.SBPSY_l;b.psymax=b.psy_lmax;b.sfbmax=b.sfb_lmax;b.sfbdivide=11;for(var k=0;k<c.SBMAX_l;k++)b.width[k]=f.scalefac_band.l[k+1]-f.scalefac_band.l[k],b.window[k]=3;if(b.block_type==
c.SHORT_TYPE){var a=K(576);b.sfb_smin=0;b.sfb_lmax=0;0!=b.mixed_block_flag&&(b.sfb_smin=3,b.sfb_lmax=2*f.mode_gr+4);b.psymax=b.sfb_lmax+3*((f.sfb21_extra?c.SBMAX_s:c.SBPSY_s)-b.sfb_smin);b.sfbmax=b.sfb_lmax+3*(c.SBPSY_s-b.sfb_smin);b.sfbdivide=b.sfbmax-18;b.psy_lmax=b.sfb_lmax;var m=f.scalefac_band.l[b.sfb_lmax];T.arraycopy(b.xr,0,a,0,576);for(k=b.sfb_smin;k<c.SBMAX_s;k++)for(var n=f.scalefac_band.s[k],e=f.scalefac_band.s[k+1],l=0;3>l;l++)for(var d=n;d<e;d++)b.xr[m++]=a[3*d+l];a=b.sfb_lmax;for(k=
b.sfb_smin;k<c.SBMAX_s;k++)b.width[a]=b.width[a+1]=b.width[a+2]=f.scalefac_band.s[k+1]-f.scalefac_band.s[k],b.window[a]=0,b.window[a+1]=1,b.window[a+2]=2,a+=3}b.count1bits=0;b.sfb_partition_table=E.nr_of_sfb_block[0][0];b.slen[0]=0;b.slen[1]=0;b.slen[2]=0;b.slen[3]=0;b.max_nonzero_coeff=575;na.fill(b.scalefac,0);k=f.ATH;a=b.xr;if(b.block_type!=c.SHORT_TYPE)for(b=!1,m=c.PSFB21-1;0<=m&&!b;m--)for(n=f.scalefac_band.psfb21[m],e=f.scalefac_band.psfb21[m+1],l=E.athAdjust(k.adjust,k.psfb21[m],k.floor),1E-12<
f.nsPsy.longfact[21]&&(l*=f.nsPsy.longfact[21]),--e;e>=n;e--)if(Math.abs(a[e])<l)a[e]=0;else{b=!0;break}else for(l=0;3>l;l++)for(b=!1,m=c.PSFB12-1;0<=m&&!b;m--)for(n=3*f.scalefac_band.s[12]+(f.scalefac_band.s[13]-f.scalefac_band.s[12])*l+(f.scalefac_band.psfb12[m]-f.scalefac_band.psfb12[0]),e=n+(f.scalefac_band.psfb12[m+1]-f.scalefac_band.psfb12[m]),d=E.athAdjust(k.adjust,k.psfb12[m],k.floor),1E-12<f.nsPsy.shortfact[12]&&(d*=f.nsPsy.shortfact[12]),--e;e>=n;e--)if(Math.abs(a[e])<d)a[e]=0;else{b=!0;
break}};u.BINSEARCH_NONE=new u(0);u.BINSEARCH_UP=new u(1);u.BINSEARCH_DOWN=new u(2);this.trancate_smallspectrums=function(f,b,k,a){var m=K(sa.SFBMAX);if((0!=(f.substep_shaping&4)||b.block_type!=c.SHORT_TYPE)&&0==(f.substep_shaping&128)){E.calc_noise(b,k,m,new sb,null);for(var n=0;576>n;n++){var e=0;0!=b.l3_enc[n]&&(e=Math.abs(b.xr[n]));a[n]=e}n=0;e=8;b.block_type==c.SHORT_TYPE&&(e=6);do{var l,d,g=b.width[e];n+=g;if(!(1<=m[e]||(na.sort(a,n-g,g),qa.EQ(a[n-1],0)))){var q=(1-m[e])*k[e];var v=l=0;do{for(d=
1;v+d<g&&!qa.NEQ(a[v+n-g],a[v+n+d-g]);d++);var p=a[v+n-g]*a[v+n-g]*d;if(q<p){0!=v&&(l=a[v+n-g-1]);break}q-=p;v+=d}while(v<g);if(!qa.EQ(l,0)){do Math.abs(b.xr[n-g])<=l&&(b.l3_enc[n-g]=0);while(0<--g)}}}while(++e<b.psymax);b.part2_3_length=ha.noquant_count_bits(f,b,null)}};this.outer_loop=function(f,b,n,a,m,B){var e=f.internal_flags,l=new rb,d=K(576),g=K(sa.SFBMAX),q=new sb,v=new Dc,p=9999999,r=!1,t=!1,w=0,h,x=e.CurrentStep[m],y=!1,A=e.OldValue[m];var z=u.BINSEARCH_NONE;b.global_gain=A;for(h=B-b.part2_length;;){var H=
ha.count_bits(e,a,b,null);if(1==x||H==h)break;H>h?(z==u.BINSEARCH_DOWN&&(y=!0),y&&(x/=2),z=u.BINSEARCH_UP,H=x):(z==u.BINSEARCH_UP&&(y=!0),y&&(x/=2),z=u.BINSEARCH_DOWN,H=-x);b.global_gain+=H;0>b.global_gain&&(b.global_gain=0,y=!0);255<b.global_gain&&(b.global_gain=255,y=!0)}for(;H>h&&255>b.global_gain;)b.global_gain++,H=ha.count_bits(e,a,b,null);e.CurrentStep[m]=4<=A-b.global_gain?4:2;e.OldValue[m]=b.global_gain;b.part2_3_length=H;if(0==e.noise_shaping)return 100;E.calc_noise(b,n,g,q,v);q.bits=b.part2_3_length;
l.assign(b);m=0;for(T.arraycopy(a,0,d,0,576);!r;){do{h=new sb;y=255;x=0!=(e.substep_shaping&2)?20:3;if(e.sfb21_extra){if(1<g[l.sfbmax])break;if(l.block_type==c.SHORT_TYPE&&(1<g[l.sfbmax+1]||1<g[l.sfbmax+2]))break}A=l;H=a;z=f.internal_flags;var O=A,F=g,C=H,I=f.internal_flags;var Q=0==O.scalefac_scale?1.2968395546510096:1.6817928305074292;for(var S=0,ma=0;ma<O.sfbmax;ma++)S<F[ma]&&(S=F[ma]);ma=I.noise_shaping_amp;3==ma&&(ma=t?2:1);switch(ma){case 2:break;case 1:S=1<S?Math.pow(S,.5):.95*S;break;default:S=
1<S?1:.95*S}var Z=0;for(ma=0;ma<O.sfbmax;ma++){var L=O.width[ma];Z+=L;if(!(F[ma]<S)){if(0!=(I.substep_shaping&2)&&(I.pseudohalf[ma]=0==I.pseudohalf[ma]?1:0,0==I.pseudohalf[ma]&&2==I.noise_shaping_amp))break;O.scalefac[ma]++;for(L=-L;0>L;L++)C[Z+L]*=Q,C[Z+L]>O.xrpow_max&&(O.xrpow_max=C[Z+L]);if(2==I.noise_shaping_amp)break}}if(Q=k(A))A=!1;else if(Q=2==z.mode_gr?ha.scale_bitcount(A):ha.scale_bitcount_lsf(z,A)){if(1<z.noise_shaping)if(na.fill(z.pseudohalf,0),0==A.scalefac_scale){Q=A;for(F=O=0;F<Q.sfbmax;F++){I=
Q.width[F];C=Q.scalefac[F];0!=Q.preflag&&(C+=E.pretab[F]);O+=I;if(0!=(C&1))for(C++,I=-I;0>I;I++)H[O+I]*=1.2968395546510096,H[O+I]>Q.xrpow_max&&(Q.xrpow_max=H[O+I]);Q.scalefac[F]=C>>1}Q.preflag=0;Q.scalefac_scale=1;Q=!1}else if(A.block_type==c.SHORT_TYPE&&0<z.subblock_gain){b:{Q=z;O=A;F=H;C=O.scalefac;for(H=0;H<O.sfb_lmax;H++)if(16<=C[H]){H=!0;break b}for(I=0;3>I;I++){ma=S=0;for(H=O.sfb_lmax+I;H<O.sfbdivide;H+=3)S<C[H]&&(S=C[H]);for(;H<O.sfbmax;H+=3)ma<C[H]&&(ma=C[H]);if(!(16>S&&8>ma)){if(7<=O.subblock_gain[I]){H=
!0;break b}O.subblock_gain[I]++;S=Q.scalefac_band.l[O.sfb_lmax];for(H=O.sfb_lmax+I;H<O.sfbmax;H+=3)if(ma=O.width[H],Z=C[H],Z-=4>>O.scalefac_scale,0<=Z)C[H]=Z,S+=3*ma;else{C[H]=0;Z=E.IPOW20(210+(Z<<O.scalefac_scale+1));S+=ma*(I+1);for(L=-ma;0>L;L++)F[S+L]*=Z,F[S+L]>O.xrpow_max&&(O.xrpow_max=F[S+L]);S+=ma*(3-I-1)}Z=E.IPOW20(202);S+=O.width[H]*(I+1);for(L=-O.width[H];0>L;L++)F[S+L]*=Z,F[S+L]>O.xrpow_max&&(O.xrpow_max=F[S+L])}}H=!1}Q=H||k(A)}Q||(Q=2==z.mode_gr?ha.scale_bitcount(A):ha.scale_bitcount_lsf(z,
A));A=!Q}else A=!0;if(!A)break;0!=l.scalefac_scale&&(y=254);A=B-l.part2_length;if(0>=A)break;for(;(l.part2_3_length=ha.count_bits(e,a,l,v))>A&&l.global_gain<=y;)l.global_gain++;if(l.global_gain>y)break;if(0==q.over_count){for(;(l.part2_3_length=ha.count_bits(e,a,l,v))>p&&l.global_gain<=y;)l.global_gain++;if(l.global_gain>y)break}E.calc_noise(l,n,g,h,v);h.bits=l.part2_3_length;z=b.block_type!=c.SHORT_TYPE?f.quant_comp:f.quant_comp_short;y=q;A=h;Q=l;H=g;switch(z){default:case 9:0<y.over_count?(z=A.over_SSD<=
y.over_SSD,A.over_SSD==y.over_SSD&&(z=A.bits<y.bits)):z=0>A.max_noise&&10*A.max_noise+A.bits<=10*y.max_noise+y.bits;break;case 0:z=A.over_count<y.over_count||A.over_count==y.over_count&&A.over_noise<y.over_noise||A.over_count==y.over_count&&qa.EQ(A.over_noise,y.over_noise)&&A.tot_noise<y.tot_noise;break;case 8:z=A;F=1E-37;for(O=0;O<Q.psymax;O++)C=H[O],C=aa.FAST_LOG10(.368+.632*C*C*C),F+=C;z.max_noise=Math.max(1E-20,F);case 1:z=A.max_noise<y.max_noise;break;case 2:z=A.tot_noise<y.tot_noise;break;case 3:z=
A.tot_noise<y.tot_noise&&A.max_noise<y.max_noise;break;case 4:z=0>=A.max_noise&&.2<y.max_noise||0>=A.max_noise&&0>y.max_noise&&y.max_noise>A.max_noise-.2&&A.tot_noise<y.tot_noise||0>=A.max_noise&&0<y.max_noise&&y.max_noise>A.max_noise-.2&&A.tot_noise<y.tot_noise+y.over_noise||0<A.max_noise&&-.05<y.max_noise&&y.max_noise>A.max_noise-.1&&A.tot_noise+A.over_noise<y.tot_noise+y.over_noise||0<A.max_noise&&-.1<y.max_noise&&y.max_noise>A.max_noise-.15&&A.tot_noise+A.over_noise+A.over_noise<y.tot_noise+y.over_noise+
y.over_noise;break;case 5:z=A.over_noise<y.over_noise||qa.EQ(A.over_noise,y.over_noise)&&A.tot_noise<y.tot_noise;break;case 6:z=A.over_noise<y.over_noise||qa.EQ(A.over_noise,y.over_noise)&&(A.max_noise<y.max_noise||qa.EQ(A.max_noise,y.max_noise)&&A.tot_noise<=y.tot_noise);break;case 7:z=A.over_count<y.over_count||A.over_noise<y.over_noise}0==y.over_count&&(z=z&&A.bits<y.bits);z=z?1:0;if(0!=z)p=b.part2_3_length,q=h,b.assign(l),m=0,T.arraycopy(a,0,d,0,576);else if(0==e.full_outer_loop){if(++m>x&&0==
q.over_count)break;if(3==e.noise_shaping_amp&&t&&30<m)break;if(3==e.noise_shaping_amp&&t&&15<l.global_gain-w)break}}while(255>l.global_gain+l.scalefac_scale);3==e.noise_shaping_amp?t?r=!0:(l.assign(b),T.arraycopy(d,0,a,0,576),m=0,w=l.global_gain,t=!0):r=!0}f.VBR==G.vbr_rh||f.VBR==G.vbr_mtrh?T.arraycopy(d,0,a,0,576):0!=(e.substep_shaping&1)&&trancate_smallspectrums(e,b,n,a);return q.over_count};this.iteration_finish_one=function(c,b,k){var a=c.l3_side,f=a.tt[b][k];ha.best_scalefac_store(c,b,k,a);1==
c.use_best_huffman&&ha.best_huffman_divide(c,f);w.ResvAdjust(c,f)};this.VBR_encode_granule=function(c,b,k,a,m,n,e){var f=c.internal_flags,d=new rb,g=K(576),q=e,v=(e+n)/2,p=0,r=f.sfb21_extra;na.fill(d.l3_enc,0);do{f.sfb21_extra=v>q-42?!1:r;var t=outer_loop(c,b,k,a,m,v);0>=t?(p=1,e=b.part2_3_length,d.assign(b),T.arraycopy(a,0,g,0,576),e-=32,t=e-n,v=(e+n)/2):(n=v+32,t=e-n,v=(e+n)/2,0!=p&&(p=2,b.assign(d),T.arraycopy(g,0,a,0,576)))}while(12<t);f.sfb21_extra=r;2==p&&T.arraycopy(d.l3_enc,0,b.l3_enc,0,576)};
this.get_framebits=function(c,b){var f=c.internal_flags;f.bitrate_index=f.VBR_min_bitrate;n.getframebits(c);f.bitrate_index=1;var a=n.getframebits(c);for(var m=1;m<=f.VBR_max_bitrate;m++)f.bitrate_index=m,a=new xa(a),b[m]=w.ResvFrameBegin(c,a),a=a.bits};this.VBR_old_prepare=function(f,b,k,a,m,n,e,l,d){var g=f.internal_flags,q=1,v=0;g.bitrate_index=g.VBR_max_bitrate;var p=w.ResvFrameBegin(f,new xa(0))/g.mode_gr;get_framebits(f,n);for(var r=0;r<g.mode_gr;r++){var t=E.on_pe(f,b,l[r],p,r,0);g.mode_ext==
c.MPG_MD_MS_LR&&(ms_convert(g.l3_side,r),E.reduce_side(l[r],k[r],p,t));for(t=0;t<g.channels_out;++t){var u=g.l3_side.tt[r][t];if(u.block_type!=c.SHORT_TYPE){var h=1.28/(1+Math.exp(3.5-b[r][t]/300))-.05;h=g.PSY.mask_adjust-h}else h=2.56/(1+Math.exp(3.5-b[r][t]/300))-.14,h=g.PSY.mask_adjust_short-h;g.masking_lower=Math.pow(10,.1*h);init_outer_loop(g,u);d[r][t]=E.calc_xmin(f,a[r][t],u,m[r][t]);0!=d[r][t]&&(q=0);e[r][t]=126;v+=l[r][t]}}for(r=0;r<g.mode_gr;r++)for(t=0;t<g.channels_out;t++)v>n[g.VBR_max_bitrate]&&
(l[r][t]*=n[g.VBR_max_bitrate],l[r][t]/=v),e[r][t]>l[r][t]&&(e[r][t]=l[r][t]);return q};this.bitpressure_strategy=function(f,b,k,a){for(var m=0;m<f.mode_gr;m++)for(var n=0;n<f.channels_out;n++){for(var e=f.l3_side.tt[m][n],l=b[m][n],d=0,g=0;g<e.psy_lmax;g++)l[d++]*=1+.029*g*g/c.SBMAX_l/c.SBMAX_l;if(e.block_type==c.SHORT_TYPE)for(g=e.sfb_smin;g<c.SBMAX_s;g++)l[d++]*=1+.029*g*g/c.SBMAX_s/c.SBMAX_s,l[d++]*=1+.029*g*g/c.SBMAX_s/c.SBMAX_s,l[d++]*=1+.029*g*g/c.SBMAX_s/c.SBMAX_s;a[m][n]=0|Math.max(k[m][n],
.9*a[m][n])}};this.VBR_new_prepare=function(f,b,k,a,m,n){var e=f.internal_flags,l=1,d=0,g=0;if(f.free_format){e.bitrate_index=0;d=new xa(d);var q=w.ResvFrameBegin(f,d);d=d.bits;m[0]=q}else e.bitrate_index=e.VBR_max_bitrate,d=new xa(d),w.ResvFrameBegin(f,d),d=d.bits,get_framebits(f,m),q=m[e.VBR_max_bitrate];for(m=0;m<e.mode_gr;m++){E.on_pe(f,b,n[m],d,m,0);e.mode_ext==c.MPG_MD_MS_LR&&ms_convert(e.l3_side,m);for(var v=0;v<e.channels_out;++v){var p=e.l3_side.tt[m][v];e.masking_lower=Math.pow(10,.1*e.PSY.mask_adjust);
init_outer_loop(e,p);0!=E.calc_xmin(f,k[m][v],p,a[m][v])&&(l=0);g+=n[m][v]}}for(m=0;m<e.mode_gr;m++)for(v=0;v<e.channels_out;v++)g>q&&(n[m][v]*=q,n[m][v]/=g);return l};this.calc_target_bits=function(f,b,k,a,m,u){var e=f.internal_flags,l=e.l3_side;e.bitrate_index=e.VBR_max_bitrate;var d=new xa(0);u[0]=w.ResvFrameBegin(f,d);e.bitrate_index=1;d=n.getframebits(f)-8*e.sideinfo_len;m[0]=d/(e.mode_gr*e.channels_out);d=f.VBR_mean_bitrate_kbps*f.framesize*1E3;0!=(e.substep_shaping&1)&&(d*=1.09);d/=f.out_samplerate;
d-=8*e.sideinfo_len;d/=e.mode_gr*e.channels_out;var g=.93+.07*(11-f.compression_ratio)/5.5;.9>g&&(g=.9);1<g&&(g=1);for(f=0;f<e.mode_gr;f++){var q=0;for(m=0;m<e.channels_out;m++){a[f][m]=int(g*d);if(700<b[f][m]){var v=int((b[f][m]-700)/1.4),p=l.tt[f][m];a[f][m]=int(g*d);p.block_type==c.SHORT_TYPE&&v<d/2&&(v=d/2);v>3*d/2?v=3*d/2:0>v&&(v=0);a[f][m]+=v}a[f][m]>da.MAX_BITS_PER_CHANNEL&&(a[f][m]=da.MAX_BITS_PER_CHANNEL);q+=a[f][m]}if(q>da.MAX_BITS_PER_GRANULE)for(m=0;m<e.channels_out;++m)a[f][m]*=da.MAX_BITS_PER_GRANULE,
a[f][m]/=q}if(e.mode_ext==c.MPG_MD_MS_LR)for(f=0;f<e.mode_gr;f++)E.reduce_side(a[f],k[f],d*e.channels_out,da.MAX_BITS_PER_GRANULE);for(f=b=0;f<e.mode_gr;f++)for(m=0;m<e.channels_out;m++)a[f][m]>da.MAX_BITS_PER_CHANNEL&&(a[f][m]=da.MAX_BITS_PER_CHANNEL),b+=a[f][m];if(b>u[0])for(f=0;f<e.mode_gr;f++)for(m=0;m<e.channels_out;m++)a[f][m]*=u[0],a[f][m]/=b}}function Fc(){function u(b,c,a){for(var f=10,n=c+238-14-286,e=-15;0>e;e++){var l=k[f+-10];var d=b[n+-224]*l;var g=b[c+224]*l;l=k[f+-9];d+=b[n+-160]*
l;g+=b[c+160]*l;l=k[f+-8];d+=b[n+-96]*l;g+=b[c+96]*l;l=k[f+-7];d+=b[n+-32]*l;g+=b[c+32]*l;l=k[f+-6];d+=b[n+32]*l;g+=b[c+-32]*l;l=k[f+-5];d+=b[n+96]*l;g+=b[c+-96]*l;l=k[f+-4];d+=b[n+160]*l;g+=b[c+-160]*l;l=k[f+-3];d+=b[n+224]*l;g+=b[c+-224]*l;l=k[f+-2];d+=b[c+-256]*l;g-=b[n+256]*l;l=k[f+-1];d+=b[c+-192]*l;g-=b[n+192]*l;l=k[f+0];d+=b[c+-128]*l;g-=b[n+128]*l;l=k[f+1];d+=b[c+-64]*l;g-=b[n+64]*l;l=k[f+2];d+=b[c+0]*l;g-=b[n+0]*l;l=k[f+3];d+=b[c+64]*l;g-=b[n+-64]*l;l=k[f+4];d+=b[c+128]*l;g-=b[n+-128]*l;
l=k[f+5];d+=b[c+192]*l;g-=b[n+-192]*l;d*=k[f+6];l=g-d;a[30+2*e]=g+d;a[31+2*e]=k[f+7]*l;f+=18;c--;n++}g=b[c+-16]*k[f+-10];d=b[c+-32]*k[f+-2];g+=(b[c+-48]-b[c+16])*k[f+-9];d+=b[c+-96]*k[f+-1];g+=(b[c+-80]+b[c+48])*k[f+-8];d+=b[c+-160]*k[f+0];g+=(b[c+-112]-b[c+80])*k[f+-7];d+=b[c+-224]*k[f+1];g+=(b[c+-144]+b[c+112])*k[f+-6];d-=b[c+32]*k[f+2];g+=(b[c+-176]-b[c+144])*k[f+-5];d-=b[c+96]*k[f+3];g+=(b[c+-208]+b[c+176])*k[f+-4];d-=b[c+160]*k[f+4];g+=(b[c+-240]-b[c+208])*k[f+-3];d-=b[c+224];b=d-g;c=d+g;g=a[14];
d=a[15]-g;a[31]=c+g;a[30]=b+d;a[15]=b-d;a[14]=c-g;d=a[28]-a[0];a[0]+=a[28];a[28]=d*k[f+-36+7];d=a[29]-a[1];a[1]+=a[29];a[29]=d*k[f+-36+7];d=a[26]-a[2];a[2]+=a[26];a[26]=d*k[f+-72+7];d=a[27]-a[3];a[3]+=a[27];a[27]=d*k[f+-72+7];d=a[24]-a[4];a[4]+=a[24];a[24]=d*k[f+-108+7];d=a[25]-a[5];a[5]+=a[25];a[25]=d*k[f+-108+7];d=a[22]-a[6];a[6]+=a[22];a[22]=d*aa.SQRT2;d=a[23]-a[7];a[7]+=a[23];a[23]=d*aa.SQRT2-a[7];a[7]-=a[6];a[22]-=a[7];a[23]-=a[22];d=a[6];a[6]=a[31]-d;a[31]+=d;d=a[7];a[7]=a[30]-d;a[30]+=d;d=
a[22];a[22]=a[15]-d;a[15]+=d;d=a[23];a[23]=a[14]-d;a[14]+=d;d=a[20]-a[8];a[8]+=a[20];a[20]=d*k[f+-180+7];d=a[21]-a[9];a[9]+=a[21];a[21]=d*k[f+-180+7];d=a[18]-a[10];a[10]+=a[18];a[18]=d*k[f+-216+7];d=a[19]-a[11];a[11]+=a[19];a[19]=d*k[f+-216+7];d=a[16]-a[12];a[12]+=a[16];a[16]=d*k[f+-252+7];d=a[17]-a[13];a[13]+=a[17];a[17]=d*k[f+-252+7];d=-a[20]+a[24];a[20]+=a[24];a[24]=d*k[f+-216+7];d=-a[21]+a[25];a[21]+=a[25];a[25]=d*k[f+-216+7];d=a[4]-a[8];a[4]+=a[8];a[8]=d*k[f+-216+7];d=a[5]-a[9];a[5]+=a[9];a[9]=
d*k[f+-216+7];d=a[0]-a[12];a[0]+=a[12];a[12]=d*k[f+-72+7];d=a[1]-a[13];a[1]+=a[13];a[13]=d*k[f+-72+7];d=a[16]-a[28];a[16]+=a[28];a[28]=d*k[f+-72+7];d=-a[17]+a[29];a[17]+=a[29];a[29]=d*k[f+-72+7];d=aa.SQRT2*(a[2]-a[10]);a[2]+=a[10];a[10]=d;d=aa.SQRT2*(a[3]-a[11]);a[3]+=a[11];a[11]=d;d=aa.SQRT2*(-a[18]+a[26]);a[18]+=a[26];a[26]=d-a[18];d=aa.SQRT2*(-a[19]+a[27]);a[19]+=a[27];a[27]=d-a[19];d=a[2];a[19]-=a[3];a[3]-=d;a[2]=a[31]-d;a[31]+=d;d=a[3];a[11]-=a[19];a[18]-=d;a[3]=a[30]-d;a[30]+=d;d=a[18];a[27]-=
a[11];a[19]-=d;a[18]=a[15]-d;a[15]+=d;d=a[19];a[10]-=d;a[19]=a[14]-d;a[14]+=d;d=a[10];a[11]-=d;a[10]=a[23]-d;a[23]+=d;d=a[11];a[26]-=d;a[11]=a[22]-d;a[22]+=d;d=a[26];a[27]-=d;a[26]=a[7]-d;a[7]+=d;d=a[27];a[27]=a[6]-d;a[6]+=d;d=aa.SQRT2*(a[0]-a[4]);a[0]+=a[4];a[4]=d;d=aa.SQRT2*(a[1]-a[5]);a[1]+=a[5];a[5]=d;d=aa.SQRT2*(a[16]-a[20]);a[16]+=a[20];a[20]=d;d=aa.SQRT2*(a[17]-a[21]);a[17]+=a[21];a[21]=d;d=-aa.SQRT2*(a[8]-a[12]);a[8]+=a[12];a[12]=d-a[8];d=-aa.SQRT2*(a[9]-a[13]);a[9]+=a[13];a[13]=d-a[9];d=
-aa.SQRT2*(a[25]-a[29]);a[25]+=a[29];a[29]=d-a[25];d=-aa.SQRT2*(a[24]+a[28]);a[24]-=a[28];a[28]=d-a[24];d=a[24]-a[16];a[24]=d;d=a[20]-d;a[20]=d;d=a[28]-d;a[28]=d;d=a[25]-a[17];a[25]=d;d=a[21]-d;a[21]=d;d=a[29]-d;a[29]=d;d=a[17]-a[1];a[17]=d;d=a[9]-d;a[9]=d;d=a[25]-d;a[25]=d;d=a[5]-d;a[5]=d;d=a[21]-d;a[21]=d;d=a[13]-d;a[13]=d;d=a[29]-d;a[29]=d;d=a[1]-a[0];a[1]=d;d=a[16]-d;a[16]=d;d=a[17]-d;a[17]=d;d=a[8]-d;a[8]=d;d=a[9]-d;a[9]=d;d=a[24]-d;a[24]=d;d=a[25]-d;a[25]=d;d=a[4]-d;a[4]=d;d=a[5]-d;a[5]=d;d=
a[20]-d;a[20]=d;d=a[21]-d;a[21]=d;d=a[12]-d;a[12]=d;d=a[13]-d;a[13]=d;d=a[28]-d;a[28]=d;d=a[29]-d;a[29]=d;d=a[0];a[0]+=a[31];a[31]-=d;d=a[1];a[1]+=a[30];a[30]-=d;d=a[16];a[16]+=a[15];a[15]-=d;d=a[17];a[17]+=a[14];a[14]-=d;d=a[8];a[8]+=a[23];a[23]-=d;d=a[9];a[9]+=a[22];a[22]-=d;d=a[24];a[24]+=a[7];a[7]-=d;d=a[25];a[25]+=a[6];a[6]-=d;d=a[4];a[4]+=a[27];a[27]-=d;d=a[5];a[5]+=a[26];a[26]-=d;d=a[20];a[20]+=a[11];a[11]-=d;d=a[21];a[21]+=a[10];a[10]-=d;d=a[12];a[12]+=a[19];a[19]-=d;d=a[13];a[13]+=a[18];
a[18]-=d;d=a[28];a[28]+=a[3];a[3]-=d;d=a[29];a[29]+=a[2];a[2]-=d}var k=[-.1482523854003001,32.308141959636465,296.40344946382766,883.1344870032432,11113.947376231741,1057.2713659324597,305.7402417275812,30.825928907280012,3.8533188138216365,59.42900443849514,709.5899960123345,5281.91112291017,-5829.66483675846,-817.6293103748613,-76.91656988279972,-4.594269939176596,.9063471690191471,.1960342806591213,-.15466694054279598,34.324387823855965,301.8067566458425,817.599602898885,11573.795901679885,1181.2520595540152,
321.59731579894424,31.232021761053772,3.7107095756221318,53.650946155329365,684.167428119626,5224.56624370173,-6366.391851890084,-908.9766368219582,-89.83068876699639,-5.411397422890401,.8206787908286602,.3901806440322567,-.16070888947830023,36.147034243915876,304.11815768187864,732.7429163887613,11989.60988270091,1300.012278487897,335.28490093152146,31.48816102859945,3.373875931311736,47.232241542899175,652.7371796173471,5132.414255594984,-6909.087078780055,-1001.9990371107289,-103.62185754286375,
-6.104916304710272,.7416505462720353,.5805693545089249,-.16636367662261495,37.751650073343995,303.01103387567713,627.9747488785183,12358.763425278165,1412.2779918482834,346.7496836825721,31.598286663170416,3.1598635433980946,40.57878626349686,616.1671130880391,5007.833007176154,-7454.040671756168,-1095.7960341867115,-118.24411666465777,-6.818469345853504,.6681786379192989,.7653668647301797,-.1716176790982088,39.11551877123304,298.3413246578966,503.5259106886539,12679.589408408976,1516.5821921214542,
355.9850766329023,31.395241710249053,2.9164211881972335,33.79716964664243,574.8943997801362,4853.234992253242,-7997.57021486075,-1189.7624067269965,-133.6444792601766,-7.7202770609839915,.5993769336819237,.9427934736519954,-.17645823955292173,40.21879108166477,289.9982036694474,359.3226160751053,12950.259102786438,1612.1013903507662,362.85067106591504,31.045922092242872,2.822222032597987,26.988862316190684,529.8996541764288,4671.371946949588,-8535.899136645805,-1282.5898586244496,-149.58553632943463,
-8.643494270763135,.5345111359507916,1.111140466039205,-.36174739330527045,41.04429910497807,277.5463268268618,195.6386023135583,13169.43812144731,1697.6433561479398,367.40983966190305,30.557037410382826,2.531473372857427,20.070154905927314,481.50208566532336,4464.970341588308,-9065.36882077239,-1373.62841526722,-166.1660487028118,-9.58289321133207,.4729647758913199,1.268786568327291,-.36970682634889585,41.393213350082036,261.2935935556502,12.935476055240873,13336.131683328815,1772.508612059496,369.76534388639965,
29.751323653701338,2.4023193045459172,13.304795348228817,430.5615775526625,4237.0568611071185,-9581.931701634761,-1461.6913552409758,-183.12733958476446,-10.718010163869403,.41421356237309503,1.414213562373095,-.37677560326535325,41.619486213528496,241.05423794991074,-187.94665032361226,13450.063605744153,1836.153896465782,369.4908799925761,29.001847876923147,2.0714759319987186,6.779591200894186,377.7767837205709,3990.386575512536,-10081.709459700915,-1545.947424837898,-200.3762958015653,-11.864482073055006,
.3578057213145241,1.546020906725474,-.3829366947518991,41.1516456456653,216.47684307105183,-406.1569483347166,13511.136535077321,1887.8076599260432,367.3025214564151,28.136213436723654,1.913880671464418,.3829366947518991,323.85365704338597,3728.1472257487526,-10561.233882199509,-1625.2025997821418,-217.62525175416,-13.015432208941645,.3033466836073424,1.66293922460509,-.5822628872992417,40.35639251440489,188.20071124269245,-640.2706748618148,13519.21490106562,1927.6022433578062,362.8197642637487,
26.968821921868447,1.7463817695935329,-5.62650678237171,269.3016715297017,3453.386536448852,-11016.145278780888,-1698.6569643425091,-234.7658734267683,-14.16351421663124,.2504869601913055,1.76384252869671,-.5887180101749253,39.23429103868072,155.76096234403798,-889.2492977967378,13475.470561874661,1955.0535223723712,356.4450994756727,25.894952980042156,1.5695032905781554,-11.181939564328772,214.80884394039484,3169.1640829158237,-11443.321309975563,-1765.1588461316153,-251.68908574481912,-15.49755935939164,
.198912367379658,1.847759065022573,-.7912582233652842,37.39369355329111,119.699486012458,-1151.0956593239027,13380.446257078214,1970.3952110853447,348.01959814116185,24.731487364283044,1.3850130831637748,-16.421408865300393,161.05030052864092,2878.3322807850063,-11838.991423510031,-1823.985884688674,-268.2854986386903,-16.81724543849939,.1483359875383474,1.913880671464418,-.7960642926861912,35.2322109610459,80.01928065061526,-1424.0212633405113,13235.794061869668,1973.804052543835,337.9908651258184,
23.289159354463873,1.3934255946442087,-21.099669467133474,108.48348407242611,2583.700758091299,-12199.726194855148,-1874.2780658979746,-284.2467154529415,-18.11369784385905,.09849140335716425,1.961570560806461,-.998795456205172,32.56307803611191,36.958364584370486,-1706.075448829146,13043.287458812016,1965.3831106103316,326.43182772364605,22.175018750622293,1.198638339011324,-25.371248002043963,57.53505923036915,2288.41886619975,-12522.674544337233,-1914.8400385312243,-299.26241273417224,-19.37805630698734,
.04912684976946725,1.990369453344394,.0178904535*aa.SQRT2/2.384E-6,.008938074*aa.SQRT2/2.384E-6,.0015673635*aa.SQRT2/2.384E-6,.001228571*aa.SQRT2/2.384E-6,4.856585E-4*aa.SQRT2/2.384E-6,1.09434E-4*aa.SQRT2/2.384E-6,5.0783E-5*aa.SQRT2/2.384E-6,6.914E-6*aa.SQRT2/2.384E-6,12804.797818791945,1945.5515939597317,313.4244966442953,20.801593959731544,1995.1556208053692,9.000838926174497,-29.20218120805369],n=[[2.382191739347913E-13,6.423305872147834E-13,9.400849094049688E-13,1.122435026096556E-12,1.183840321267481E-12,
1.122435026096556E-12,9.40084909404969E-13,6.423305872147839E-13,2.382191739347918E-13,5.456116108943412E-12,4.878985199565852E-12,4.240448995017367E-12,3.559909094758252E-12,2.858043359288075E-12,2.156177623817898E-12,1.475637723558783E-12,8.371015190102974E-13,2.599706096327376E-13,-5.456116108943412E-12,-4.878985199565852E-12,-4.240448995017367E-12,-3.559909094758252E-12,-2.858043359288076E-12,-2.156177623817898E-12,-1.475637723558783E-12,-8.371015190102975E-13,-2.599706096327376E-13,-2.382191739347923E-13,
-6.423305872147843E-13,-9.400849094049696E-13,-1.122435026096556E-12,-1.183840321267481E-12,-1.122435026096556E-12,-9.400849094049694E-13,-6.42330587214784E-13,-2.382191739347918E-13],[2.382191739347913E-13,6.423305872147834E-13,9.400849094049688E-13,1.122435026096556E-12,1.183840321267481E-12,1.122435026096556E-12,9.400849094049688E-13,6.423305872147841E-13,2.382191739347918E-13,5.456116108943413E-12,4.878985199565852E-12,4.240448995017367E-12,3.559909094758253E-12,2.858043359288075E-12,2.156177623817898E-12,
1.475637723558782E-12,8.371015190102975E-13,2.599706096327376E-13,-5.461314069809755E-12,-4.921085770524055E-12,-4.343405037091838E-12,-3.732668368707687E-12,-3.093523840190885E-12,-2.430835727329465E-12,-1.734679010007751E-12,-9.74825365660928E-13,-2.797435120168326E-13,0,0,0,0,0,0,-2.283748241799531E-13,-4.037858874020686E-13,-2.146547464825323E-13],[.1316524975873958,.414213562373095,.7673269879789602,1.091308501069271,1.303225372841206,1.56968557711749,1.920982126971166,2.414213562373094,3.171594802363212,
4.510708503662055,7.595754112725146,22.90376554843115,.984807753012208,.6427876096865394,.3420201433256688,.9396926207859084,-.1736481776669303,-.7660444431189779,.8660254037844387,.5,-.5144957554275265,-.4717319685649723,-.3133774542039019,-.1819131996109812,-.09457419252642064,-.04096558288530405,-.01419856857247115,-.003699974673760037,.8574929257125442,.8817419973177052,.9496286491027329,.9833145924917901,.9955178160675857,.9991605581781475,.999899195244447,.9999931550702802],[0,0,0,0,0,0,2.283748241799531E-13,
4.037858874020686E-13,2.146547464825323E-13,5.461314069809755E-12,4.921085770524055E-12,4.343405037091838E-12,3.732668368707687E-12,3.093523840190885E-12,2.430835727329466E-12,1.734679010007751E-12,9.74825365660928E-13,2.797435120168326E-13,-5.456116108943413E-12,-4.878985199565852E-12,-4.240448995017367E-12,-3.559909094758253E-12,-2.858043359288075E-12,-2.156177623817898E-12,-1.475637723558782E-12,-8.371015190102975E-13,-2.599706096327376E-13,-2.382191739347913E-13,-6.423305872147834E-13,-9.400849094049688E-13,
-1.122435026096556E-12,-1.183840321267481E-12,-1.122435026096556E-12,-9.400849094049688E-13,-6.423305872147841E-13,-2.382191739347918E-13]],w=n[c.SHORT_TYPE],E=n[c.SHORT_TYPE],B=n[c.SHORT_TYPE],G=n[c.SHORT_TYPE],f=[0,1,16,17,8,9,24,25,4,5,20,21,12,13,28,29,2,3,18,19,10,11,26,27,6,7,22,23,14,15,30,31];this.mdct_sub48=function(b,k,a){for(var m=286,v=0;v<b.channels_out;v++){for(var e=0;e<b.mode_gr;e++){for(var l,d=b.l3_side.tt[e][v],g=d.xr,q=0,D=b.sb_sample[v][1-e],p=0,r=0;9>r;r++)for(u(k,m,D[p]),u(k,
m+32,D[p+1]),p+=2,m+=64,l=1;32>l;l+=2)D[p-1][l]*=-1;for(l=0;32>l;l++,q+=18){D=d.block_type;p=b.sb_sample[v][e];var t=b.sb_sample[v][1-e];0!=d.mixed_block_flag&&2>l&&(D=0);if(1E-12>b.amp_filter[l])na.fill(g,q+0,q+18,0);else{if(1>b.amp_filter[l])for(r=0;18>r;r++)t[r][f[l]]*=b.amp_filter[l];if(D==c.SHORT_TYPE){for(r=-3;0>r;r++){var J=n[c.SHORT_TYPE][r+3];g[q+3*r+9]=p[9+r][f[l]]*J-p[8-r][f[l]];g[q+3*r+18]=p[14-r][f[l]]*J+p[15+r][f[l]];g[q+3*r+10]=p[15+r][f[l]]*J-p[14-r][f[l]];g[q+3*r+19]=t[2-r][f[l]]*
J+t[3+r][f[l]];g[q+3*r+11]=t[3+r][f[l]]*J-t[2-r][f[l]];g[q+3*r+20]=t[8-r][f[l]]*J+t[9+r][f[l]]}r=g;p=q;for(J=0;3>J;J++){var h=r[p+6]*n[c.SHORT_TYPE][0]-r[p+15];t=r[p+0]*n[c.SHORT_TYPE][2]-r[p+9];var x=h+t;var y=h-t;h=r[p+15]*n[c.SHORT_TYPE][0]+r[p+6];t=r[p+9]*n[c.SHORT_TYPE][2]+r[p+0];var A=h+t;var N=-h+t;t=2.069978111953089E-11*(r[p+3]*n[c.SHORT_TYPE][1]-r[p+12]);h=2.069978111953089E-11*(r[p+12]*n[c.SHORT_TYPE][1]+r[p+3]);r[p+0]=1.90752519173728E-11*x+t;r[p+15]=1.90752519173728E-11*-A+h;y*=1.6519652744032674E-11;
A=9.537625958686404E-12*A+h;r[p+3]=y-A;r[p+6]=y+A;x=9.537625958686404E-12*x-t;N*=1.6519652744032674E-11;r[p+9]=x+N;r[p+12]=x-N;p++}}else{J=K(18);for(r=-9;0>r;r++)x=n[D][r+27]*t[r+9][f[l]]+n[D][r+36]*t[8-r][f[l]],y=n[D][r+9]*p[r+9][f[l]]-n[D][r+18]*p[8-r][f[l]],J[r+9]=x-y*w[3+r+9],J[r+18]=x*w[3+r+9]+y;r=g;p=q;x=J;var H=x[17]-x[9];var O=x[15]-x[11];var F=x[14]-x[12];N=x[0]+x[8];A=x[1]+x[7];h=x[2]+x[6];y=x[3]+x[5];r[p+17]=N+h-y-(A-x[4]);J=(N+h-y)*E[19]+(A-x[4]);t=(H-O-F)*E[18];r[p+5]=t+J;r[p+6]=t-J;
var C=(x[16]-x[10])*E[18];A=A*E[19]+x[4];t=H*E[12]+C+O*E[13]+F*E[14];J=-N*E[16]+A-h*E[17]+y*E[15];r[p+1]=t+J;r[p+2]=t-J;t=H*E[13]-C-O*E[14]+F*E[12];J=-N*E[17]+A-h*E[15]+y*E[16];r[p+9]=t+J;r[p+10]=t-J;t=H*E[14]-C+O*E[12]-F*E[13];J=N*E[15]-A+h*E[16]-y*E[17];r[p+13]=t+J;r[p+14]=t-J;H=x[8]-x[0];O=x[6]-x[2];F=x[5]-x[3];N=x[17]+x[9];A=x[16]+x[10];h=x[15]+x[11];y=x[14]+x[12];r[p+0]=N+h+y+(A+x[13]);t=(N+h+y)*E[19]-(A+x[13]);J=(H-O+F)*E[18];r[p+11]=t+J;r[p+12]=t-J;C=(x[7]-x[1])*E[18];A=x[13]-A*E[19];t=N*E[15]-
A+h*E[16]+y*E[17];J=H*E[14]+C+O*E[12]+F*E[13];r[p+3]=t+J;r[p+4]=t-J;t=-N*E[17]+A-h*E[15]-y*E[16];J=H*E[13]+C-O*E[14]-F*E[12];r[p+7]=t+J;r[p+8]=t-J;t=-N*E[16]+A-h*E[17]-y*E[15];J=H*E[12]-C+O*E[13]-F*E[14];r[p+15]=t+J;r[p+16]=t-J}}if(D!=c.SHORT_TYPE&&0!=l)for(r=7;0<=r;--r)D=g[q+r]*B[20+r]+g[q+-1-r]*G[28+r],p=g[q+r]*G[28+r]-g[q+-1-r]*B[20+r],g[q+-1-r]=D,g[q+r]=p}}k=a;m=286;if(1==b.mode_gr)for(e=0;18>e;e++)T.arraycopy(b.sb_sample[v][1][e],0,b.sb_sample[v][0][e],0,32)}}}function Xa(){this.thm=new Xb;this.en=
new Xb}function c(){var u=c.FFTOFFSET,k=c.MPG_MD_MS_LR,n=null,w=this.psy=null,E=null,B=null;this.setModules=function(c,b,k,a){n=c;w=this.psy=b;E=a;B=k};var ha=new Fc;this.lame_encode_mp3_frame=function(f,b,v,a,m,z){var e=Ob([2,2]);e[0][0]=new Xa;e[0][1]=new Xa;e[1][0]=new Xa;e[1][1]=new Xa;var l=Ob([2,2]);l[0][0]=new Xa;l[0][1]=new Xa;l[1][0]=new Xa;l[1][1]=new Xa;var d=[null,null],g=f.internal_flags,q=ca([2,4]),D=[.5,.5],p=[[0,0],[0,0]],r=[[0,0],[0,0]];d[0]=b;d[1]=v;if(0==g.lame_encode_frame_init){b=
f.internal_flags;var t,J;if(0==b.lame_encode_frame_init){v=K(2014);var h=K(2014);b.lame_encode_frame_init=1;for(J=t=0;t<286+576*(1+b.mode_gr);++t)t<576*b.mode_gr?(v[t]=0,2==b.channels_out&&(h[t]=0)):(v[t]=d[0][J],2==b.channels_out&&(h[t]=d[1][J]),++J);for(J=0;J<b.mode_gr;J++)for(t=0;t<b.channels_out;t++)b.l3_side.tt[J][t].block_type=c.SHORT_TYPE;ha.mdct_sub48(b,v,h)}}g.padding=0;0>(g.slot_lag-=g.frac_SpF)&&(g.slot_lag+=f.out_samplerate,g.padding=1);if(0!=g.psymodel)for(h=[null,null],t=0,J=X(2),v=
0;v<g.mode_gr;v++){for(b=0;b<g.channels_out;b++)h[b]=d[b],t=576+576*v-c.FFTOFFSET;b=f.VBR==G.vbr_mtrh||f.VBR==G.vbr_mt?w.L3psycho_anal_vbr(f,h,t,v,e,l,p[v],r[v],q[v],J):w.L3psycho_anal_ns(f,h,t,v,e,l,p[v],r[v],q[v],J);if(0!=b)return-4;f.mode==la.JOINT_STEREO&&(D[v]=q[v][2]+q[v][3],0<D[v]&&(D[v]=q[v][3]/D[v]));for(b=0;b<g.channels_out;b++){var x=g.l3_side.tt[v][b];x.block_type=J[b];x.mixed_block_flag=0}}else for(v=0;v<g.mode_gr;v++)for(b=0;b<g.channels_out;b++)g.l3_side.tt[v][b].block_type=c.NORM_TYPE,
g.l3_side.tt[v][b].mixed_block_flag=0,r[v][b]=p[v][b]=700;0==g.ATH.useAdjust?g.ATH.adjust=1:(b=g.loudness_sq[0][0],q=g.loudness_sq[1][0],2==g.channels_out?(b+=g.loudness_sq[0][1],q+=g.loudness_sq[1][1]):(b+=b,q+=q),2==g.mode_gr&&(b=Math.max(b,q)),b=.5*b*g.ATH.aaSensitivityP,.03125<b?(1<=g.ATH.adjust?g.ATH.adjust=1:g.ATH.adjust<g.ATH.adjustLimit&&(g.ATH.adjust=g.ATH.adjustLimit),g.ATH.adjustLimit=1):(q=31.98*b+6.25E-4,g.ATH.adjust>=q?(g.ATH.adjust*=.075*q+.925,g.ATH.adjust<q&&(g.ATH.adjust=q)):g.ATH.adjustLimit>=
q?g.ATH.adjust=q:g.ATH.adjust<g.ATH.adjustLimit&&(g.ATH.adjust=g.ATH.adjustLimit),g.ATH.adjustLimit=q));ha.mdct_sub48(g,d[0],d[1]);g.mode_ext=c.MPG_MD_LR_LR;if(f.force_ms)g.mode_ext=c.MPG_MD_MS_LR;else if(f.mode==la.JOINT_STEREO){for(v=h=q=0;v<g.mode_gr;v++)for(b=0;b<g.channels_out;b++)q+=r[v][b],h+=p[v][b];q<=1*h&&(q=g.l3_side.tt[0],b=g.l3_side.tt[g.mode_gr-1],q[0].block_type==q[1].block_type&&b[0].block_type==b[1].block_type&&(g.mode_ext=c.MPG_MD_MS_LR))}g.mode_ext==k&&(e=l,p=r);if(f.analysis&&
null!=g.pinfo)for(v=0;v<g.mode_gr;v++)for(b=0;b<g.channels_out;b++)g.pinfo.ms_ratio[v]=g.ms_ratio[v],g.pinfo.ms_ener_ratio[v]=D[v],g.pinfo.blocktype[v][b]=g.l3_side.tt[v][b].block_type,g.pinfo.pe[v][b]=p[v][b],T.arraycopy(g.l3_side.tt[v][b].xr,0,g.pinfo.xr[v][b],0,576),g.mode_ext==k&&(g.pinfo.ers[v][b]=g.pinfo.ers[v][b+2],T.arraycopy(g.pinfo.energy[v][b+2],0,g.pinfo.energy[v][b],0,g.pinfo.energy[v][b].length));if(f.VBR==G.vbr_off||f.VBR==G.vbr_abr){for(l=0;18>l;l++)g.nsPsy.pefirbuf[l]=g.nsPsy.pefirbuf[l+
1];for(v=r=0;v<g.mode_gr;v++)for(b=0;b<g.channels_out;b++)r+=p[v][b];g.nsPsy.pefirbuf[18]=r;r=g.nsPsy.pefirbuf[9];for(l=0;9>l;l++)r+=(g.nsPsy.pefirbuf[l]+g.nsPsy.pefirbuf[18-l])*c.fircoef[l];r=3350*g.mode_gr*g.channels_out/r;for(v=0;v<g.mode_gr;v++)for(b=0;b<g.channels_out;b++)p[v][b]*=r}g.iteration_loop.iteration_loop(f,p,D,e);n.format_bitstream(f);a=n.copy_buffer(g,a,m,z,1);f.bWriteVbrTag&&E.addVbrFrame(f);if(f.analysis&&null!=g.pinfo){for(b=0;b<g.channels_out;b++){for(m=0;m<u;m++)g.pinfo.pcmdata[b][m]=
g.pinfo.pcmdata[b][m+f.framesize];for(m=u;1600>m;m++)g.pinfo.pcmdata[b][m]=d[b][m-u]}B.set_frame_pinfo(f,e)}g.bitrate_stereoMode_Hist[g.bitrate_index][4]++;g.bitrate_stereoMode_Hist[15][4]++;2==g.channels_out&&(g.bitrate_stereoMode_Hist[g.bitrate_index][g.mode_ext]++,g.bitrate_stereoMode_Hist[15][g.mode_ext]++);for(f=0;f<g.mode_gr;++f)for(d=0;d<g.channels_out;++d)m=g.l3_side.tt[f][d].block_type|0,0!=g.l3_side.tt[f][d].mixed_block_flag&&(m=4),g.bitrate_blockType_Hist[g.bitrate_index][m]++,g.bitrate_blockType_Hist[g.bitrate_index][5]++,
g.bitrate_blockType_Hist[15][m]++,g.bitrate_blockType_Hist[15][5]++;return a}}function Gc(){this.size=this.pos=this.want=this.seen=this.sum=0;this.bag=null;this.TotalFrameSize=this.nBytesWritten=this.nVbrNumFrames=0}function Hc(){this.tt=[[null,null],[null,null]];this.resvDrain_post=this.resvDrain_pre=this.private_bits=this.main_data_begin=0;this.scfsi=[X(4),X(4)];for(var c=0;2>c;c++)for(var k=0;2>k;k++)this.tt[c][k]=new rb}function Ic(){this.last_en_subshort=ca([4,9]);this.lastAttacks=X(4);this.pefirbuf=
K(19);this.longfact=K(c.SBMAX_l);this.shortfact=K(c.SBMAX_s);this.attackthre_s=this.attackthre=0}function Xb(){this.l=K(c.SBMAX_l);this.s=ca([c.SBMAX_s,3]);var u=this;this.assign=function(k){T.arraycopy(k.l,0,u.l,0,c.SBMAX_l);for(var n=0;n<c.SBMAX_s;n++)for(var w=0;3>w;w++)u.s[n][w]=k.s[n][w]}}function da(){function u(){this.ptr=this.write_timing=0;this.buf=new Int8Array(40)}this.fill_buffer_resample_init=this.iteration_init_init=this.lame_encode_frame_init=this.Class_ID=0;this.mfbuf=ca([2,da.MFSIZE]);
this.full_outer_loop=this.use_best_huffman=this.subblock_gain=this.noise_shaping_stop=this.psymodel=this.substep_shaping=this.noise_shaping_amp=this.noise_shaping=this.highpass2=this.highpass1=this.lowpass2=this.lowpass1=this.mode_ext=this.samplerate_index=this.bitrate_index=this.VBR_max_bitrate=this.VBR_min_bitrate=this.mf_size=this.mf_samples_to_encode=this.resample_ratio=this.channels_out=this.channels_in=this.mode_gr=0;this.l3_side=new Hc;this.ms_ratio=K(2);this.slot_lag=this.frac_SpF=this.padding=
0;this.tag_spec=null;this.nMusicCRC=0;this.OldValue=X(2);this.CurrentStep=X(2);this.masking_lower=0;this.bv_scf=X(576);this.pseudohalf=X(sa.SFBMAX);this.sfb21_extra=!1;this.inbuf_old=Array(2);this.blackfilt=Array(2*da.BPC+1);this.itime=new Float64Array(2);this.sideinfo_len=0;this.sb_sample=ca([2,2,18,c.SBLIMIT]);this.amp_filter=K(32);this.header=Array(da.MAX_HEADER_BUF);this.ResvMax=this.ResvSize=this.ancillary_flag=this.w_ptr=this.h_ptr=0;this.scalefac_band=new za;this.minval_l=K(c.CBANDS);this.minval_s=
K(c.CBANDS);this.nb_1=ca([4,c.CBANDS]);this.nb_2=ca([4,c.CBANDS]);this.nb_s1=ca([4,c.CBANDS]);this.nb_s2=ca([4,c.CBANDS]);this.s3_ll=this.s3_ss=null;this.decay=0;this.thm=Array(4);this.en=Array(4);this.tot_ener=K(4);this.loudness_sq=ca([2,2]);this.loudness_sq_save=K(2);this.mld_l=K(c.SBMAX_l);this.mld_s=K(c.SBMAX_s);this.bm_l=X(c.SBMAX_l);this.bo_l=X(c.SBMAX_l);this.bm_s=X(c.SBMAX_s);this.bo_s=X(c.SBMAX_s);this.npart_s=this.npart_l=0;this.s3ind=Ia([c.CBANDS,2]);this.s3ind_s=Ia([c.CBANDS,2]);this.numlines_s=
X(c.CBANDS);this.numlines_l=X(c.CBANDS);this.rnumlines_l=K(c.CBANDS);this.mld_cb_l=K(c.CBANDS);this.mld_cb_s=K(c.CBANDS);this.numlines_l_num1=this.numlines_s_num1=0;this.pe=K(4);this.ms_ener_ratio_old=this.ms_ratio_l_old=this.ms_ratio_s_old=0;this.blocktype_old=X(2);this.nsPsy=new Ic;this.VBR_seek_table=new Gc;this.PSY=this.ATH=null;this.nogap_current=this.nogap_total=0;this.findPeakSample=this.findReplayGain=this.decode_on_the_fly=!0;this.AudiophileGain=this.RadioGain=this.PeakSample=0;this.rgdata=
null;this.noclipScale=this.noclipGainChange=0;this.bitrate_stereoMode_Hist=Ia([16,5]);this.bitrate_blockType_Hist=Ia([16,6]);this.hip=this.pinfo=null;this.in_buffer_nsamples=0;this.iteration_loop=this.in_buffer_1=this.in_buffer_0=null;for(var k=0;k<this.en.length;k++)this.en[k]=new Xb;for(k=0;k<this.thm.length;k++)this.thm[k]=new Xb;for(k=0;k<this.header.length;k++)this.header[k]=new u}function Jc(){function u(c,k,f){var b=0;f<<=1;var n=k+f;var a=4;do{var m;var u=a>>1;var e=a;var l=a<<1;var d=l+e;
a=l<<1;var g=k;var q=g+u;do{var B=c[g+0]-c[g+e];var p=c[g+0]+c[g+e];var r=c[g+l]-c[g+d];var t=c[g+l]+c[g+d];c[g+l]=p-t;c[g+0]=p+t;c[g+d]=B-r;c[g+e]=B+r;B=c[q+0]-c[q+e];p=c[q+0]+c[q+e];r=aa.SQRT2*c[q+d];t=aa.SQRT2*c[q+l];c[q+l]=p-t;c[q+0]=p+t;c[q+d]=B-r;c[q+e]=B+r;q+=a;g+=a}while(g<n);var E=w[b+0];var h=w[b+1];for(m=1;m<u;m++){var x=1-2*h*h;var y=2*h*E;g=k+m;q=k+e-m;do{var A=y*c[g+e]-x*c[q+e];t=x*c[g+e]+y*c[q+e];B=c[g+0]-t;p=c[g+0]+t;var K=c[q+0]-A;var H=c[q+0]+A;A=y*c[g+d]-x*c[q+d];t=x*c[g+d]+y*c[q+
d];r=c[g+l]-t;t=c[g+l]+t;var O=c[q+l]-A;var F=c[q+l]+A;A=h*t-E*O;t=E*t+h*O;c[g+l]=p-t;c[g+0]=p+t;c[q+d]=K-A;c[q+e]=K+A;A=E*F-h*r;t=h*F+E*r;c[q+l]=H-t;c[q+0]=H+t;c[g+d]=B-A;c[g+e]=B+A;q+=a;g+=a}while(g<n);x=E;E=x*w[b+0]-h*w[b+1];h=x*w[b+1]+h*w[b+0]}b+=2}while(a<f)}var k=K(c.BLKSIZE),n=K(c.BLKSIZE_s/2),w=[.9238795325112867,.3826834323650898,.9951847266721969,.0980171403295606,.9996988186962042,.02454122852291229,.9999811752826011,.006135884649154475],E=[0,128,64,192,32,160,96,224,16,144,80,208,48,176,
112,240,8,136,72,200,40,168,104,232,24,152,88,216,56,184,120,248,4,132,68,196,36,164,100,228,20,148,84,212,52,180,116,244,12,140,76,204,44,172,108,236,28,156,92,220,60,188,124,252,2,130,66,194,34,162,98,226,18,146,82,210,50,178,114,242,10,138,74,202,42,170,106,234,26,154,90,218,58,186,122,250,6,134,70,198,38,166,102,230,22,150,86,214,54,182,118,246,14,142,78,206,46,174,110,238,30,158,94,222,62,190,126,254];this.fft_short=function(k,w,f,b,v){for(k=0;3>k;k++){var a=c.BLKSIZE_s/2,m=65535&192*(k+1),B=
c.BLKSIZE_s/8-1;do{var e=E[B<<2]&255;var l=n[e]*b[f][v+e+m];var d=n[127-e]*b[f][v+e+m+128];var g=l-d;l+=d;var q=n[e+64]*b[f][v+e+m+64];d=n[63-e]*b[f][v+e+m+192];var D=q-d;q+=d;a-=4;w[k][a+0]=l+q;w[k][a+2]=l-q;w[k][a+1]=g+D;w[k][a+3]=g-D;l=n[e+1]*b[f][v+e+m+1];d=n[126-e]*b[f][v+e+m+129];g=l-d;l+=d;q=n[e+65]*b[f][v+e+m+65];d=n[62-e]*b[f][v+e+m+193];D=q-d;q+=d;w[k][a+c.BLKSIZE_s/2+0]=l+q;w[k][a+c.BLKSIZE_s/2+2]=l-q;w[k][a+c.BLKSIZE_s/2+1]=g+D;w[k][a+c.BLKSIZE_s/2+3]=g-D}while(0<=--B);u(w[k],a,c.BLKSIZE_s/
2)}};this.fft_long=function(n,w,f,b,v){n=c.BLKSIZE/8-1;var a=c.BLKSIZE/2;do{var m=E[n]&255;var B=k[m]*b[f][v+m];var e=k[m+512]*b[f][v+m+512];var l=B-e;B+=e;var d=k[m+256]*b[f][v+m+256];e=k[m+768]*b[f][v+m+768];var g=d-e;d+=e;a-=4;w[a+0]=B+d;w[a+2]=B-d;w[a+1]=l+g;w[a+3]=l-g;B=k[m+1]*b[f][v+m+1];e=k[m+513]*b[f][v+m+513];l=B-e;B+=e;d=k[m+257]*b[f][v+m+257];e=k[m+769]*b[f][v+m+769];g=d-e;d+=e;w[a+c.BLKSIZE/2+0]=B+d;w[a+c.BLKSIZE/2+2]=B-d;w[a+c.BLKSIZE/2+1]=l+g;w[a+c.BLKSIZE/2+3]=l-g}while(0<=--n);u(w,
a,c.BLKSIZE/2)};this.init_fft=function(u){for(u=0;u<c.BLKSIZE;u++)k[u]=.42-.5*Math.cos(2*Math.PI*(u+.5)/c.BLKSIZE)+.08*Math.cos(4*Math.PI*(u+.5)/c.BLKSIZE);for(u=0;u<c.BLKSIZE_s/2;u++)n[u]=.5*(1-Math.cos(2*Math.PI*(u+.5)/c.BLKSIZE_s))}}function Pb(){function u(a,d){for(var b=0,h=0;h<c.BLKSIZE/2;++h)b+=a[h]*d.ATH.eql_w[h];return b*=D}function k(a,c,d,b,f,e){if(c>a)if(c<a*r)var g=c/a;else return a+c;else{if(a>=c*r)return a+c;g=a/c}a+=c;if(6>=b+3){if(g>=p)return a;b=0|aa.FAST_LOG10_X(g,16);return a*
x[b]}b=0|aa.FAST_LOG10_X(g,16);c=0!=e?f.ATH.cb_s[d]*f.ATH.adjust:f.ATH.cb_l[d]*f.ATH.adjust;return a<t*c?a>c?(d=1,13>=b&&(d=y[b]),c=aa.FAST_LOG10_X(a/c,10/15),a*((h[b]-d)*c+d)):13<b?a:a*y[b]:a*h[b]}function n(a,c,d){0>a&&(a=0);0>c&&(c=0);if(0>=a)return c;if(0>=c)return a;var b=c>a?c/a:a/c;if(-2<=d&&2>=d){if(b>=p)return a+c;d=0|aa.FAST_LOG10_X(b,16);return(a+c)*A[d]}if(b<r)return a+c;a<c&&(a=c);return a}function w(a,d,b,h,f){var e,g,l=0,k=0;for(e=g=0;e<c.SBMAX_s;++g,++e){var m=a.bo_s[e],y=a.npart_s;
for(m=m<y?m:y;g<m;)l+=d[g],k+=b[g],g++;a.en[h].s[e][f]=l;a.thm[h].s[e][f]=k;if(g>=y){++e;break}k=a.PSY.bo_s_weight[e];y=1-k;l=k*d[g];k*=b[g];a.en[h].s[e][f]+=l;a.thm[h].s[e][f]+=k;l=y*d[g];k=y*b[g]}for(;e<c.SBMAX_s;++e)a.en[h].s[e][f]=0,a.thm[h].s[e][f]=0}function E(a,d,b,h){var f,e,g=0,l=0;for(f=e=0;f<c.SBMAX_l;++e,++f){var k=a.bo_l[f],m=a.npart_l;for(k=k<m?k:m;e<k;)g+=d[e],l+=b[e],e++;a.en[h].l[f]=g;a.thm[h].l[f]=l;if(e>=m){++f;break}l=a.PSY.bo_l_weight[f];m=1-l;g=l*d[e];l*=b[e];a.en[h].l[f]+=g;
a.thm[h].l[f]+=l;g=m*d[e];l=m*b[e]}for(;f<c.SBMAX_l;++f)a.en[h].l[f]=0,a.thm[h].l[f]=0}function B(a,c,d){return 1<=d?a:0>=d?c:0<c?Math.pow(a/c,d)*c:0}function W(a,d){for(var b=309.07,h=0;h<c.SBMAX_s-1;h++)for(var f=0;3>f;f++){var e=a.thm.s[h][f];if(0<e){e*=d;var g=a.en.s[h][f];g>e&&(b=g>1E10*e?b+23.02585092994046*N[h]:b+N[h]*aa.FAST_LOG10(g/e))}}return b}function f(a,d){for(var b=281.0575,h=0;h<c.SBMAX_l-1;h++){var f=a.thm.l[h];if(0<f){f*=d;var e=a.en.l[h];e>f&&(b=e>1E10*f?b+23.02585092994046*H[h]:
b+H[h]*aa.FAST_LOG10(e/f))}}return b}function b(a,c,b,d,h){var f,e;for(f=e=0;f<a.npart_l;++f){var g=0,l=0,k;for(k=0;k<a.numlines_l[f];++k,++e){var m=c[e];g+=m;l<m&&(l=m)}b[f]=g;d[f]=l;h[f]=g*a.rnumlines_l[f]}}function v(a,c,b,d){var h=J.length-1,f=0,e=b[f]+b[f+1];if(0<e){var g=c[f];g<c[f+1]&&(g=c[f+1]);e=20*(2*g-e)/(e*(a.numlines_l[f]+a.numlines_l[f+1]-1));e|=0;e>h&&(e=h);d[f]=e}else d[f]=0;for(f=1;f<a.npart_l-1;f++)e=b[f-1]+b[f]+b[f+1],0<e?(g=c[f-1],g<c[f]&&(g=c[f]),g<c[f+1]&&(g=c[f+1]),e=20*(3*
g-e)/(e*(a.numlines_l[f-1]+a.numlines_l[f]+a.numlines_l[f+1]-1)),e|=0,e>h&&(e=h),d[f]=e):d[f]=0;e=b[f-1]+b[f];0<e?(g=c[f-1],g<c[f]&&(g=c[f]),e=20*(2*g-e)/(e*(a.numlines_l[f-1]+a.numlines_l[f]-1)),e|=0,e>h&&(e=h),d[f]=e):d[f]=0}function a(a,c,b,d,f,h,e){var g=2*h;f=0<h?Math.pow(10,f):1;for(var l,k,m=0;m<e;++m){var y=a[2][m],p=a[3][m],q=c[0][m],n=c[1][m],x=c[2][m],r=c[3][m];q<=1.58*n&&n<=1.58*q?(l=b[m]*y,k=Math.max(x,Math.min(r,b[m]*p)),l=Math.max(r,Math.min(x,l))):(k=x,l=r);0<h&&(r=d[m]*f,q=Math.min(Math.max(q,
r),Math.max(n,r)),x=Math.max(k,r),r=Math.max(l,r),n=x+r,0<n&&q*g<n&&(q=q*g/n,x*=q,r*=q),k=Math.min(x,k),l=Math.min(r,l));k>y&&(k=y);l>p&&(l=p);c[2][m]=k;c[3][m]=l}}function m(a,c){a=0<=a?27*-a:a*c;return-72>=a?0:Math.exp(.2302585093*a)}function z(a){0>a&&(a=0);a*=.001;return 13*Math.atan(.76*a)+3.5*Math.atan(a*a/56.25)}function e(a,b,d,f,h,e,g,l,k,m,y,p){var q=K(c.CBANDS+1),n=l/(15<p?1152:384),x=X(c.HBLKSIZE),r;l/=k;var u=0,C=0;for(r=0;r<c.CBANDS;r++){var t;var A=z(l*u);q[r]=l*u;for(t=u;.34>z(l*t)-
A&&t<=k/2;t++);a[r]=t-u;for(C=r+1;u<t;)x[u++]=r;if(u>k/2){u=k/2;++r;break}}q[r]=l*u;for(u=0;u<p;u++)r=m[u],A=m[u+1],r=0|Math.floor(.5+y*(r-.5)),0>r&&(r=0),t=0|Math.floor(.5+y*(A-.5)),t>k/2&&(t=k/2),d[u]=(x[r]+x[t])/2,b[u]=x[t],g[u]=(n*A-q[b[u]])/(q[b[u]+1]-q[b[u]]),0>g[u]?g[u]=0:1<g[u]&&(g[u]=1),A=z(l*m[u]*y),A=Math.min(A,15.5)/15.5,e[u]=Math.pow(10,1.25*(1-Math.cos(Math.PI*A))-2.5);for(b=u=0;b<C;b++)d=a[b],A=z(l*u),e=z(l*(u+d-1)),f[b]=.5*(A+e),A=z(l*(u-.5)),e=z(l*(u+d-.5)),h[b]=e-A,u+=d;return C}
function l(a,b,d,f,h,e){var g=ca([c.CBANDS,c.CBANDS]),l=0;if(e)for(var k=0;k<b;k++)for(e=0;e<b;e++){var y=d[k]-d[e];y=0<=y?3*y:1.5*y;if(.5<=y&&2.5>=y){var p=y-.5;p=8*(p*p-2*p)}else p=0;y+=.474;y=15.811389+7.5*y-17.5*Math.sqrt(1+y*y);-60>=y?p=0:(y=Math.exp(.2302585093*(p+y)),p=y/.6609193);y=p*f[e];g[k][e]=y*h[k]}else for(e=0;e<b;e++){p=15+Math.min(21/d[e],12);var q;var n;k=p;for(q=0;1E-20<m(q,k);--q);var x=q;for(n=0;1E-12<Math.abs(n-x);)q=(n+x)/2,0<m(q,k)?n=q:x=q;y=x;for(q=0;1E-20<m(q,k);q+=1);x=0;
for(n=q;1E-12<Math.abs(n-x);)q=(n+x)/2,0<m(q,k)?x=q:n=q;x=n;var r=0;for(n=0;1E3>=n;++n)q=y+n*(x-y)/1E3,q=m(q,k),r+=q;q=1001/(r*(x-y));for(k=0;k<b;k++)y=q*m(d[k]-d[e],p)*f[e],g[k][e]=y*h[k]}for(k=0;k<b;k++){for(e=0;e<b&&!(0<g[k][e]);e++);a[k][0]=e;for(e=b-1;0<e&&!(0<g[k][e]);e--);a[k][1]=e;l+=a[k][1]-a[k][0]+1}d=K(l);for(k=f=0;k<b;k++)for(e=a[k][0];e<=a[k][1];e++)d[f++]=g[k][e];return d}function d(a){a=z(a);a=Math.min(a,15.5)/15.5;return Math.pow(10,1.25*(1-Math.cos(Math.PI*a))-2.5)}function g(a,c){-.3>
a&&(a=3410);a=Math.max(.1,a/1E3);return 3.64*Math.pow(a,-.8)-6.8*Math.exp(-.6*Math.pow(a-3.4,2))+6*Math.exp(-.15*Math.pow(a-8.7,2))+.001*(.6+.04*c)*Math.pow(a,4)}var q=new Jc,D=1/217621504/(c.BLKSIZE/2),p,r,t,J=[1,.79433,.63096,.63096,.63096,.63096,.63096,.25119,.11749],h=[3.3246*3.3246,3.23837*3.23837,9.9500500969,9.0247369744,8.1854926609,7.0440875649,2.46209*2.46209,2.284*2.284,4.4892710641,1.96552*1.96552,1.82335*1.82335,1.69146*1.69146,2.4621061921,2.1508568964,1.37074*1.37074,1.31036*1.31036,
1.5691069696,1.4555939904,1.16203*1.16203,1.2715945225,1.09428*1.09428,1.0659*1.0659,1.0779838276,1.0382591025,1],x=[1.7782755904,1.35879*1.35879,1.38454*1.38454,1.39497*1.39497,1.40548*1.40548,1.3537*1.3537,1.6999465924,1.22321*1.22321,1.3169398564,1],y=[5.5396212496,2.29259*2.29259,4.9868695969,2.12675*2.12675,2.02545*2.02545,1.87894*1.87894,1.74303*1.74303,1.61695*1.61695,2.2499700001,1.39148*1.39148,1.29083*1.29083,1.19746*1.19746,1.2339655056,1.0779838276],A=[1.7782755904,1.35879*1.35879,1.38454*
1.38454,1.39497*1.39497,1.40548*1.40548,1.3537*1.3537,1.6999465924,1.22321*1.22321,1.3169398564,1],N=[11.8,13.6,17.2,32,46.5,51.3,57.5,67.1,71.5,84.6,97.6,130],H=[6.8,5.8,5.8,6.4,6.5,9.9,12.1,14.4,15,18.9,21.6,26.9,34.2,40.2,46.8,56.5,60.7,73.9,85.7,93.4,126.1],O=[-1.730326E-17,-.01703172,-1.349528E-17,.0418072,-6.73278E-17,-.0876324,-3.0835E-17,.1863476,-1.104424E-16,-.627638];this.L3psycho_anal_ns=function(a,d,h,e,g,l,m,y,p,n){var x=a.internal_flags,r=ca([2,c.BLKSIZE]),t=ca([2,3,c.BLKSIZE_s]),A=
K(c.CBANDS+1),I=K(c.CBANDS+1),C=K(c.CBANDS+2),Q=X(2),S=X(2),z,D,F,H,N,Z,L,V=ca([2,576]),ma=X(c.CBANDS+2),R=X(c.CBANDS+2);na.fill(R,0);var T=x.channels_out;a.mode==la.JOINT_STEREO&&(T=4);var M=a.VBR==G.vbr_off?0==x.ResvMax?0:x.ResvSize/x.ResvMax*.5:a.VBR==G.vbr_rh||a.VBR==G.vbr_mtrh||a.VBR==G.vbr_mt?.6:1;for(z=0;z<x.channels_out;z++){var Y=d[z],ha=h+576-350-21+192;for(F=0;576>F;F++){var U;var da=Y[ha+F+10];for(H=U=0;9>H;H+=2)da+=O[H]*(Y[ha+F+H]+Y[ha+F+21-H]),U+=O[H+1]*(Y[ha+F+H+1]+Y[ha+F+21-H-1]);
V[z][F]=da+U}g[e][z].en.assign(x.en[z]);g[e][z].thm.assign(x.thm[z]);2<T&&(l[e][z].en.assign(x.en[z+2]),l[e][z].thm.assign(x.thm[z+2]))}for(z=0;z<T;z++){var Qa=K(12),ya=[0,0,0,0],qa=K(12),ia=1,sa=K(c.CBANDS),Fa=K(c.CBANDS),ta=[0,0,0,0],za=K(c.HBLKSIZE),Wb=ca([3,c.HBLKSIZE_s]);for(F=0;3>F;F++)Qa[F]=x.nsPsy.last_en_subshort[z][F+6],qa[F]=Qa[F]/x.nsPsy.last_en_subshort[z][F+4],ya[0]+=Qa[F];if(2==z)for(F=0;576>F;F++){var Ya=V[0][F];var Xa=V[1][F];V[0][F]=Ya+Xa;V[1][F]=Ya-Xa}var Ia=V[z&1],ec=0;for(F=0;9>
F;F++){for(var xa=ec+64,Ga=1;ec<xa;ec++)Ga<Math.abs(Ia[ec])&&(Ga=Math.abs(Ia[ec]));x.nsPsy.last_en_subshort[z][F]=Qa[F+3]=Ga;ya[1+F/3]+=Ga;Ga=Ga>Qa[F+3-2]?Ga/Qa[F+3-2]:Qa[F+3-2]>10*Ga?Qa[F+3-2]/(10*Ga):0;qa[F+3]=Ga}if(a.analysis){var Qb=qa[0];for(F=1;12>F;F++)Qb<qa[F]&&(Qb=qa[F]);x.pinfo.ers[e][z]=x.pinfo.ers_save[z];x.pinfo.ers_save[z]=Qb}var Ma=3==z?x.nsPsy.attackthre_s:x.nsPsy.attackthre;for(F=0;12>F;F++)0==ta[F/3]&&qa[F]>Ma&&(ta[F/3]=F%3+1);for(F=1;4>F;F++)1.7>(ya[F-1]>ya[F]?ya[F-1]/ya[F]:ya[F]/
ya[F-1])&&(ta[F]=0,1==F&&(ta[0]=0));0!=ta[0]&&0!=x.nsPsy.lastAttacks[z]&&(ta[0]=0);if(3==x.nsPsy.lastAttacks[z]||0!=ta[0]+ta[1]+ta[2]+ta[3])ia=0,0!=ta[1]&&0!=ta[0]&&(ta[1]=0),0!=ta[2]&&0!=ta[1]&&(ta[2]=0),0!=ta[3]&&0!=ta[2]&&(ta[3]=0);2>z?S[z]=ia:0==ia&&(S[0]=S[1]=0);p[z]=x.tot_ener[z];var P=a,Ha=za,Gb=Wb,La=r,kb=z&1,Ra=t,Na=z&1,cb=e,Aa=z,va=d,qb=h,Va=P.internal_flags;if(2>Aa)q.fft_long(Va,La[kb],Aa,va,qb),q.fft_short(Va,Ra[Na],Aa,va,qb);else if(2==Aa){for(var ja=c.BLKSIZE-1;0<=ja;--ja){var Hb=La[kb+
0][ja],Ib=La[kb+1][ja];La[kb+0][ja]=(Hb+Ib)*aa.SQRT2*.5;La[kb+1][ja]=(Hb-Ib)*aa.SQRT2*.5}for(var Ba=2;0<=Ba;--Ba)for(ja=c.BLKSIZE_s-1;0<=ja;--ja)Hb=Ra[Na+0][Ba][ja],Ib=Ra[Na+1][Ba][ja],Ra[Na+0][Ba][ja]=(Hb+Ib)*aa.SQRT2*.5,Ra[Na+1][Ba][ja]=(Hb-Ib)*aa.SQRT2*.5}Ha[0]=La[kb+0][0];Ha[0]*=Ha[0];for(ja=c.BLKSIZE/2-1;0<=ja;--ja){var fc=La[kb+0][c.BLKSIZE/2-ja],tb=La[kb+0][c.BLKSIZE/2+ja];Ha[c.BLKSIZE/2-ja]=.5*(fc*fc+tb*tb)}for(Ba=2;0<=Ba;--Ba)for(Gb[Ba][0]=Ra[Na+0][Ba][0],Gb[Ba][0]*=Gb[Ba][0],ja=c.BLKSIZE_s/
2-1;0<=ja;--ja)fc=Ra[Na+0][Ba][c.BLKSIZE_s/2-ja],tb=Ra[Na+0][Ba][c.BLKSIZE_s/2+ja],Gb[Ba][c.BLKSIZE_s/2-ja]=.5*(fc*fc+tb*tb);var oa=0;for(ja=11;ja<c.HBLKSIZE;ja++)oa+=Ha[ja];Va.tot_ener[Aa]=oa;if(P.analysis){for(ja=0;ja<c.HBLKSIZE;ja++)Va.pinfo.energy[cb][Aa][ja]=Va.pinfo.energy_save[Aa][ja],Va.pinfo.energy_save[Aa][ja]=Ha[ja];Va.pinfo.pe[cb][Aa]=Va.pe[Aa]}2==P.athaa_loudapprox&&2>Aa&&(Va.loudness_sq[cb][Aa]=Va.loudness_sq_save[Aa],Va.loudness_sq_save[Aa]=u(Ha,Va));b(x,za,A,sa,Fa);v(x,sa,Fa,ma);for(L=
0;3>L;L++){var ea=void 0,Ab=void 0,Bb=Wb,Sa=I,Za=C,ub=z,zb=L,Ja=a.internal_flags;for(ea=Ab=0;ea<Ja.npart_s;++ea){for(var Rb=0,rb=0,db=Ja.numlines_s[ea],sb=0;sb<db;++sb,++Ab){var Cb=Bb[zb][Ab];Rb+=Cb;rb<Cb&&(rb=Cb)}Sa[ea]=Rb}for(Ab=ea=0;ea<Ja.npart_s;ea++){var Db=Ja.s3ind_s[ea][0],$a=Ja.s3_ss[Ab++]*Sa[Db];for(++Db;Db<=Ja.s3ind_s[ea][1];)$a+=Ja.s3_ss[Ab]*Sa[Db],++Ab,++Db;var vb=2*Ja.nb_s1[ub][ea];Za[ea]=Math.min($a,vb);Ja.blocktype_old[ub&1]==c.SHORT_TYPE&&(vb=16*Ja.nb_s2[ub][ea],Za[ea]=Math.min(vb,
Za[ea]));Ja.nb_s2[ub][ea]=Ja.nb_s1[ub][ea];Ja.nb_s1[ub][ea]=$a}for(;ea<=c.CBANDS;++ea)Sa[ea]=0,Za[ea]=0;w(x,I,C,z,L);for(Z=0;Z<c.SBMAX_s;Z++){var Ta=x.thm[z].s[Z][L];Ta*=.8;if(2<=ta[L]||1==ta[L+1]){var wb=0!=L?L-1:2;Ga=B(x.thm[z].s[Z][wb],Ta,.6*M);Ta=Math.min(Ta,Ga)}if(1==ta[L])wb=0!=L?L-1:2,Ga=B(x.thm[z].s[Z][wb],Ta,.3*M),Ta=Math.min(Ta,Ga);else if(0!=L&&3==ta[L-1]||0==L&&3==x.nsPsy.lastAttacks[z])wb=2!=L?L+1:0,Ga=B(x.thm[z].s[Z][wb],Ta,.3*M),Ta=Math.min(Ta,Ga);var Yb=Qa[3*L+3]+Qa[3*L+4]+Qa[3*L+
5];6*Qa[3*L+5]<Yb&&(Ta*=.5,6*Qa[3*L+4]<Yb&&(Ta*=.5));x.thm[z].s[Z][L]=Ta}}x.nsPsy.lastAttacks[z]=ta[2];for(D=N=0;D<x.npart_l;D++){for(var eb=x.s3ind[D][0],Jb=A[eb]*J[ma[eb]],lb=x.s3_ll[N++]*Jb;++eb<=x.s3ind[D][1];)Jb=A[eb]*J[ma[eb]],lb=k(lb,x.s3_ll[N++]*Jb,eb,eb-D,x,0);lb*=.158489319246111;C[D]=x.blocktype_old[z&1]==c.SHORT_TYPE?lb:B(Math.min(lb,Math.min(2*x.nb_1[z][D],16*x.nb_2[z][D])),lb,M);x.nb_2[z][D]=x.nb_1[z][D];x.nb_1[z][D]=lb}for(;D<=c.CBANDS;++D)A[D]=0,C[D]=0;E(x,A,C,z)}if((a.mode==la.STEREO||
a.mode==la.JOINT_STEREO)&&0<a.interChRatio){var xb=a.interChRatio,fa=a.internal_flags;if(1<fa.channels_out){for(var Ca=0;Ca<c.SBMAX_l;Ca++){var Sb=fa.thm[0].l[Ca],Eb=fa.thm[1].l[Ca];fa.thm[0].l[Ca]+=Eb*xb;fa.thm[1].l[Ca]+=Sb*xb}for(Ca=0;Ca<c.SBMAX_s;Ca++)for(var fb=0;3>fb;fb++)Sb=fa.thm[0].s[Ca][fb],Eb=fa.thm[1].s[Ca][fb],fa.thm[0].s[Ca][fb]+=Eb*xb,fa.thm[1].s[Ca][fb]+=Sb*xb}}if(a.mode==la.JOINT_STEREO){for(var Oa,ka=0;ka<c.SBMAX_l;ka++)if(!(x.thm[0].l[ka]>1.58*x.thm[1].l[ka]||x.thm[1].l[ka]>1.58*
x.thm[0].l[ka])){var Ua=x.mld_l[ka]*x.en[3].l[ka],gb=Math.max(x.thm[2].l[ka],Math.min(x.thm[3].l[ka],Ua));Ua=x.mld_l[ka]*x.en[2].l[ka];var gc=Math.max(x.thm[3].l[ka],Math.min(x.thm[2].l[ka],Ua));x.thm[2].l[ka]=gb;x.thm[3].l[ka]=gc}for(ka=0;ka<c.SBMAX_s;ka++)for(var ua=0;3>ua;ua++)x.thm[0].s[ka][ua]>1.58*x.thm[1].s[ka][ua]||x.thm[1].s[ka][ua]>1.58*x.thm[0].s[ka][ua]||(Ua=x.mld_s[ka]*x.en[3].s[ka][ua],gb=Math.max(x.thm[2].s[ka][ua],Math.min(x.thm[3].s[ka][ua],Ua)),Ua=x.mld_s[ka]*x.en[2].s[ka][ua],gc=
Math.max(x.thm[3].s[ka][ua],Math.min(x.thm[2].s[ka][ua],Ua)),x.thm[2].s[ka][ua]=gb,x.thm[3].s[ka][ua]=gc);Oa=a.msfix;if(0<Math.abs(Oa)){var Kb=Oa,hc=Kb,Zb=Math.pow(10,a.ATHlower*x.ATH.adjust);Kb*=2;hc*=2;for(var wa=0;wa<c.SBMAX_l;wa++){var ba=x.ATH.cb_l[x.bm_l[wa]]*Zb;var Wa=Math.min(Math.max(x.thm[0].l[wa],ba),Math.max(x.thm[1].l[wa],ba));var ab=Math.max(x.thm[2].l[wa],ba);var mb=Math.max(x.thm[3].l[wa],ba);if(Wa*Kb<ab+mb){var hb=Wa*hc/(ab+mb);ab*=hb;mb*=hb}x.thm[2].l[wa]=Math.min(ab,x.thm[2].l[wa]);
x.thm[3].l[wa]=Math.min(mb,x.thm[3].l[wa])}Zb*=c.BLKSIZE_s/c.BLKSIZE;for(wa=0;wa<c.SBMAX_s;wa++)for(var Da=0;3>Da;Da++)ba=x.ATH.cb_s[x.bm_s[wa]]*Zb,Wa=Math.min(Math.max(x.thm[0].s[wa][Da],ba),Math.max(x.thm[1].s[wa][Da],ba)),ab=Math.max(x.thm[2].s[wa][Da],ba),mb=Math.max(x.thm[3].s[wa][Da],ba),Wa*Kb<ab+mb&&(hb=Wa*Kb/(ab+mb),ab*=hb,mb*=hb),x.thm[2].s[wa][Da]=Math.min(x.thm[2].s[wa][Da],ab),x.thm[3].s[wa][Da]=Math.min(x.thm[3].s[wa][Da],mb)}}var ib=a.internal_flags;a.short_blocks!=ra.short_block_coupled||
0!=S[0]&&0!=S[1]||(S[0]=S[1]=0);for(var Ka=0;Ka<ib.channels_out;Ka++)Q[Ka]=c.NORM_TYPE,a.short_blocks==ra.short_block_dispensed&&(S[Ka]=1),a.short_blocks==ra.short_block_forced&&(S[Ka]=0),0!=S[Ka]?ib.blocktype_old[Ka]==c.SHORT_TYPE&&(Q[Ka]=c.STOP_TYPE):(Q[Ka]=c.SHORT_TYPE,ib.blocktype_old[Ka]==c.NORM_TYPE&&(ib.blocktype_old[Ka]=c.START_TYPE),ib.blocktype_old[Ka]==c.STOP_TYPE&&(ib.blocktype_old[Ka]=c.SHORT_TYPE)),n[Ka]=ib.blocktype_old[Ka],ib.blocktype_old[Ka]=Q[Ka];for(z=0;z<T;z++){var Ea=0;if(1<
z){var Lb=y;Ea=-2;var Tb=c.NORM_TYPE;if(n[0]==c.SHORT_TYPE||n[1]==c.SHORT_TYPE)Tb=c.SHORT_TYPE;var Fb=l[e][z-2]}else Lb=m,Ea=0,Tb=n[z],Fb=g[e][z];Lb[Ea+z]=Tb==c.SHORT_TYPE?W(Fb,x.masking_lower):f(Fb,x.masking_lower);a.analysis&&(x.pinfo.pe[e][z]=Lb[Ea+z])}return 0};var F=[-1.730326E-17,-.01703172,-1.349528E-17,.0418072,-6.73278E-17,-.0876324,-3.0835E-17,.1863476,-1.104424E-16,-.627638];this.L3psycho_anal_vbr=function(d,h,e,g,l,k,m,x,y,p){for(var r=d.internal_flags,A,t,I=K(c.HBLKSIZE),C=ca([3,c.HBLKSIZE_s]),
Q=ca([2,c.BLKSIZE]),z=ca([2,3,c.BLKSIZE_s]),S=ca([4,c.CBANDS]),D=ca([4,c.CBANDS]),O=ca([4,3]),L=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],H=X(2),N=d.mode==la.JOINT_STEREO?4:r.channels_out,Z=ca([2,576]),G=d.internal_flags,V=G.channels_out,ma=d.mode==la.JOINT_STEREO?4:V,R=0;R<V;R++){firbuf=h[R];for(var T=e+576-350-21+192,M=0;576>M;M++){var Y;var ha=firbuf[T+M+10];for(var U=Y=0;9>U;U+=2)ha+=F[U]*(firbuf[T+M+U]+firbuf[T+M+21-U]),Y+=F[U+1]*(firbuf[T+M+U+1]+firbuf[T+M+21-U-1]);Z[R][M]=ha+Y}l[g][R].en.assign(G.en[R]);
l[g][R].thm.assign(G.thm[R]);2<ma&&(k[g][R].en.assign(G.en[R+2]),k[g][R].thm.assign(G.thm[R+2]))}for(R=0;R<ma;R++){var da=K(12),ya=K(12),qa=[0,0,0,0],ia=Z[R&1],sa=0,Fa=3==R?G.nsPsy.attackthre_s:G.nsPsy.attackthre,na=1;if(2==R)for(M=0,U=576;0<U;++M,--U){var ta=Z[0][M],za=Z[1][M];Z[0][M]=ta+za;Z[1][M]=ta-za}for(M=0;3>M;M++)ya[M]=G.nsPsy.last_en_subshort[R][M+6],da[M]=ya[M]/G.nsPsy.last_en_subshort[R][M+4],qa[0]+=ya[M];for(M=0;9>M;M++){for(var Xa=sa+64,Ya=1;sa<Xa;sa++)Ya<Math.abs(ia[sa])&&(Ya=Math.abs(ia[sa]));
G.nsPsy.last_en_subshort[R][M]=ya[M+3]=Ya;qa[1+M/3]+=Ya;Ya=Ya>ya[M+3-2]?Ya/ya[M+3-2]:ya[M+3-2]>10*Ya?ya[M+3-2]/(10*Ya):0;da[M+3]=Ya}for(M=0;3>M;++M){var Ia=ya[3*M+3]+ya[3*M+4]+ya[3*M+5],Wb=1;6*ya[3*M+5]<Ia&&(Wb*=.5,6*ya[3*M+4]<Ia&&(Wb*=.5));O[R][M]=Wb}if(d.analysis){var xa=da[0];for(M=1;12>M;M++)xa<da[M]&&(xa=da[M]);G.pinfo.ers[g][R]=G.pinfo.ers_save[R];G.pinfo.ers_save[R]=xa}for(M=0;12>M;M++)0==L[R][M/3]&&da[M]>Fa&&(L[R][M/3]=M%3+1);for(M=1;4>M;M++){var Qb=qa[M-1],Ga=qa[M];4E4>Math.max(Qb,Ga)&&Qb<
1.7*Ga&&Ga<1.7*Qb&&(1==M&&L[R][0]<=L[R][M]&&(L[R][0]=0),L[R][M]=0)}L[R][0]<=G.nsPsy.lastAttacks[R]&&(L[R][0]=0);if(3==G.nsPsy.lastAttacks[R]||0!=L[R][0]+L[R][1]+L[R][2]+L[R][3])na=0,0!=L[R][1]&&0!=L[R][0]&&(L[R][1]=0),0!=L[R][2]&&0!=L[R][1]&&(L[R][2]=0),0!=L[R][3]&&0!=L[R][2]&&(L[R][3]=0);2>R?H[R]=na:0==na&&(H[0]=H[1]=0);y[R]=G.tot_ener[R]}var qb=d.internal_flags;d.short_blocks!=ra.short_block_coupled||0!=H[0]&&0!=H[1]||(H[0]=H[1]=0);for(var Ma=0;Ma<qb.channels_out;Ma++)d.short_blocks==ra.short_block_dispensed&&
(H[Ma]=1),d.short_blocks==ra.short_block_forced&&(H[Ma]=0);for(var P=0;P<N;P++){var Ha=P&1;A=Q;var Gb=d,La=P,kb=g,Ra=I,Na=A,cb=Ha,Aa=Gb.internal_flags;if(2>La)q.fft_long(Aa,Na[cb],La,h,e);else if(2==La)for(var va=c.BLKSIZE-1;0<=va;--va){var rb=Na[cb+0][va],Va=Na[cb+1][va];Na[cb+0][va]=(rb+Va)*aa.SQRT2*.5;Na[cb+1][va]=(rb-Va)*aa.SQRT2*.5}Ra[0]=Na[cb+0][0];Ra[0]*=Ra[0];for(va=c.BLKSIZE/2-1;0<=va;--va){var ja=Na[cb+0][c.BLKSIZE/2-va],Hb=Na[cb+0][c.BLKSIZE/2+va];Ra[c.BLKSIZE/2-va]=.5*(ja*ja+Hb*Hb)}var Ib=
0;for(va=11;va<c.HBLKSIZE;va++)Ib+=Ra[va];Aa.tot_ener[La]=Ib;if(Gb.analysis){for(va=0;va<c.HBLKSIZE;va++)Aa.pinfo.energy[kb][La][va]=Aa.pinfo.energy_save[La][va],Aa.pinfo.energy_save[La][va]=Ra[va];Aa.pinfo.pe[kb][La]=Aa.pe[La]}var Ba=P,zb=I,tb=d.internal_flags;2==d.athaa_loudapprox&&2>Ba&&(tb.loudness_sq[g][Ba]=tb.loudness_sq_save[Ba],tb.loudness_sq_save[Ba]=u(zb,tb));if(0!=H[Ha]){var oa=void 0,ea=r,Ab=I,Bb=S[P],Sa=D[P],Za=P,ub=K(c.CBANDS),sb=K(c.CBANDS),Ja=X(c.CBANDS+2);b(ea,Ab,Bb,ub,sb);v(ea,ub,
sb,Ja);var Rb=0;for(oa=0;oa<ea.npart_l;oa++){var Xb,db=ea.s3ind[oa][0],cc=ea.s3ind[oa][1],Cb=0,Db=0;Cb=Ja[db];Db+=1;var $a=ea.s3_ll[Rb]*Bb[db]*J[Ja[db]];++Rb;for(++db;db<=cc;){Cb+=Ja[db];Db+=1;var vb=ea.s3_ll[Rb]*Bb[db]*J[Ja[db]];$a=Xb=n($a,vb,db-oa);++Rb;++db}Cb=(1+2*Cb)/(2*Db);var Ta=.5*J[Cb];$a*=Ta;if(ea.blocktype_old[Za&1]==c.SHORT_TYPE){var wb=2*ea.nb_1[Za][oa];Sa[oa]=0<wb?Math.min($a,wb):Math.min($a,.3*Bb[oa])}else{var Yb=16*ea.nb_2[Za][oa],eb=2*ea.nb_1[Za][oa];0>=Yb&&(Yb=$a);0>=eb&&(eb=$a);
wb=ea.blocktype_old[Za&1]==c.NORM_TYPE?Math.min(eb,Yb):eb;Sa[oa]=Math.min($a,wb)}ea.nb_2[Za][oa]=ea.nb_1[Za][oa];ea.nb_1[Za][oa]=$a;vb=ub[oa];vb*=ea.minval_l[oa];vb*=Ta;Sa[oa]>vb&&(Sa[oa]=vb);1<ea.masking_lower&&(Sa[oa]*=ea.masking_lower);Sa[oa]>Bb[oa]&&(Sa[oa]=Bb[oa]);1>ea.masking_lower&&(Sa[oa]*=ea.masking_lower)}for(;oa<c.CBANDS;++oa)Bb[oa]=0,Sa[oa]=0}else for(var Jb=r,lb=P,xb=0;xb<Jb.npart_l;xb++)Jb.nb_2[lb][xb]=Jb.nb_1[lb][xb],Jb.nb_1[lb][xb]=0}2==H[0]+H[1]&&d.mode==la.JOINT_STEREO&&a(S,D,r.mld_cb_l,
r.ATH.cb_l,d.ATHlower*r.ATH.adjust,d.msfix,r.npart_l);for(P=0;P<N;P++)Ha=P&1,0!=H[Ha]&&E(r,S[P],D[P],P);for(var fa=0;3>fa;fa++){for(P=0;P<N;++P)if(Ha=P&1,0!=H[Ha]){var Ca=r,Sb=P;if(0==fa)for(var Eb=0;Eb<Ca.npart_s;Eb++)Ca.nb_s2[Sb][Eb]=Ca.nb_s1[Sb][Eb],Ca.nb_s1[Sb][Eb]=0}else{t=z;var fb=P,Oa=fa,ka=C,Ua=t,gb=Ha,gc=d.internal_flags;0==Oa&&2>fb&&q.fft_short(gc,Ua[gb],fb,h,e);if(2==fb)for(var ua=c.BLKSIZE_s-1;0<=ua;--ua){var Kb=Ua[gb+0][Oa][ua],hc=Ua[gb+1][Oa][ua];Ua[gb+0][Oa][ua]=(Kb+hc)*aa.SQRT2*.5;
Ua[gb+1][Oa][ua]=(Kb-hc)*aa.SQRT2*.5}ka[Oa][0]=Ua[gb+0][Oa][0];ka[Oa][0]*=ka[Oa][0];for(ua=c.BLKSIZE_s/2-1;0<=ua;--ua){var Zb=Ua[gb+0][Oa][c.BLKSIZE_s/2-ua],wa=Ua[gb+0][Oa][c.BLKSIZE_s/2+ua];ka[Oa][c.BLKSIZE_s/2-ua]=.5*(Zb*Zb+wa*wa)}var ba=void 0,Wa=void 0,ab=void 0,mb=C,hb=S[P],Da=D[P],ib=P,Ka=fa,Ea=d.internal_flags,Lb=new float[c.CBANDS],Tb=K(c.CBANDS),Fb=new int[c.CBANDS];for(ba=Wa=0;ba<Ea.npart_s;++ba){var Ob=0,Pb=0,dc=Ea.numlines_s[ba];for(ab=0;ab<dc;++ab,++Wa){var nc=mb[Ka][Wa];Ob+=nc;Pb<nc&&
(Pb=nc)}hb[ba]=Ob;Lb[ba]=Pb;Tb[ba]=Ob/dc}for(;ba<c.CBANDS;++ba)Lb[ba]=0,Tb[ba]=0;var Mb=Ea,nb=Lb,Ub=Tb,$b=Fb,ac=J.length-1,pa=0,Pa=Ub[pa]+Ub[pa+1];if(0<Pa){var bb=nb[pa];bb<nb[pa+1]&&(bb=nb[pa+1]);Pa=20*(2*bb-Pa)/(Pa*(Mb.numlines_s[pa]+Mb.numlines_s[pa+1]-1));var ob=0|Pa;ob>ac&&(ob=ac);$b[pa]=ob}else $b[pa]=0;for(pa=1;pa<Mb.npart_s-1;pa++)Pa=Ub[pa-1]+Ub[pa]+Ub[pa+1],0<Pa?(bb=nb[pa-1],bb<nb[pa]&&(bb=nb[pa]),bb<nb[pa+1]&&(bb=nb[pa+1]),Pa=20*(3*bb-Pa)/(Pa*(Mb.numlines_s[pa-1]+Mb.numlines_s[pa]+Mb.numlines_s[pa+
1]-1)),ob=0|Pa,ob>ac&&(ob=ac),$b[pa]=ob):$b[pa]=0;Pa=Ub[pa-1]+Ub[pa];0<Pa?(bb=nb[pa-1],bb<nb[pa]&&(bb=nb[pa]),Pa=20*(2*bb-Pa)/(Pa*(Mb.numlines_s[pa-1]+Mb.numlines_s[pa]-1)),ob=0|Pa,ob>ac&&(ob=ac),$b[pa]=ob):$b[pa]=0;for(Wa=ba=0;ba<Ea.npart_s;ba++){var yb=Ea.s3ind_s[ba][0],mc=Ea.s3ind_s[ba][1];var lc=Fb[yb];var tc=1;var ic=Ea.s3_ss[Wa]*hb[yb]*J[Fb[yb]];++Wa;for(++yb;yb<=mc;){lc+=Fb[yb];tc+=1;var bc=Ea.s3_ss[Wa]*hb[yb]*J[Fb[yb]];ic=n(ic,bc,yb-ba);++Wa;++yb}lc=(1+2*lc)/(2*tc);var uc=.5*J[lc];ic*=uc;
Da[ba]=ic;Ea.nb_s2[ib][ba]=Ea.nb_s1[ib][ba];Ea.nb_s1[ib][ba]=ic;bc=Lb[ba];bc*=Ea.minval_s[ba];bc*=uc;Da[ba]>bc&&(Da[ba]=bc);1<Ea.masking_lower&&(Da[ba]*=Ea.masking_lower);Da[ba]>hb[ba]&&(Da[ba]=hb[ba]);1>Ea.masking_lower&&(Da[ba]*=Ea.masking_lower)}for(;ba<c.CBANDS;++ba)hb[ba]=0,Da[ba]=0}0==H[0]+H[1]&&d.mode==la.JOINT_STEREO&&a(S,D,r.mld_cb_s,r.ATH.cb_s,d.ATHlower*r.ATH.adjust,d.msfix,r.npart_s);for(P=0;P<N;++P)Ha=P&1,0==H[Ha]&&w(r,S[P],D[P],P,fa)}for(P=0;P<N;P++)if(Ha=P&1,0==H[Ha])for(var Vb=0;Vb<
c.SBMAX_s;Vb++){var vc=K(3);for(fa=0;3>fa;fa++){var jb=r.thm[P].s[Vb][fa];jb*=.8;if(2<=L[P][fa]||1==L[P][fa+1]){var jc=0!=fa?fa-1:2,kc=B(r.thm[P].s[Vb][jc],jb,.36);jb=Math.min(jb,kc)}else if(1==L[P][fa])jc=0!=fa?fa-1:2,kc=B(r.thm[P].s[Vb][jc],jb,.18),jb=Math.min(jb,kc);else if(0!=fa&&3==L[P][fa-1]||0==fa&&3==r.nsPsy.lastAttacks[P])jc=2!=fa?fa+1:0,kc=B(r.thm[P].s[Vb][jc],jb,.18),jb=Math.min(jb,kc);jb*=O[P][fa];vc[fa]=jb}for(fa=0;3>fa;fa++)r.thm[P].s[Vb][fa]=vc[fa]}for(P=0;P<N;P++)r.nsPsy.lastAttacks[P]=
L[P][2];for(var Nb=d.internal_flags,pb=0;pb<Nb.channels_out;pb++){var oc=c.NORM_TYPE;0!=H[pb]?Nb.blocktype_old[pb]==c.SHORT_TYPE&&(oc=c.STOP_TYPE):(oc=c.SHORT_TYPE,Nb.blocktype_old[pb]==c.NORM_TYPE&&(Nb.blocktype_old[pb]=c.START_TYPE),Nb.blocktype_old[pb]==c.STOP_TYPE&&(Nb.blocktype_old[pb]=c.SHORT_TYPE));p[pb]=Nb.blocktype_old[pb];Nb.blocktype_old[pb]=oc}for(P=0;P<N;P++){if(1<P){var pc=x;var qc=-2;var rc=c.NORM_TYPE;if(p[0]==c.SHORT_TYPE||p[1]==c.SHORT_TYPE)rc=c.SHORT_TYPE;var sc=k[g][P-2]}else pc=
m,qc=0,rc=p[P],sc=l[g][P];pc[qc+P]=rc==c.SHORT_TYPE?W(sc,r.masking_lower):f(sc,r.masking_lower);d.analysis&&(r.pinfo.pe[g][P]=pc[qc+P])}return 0};this.psymodel_init=function(a){var b=a.internal_flags,f,h=!0,g=13,k=0,m=0,x=-8.25,y=-4.5,n=K(c.CBANDS),u=K(c.CBANDS),A=K(c.CBANDS),w=a.out_samplerate;switch(a.experimentalZ){default:case 0:h=!0;break;case 1:h=a.VBR==G.vbr_mtrh||a.VBR==G.vbr_mt?!1:!0;break;case 2:h=!1;break;case 3:g=8,k=-1.75,m=-.0125,x=-8.25,y=-2.25}b.ms_ener_ratio_old=.25;b.blocktype_old[0]=
b.blocktype_old[1]=c.NORM_TYPE;for(f=0;4>f;++f){for(var v=0;v<c.CBANDS;++v)b.nb_1[f][v]=1E20,b.nb_2[f][v]=1E20,b.nb_s1[f][v]=b.nb_s2[f][v]=1;for(var z=0;z<c.SBMAX_l;z++)b.en[f].l[z]=1E20,b.thm[f].l[z]=1E20;for(v=0;3>v;++v){for(z=0;z<c.SBMAX_s;z++)b.en[f].s[z][v]=1E20,b.thm[f].s[z][v]=1E20;b.nsPsy.lastAttacks[f]=0}for(v=0;9>v;v++)b.nsPsy.last_en_subshort[f][v]=10}b.loudness_sq_save[0]=b.loudness_sq_save[1]=0;b.npart_l=e(b.numlines_l,b.bo_l,b.bm_l,n,u,b.mld_l,b.PSY.bo_l_weight,w,c.BLKSIZE,b.scalefac_band.l,
c.BLKSIZE/1152,c.SBMAX_l);for(f=0;f<b.npart_l;f++)z=k,n[f]>=g&&(z=m*(n[f]-g)/(24-g)+k*(24-n[f])/(24-g)),A[f]=Math.pow(10,z/10),b.rnumlines_l[f]=0<b.numlines_l[f]?1/b.numlines_l[f]:0;b.s3_ll=l(b.s3ind,b.npart_l,n,u,A,h);for(f=v=0;f<b.npart_l;f++){m=Ma.MAX_VALUE;for(z=0;z<b.numlines_l[f];z++,v++)k=w*v/(1E3*c.BLKSIZE),k=this.ATHformula(1E3*k,a)-20,k=Math.pow(10,.1*k),k*=b.numlines_l[f],m>k&&(m=k);b.ATH.cb_l[f]=m;m=-20+20*n[f]/10;6<m&&(m=100);-15>m&&(m=-15);m-=8;b.minval_l[f]=Math.pow(10,m/10)*b.numlines_l[f]}b.npart_s=
e(b.numlines_s,b.bo_s,b.bm_s,n,u,b.mld_s,b.PSY.bo_s_weight,w,c.BLKSIZE_s,b.scalefac_band.s,c.BLKSIZE_s/384,c.SBMAX_s);for(f=v=0;f<b.npart_s;f++){z=x;n[f]>=g&&(z=y*(n[f]-g)/(24-g)+x*(24-n[f])/(24-g));A[f]=Math.pow(10,z/10);m=Ma.MAX_VALUE;for(z=0;z<b.numlines_s[f];z++,v++)k=w*v/(1E3*c.BLKSIZE_s),k=this.ATHformula(1E3*k,a)-20,k=Math.pow(10,.1*k),k*=b.numlines_s[f],m>k&&(m=k);b.ATH.cb_s[f]=m;m=-7+7*n[f]/12;12<n[f]&&(m*=1+3.1*Math.log(1+m));12>n[f]&&(m*=1+2.3*Math.log(1-m));-15>m&&(m=-15);m-=8;b.minval_s[f]=
Math.pow(10,m/10)*b.numlines_s[f]}b.s3_ss=l(b.s3ind_s,b.npart_s,n,u,A,h);p=Math.pow(10,.5625);r=Math.pow(10,1.5);t=Math.pow(10,1.5);q.init_fft(b);b.decay=Math.exp(-2.302585092994046/(.01*w/192));f=3.5;0!=(a.exp_nspsytune&2)&&(f=1);0<Math.abs(a.msfix)&&(f=a.msfix);a.msfix=f;for(h=0;h<b.npart_l;h++)b.s3ind[h][1]>b.npart_l-1&&(b.s3ind[h][1]=b.npart_l-1);b.ATH.decay=Math.pow(10,576*b.mode_gr/w*-1.2);b.ATH.adjust=.01;b.ATH.adjustLimit=1;if(-1!=a.ATHtype){v=a.out_samplerate/c.BLKSIZE;for(f=k=h=0;f<c.BLKSIZE/
2;++f)k+=v,b.ATH.eql_w[f]=1/Math.pow(10,this.ATHformula(k,a)/10),h+=b.ATH.eql_w[f];h=1/h;for(f=c.BLKSIZE/2;0<=--f;)b.ATH.eql_w[f]*=h}for(h=v=0;h<b.npart_s;++h)for(f=0;f<b.numlines_s[h];++f)++v;for(h=v=0;h<b.npart_l;++h)for(f=0;f<b.numlines_l[h];++f)++v;for(f=v=0;f<b.npart_l;f++)k=w*(v+b.numlines_l[f]/2)/(1*c.BLKSIZE),b.mld_cb_l[f]=d(k),v+=b.numlines_l[f];for(;f<c.CBANDS;++f)b.mld_cb_l[f]=1;for(f=v=0;f<b.npart_s;f++)k=w*(v+b.numlines_s[f]/2)/(1*c.BLKSIZE_s),b.mld_cb_s[f]=d(k),v+=b.numlines_s[f];for(;f<
c.CBANDS;++f)b.mld_cb_s[f]=1;return 0};this.ATHformula=function(a,b){switch(b.ATHtype){case 0:a=g(a,9);break;case 1:a=g(a,-1);break;case 2:a=g(a,0);break;case 3:a=g(a,1)+6;break;case 4:a=g(a,b.ATHcurve);break;default:a=g(a,0)}return a}}function W(){function u(){this.mask_adjust_short=this.mask_adjust=0;this.bo_l_weight=K(c.SBMAX_l);this.bo_s_weight=K(c.SBMAX_s)}function k(){this.lowerlimit=0}function n(a,b){this.lowpass=b}function V(a){return 1<a?0:0>=a?1:Math.cos(Math.PI/2*a)}function E(a,b){switch(a){case 44100:return b.version=
1,0;case 48E3:return b.version=1;case 32E3:return b.version=1,2;case 22050:return b.version=0;case 24E3:return b.version=0,1;case 16E3:return b.version=0,2;case 11025:return b.version=0;case 12E3:return b.version=0,1;case 8E3:return b.version=0,2;default:return b.version=0,-1}}function B(a,b,d){16E3>d&&(b=2);d=w.bitrate_table[b][1];for(var c=2;14>=c;c++)0<w.bitrate_table[b][c]&&Math.abs(w.bitrate_table[b][c]-a)<Math.abs(d-a)&&(d=w.bitrate_table[b][c]);return d}function U(a,b,d){16E3>d&&(b=2);for(d=
0;14>=d;d++)if(0<w.bitrate_table[b][d]&&w.bitrate_table[b][d]==a)return d;return-1}function f(a,b){var d=[new n(8,2E3),new n(16,3700),new n(24,3900),new n(32,5500),new n(40,7E3),new n(48,7500),new n(56,1E4),new n(64,11E3),new n(80,13500),new n(96,15100),new n(112,15600),new n(128,17E3),new n(160,17500),new n(192,18600),new n(224,19400),new n(256,19700),new n(320,20500)];b=e.nearestBitrateFullIndex(b);a.lowerlimit=d[b].lowpass}function b(a){var b=c.BLKSIZE+a.framesize-c.FFTOFFSET;return b=Math.max(b,
512+a.framesize-32)}function v(f,g,k,p,q,n,r){var h=f.internal_flags,x=0,y=[null,null],u=[null,null];if(4294479419!=h.Class_ID)return-3;if(0==p)return 0;var t=d.copy_buffer(h,q,n,r,0);if(0>t)return t;n+=t;x+=t;u[0]=g;u[1]=k;if(qa.NEQ(f.scale,0)&&qa.NEQ(f.scale,1))for(t=0;t<p;++t)u[0][t]*=f.scale,2==h.channels_out&&(u[1][t]*=f.scale);if(qa.NEQ(f.scale_left,0)&&qa.NEQ(f.scale_left,1))for(t=0;t<p;++t)u[0][t]*=f.scale_left;if(qa.NEQ(f.scale_right,0)&&qa.NEQ(f.scale_right,1))for(t=0;t<p;++t)u[1][t]*=f.scale_right;
if(2==f.num_channels&&1==h.channels_out)for(t=0;t<p;++t)u[0][t]=.5*(u[0][t]+u[1][t]),u[1][t]=0;g=b(f);y[0]=h.mfbuf[0];y[1]=h.mfbuf[1];for(k=0;0<p;){var v=[null,null];v[0]=u[0];v[1]=u[1];t=new a;var A=f;var w=y;var B=k,E=p,D=t,H=A.internal_flags;if(.9999>H.resample_ratio||1.0001<H.resample_ratio)for(var O=0;O<H.channels_out;O++){var G=new m,J=D,N,V=w[O],T=H.mf_size,U=A.framesize,W=v[O],X=B,aa=E,ha=G,la=O,ca=A.internal_flags,ia=0,sa=A.out_samplerate/z(A.out_samplerate,A.in_samplerate);sa>da.BPC&&(sa=
da.BPC);var ra=1E-4>Math.abs(ca.resample_ratio-Math.floor(.5+ca.resample_ratio))?1:0;var R=1/ca.resample_ratio;1<R&&(R=1);var na=31;0==na%2&&--na;na+=ra;ra=na+1;if(0==ca.fill_buffer_resample_init){ca.inbuf_old[0]=K(ra);ca.inbuf_old[1]=K(ra);for(N=0;N<=2*sa;++N)ca.blackfilt[N]=K(ra);ca.itime[0]=0;for(ia=ca.itime[1]=0;ia<=2*sa;ia++){var M=0,za=(ia-sa)/(2*sa);for(N=0;N<=na;N++){var Fa=ca.blackfilt[ia],Ia=N,xa=N-za,Qa=Math.PI*R;xa/=na;0>xa&&(xa=0);1<xa&&(xa=1);var Ma=xa-.5;xa=.42-.5*Math.cos(2*xa*Math.PI)+
.08*Math.cos(4*xa*Math.PI);M+=Fa[Ia]=1E-9>Math.abs(Ma)?Qa/Math.PI:xa*Math.sin(na*Qa*Ma)/(Math.PI*na*Ma)}for(N=0;N<=na;N++)ca.blackfilt[ia][N]/=M}ca.fill_buffer_resample_init=1}M=ca.inbuf_old[la];for(R=0;R<U;R++){N=R*ca.resample_ratio;ia=0|Math.floor(N-ca.itime[la]);if(na+ia-na/2>=aa)break;za=N-ca.itime[la]-(ia+na%2*.5);za=0|Math.floor(2*za*sa+sa+.5);for(N=Fa=0;N<=na;++N)Ia=0|N+ia-na/2,Fa+=(0>Ia?M[ra+Ia]:W[X+Ia])*ca.blackfilt[za][N];V[T+R]=Fa}ha.num_used=Math.min(aa,na+ia-na/2);ca.itime[la]+=ha.num_used-
R*ca.resample_ratio;if(ha.num_used>=ra)for(N=0;N<ra;N++)M[N]=W[X+ha.num_used+N-ra];else{V=ra-ha.num_used;for(N=0;N<V;++N)M[N]=M[N+ha.num_used];for(ia=0;N<ra;++N,++ia)M[N]=W[X+ia]}J.n_out=R;D.n_in=G.num_used}else for(D.n_out=Math.min(A.framesize,E),D.n_in=D.n_out,A=0;A<D.n_out;++A)w[0][H.mf_size+A]=v[0][B+A],2==H.channels_out&&(w[1][H.mf_size+A]=v[1][B+A]);w=t.n_in;t=t.n_out;if(h.findReplayGain&&!h.decode_on_the_fly&&l.AnalyzeSamples(h.rgdata,y[0],h.mf_size,y[1],h.mf_size,t,h.channels_out)==Y.GAIN_ANALYSIS_ERROR)return-6;
p-=w;k+=w;h.mf_size+=t;1>h.mf_samples_to_encode&&(h.mf_samples_to_encode=c.ENCDELAY+c.POSTDELAY);h.mf_samples_to_encode+=t;if(h.mf_size>=g){w=r-x;0==r&&(w=0);t=f;w=e.enc.lame_encode_mp3_frame(t,y[0],y[1],q,n,w);t.frameNum++;t=w;if(0>t)return t;n+=t;x+=t;h.mf_size-=f.framesize;h.mf_samples_to_encode-=f.framesize;for(w=0;w<h.channels_out;w++)for(t=0;t<h.mf_size;t++)y[w][t]=y[w][t+f.framesize]}}return x}function a(){this.n_out=this.n_in=0}function m(){this.num_used=0}function z(a,b){return 0!=b?z(b,
a%b):a}var e=this;W.V9=410;W.V8=420;W.V7=430;W.V6=440;W.V5=450;W.V4=460;W.V3=470;W.V2=480;W.V1=490;W.V0=500;W.R3MIX=1E3;W.STANDARD=1001;W.EXTREME=1002;W.INSANE=1003;W.STANDARD_FAST=1004;W.EXTREME_FAST=1005;W.MEDIUM=1006;W.MEDIUM_FAST=1007;W.LAME_MAXMP3BUFFER=147456;var l,d,g,q,D,p=new Pb,r,t,J;this.enc=new c;this.setModules=function(a,b,c,f,e,k,m,n,u){l=a;d=b;g=c;q=f;D=e;r=k;t=n;J=u;this.enc.setModules(d,p,q,r)};this.lame_init=function(){var a=new zc;a.class_id=4294479419;var b=a.internal_flags=new da;
a.mode=la.NOT_SET;a.original=1;a.in_samplerate=44100;a.num_channels=2;a.num_samples=-1;a.bWriteVbrTag=!0;a.quality=-1;a.short_blocks=null;b.subblock_gain=-1;a.lowpassfreq=0;a.highpassfreq=0;a.lowpasswidth=-1;a.highpasswidth=-1;a.VBR=G.vbr_off;a.VBR_q=4;a.ATHcurve=-1;a.VBR_mean_bitrate_kbps=128;a.VBR_min_bitrate_kbps=0;a.VBR_max_bitrate_kbps=0;a.VBR_hard_min=0;b.VBR_min_bitrate=1;b.VBR_max_bitrate=13;a.quant_comp=-1;a.quant_comp_short=-1;a.msfix=-1;b.resample_ratio=1;b.OldValue[0]=180;b.OldValue[1]=
180;b.CurrentStep[0]=4;b.CurrentStep[1]=4;b.masking_lower=1;b.nsPsy.attackthre=-1;b.nsPsy.attackthre_s=-1;a.scale=-1;a.athaa_type=-1;a.ATHtype=-1;a.athaa_loudapprox=-1;a.athaa_sensitivity=0;a.useTemporal=null;a.interChRatio=-1;b.mf_samples_to_encode=c.ENCDELAY+c.POSTDELAY;a.encoder_padding=0;b.mf_size=c.ENCDELAY-c.MDCTDELAY;a.findReplayGain=!1;a.decode_on_the_fly=!1;b.decode_on_the_fly=!1;b.findReplayGain=!1;b.findPeakSample=!1;b.RadioGain=0;b.AudiophileGain=0;b.noclipGainChange=0;b.noclipScale=-1;
a.preset=0;a.write_id3tag_automatic=!0;a.lame_allocated_gfp=1;return a};this.nearestBitrateFullIndex=function(a){var b=[8,16,24,32,40,48,56,64,80,96,112,128,160,192,224,256,320];var d=b[16];var c=16;var f=b[16];var e=16;for(var h=0;16>h;h++)if(Math.max(a,b[h+1])!=a){d=b[h+1];c=h+1;f=b[h];e=h;break}return d-a>a-f?e:c};this.lame_init_params=function(a){var b=a.internal_flags;b.Class_ID=0;null==b.ATH&&(b.ATH=new Cc);null==b.PSY&&(b.PSY=new u);null==b.rgdata&&(b.rgdata=new Ac);b.channels_in=a.num_channels;
1==b.channels_in&&(a.mode=la.MONO);b.channels_out=a.mode==la.MONO?1:2;b.mode_ext=c.MPG_MD_MS_LR;a.mode==la.MONO&&(a.force_ms=!1);a.VBR==G.vbr_off&&128!=a.VBR_mean_bitrate_kbps&&0==a.brate&&(a.brate=a.VBR_mean_bitrate_kbps);a.VBR!=G.vbr_off&&a.VBR!=G.vbr_mtrh&&a.VBR!=G.vbr_mt&&(a.free_format=!1);a.VBR==G.vbr_off&&0==a.brate&&qa.EQ(a.compression_ratio,0)&&(a.compression_ratio=11.025);a.VBR==G.vbr_off&&0<a.compression_ratio&&(0==a.out_samplerate&&(a.out_samplerate=map2MP3Frequency(int(.97*a.in_samplerate))),
a.brate=0|16*a.out_samplerate*b.channels_out/(1E3*a.compression_ratio),b.samplerate_index=E(a.out_samplerate,a),a.free_format||(a.brate=B(a.brate,a.version,a.out_samplerate)));0!=a.out_samplerate&&(16E3>a.out_samplerate?(a.VBR_mean_bitrate_kbps=Math.max(a.VBR_mean_bitrate_kbps,8),a.VBR_mean_bitrate_kbps=Math.min(a.VBR_mean_bitrate_kbps,64)):32E3>a.out_samplerate?(a.VBR_mean_bitrate_kbps=Math.max(a.VBR_mean_bitrate_kbps,8),a.VBR_mean_bitrate_kbps=Math.min(a.VBR_mean_bitrate_kbps,160)):(a.VBR_mean_bitrate_kbps=
Math.max(a.VBR_mean_bitrate_kbps,32),a.VBR_mean_bitrate_kbps=Math.min(a.VBR_mean_bitrate_kbps,320)));if(0==a.lowpassfreq){switch(a.VBR){case G.vbr_off:var e=new k;f(e,a.brate);e=e.lowerlimit;break;case G.vbr_abr:e=new k;f(e,a.VBR_mean_bitrate_kbps);e=e.lowerlimit;break;case G.vbr_rh:var h=[19500,19E3,18600,18E3,17500,16E3,15600,14900,12500,1E4,3950];if(0<=a.VBR_q&&9>=a.VBR_q){e=h[a.VBR_q];h=h[a.VBR_q+1];var m=a.VBR_q_frac;e=linear_int(e,h,m)}else e=19500;break;default:h=[19500,19E3,18500,18E3,17500,
16500,15500,14500,12500,9500,3950],0<=a.VBR_q&&9>=a.VBR_q?(e=h[a.VBR_q],h=h[a.VBR_q+1],m=a.VBR_q_frac,e=linear_int(e,h,m)):e=19500}a.mode!=la.MONO||a.VBR!=G.vbr_off&&a.VBR!=G.vbr_abr||(e*=1.5);a.lowpassfreq=e|0}0==a.out_samplerate&&(2*a.lowpassfreq>a.in_samplerate&&(a.lowpassfreq=a.in_samplerate/2),e=a.lowpassfreq|0,h=a.in_samplerate,m=44100,48E3<=h?m=48E3:44100<=h?m=44100:32E3<=h?m=32E3:24E3<=h?m=24E3:22050<=h?m=22050:16E3<=h?m=16E3:12E3<=h?m=12E3:11025<=h?m=11025:8E3<=h&&(m=8E3),-1==e?e=m:(15960>=
e&&(m=44100),15250>=e&&(m=32E3),11220>=e&&(m=24E3),9970>=e&&(m=22050),7230>=e&&(m=16E3),5420>=e&&(m=12E3),4510>=e&&(m=11025),3970>=e&&(m=8E3),e=h<m?44100<h?48E3:32E3<h?44100:24E3<h?32E3:22050<h?24E3:16E3<h?22050:12E3<h?16E3:11025<h?12E3:8E3<h?11025:8E3:m),a.out_samplerate=e);a.lowpassfreq=Math.min(20500,a.lowpassfreq);a.lowpassfreq=Math.min(a.out_samplerate/2,a.lowpassfreq);a.VBR==G.vbr_off&&(a.compression_ratio=16*a.out_samplerate*b.channels_out/(1E3*a.brate));a.VBR==G.vbr_abr&&(a.compression_ratio=
16*a.out_samplerate*b.channels_out/(1E3*a.VBR_mean_bitrate_kbps));a.bWriteVbrTag||(a.findReplayGain=!1,a.decode_on_the_fly=!1,b.findPeakSample=!1);b.findReplayGain=a.findReplayGain;b.decode_on_the_fly=a.decode_on_the_fly;b.decode_on_the_fly&&(b.findPeakSample=!0);if(b.findReplayGain&&l.InitGainAnalysis(b.rgdata,a.out_samplerate)==Y.INIT_GAIN_ANALYSIS_ERROR)return a.internal_flags=null,-6;b.decode_on_the_fly&&!a.decode_only&&(null!=b.hip&&J.hip_decode_exit(b.hip),b.hip=J.hip_decode_init());b.mode_gr=
24E3>=a.out_samplerate?1:2;a.framesize=576*b.mode_gr;a.encoder_delay=c.ENCDELAY;b.resample_ratio=a.in_samplerate/a.out_samplerate;switch(a.VBR){case G.vbr_mt:case G.vbr_rh:case G.vbr_mtrh:a.compression_ratio=[5.7,6.5,7.3,8.2,10,11.9,13,14,15,16.5][a.VBR_q];break;case G.vbr_abr:a.compression_ratio=16*a.out_samplerate*b.channels_out/(1E3*a.VBR_mean_bitrate_kbps);break;default:a.compression_ratio=16*a.out_samplerate*b.channels_out/(1E3*a.brate)}a.mode==la.NOT_SET&&(a.mode=la.JOINT_STEREO);0<a.highpassfreq?
(b.highpass1=2*a.highpassfreq,b.highpass2=0<=a.highpasswidth?2*(a.highpassfreq+a.highpasswidth):2*a.highpassfreq,b.highpass1/=a.out_samplerate,b.highpass2/=a.out_samplerate):(b.highpass1=0,b.highpass2=0);0<a.lowpassfreq?(b.lowpass2=2*a.lowpassfreq,0<=a.lowpasswidth?(b.lowpass1=2*(a.lowpassfreq-a.lowpasswidth),0>b.lowpass1&&(b.lowpass1=0)):b.lowpass1=2*a.lowpassfreq,b.lowpass1/=a.out_samplerate,b.lowpass2/=a.out_samplerate):(b.lowpass1=0,b.lowpass2=0);e=a.internal_flags;var n=32,v=-1;if(0<e.lowpass1){var z=
999;for(h=0;31>=h;h++)m=h/31,m>=e.lowpass2&&(n=Math.min(n,h)),e.lowpass1<m&&m<e.lowpass2&&(z=Math.min(z,h));e.lowpass1=999==z?(n-.75)/31:(z-.75)/31;e.lowpass2=n/31}0<e.highpass2&&e.highpass2<.75/31*.9&&(e.highpass1=0,e.highpass2=0,T.err.println("Warning: highpass filter disabled.  highpass frequency too small\n"));if(0<e.highpass2){n=-1;for(h=0;31>=h;h++)m=h/31,m<=e.highpass1&&(v=Math.max(v,h)),e.highpass1<m&&m<e.highpass2&&(n=Math.max(n,h));e.highpass1=v/31;e.highpass2=-1==n?(v+.75)/31:(n+.75)/31}for(h=
0;32>h;h++)m=h/31,v=e.highpass2>e.highpass1?V((e.highpass2-m)/(e.highpass2-e.highpass1+1E-20)):1,m=e.lowpass2>e.lowpass1?V((m-e.lowpass1)/(e.lowpass2-e.lowpass1+1E-20)):1,e.amp_filter[h]=v*m;b.samplerate_index=E(a.out_samplerate,a);if(0>b.samplerate_index)return a.internal_flags=null,-1;if(a.VBR==G.vbr_off)if(a.free_format)b.bitrate_index=0;else{if(a.brate=B(a.brate,a.version,a.out_samplerate),b.bitrate_index=U(a.brate,a.version,a.out_samplerate),0>=b.bitrate_index)return a.internal_flags=null,-1}else b.bitrate_index=
1;a.analysis&&(a.bWriteVbrTag=!1);null!=b.pinfo&&(a.bWriteVbrTag=!1);d.init_bit_stream_w(b);e=b.samplerate_index+3*a.version+6*(16E3>a.out_samplerate?1:0);for(h=0;h<c.SBMAX_l+1;h++)b.scalefac_band.l[h]=q.sfBandIndex[e].l[h];for(h=0;h<c.PSFB21+1;h++)m=(b.scalefac_band.l[22]-b.scalefac_band.l[21])/c.PSFB21,m=b.scalefac_band.l[21]+h*m,b.scalefac_band.psfb21[h]=m;b.scalefac_band.psfb21[c.PSFB21]=576;for(h=0;h<c.SBMAX_s+1;h++)b.scalefac_band.s[h]=q.sfBandIndex[e].s[h];for(h=0;h<c.PSFB12+1;h++)m=(b.scalefac_band.s[13]-
b.scalefac_band.s[12])/c.PSFB12,m=b.scalefac_band.s[12]+h*m,b.scalefac_band.psfb12[h]=m;b.scalefac_band.psfb12[c.PSFB12]=192;b.sideinfo_len=1==a.version?1==b.channels_out?21:36:1==b.channels_out?13:21;a.error_protection&&(b.sideinfo_len+=2);e=a.internal_flags;a.frameNum=0;a.write_id3tag_automatic&&t.id3tag_write_v2(a);e.bitrate_stereoMode_Hist=Ia([16,5]);e.bitrate_blockType_Hist=Ia([16,6]);e.PeakSample=0;a.bWriteVbrTag&&r.InitVbrTag(a);b.Class_ID=4294479419;for(e=0;19>e;e++)b.nsPsy.pefirbuf[e]=700*
b.mode_gr*b.channels_out;-1==a.ATHtype&&(a.ATHtype=4);switch(a.VBR){case G.vbr_mt:a.VBR=G.vbr_mtrh;case G.vbr_mtrh:null==a.useTemporal&&(a.useTemporal=!1);g.apply_preset(a,500-10*a.VBR_q,0);0>a.quality&&(a.quality=LAME_DEFAULT_QUALITY);5>a.quality&&(a.quality=0);5<a.quality&&(a.quality=5);b.PSY.mask_adjust=a.maskingadjust;b.PSY.mask_adjust_short=a.maskingadjust_short;b.sfb21_extra=a.experimentalY?!1:44E3<a.out_samplerate;b.iteration_loop=new VBRNewIterationLoop(D);break;case G.vbr_rh:g.apply_preset(a,
500-10*a.VBR_q,0);b.PSY.mask_adjust=a.maskingadjust;b.PSY.mask_adjust_short=a.maskingadjust_short;b.sfb21_extra=a.experimentalY?!1:44E3<a.out_samplerate;6<a.quality&&(a.quality=6);0>a.quality&&(a.quality=LAME_DEFAULT_QUALITY);b.iteration_loop=new VBROldIterationLoop(D);break;default:b.sfb21_extra=!1,0>a.quality&&(a.quality=LAME_DEFAULT_QUALITY),e=a.VBR,e==G.vbr_off&&(a.VBR_mean_bitrate_kbps=a.brate),g.apply_preset(a,a.VBR_mean_bitrate_kbps,0),a.VBR=e,b.PSY.mask_adjust=a.maskingadjust,b.PSY.mask_adjust_short=
a.maskingadjust_short,b.iteration_loop=e==G.vbr_off?new Bc(D):new ABRIterationLoop(D)}if(a.VBR!=G.vbr_off){b.VBR_min_bitrate=1;b.VBR_max_bitrate=14;16E3>a.out_samplerate&&(b.VBR_max_bitrate=8);if(0!=a.VBR_min_bitrate_kbps&&(a.VBR_min_bitrate_kbps=B(a.VBR_min_bitrate_kbps,a.version,a.out_samplerate),b.VBR_min_bitrate=U(a.VBR_min_bitrate_kbps,a.version,a.out_samplerate),0>b.VBR_min_bitrate)||0!=a.VBR_max_bitrate_kbps&&(a.VBR_max_bitrate_kbps=B(a.VBR_max_bitrate_kbps,a.version,a.out_samplerate),b.VBR_max_bitrate=
U(a.VBR_max_bitrate_kbps,a.version,a.out_samplerate),0>b.VBR_max_bitrate))return-1;a.VBR_min_bitrate_kbps=w.bitrate_table[a.version][b.VBR_min_bitrate];a.VBR_max_bitrate_kbps=w.bitrate_table[a.version][b.VBR_max_bitrate];a.VBR_mean_bitrate_kbps=Math.min(w.bitrate_table[a.version][b.VBR_max_bitrate],a.VBR_mean_bitrate_kbps);a.VBR_mean_bitrate_kbps=Math.max(w.bitrate_table[a.version][b.VBR_min_bitrate],a.VBR_mean_bitrate_kbps)}a.tune&&(b.PSY.mask_adjust+=a.tune_value_a,b.PSY.mask_adjust_short+=a.tune_value_a);
e=a.internal_flags;switch(a.quality){default:case 9:e.psymodel=0;e.noise_shaping=0;e.noise_shaping_amp=0;e.noise_shaping_stop=0;e.use_best_huffman=0;e.full_outer_loop=0;break;case 8:a.quality=7;case 7:e.psymodel=1;e.noise_shaping=0;e.noise_shaping_amp=0;e.noise_shaping_stop=0;e.use_best_huffman=0;e.full_outer_loop=0;break;case 6:e.psymodel=1;0==e.noise_shaping&&(e.noise_shaping=1);e.noise_shaping_amp=0;e.noise_shaping_stop=0;-1==e.subblock_gain&&(e.subblock_gain=1);e.use_best_huffman=0;e.full_outer_loop=
0;break;case 5:e.psymodel=1;0==e.noise_shaping&&(e.noise_shaping=1);e.noise_shaping_amp=0;e.noise_shaping_stop=0;-1==e.subblock_gain&&(e.subblock_gain=1);e.use_best_huffman=0;e.full_outer_loop=0;break;case 4:e.psymodel=1;0==e.noise_shaping&&(e.noise_shaping=1);e.noise_shaping_amp=0;e.noise_shaping_stop=0;-1==e.subblock_gain&&(e.subblock_gain=1);e.use_best_huffman=1;e.full_outer_loop=0;break;case 3:e.psymodel=1;0==e.noise_shaping&&(e.noise_shaping=1);e.noise_shaping_amp=1;e.noise_shaping_stop=1;-1==
e.subblock_gain&&(e.subblock_gain=1);e.use_best_huffman=1;e.full_outer_loop=0;break;case 2:e.psymodel=1;0==e.noise_shaping&&(e.noise_shaping=1);0==e.substep_shaping&&(e.substep_shaping=2);e.noise_shaping_amp=1;e.noise_shaping_stop=1;-1==e.subblock_gain&&(e.subblock_gain=1);e.use_best_huffman=1;e.full_outer_loop=0;break;case 1:e.psymodel=1;0==e.noise_shaping&&(e.noise_shaping=1);0==e.substep_shaping&&(e.substep_shaping=2);e.noise_shaping_amp=2;e.noise_shaping_stop=1;-1==e.subblock_gain&&(e.subblock_gain=
1);e.use_best_huffman=1;e.full_outer_loop=0;break;case 0:e.psymodel=1,0==e.noise_shaping&&(e.noise_shaping=1),0==e.substep_shaping&&(e.substep_shaping=2),e.noise_shaping_amp=2,e.noise_shaping_stop=1,-1==e.subblock_gain&&(e.subblock_gain=1),e.use_best_huffman=1,e.full_outer_loop=0}b.ATH.useAdjust=0>a.athaa_type?3:a.athaa_type;b.ATH.aaSensitivityP=Math.pow(10,a.athaa_sensitivity/-10);null==a.short_blocks&&(a.short_blocks=ra.short_block_allowed);a.short_blocks!=ra.short_block_allowed||a.mode!=la.JOINT_STEREO&&
a.mode!=la.STEREO||(a.short_blocks=ra.short_block_coupled);0>a.quant_comp&&(a.quant_comp=1);0>a.quant_comp_short&&(a.quant_comp_short=0);0>a.msfix&&(a.msfix=0);a.exp_nspsytune|=1;0>a.internal_flags.nsPsy.attackthre&&(a.internal_flags.nsPsy.attackthre=Pb.NSATTACKTHRE);0>a.internal_flags.nsPsy.attackthre_s&&(a.internal_flags.nsPsy.attackthre_s=Pb.NSATTACKTHRE_S);0>a.scale&&(a.scale=1);0>a.ATHtype&&(a.ATHtype=4);0>a.ATHcurve&&(a.ATHcurve=4);0>a.athaa_loudapprox&&(a.athaa_loudapprox=2);0>a.interChRatio&&
(a.interChRatio=0);null==a.useTemporal&&(a.useTemporal=!0);b.slot_lag=b.frac_SpF=0;a.VBR==G.vbr_off&&(b.slot_lag=b.frac_SpF=72E3*(a.version+1)*a.brate%a.out_samplerate|0);q.iteration_init(a);p.psymodel_init(a);return 0};this.lame_encode_flush=function(a,e,f,g){var k=a.internal_flags,l=dc([2,1152]),h=0,m=k.mf_samples_to_encode-c.POSTDELAY,p=b(a);if(1>k.mf_samples_to_encode)return 0;var n=0;a.in_samplerate!=a.out_samplerate&&(m+=16*a.out_samplerate/a.in_samplerate);var q=a.framesize-m%a.framesize;576>
q&&(q+=a.framesize);a.encoder_padding=q;for(q=(m+q)/a.framesize;0<q&&0<=h;){var r=p-k.mf_size;m=a.frameNum;r*=a.in_samplerate;r/=a.out_samplerate;1152<r&&(r=1152);1>r&&(r=1);h=g-n;0==g&&(h=0);h=this.lame_encode_buffer(a,l[0],l[1],r,e,f,h);f+=h;n+=h;q-=m!=a.frameNum?1:0}k.mf_samples_to_encode=0;if(0>h)return h;h=g-n;0==g&&(h=0);d.flush_bitstream(a);h=d.copy_buffer(k,e,f,h,1);if(0>h)return h;f+=h;n+=h;h=g-n;0==g&&(h=0);if(a.write_id3tag_automatic){t.id3tag_write_v1(a);h=d.copy_buffer(k,e,f,h,0);if(0>
h)return h;n+=h}return n};this.lame_encode_buffer=function(a,b,d,c,e,f,g){var h=a.internal_flags,k=[null,null];if(4294479419!=h.Class_ID)return-3;if(0==c)return 0;if(null==h.in_buffer_0||h.in_buffer_nsamples<c)h.in_buffer_0=K(c),h.in_buffer_1=K(c),h.in_buffer_nsamples=c;k[0]=h.in_buffer_0;k[1]=h.in_buffer_1;for(var l=0;l<c;l++)k[0][l]=b[l],1<h.channels_in&&(k[1][l]=d[l]);return v(a,k[0],k[1],c,e,f,g)}}function Kc(){this.setModules=function(c,k){}}function Lc(){this.setModules=function(c,k,n){}}function Mc(){}
function Nc(){this.setModules=function(c,k){}}function Fa(){this.sampleRate=this.channels=this.dataLen=this.dataOffset=0}function cc(c){return c.charCodeAt(0)<<24|c.charCodeAt(1)<<16|c.charCodeAt(2)<<8|c.charCodeAt(3)}var na={fill:function(c,k,n,w){if(2==arguments.length)for(var u=0;u<c.length;u++)c[u]=arguments[1];else for(u=k;u<n;u++)c[u]=w}},T={arraycopy:function(c,k,n,w,E){for(E=k+E;k<E;)n[w++]=c[k++]}},aa={SQRT2:1.4142135623730951,FAST_LOG10:function(c){return Math.log10(c)},FAST_LOG10_X:function(c,
k){return Math.log10(c)*k}};ra.short_block_allowed=new ra(0);ra.short_block_coupled=new ra(1);ra.short_block_dispensed=new ra(2);ra.short_block_forced=new ra(3);var Ma={MAX_VALUE:3.4028235E38};G.vbr_off=new G(0);G.vbr_mt=new G(1);G.vbr_rh=new G(2);G.vbr_abr=new G(3);G.vbr_mtrh=new G(4);G.vbr_default=G.vbr_mtrh;la.STEREO=new la(0);la.JOINT_STEREO=new la(1);la.DUAL_CHANNEL=new la(2);la.MONO=new la(3);la.NOT_SET=new la(4);Y.STEPS_per_dB=100;Y.MAX_dB=120;Y.GAIN_NOT_ENOUGH_SAMPLES=-24601;Y.GAIN_ANALYSIS_ERROR=
0;Y.GAIN_ANALYSIS_OK=1;Y.INIT_GAIN_ANALYSIS_ERROR=0;Y.INIT_GAIN_ANALYSIS_OK=1;Y.YULE_ORDER=10;Y.MAX_ORDER=Y.YULE_ORDER;Y.MAX_SAMP_FREQ=48E3;Y.RMS_WINDOW_TIME_NUMERATOR=1;Y.RMS_WINDOW_TIME_DENOMINATOR=20;Y.MAX_SAMPLES_PER_WINDOW=Y.MAX_SAMP_FREQ*Y.RMS_WINDOW_TIME_NUMERATOR/Y.RMS_WINDOW_TIME_DENOMINATOR+1;qa.EQ=function(c,k){return Math.abs(c)>Math.abs(k)?Math.abs(c-k)<=1E-6*Math.abs(c):Math.abs(c-k)<=1E-6*Math.abs(k)};qa.NEQ=function(c,k){return!qa.EQ(c,k)};zb.NUMTOCENTRIES=100;zb.MAXFRAMESIZE=2880;
var w={t1HB:[1,1,1,0],t2HB:[1,2,1,3,1,1,3,2,0],t3HB:[3,2,1,1,1,1,3,2,0],t5HB:[1,2,6,5,3,1,4,4,7,5,7,1,6,1,1,0],t6HB:[7,3,5,1,6,2,3,2,5,4,4,1,3,3,2,0],t7HB:[1,2,10,19,16,10,3,3,7,10,5,3,11,4,13,17,8,4,12,11,18,15,11,2,7,6,9,14,3,1,6,4,5,3,2,0],t8HB:[3,4,6,18,12,5,5,1,2,16,9,3,7,3,5,14,7,3,19,17,15,13,10,4,13,5,8,11,5,1,12,4,4,1,1,0],t9HB:[7,5,9,14,15,7,6,4,5,5,6,7,7,6,8,8,8,5,15,6,9,10,5,1,11,7,9,6,4,1,14,4,6,2,6,0],t10HB:[1,2,10,23,35,30,12,17,3,3,8,12,18,21,12,7,11,9,15,21,32,40,19,6,14,13,22,34,
46,23,18,7,20,19,33,47,27,22,9,3,31,22,41,26,21,20,5,3,14,13,10,11,16,6,5,1,9,8,7,8,4,4,2,0],t11HB:[3,4,10,24,34,33,21,15,5,3,4,10,32,17,11,10,11,7,13,18,30,31,20,5,25,11,19,59,27,18,12,5,35,33,31,58,30,16,7,5,28,26,32,19,17,15,8,14,14,12,9,13,14,9,4,1,11,4,6,6,6,3,2,0],t12HB:[9,6,16,33,41,39,38,26,7,5,6,9,23,16,26,11,17,7,11,14,21,30,10,7,17,10,15,12,18,28,14,5,32,13,22,19,18,16,9,5,40,17,31,29,17,13,4,2,27,12,11,15,10,7,4,1,27,12,8,12,6,3,1,0],t13HB:[1,5,14,21,34,51,46,71,42,52,68,52,67,44,43,19,
3,4,12,19,31,26,44,33,31,24,32,24,31,35,22,14,15,13,23,36,59,49,77,65,29,40,30,40,27,33,42,16,22,20,37,61,56,79,73,64,43,76,56,37,26,31,25,14,35,16,60,57,97,75,114,91,54,73,55,41,48,53,23,24,58,27,50,96,76,70,93,84,77,58,79,29,74,49,41,17,47,45,78,74,115,94,90,79,69,83,71,50,59,38,36,15,72,34,56,95,92,85,91,90,86,73,77,65,51,44,43,42,43,20,30,44,55,78,72,87,78,61,46,54,37,30,20,16,53,25,41,37,44,59,54,81,66,76,57,54,37,18,39,11,35,33,31,57,42,82,72,80,47,58,55,21,22,26,38,22,53,25,23,38,70,60,51,
36,55,26,34,23,27,14,9,7,34,32,28,39,49,75,30,52,48,40,52,28,18,17,9,5,45,21,34,64,56,50,49,45,31,19,12,15,10,7,6,3,48,23,20,39,36,35,53,21,16,23,13,10,6,1,4,2,16,15,17,27,25,20,29,11,17,12,16,8,1,1,0,1],t15HB:[7,12,18,53,47,76,124,108,89,123,108,119,107,81,122,63,13,5,16,27,46,36,61,51,42,70,52,83,65,41,59,36,19,17,15,24,41,34,59,48,40,64,50,78,62,80,56,33,29,28,25,43,39,63,55,93,76,59,93,72,54,75,50,29,52,22,42,40,67,57,95,79,72,57,89,69,49,66,46,27,77,37,35,66,58,52,91,74,62,48,79,63,90,62,40,
38,125,32,60,56,50,92,78,65,55,87,71,51,73,51,70,30,109,53,49,94,88,75,66,122,91,73,56,42,64,44,21,25,90,43,41,77,73,63,56,92,77,66,47,67,48,53,36,20,71,34,67,60,58,49,88,76,67,106,71,54,38,39,23,15,109,53,51,47,90,82,58,57,48,72,57,41,23,27,62,9,86,42,40,37,70,64,52,43,70,55,42,25,29,18,11,11,118,68,30,55,50,46,74,65,49,39,24,16,22,13,14,7,91,44,39,38,34,63,52,45,31,52,28,19,14,8,9,3,123,60,58,53,47,43,32,22,37,24,17,12,15,10,2,1,71,37,34,30,28,20,17,26,21,16,10,6,8,6,2,0],t16HB:[1,5,14,44,74,63,
110,93,172,149,138,242,225,195,376,17,3,4,12,20,35,62,53,47,83,75,68,119,201,107,207,9,15,13,23,38,67,58,103,90,161,72,127,117,110,209,206,16,45,21,39,69,64,114,99,87,158,140,252,212,199,387,365,26,75,36,68,65,115,101,179,164,155,264,246,226,395,382,362,9,66,30,59,56,102,185,173,265,142,253,232,400,388,378,445,16,111,54,52,100,184,178,160,133,257,244,228,217,385,366,715,10,98,48,91,88,165,157,148,261,248,407,397,372,380,889,884,8,85,84,81,159,156,143,260,249,427,401,392,383,727,713,708,7,154,76,73,
141,131,256,245,426,406,394,384,735,359,710,352,11,139,129,67,125,247,233,229,219,393,743,737,720,885,882,439,4,243,120,118,115,227,223,396,746,742,736,721,712,706,223,436,6,202,224,222,218,216,389,386,381,364,888,443,707,440,437,1728,4,747,211,210,208,370,379,734,723,714,1735,883,877,876,3459,865,2,377,369,102,187,726,722,358,711,709,866,1734,871,3458,870,434,0,12,10,7,11,10,17,11,9,13,12,10,7,5,3,1,3],t24HB:[15,13,46,80,146,262,248,434,426,669,653,649,621,517,1032,88,14,12,21,38,71,130,122,216,
209,198,327,345,319,297,279,42,47,22,41,74,68,128,120,221,207,194,182,340,315,295,541,18,81,39,75,70,134,125,116,220,204,190,178,325,311,293,271,16,147,72,69,135,127,118,112,210,200,188,352,323,306,285,540,14,263,66,129,126,119,114,214,202,192,180,341,317,301,281,262,12,249,123,121,117,113,215,206,195,185,347,330,308,291,272,520,10,435,115,111,109,211,203,196,187,353,332,313,298,283,531,381,17,427,212,208,205,201,193,186,177,169,320,303,286,268,514,377,16,335,199,197,191,189,181,174,333,321,305,289,
275,521,379,371,11,668,184,183,179,175,344,331,314,304,290,277,530,383,373,366,10,652,346,171,168,164,318,309,299,287,276,263,513,375,368,362,6,648,322,316,312,307,302,292,284,269,261,512,376,370,364,359,4,620,300,296,294,288,282,273,266,515,380,374,369,365,361,357,2,1033,280,278,274,267,264,259,382,378,372,367,363,360,358,356,0,43,20,19,17,15,13,11,9,7,6,4,7,5,3,1,3],t32HB:[1,10,8,20,12,20,16,32,14,12,24,0,28,16,24,16],t33HB:[15,28,26,48,22,40,36,64,14,24,20,32,12,16,8,0],t1l:[1,4,3,5],t2l:[1,4,
7,4,5,7,6,7,8],t3l:[2,3,7,4,4,7,6,7,8],t5l:[1,4,7,8,4,5,8,9,7,8,9,10,8,8,9,10],t6l:[3,4,6,8,4,4,6,7,5,6,7,8,7,7,8,9],t7l:[1,4,7,9,9,10,4,6,8,9,9,10,7,7,9,10,10,11,8,9,10,11,11,11,8,9,10,11,11,12,9,10,11,12,12,12],t8l:[2,4,7,9,9,10,4,4,6,10,10,10,7,6,8,10,10,11,9,10,10,11,11,12,9,9,10,11,12,12,10,10,11,11,13,13],t9l:[3,4,6,7,9,10,4,5,6,7,8,10,5,6,7,8,9,10,7,7,8,9,9,10,8,8,9,9,10,11,9,9,10,10,11,11],t10l:[1,4,7,9,10,10,10,11,4,6,8,9,10,11,10,10,7,8,9,10,11,12,11,11,8,9,10,11,12,12,11,12,9,10,11,12,
12,12,12,12,10,11,12,12,13,13,12,13,9,10,11,12,12,12,13,13,10,10,11,12,12,13,13,13],t11l:[2,4,6,8,9,10,9,10,4,5,6,8,10,10,9,10,6,7,8,9,10,11,10,10,8,8,9,11,10,12,10,11,9,10,10,11,11,12,11,12,9,10,11,12,12,13,12,13,9,9,9,10,11,12,12,12,9,9,10,11,12,12,12,12],t12l:[4,4,6,8,9,10,10,10,4,5,6,7,9,9,10,10,6,6,7,8,9,10,9,10,7,7,8,8,9,10,10,10,8,8,9,9,10,10,10,11,9,9,10,10,10,11,10,11,9,9,9,10,10,11,11,12,10,10,10,11,11,11,11,12],t13l:[1,5,7,8,9,10,10,11,10,11,12,12,13,13,14,14,4,6,8,9,10,10,11,11,11,11,
12,12,13,14,14,14,7,8,9,10,11,11,12,12,11,12,12,13,13,14,15,15,8,9,10,11,11,12,12,12,12,13,13,13,13,14,15,15,9,9,11,11,12,12,13,13,12,13,13,14,14,15,15,16,10,10,11,12,12,12,13,13,13,13,14,13,15,15,16,16,10,11,12,12,13,13,13,13,13,14,14,14,15,15,16,16,11,11,12,13,13,13,14,14,14,14,15,15,15,16,18,18,10,10,11,12,12,13,13,14,14,14,14,15,15,16,17,17,11,11,12,12,13,13,13,15,14,15,15,16,16,16,18,17,11,12,12,13,13,14,14,15,14,15,16,15,16,17,18,19,12,12,12,13,14,14,14,14,15,15,15,16,17,17,17,18,12,13,13,14,
14,15,14,15,16,16,17,17,17,18,18,18,13,13,14,15,15,15,16,16,16,16,16,17,18,17,18,18,14,14,14,15,15,15,17,16,16,19,17,17,17,19,18,18,13,14,15,16,16,16,17,16,17,17,18,18,21,20,21,18],t15l:[3,5,6,8,8,9,10,10,10,11,11,12,12,12,13,14,5,5,7,8,9,9,10,10,10,11,11,12,12,12,13,13,6,7,7,8,9,9,10,10,10,11,11,12,12,13,13,13,7,8,8,9,9,10,10,11,11,11,12,12,12,13,13,13,8,8,9,9,10,10,11,11,11,11,12,12,12,13,13,13,9,9,9,10,10,10,11,11,11,11,12,12,13,13,13,14,10,9,10,10,10,11,11,11,11,12,12,12,13,13,14,14,10,10,10,
11,11,11,11,12,12,12,12,12,13,13,13,14,10,10,10,11,11,11,11,12,12,12,12,13,13,14,14,14,10,10,11,11,11,11,12,12,12,13,13,13,13,14,14,14,11,11,11,11,12,12,12,12,12,13,13,13,13,14,15,14,11,11,11,11,12,12,12,12,13,13,13,13,14,14,14,15,12,12,11,12,12,12,13,13,13,13,13,13,14,14,15,15,12,12,12,12,12,13,13,13,13,14,14,14,14,14,15,15,13,13,13,13,13,13,13,13,14,14,14,14,15,15,14,15,13,13,13,13,13,13,13,14,14,14,14,14,15,15,15,15],t16_5l:[1,5,7,9,10,10,11,11,12,12,12,13,13,13,14,11,4,6,8,9,10,11,11,11,12,12,
12,13,14,13,14,11,7,8,9,10,11,11,12,12,13,12,13,13,13,14,14,12,9,9,10,11,11,12,12,12,13,13,14,14,14,15,15,13,10,10,11,11,12,12,13,13,13,14,14,14,15,15,15,12,10,10,11,11,12,13,13,14,13,14,14,15,15,15,16,13,11,11,11,12,13,13,13,13,14,14,14,14,15,15,16,13,11,11,12,12,13,13,13,14,14,15,15,15,15,17,17,13,11,12,12,13,13,13,14,14,15,15,15,15,16,16,16,13,12,12,12,13,13,14,14,15,15,15,15,16,15,16,15,14,12,13,12,13,14,14,14,14,15,16,16,16,17,17,16,13,13,13,13,13,14,14,15,16,16,16,16,16,16,15,16,14,13,14,14,
14,14,15,15,15,15,17,16,16,16,16,18,14,15,14,14,14,15,15,16,16,16,18,17,17,17,19,17,14,14,15,13,14,16,16,15,16,16,17,18,17,19,17,16,14,11,11,11,12,12,13,13,13,14,14,14,14,14,14,14,12],t16l:[1,5,7,9,10,10,11,11,12,12,12,13,13,13,14,10,4,6,8,9,10,11,11,11,12,12,12,13,14,13,14,10,7,8,9,10,11,11,12,12,13,12,13,13,13,14,14,11,9,9,10,11,11,12,12,12,13,13,14,14,14,15,15,12,10,10,11,11,12,12,13,13,13,14,14,14,15,15,15,11,10,10,11,11,12,13,13,14,13,14,14,15,15,15,16,12,11,11,11,12,13,13,13,13,14,14,14,14,
15,15,16,12,11,11,12,12,13,13,13,14,14,15,15,15,15,17,17,12,11,12,12,13,13,13,14,14,15,15,15,15,16,16,16,12,12,12,12,13,13,14,14,15,15,15,15,16,15,16,15,13,12,13,12,13,14,14,14,14,15,16,16,16,17,17,16,12,13,13,13,13,14,14,15,16,16,16,16,16,16,15,16,13,13,14,14,14,14,15,15,15,15,17,16,16,16,16,18,13,15,14,14,14,15,15,16,16,16,18,17,17,17,19,17,13,14,15,13,14,16,16,15,16,16,17,18,17,19,17,16,13,10,10,10,11,11,12,12,12,13,13,13,13,13,13,13,10],t24l:[4,5,7,8,9,10,10,11,11,12,12,12,12,12,13,10,5,6,7,8,
9,10,10,11,11,11,12,12,12,12,12,10,7,7,8,9,9,10,10,11,11,11,11,12,12,12,13,9,8,8,9,9,10,10,10,11,11,11,11,12,12,12,12,9,9,9,9,10,10,10,10,11,11,11,12,12,12,12,13,9,10,9,10,10,10,10,11,11,11,11,12,12,12,12,12,9,10,10,10,10,10,11,11,11,11,12,12,12,12,12,13,9,11,10,10,10,11,11,11,11,12,12,12,12,12,13,13,10,11,11,11,11,11,11,11,11,11,12,12,12,12,13,13,10,11,11,11,11,11,11,11,12,12,12,12,12,13,13,13,10,12,11,11,11,11,12,12,12,12,12,12,13,13,13,13,10,12,12,11,11,11,12,12,12,12,12,12,13,13,13,13,10,12,12,
12,12,12,12,12,12,12,12,13,13,13,13,13,10,12,12,12,12,12,12,12,12,13,13,13,13,13,13,13,10,13,12,12,12,12,12,12,13,13,13,13,13,13,13,13,10,9,9,9,9,9,9,9,9,9,9,9,10,10,10,10,6],t32l:[1,5,5,7,5,8,7,9,5,7,7,9,7,9,9,10],t33l:[4,5,5,6,5,6,6,7,5,6,6,7,6,7,7,8]};w.ht=[new U(0,0,null,null),new U(2,0,w.t1HB,w.t1l),new U(3,0,w.t2HB,w.t2l),new U(3,0,w.t3HB,w.t3l),new U(0,0,null,null),new U(4,0,w.t5HB,w.t5l),new U(4,0,w.t6HB,w.t6l),new U(6,0,w.t7HB,w.t7l),new U(6,0,w.t8HB,w.t8l),new U(6,0,w.t9HB,w.t9l),new U(8,
0,w.t10HB,w.t10l),new U(8,0,w.t11HB,w.t11l),new U(8,0,w.t12HB,w.t12l),new U(16,0,w.t13HB,w.t13l),new U(0,0,null,w.t16_5l),new U(16,0,w.t15HB,w.t15l),new U(1,1,w.t16HB,w.t16l),new U(2,3,w.t16HB,w.t16l),new U(3,7,w.t16HB,w.t16l),new U(4,15,w.t16HB,w.t16l),new U(6,63,w.t16HB,w.t16l),new U(8,255,w.t16HB,w.t16l),new U(10,1023,w.t16HB,w.t16l),new U(13,8191,w.t16HB,w.t16l),new U(4,15,w.t24HB,w.t24l),new U(5,31,w.t24HB,w.t24l),new U(6,63,w.t24HB,w.t24l),new U(7,127,w.t24HB,w.t24l),new U(8,255,w.t24HB,w.t24l),
new U(9,511,w.t24HB,w.t24l),new U(11,2047,w.t24HB,w.t24l),new U(13,8191,w.t24HB,w.t24l),new U(0,0,w.t32HB,w.t32l),new U(0,0,w.t33HB,w.t33l)];w.largetbl=[65540,327685,458759,589832,655369,655370,720906,720907,786443,786444,786444,851980,851980,851980,917517,655370,262149,393222,524295,589832,655369,720906,720906,720907,786443,786443,786444,851980,917516,851980,917516,655370,458759,524295,589832,655369,720905,720906,786442,786443,851979,786443,851979,851980,851980,917516,917517,720905,589832,589832,
655369,720905,720906,786442,786442,786443,851979,851979,917515,917516,917516,983052,983052,786441,655369,655369,720905,720906,786442,786442,851978,851979,851979,917515,917516,917516,983052,983052,983053,720905,655370,655369,720906,720906,786442,851978,851979,917515,851979,917515,917516,983052,983052,983052,1048588,786441,720906,720906,720906,786442,851978,851979,851979,851979,917515,917516,917516,917516,983052,983052,1048589,786441,720907,720906,786442,786442,851979,851979,851979,917515,917516,983052,
983052,983052,983052,1114125,1114125,786442,720907,786443,786443,851979,851979,851979,917515,917515,983051,983052,983052,983052,1048588,1048589,1048589,786442,786443,786443,786443,851979,851979,917515,917515,983052,983052,983052,983052,1048588,983053,1048589,983053,851978,786444,851979,786443,851979,917515,917516,917516,917516,983052,1048588,1048588,1048589,1114125,1114125,1048589,786442,851980,851980,851979,851979,917515,917516,983052,1048588,1048588,1048588,1048588,1048589,1048589,983053,1048589,
851978,851980,917516,917516,917516,917516,983052,983052,983052,983052,1114124,1048589,1048589,1048589,1048589,1179661,851978,983052,917516,917516,917516,983052,983052,1048588,1048588,1048589,1179661,1114125,1114125,1114125,1245197,1114125,851978,917517,983052,851980,917516,1048588,1048588,983052,1048589,1048589,1114125,1179661,1114125,1245197,1114125,1048589,851978,655369,655369,655369,720905,720905,786441,786441,786441,851977,851977,851977,851978,851978,851978,851978,655366];w.table23=[65538,262147,
458759,262148,327684,458759,393222,458759,524296];w.table56=[65539,262148,458758,524296,262148,327684,524294,589831,458757,524294,589831,655368,524295,524295,589832,655369];w.bitrate_table=[[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160,-1],[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320,-1],[0,8,16,24,32,40,48,56,64,-1,-1,-1,-1,-1,-1,-1]];w.samplerate_table=[[22050,24E3,16E3,-1],[44100,48E3,32E3,-1],[11025,12E3,8E3,-1]];w.scfsi_band=[0,6,11,16,21];ia.Q_MAX=257;ia.Q_MAX2=116;ia.LARGE_BITS=1E5;
ia.IXMAX_VAL=8206;var sa={};sa.SFBMAX=3*c.SBMAX_s;c.ENCDELAY=576;c.POSTDELAY=1152;c.MDCTDELAY=48;c.FFTOFFSET=224+c.MDCTDELAY;c.DECDELAY=528;c.SBLIMIT=32;c.CBANDS=64;c.SBPSY_l=21;c.SBPSY_s=12;c.SBMAX_l=22;c.SBMAX_s=13;c.PSFB21=6;c.PSFB12=6;c.BLKSIZE=1024;c.HBLKSIZE=c.BLKSIZE/2+1;c.BLKSIZE_s=256;c.HBLKSIZE_s=c.BLKSIZE_s/2+1;c.NORM_TYPE=0;c.START_TYPE=1;c.SHORT_TYPE=2;c.STOP_TYPE=3;c.MPG_MD_LR_LR=0;c.MPG_MD_LR_I=1;c.MPG_MD_MS_LR=2;c.MPG_MD_MS_I=3;c.fircoef=[-.1039435,-.1892065,-.0432472*5,-.155915,3.898045E-17,
.0467745*5,.50455,.756825,.187098*5];da.MFSIZE=3456+c.ENCDELAY-c.MDCTDELAY;da.MAX_HEADER_BUF=256;da.MAX_BITS_PER_CHANNEL=4095;da.MAX_BITS_PER_GRANULE=7680;da.BPC=320;Fa.RIFF=cc("RIFF");Fa.WAVE=cc("WAVE");Fa.fmt_=cc("fmt ");Fa.data=cc("data");Fa.readHeader=function(c){var k=new Fa,n=c.getUint32(0,!1);if(Fa.RIFF==n&&(c.getUint32(4,!0),Fa.WAVE==c.getUint32(8,!1)&&Fa.fmt_==c.getUint32(12,!1))){var u=c.getUint32(16,!0),w=20;switch(u){case 16:case 18:k.channels=c.getUint16(w+2,!0);k.sampleRate=c.getUint32(w+
4,!0);break;default:throw"extended fmt chunk not implemented";}w+=u;u=Fa.data;for(var B=0;u!=n;){n=c.getUint32(w,!1);B=c.getUint32(w+4,!0);if(u==n)break;w+=B+8}k.dataLen=B;k.dataOffset=w+8;return k}};sa.SFBMAX=3*c.SBMAX_s;lamejs.Mp3Encoder=function(c,k,n){3!=arguments.length&&(console.error("WARN: Mp3Encoder(channels, samplerate, kbps) not specified"),c=1,k=44100,n=128);var u=new W,w=new Kc,B=new Y,G=new qa,f=new wc,b=new ia,v=new Ec,a=new zb,m=new mc,z=new Nc,e=new xc,l=new qb,d=new Lc,g=new Mc;
u.setModules(B,G,f,b,v,a,m,z,g);G.setModules(B,g,m,a);z.setModules(G,m);f.setModules(u);v.setModules(G,e,b,l);b.setModules(l,e,u.enc.psy);e.setModules(G);l.setModules(b);a.setModules(u,G,m);w.setModules(d,g);d.setModules(m,z,f);var q=u.lame_init();q.num_channels=c;q.in_samplerate=k;q.brate=n;q.mode=la.STEREO;q.quality=3;q.bWriteVbrTag=!1;q.disable_reservoir=!0;q.write_id3tag_automatic=!1;u.lame_init_params(q);var D=1152,p=0|1.25*D+7200,r=new Int8Array(p);this.encodeBuffer=function(a,b){1==c&&(b=a);
a.length>D&&(D=a.length,p=0|1.25*D+7200,r=new Int8Array(p));a=u.lame_encode_buffer(q,a,b,a.length,r,0,p);return new Int8Array(r.subarray(0,a))};this.flush=function(){var a=u.lame_encode_flush(q,r,0,p);return new Int8Array(r.subarray(0,a))}};lamejs.WavHeader=Fa}

// tiny ZIP writer (stored, no compression) — the published page can only save .zip, not .mp3/.wav
const __CRC = (() => { const t = new Uint32Array(256); for(let n=0;n<256;n++){ let c = n; for(let k=0;k<8;k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8){ let c = 0xFFFFFFFF; for(let i=0;i<u8.length;i++) c = __CRC[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function makeZip(files){
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  for(const f of files){
    const name = enc.encode(f.name), data = f.data, crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
    parts.push(new Uint8Array(h.buffer), name, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
    c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), name);
    off += 30 + name.length + data.length;
  }
  const cs = central.reduce((t, x) => t + x.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: 'application/zip' });
}
// shipping Phase 1 only (shot card designation + PDF export). Phases 2–5 stay in the code and come back for
// development with ?phases=1 or localStorage sc_dev_phases = '1' (the tests for those phases use it).
const SHOW_PHASES = (() => { try { return /[?&]phases=1\b/.test(location.search) || localStorage.getItem('sc_dev_phases') === '1'; } catch(err){ return false; } })();
function isLeadBr(m){ return !!m && (!!m.leadIn || /^lead-?\s?(in|out)$/i.test(String(m.label || '').trim())); }
function round3(n){ return Math.round(n*1000)/1000; }
// A typed / pasted DURATION: 00:03:250 · 3:250 · 3.25 · 3s 250ms · 06s 000ms · 1m 05s · 250ms
function parseDur(str){
  const s = String(str || '').trim().toLowerCase();
  if(!s) return NaN;
  if(/[a-z]/.test(s)){
    let tot = 0, any = false; const re = /(\d+(?:\.\d+)?)\s*(ms|mins?|m|secs?|s)\b/g; let m;
    while((m = re.exec(s))){ any = true; const v = parseFloat(m[1]), u = m[2]; tot += u === 'ms' ? v / 1000 : (u[0] === 'm' ? v * 60 : v); }
    return any ? tot : NaN;
  }
  return parseClock(s);
}
function fmtClock(t){ let ms = Math.round(Math.max(0,t||0)*1000); const m = Math.floor(ms/60000); ms -= m*60000; const s = Math.floor(ms/1000); ms -= s*1000; return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')+':'+String(ms).padStart(3,'0'); }
// Repair bracket lists: chronological order, positive durations, no overlaps
// (start clamps to the previous bracket's end). Gaps are left alone.
function sanitizeMacro(macro){
  const sorted = [...(macro||[])].sort((a,b)=>a.start-b.start);
  let cursor = 0;
  return sorted.map(m => {
    const s = round3(Math.max(0, Math.max(m.start, cursor)));
    const e = round3(Math.max(m.end, s + 0.05));
    cursor = e;
    return (s === m.start && e === m.end) ? m : { ...m, start: s, end: e };
  });
}

function defaultProject(){
  return {
    meta: { name: '', song: '', artist: '', vibe: '', treatment: '', lyrics: '' },
    lyricVault: [],
    audioName: '', duration: 0, peaks: [],
    bpm: null, beatOffset: 0, beatGridOn: true, sliceGuides: [], timeSig: '4/4', placedMarks: [],
    callsheet: { date: '', callTime: '', crew: '' },
    macro: [], sections: [], shots: [], macroMerges: [], cardMerges: [], macroSaved: false, macrosComplete: false, lyricGroups: [], lyricSpans: [], lyricBoundsSet: false,
  };
}

class Component extends DCLogic {
  constructor(props){
    super(props);
    this.canvasRef = React.createRef();
    this.overlayRef = React.createRef();
    this.playheadRef = React.createRef();
    this.timeLabelRef = React.createRef();
    this.scrollRef = React.createRef();
    this.selectionRef = React.createRef();
    this.quickAddRef = React.createRef();
    this.splitDraft = {};
    this.sliceDraft = {};
    this.rowDrafts = {};
    this.macroDrafts = {};
    this.brSliceLen = {};  // per-bracket slice length / kind drafts
    this.brSliceKind = {};
    this.marks = {};       // per range (card/bracket id) → where playback last stopped
    this._activeId = null; // id of the range currently being previewed
    this.undoStack = [];
    this._lastUndoPush = 0;
    let proj = defaultProject();
    try { const raw = localStorage.getItem(STORAGE_KEY); if(raw) proj = Object.assign(defaultProject(), JSON.parse(raw)); } catch(e){}
    proj = this._normalizeProject(proj);
    this.marker = 0;
    this.state = {
      project: proj,
      view: 'timeline',
      playing: false,
      currentTime: 0,
      timelineWidth: 0,
      zoom: 1,
      quickAddText: '',
      quickAddError: '',
      dirtyRows: {},
      undoCount: 0,
      newSectionKind: 'Lyrical',
      mappingMode: 'check',
      mergeMode: false,
      showKeys: false,
      dragRange: null,
      lbDrag: null,
      playRate: 1,
      markerMode: 'measures',
      sliceTrackLen: 'bar',
      sliceCreateLen: '4',
      sliceMakeBracket: false,
      sliceMakeSecondary: true,
      sliceSecondaryKind: 'Lyrical',
      copiedMacroId: null,
      tapMode: 'section',
      tapTimes: [],
      tapSetMarks: [],
      recordingTap: false, recordSpanStart: null, tapRecordCount: 0,
      carves: [],
      lyricsOpen: false,
      macroOpen: true, cardsOpen: false,
      oversizedIds: [],
      densRes: {}, densBusy: {}, densAllBusy: false,
      autoBusy: {}, rowPrompts: {}, rowCopied: {}, rowTimelines: {}, rowTLBusy: {}, refIdx: {},
      p2mode: {}, songQual: null, songQualBusy: false, songQualEditing: false, engRes: {},
      cardFilter: { full: true, lyrical: false, special: false, gap: false },
      p3pend: {}, p3sel: {}, p3frame: {}, p3split: {}, p3zoom: {}, p3merging: {}, p3mv: {}, p3frameDur: {},
      selectedCardId: null,
      tabMode: (() => { try { return localStorage.getItem('mvp_tabmode_v1') === '1'; } catch(e){ return false; } })(),
      subTab: 'setup', wfStep: 1, subStep: 1,
      activePane: 'lyricbounds',
      showTips: false,
      showCaps: false,
      cardZoom: 1,
      showAdmin: false,
      showIncomplete: false,
      macroAddLabel: '', macroAddStart: '', macroAddEnd: '',
      analyzing: false,
      activePlayId: null,
      autopilotBusy: false,
      aiTreatmentBusy: false,
      aiBusy: {},
      statusFilter: 'all',
      hasAudio: false,
    };
  }

  componentDidMount(){
    // the published page blocks the browser's own alert / confirm / prompt boxes — use in-app ones
    try { window.alert = (m) => this._notice(m); } catch(err){}
    setTimeout(() => { if(this.state.project.sections.some(s => s.clipFile)) this._restoreClips(); }, 200);
    this._measure();
    this._ro = new ResizeObserver(() => this._measure());
    if(this.scrollRef.current) this._ro.observe(this.scrollRef.current);
    this._raf = requestAnimationFrame(this._tick);
    // seed each card's boundary anchor once, so existing projects start tracking too
    setTimeout(() => { try { this._followBoundaries(); } catch(e){} try { this._migrateTabs(); } catch(e){} try { this._cleanStoredNames(); } catch(e){} try { this._migrateNoSync(); } catch(e){} }, 400);
    this._bindVideoSrc();
    this._interval = setInterval(() => { if(this.audio && !this.audio.paused) this.setState({ currentTime: this.audio.currentTime }); }, 80);
    this._onScrollWave = () => { cancelAnimationFrame(this._waveRAF); this._waveRAF = requestAnimationFrame(this._positionWave); };
    window.addEventListener('scroll', this._onScrollWave, { passive: true });
    window.addEventListener('resize', this._onScrollWave);
    setTimeout(this._positionWave, 60);
    this._onKey = (e) => {
      const tag = e.target && e.target.tagName;
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a'){
        e.preventDefault(); this.onToggleAdmin(); return;
      }
      if((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z'){
        if(typing) return;
        e.preventDefault(); this.onUndo(); return;
      }
      if((e.key === 'Delete' || e.key === 'Backspace') && !typing && this.state.selectedCardId && this.state.view === 'timeline'){
        e.preventDefault(); this.onDeleteSelected(); return;
      }
      if(e.key === 'Escape' && this.state.pendingStart != null && !typing){
        e.preventDefault();
        this._clearSel();
        this.setState({ pendingStart: null });
        return;
      }
      if(e.code === 'Space' || e.key === ' '){
        if(typing || !this.state.project.duration) return;
        e.preventDefault();
        // Mapping page: SPACE does nothing — sectioning there is mouse-driven
        if(this.state.view === 'mapping') return;
        if(this.state.view !== 'timeline' && this.state.view !== 'lyricbounds') return;
        const now = performance.now();
        // Set-macro mode: single space = play/pause; DOUBLE-tap = set the section end here
        if(this.state.setMacroActive){
          if(now - (this._lastSpace||0) < 340){ this._setMacroBoundary(this.audio ? this.audio.currentTime : this.state.currentTime); this._lastSpace = 0; }
          else { this._lastSpace = now; this.onTogglePlay(); }
          return;
        }
        // Timeline: 1 tap = play/pause · 2 taps = double-tap action · 3 taps = next section
        if(this._dblAt && now - this._dblAt < 360){
          this._dblAt = 0; this._lastSpace = 0;
          this._tripleSpace();
        } else if(now - (this._lastSpace||0) < 320){
          this._lastSpace = 0; this._dblAt = now;
          this._doubleSpace();
        } else {
          // remember where this burst of taps began, so a triple-tap measures from there
          this._tapOrigin = { t: this.state.currentTime || 0, playing: !!(this.audio && !this.audio.paused) };
          this._lastSpace = now; this.onTogglePlay();
        }
      }
    };
    this._onKeyUp = (e) => {};
    this._onWinW = () => { const w = window.innerWidth; if(Math.abs((this.state.winW||0) - w) > 20) this.setState({ winW: w }); };
    window.addEventListener('resize', this._onWinW); this._onWinW();
    window.addEventListener('keydown', this._onKey);
    // time boxes (data-tmask): mm:ss:mmm with the colons filled in for you
    this._tmIn = (e) => this._tmaskInput(e); this._tmKey = (e) => this._tmaskKey(e); this._tmChg = (e) => this._tmaskChange(e); this._tmFocus = (e) => { const t = e.target; if(t && t.dataset && t.dataset.tmask){ t._tmTyped = false; setTimeout(() => { try { if(document.activeElement === t && !t._tmTyped) t.select(); } catch(err){} }, 0); } };
    document.addEventListener('input', this._tmIn, true); document.addEventListener('keydown', this._tmKey, true); document.addEventListener('change', this._tmChg, true); document.addEventListener('focusin', this._tmFocus, true);
    window.addEventListener('keyup', this._onKeyUp);
    this._draw();
    this.restoreAudio();
    this._restoreAlignment();
  }
  // rebuild the stored alignment from inside the app (survives reload — no re-picking)
  async _restoreAlignment(){
    if(this._alignment) return this._alignment;
    try {
      const blob = await idbGet('alignment');
      if(!blob) return null;
      const data = normAlignment(JSON.parse(await blob.text()));
      if(!data || !Array.isArray(data.words) || !data.words.length) return null;
      await this._storeAlignment(data, { persist: false });
      return data;
    } catch(err){ return null; }
  }
  async restoreAudio(){
    if(this.audio || !this.state.project.duration) return;
    try {
      const blob = await idbGet('current'); if(!blob) return;
      if(this.audioURL) URL.revokeObjectURL(this.audioURL);
      this.audioURL = URL.createObjectURL(blob);
      this.audio = new Audio(this.audioURL);
      this.audio.playbackRate = this.state.playRate || 1;
      this.audio.addEventListener('ended', () => { this._playUntil = null; this._activeId = null; this.setState({ playing: false, activePlayId: null }); });
      this.setState({ hasAudio: true });
      this._restoreStems();
      // decode in the background so card playback can be sample-accurate
      setTimeout(() => { this._decodedAudio().catch(() => {}); }, 300);
      // restore the onset-novelty curve (kept in a separate slot, not in the project)
      try {
        const nv = JSON.parse(localStorage.getItem('mvp_novelty_v1') || 'null');
        if(nv && Math.abs((nv.dur||0) - this.state.project.duration) < 1.5){ this._novelty = nv.data; this._noveltySr = nv.sr; }
      } catch(e){}
    } catch(e){}
  }
  // Video sources are attached here, never through a src="{{ }}" hole — a hole in src
  // makes the browser fetch the literal placeholder text while the template streams.
  _bindVideoSrc(){
    document.querySelectorAll('video[data-src]').forEach(el => {
      const want = el.dataset.src || '';
      if(!want || /^\{\{/.test(want)){ if(el.getAttribute('src')){ el.removeAttribute('src'); try { el.load(); } catch(e){} } return; }
      if(el.getAttribute('src') !== want) el.src = want;
    });
  }
  componentDidUpdate(prevProps, prevState){
    // status toast clears itself after a few seconds
    if(this.state.measureWarn && this.state.measureWarn !== this._mwShown){
      this._mwShown = this.state.measureWarn; clearTimeout(this._mwT);
      this._mwT = setTimeout(() => { this._mwShown = null; this.setState({ measureWarn: '' }); }, /^\u26a0|^⚠/.test(this.state.measureWarn) ? 12000 : 7000);
    }
    this._bindVideoSrc();
    // uncontrolled time boxes (data-sync): follow the stored value whenever you're not typing in them
    document.querySelectorAll('input[data-sync]').forEach(el => { if(document.activeElement !== el && el.dataset.v != null && el.value !== el.dataset.v) el.value = el.dataset.v; });
    if(this.state.view === 'timeline') this._draw();
    if(this.state.view === 'timeline'){ cancelAnimationFrame(this._waveRAF2); this._waveRAF2 = requestAnimationFrame(this._positionWave); }
    if(prevState && prevState.view !== 'timeline' && this.state.view === 'timeline') this._measure();
    // Phase 2: line each generated video up straight across from its col-1 image ref
    // filmstrip frames are painted here: a data: image can't travel through a style string
    if(this.state.view === 'cut' || this.state.view === 'phase4'){ document.querySelectorAll('[data-p3th]').forEach(el => { const [id, i] = el.dataset.p3th.split('|'); const th = (((this._p3thumbs || {})[id]) || [])[+i] || ''; if(el._th !== th){ el._th = th; el.style.backgroundImage = th ? 'url("' + th + '")' : 'none'; } }); }
    if(this.state.view === 'shots'){
      cancelAnimationFrame(this._p2alignRAF);
      this._p2alignRAF = requestAnimationFrame(() => {
        document.querySelectorAll('[data-p2vidwrap]').forEach(w => {
          const id = w.getAttribute('data-p2vidwrap');
          const img = document.querySelector('[data-p2imgref="' + id + '"]');
          w.style.marginTop = '0px';
          if(!img || img.offsetParent === null) return;
          const d = img.getBoundingClientRect().top - w.getBoundingClientRect().top;
          if(d > 0) w.style.marginTop = Math.round(d) + 'px';
        });
      });
    }
    // align the scrollable card panel's bottom with the lyrics column's bottom
    if(this.state.view === 'timeline'){
      cancelAnimationFrame(this._clRAF);
      this._clRAF = requestAnimationFrame(() => {
        const lyr = document.querySelector('[data-lyricscol]');
        const list = document.querySelector('[data-cardlist]');
        if(!lyr || !list || lyr.offsetParent === null) return;
        const max = Math.round(lyr.getBoundingClientRect().bottom - list.getBoundingClientRect().top + (list.scrollTop ? 0 : 0));
        if(max > 200 && Math.abs((this.state.cardListMax||0) - max) > 8) this.setState({ cardListMax: Math.round(max * 3.2) });
        this._updCardArrows();
        // a selected title bar that turns SOLID green (locked + merged) auto-deselects
        const selId = this.state.selectedCardId;
        if(selId && !this.state.mergeMode){
          const s = this.state.project.sections.find(x => x.id === selId);
          const merged = (this.state.project.cardMerges||[]).some(k => k.indexOf(selId) >= 0);
          if(!s || (s.locked && merged)) this.setState({ selectedCardId: null });
        }
      });
    }
  }
  componentWillUnmount(){
    cancelAnimationFrame(this._raf); clearInterval(this._interval);
    window.removeEventListener('scroll', this._onScrollWave);
    window.removeEventListener('resize', this._onScrollWave);
    window.removeEventListener('keydown', this._onKey);
    document.removeEventListener('input', this._tmIn, true); document.removeEventListener('keydown', this._tmKey, true); document.removeEventListener('change', this._tmChg, true); document.removeEventListener('focusin', this._tmFocus, true);
    window.removeEventListener('keyup', this._onKeyUp);
    if(this._ro) this._ro.disconnect();
    if(this.audioURL) URL.revokeObjectURL(this.audioURL);
  }
  // ---------- tap-to-section: record mode (hold SPACE to span a section, release to close) ----------
  // ---------- dedicated mapping page (GO) — lyric-based sectioning, no audio needed ----------
  onGo = () => {
    this.logEvent('go_open');
    this._mapEnterMacro = JSON.stringify(this.state.project.macro); // for Exit-without-changes
    this._mapSnapMacro = JSON.stringify(this.state.project.macro);
    if(this.audio) this.audio.pause();
    // Carves are WORD-INDEX based (i0..i1 inclusive) — times only exist at commit.
    // Seed from every UNLOCKED Lyrical/Special card; Done wipes and replaces exactly
    // those. LOCKED cards stay in place and their words can't be re-taken.
    const wordsAll = this.mappingWordModel().lines.flatMap(l => l.words);
    const carves = this.state.project.sections
      .filter(s => !s.locked && !s.pending && (s.kind === 'Lyrical' || s.kind === 'Special'))
      .map(s => {
        // the card's own words — anchors are only trusted when they read the card's text
        const cw = this._cardWords(s);
        if(cw.base0 != null && cw.flat.length){
          const i0 = cw.base0, i1 = cw.base0 + cw.flat.length - 1;
          return { i0, i1, kind: s.kind, srcId: s.id, src0: s.w0, src1: s.w1 };
        }
        if(!(s.lyrics||'').trim() && s.w0 != null && s.w1 != null) return { i0: s.w0, i1: s.w1, kind: s.kind, srcId: s.id, src0: s.w0, src1: s.w1 };
        const win = wordsAll.filter(w => { const mid = (w.t0+w.t1)/2; return mid >= s.start && mid < s.end; });
        return win.length ? { i0: win[0].idx, i1: win[win.length-1].idx, kind: s.kind, srcId: s.id } : null;
      }).filter(Boolean).map(c => ({ ...c, seedI0: c.i0, seedI1: c.i1 }));
    this._carveHist = [];
    this.setState({ view: 'mapping', mappingMode: 'check', dragRange: null, carves, playing: false });
  }
  // Done: wipe previous lyric-carved cards and repopulate from the current highlights.
  onExitMapping = () => {
    this.logEvent('go_done');
    // check mode only moves bracket lines — it must never rewrite shot cards
    if(this.state.mapCheckOnly){ this._returnFromMapping(); return; }
    this._carveSkipped = 0;
    this.commitCarves();
    if(this._carveSkipped > 0) alert(this._carveSkipped + ' highlighted section(s) had no free time left between locked cards and could not become cards. Unlock or trim the neighbouring locked cards, then carve again.');
    this._returnFromMapping();
  }
  _returnFromMapping(){
    const back = this.state.mapReturnTab;
    this._mapLyricOnly = false;
    const paneFor = { design: 'lyricbounds', lyrics: 'lyricbounds', wave: 'lyricbounds', cards: 'cards', gaps: 'cards', setup: 'cards' };
    this.setState(back ? { view: 'timeline', dragRange: null, subTab: back, activePane: paneFor[back] || 'lyricbounds',
                           mapLyricOnly: false, mapCheckOnly: false, mapReturnTab: null }
                       : { view: 'timeline', dragRange: null, mapCheckOnly: false });
  }
  // Exit: leave the lyric editor with NO changes — drafts discarded, barrier moves
  // from this visit rolled back (locked cards were never touchable anyway)
  onCancelMapping = () => {
    this.logEvent('go_exit_no_changes');
    if(this._mapEnterMacro) this.updateProject(p => ({ ...p, macro: JSON.parse(this._mapEnterMacro) }));
    this._returnFromMapping();
  }
  onMappingMode = (e) => {
    this.logEvent('go_mode_' + e.currentTarget.dataset.mode);
    this._mapSnapMacro = JSON.stringify(this.state.project.macro);
    this.setState({ mappingMode: e.currentTarget.dataset.mode, dragRange: null });
  }
  // Resync sections: wipe the editor clean and rebuild it from the CURRENT cards —
  // locked cards with lyrics re-anchor to their exact words (underlined, right colour);
  // unlocked cards with lyrics are cleared, leaving free words ready for new carves.
  onResyncCarves = async () => {
    if(!await this._ask('Resync sections? Locked cards re-anchor to their lyrics; UNLOCKED cards that have lyrics are removed; all draft highlighting is cleared.')) return;
    this.logEvent('go_resync');
    this._carveHist = [];
    let unmatched = 0;
    this.updateProject(p => ({ ...p, sections: p.sections
      // wipe ANY unlocked card that has lyrics entered — regardless of kind
      .filter(s => !(!s.locked && (s.lyrics||'').trim()))
      .map(s => {
        if(!s.locked || !(s.lyrics||'').trim()) return s;
        const an = this._anchorsFromLyrics(s.lyrics, s);
        if(!an){ unmatched++; return { ...s, w0: null, w1: null }; }
        return { ...s, w0: an.w0, w1: an.w1 };
      }) }));
    this.setState({ carves: [], dragRange: null });
    if(unmatched > 0) setTimeout(() => alert(unmatched + ' locked card(s) have lyrics that no longer match the pasted lyric sheet, so their words could not be re-anchored. Fix the card\u2019s lyric text (or the pasted lyrics) and Resync again.'), 100);
  }
  // Reset: check mode restores barrier lines; carve modes clear ALL highlighting
  onMappingReset = () => {
    if(this.state.mappingMode === 'check'){
      // barrier lines only — carved cards and their highlighting are untouched
      this.updateProject(p => ({ ...p, macro: this._mapSnapMacro ? JSON.parse(this._mapSnapMacro) : p.macro }), () => this._draw());
      this.setState({ dragRange: null });
      return;
    } else {
      this._carveHist.push(JSON.stringify(this.state.carves||[]));
      this.setState({ carves: [] });
    }
    this.setState({ dragRange: null });
  }
  // Undo last move (inside the lyric page): carve modes pop the last highlight,
  // check mode undoes the last barrier drag.
  onMappingUndo = () => {
    if(this.state.mappingMode === 'check'){ this.onUndo(); return; }
    const raw = this._carveHist && this._carveHist.pop();
    if(raw != null) this.setState({ carves: JSON.parse(raw) });
  }
  // click-drag across words to highlight a Lyrical / Special carve (draft — commits on Done)
  onWordDown = (e) => {
    if(this.state.mappingMode === 'check') return;
    e.preventDefault();
    const i = parseInt(e.currentTarget.dataset.idx);
    if(isNaN(i)) return;
    this._wordAnchor = i;
    this.setState({ dragRange: { i0: i, i1: i } });
    window.addEventListener('pointermove', this._onWordMove);
    window.addEventListener('pointerup', this._onWordUp);
  }
  _onWordMove = (e) => {
    if(this._wordAnchor == null) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const sp = el && el.closest ? el.closest('[data-idx]') : null;
    if(!sp) return;
    const i = parseInt(sp.dataset.idx);
    if(isNaN(i)) return;
    const A = this._wordAnchor;
    this.setState({ dragRange: { i0: Math.min(A, i), i1: Math.max(A, i) } });
  }
  // word indices belonging to LOCKED cards — immovable in the editor
  _lockedWordIdxSet(){
    const set = new Set();
    const words = this.mappingWordModel().lines.flatMap(l => l.words);
    for(const s of this.state.project.sections){
      if(!s.locked) continue;
      if(s.w0 != null && s.w1 != null){ for(let i=s.w0;i<=s.w1;i++) set.add(i); }
      else words.forEach(w => { const mid = (w.t0+w.t1)/2; if(mid >= s.start && mid < s.end) set.add(w.idx); });
    }
    return set;
  }
  _onWordUp = () => {
    window.removeEventListener('pointermove', this._onWordMove);
    window.removeEventListener('pointerup', this._onWordUp);
    const r = this.state.dragRange;
    this._wordAnchor = null;
    this.setState({ dragRange: null });
    if(!r) return;
    const kind = this.state.mappingMode === 'special' ? 'Special' : 'Lyrical';
    if(!this._carveHist) this._carveHist = [];
    this._carveHist.push(JSON.stringify(this.state.carves||[]));
    this.setState(s => {
      const carves = s.carves || [];
      const lockedIdx = this._lockedWordIdxSet();
      // selectable word indices in the drag (locked words can never change)
      const ids = []; for(let i=r.i0;i<=r.i1;i++) if(!lockedIdx.has(i)) ids.push(i);
      if(!ids.length) return {};
      // every selectable word already this colour → the pass un-highlights (toggle off)
      const allSame = ids.every(i => carves.some(c => c.kind === kind && i >= c.i0 && i <= c.i1));
      // carves under the drag are trimmed/split either way — words are re-taken in
      // the new colour, or freed entirely on a toggle-off
      const next = [];
      for(const c of carves){
        if(c.i1 < r.i0 || c.i0 > r.i1){ next.push(c); continue; }
        if(c.i0 < r.i0) next.push({ ...c, i1: r.i0 - 1 });
        if(c.i1 > r.i1) next.push({ ...c, i0: r.i1 + 1 });
      }
      if(!allSame) next.push({ i0: ids[0], i1: ids[ids.length-1], kind });
      return { carves: this.coalesceCarves(next) };
    });
  }
  _wordsBetween(a, b){
    return this.mappingWordModel().lines.flatMap(l => l.words)
      .filter(w => { const mid = (w.t0+w.t1)/2; return mid >= a && mid < b; });
  }
  // same-colour runs of CONSECUTIVE words collapse into ONE carve (= one card),
  // so word-by-word highlighting builds the same card as one long drag
  coalesceCarves(list){
    const sorted = [...list].filter(c => c.i1 >= c.i0).sort((x,y)=>x.i0-y.i0);
    const out = [];
    for(const c of sorted){
      const last = out[out.length-1];
      if(last && last.kind === c.kind && c.i0 <= last.i1 + 1){
        last.i1 = Math.max(last.i1, c.i1);
        continue;
      }
      out.push({ ...c });
    }
    return out;
  }
  // Real per-word timing from the loaded alignment, indexed the same way the lyric
  // editor indexes words (flat order through the sheet). Returns null when no
  // alignment is loaded or the word counts don't line up closely enough to trust.
  _alignedSpan(i0, i1){
    const al = this._alignment;
    if(!al || !Array.isArray(al.words) || !al.words.length) return null;
    const model = this.mappingWordModel().lines.flatMap(l => l.words);
    if(!model.length) return null;
    // tolerate small transcription differences, bail on a real mismatch
    const ratio = al.words.length / model.length;
    if(ratio < 0.75 || ratio > 1.33) return null;
    const scale = (i) => Math.max(0, Math.min(al.words.length - 1, Math.round(i * ratio)));
    const w0 = al.words[scale(i0)], w1 = al.words[scale(i1)];
    if(!w0 || !w1) return null;
    const start = Math.min(w0.start, w1.start), end = Math.max(w0.end, w1.end);
    if(!(end > start)) return null;
    return { start: round3(start), end: round3(end) };
  }
  // Commit the carve drafts as cards: lyrics auto-filled from the highlighted words,
  // start/stop clamped inside the macro bracket that contains each carve, no overlaps.
  commitCarves(){
    const p = this.state.project;
    // Done wipes and replaces every UNLOCKED (non-pending) Lyrical/Special card;
    // LOCKED cards are untouched, always.
    const _model = this.mappingWordModel();
    const words = _model.lines.flatMap(l => l.words);
    // a card the editor shows as words (same test the editor used to seed its highlights)
    const seeded = (s) => (s.w0 != null && s.w1 != null) || words.some(w => { const mid = (w.t0+w.t1)/2; return mid >= s.start && mid < s.end; });
    // cards whose times you set by hand stay EXACTLY as they are when their words weren't
    // changed here; cards with no words at all (special shots over instrumental) are not
    // the lyric editor's to touch
    const keepIds = new Set();
    for(const c of (this.state.carves||[])){
      if(!c.srcId) continue;
      const s0 = p.sections.find(x => x.id === c.srcId);
      if(s0 && s0.timeSet && !s0.locked && s0.kind === c.kind && c.seedI0 === c.i0 && c.seedI1 === c.i1) keepIds.add(s0.id);
    }
    const isManaged = (s) => !s.locked && !s.pending && (s.kind === 'Lyrical' || s.kind === 'Special') && seeded(s) && !keepIds.has(s.id);
    const hadPrev = p.sections.some(isManaged);
    const blockOf = {}; _model.lines.forEach(l => l.words.forEach(w => { blockOf[w.idx] = l.bi; }));
    // split any carve that crosses a micro-section (lyric block) boundary
    const carves = [];
    [...(this.state.carves||[])].filter(c => !(c.srcId && keepIds.has(c.srcId))).sort((x,y)=>x.i0-y.i0).forEach(c => {
      let a = c.i0;
      for(let k = c.i0 + 1; k <= c.i1 + 1; k++){
        if(k > c.i1 || blockOf[k] !== blockOf[a]){ carves.push({ ...c, i0: a, i1: k - 1 }); a = k; }
      }
    });
    if(!carves.length && !hadPrev) return;
    const macro = sanitizeMacro(p.macro||[]);
    const lockedAll = p.sections.filter(s => s.locked);
    // locked cards WITHOUT word anchors clamp by time; word-anchored ones clamp by
    // WORD ADJACENCY below (their real times may not line up with the synthetic
    // word timeline — raw time subtraction was silently swallowing whole carves)
    const lockedIvs = lockedAll.filter(s => s.w0 == null || s.w1 == null).map(s => [s.start, s.end])
      // cards that stay (hand-timed, word-less) hold their time too — new cards fit around them
      .concat(p.sections.filter(s => !s.locked && !s.undated && !isManaged(s) && s.end > s.start).map(s => [s.start, s.end]));
    let prevEnd = -1;
    const cards = [];
    for(const raw of carves){
      const wa = words[raw.i0], wb = words[raw.i1];
      if(!wa || !wb) continue;
      // prefer REAL aligned word times when an alignment is loaded, so an irregular
      // lyric slice a user carves gets the exact start/stop of those spoken words
      const al = this._alignedSpan(raw.i0, raw.i1);
      let a = round3(al ? al.start : wa.t0), b = round3(al ? al.end : wb.t1);
      // exact word-division slice of its micro section — not clamped to the macro
      // word-anchored locked cards: a locked card whose words END before this carve
      // floors our start at its end time; one whose words START after ceilings our end
      for(const s of lockedAll){
        if(s.w0 == null || s.w1 == null) continue;
        if(s.w1 < raw.i0) a = Math.max(a, s.end);
        else if(s.w0 > raw.i1) b = Math.min(b, s.start);
      }
      if(a < prevEnd) a = prevEnd;
      // non-anchored LOCKED cards stay in place — subtract their spans from the carve
      let segs = [[a, b]];
      for(const [la, lb] of lockedIvs){
        const next = [];
        for(const [sa, sb] of segs){
          if(lb <= sa || la >= sb){ next.push([sa, sb]); continue; }
          if(la > sa) next.push([sa, la]);
          if(lb < sb) next.push([lb, sb]);
        }
        segs = next;
      }
      const meta = KIND_META[raw.kind] || KIND_META['Lyrical'];
      if(!segs.some(([sa,sb]) => sb - sa >= 0.03)) this._carveSkipped = (this._carveSkipped||0) + 1;
      for(const [sa, sb] of segs){
        if(sb - sa < 0.03) continue;
        prevEnd = sb;
        // anchor the card to its WORDS (stable indices), not just times — so later
        // duration edits outside the lyric editor never detach the selected lyrics
        let wIn = this._wordsBetween(sa, sb);
        // clamping can shift times off the synthetic word grid — a lyric-carved card
        // must NEVER be created without its highlighted words: fall back to the raw
        // highlighted index range itself
        if(!wIn.length) wIn = words.slice(raw.i0, raw.i1 + 1);
        const w0 = wIn.length ? wIn[0].idx : raw.i0, w1 = wIn.length ? wIn[wIn.length-1].idx : raw.i1;
        cards.push({ id: uid(), kind: raw.kind, title: this._macroTitleAt(sa, sb), type: raw.kind === 'Special' ? 'Drop' : 'Verse', label: raw.kind,
          start: round3(sa), end: round3(sb), color: meta.color, lyrics: this.lyricsFromIdxRange(w0, w1), moodNotes: '',
          w0: w0, w1: w1,
          lane: meta.pos === 'bottom' ? 'bottom' : 'top', locked: false, pending: false, fromLyrics: true });
      }
    }
    this.updateProject(pr => ({ ...pr, sections: [...pr.sections.filter(s => !isManaged(s)), ...cards].sort((x,y) => x.start - y.start) }));
  }
  // lyrics text from a WORD INDEX range — index-exact, never affected by time clamping
  lyricsFromIdxRange(i0, i1){
    const model = this.mappingWordModel();
    const out = [];
    for(const ln of model.lines){
      const ws = ln.words.filter(w => w.idx >= i0 && w.idx <= i1).map(w => w.text);
      if(ws.length) out.push(ws.join(' '));
    }
    return out.join('\n');
  }
  // word-contiguous neighbours (no missing lyrics between them) get time-synced in
  // order: the shared seam closes so the pair is gapless. Locked cards never move —
  // the unlocked side adjusts; if both are locked the seam is left alone.
  syncContiguousTimes(sections){
    const arr = [...sections].sort((x,y)=>x.start-y.start);
    for(let i=0;i<arr.length-1;i++){
      const a = arr[i], b = arr[i+1];
      if(a.pending || b.pending) continue;
      if(a.w0 == null || a.w1 == null || b.w0 == null || b.w1 == null) continue;
      if(b.w0 > a.w1 + 1) continue;                      // lyrics missing between — leave the gap
      if(Math.abs(b.start - a.end) < 0.001) continue;    // already synced
      if(!b.locked) arr[i+1] = { ...b, start: a.end };
      else if(!a.locked) arr[i] = { ...a, end: b.start };
    }
    return arr;
  }
  lyricsForRange(a, b){
    const model = this.mappingWordModel();
    const out = [];
    for(const ln of model.lines){
      const ws = ln.words.filter(w => (w.t0+w.t1)/2 >= a && (w.t0+w.t1)/2 < b).map(w => w.text);
      if(ws.length) out.push(ws.join(' '));
    }
    return out.join('\n');
  }

  dsd(){ return this.props.defaultShotDuration ?? 4; }
  accent(){ return this.props.accentColor ?? '#FF4FA3'; }

  persist(){
    try {
      const str = JSON.stringify(this.state.project);
      // truncation guard: never let a save that lost >60% of its sections silently
      // overwrite a much larger one unless it was a deliberate New/clear.
      if(!this._allowShrink){
        const prevRaw = localStorage.getItem(STORAGE_KEY);
        if(prevRaw){
          try {
            const prev = JSON.parse(prevRaw);
            const pc = (prev.sections||[]).length, nc = (this.state.project.sections||[]).length;
            if(pc >= 5 && nc < pc * 0.4){ pushBackup(prevRaw); } // stash the bigger one first
          } catch(e){}
        }
      }
      localStorage.setItem(STORAGE_KEY, str);
      const now = Date.now();
      if(now - (this._lastBackup||0) > 4000){ this._lastBackup = now; pushBackup(str); }
    } catch(e){}
  }
  updateProject(fn, cb){
    this.setState(s => {
      const now = Date.now();
      // coalesce rapid keystroke edits into one undo step
      if(now - this._lastUndoPush > 600){
        this.undoStack.push(JSON.stringify(s.project));
        if(this.undoStack.length > 80) this.undoStack.shift();
      }
      this._lastUndoPush = now;
      return { project: this._rehomeClips(s.project, fn(s.project)), undoCount: this.undoStack.length };
    }, () => { this.persist(); if(cb) cb(); });
  }
  // A shot's footage must never vanish because Phase 1 rebuilt its card. When a card that
  // had video disappears from the list, its video (cuts, saved clip, effects) moves onto the
  // card that now covers the same stretch of the song; until one exists it waits in clipStash.
  _rehomeClips(prev, next){
    try {
      if(!prev || !next || prev.sections === next.sections || prev.mainTabId !== next.mainTabId) return next;
      const KEYS = ['clipFile', 'clipKind', 'p3segs', 'p3done', 'p3speed', 'p3muted', 'mergedFile', 'fx'];
      const ids = new Set((next.sections || []).map(s => s.id));
      const lost = (prev.sections || []).filter(s => s.clipFile && !ids.has(s.id)).map(s => { const o = { id: s.id, start: s.start, end: s.end }; KEYS.forEach(k => { if(s[k] !== undefined) o[k] = s[k]; }); return o; });
      const stash = [...(next.clipStash || []), ...lost];
      if(!stash.length) return next;
      const secs = (next.sections || []).slice(), keep = [], moves = [];
      for(const o of stash){
        let best = -1, bo = 0;
        secs.forEach((s, i) => { if(s.clipFile || s.undated) return; const ov = Math.min(s.end, o.end) - Math.max(s.start, o.start); if(ov > 0.05 && ov >= 0.5 * Math.min(s.end - s.start, o.end - o.start) && ov > bo){ best = i; bo = ov; } });
        if(best < 0){ keep.push(o); continue; }
        const add = {}; KEYS.forEach(k => { if(o[k] !== undefined) add[k] = o[k]; });
        secs[best] = { ...secs[best], ...add }; moves.push([o.id, secs[best].id]);
      }
      if(moves.length) this._moveClipBlobs(moves);
      return { ...next, sections: secs, clipStash: keep };
    } catch(err){ console.warn('rehome clips', err); return next; }
  }
  _moveClipBlobs(moves){
    for(const [a, b] of moves){
      for(const m of [this._clipUrls, this._mergedUrls, this._p3thumbs, this._clipDur, this._fxVids]){ if(m && m[a] !== undefined){ m[b] = m[a]; delete m[a]; } }
    }
    this._clipMoveQ = (this._clipMoveQ || Promise.resolve()).then(async () => {
      for(const [a, b] of moves){ for(const k of ['clip_', 'merged_', 'origclip_']){ try { const blob = await idbGet(k + a); if(blob){ await idbPut(k + b, blob); await idbDel(k + a); } } catch(err){} } }
      if(this.state.view === 'cut') this._p3enter(); else if(this.state.view === 'phase4') this._fxEnter();
    });
  }
  // ---- time boxes: type digits only; the colons appear (and the cursor steps past them) on their own ----
  static _tmFmt(digits){ const d = digits.slice(0, 7), a = d.slice(0, 2), b = d.slice(2, 4), c = d.slice(4, 7); return a + (d.length >= 2 ? ':' : '') + b + (d.length >= 4 ? ':' : '') + c; }
  static _tmComplete(val){
    const p = String(val).split(':'); if(!String(val).replace(/[:\s]/g, '')) return '';
    const g = (i, ms) => { const x = (p[i] || '').replace(/\D/g, ''); return ms ? x.padEnd(3, '0').slice(0, 3) : x.padStart(2, '0').slice(-2); };
    return g(0) + ':' + g(1) + ':' + g(2, true);
  }
  _tmask(t){ return t && t.tagName === 'INPUT' && t.dataset && t.dataset.tmask ? t : null; }
  _tmSet(t, v){ if(t.value !== v){ t.value = v; } try { t.setSelectionRange(v.length, v.length); } catch(err){} }
  _tmaskInput(e){
    const t = this._tmask(e.target); if(!t) return;
    t._tmTyped = true;
    const v = t.value, it = e.inputType || '';
    if(/paste|drop/i.test(it)) return;                       // pasted times keep their own colons
    if(!/^[0-9:]*$/.test(v)) return;                         // 1.5 · 3s 250ms … keep the old free-hand forms
    if(e.data === ':'){                                      // a typed colon = "move on to the next part"
      const parts = v.split(':').filter((x, i, a) => x !== '' || i < a.length - 1); while(parts.length && parts[parts.length - 1] === '') parts.pop();
      const q = parts.slice(0, 3).map((x, i) => i < 2 ? x.padStart(2, '0').slice(-2) : x);
      this._tmSet(t, q.join(':') + (q.length < 3 ? ':' : '')); return;
    }
    this._tmSet(t, Component._tmFmt(v.replace(/\D/g, '')));
  }
  _tmaskKey(e){
    const t = this._tmask(e.target); if(!t) return;
    if(e.key.length === 1 || e.key === 'Backspace') t._tmTyped = true;
    if(e.key === 'Backspace' && !e.ctrlKey && !e.metaKey && t.selectionStart === t.selectionEnd && t.selectionStart === t.value.length && /:$/.test(t.value) && /^[0-9:]*$/.test(t.value)){
      e.preventDefault();                                    // one backspace removes the colon AND the digit before it
      this._tmSet(t, Component._tmFmt(t.value.replace(/\D/g, '').slice(0, -1)));
      t.dispatchEvent(new Event('input', { bubbles: true })); return;
    }
    if(e.key === 'Enter' && /^[0-9:]+$/.test(t.value) && t.value !== Component._tmComplete(t.value)){ this._tmSet(t, Component._tmComplete(t.value)); t.dispatchEvent(new Event('input', { bubbles: true })); }
  }
  _tmaskChange(e){
    const t = this._tmask(e.target); if(!t || !/^[0-9:]+$/.test(t.value)) return;
    const c = Component._tmComplete(t.value); if(c && c !== t.value) t.value = c;   // 15: → 15:00:000 · 15:3 → 15:03:000
  }
  onUndo = () => {
    const raw = this.undoStack.pop();
    if(!raw) return;
    this._lastUndoPush = 0;
    this.rowDrafts = {};
    this.setState({ project: JSON.parse(raw), undoCount: this.undoStack.length, dirtyRows: {} }, () => { this.persist(); this._measure(); });
  }

  _measure(){
    const el = this.scrollRef.current; if(!el) return;
    const base = el.clientWidth || 800;
    const w = Math.round(base * this.state.zoom);
    if(w !== this.state.timelineWidth) this.setState({ timelineWidth: w }, () => this._draw());
    else this._draw();
    this._positionWave();
  }
  // one waveform, three positions: it sits in normal flow at the top of whichever
  // section (macro / lyrics / cards) is currently scrolled to the top of the viewport,
  // scrolling with the page and jumping to the next section's top as you reach it.
  _positionWave = () => { return; }
  _positionWave_DEAD = () => {
    if(this.state.view !== 'timeline') return;
    const comp = document.querySelector('[data-wavecomp]');
    if(!comp) return;
    const slotEls = { macro: document.querySelector('[data-waveslot="macro"]'), lyrics: document.querySelector('[data-waveslot="lyrics"]'), cards: document.querySelector('[data-waveslot="cards"]') };
    const secs = { lyrics: document.querySelector('[data-wavesec="lyrics"]'), cards: document.querySelector('[data-wavesec="cards"]') };
    if(!slotEls.macro) return;
    const waveH = comp.offsetHeight || 200;
    // reserve each slot's height ALWAYS so relocation never collapses the layout
    ['macro','lyrics','cards'].forEach(k => { if(slotEls[k]) slotEls[k].style.minHeight = (this._activeSlot === k ? 0 : waveH + 14) + 'px'; });
    // hysteresis: only re-dock when a section's top crosses the line by a clear margin,
    // so tiny scroll jitters near a boundary don't bounce the waveform back and forth
    const dock = waveH + 40, H = 90; // H = dead-zone buffer
    let active = this._activeSlot || 'macro';
    const topOf = k => secs[k] ? secs[k].getBoundingClientRect().top : Infinity;
    // downward: advance when the next section's top is well above the dock line
    if(active === 'macro' && topOf('lyrics') - dock <= -H) active = 'lyrics';
    if(active === 'lyrics' && topOf('cards') - dock <= -H) active = 'cards';
    // upward: retreat when the current section's top drops well below the dock line
    if(active === 'cards' && topOf('cards') - dock >= H) active = 'lyrics';
    if(active === 'lyrics' && topOf('lyrics') - dock >= H) active = 'macro';
    if(active !== this._activeSlot){
      this._activeSlot = active;
      if(slotEls[active] && comp.parentElement !== slotEls[active]){
        slotEls[active].style.minHeight = '0px';
        slotEls[active].appendChild(comp);
      }
    }
  }
  _positionWave_OFF = () => {
    const host = document.querySelector('[data-wavehost]');
    const wrap = document.querySelector('[data-phasewrap]');
    if(!host || !wrap) return;
    if(this.state.view !== 'timeline'){ return; }
    const secs = ['macro','lyrics','cards'].map(k => document.querySelector('[data-wavesec="'+k+'"]')).filter(Boolean);
    if(!secs.length) return;
    const threshold = Math.min(320, window.innerHeight * 0.45); // pre-empt: switch before the next section is fully in view
    const wrapTop = wrap.getBoundingClientRect().top;
    // active = last section whose top has reached/passed the threshold
    let active = secs[0];
    for(const s of secs){ if(s.getBoundingClientRect().top - threshold <= 1) active = s; }
    const activeKey = active.getAttribute('data-wavesec');
    const h = host.offsetHeight || 180;
    // reserve the waveform's height at the active section (spacers are matched by key,
    // not DOM containment, since the macro spacer is a sibling of its section)
    document.querySelectorAll('[data-wavespacer]').forEach(sp => {
      sp.style.height = (sp.getAttribute('data-wavespacer') === activeKey && activeKey === 'macro') ? h + 'px' : '0px';
    });
    const activeSp = document.querySelector('[data-wavespacer="'+activeKey+'"]');
    const top = (activeSp || active).getBoundingClientRect().top - wrapTop;
    host.style.top = Math.max(0, top) + 'px';
  }

  _tick = () => {
    this._syncStems();
    if(this._liveSecId && this.audio && !this.audio.paused){
      const p = this.state.project;
      const x = [...(p.lyricGroups||[]), ...(p.macro||[]), ...(p.sections||[])].find(q => q.id === this._liveSecId);
      if(x) this._playUntil = x.end; else this._liveSecId = null;
    }
    if(this.audio){ const v = this.state.volume == null ? 1 : this.state.volume, mu = !!this.state.muted || !this._mix().master; if(this.audio.volume !== v) this.audio.volume = v; if(this.audio.muted !== mu) this.audio.muted = mu; }
    if(this._ws){
      const t = this._wsTime();
      if(this._ws.gain){ const v = (this.state.muted || !this._mix().master) ? 0 : (this.state.volume == null ? 1 : this.state.volume); if(this._ws.gain.gain.value !== v) this._ws.gain.gain.value = v; }
      if(t >= this._ws.end - 0.001) this._finishWS();
      else { this._setPlayhead(t); if(this.timeLabelRef.current) this.timeLabelRef.current.textContent = fmtClock(t); }
    }
    if(this.audio && !this.audio.paused){
      const t = this.audio.currentTime;
      // mapping page: frame-accurate follow — re-sync state to the audio clock every ~50ms
      // so the karaoke can never drift behind the song, even under heavy key/render activity
      if(this.state.view === 'mapping'){
        const now = performance.now();
        if(now - (this._lastMapSync || 0) > 50){ this._lastMapSync = now; this.setState({ currentTime: t }); }
      }
      if(this._playUntil != null && t >= this._playUntil){ this.audio.pause(); if(this._activeId != null) this.marks[this._activeId] = this._playUntil; this._playUntil = null; this._activeId = null; this.setState({ playing: false, activePlayId: null }); }
      this._setPlayhead(t);
      if(this.timeLabelRef.current) this.timeLabelRef.current.textContent = fmtClock(t);
      if(((this.state.followOn !== false) || this.state.setMacroActive) && this.scrollRef.current){
        const dur = this.state.project.duration || 1;
        const w = this.state.timelineWidth || this.scrollRef.current.scrollWidth;
        const x = t / dur * w;
        const sc = this.scrollRef.current;
        // centred follow: the waveform scrolls under a playhead held mid-view; at the very
        // start and end scrollLeft clamps, so the playhead walks the edges naturally
        sc.scrollLeft = x - sc.clientWidth / 2;
      }
    }
    this._raf = requestAnimationFrame(this._tick);
  }
  _setPlayhead(t){
    const el = this.playheadRef.current; if(!el) return;
    const dur = this.state.project.duration || 1;
    el.style.left = (Math.max(0, Math.min(1, t/dur)) * 100) + '%';
  }

  // ---------- audio ----------
  onToggleNoLyrics = (e) => { const on = e.target.checked; this.setState({ startNoLyrics: on }); }
  onUpload = async (e) => {
    const file = e.target.files && e.target.files[0]; if(!file) return;
    if(this.audioURL) URL.revokeObjectURL(this.audioURL);
    this.audioURL = URL.createObjectURL(file);
    this.audio = new Audio(this.audioURL);
    this.audio.playbackRate = this.state.playRate || 1;
    try { idbPut('current', file); } catch(e){}
    this.audio.addEventListener('ended', () => { this._playUntil = null; this._activeId = null; this.setState({ playing: false, activePlayId: null }); });
    this.audio.addEventListener('loadedmetadata', () => {
      const dur = this.audio.duration || this.state.project.duration || 0;
      this.updateProject(p => ({ ...p, duration: dur, audioName: file.name }));
    });
    this.setState({ hasAudio: true, analyzing: true });
    try {
      const ab = await file.arrayBuffer();
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      const buf = await ctx.decodeAudioData(ab);
      this._dlBuf = buf; this._songProf = null; this._useExactAudio(buf);
      const res = this.analyze(buf);
      ctx.close();
      // refine BPM + first-beat offset with web-audio-beat-detector (precise);
      // fall back silently to the built-in estimate if the module can't load
      try {
        const wabd = await import('https://esm.sh/web-audio-beat-detector@8');
        const g = await wabd.guess(buf);
        if(g && g.bpm){ res.bpm = g.bpm; if(typeof g.offset === 'number') res.offset = Math.round(g.offset*1000)/1000; }
      } catch(err){ console.warn('web-audio-beat-detector unavailable, using built-in BPM', err); }
      this._novelty = res.novelty; this._noveltySr = res.noveltySr;
      try { localStorage.setItem('mvp_novelty_v1', JSON.stringify({ name: file.name, dur: Math.round(buf.duration*100)/100, sr: res.noveltySr, data: res.novelty })); } catch(e){}
      this.updateProject(p => ({
        ...p, duration: buf.duration, audioName: file.name,
        peaks: res.peaks, bpm: res.bpm, beatOffset: res.offset, beatGridOn: true, beat1Manual: false, stemNames: [], stemView: { lanes: [], off: {}, solo: null },
        ...(() => { const m = this._detectMeter(res.bpm, res.offset || 0, res.novelty, res.noveltySr); return m ? { timeSig: m.sig, bpm: m.bpm, timeSigAuto: m.sig } : {}; })(),
      }), () => { this._peakMax = null; this._measure();
        if(res.bpm) this._realignPeaks();
        if((this.state.wfStep||1) === 1 && (this.state.subStep||1) === 1 && (this.state.project.meta.lyrics||'').trim()) this._advanceSub(3);
        this._autoPrep(); });
    } catch(err){ console.warn('decode failed', err); }
    this.setState({ analyzing: false });
  }

  onPlanNoAudio = () => {
    const dur = 180;
    this.updateProject(p => ({ ...p, duration: dur, audioName: 'manual', peaks: [] }), () => this._measure());
  }

  // Rebuild the waveform so every drawn bar IS one 1/16 note, with bucket edges starting
  // at beat 1 — the bars then land inside the 1/16 grid cells instead of drifting past them.
  async _realignPeaks(){
    const p = this.state.project;
    if(!p.bpm || !p.duration) return;
    if(this._realigning) return;
    this._realigning = true;
    try {
      const blob = await idbGet('current'); if(!blob) return;
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
      ctx.close();
      const ch = buf.getChannelData(0), sr = buf.sampleRate;
      const step = (60 / p.bpm) / 4;                 // one 16th note
      const off = p.beatOffset || 0;
      const n = Math.max(1, Math.ceil((buf.duration - off) / step));
      const peaks = [];
      // lead-in before beat 1 keeps its own buckets so nothing is lost off the front
      if(off > 0.001){
        const lead = Math.max(1, Math.round(off / step));
        for(let k=0;k<lead;k++){
          const a = Math.floor((off * k/lead) * sr), b = Math.floor((off * (k+1)/lead) * sr);
          let mx = 0; for(let j=a;j<b;j+=3){ const v = Math.abs(ch[j]); if(v>mx) mx=v; }
          peaks.push(Math.round(mx*1000)/1000);
        }
      }
      for(let k=0;k<n;k++){
        const a = Math.floor((off + k*step) * sr), b = Math.min(ch.length, Math.floor((off + (k+1)*step) * sr));
        let mx = 0; for(let j=a;j<b;j+=3){ const v = Math.abs(ch[j]); if(v>mx) mx=v; }
        peaks.push(Math.round(mx*1000)/1000);
      }
      this._peakMax = null;
      this.updateProject(pr => ({ ...pr, peaks, peaksGridAligned: true }), () => this._draw());
    } catch(err){ console.warn('peak realign failed', err); }
    finally { this._realigning = false; }
  }
  buildPeaks(ch, N){
    const bin = Math.floor(ch.length / N) || 1;
    const peaks = new Array(N).fill(0);
    let max = 0;
    for(let i=0;i<N;i++){
      let m = 0; const s = i*bin;
      for(let j=0;j<bin;j++){ const v = Math.abs(ch[s+j]||0); if(v>m) m=v; }
      peaks[i] = m; if(m>max) max = m;
    }
    if(max>0) for(let i=0;i<N;i++) peaks[i] = Math.round(peaks[i]/max * 100) / 100;
    return peaks;
  }
  analyze(buf){
    const sr = buf.sampleRate;
    const ch = buf.getChannelData(0);
    const hop = 512;
    const n = Math.floor(ch.length / hop);
    const env = new Float32Array(n);
    let prev = 0;
    for(let i=0;i<n;i++){
      let e = 0; const s = i*hop;
      for(let j=0;j<hop;j++){ const v = ch[s+j]||0; e += v*v; }
      e = Math.sqrt(e/hop);
      env[i] = Math.max(0, e - prev); prev = e;
    }
    const envSr = sr / hop;
    // Precise tempo: autocorrelation over the onset novelty curve, 60–180 BPM
    // search window, log-domain tempo prior, octave (half/double-time)
    // verification, then parabolic interpolation → BPM to two decimals.
    const ac = (lag) => { let sum = 0; for(let i=0;i<n-lag;i++) sum += env[i]*env[i+lag]; return sum; };
    const acN = (lag) => ac(lag) / Math.max(1, n - lag); // normalized — removes the short-lag bias
    const minLag = Math.max(2, Math.round(envSr * 60 / 180));
    const maxLag = Math.max(minLag + 1, Math.round(envSr * 60 / 60));
    const prior = (bpm) => Math.exp(-0.5 * Math.pow(Math.log2(bpm/120) / 0.9, 2));
    let best = -1, bestLag = minLag;
    for(let lag=minLag; lag<=maxLag; lag++){
      const v = acN(lag) * prior(60 * envSr / lag);
      if(v > best){ best = v; bestLag = lag; }
    }
    // resolve octave errors (the classic half/double-time confusion): weigh the period
    // and its half & double, nudging toward the 90–180 BPM foot-tapping range — but only
    // when that octave actually carries energy, so genuine slow songs stay slow.
    const octs = [bestLag, Math.round(bestLag/2), bestLag*2].filter(l => l >= 2 && l < n);
    let chosen = bestLag, cbest = -1;
    for(const l of octs){
      const bpm = 60 * envSr / l;
      const inRange = (bpm >= 90 && bpm <= 180) ? 1.3 : 1.0;
      const v = acN(l) * prior(bpm) * inRange;
      if(v > cbest){ cbest = v; chosen = l; }
    }
    bestLag = chosen;
    // parabolic interpolation around the winning lag for sub-frame precision
    let lagF = bestLag;
    const y0 = ac(bestLag - 1), y1 = ac(bestLag), y2 = ac(bestLag + 1);
    const denom = y0 - 2*y1 + y2;
    if(denom !== 0){ const d = 0.5 * (y0 - y2) / denom; if(isFinite(d) && Math.abs(d) < 1) lagF = bestLag + d; }
    let bpm = Math.round((60 * envSr / lagF) * 100) / 100;
    const periodFrames = envSr * 60 / bpm;
    let bestOff = 0, bestScore = -1;
    for(let o=0; o<periodFrames; o++){
      let sum = 0;
      for(let k=0; k*periodFrames + o < n; k++) sum += env[Math.floor(k*periodFrames + o)] || 0;
      if(sum>bestScore){ bestScore = sum; bestOff = o; }
    }
    return { bpm, offset: Math.round(bestOff / envSr * 100) / 100, peaks: this.buildPeaks(ch, 2600), novelty: this._downsampleNovelty(env, envSr), noveltySr: this._novSr(envSr) };
  }
  _novSr(envSr){ const step = Math.max(1, Math.round(envSr / 30)); return Math.round(envSr / step * 100) / 100; }
  // downsample the onset-novelty curve to ~30 Hz, normalized 0–1, for section snapping
  _downsampleNovelty(env, envSr){
    const n = env.length; const step = Math.max(1, Math.round(envSr / 30));
    const nov = []; let mx = 1e-6;
    for(let i=0;i<n;i+=step){ let s = 0; for(let j=0;j<step && i+j<n;j++) s = Math.max(s, env[i+j]); nov.push(s); if(s>mx) mx=s; }
    for(let i=0;i<nov.length;i++) nov[i] = Math.round(nov[i]/mx*1000)/1000;
    return nov;
  }

  // ---------- drawing ----------
  _draw(){
    const c = this.canvasRef.current; if(!c) return;
    const p = this.state.project;
    const wCss = this.state.timelineWidth || c.clientWidth || 800;
    const H = 200;
    const dpr = window.devicePixelRatio || 1;
    if(c.width !== Math.round(wCss*dpr) || c.height !== Math.round(H*dpr)){ c.width = Math.round(wCss*dpr); c.height = Math.round(H*dpr); }
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,wCss,H);
    ctx.fillStyle = '#0E0B12'; ctx.fillRect(0,0,wCss,H);
    const dur = p.duration || 0;
    // stem lanes: the master keeps the top lane and every stem in view shares the height evenly
    const stemLanes = this._stems ? this._stemView().lanes : [], laneH = H / (1 + stemLanes.length);
    // lane divider
    ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, laneH/2); ctx.lineTo(wCss, laneH/2); ctx.stroke();
    // beat grid
    if(p.beatGridOn && p.bpm && dur){
      const period = 60 / p.bpm;
      const beatPx = period / dur * wCss;
      let beat = 0, t = p.beatOffset || 0;
      const showLabels = this.props.showBeatLabels ?? true;
      // 16th-note micro-grid — only readable at deep zoom (~28px+ per beat)
      const off0 = p.beatOffset || 0;
      if(beatPx >= 28){
        ctx.strokeStyle = 'rgba(255,255,255,.05)';
        ctx.lineWidth = 1;
        // the grid runs the length of the track — back through the intro as well as forward
        const q0 = off0 - Math.ceil(off0 / (period/4)) * (period/4);
        for(let q = q0; q <= dur; q += period/4){
          if(q < 0) continue;
          const x = q/dur * wCss;
          ctx.beginPath(); ctx.moveTo(x, H*0.25); ctx.lineTo(x, H); ctx.stroke();
        }
      }
      // start the beat walk at the first beat line at or before 0:00
      beat = -Math.ceil(off0 / period);
      t = off0 + beat * period;
      while(t <= dur){
        if(t < -0.0001){ beat++; t = off0 + beat*period; continue; }
        const x = t/dur * wCss;
        const downbeat = beat % this._beatsPerBar() === 0;
        // hierarchy: downbeat = thicker red anchor · beats 2/3/4 = thin white
        ctx.strokeStyle = downbeat ? 'rgba(255,51,102,.42)' : 'rgba(255,255,255,.1)';
        ctx.lineWidth = downbeat ? (beatPx >= 20 ? 2 : 1.4) : 1;
        ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke();
        if(downbeat && showLabels && (wCss > 900 || beatPx >= 20)){
          ctx.fillStyle = 'rgba(255,79,163,.55)'; ctx.font = '9px JetBrains Mono, monospace';
          ctx.fillText(String(Math.floor(beat/this._beatsPerBar()) + 1), x+3, 11);
        }
        beat++; t = (p.beatOffset||0) + beat*period;
      }
    }
    // lyric-group spans — coloured regions + top strip with tight start/stop labels
    const microStep = this.state.subTab === 'design' && (((this.state.subStepT||{})[2]) || 1) === 1;
    if(dur && (p.lyricGroups||[]).length && (this.state.subTab === 'lyrics' || this.state.lbMode || microStep)){
      const lgCols = SECTION_PALETTE;
      this._lyricGroups().forEach((g, i) => {
        const x0 = g.start/dur*wCss, x1 = g.end/dur*wCss, c = lgCols[i % lgCols.length];
        ctx.fillStyle = c + '38'; ctx.fillRect(x0, 0, Math.max(1, x1-x0), H);   // micro sectioning: each section shaded in its own colour
        ctx.fillStyle = c; ctx.fillRect(x0, 0, Math.max(1, x1-x0), 4);
        ctx.strokeStyle = c; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x0,0); ctx.lineTo(x0,H); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x1,0); ctx.lineTo(x1,H); ctx.stroke();
        if(x1 - x0 > 70){
          ctx.fillStyle = c; ctx.font = '9px JetBrains Mono, monospace';
          ctx.fillText((i+1) + ' · ' + fmtClock(g.start) + '–' + fmtClock(g.end), x0 + 4, 15);
        }
      });
    }
    // waveform — grey/uncoloured by default; a region colours in only once the card
    // covering it is locked (completed).
    const peaks = p.peaks || [];
    const mid = laneH/2;
    const acc = this.accent();
    // every section's span is coloured in as soon as it exists (locking shows green on the card bar)
    // pink levels: 1 = plain song · 2 = inside a finished macro section · 3 (darkest) = under a shot card (locked or not)
    const cardIvs = (p.sections || []).filter(s => !s.undated && s.end > s.start).map(s => [s.start, s.end]);
    const macroIvs = (this.state.mbMode || this.state.setMacroActive) ? [] : (p.macro || []).filter(m => m.end > m.start).map(m => [m.start, m.end]);
    const PINK = [['#F7A6D2', 0.26], ['#F06CB5', 0.55], ['#D9348F', 0.95]];
    if(peaks.length && dur){
      const bw = wCss / peaks.length;
      // every bar is scaled against the song's loudest point, which reaches 94% of the
      // lane — the wave fills the lane instead of sitting in a thin band
      let pk = 0; for(let i=0;i<peaks.length;i++){ if(peaks[i] > pk) pk = peaks[i]; }
      const norm = pk > 0 ? (laneH * 0.94) / pk : laneH * 0.80;
      for(let i=0;i<peaks.length;i++){
        const x = i * bw;
        const h = Math.max(1, peaks[i] * norm);
        const t = (i + 0.5) / peaks.length * dur;
        const lv = cardIvs.some(([a,b]) => t >= a && t < b) ? 2 : (macroIvs.some(([a,b]) => t >= a && t < b) ? 1 : 0);
        ctx.fillStyle = PINK[lv][0]; ctx.globalAlpha = PINK[lv][1];
        ctx.fillRect(x, mid - h/2, Math.max(0.6, bw*0.8), h);
      }
      ctx.globalAlpha = 1;
    }
    // stem lanes under the master, each in its chip colour, scaled to its own loudest point
    stemLanes.forEach((id, k) => {
      const y0 = laneH * (k + 1), st = this._stems[id], def = STEM_DEF[id] || { color: '#BFB0C4' };
      ctx.fillStyle = '#0B0910'; ctx.fillRect(0, y0, wCss, laneH);
      ctx.strokeStyle = def.color + '66'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, y0 + 0.5); ctx.lineTo(wCss, y0 + 0.5); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.beginPath(); ctx.moveTo(0, y0 + laneH/2); ctx.lineTo(wCss, y0 + laneH/2); ctx.stroke();
      const sp = (st && st.peaks) || []; if(!sp.length || !dur) return;
      let pk = 0; for(let i = 0; i < sp.length; i++) if(sp[i] > pk) pk = sp[i];
      const norm = pk > 0 ? (laneH * 0.9) / pk : 0, bw = wCss / sp.length, m = y0 + laneH/2;
      const quiet = !this._mix()[id];
      ctx.fillStyle = def.color; ctx.globalAlpha = quiet ? 0.3 : 0.85;
      for(let i = 0; i < sp.length; i++){ const h = Math.max(1, sp[i] * norm); ctx.fillRect(i * bw, m - h/2, Math.max(0.6, bw*0.8), h); }
      ctx.globalAlpha = 1;
    });
    // auto-slice guides — hierarchy: taller + bolder = higher structural level.
    // beat = short/thin (micro-grid), bar = mid, 8/16-bar phrase = full-height/boldest.
    if(dur){
      const order = ['beat','backbeat','macro','bar','2bar','4bar','8bar','16bar','24bar'];   // 16th / 8th drawn faint
      const guides = (this.state.view === 'lyricbounds') ? []
        : [...(p.sliceGuides || [])].sort((a,b) => order.indexOf(a.div) - order.indexOf(b.div));
      for(const g of guides){
        // musical guides recompute from the CURRENT bpm/time-sig — a cached length taken
        // at add time drifts off the grid as soon as either changes
        const pt = g.div != null ? this._divPattern(g.div) : { period: parseFloat(g.len), offsets: [0] };
        if(!pt || !pt.period || pt.period <= 0) continue;
        const len = pt.period;
        const d = MUSICAL_DIV_MAP[g.div] || {};
        const is16 = g.div === '16th' || g.div === '8th';
        // rank 0 (Beat) … 1 (Phrase 24): height 26%→84%, width 1→2.6px, opacity .32→.82
        const rank = Math.max(0, order.indexOf(g.div)) / (order.length - 1);
        const frac = is16 ? 0.18 : (0.26 + rank * 0.58);   // taller as rank climbs (only hand-placed markers reach the top)
        const y0 = H * (1 - frac);
        const gc = d.color || g.color || '#E2A6FF';            // every marker level keeps its own colour
        ctx.strokeStyle = gc;
        ctx.shadowColor = gc; ctx.shadowBlur = is16 ? 0 : 6;
        if(is16){
          const gap = len / dur * wCss;                      // px between subdivision lines
          if(gap < 1.2){ continue; }                          // denser than a pixel: skip
          ctx.globalAlpha = Math.max(0.08, Math.min(0.26, 0.26 * (gap / 10)));
          ctx.lineWidth = 1.2;
        } else {
          ctx.globalAlpha = 0.8 + rank * 0.2;               // brighter + bolder as rank climbs
          ctx.lineWidth = 1.8 + rank * 2.2;
        }
        // beat 1 IS the first marker, then every interval from there
        const start = p.beatOffset || 0;
        ctx.beginPath();
        for(let k=0, t0=start; t0<dur; k++, t0=start + k*len){
          for(const o of pt.offsets){
            const t = t0 + o; if(t >= dur) break;
            const x = Math.round(t/dur * wCss) + 0.5;
            ctx.moveTo(x,y0); ctx.lineTo(x,H);
          }
        }
        ctx.stroke();
        ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      }
    }
    // individual placed markers — white, capped semicircle over the top edge
    if(dur){
      for(const mt of (p.placedMarks || [])){
        const x = mt/dur * wCss;
        ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = 0.9; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x, 7); ctx.lineTo(x, H); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(x, 7, 5, Math.PI, 2*Math.PI); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    // Set-macro mode: draw each placed boundary + its section name filling the title bar L→R
    if(dur && this.state.setMacroActive){
      const bounds = this.state.setMacroBounds || [0];
      const names = this.state.setMacroNames || [];
      ctx.font = '600 12px system-ui, sans-serif'; ctx.textBaseline = 'middle';
      for(let i=0;i<bounds.length;i++){
        const x = bounds[i]/dur * wCss;
        ctx.strokeStyle = '#6E8BFF'; ctx.globalAlpha = 1; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
        ctx.fillStyle = '#6E8BFF';
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x+9, 0); ctx.lineTo(x, 10); ctx.closePath(); ctx.fill();
        // label the section that STARTS at this boundary (the one currently being placed lands next)
        if(names[i]){
          const xEnd = (i+1 < bounds.length ? bounds[i+1] : dur)/dur * wCss;
          const active = i === bounds.length - 1;
          ctx.globalAlpha = active ? 1 : 0.75;
          ctx.fillStyle = active ? '#FFF4F7' : 'rgba(255,255,255,.85)';
          ctx.save(); ctx.beginPath(); ctx.rect(x+5, 0, Math.max(0, xEnd-x-8), 22); ctx.clip();
          ctx.fillText((active ? '▸ ' : '') + names[i], x+7, 12);
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      }
    }
  }
  // If the marker sits on a section/bracket start, SPACE plays just that span and
  // auto-stops at its closing barrier (smallest matching span wins — card over bracket).
  _rangeAtMarker(){
    const m = this.marker; if(m == null) return null;
    const p = this.state.project;
    let best = null;
    for(const s of [...p.sections, ...(p.macro||[])]){
      if(Math.abs(s.start - m) < 0.06 && s.end > s.start){
        if(!best || (s.end - s.start) < (best.end - best.start)) best = s;
      }
    }
    return best;
  }
  // manual sectioning: the section the playhead sits in (smallest span wins)
  _manualSecAt(t){
    const st = this.state, p = st.project;
    let list = null;
    if(st.lbMode) list = p.lyricGroups || [];
    else if(st.mbMode) list = p.macro || [];
    else if(st.cardMode) list = p.sections || [];
    if(!list) return null;
    let best = null;
    for(const x of list){
      if(t >= x.start - 0.02 && t < x.end - 0.02 && x.end > x.start){
        if(!best || (x.end - x.start) < (best.end - best.start)) best = x;
      }
    }
    return best;
  }
  onTogglePlay = () => {
    if(!this.audio){ return; }
    if(this._ws){ const t = this._wsTime(); if(this._activeId != null) this.marks[this._activeId] = t; this._stopWS(); this._activeId = null; this.audio.currentTime = t; this.setState({ playing: false, activePlayId: null, currentTime: t }); return; }
    if(this.audio.paused){
      // while manually sectioning, playback stops at the end of the section it starts in
      const sec = this._manualSecAt(this.audio.currentTime);
      if(sec){
        this._playUntil = sec.end; this._activeId = null; this._liveSecId = sec.id;
        this.audio.play(); this.setState({ playing: true, activePlayId: null });
        return;
      }
      this._liveSecId = null;
      // The transport plays the SONG — it never stops at a section edge. (It used to cap
      // at whatever span the marker sat in, so starting at 0:00 stopped at the Intro's
      // end.) Per-card play buttons still audition a single span via playRange().
      this._playUntil = null; this._activeId = null;
      this.audio.play(); this.setState({ playing: true, activePlayId: this._activeId });
    } else {
      this._playUntil = null; this._activeId = null;
      this.audio.pause(); this.setState({ playing: false, activePlayId: null });
    }
  }
  // play/pause a single range (card or bracket). Resumes from where it last stopped —
  // so after extending the end, pressing play picks up at the previous end and finishes out.
  // Pausing a RESUMED play (one that started mid-clip) rewinds the clip to its start,
  // so the next press starts the whole clip over instead of finishing out the rest.
  playRange(id, start, end){
    if(!this.audio){ alert('Re-upload the audio file to enable playback.'); return; }
    this.marker = start;
    if(this.state.playing && this._activeId === id){
      const at = this._ws ? this._wsTime() : this.audio.currentTime;
      this._stopWS(); this.audio.pause(); this._playUntil = null; this._activeId = null;
      // resumed mid-clip → this pause resets the play point to the clip's beginning
      this.marks[id] = this._resumedMidClip === id ? start : at;
      this._resumedMidClip = null;
      this.setState({ playing: false, activePlayId: null }); return;
    }
    this._stopWS();
    let from = this.marks[id];
    this._resumedMidClip = (from != null && from > start + 0.001 && from < end - 0.02) ? id : null;
    if(from == null || from <= start + 0.001 || from >= end - 0.02) from = start;
    this._activeId = id;
    // Sample-accurate: play the span straight from the decoded audio. The <audio> element
    // seeks MP3s by estimate (often off by up to a second), which made the next card start
    // with the last word of the one before it.
    const buf = this._dlBuf;
    if(buf){
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        const ctx = this._wsCtx || (this._wsCtx = new AC());
        if(ctx.state === 'suspended') ctx.resume();
        const src = ctx.createBufferSource(); src.buffer = buf;
        const g = ctx.createGain(); g.gain.value = this.state.muted ? 0 : (this.state.volume == null ? 1 : this.state.volume);
        src.connect(g); g.connect(ctx.destination);
        const lead = 0.02, rate = this.state.playRate || 1;
        src.playbackRate.value = rate;
        src.start(ctx.currentTime + lead, from, Math.max(0.01, end - from));
        this._ws = { src, gain: g, t0: ctx.currentTime + lead, from, end, id, rate };
        src.onended = () => { if(this._ws && this._ws.src === src) this._finishWS(); };
        this.audio.pause(); this._playUntil = null;
        this.setState({ playing: true, activePlayId: id });
        return;
      } catch(err){ console.warn('range playback fell back to <audio>', err); this._ws = null; }
    } else {
      // decode once in the background so the next press is sample-accurate
      if(!this._wsDecoding){ this._wsDecoding = true; idbGet('current').then(b => b ? this._decodedAudio() : null).catch(() => null).finally(() => { this._wsDecoding = false; }); }
    }
    this._playUntil = end;
    this.seek(from);
    this.audio.play(); this.setState({ playing: true, activePlayId: id });
  }
  _wsTime(){ const w = this._ws; if(!w || !this._wsCtx) return 0; return Math.min(w.end, Math.max(w.from, w.from + (this._wsCtx.currentTime - w.t0) * (w.rate || 1))); }
  _stopWS(){ const w = this._ws; if(!w) return; this._ws = null; try { w.src.onended = null; w.src.stop(); } catch(err){} try { w.src.disconnect(); w.gain.disconnect(); } catch(err){} }
  _finishWS(){
    const w = this._ws; if(!w) return;
    this._stopWS();
    if(this._activeId != null) this.marks[this._activeId] = w.end;
    this._activeId = null;
    if(this.audio) this.audio.currentTime = w.end;
    this._setPlayhead(w.end); if(this.timeLabelRef.current) this.timeLabelRef.current.textContent = fmtClock(w.end);
    this.setState({ playing: false, activePlayId: null, currentTime: w.end });
  }
  // reset to the beginning: stop playback, marker + playhead back to 0
  _sectionStops(){
    const p = this.state.project, out = [0];
    (p.macro||[]).forEach(m => out.push(m.start, m.end));
    (p.lyricGroups||[]).forEach(g => out.push(g.start, g.end));
    (p.sections||[]).forEach(c => out.push(c.start));
    if(p.duration) out.push(p.duration);
    return [...new Set(out.map(t => Math.round(t*1000)/1000))].sort((a,b)=>a-b);
  }
  onPrevSection = () => {
    const t = this.state.currentTime || 0, stops = this._sectionStops();
    let target = 0;
    for(const s of stops){ if(s < t - 0.35) target = s; else break; }
    this.marker = target; this._clickStart = target; this.seek(target);
  }
  onNextSection = () => {
    const t = this.state.currentTime || 0, stops = this._sectionStops();
    const nxt = stops.find(s => s > t + 0.05);
    if(nxt == null) return;
    this.marker = nxt; this._clickStart = nxt; this.seek(nxt);
  }
  _setVol(v){ v = Math.round(Math.max(0, Math.min(1, v)) * 10) / 10; if(this.audio){ this.audio.volume = v; this.audio.muted = false; } this.setState({ volume: v, muted: false }); }
  onVolDown = () => this._setVol((this.state.volume == null ? 1 : this.state.volume) - 0.1);
  onVolUp = () => this._setVol((this.state.volume == null ? 1 : this.state.volume) + 0.1);
  onVolume = (e) => { const v = Math.max(0, Math.min(1, parseFloat(e.target.value))); if(this.audio) this.audio.volume = v; this.setState({ volume: v, muted: v === 0 ? this.state.muted : false }); if(this.audio) this.audio.muted = false; }
  onToggleMute = () => this.setState(st => { const m = !st.muted; if(this.audio) this.audio.muted = m; return { muted: m }; });
  onZoomReset = () => this.setState({ zoom: 1 }, () => this._measure());
  onToggleFollow = () => this.setState(st => ({ followOn: st.followOn === false ? true : false }));
  onResetToStart = () => {
    if(this.audio) this.audio.pause();
    this._playUntil = null; this._activeId = null;
    this.marker = 0;
    this.seek(0);
    this.setState({ playing: false, activePlayId: null });
  }
  seek(t){
    if(this._ws){ this._stopWS(); this._activeId = null; if(this.state.playing) this.setState({ playing: false, activePlayId: null }); }
    t = Math.max(0, Math.min(this.state.project.duration||0, t));
    if(this.audio) this.audio.currentTime = t;
    this._setPlayhead(t);
    if(this.timeLabelRef.current) this.timeLabelRef.current.textContent = fmtClock(t);
    this.setState({ currentTime: t });
  }
  // Spacebar double-tap: stop and reset the playhead to the marker (or the start)
  // triple-tap SPACE: jump to the next section start ahead of where the taps began
  _tripleSpace(){
    const o = this._tapOrigin || { t: this.state.currentTime || 0, playing: false };
    const nxt = this._sectionStops().find(x => x > o.t + 0.05);
    if(nxt == null) return;                                   // nothing ahead — stay put
    if(this.audio) this.audio.pause();
    this._playUntil = null;
    this.marker = nxt; this.seek(nxt);
    if(o.playing && this.audio){ const pr = this.audio.play(); if(pr && pr.catch) pr.catch(() => {}); this.setState({ playing: true }); }
    else this.setState({ playing: false });
  }
  _doubleSpace(){
    const wasPlaying = !!(this.audio && !this.audio.paused);
    if(this._sectioningActive() && this._lastDropT != null){
      if(this.audio) this.audio.pause();
      this._playUntil = null;
      this.marker = this._lastDropT; this.seek(this._lastDropT);
      if(wasPlaying && this.audio){ const pr = this.audio.play(); if(pr && pr.catch) pr.catch(() => {}); this.setState({ playing: true }); }
      else this.setState({ playing: false });
      return;
    }
    if(this.audio) this.audio.pause();
    this._playUntil = null;
    const t = this.state.currentTime || 0;
    const stops = this._sectionStops();
    if(wasPlaying){
      // restart the section we're inside
      let start = 0;
      for(const x of stops){ if(x <= t + 0.02) start = x; else break; }
      this.marker = start; this.seek(start);
      this.setState({ playing: false });
    } else {
      // paused → jump to the next section start
      const nxt = stops.find(x => x > t + 0.05);
      const target = nxt != null ? nxt : t;
      this.marker = target; this.seek(target);
      this.setState({ playing: false });
    }
  }

  // ---------- snapping ----------
  // Snap a time to the nearest marker of any kind (beat grid, slice guides, bracket
  // & card boundaries, track ends) within ~8px. Returns t unchanged if none is close.
  snapTime(t, excludeId){
    const p = this.state.project; const dur = p.duration || 0; if(!dur) return t;
    const w = this.state.timelineWidth || 800;
    let bestT = t, bestD = (3 / w) * dur;
    const consider = (m) => { if(m < 0 || m > dur) return; const d = Math.abs(m - t); if(d < bestD){ bestD = d; bestT = m; } };
    if(p.beatGridOn && p.bpm){ const per = 60 / p.bpm, off = p.beatOffset || 0, k = Math.round((t - off) / per); consider(off+(k-1)*per); consider(off+k*per); consider(off+(k+1)*per); }
    for(const g of (p.sliceGuides || [])){ const pt = g.div != null ? this._divPattern(g.div) : { period: parseFloat(g.len), offsets: [0] }; if(pt && pt.period > 0){ const off = p.beatOffset || 0; const k = Math.floor((t - off) / pt.period); for(const kk of [k-1, k, k+1]) for(const o of pt.offsets) consider(off + kk*pt.period + o); } }
    for(const m of (p.macro || [])){ consider(m.start); consider(m.end); }
    for(const s of p.sections){ if(s.id === excludeId) continue; consider(s.start); consider(s.end); }
    consider(0); consider(dur);
    return bestT;
  }

  // ---------- waveform interaction ----------
  // Plain click = seek + drop a (snapped) marker. Ctrl/⌘-drag = select a region with a
  // white shade, then spawn a card on release (Part A: Waveform Control Command).
  onDismissB1Warn = () => this.setState({ b1Warn: null });
  onRearmB1 = () => this.setState({ b1Warn: null }, () => { if(!this.state.armBeat1) this.onArmBeat1(); });
  onWaveDown = (e) => {
    const dur = this.state.project.duration;
    if(!dur) return;
    const rect = this.overlayRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const t = this.snapTime(x / rect.width * dur);
    if(this.state.armBeat1 && this.state.project.bpm){
      // Beat 1 is the ORIGIN, not just a phase: the point you click becomes the start of
      // the song for every grid line, marker and snap. (It used to be wrapped back into
      // the first beat period, which put the whole grid near 0:00 instead of your click.)
      let off = round3(x / rect.width * dur);
      if(this.state.project.bpm){
        const six = (60 / this.state.project.bpm) / 4;          // one 1/16 note
        const base = this.state.project.beatOffset || 0;        // current grid origin
        off = round3(Math.max(0, base + Math.round((off - base) / six) * six));
      }
      this.updateProject(p => ({ ...p, beatOffset: off, beat1Manual: true }), () => { this._draw(); this._realignPeaks(); });
      {
        const pj = this.state.project;
        const vocalStart = Math.min(...[
          ...((pj.lyricGroups||[]).map(g => g.start)),
          ...((this._alignment && this._alignment.words) ? this._alignment.words.map(w => w.start) : []),
          Infinity ]);
        const late = off > dur * 0.25;
        const afterVocals = isFinite(vocalStart) && vocalStart > 0.5 && off > vocalStart + 0.05;
        this.setState({ b1Warn: (late || afterVocals)
          ? (afterVocals ? 'Beat 1 lands after the vocals have already begun.' : 'Beat 1 lands more than a quarter of the way into the song.')
          : null });
      }
      this.setState(st => ({ armBeat1: false, zoom: 10, b1Waiting: false }), () => {
        this._measure();
        // Beat 1 is also the top of Verse 1 — everything before it is the Intro.
        if((this.state.wfStep||1) === 1 && (this.state.subStep||1) === 3) this._advanceSub(4);
      });
      return;
    }
    if(e.ctrlKey || e.metaKey){
      // Ctrl/⌘-click ARMS the section: this point is the start and it stays armed — play,
      // pause, scrub, take as long as you like. The next plain click closes the section.
      this._selRect = rect;
      this._selAnchor = t;
      this._selEndT = t;
      this._updateSel(t, t);
      this.marker = t; this.seek(t);
      this.setState({ pendingStart: t });
      window.addEventListener('pointermove', this._onSelMove);
      window.addEventListener('pointerup', this._onSelUpArm);
      return;
    }
    // a section is armed → this click is its END
    if(this.state.pendingStart != null){
      const a = this.state.pendingStart;
      if(Math.abs(t - a) >= 0.05){
        const lo = Math.min(a,t), hi = Math.max(a,t);
        this.setState({ pendingStart: null, dragRange: null }, () => {
          this._clearSel();
          this._spawnFromRange(lo, hi);
        });
        this.marker = t; this.seek(t);
        return;
      }
    }
    this.marker = t; this._clickStart = t;
    this.seek(t);
  }
  // double-click = drop a persistent individual beat marker (snapped to the nearest beat)
  onWaveDouble = (e) => {
    const dur = this.state.project.duration; if(!dur) return;
    const rect = this.overlayRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const raw = x / rect.width * dur;
    let t = e.altKey ? round3(raw) : this._snapBeat(raw);     // Alt-double-click = exactly where you clicked
    t = round3(Math.max(0, Math.min(dur, t)));
    if(this.state.setMacroActive){ this._setMacroBoundary(t); return; } // mode: set a section boundary
    const tol = Math.max(0.02, 7 / rect.width * dur);         // ~7px either side counts as "on" a marker
    this.updateProject(p => {
      const marks = p.placedMarks || [];
      const near = marks.find(m => Math.abs(m - raw) < tol);
      return { ...p, placedMarks: near != null ? marks.filter(m => m !== near) : [...marks, t].sort((a,b)=>a-b) };
    }, () => this._draw());
  }
  _updateSel(a, b){
    const dur = this.state.project.duration || 1;
    const lo = Math.min(a,b), hi = Math.max(a,b);
    const el = this.selectionRef.current; if(!el) return;
    el.style.display = 'block';
    el.style.left = (lo/dur*100) + '%';
    el.style.width = ((hi-lo)/dur*100) + '%';
  }
  _onSelMove = (e) => {
    const rect = this._selRect; if(!rect) return;
    const dur = this.state.project.duration || 0;
    let x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    this._selEndT = this.snapTime(x / rect.width * dur);
    this._updateSel(this._selAnchor, this._selEndT);
  }
  _onSelUp = () => {
    window.removeEventListener('pointermove', this._onSelMove);
    window.removeEventListener('pointerup', this._onSelUp);
    this._clearSel();
    const lo = Math.min(this._selAnchor, this._selEndT), hi = Math.max(this._selAnchor, this._selEndT);
    this.marker = hi;
    if(hi - lo >= 0.05) this._spawnFromRange(lo, hi);
  }
  // release after a Ctrl/⌘ press: a real drag spawns immediately, a plain click stays
  // ARMED so the next click anywhere on the waveform closes the section.
  _onSelUpArm = () => {
    window.removeEventListener('pointermove', this._onSelMove);
    window.removeEventListener('pointerup', this._onSelUpArm);
    const lo = Math.min(this._selAnchor, this._selEndT), hi = Math.max(this._selAnchor, this._selEndT);
    if(hi - lo >= 0.05){
      this.marker = hi;
      this._clearSel();
      this.setState({ pendingStart: null });
      this._spawnFromRange(lo, hi);
    }
  }
  _clearSel(){ const el = this.selectionRef.current; if(el) el.style.display = 'none'; }
  _sectioningActive(){ const st = this.state; return !!(st.lbMode || st.mbMode || st.cardMode); }
  _spawnFromRange(lo, hi){
    this._lastDropT = round3(hi);                // double-tap SPACE returns here while sectioning
    if(this.state.lbMode){ this._addLyricGroup(lo, hi); return; }
    if(this.state.mbMode){ this._addMacroSpan(lo, hi); return; }
    this.logEvent('wave_ctrl_drag_card');
    this.spawnCard(round3(lo), round3(hi), this.state.waveKind === 'Special' ? 'Special' : 'Lyrical', { pending: true });
  }
  // ---------- edge drag (resize section/bracket title bars) ----------
  // Touching sections are INDEPENDENT by default. Use the boundary button to MERGE them
  // (then dragging a shared edge moves both) or SPLIT them apart again.
  mergeSetFor(kind){ return kind === 'macro' ? (this.state.project.macroMerges||[]) : (this.state.project.cardMerges||[]); }
  // The macro bracket a card belongs to. A SLICED card stays filed under the bracket its
  // parent card was in for as long as its midpoint sits inside the parent's footprint —
  // so the last slice of a verse card whose tail runs past the verse line doesn't jump
  // into the pre-chorus. Everything else: the bracket containing the card's midpoint.
  // The macro sections a card's DURATION falls in (overlap over a hair). The macro
  // sections cover the whole song, so time alone decides where a card belongs.
  _cardBrs(s, brs){
    if(!s || !(s.end > s.start)) return [];
    // lead-in / lead-out are never a card's section — they fold into the first / last card
    return (brs || []).filter(m => !isLeadBr(m) && Math.min(s.end, m.end) - Math.max(s.start, m.start) > 0.06);
  }
  // the section a card is filed under: the one its duration starts in (a card that spans
  // a line is a J/L card shown in both sections' colours)
  _homeBr(s, brs, tol){
    const hit = this._cardBrs(s, brs);
    if(hit.length) return hit[0];
    const t = tol || 0, mid = (s.start + s.end) / 2;
    return (brs || []).find(m => !isLeadBr(m) && mid >= m.start - t && mid < m.end + t) || null;
  }
  // a card's left stripe: green when locked, otherwise the colour of the macro section its
  // DURATION sits in — split half/half when the duration crosses a section line (J/L card)
  _stripeCss(s, fallback){
    if(s.locked) return `border-left:6px solid ${LOCK_GREEN};`;
    const brs = this._cardBrs(s, sanitizeMacro(this.state.project.macro || []));
    const col = (m) => m.color || COLOR_BY_TYPE[m.type] || fallback;
    if(!brs.length) return `border-left:6px solid ${fallback};`;
    if(brs.length === 1) return `border-left:6px solid ${col(brs[0])};`;
    const a = col(brs[0]), b = col(brs[brs.length - 1]);
    return `border-left:6px solid transparent;background-image:linear-gradient(to bottom, ${a} 0 50%, ${b} 50% 100%);background-size:6px 100%;background-repeat:no-repeat;background-origin:border-box;background-position:left top;`;
  }
  // id of the macro bracket a section belongs to (null if outside all brackets)
  bracketIdOf(s){
    const m = this._homeBr(s, sanitizeMacro(this.state.project.macro||[]));
    return m ? m.id : null;
  }
  boundaryNeighbor(kind, id, edge){
    const list = kind === 'macro' ? this.state.project.macro : this.state.project.sections;
    const me = list.find(x => x.id === id); if(!me) return null;
    let nb = null, key = null;
    if(edge === 'end'){ nb = list.find(x => x.id !== id && Math.abs(x.start - me.end) < 0.06); if(nb) key = id + '|' + nb.id; }
    else { nb = list.find(x => x.id !== id && Math.abs(x.end - me.start) < 0.06); if(nb) key = nb.id + '|' + id; }
    return nb ? { nb, key } : null;
  }
  _armNote(kind){ this.setState({ measureWarn: kind === 'lyric'
      ? '⚠ Micro sections can only be created or edited on the waveform once micro sectioning is armed — press “MANUAL CREATE MICRO SECTIONS →” in the Micro sections step of tab 2.'
      : '⚠ Macro sections can only be created or edited on the waveform once macro sectioning is armed — press “MANUAL EDIT OR CREATE MACRO SECTIONS →” in the Macro sections step of tab 2.' }); }
  onEdgeDown = (e) => {
    { const k = e.currentTarget.dataset.kind;
      if(k === 'lyric' && !this.state.lbMode){ e.preventDefault(); e.stopPropagation(); this._armNote('lyric'); return; }
      if(k === 'macro' && !this.state.mbMode && !this.state.setMacroActive){ e.preventDefault(); e.stopPropagation(); this._armNote('macro'); return; } }
    if(e.currentTarget.dataset.kind === 'lyric'){
      e.preventDefault(); e.stopPropagation();
      const id = e.currentTarget.dataset.id, edge = e.currentTarget.dataset.edge;
      const dur = this.state.project.duration;
      const host = this.overlayRef.current; if(!host || !dur) return;
      const rect = host.getBoundingClientRect();
      // Lyrical edges are SHARED boundaries: the line between two touching sections
      // moves as one, so no gap or overlap can open. A locked section pins every
      // boundary it owns — delete and re-span to place that line somewhere else.
      const srt = [...(this.state.project.lyricGroups||[])].sort((a,b)=>a.start-b.start);
      const si = srt.findIndex(x => x.id === id);
      const self = srt[si]; if(!self) return;
      // Lyrical sections are bounded by phonation and MAY overlap (a decay tail running
      // into the next section). Each edge moves alone, clamped only by its own card.
      const nb = null, shared = false;
      if(self.locked){ this._flashLyric([self.id]); return; }
      const lo = edge === 'start' ? 0 : self.start + 0.15;
      const hi = edge === 'start' ? self.end - 0.15 : dur;
      const move = (ev) => {
        const nx = Math.max(0, Math.min(rect.width, ev.clientX - rect.left));
        const nt = round3(Math.max(lo, Math.min(hi, this._snapBeat(nx / rect.width * dur))));
        this.updateProject(p => ({ ...p, lyricGroups: (p.lyricGroups||[]).map(q => {
          if(q.id === id) return { ...q, [edge]: nt };
          if(shared && q.id === nb.id) return { ...q, [edge === 'start' ? 'end' : 'start']: nt };
          return q;
        }) }), () => this._draw());
      };
      const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
        this.updateProject(p => ({ ...p, lyricGroups: (p.lyricGroups||[]).map(q => q.end > q.start + 0.04 ? q : { ...q, end: q.start + 0.05 }).sort((a,b)=>a.start-b.start) }),
          () => this._autoRealign()); };
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
      return;
    }
    e.stopPropagation(); e.preventDefault();
    const id = e.currentTarget.dataset.id, edge = e.currentTarget.dataset.edge, kind = e.currentTarget.dataset.kind;
    if(this.state.mergeMode && kind === 'card') return; // merge mode: barriers are for merging, not moving
    const list = kind === 'macro' ? this.state.project.macro : this.state.project.sections;
    const me = list.find(x => x.id === id);
    // locked sections can't be resized, but pressing their barrier still arms playback
    const isLocked = !!(me && me.locked);
    // merged neighbour moves together: brackets are ALWAYS merged (a shared barrier
    // expands one section and shrinks the other); cards auto-merge when both sit inside
    // the same macro bracket (keeps brackets gapless inside), else only when opted in.
    const bn = this.boundaryNeighbor(kind, id, edge);
    const sameBr = kind === 'card' && bn && me && this.bracketIdOf(me) && this.bracketIdOf(me) === this.bracketIdOf(bn.nb);
    const merged = bn && !(bn.nb.locked) && (kind === 'macro' || sameBr || this.mergeSetFor(kind).includes(bn.key));
    this._edge = { id, edge, kind, locked: isLocked, nbId: merged ? bn.nb.id : null, bn };
    this._edgeDownX = e.clientX; this._edgeDownY = e.clientY; this._edgeMoved = false;
    window.addEventListener('pointermove', this._onEdgeMove);
    window.addEventListener('pointerup', this._onEdgeUp);
  }
  // merge mode (max zoom): HOLD a touching barrier ~½s to merge · tap it TWICE to split
  onToggleMergeMode = () => {}; // merge mode removed — Merge next is the only merge
  setMerge(key, on){
    this.logEvent(on ? 'merge_cards' : 'split_cards');
    this.updateProject(p => { const arr = p.cardMerges || []; const has = arr.includes(key);
      if(on && !has) return { ...p, cardMerges: [...arr, key] };
      if(!on && has) return { ...p, cardMerges: arr.filter(k => k !== key) };
      return p; });
  }
  // merge mode: a plain CLICK on a connector toggles the link (merge ↔ split)
  onMergeHandleDown = (e) => {
    if(!this.state.mergeMode) return;
    e.preventDefault(); e.stopPropagation();
    const key = e.currentTarget.dataset.key;
    const merged = (this.state.project.cardMerges||[]).includes(key);
    this.setMerge(key, !merged);
  }
  onToggleKeys = () => this.setState(s => ({ showKeys: !s.showKeys }));
  // ---------- Tab mode: optional split of Phase 1 into 4 editor tabs ----------
  onToggleTabMode = () => {
    this.logEvent('toggle_tab_mode');
    this.setState(s => {
      const on = !s.tabMode;
      try { localStorage.setItem('mvp_tabmode_v1', on ? '1' : '0'); } catch(e){}
      return { tabMode: on };
    }, () => this._measure());
  }
  onSubTab = (e) => {
    const st = e.currentTarget.dataset.subtab;
    const p = this.state.project, from = this.state.subTab;
    if(st === 'gaps' && from === 'cards'){
      const sec = (p.sections||[]);
      if(sec.length && !sec.every(x => x.locked))
        alert('Heads up — some shot cards aren’t locked yet. You’ll probably want to check their durations and lock them first.');
    }
    // the four phase-1 tabs ARE the workflow steps
    const step = { setup: 1, design: 2, cards: 3, gaps: 4 }[st];
    if(step){ this.setState({ wfStep: step, subStep: 1 }); }
    const pane = (st === 'design') ? 'lyricbounds' : 'cards';
    this.setState({ subTab: st, activePane: pane }, () => this._measure());
  }
  // ensure the cards tab is visible before scrolling to something inside it
  // The pane carousel (activePane) and the sub-tab are independent. Jumping to a card
  // has to put BOTH on the shot cards, or the carousel slides to a pane the current
  // sub-tab isn't showing and you land on empty space.
  _ensureCardsTab(fn){
    if(this.state.subTab === 'cards') return false;
    this.setState({ subTab: 'cards', activePane: 'cards', wfStep: 3, subStep: 1 }, () => setTimeout(fn, 60));
    return true;
  }
  onToggleCaps = () => this.setState(s => ({ showCaps: !s.showCaps }));
  // card-list zoom: OUT only (1 = normal size) to see more of the sequence at once
  onCardZoomOut = () => this.setState(s => ({ cardZoom: Math.max(0.5, Math.round((s.cardZoom - 0.1)*10)/10 ) }));
  onCardZoomIn = () => this.setState(s => ({ cardZoom: Math.min(1, Math.round((s.cardZoom + 0.1)*10)/10 ) }));
  // play-bar nav dots — jump straight to the waveform / top of the cards panel
  onGoWave = () => {

    const el = this.scrollRef && this.scrollRef.current; if(!el) return;
    const r = el.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + r.top - 130, behavior: 'smooth' });
  }
  onGoCards = () => {
    if(this._ensureCardsTab(() => this.onGoCards())) return;
    const list = document.querySelector('[data-cardlist]'); if(!list) return;
    list.scrollTo({ top: 0, behavior: 'smooth' });
    const r = list.getBoundingClientRect();
    if(r.top < 90 || r.top > window.innerHeight - 120) window.scrollTo({ top: window.scrollY + r.top - 170, behavior: 'smooth' });
  }
  // page-jump scroll arrows on the card panel — a click advances a full page length
  onCardsScroll = () => this._updCardArrows();
  _updCardArrows(){
    const el = document.querySelector('[data-cardlist]');
    if(!el) return;
    const up = el.scrollTop > 6;
    const down = el.scrollTop + el.clientHeight < el.scrollHeight - 6;
    if(up !== this.state.cardsCanUp || down !== this.state.cardsCanDown) this.setState({ cardsCanUp: up, cardsCanDown: down });
  }
  onCardsPage = (e) => {
    const el = document.querySelector('[data-cardlist]');
    if(!el) return;
    const dir = e.currentTarget.dataset.dir === 'up' ? -1 : 1;
    el.scrollTo({ top: Math.max(0, Math.min(el.scrollHeight - el.clientHeight, el.scrollTop + dir * el.clientHeight * 0.95)), behavior: 'smooth' });
  }
  // ---------- background usage analytics (administrator) ----------
  // Logs the SEQUENCE of sectioning tools a user actually reaches for. View with
  // Ctrl+Shift+A. Stored separately from the project (mvp_analytics_v1).
  logEvent(name){
    try {
      const k = 'mvp_analytics_v1';
      const arr = JSON.parse(localStorage.getItem(k) || '[]');
      arr.push({ t: Date.now(), a: name });
      if(arr.length > 2000) arr.splice(0, arr.length - 2000);
      localStorage.setItem(k, JSON.stringify(arr));
    } catch(e){}
  }
  onToggleAdmin = () => this.setState(s => ({ showAdmin: !s.showAdmin }));
  onCopyAnalytics = () => {
    try { navigator.clipboard.writeText(localStorage.getItem('mvp_analytics_v1') || '[]'); } catch(e){}
  }
  onClearAnalytics = async () => {
    if(!await this._ask('Clear the recorded usage sequence?')) return;
    try { localStorage.setItem('mvp_analytics_v1', '[]'); } catch(e){}
    this.forceUpdate();
  }
  // unlock-all
  onUnlockAllMacro = () => { if(this._needChecks('macro', 'lock')) return; this._lockMacro(); }
  _lockMacro = () => this.updateProject(p => {
    const picked = this._checkedIn(p.macro||[]);
    const scope = picked.length ? p.macro.filter(m => picked.includes(m.id)) : p.macro;
    const anyLocked = scope.some(m => m.locked);
    return { ...p, macro: p.macro.map(m => (!picked.length || picked.includes(m.id)) ? { ...m, locked: !anyLocked } : m) };
  });
  onUnlockAllCards = () => { if(this._needChecks('cards', 'lock')) return; this._lockCards(); }
  _lockCards = async () => {
    const p0 = this.state.project, picked0 = this._checkedIn(p0.sections||[]);
    const scope0 = picked0.length ? p0.sections.filter(s => picked0.includes(s.id)) : p0.sections;
    const anyLocked = scope0.some(s => s.locked);
    // locking: cards over their model's max are sliced first (or left unlocked)
    const fit = anyLocked ? null : new Set(await this._lockGate(scope0.map(s => s.id), true));
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => (!picked0.length || picked0.includes(s.id)) && (anyLocked || fit.has(s.id)) ? { ...s, locked: !anyLocked } : s) }));
  }
  _onEdgeMove = (e) => {
    if(!this._edge || this._edge.locked) return; // locked: no resizing, arm-only
    if(Math.abs(e.clientX - this._edgeDownX) > 4 || Math.abs(e.clientY - this._edgeDownY) > 4) this._edgeMoved = true;
    if(!this._edgeMoved) return; // still just a click so far — don't resize yet
    const el = this.overlayRef.current; if(!el) return;
    const rect = el.getBoundingClientRect();
    const dur = this.state.project.duration || 0;
    let x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    this._edgeT = this.snapTime(x / rect.width * dur, this._edge.id);
    if(!this._edgeRAF) this._edgeRAF = requestAnimationFrame(() => { this._edgeRAF = null; this._applyEdge(); });
  }
  _applyEdge(){
    const d = this._edge; if(!d) return; let t = this._edgeT;
    // cards inside the same macro bracket must never overlap siblings — clamp the drag
    if(d.kind === 'card'){
      const p = this.state.project;
      const me = p.sections.find(x => x.id === d.id);
      const brId = me ? this.bracketIdOf(me) : null;
      if(me && brId){
        for(const o of p.sections){
          if(o.id === d.id || o.id === d.nbId || this.bracketIdOf(o) !== brId) continue;
          if(d.edge === 'end' && o.start >= me.end - 0.001 && t > o.start) t = o.start;
          if(d.edge === 'start' && o.end <= me.start + 0.001 && t < o.end) t = o.end;
        }
      }
    }
    const resize = (o) => { let s = o.start, e = o.end; if(d.edge === 'start') s = Math.min(t, e - 0.05); else e = Math.max(t, s + 0.05); return { ...o, start: round3(Math.max(0, s)), end: round3(e) }; };
    // when merged, move the neighbour's touching edge to the same time
    const moveNb = (o) => { if(d.edge === 'end') return { ...o, start: round3(Math.min(o.end - 0.05, t)) }; return { ...o, end: round3(Math.max(o.start + 0.05, t)) }; };
    const upd = (arr) => arr.map(x => x.id === d.id ? resize(x) : (d.nbId && x.id === d.nbId ? moveNb(x) : x));
    if(d.kind === 'macro') this.updateProject(p => ({ ...p, macro: upd(p.macro) }));
    else this.updateProject(p => ({ ...p, sections: upd(p.sections) }));
  }
  _onEdgeUp = () => {
    window.removeEventListener('pointermove', this._onEdgeMove);
    window.removeEventListener('pointerup', this._onEdgeUp);
    const d = this._edge;
    if(this._edgeRAF){ cancelAnimationFrame(this._edgeRAF); this._edgeRAF = null; this._applyEdge(); }
    const wasCard = d && d.kind === 'card';
    // drop any stale typed drafts for the dragged row so the list shows the new times
    if(d && d.kind === 'macro'){ delete this.macroDrafts[d.id]; if(d.nbId) delete this.macroDrafts[d.nbId]; }
    this._edge = null;
    if(wasCard) this.updateProject(p => ({ ...p, sections: [...p.sections].sort((a,b)=>a.start-b.start) }));
    // arm the section on ANY barrier press (click or drag): its start becomes the
    // active marker, so SPACE plays exactly that span and stops at the closing barrier
    if(d){
      const list = d.kind === 'macro' ? this.state.project.macro : this.state.project.sections;
      const me = list.find(x => x.id === d.id);
      if(me){ this.marker = me.start; if(!this.audio || this.audio.paused) this.seek(me.start); }
    }
  }
  // create a shot card. It takes EXACTLY its span: every unlocked card under it is
  // trimmed, split or removed, and the words sung inside the span move onto the new
  // card. A span that touches a LOCKED card is refused — locked cards never change.
  spawnCard(start, end, kind, opts){
    opts = opts || {};
    const meta = KIND_META[kind] || KIND_META['Lyrical'];
    const base = { id: uid(), kind, title: '', type: kind === 'Special' ? 'Drop' : (kind === 'Gap' || kind === 'Instrumental Gap' ? 'Interlude' : 'Verse'),
      label: kind, start, end, color: meta.color, lyrics: '', moodNotes: '',
      lane: meta.pos === 'bottom' ? 'bottom' : 'top', locked: false, pending: false, timeSet: true };
    const hit = this._lockedOverlaps(this.state.project.sections, start, end);
    if(hit.length){ this._warnLocked(hit, 'cut'); return null; }
    this.updateProject(p => {
      const covered = [];
      const rest = this._carveOverlap(p.sections, base, { covered });
      const sec = covered.length ? { ...base, ...this._wordsCard(covered) } : base;
      return { ...p, sections: [...rest, sec].sort((a,b)=>a.start-b.start) };
    });
    return base.id;
  }
  // locked cards a span would touch
  _lockedOverlaps(sections, a, b, exceptId){
    return (sections || []).filter(s => s.locked && !s.undated && s.id !== exceptId && s.end > a + 0.001 && s.start < b - 0.001);
  }
  _warnLocked(hit, verb){
    const chrono = this.state.project.sections.filter(s => !s.undated).sort((x,y)=>x.start-y.start).map(s => s.id);
    const line = (s) => '#' + (chrono.indexOf(s.id) + 1) + ' ' + (s.title || s.kind) + '  ' + fmtClock(s.start) + ' → ' + fmtClock(s.end);
    const one = hit.length === 1;
    const msg = 'That ' + verb + ' overlaps ' + (one ? 'a locked card' : hit.length + ' locked cards') + ': ' +
      hit.slice(0, 3).map(line).join(' · ') + (hit.length > 3 ? ' …' : '') +
      '. Locked cards never change — unlock ' + (one ? 'it' : 'them') + ' first, then try again.';
    this.setState({ measureWarn: '⚠ ' + msg });
    try { alert(msg); } catch(err){}
  }
  // enforce NO overlapping shot cards: a new section replaces whatever it covers.
  // Fully-covered cards are removed; partially-covered cards are trimmed to the new
  // section's edge; a card the new one lands inside is split into two. A trimmed or split
  // card keeps only the words that fall in its remaining time (each card's words are
  // spread evenly across it); words inside the new span are handed back in opts.covered.
  // Locked cards are never touched (callers refuse spans that reach them).
  _carveOverlap(sections, sec, opts){
    const covered = opts && opts.covered;
    const out = [];
    for(const e of sections){
      if(e.locked || e.id === sec.id || e.undated){ out.push(e); continue; }
      if(e.end <= sec.start + 0.001 || e.start >= sec.end - 0.001){ out.push(e); continue; } // no overlap
      const leftKeep = e.start < sec.start - 0.05, rightKeep = e.end > sec.end + 0.05;
      const cw = this._cardWords(e), n = cw.flat.length, span = Math.max(0.001, e.end - e.start);
      const L = [], R = [];
      cw.flat.forEach((x, k) => {
        const it = { ...x, src: e.id, t: e.start + (k + 0.5) * span / n, idx: cw.base0 != null ? cw.base0 + k : null };
        if(leftKeep && it.t < sec.start) L.push(it);
        else if(rightKeep && it.t >= sec.end) R.push(it);
        else if(covered) covered.push(it);
      });
      const words = (list) => n ? this._wordsCard(list) : { lyrics: '', w0: null, w1: null };
      // the pieces left over are now shaped by your cut, so they keep these exact times
      if(leftKeep && rightKeep){ // new sits inside e → split e around it
        out.push({ ...e, end: round3(sec.start), ...words(L), timeSet: true });
        out.push({ ...e, id: uid(), start: round3(sec.end), ...words(R), timeSet: true, jCut: false, lCut: false });
      } else if(leftKeep){ out.push({ ...e, end: round3(sec.start), ...words(L), timeSet: true }); }
      else if(rightKeep){ out.push({ ...e, start: round3(sec.end), ...words(R), timeSet: true }); }
      // else e fully covered → dropped (replaced)
    }
    return out;
  }
  maxLockSeconds(){ const v = this.props.maxLockSeconds; if(v==null || v==='Off' || v==='off') return 0; const n = parseFloat(v); return isNaN(n) ? 0 : n; }
  onToggleLock = async (e) => {
    this.logEvent('lock_card_toggle');
    const id = e.currentTarget.dataset.id;
    const s0 = this.state.project.sections.find(x => x.id === id); if(!s0) return;
    // too long for its model (⚙ Generation rules): slice on the beat instead of locking
    if(!s0.locked && this._overMax(s0)){ await this._lockGate([id], true); return; }
    const s = s0;
    const max = this.maxLockSeconds();
    if(!s.locked && max > 0 && (s.end - s.start) > max) return; // auto-deny: too long
    // Gap cards can't lock until sliced down near the average section size
    if(s && !s.locked && (s.kind === 'Gap' || s.kind === 'Instrumental Gap')){
      const avg = this._avgLocked();
      if(avg && (s.end - s.start) > avg * 1.6){
        alert('This Gap card (' + fmtMs(s.end - s.start) + ') is well above your average section size (' + fmtMs(avg) + '). Slice it down before locking.');
        return;
      }
    }
    const locking = !s.locked;
    this.updateProject(p => ({ ...p,
      sections: p.sections.map(x => x.id === id ? { ...x, locked: !x.locked, pending: false } : x),
      macro: locking ? this._syncBracketsToCard(p.macro||[], s) : p.macro }),
      // unlocking lets a stranded card catch up to its boundary
      () => { if(!locking) this._autoRealign(); });
  }
  // average LOCKED section length (the live shot-size reference)
  _avgLocked(){
    const ls = this.state.project.sections.filter(s => s.locked);
    if(!ls.length) return null;
    return ls.reduce((a,s) => a + (s.end - s.start), 0) / ls.length;
  }
  // flag locked cards too far above the average — they blink red until sliced down
  onCheckSizes = () => {
    this.logEvent('check_section_size');
    const avg = this._avgLocked();
    if(!avg){ alert('Lock some sections first — the average needs locked cards.'); return; }
    const ids = this.state.project.sections.filter(s => s.locked && (s.end - s.start) > avg * 1.6).map(s => s.id);
    this.setState({ oversizedIds: ids });
    if(!ids.length) alert('All locked sections are near the average size — nothing to slice.');
  }
  // ⏮ — back to the start of this card (keeps playing from there if it was playing)
  _restartRange(key, start, end){
    const wasPlaying = this.state.playing && (this._activeId === key || this.state.activePlayId === key);
    if(this.marks) delete this.marks[key];
    this._resumedMidClip = null;
    if(wasPlaying){ this._stopWS(); if(this.audio) this.audio.pause(); this._playUntil = null; this._activeId = null; this.setState({ playing: false, activePlayId: null }, () => this.playRange(key, start, end)); }
    else { this.marker = start; this.seek(start); }
  }
  onRestartSection = (e) => { const s = this.state.project.sections.find(x => x.id === e.currentTarget.dataset.id); if(s) this._restartRange(s.id, s.start, s.end); }
  onRestartLb = (e) => { const i = +e.currentTarget.dataset.i, g = this._lyricGroups()[i]; if(g) this._restartRange('lb' + i, g.start, g.end); }
  onRestartMacro = (e) => { const mb = (this.state.project.macro || []).find(x => x.id === e.currentTarget.dataset.id); if(mb) this._restartRange(mb.id, mb.start, mb.end); }
  onPlaySection = (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    this.playRange(s.id, s.start, s.end);
  }
  // ---------- advancement gate ----------
  coverage(){
    const p = this.state.project; const dur = p.duration || 0;
    if(!dur) return { covered: 0, full: false };
    const ivs = p.sections.map(s => [Math.max(0,s.start), Math.min(dur,s.end)]).filter(([a,b]) => b > a).sort((x,y)=>x[0]-y[0]);
    let cov = 0, end = -Infinity;
    for(const [a,b] of ivs){ if(a > end){ cov += b-a; end = b; } else if(b > end){ cov += b-end; end = b; } }
    return { covered: cov, full: cov >= dur - 0.5 };
  }
  canAdvance(){ const p = this.state.project; return p.sections.length > 0 && this.coverage().full && p.sections.every(s => s.locked); }
  onNext = () => { this.logEvent('next_phase2'); this.setState({ view: 'shots', showIncomplete: !this.canAdvance() }); }
  onCloseIncomplete = () => this.setState({ showIncomplete: false });
  onToggleTips = () => this.setState(s => ({ showTips: !s.showTips }));

  // ---------- bpm / time signature ----------
  onBpm = (e) => { const v = parseFloat(e.target.value); this.updateProject(p => ({ ...p, bpm: isNaN(v)?null:v })); }
  onTimeSig = (e) => {
    const v = e.target.value, m = meterOf(v);
    const ok = (g) => g.div == null || !((g.div === '8th' && m.unit !== 'q') || (g.div === 'backbeat' && !m.backbeat) || (g.div === 'macro' && !m.groups) || (m.noPhrase && /^(8bar|16bar|24bar)$/.test(g.div)));
    if((this.state.project.macro||[]).length) alert('Time signature changed to ' + v + ' — macro section bar counts will recalculate.');
    this.updateProject(p => ({ ...p, timeSig: v, timeSigAuto: null, sliceGuides: (p.sliceGuides||[]).filter(ok) }), () => { this._realignPeaks && this._realignPeaks(); this._draw(); });
    const allowed = this._divsForMeter ? null : null;
    if(!['16th','beat','bar','2bar','4bar'].includes(this.state.sliceTrackLen)) this.setState({ sliceTrackLen: 'bar' });
  }
  _beatsPerBar(){ return meterOf(this.state.project.timeSig || '4/4').n; }
  _meter(){ return meterOf(this.state.project.timeSig || '4/4'); }
  // Auto-detect the time signature from the onset curve: fold beat accents by bar length
  // (2/3/4) to find where the downbeat weight repeats, and compare triplet vs straight
  // sub-beats for compound feel. Biased to 4/4 unless another meter clearly wins.
  _detectMeter(bpm, off, nov, sr){
    if(!bpm || !nov || !nov.length || !sr) return null;
    const at = (t) => { const i = Math.round(t * sr); if(i < 0 || i >= nov.length) return 0; let m = 0; for(let k=i-1;k<=i+1;k++) if(k>=0 && k<nov.length) m = Math.max(m, nov[k]); return m; };
    const beat = 60 / bpm, beats = [];
    for(let t = off; t < nov.length / sr; t += beat) beats.push(at(t));
    if(beats.length < 24) return null;
    const fold = (n) => {
      let best = -Infinity;
      for(let ph = 0; ph < n; ph++){                       // try every phase, keep the strongest
        let on = 0, onN = 0, rest = 0, restN = 0;
        beats.forEach((v, i) => { if(((i - ph) % n + n) % n === 0){ on += v; onN++; } else { rest += v; restN++; } });
        const sc = (on/onN) / ((rest/restN) || 1e-6);
        if(sc > best) best = sc;
      }
      return best;
    };
    const f2 = fold(2), f3 = fold(3), f4 = fold(4);
    let n = 4;
    if(f3 > f4 * 1.12 && f3 > f2 * 1.08) n = 3;
    else if(f2 > f4 * 1.18) n = 2;
    // sub-beat feel: energy on thirds vs halves of each beat
    let tri = 0, duo = 0, cnt = 0;
    for(let t = off; t + beat < nov.length / sr; t += beat){ tri += at(t + beat/3) + at(t + 2*beat/3); duo += 2 * at(t + beat/2); cnt++; }
    const compound = cnt > 16 && tri > duo * 1.35;
    if(compound) return { sig: n === 3 ? '9/8' : (n === 2 ? '6/8' : '12/8'), bpm: Math.round(bpm * 3 * 100) / 100 };
    return { sig: n === 3 ? '3/4' : (n === 2 ? '2/4' : '4/4'), bpm };
  }
  _divsForMeter(){
    const m = this._meter();
    return MUSICAL_DIVS.filter(d => {
      if(d.id === '8th') return m.unit === 'q';              // in /8 meters the pulse IS the 1/8
      if(d.id === 'backbeat') return !!m.backbeat;
      if(d.id === 'macro') return !!m.groups;
      if(m.noPhrase && /^(8bar|16bar|24bar)$/.test(d.id)) return false;
      return true;
    }).map(d => ({ ...d, label: d.id === 'beat' ? (m.unit === 'e' ? 'Pulse' : 'Beat') : (d.id === 'macro' ? (m.type === 'asym' ? 'Group' : 'Macro-beat') : d.label) }));
  }
  // every marker level as { period, offsets } in seconds — offsets repeat each period from Beat 1
  _divPattern(div){
    const bpm = this.state.project.bpm; if(!bpm) return null;
    const m = this._meter(), pulse = 60 / bpm, bar = pulse * m.n;
    if(div === '16th') return { period: m.unit === 'e' ? pulse / 2 : pulse / 4, offsets: [0] };
    if(div === '8th') return { period: pulse / 2, offsets: [0] };
    if(div === 'beat') return { period: pulse, offsets: [0] };
    if(div === 'backbeat') return m.backbeat ? { period: bar, offsets: m.backbeat.map(b => b * pulse) } : null;
    if(div === 'macro'){
      if(!m.groups) return null;
      const offs = []; let acc = 0; for(const g of m.groups){ offs.push(acc * pulse); acc += g; }
      return { period: bar, offsets: offs };
    }
    const bars = { bar: 1, '2bar': 2, '4bar': 4, '8bar': 8, '16bar': 16, '24bar': 24 }[div];
    return bars ? { period: bar * bars, offsets: [0] } : null;
  }
  _barSeconds(){ const bpm = this.state.project.bpm; return bpm ? (60/bpm) * this._beatsPerBar() : 0; }
  // nearest snapping STEP in bars per time signature: even meters snap by 2 bars,
  // odd/compound meters snap by 1 bar so markers never split a fractured pulse
  _snapBarStep(){ const n = this._beatsPerBar(); return (n === 4) ? 2 : 1; }
  onTap = () => {
    const now = performance.now();
    let taps = this.state.tapTimes.filter(t => now - t < 2500);
    taps.push(now);
    taps = taps.slice(-8);
    let bpm = this.state.project.bpm;
    if(taps.length >= 2){
      const intervals = [];
      for(let i=1;i<taps.length;i++) intervals.push(taps[i]-taps[i-1]);
      const avg = intervals.reduce((a,b)=>a+b,0)/intervals.length;
      bpm = Math.round(60000/avg);
    }
    this.setState({ tapTimes: taps });
    this.updateProject(p => ({ ...p, bpm, beatGridOn: true }));
  }
  onToggleBeats = () => this.updateProject(p => ({ ...p, beatGridOn: !p.beatGridOn }));

  // ---------- zoom ----------
  // Every zoom keeps the PLAYHEAD in view — scroll so the cursor sits mid-viewport.
  _centerPlayhead(){
    const el = this.scrollRef.current; if(!el) return;
    const dur = this.state.project.duration; if(!dur) return;
    const t = (this.state.currentTime != null ? this.state.currentTime : (this.audio ? this.audio.currentTime : 0)) || 0;
    const w = this.state.timelineWidth || el.scrollWidth;
    el.scrollLeft = Math.max(0, (t / dur) * w - el.clientWidth / 2);
  }
  _zoomTo(fn){ this.setState(fn, () => { this._measure(); requestAnimationFrame(() => this._centerPlayhead()); }); }
  onZoomIn = () => this._zoomTo(s => ({ zoom: Math.min(this._zoomCap(), Math.round((s.zoom * (s.zoom >= 24 ? 1.25 : 1) + (s.zoom >= 24 ? 0 : 0.5))*100)/100) }));
  onZoomMax = () => this._zoomTo(() => ({ zoom: 10 }));
  onZoom16b = () => this.onZoom16();
  onZoomOut = () => this._zoomTo(s => { const z = Math.max(1, Math.round((s.zoom - 0.5)*100)/100); return { zoom: z, mergeMode: z >= 10 ? s.mergeMode : false }; });
  onZoomSlider = (e) => { const z = parseFloat(e.target.value); this._zoomTo(s => ({ zoom: z, mergeMode: z >= 10 ? s.mergeMode : false })); }

  // ---------- sections ----------
  onSetNewKind = (e) => this.setState({ newSectionKind: e.currentTarget.dataset.kind });   // add-shot-card box
  onSetWaveKind = (e) => {                                                                   // waveform-drawn sections
    const kind = e.currentTarget.dataset.kind;
    if((this.state.wfStep || 1) === 3) this.setState(st => ({ waveKind: kind, newSectionKind: kind, ...(st.cardMode ? { cardMode: kind } : {}), activePane: 'cards' }));
    else this.setState({ waveKind: kind });
  }

  // ============================================================================
  // PHASE 1 WORKFLOW · frame conform · measure-first macros · manifest · ASL slicing
  // ============================================================================
  FPS_OPTIONS = [24, 23.976, 29.97, 30];
  _fps(){ return +(this.state.project.fps || 24); }
  _F(sec){ return Math.round(sec * this._fps()); }           // seconds → integer frame
  onFps = (e) => { const v = parseFloat(e.target.value); this.updateProject(p => ({ ...p, fps: v })); }
  onWfStep = (e) => {
    const t = +e.currentTarget.dataset.step;
    this.setState(st => {
      const cur2 = ((st.subStepT||{})[2]) || 1;
      const pane = t === 2 ? (cur2 === 2 ? 'macro' : 'lyricbounds') : (t >= 3 ? 'cards' : st.activePane);
      return { wfStep: t, activePane: pane };
    }, () => { this._readySections(); if(t === 3 && !this.state.project.genRules && !this.state.grOpen) this.onOpenGenRules(); });
  }
  // ---- Phase-1 sub-steps: each tab walks the user through its own ordered rectangles ----
  onSubStep = (e) => {
    const n = +e.currentTarget.dataset.sub, t = this.state.wfStep || 1;
    if(t === 1) this.setState({ subStep: n });
    else this.setState(st => ({ subStepT: { ...(st.subStepT||{}), [t]: n }, ...(t === 2 ? { activePane: n === 2 ? 'macro' : 'lyricbounds' } : ((t === 3 || t === 4) ? { activePane: 'cards' } : {})),
      ...(t === 3 && (n === 1 || n === 2) ? { waveKind: 'Lyrical', newSectionKind: 'Lyrical', ...(st.cardMode ? { cardMode: 'Lyrical' } : {}) } : {}),
      ...(t === 3 && n === 3 ? { waveKind: 'Special', newSectionKind: 'Special', ...(st.cardMode ? { cardMode: 'Special' } : {}) } : {}) }), () => { if(t === 2) this._readySections(); });
    if(t === 4 && n === 3) this._showMaster('Gap');
  }
  _flash(n){
    this.setState({ flashSub: n });
    setTimeout(() => this.setState(s => s.flashSub === n ? { flashSub: 0 } : {}), 1700);
  }
  _advanceSub(to){ this.setState({ subStep: to }, () => this._flash(to)); }
  onImportLyricFile = async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if(!f) return;
    let txt = await f.text();
    if(/\.json$/i.test(f.name)){ try { const j = JSON.parse(txt); txt = j.lyrics || j.text || txt; } catch(err){} }
    this.updateProject(p => ({ ...p, meta: { ...p.meta, lyrics: txt } }), () => { this._mapModel = null; this.setState({ showLyricsModal: true }); });
  }
  // Step 3 · Beat 1: zoom to the 1/16 grid at the head of the song and wait for the downbeat
  onStartBeat1 = () => {
    if(!this.state.project.duration){ alert('Upload the audio first.'); return; }
    if(this.state.armBeat1){ this.onArmBeat1(); return; }
    this.onArmBeat1();
    this.setState({ b1Waiting: true }, () => { const el = this.scrollRef.current; if(el) el.scrollLeft = 0; });
  }
  onToggleJL = () => this.setState(s => ({ showJL: !s.showJL }));
  // Zero-drift conform: the measure grid's theoretical frame count is rounded to an
  // integer; Method A nudges the BPM so it lands there, Method B scales video speed.
  _conform(){
    const p = this.state.project; const fps = this._fps();
    if(!p.bpm || !p.duration) return null;
    const bar = this._barSeconds(); if(!bar) return null;
    const measures = Math.ceil((p.duration - (p.beatOffset||0)) / bar);
    const secT = measures * bar, frT = secT * fps, frC = Math.round(frT);
    return { fps, measures, frT, frC, bpmA: p.bpm * frT / frC, C: frC / frT, drift: Math.abs(frT - frC) };
  }
  // nearest measure downbeat counted from Beat 1
  // the bar line (red downbeat) at or before t — never after it
  _floorBar(t){
    const bar = this._barSeconds(); if(!bar) return round3(t);
    const off = this.state.project.beatOffset || 0;
    return round3(Math.max(0, off + Math.floor((t - off) / bar + 1e-6) * bar));
  }
  _snapMeasure(t){
    const bar = this._barSeconds(); if(!bar) return round3(t);
    const off = this.state.project.beatOffset || 0;
    return round3(Math.max(0, off + Math.round((t - off) / bar) * bar));
  }
  // PHRASE-first: snap to the nearest 8-bar phrase line (counted from Beat 1) when it's
  // within 1½ bars; otherwise fall back to the nearest measure downbeat.
  _snapPhrase(t){
    const bar = this._barSeconds(); if(!bar) return round3(t);
    const off = this.state.project.beatOffset || 0, ph = bar * 8;
    const tp = off + Math.round((t - off) / ph) * ph;
    if(tp >= off - 0.001 && Math.abs(t - tp) <= bar * 4 + 0.001) return round3(Math.max(off, tp));
    return this._snapMeasure(t);
  }
  // inclusive: floor to the downbeat at or before t (tolerance = one 16th of a bar)
  _snapMeasureIn(t){
    const bar = this._barSeconds(); if(!bar) return round3(t);
    const off = this.state.project.beatOffset || 0;
    return round3(Math.max(off, off + Math.floor((t - off) / bar + 1/16) * bar));
  }
  // Manifest ingest: vocal sections → lyrical lane (overlaps kept), macro blocks → macro
  // lane with J/L data, frame-locked shots → a NEW card tab. Never merges into work.
  async _ingestManifest(m, name){
    const md = m.metadata || {};
    const vocal = m.overlapping_vocal_sections || [], macro = m.macro_structural_blocks || [], shots = m.frame_locked_shot_list || [];
    if(this._tabs().length >= 8){ alert('Eight shot lists is the cap — delete one first.'); return; }
    const p = this.state.project;
    if(((p.lyricGroups||[]).length || (p.macro||[]).length) &&
       !await this._ask('Replace the current lyrical sections and macro-sections with the manifest\u2019s ' + vocal.length + ' vocal blocks and ' + macro.length + ' macro blocks?\n\nShot cards are not touched — the ' + shots.length + ' manifest shots land in a new tab.')) return;
    const groups = vocal.map(v => ({ id: uid(), start: round3(v.vocal_start_sec), end: round3(v.vocal_end_sec), locked: false,
      nameOverride: v.section_name, decayTail: v.decay_tail_sec || 0, overlapNext: v.overlap_next_sec || 0, firstWord: v.first_word, lastWord: v.last_word }));
    const macros = macro.map(b => {
      const nm = b.section_name || 'Section';
      const t = (SECTION_TYPES.find(x => nm.toLowerCase().includes(x.type.toLowerCase())) || {}).type || 'Verse';
      const ein = b.entry_boundary || {}, eout = b.exit_boundary || {};
      return { id: uid(), label: nm, type: t, color: COLOR_BY_TYPE[t] || '#9C90A6', start: round3(b.start_sec), end: round3(b.end_sec), locked: false,
        measures: b.measures, startMeasure: b.start_measure, endMeasure: b.end_measure,
        jl: { lead: ein.cut_type === 'j_cut' ? (ein.lead_sec || 0) : 0, hang: eout.cut_type === 'l_cut' ? (eout.hang_sec || 0) : 0,
              inType: ein.cut_type || '', outType: eout.cut_type || '', leadF: ein.offset_frames_primary || 0, hangF: eout.offset_frames_primary || 0 } };
    });
    const cards = shots.map(s => {
      const kind = s.type === 'lip_sync' ? 'Lyrical' : 'Special';
      const meta = KIND_META[kind] || KIND_META['Lyrical'];
      return { id: uid(), kind, title: s.section_name || '', type: kind === 'Special' ? 'Drop' : 'Verse', label: kind,
        start: round3(s.start_sec), end: round3(s.end_sec), color: meta.color, lyrics: s.associated_lyrics || '', moodNotes: '',
        camNotes: [s.recommended_framing, s.recommended_camera_motion].filter(Boolean).join(' · '),
        startFrame: s.start_frame, endFrame: s.end_frame, durationFrames: s.duration_frames,
        cutStyle: s.cut_style || 'hard_cut', jlCut: (s.cut_style || 'hard_cut') !== 'hard_cut', jlOffset: s.jl_offset_frames || 0,
        lane: kind === 'Special' ? 'bottom' : 'top', locked: false, pending: false };
    }).sort((a,b)=>a.start-b.start);
    const letter = this._tabLetter(this._tabs().length);
    this.logEvent('load_manifest');
    this.updateProject(pr => ({ ...pr,
      fps: md.primary_fps || pr.fps || 24, bpm: pr.bpm || md.nominal_bpm || null, timeSig: md.time_signature || pr.timeSig,
      duration: pr.duration || md.audio_duration_sec || 0,
      lyricGroups: groups.length ? groups : pr.lyricGroups, lyricBoundsSet: groups.length ? true : pr.lyricBoundsSet,
      macro: macros.length ? macros : pr.macro,
      cardTabs: cards.length ? [...(pr.cardTabs||[]), { id: uid(), letter, name: 'Manifest', origin: name, cards }] : pr.cardTabs }),
      () => { this._mapModel = null; this._draw(); this.setState({ showJL: true, wfStep: 2,
        measureWarn: 'Manifest loaded · ' + groups.length + ' vocal blocks · ' + macros.length + ' Beat-1 macro blocks · ' + cards.length + ' frame-locked shots in Tab ' + letter + ' · ' + (md.primary_fps||24) + ' fps.' }); });
  }
  // ======================= TAB 4 · Gaps, ASL, J/L, route & preflight =======================
  _t4(){
    const t = this.state.project.t4 || {};
    return { lipRoute: t.lipRoute || 'omnihuman', energyScaled: t.energyScaled !== false, snapBeats: t.snapBeats !== false,
      handleSec: t.handleSec != null ? t.handleSec : 1, leadIn: t.leadIn !== false,
      caps: { omnihuman: 30, kling_latentsync: 10, kling_i2v: 10, ...(t.caps || {}) }, minShotF: t.minShotF || 12 };
  }
  _setT4(patch){ this.updateProject(p => ({ ...p, t4: { ...(p.t4 || {}), ...patch } })); }
  _routeOf(s){
    if(s.route) return s.route;
    if(s.kind === 'Lyrical') return this._t4().lipRoute;
    if(s.kind === 'Special' || s.kind === 'Gap' || s.kind === 'Instrumental Gap') return 'kling_i2v';
    return null; // Undesignated: not decided yet
  }
  // what a gap sounds like: energy 1–10, trend across it, brightness (when the audio is loaded)
  async _profileGaps(){
    const p = this.state.project;
    const gaps = p.sections.filter(s => !s.locked && !s.undated && !s.leadCard && (s.kind === 'Gap' || s.kind === 'Undesignated'));
    if(!gaps.length) return 0;
    let haveAudio = !!this._dlBuf;
    if(!haveAudio){ try { haveAudio = !!(await idbGet('current')); } catch(err){} }
    const prof = {};
    for(const s of gaps){
      let energy = this.computeDensity(s.start, s.end), cent = null;
      if(haveAudio){ try { const r = await this.analyzeDensityRange(s.start, s.end); if(r){ energy = r.rating || energy; cent = r.cent; } } catch(err){} }
      const mid = (s.start + s.end) / 2;
      const e1 = this.computeDensity(s.start, mid), e2 = this.computeDensity(mid, s.end);
      const trend = (e1 != null && e2 != null) ? (e2 - e1 >= 2 ? 'rising' : (e1 - e2 >= 2 ? 'falling' : 'steady')) : 'steady';
      const bright = cent == null ? null : (cent < 1500 ? 'dark' : (cent < 3000 ? 'warm' : 'bright'));
      const e = energy || 5;
      const label = e >= 8 ? 'Peak' : (trend === 'rising' && e >= 4 ? 'Build' : (trend === 'falling' ? 'Release' : (e <= 3 ? 'Quiet pad' : 'Groove')));
      prof[s.id] = { energy: e, trend, bright, cent: cent == null ? null : Math.round(cent), label };
    }
    this.updateProject(pr => ({ ...pr, sections: pr.sections.map(s => prof[s.id] ? { ...s, profile: prof[s.id],
      title: (s.title && !s.autoTitle) ? s.title : prof[s.id].label + ' · ' + prof[s.id].energy + '/10' + (prof[s.id].bright ? ' · ' + prof[s.id].bright : ''), autoTitle: !(s.title && !s.autoTitle) } : s) }), () => this._draw());
    return gaps.length;
  }
  // a gap that runs across a section line becomes one gap per section, so each gap's
  // sound profile, slices and section filing all belong to one section
  _splitGapsAtSections(){
    const macs = sanitizeMacro(this.state.project.macro || []);
    const lines = [...new Set(macs.flatMap(m => [m.start, m.end]))].sort((a,b)=>a-b);
    if(!lines.length) return;
    this.updateProject(p => ({ ...p, sections: p.sections.flatMap(s => {
      if(s.locked || s.undated || s.kind !== 'Gap') return [s];
      const cut = lines.filter(t => t > s.start + 0.06 && t < s.end - 0.06);
      if(!cut.length) return [s];
      const pts = [s.start, ...cut, s.end];
      return pts.slice(0, -1).map((a, i) => ({ ...s, id: i === 0 ? s.id : uid(), start: round3(a), end: round3(pts[i+1]), sliceHome: null, title: s.autoTitle ? '' : s.title }));
    }).sort((a,b)=>a.start-b.start) }));
  }
  // Lead-in (0:00 → Beat 1) and lead-out (last full phrase → end) aren't their own shots:
  // a short one is folded into the nearest card; a long one becomes a single title / end card.
  _foldLeadInOut(){
    const p = this.state.project, macs = sanitizeMacro(p.macro || []);
    const lin = macs.find(m => m.leadIn || /^lead-?in$/i.test(m.label || ''));
    const lout = macs.find(m => /^lead-?out$/i.test(m.label || ''));
    if(!lin && !lout) return;
    this.updateProject(pr => {
      let secs = pr.sections.filter(s => !s.undated).sort((a,b)=>a.start-b.start);
      const rest = pr.sections.filter(s => s.undated);
      const fold = (m, isIn) => {
        if(!m) return;
        const a = m.start, b = m.end, len = b - a, max = isIn ? 2 : 4;
        if(len <= 0.05) return;
        if(secs.some(s => s.locked && s.end > a + 0.05 && s.start < b - 0.05)) return;
        const inside = secs.filter(s => s.start >= a - 0.05 && s.end <= b + 0.05);
        const rem = secs.filter(s => !inside.includes(s));
        const nb = isIn ? rem.find(s => s.start >= b - 0.05) : [...rem].reverse().find(s => s.end <= a + 0.05);
        if(len <= max && nb && !nb.locked){
          secs = rem.map(s => s.id !== nb.id ? s : (isIn ? { ...s, start: round3(a), timeSet: true } : { ...s, end: round3(b), timeSet: true }));
        } else {
          const keep = inside[0] || {};
          const card = { ...keep, id: keep.id || uid(), kind: 'Gap', title: isIn ? 'Title card / black' : 'End card / credits / black',
            label: 'Gap', start: round3(a), end: round3(b), lyrics: '', w0: null, w1: null, color: (KIND_META['Gap'] || {}).color || keep.color,
            locked: false, pending: false, timeSet: true, leadCard: isIn ? 'in' : 'out', autoTitle: false };
          secs = [...rem, card];
        }
      };
      fold(lin, true); fold(lout, false);
      return { ...pr, sections: [...rest, ...secs].sort((x,y)=>x.start-y.start) };
    });
    this._draw && this._draw();
  }
  onT4Fill = () => {
    const before = this.state.project.sections.length;
    this.onFillInstrumental();
    this._splitGapsAtSections();
    this._foldLeadInOut();
    setTimeout(async () => {
      const n = await this._profileGaps();
      const made = this.state.project.sections.length - before;
      if(n) this.setState({ measureWarn: (made > 0 ? made + ' gap placeholder(s) added' : 'Gaps read') + ' \u2014 now press \u2702 Slice gaps to ASL.' });
    }, 60);
  }
  onT4Profile = async () => { const n = await this._profileGaps(); this.setState({ measureWarn: n ? ('Re-read ' + n + ' gap(s).') : 'No unlocked Gap cards to read — fill the gaps first.' }); }
  onT4LockGaps = async () => {
    let n = 0;
    const isGap = (s) => !s.undated && !s.locked && (s.kind === 'Gap' || s.kind === 'Undesignated') && s.end - s.start > 0.02;
    const fit = new Set(await this._lockGate(this.state.project.sections.filter(isGap).map(s => s.id), true));
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => (isGap(s) && fit.has(s.id)) ? (n++, { ...s, locked: true, pending: false }) : s) }),
      () => { this._draw(); this.setState({ measureWarn: n ? ('Locked ' + n + ' gap slice' + (n === 1 ? '' : 's') + '.') : 'Every gap slice is already locked.' }); });
  }
  onT4Toggle = (e) => { const k = e.currentTarget.dataset.k; const cur = this._t4(); this._setT4({ [k]: !cur[k] }); }
  // smarter ASL: energy sets each gap's shot length, cuts snap to the beat, no slice longer
  // than its render model's cap; whole frames at the project fps, zero drift
  onT4Slice = () => {
    if(!this._aslSeconds()){ this.setState({ measureWarn: '\u26a0 Make some Lip sync or Special cards first — the average shot length (ASL) is measured from them.' }); return; }
    this._openSendPick('gap');
  }
  // ---- step 3 · J/L cuts + cut rhythm ----
  // J = this card's END sits just off a section line (the next section's sound leads in);
  // L = its START sits just off one (the last section's sound hangs over). The offset is how
  // far the cut is from the musical line — that's the handle the render needs.
  _jlOffsets(s){
    const macs = sanitizeMacro(this.state.project.macro || []), dur = this.state.project.duration || 0, TOL = 0.06;
    const near = (t) => { let best = null; for(const m of macs) for(const b of [m.start, m.end]){ const d = Math.abs(b - t); if(best == null || d < best) best = d; } return best; };
    const inSong = (t) => t > TOL && t < dur - TOL;
    const dE = near(s.end), dS = near(s.start);
    return { j: inSong(s.end) && dE != null && dE > TOL && dE < 1.5 ? dE : null, l: inSong(s.start) && dS != null && dS > TOL && dS < 1.5 ? dS : null };
  }
  onT4CheckJL = () => {
    const fps = this._fps(); let nJ = 0, nL = 0;
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => {
      if(s.undated) return s;
      const o = this._jlOffsets(s); const ns = { ...s };
      if(o.j != null && !s.jCut){ ns.jCut = true; ns.jFrames = Math.max(1, Math.round(o.j * fps)); nJ++; }
      if(o.l != null && !s.lCut){ ns.lCut = true; ns.lFrames = Math.max(1, Math.round(o.l * fps)); nL++; }
      return ns;
    }) }), () => this.setState({ measureWarn: (nJ + nL) ? ('Flagged ' + nJ + ' J cut(s) and ' + nL + ' L cut(s) where a card edge sits just off a section line. Adjust the frames or clear any you don’t want.') : 'No new J/L cuts — every card edge either lands on its section line or is clearly inside the section.' }));
  }
  onT4JLFrames = (e) => {
    const id = e.currentTarget.dataset.id, side = e.currentTarget.dataset.side, v = Math.max(0, Math.round(parseFloat(e.target.value) || 0));
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, [side === 'j' ? 'jFrames' : 'lFrames']: v } : s) }));
  }
  onT4JLClear = (e) => {
    const id = e.currentTarget.dataset.id, side = e.currentTarget.dataset.side;
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? (side === 'j' ? { ...s, jCut: false, jStart: false } : { ...s, lCut: false, lEnd: false, jlCut: false }) : s) }));
  }
  onT4Pattern = (e) => { const id = e.currentTarget.dataset.id, v = e.target.value;
    this.updateProject(p => ({ ...p, macro: (p.macro || []).map(m => m.id === id ? { ...m, editPattern: v || null } : m) })); }
  // head/tail handle frames per card from the J/L flags (both sides of each flagged cut)
  _handles(){
    const fps = this._fps(), secs = this.state.project.sections.filter(s => !s.undated).sort((a,b)=>a.start-b.start);
    const h = {}; secs.forEach(s => { h[s.id] = { headFrames: 0, tailFrames: 0 }; });
    secs.forEach((s, i) => {
      const o = this._jlOffsets(s);
      if(s.jCut || s.jStart){ const f = s.jFrames != null ? s.jFrames : Math.max(1, Math.round((o.j || 0.25) * fps));
        h[s.id].tailFrames = Math.max(h[s.id].tailFrames, f); if(secs[i+1]) h[secs[i+1].id].headFrames = Math.max(h[secs[i+1].id].headFrames, f); }
      if(s.lCut || s.lEnd || s.jlCut){ const f = s.lFrames != null ? s.lFrames : Math.max(1, Math.round((o.l || 0.25) * fps));
        h[s.id].headFrames = Math.max(h[s.id].headFrames, f); if(secs[i-1]) h[secs[i-1].id].tailFrames = Math.max(h[secs[i-1].id].tailFrames, f); }
    });
    // generation handles (extra length either side, so the edit can slide to the beat and
    // trim late-clip drift) and the lip-sync lead-in (the vocal slice starts one full beat
    // before the first sung word, so the mouth opens naturally). Clamped to the song.
    const S = this._t4(), p = this.state.project, dur = p.duration || Infinity, beatSec = p.bpm ? 60 / p.bpm : 0;
    const words = (this._alignment && this._alignment.words) || [];
    secs.forEach(s => {
      const x = h[s.id]; let head = S.handleSec || 0, tail = S.handleSec || 0;
      if(S.leadIn && s.kind === 'Lyrical' && beatSec){
        const w = words.find(w => w.start >= s.start - 0.02 && w.start < s.end);
        head = Math.max(head, w ? beatSec - (w.start - s.start) : beatSec);
      }
      x.headFrames = Math.min(Math.max(x.headFrames, Math.ceil(Math.max(0, head) * fps - 1e-6)), Math.floor(s.start * fps));
      x.tailFrames = Math.min(Math.max(x.tailFrames, Math.ceil(tail * fps - 1e-6)), isFinite(dur) ? Math.max(0, Math.floor((dur - s.end) * fps)) : Infinity);
    });
    return h;
  }
  onT4Handle = () => { const cur = this._t4().handleSec, steps = [0, 0.5, 1, 1.5, 2]; const i = steps.indexOf(cur); this._setT4({ handleSec: steps[(i + 1) % steps.length] }); }
  // ---- step 4 · route + preflight + export ----
  onT4LipRoute = (e) => this._setT4({ lipRoute: e.target.value });
  onT4Cap = (e) => { const r = e.currentTarget.dataset.route, v = parseFloat(e.target.value); if(!(v > 0)) return; this._setT4({ caps: { ...this._t4().caps, [r]: v } }); }
  onT4Route = (e) => { const id = e.currentTarget.dataset.id, v = e.target.value;
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, route: v === 'auto' ? null : v } : s) })); }
  onT4Jump = (e) => { const id = e.currentTarget.dataset.id; if(id) this._jumpToCardId(id); }
  _preflight(){
    const p = this.state.project, fps = this._fps(), S = this._t4(), F = (t) => Math.round(t * fps);
    const secs = p.sections.filter(s => !s.undated).sort((a,b)=>a.start-b.start);
    const num = {}; secs.forEach((s, i) => { num[s.id] = i + 1; });
    const errors = [], warnings = [];
    const add = (list, s, msg) => list.push({ id: s ? s.id : '', num: s ? num[s.id] : '', msg });
    if(!secs.length) add(errors, null, 'No shot cards yet.');
    for(let i=0;i<secs.length;i++){
      const s = secs[i], route = this._routeOf(s), dF = F(s.end) - F(s.start);
      if(dF <= 0) add(errors, s, 'Has no length.');
      if(!SHOW_PHASES){ const r = this._overMax(s); if(r) add(errors, s, 'Is ' + fmtMs(s.end - s.start) + ' — longer than ' + r.name + '’s ' + r.max + 's max. Lock it to slice it on the beat.'); }
      else if(!route) add(errors, s, 'Undesignated — make it Lip sync, Special or Gap so it has a render route.');
      else { const capF = Math.floor((S.caps[route] || 0) * fps); if(capF && dF > capF) add(errors, s, 'Is ' + fmtMs(dF / fps) + ' — longer than the ' + S.caps[route] + 's cap for ' + ROUTE_LABEL[route] + '. Slice it.'); }
      if(i > 0 && s.start < secs[i-1].end - 0.001) add(errors, s, 'Overlaps card #' + num[secs[i-1].id] + '.');
      if(dF > 0 && dF < S.minShotF) add(warnings, s, 'Only ' + dF + ' frames long.');
      if(s.kind === 'Lyrical' && !(s.lyrics || '').trim()) add(warnings, s, 'Lip sync card with no lyrics.');
    }
    const unlocked = secs.filter(s => !s.locked);
    if(unlocked.length > 3) add(warnings, null, unlocked.length + ' cards aren\u2019t locked yet (#' + unlocked.slice(0, 6).map(s => num[s.id]).join(', #') + (unlocked.length > 6 ? ', \u2026' : '') + ').');
    else unlocked.forEach(s => add(warnings, s, 'Not locked yet.'));
    const cov = (() => { const dur = p.duration || 0; let cur = 0, gap = 0; for(const s of secs){ if(s.start > cur + 0.5) gap += s.start - cur; cur = Math.max(cur, s.end); } if(dur - cur > 0.5) gap += dur - cur; return gap; })();
    if(cov > 0.5) add(errors, null, round3(cov) + 's of the song has no card — run step 1 (Fill gaps).');
    if(SHOW_PHASES && fps !== 24) add(warnings, null, 'Project is at ' + fps + ' fps; your DF26 renders are 24 fps, so frame counts won’t line up.');
    if(SHOW_PHASES && !p.bpm) add(warnings, null, 'No BPM — the pipeline gets no beat grid.');
    return { errors, warnings, secs, num };
  }
  _t4Payload(){
    const p = this.state.project, fps = this._fps(), S = this._t4(), F = (t) => Math.round(t * fps);
    const macs = sanitizeMacro(p.macro || []);
    const pf = this._preflight(), hd = this._handles();
    // camelCase for the app, plus the snake_case names the render pipeline reads (parse_v2_payload)
    const TRACK = { Lyrical: 'lyrical', Special: 'special', Gap: 'gap', 'Instrumental Gap': 'gap', Undesignated: 'gap' };
    return { kind: 'shotcaller.cards', v: 2, schema_version: 2, savedAt: new Date().toISOString(), total_duration_sec: p.duration || 0,
      song_structure: macs.map(m => ({ id: m.id, label: m.label || m.type || '', type: m.type || '', start_sec: m.start, end_sec: m.end, start_frame: F(m.start), end_frame: F(m.end) })),
      song: p.meta.song || p.meta.name || '', artist: p.meta.artist || '', duration: p.duration || 0,
      fps, bpm: p.bpm || null, beatOffset: p.beatOffset || 0, timeSig: p.timeSig || '4/4', df26: fps === 24,
      routes: { lipSync: S.lipRoute, caps: S.caps },
      sections: macs.map(m => ({ id: m.id, label: m.label || m.type || '', type: m.type || '', start: m.start, end: m.end,
        startFrame: F(m.start), endFrame: F(m.end), editPattern: m.editPattern || null })),
      cards: pf.secs.map(s => { const hb = this._homeBr(s, macs);
        const h = hd[s.id] || { headFrames: 0, tailFrames: 0 };
        return { id: pf.num[s.id] != null ? pf.num[s.id] : s.id, card_id: s.id, num: pf.num[s.id], track: TRACK[s.kind] || 'gap', label: s.title || '',
          start_sec: s.start, end_sec: s.end, duration_sec: round3(s.end - s.start),
          start_frame: F(s.start), end_frame: F(s.end), duration_frames: F(s.end) - F(s.start), handle_in_frames: h.headFrames || 0, handle_out_frames: h.tailFrames || 0, jl_cut: !!(s.jCut || s.jStart || s.lCut || s.lEnd || s.jlCut),
          start: s.start, end: s.end, startFrame: F(s.start), endFrame: F(s.end), durationFrames: F(s.end) - F(s.start),
          kind: s.kind, route: this._routeOf(s), title: s.title || '', section: hb ? (hb.label || hb.type || '') : '', sectionId: hb ? hb.id : null,
          editPattern: hb ? (hb.editPattern || null) : null, lyrics: s.lyrics || '', moodNotes: s.moodNotes || '', shotType: s.shotType || '', movement: s.movement || '',
          w0: s.w0 == null ? null : s.w0, w1: s.w1 == null ? null : s.w1, energy: (s.profile && s.profile.energy) || this.computeDensity(s.start, s.end),
          profile: s.profile || null, jl: { j: !!(s.jCut || s.jStart), l: !!(s.lCut || s.lEnd || s.jlCut) }, handles: hd[s.id] || { headFrames: 0, tailFrames: 0 }, locked: !!s.locked }; }),
      preflight: { errors: pf.errors.length, warnings: pf.warnings.length, issues: [...pf.errors.map(x => ({ level: 'error', ...x })), ...pf.warnings.map(x => ({ level: 'warning', ...x }))] } };
  }
  // save a generated file: the artifact viewer's downloads capability when present,
  // otherwise a normal browser download
  async _saveFile(filename, data){
    try {
      const c = window.claude;
      if(c && typeof c.use === 'function'){
        const d = await (this._dlNs || (this._dlNs = c.use('downloads')));
        if(d){ await d.save({ filename, data }); return 'saved'; }
      }
    } catch(err){
      const code = err && err.code;
      if(code === 'declined') return 'declined';
      if(code && code !== 'unavailable' && code !== 'not_granted' && code !== 'capability_disabled' && code !== 'capability_removed'){ this.setState({ measureWarn: '⚠ Couldn’t save ' + filename + ' (' + code + ').' }); return 'failed'; }
    }
    const blob = (data instanceof Blob) ? data : new Blob([data], { type: /\.json$/i.test(filename) ? 'application/json' : 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return 'saved';
  }
  onT4Export = async () => {
    const pl = this._t4Payload();
    const base = (pl.song || 'shot-cards').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-') || 'shot-cards';
    const r = await this._saveFile(base + '.shot_cards.json', JSON.stringify(pl, null, 2));
    if(r === 'saved') this.setState({ measureWarn: 'Exported ' + pl.cards.length + ' cards' + (pl.preflight.errors ? ' — with ' + pl.preflight.errors + ' preflight error(s) still open.' : ' — preflight clean.') });
  }
  onT4Copy = () => { const pl = this._t4Payload(); this._copyNow(JSON.stringify(pl, null, 2)); this.setState({ measureWarn: 'Shot list JSON copied (' + pl.cards.length + ' cards).' }); }
  // ASL gap slicing — integer frames, remainder spread over the first R slices, 0 drift
  onAutoSliceASL = () => {
    const p = this.state.project; const fps = this._fps(); const F = (s) => Math.round(s * fps);
    const perf = p.sections.filter(s => (s.kind === 'Lyrical' || s.kind === 'Special') && !s.undated);
    const src = perf.filter(s => s.locked).length ? perf.filter(s => s.locked) : perf;
    if(!src.length){ alert('Carve some Lyrical or Special cards first — the ASL is measured from them.'); return; }
    const aslF = Math.max(1, Math.round(src.reduce((t,s) => t + (F(s.end) - F(s.start)), 0) / src.length));
    const gaps = p.sections.filter(s => !s.locked && !s.undated && !s.leadCard && (s.kind === 'Gap' || s.kind === 'Undesignated'));
    if(!gaps.length){ alert('No Gap cards to slice — run ✦ Fill remaining Gaps first.'); return; }
    const gapIds = new Set(gaps.map(g => g.id));
    let made = 0, touched = 0; const out = [];
    p.sections.forEach(s => {
      if(!gapIds.has(s.id)){ out.push(s); return; }
      const f0 = F(s.start), f1 = F(s.end), Fg = f1 - f0;
      const N = Math.max(1, Math.round(Fg / aslF));
      if(N <= 1 || Fg < 2){ out.push({ ...s, startFrame: f0, endFrame: f1, durationFrames: Fg }); return; }
      const base = Math.floor(Fg / N), R = Fg % N; let f = f0; touched++;
      for(let i=0;i<N;i++){ const len = base + (i < R ? 1 : 0), a = f, b = f + len;
        out.push({ ...s, id: i === 0 ? s.id : uid(), start: round3(a / fps), end: round3(b / fps), startFrame: a, endFrame: b, durationFrames: len,
          lyrics: i === 0 ? (s.lyrics || '') : '', locked: false, pending: false }); f = b; made++; }
    });
    this.logEvent('auto_slice_asl');
    this.updateProject(pr => ({ ...pr, sections: out.sort((a,b)=>a.start-b.start) }), () => { this._draw();
      this.setState({ measureWarn: 'ASL ' + aslF + ' frames (' + fmtMs(aslF / fps) + ') at ' + fps + ' fps · ' + touched + ' gap(s) sliced into ' + made + ' cards · 0 frames drift.' }); });
  }
  _lockKind(kind){
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => (!s.undated && (kind == null || s.kind === kind) && s.end - s.start > 0.02) ? { ...s, locked: true, pending: false } : s) }), () => this._draw());
  }
  onLockLyrical = () => this._lockKind('Lyrical');
  onLockSpecial = () => this._lockKind('Special');
  onLockAllWf = () => this._lockKind(null);
  _dockScope(){
    const t = this.state.wfStep || 1;
    if(t === 2){ const cur = ((this.state.subStepT||{})[2]) || 1; return cur === 2 ? 'macro' : 'lyrics'; }
    return 'cards';
  }
  // dock Lock All / Clear all act on EVERY item of the list this rectangle owns — no
  // checkboxes needed (the pane-row buttons below still work on the checked rows)
  _dockKey(){ const k = this._dockScope(); return k === 'lyrics' ? 'lyricGroups' : (k === 'macro' ? 'macro' : 'sections'); }
  onDockLock = () => {
    const key = this._dockKey();
    this.updateProject(p => { const arr = p[key] || []; if(!arr.length) return p;
      const allLocked = arr.every(x => x.locked);
      return { ...p, [key]: arr.map(x => ({ ...x, locked: !allLocked })) }; }, () => this._draw());
  }
  onDockClear = async () => {
    const key = this._dockKey(), arr = this.state.project[key] || [];
    if(!arr.length) return;
    const noun = key === 'lyricGroups' ? 'lyrical sections' : (key === 'macro' ? 'macro-sections' : 'shot cards');
    if(!await this._ask('Clear all ' + arr.length + ' ' + noun + '? (Undo can bring them back.)')) return;
    this.updateProject(p => ({ ...p, [key]: [] , ...(key === 'macro' ? { macroSaved: false } : {}) }), () => this._draw());
  }
  onSnapSpecial = () => {
    if(!this._barSeconds()){ alert('Set the BPM first.'); return; }
    const bar = this._barSeconds();
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => {
      if(s.kind !== 'Special' || s.locked || s.undated) return s;
      let a = this._snapMeasure(s.start), b = this._snapMeasure(s.end);
      if(b - a < bar * 0.5) b = round3(a + bar);
      return { ...s, start: a, end: b };
    }).sort((a,b)=>a.start-b.start) }), () => this._draw());
  }
  onGoCarveSpecial = () => {
    if(!(this.state.project.meta.lyrics||'').trim()){ alert('Paste your lyrics first.'); return; }
    this._mapLyricOnly = false;
    this.onGo();
    this.setState({ mappingMode: 'special', mapLyricOnly: false, mapCheckOnly: false, mapReturnTab: 'cards', newSectionKind: 'Special' });
  }
  _railsPct(){
    const p = this.state.project; const dur = p.duration; if(!dur) return 0;
    const iv = p.sections.filter(s => !s.undated).map(s => [Math.max(0,s.start), Math.min(dur,s.end)]).filter(x => x[1] > x[0]).sort((a,b)=>a[0]-b[0]);
    let cov = 0, cur = null;
    iv.forEach(([a,b]) => { if(!cur){ cur = [a,b]; return; } if(a <= cur[1]){ cur[1] = Math.max(cur[1], b); } else { cov += cur[1]-cur[0]; cur = [a,b]; } });
    if(cur) cov += cur[1]-cur[0];
    return Math.min(100, Math.round(cov / dur * 100));
  }
  onAdvancePhase2 = async () => {
    const pct = this._railsPct();
    if(pct < 100 && !await this._ask('Rails are ' + pct + '% covered — ' + (100-pct) + '% of the song has no card yet. Advance to Phase 2 anyway?')) return;
    this.logEvent('advance_phase2');
    this.onView({ currentTarget: { dataset: { view: 'shots' } } });
  }

  // ============================================================================
  // SHOT-CARD LISTS ("tabs")
  // p.sections always holds the MAIN list's cards, so every existing feature keeps
  // working untouched. p.cardTabs carries the metadata plus the OTHER lists' cards;
  // switching Main swaps the arrays.
  // ============================================================================
  _tabLetter(n){ let s = ''; n++; while(n > 0){ const r = (n-1) % 26; s = String.fromCharCode(65+r) + s; n = Math.floor((n-1)/26); } return s; }
  _migrateTabs(){
    const p = this.state.project;
    if(!(p.cardTabs||[]).length){
      const id = uid();
      this.updateProject(pr => ({ ...pr, cardTabs: [{ id, letter: 'A', name: 'Tab A', cards: null }], mainTabId: id }));
      return;
    }
    this._reconcileTabs();
  }
  // Main must always name a live tab whose cards live in p.sections. Runs on load and
  // after every tab mutation, so a stale mainTabId can never strand a list.
  _reconcileTabs(){
    const p = this.state.project;
    const tabs = p.cardTabs || [];
    if(!tabs.length) return;
    if(tabs.some(t => t.id === p.mainTabId)) return;
    const next = tabs[0];
    const cards = next.cards || [];
    this.updateProject(pr => ({ ...pr, mainTabId: next.id,
      sections: (pr.sections||[]).length ? pr.sections : cards,
      cardTabs: (pr.cardTabs||[]).map(t => t.id === next.id ? { ...t, cards: null } : t) }),
      () => { this.rowDrafts = {}; this.setState({ dirtyRows: {}, checked: {} }); this._draw(); });
  }
  _tabs(){ return this.state.project.cardTabs || []; }
  // the first list is ALL shot cards; Lip Sync / Special / Gap are live views of it (fixed, can't be deleted)
  _masterTab(){ return this._tabs()[0] || null; }
  _viewKinds(v){ return v === 'Lyrical' ? ['Lyrical'] : v === 'Special' ? ['Special'] : v === 'Gap' ? ['Gap', 'Instrumental Gap'] : null; }
  _inView(s){ const ks = this._viewKinds(this.state.kindView); return !ks || ks.includes(s.kind); }
  _showMaster(view, cb){
    const m = this._masterTab(), p = this.state.project;
    const done = () => this.setState({ kindView: view || null, checked: {} }, cb);
    if(!m || m.id === p.mainTabId){ done(); return; }
    this.updateProject(pr => {
      const inc = (pr.cardTabs||[]).find(t => t.id === m.id);
      return { ...pr, mainTabId: m.id, sections: (inc && inc.cards) || [],
        cardTabs: (pr.cardTabs||[]).map(t => t.id === pr.mainTabId ? { ...t, cards: pr.sections || [] } : t.id === m.id ? { ...t, cards: null } : t) };
    }, () => { this.rowDrafts = {}; this.setState({ dirtyRows: {} }); done(); this._draw(); });
  }
  _mainTab(){ const p = this.state.project; return this._tabs().find(t => t.id === p.mainTabId) || this._tabs()[0] || null; }
  _cardsOfTab(t){ const p = this.state.project; return (t && t.id === p.mainTabId) ? (p.sections||[]) : ((t && t.cards) || []); }
  onAddTab = () => {
    const tabs = this._tabs();
    const letter = this._tabLetter(tabs.length);
    this.logEvent('add_card_tab');
    this.updateProject(p => ({ ...p, cardTabs: [...(p.cardTabs||[]), { id: uid(), letter, name: 'Tab ' + letter, cards: [] }] }));
  }
  onPickTabSelect = (e) => this.onPickTab({ currentTarget: { dataset: { id: e.target.value } } });
  onPickTab = (e) => {
    const id = e.currentTarget.dataset.id;
    const p = this.state.project;
    if(String(id).startsWith('view:')){ this._showMaster(id.slice(5)); return; }
    if(this.state.kindView) this.setState({ kindView: null });
    if(id === p.mainTabId) return;
    // swap: current sections go back into the outgoing tab, the incoming tab's cards come out
    this.logEvent('switch_card_tab');
    this.updateProject(pr => {
      const inc = (pr.cardTabs||[]).find(t => t.id === id);
      const incCards = (inc && inc.cards) || [];
      return { ...pr, mainTabId: id, sections: incCards,
        cardTabs: (pr.cardTabs||[]).map(t =>
          t.id === pr.mainTabId ? { ...t, cards: pr.sections || [] } :
          t.id === id ? { ...t, cards: null } : t) };
    }, () => { this.rowDrafts = {}; this.setState({ dirtyRows: {}, checked: {} }); this._draw(); });
  }
  onRenameTab = async (e) => {
    e.stopPropagation();
    const id = e.currentTarget.dataset.id;
    const t = this._tabs().find(x => x.id === id); if(!t) return;
    const nm = await this._askText('Name this shot list:', t.name);
    if(nm == null) return;
    this.updateProject(p => ({ ...p, cardTabs: (p.cardTabs||[]).map(x => x.id === id ? { ...x, name: nm.trim() || ('Tab ' + x.letter) } : x) }));
  }
  onDuplicateTab = (e) => {
    e.stopPropagation();
    const id = e.currentTarget.dataset.id;
    const t = this._tabs().find(x => x.id === id); if(!t) return;
    if(this._tabs().length >= 8){ alert('Eight shot lists is the cap — delete one first.'); return; }
    const letter = this._tabLetter(this._tabs().length);
    const cards = this._cardsOfTab(t).map(c => ({ ...c, id: uid() }));
    this.updateProject(p => ({ ...p, cardTabs: [...(p.cardTabs||[]), { id: uid(), letter, name: t.name + ' copy', cards }] }));
  }
  // ⧉ copy the checked cards of the open list; 📋 paste them into any list
  onCopySelectedCards = (e) => {
    if(e && e.stopPropagation) e.stopPropagation();
    const picked = (this.state.project.sections || []).filter(s => (this.state.checked||{})[s.id] && this._inView(s));
    if(!picked.length){ alert('Check the cards to copy first — row boxes, a section box, or All.'); return; }
    this._clip = picked.map(c => ({ ...c }));
    this.logEvent('copy_selected_cards');
    this.setState({ clipN: picked.length, measureWarn: '⧉ Copied ' + picked.length + ' card' + (picked.length === 1 ? '' : 's') + ' — open any list and press 📋 to paste.' });
  }
  onPasteCards = (e) => {
    if(e && e.stopPropagation) e.stopPropagation();
    const clip = this._clip || []; if(!clip.length) return;
    let id = e.currentTarget.dataset.id;
    if(String(id).startsWith('view:')) id = (this._masterTab() || {}).id;
    const p = this.state.project, t = this._tabs().find(x => x.id === id); if(!t) return;
    const isMain = t.id === p.mainTabId;
    let list = [...(isMain ? (p.sections||[]) : (t.cards||[]))];
    let added = 0, blocked = 0, dupe = 0;
    for(const c0 of clip){
      if(list.some(x => Math.abs(x.start - c0.start) < 0.01 && Math.abs(x.end - c0.end) < 0.01 && x.kind === c0.kind)){ dupe++; continue; }
      if(!c0.undated && list.some(x => x.locked && !x.undated && x.end > c0.start + 0.01 && x.start < c0.end - 0.01)){ blocked++; continue; }
      const c = { ...c0, id: uid() };
      if(!c.undated) list = this._carveOverlap(list, c);
      list.push(c); added++;
    }
    list.sort((a,b) => a.start - b.start);
    this.logEvent('paste_cards');
    this.updateProject(pr => isMain ? { ...pr, sections: list } : { ...pr, cardTabs: (pr.cardTabs||[]).map(x => x.id === t.id ? { ...x, cards: list } : x) }, () => this._draw());
    this.setState({ measureWarn: '📋 Pasted ' + added + ' card' + (added === 1 ? '' : 's') + ' into “' + (t === this._masterTab() ? 'All shot cards' : t.name) + '”' +
      (blocked ? ' · ' + blocked + ' skipped (a locked card is there)' : '') + (dupe ? ' · ' + dupe + ' already there' : '') + '.' });
  }
  onDeleteTab = async (e) => {
    e.stopPropagation();
    const id = e.currentTarget.dataset.id;
    const tabs = this._tabs();
    if(tabs.length < 2){ alert('This is your only shot list.'); return; }
    const t = tabs.find(x => x.id === id); if(!t) return;
    if(t === this._masterTab()){ alert('All shot cards is the main list \u2014 it can\u2019t be deleted.'); return; }
    const n = this._cardsOfTab(t).length;
    if(!await this._ask('Delete "' + t.name + '"' + (n ? ' and its ' + n + ' card(s)' : '') + '?')) return;
    const wasMain = id === this.state.project.mainTabId;
    this.updateProject(p => {
      const rest = (p.cardTabs||[]).filter(x => x.id !== id);
      // deleting a non-main tab leaves Main alone — but only if Main is still really there
      if(!wasMain && rest.some(x => x.id === p.mainTabId)) return { ...p, cardTabs: rest };
      const next = rest[0];
      return { ...p, cardTabs: rest.map(x => x.id === next.id ? { ...x, cards: null } : x),
        mainTabId: next.id, sections: next.cards || [] };
    }, () => { this.rowDrafts = {}; this.setState({ dirtyRows: {}, checked: {} }); this._reconcileTabs(); this._draw(); });
  }

  // ---------- card pack export / import ----------
  onExportCards = () => {
    const t = this._mainTab();
    const cards = this._cardsOfTab(t);
    if(!cards.length){ alert('This list has no cards to export.'); return; }
    const p = this.state.project;
    const payload = { kind: 'shotcaller.cards', v: 1, savedAt: new Date().toISOString(),
      song: p.meta.song || p.meta.name || '', artist: p.meta.artist || '',
      duration: p.duration || 0, bpm: p.bpm || null, listName: (t && t.name) || 'Tab A',
      cards: cards.map(c => ({ start: c.start, end: c.end, kind: c.kind, title: c.title || '',
        lyrics: c.lyrics || '', moodNotes: c.moodNotes || '', shotType: c.shotType || '',
        movement: c.movement || '', w0: c.w0 == null ? null : c.w0, w1: c.w1 == null ? null : c.w1 })) };
    const base = (payload.song || 'shot-cards').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-');
    this._saveFile(base + '.cards.json', JSON.stringify(payload, null, 2));
    this.logEvent('export_cards');
  }
  // times like 1:14.480 · 0:01.5 · 74.48 — returns seconds
  _parseTimeToken(s){
    const m = String(s).match(/^(?:(\d+):)?(\d+(?:\.\d+)?)$/);
    if(!m) return null;
    const mins = m[1] ? parseInt(m[1],10) : 0;
    return mins*60 + parseFloat(m[2]);
  }
  _rowsFromText(text){
    const TOK = /(?:\d+:)?\d+(?:\.\d+)?/g;
    const rows = [];
    String(text||'').split(/[\r\n]+/).forEach(line => {
      const raw = line.trim(); if(!raw) return;
      const toks = raw.match(TOK) || [];
      // a row needs two clock-ish tokens; a bare integer pair (card numbers) is not a time
      const times = toks.map(t => ({ t, v: this._parseTimeToken(t) })).filter(x => x.v != null && /[:.]/.test(x.t));
      if(times.length < 2) return;
      const a = times[0].v, b = times[1].v;
      if(!(b > a)) return;
      // whatever text sits before the first time reads as the card's title
      const title = raw.slice(0, raw.indexOf(times[0].t)).replace(/^[\s·|#\d]+/,'').replace(/[·|\-–—]+$/,'').trim();
      rows.push({ start: round3(a), end: round3(b), title: title.slice(0,60) });
    });
    return rows;
  }
  async _inflate(u8){
    try {
      const s = new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate'));
      return new Uint8Array(await new Response(s).arrayBuffer());
    } catch(e){
      try {
        const s = new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        return new Uint8Array(await new Response(s).arrayBuffer());
      } catch(e2){ return null; }
    }
  }
  // Best-effort PDF text: pull every content stream, inflate what's compressed, and
  // collect the parenthesised show-text operands. Enough to recover timestamps.
  async _pdfText(file){
    const u8 = new Uint8Array(await file.arrayBuffer());
    let latin = ''; const CH = 32768;
    for(let i=0;i<u8.length;i+=CH) latin += String.fromCharCode.apply(null, u8.subarray(i, i+CH));
    const out = [];
    let idx = 0;
    while(true){
      const s = latin.indexOf('stream', idx); if(s < 0) break;
      const e = latin.indexOf('endstream', s); if(e < 0) break;
      let a = s + 6;
      if(latin[a] === '\r') a++;
      if(latin[a] === '\n') a++;
      const seg = u8.subarray(a, e);
      let txt = null;
      const inf = await this._inflate(seg);
      if(inf){ let t=''; for(let i=0;i<inf.length;i+=CH) t += String.fromCharCode.apply(null, inf.subarray(i, i+CH)); txt = t; }
      else { let t=''; for(let i=0;i<seg.length;i+=CH) t += String.fromCharCode.apply(null, seg.subarray(i, i+CH)); txt = t; }
      if(/\bTj\b|\bTJ\b/.test(txt)) out.push(txt);
      idx = e + 9;
    }
    // one logical line per text-positioning op, so start/stop pairs stay together
    const lines = [];
    out.forEach(cs => {
      cs.split(/(?:Td|TD|T\*|ET)\b/).forEach(chunk => {
        const parts = [];
        chunk.replace(/\((?:\\.|[^()\\])*\)/g, (m) => {
          parts.push(m.slice(1,-1).replace(/\\([()\\])/g,'$1').replace(/\\(\d{1,3})/g, (x,d)=>String.fromCharCode(parseInt(d,8))));
          return m;
        });
        if(parts.length) lines.push(parts.join(''));
      });
    });
    return lines.join('\n');
  }
  onImportCards = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if(!file) return;
    const name = file.name.replace(/\.(cards\.json|json|pdf|txt|csv)$/i,'');
    try {
      if(/\.json$/i.test(file.name)){
        const data = JSON.parse(await file.text());
        if(data && (data.frame_locked_shot_list || data.macro_structural_blocks || data.overlapping_vocal_sections)){ this._ingestManifest(data, name); return; }
        if(data && Array.isArray(data.shots) && data.shots.some(s => s && s.start_sec != null)){ this._ingestShotPlan(data, name); return; }
        const cards = Array.isArray(data) ? data : (data.cards || []);
        if(!cards.length){ alert('No cards found in that file.'); return; }
        this.setState({ importPreview: { name, source: 'json',
          rows: cards.filter(c => c && c.end > c.start).map(c => ({ start: round3(c.start), end: round3(c.end),
            title: c.title || '', kind: c.kind || 'Undesignated', lyrics: c.lyrics || '',
            moodNotes: c.moodNotes || '', shotType: c.shotType || '', movement: c.movement || '',
            w0: c.w0 == null ? null : c.w0, w1: c.w1 == null ? null : c.w1 })) } });
        return;
      }
      const text = /\.pdf$/i.test(file.name) ? await this._pdfText(file) : await file.text();
      const rows = this._rowsFromText(text);
      if(!rows.length){ alert('No start / stop times could be read from that file.\n\nTimes need to read like 1:14.480 → 1:16.960, one card per line.'); return; }
      this.setState({ importPreview: { name, source: /\.pdf$/i.test(file.name) ? 'pdf' : 'text', rows } });
    } catch(err){ alert('Could not read that file: ' + ((err && err.message) || err)); }
  }
  // Third manifest shape: flat {metadata, shots:[{type, start_sec, end_sec, ...}]}.
  // piano_special / instrumental_b_roll → Special, lip_sync → Lyrical. One new tab.
  _ingestShotPlan(data, name){
    if(this._tabs().length >= 8){ alert('Eight shot lists is the cap — delete one first.'); return; }
    const md = data.metadata || {};
    const fps = md.fps || this._fps();
    const cards = (data.shots||[]).filter(s => s && s.end_sec > s.start_sec).map(s => {
      const kind = s.type === 'lip_sync' ? 'Lyrical' : 'Special';
      const meta = KIND_META[kind] || KIND_META['Lyrical'];
      return { id: uid(), kind, title: s.name || '', type: kind === 'Special' ? 'Drop' : 'Verse', label: kind,
        start: round3(s.start_sec), end: round3(s.end_sec), color: meta.color,
        lyrics: s.associated_lyrics || '', moodNotes: '',
        camNotes: [s.camera_angle, s.camera_motion].filter(Boolean).join(' · '),
        startFrame: s.start_frame, endFrame: s.end_frame, durationFrames: s.duration_frames,
        srcId: s.id, lane: kind === 'Special' ? 'bottom' : 'top', locked: false, pending: false };
    }).sort((a,b)=>a.start-b.start);
    if(!cards.length){ alert('No usable shots found in that file.'); return; }
    const letter = this._tabLetter(this._tabs().length);
    this.logEvent('import_shot_plan');
    this.updateProject(p => ({ ...p, fps: p.fps || fps, bpm: p.bpm || md.nominal_bpm || null,
      duration: p.duration || md.total_duration_sec || 0,
      cardTabs: [...(p.cardTabs||[]), { id: uid(), letter, name: (md.track_name || name || ('Tab ' + letter)).slice(0,28), origin: name, cards }] }),
      () => { this._draw(); this.setState({ measureWarn: 'Imported ' + cards.length + ' shot(s) into Tab ' + letter + ' · ' + fps + ' fps. Select that tab to work on them.' }); });
  }
  onCancelImport = () => this.setState({ importPreview: null });
  onConfirmImport = () => {
    const pv = this.state.importPreview; if(!pv) return;
    if(this._tabs().length >= 8){ alert('Eight shot lists is the cap — delete one first.'); return; }
    const dur = this.state.project.duration || 0;
    const cards = pv.rows.filter(r => !dur || r.start < dur - 0.01).map(r => {
      const kind = r.kind && CARD_KINDS.includes(r.kind) ? r.kind : 'Undesignated';
      const meta = KIND_META[kind] || KIND_META['Undesignated'];
      const g = this._lyricGroupAt(r.start, Math.min(r.end, dur || r.end));
      return { id: uid(), kind, title: r.title || '', type: 'Verse', label: kind,
        start: round3(r.start), end: round3(dur ? Math.min(r.end, dur) : r.end),
        color: meta.color, lyrics: r.lyrics || (g ? (g.lyrics || '') : ''),
        moodNotes: r.moodNotes || '', shotType: r.shotType || '', movement: r.movement || '',
        lane: 'top', locked: false, pending: false,
        w0: r.w0 == null ? undefined : r.w0, w1: r.w1 == null ? undefined : r.w1,
        srcG: g ? { id: g.id, start: g.start, end: g.end } : undefined };
    }).sort((a,b)=>a.start-b.start);
    const letter = this._tabLetter(this._tabs().length);
    this.logEvent('import_cards');
    this.updateProject(p => ({ ...p, cardTabs: [...(p.cardTabs||[]),
      { id: uid(), letter, name: pv.name.slice(0,28) || ('Tab ' + letter), origin: pv.name, cards }] }),
      () => this.setState({ importPreview: null,
        measureWarn: 'Imported ' + cards.length + ' card(s) into Tab ' + letter + '. Select that tab to work on them.' }));
  }

  // ---------- merge ----------
  MIN_SHOT = 0.25;
  _aslNow(){ const a = this._avgLocked(); if(a) return a; const s = this.state.project.sections||[]; return s.length ? s.reduce((t,x)=>t+(x.end-x.start),0)/s.length : 0; }
  onOpenMerge = () => {
    if(this._tabs().length < 2){ alert('You need two shot lists to merge. Press + to start another, or import one.'); return; }
    const chk = this.state.checked || {};
    const tabs = this._tabs();
    const withChecks = tabs.filter(t => this._cardsOfTab(t).some(c => chk[c.id]));
    const a = (withChecks[0] || tabs[0]).id;
    const b = (withChecks[1] || tabs.find(t => t.id !== a)).id;
    const seed = {};
    tabs.forEach(t => this._cardsOfTab(t).forEach(c => { if(chk[c.id] && !c.locked) seed[c.id] = true; }));
    this.setState({ mergeOpen: true, mergeStep: 1, mergeA: a, mergeB: b,
      mergeChecks: Object.keys(seed).length ? seed : null, mergeDecisions: {} });
  }
  onCloseMerge = () => this.setState({ mergeOpen: false, mergeDecisions: {} });
  onMergePick = (e) => {
    const side = e.currentTarget.dataset.side, id = e.target.value;
    this.setState(s => {
      const other = side === 'a' ? s.mergeB : s.mergeA;
      const next = { mergeDecisions: {} };
      next[side === 'a' ? 'mergeA' : 'mergeB'] = id;
      if(id === other){ const alt = this._tabs().find(t => t.id !== id); if(alt) next[side === 'a' ? 'mergeB' : 'mergeA'] = alt.id; }
      return next;
    });
  }
  _mergeChecked(){
    const s = this.state;
    const pick = (tid) => {
      const t = this._tabs().find(x => x.id === tid);
      return this._cardsOfTab(t).filter(c => !c.locked).filter(c => s.mergeChecks ? s.mergeChecks[c.id] : true);
    };
    return { a: pick(s.mergeA), b: pick(s.mergeB) };
  }
  onMergeCheck = (e) => {
    const id = e.currentTarget.dataset.id, on = e.target.checked;
    this.setState(s => {
      let m = s.mergeChecks;
      if(!m){ m = {}; const { a, b } = this._mergeChecked(); [...a, ...b].forEach(c => { m[c.id] = true; }); }
      const next = { ...m }; if(on) next[id] = true; else delete next[id];
      return { mergeChecks: next, mergeDecisions: {} };
    });
  }
  onMergeCheckAll = (e) => {
    const side = e.currentTarget.dataset.side, on = e.currentTarget.dataset.on === '1';
    const t = this._tabs().find(x => x.id === (side === 'a' ? this.state.mergeA : this.state.mergeB));
    const ids = this._cardsOfTab(t).filter(c => !c.locked).map(c => c.id);
    this.setState(s => {
      let m = s.mergeChecks;
      if(!m){ m = {}; const cur = this._mergeChecked(); [...cur.a, ...cur.b].forEach(c => { m[c.id] = true; }); }
      const next = { ...m };
      ids.forEach(i => { if(on) next[i] = true; else delete next[i]; });
      return { mergeChecks: next, mergeDecisions: {} };
    });
  }
  // Every overlapping pair, plus the depth check: no point may be covered by more than
  // two checked cards, or there is no two-way decision to offer.
  _collisions(){
    const { a, b } = this._mergeChecked();
    const A = a.map(c => ({ ...c, _side: 'a' })), B = b.map(c => ({ ...c, _side: 'b' }));
    const pairs = [];
    A.forEach(x => B.forEach(y => {
      const s = Math.max(x.start, y.start), e = Math.min(x.end, y.end);
      if(e - s <= 0.005) return;
      const contained = (y.start >= x.start - 0.005 && y.end <= x.end + 0.005) ? 'b'
        : (x.start >= y.start - 0.005 && x.end <= y.end + 0.005) ? 'a' : null;
      pairs.push({ key: x.id + '|' + y.id, a: x, b: y, s: round3(s), e: round3(e), contained });
    }));
    // depth
    const all = [...A, ...B];
    const pts = [];
    all.forEach(c => { pts.push([c.start, 1]); pts.push([c.end, -1]); });
    // ends before starts at an equal timestamp — these lists are gapless (a card's end IS
    // the next card's start), and counting the incoming card first reports a false depth
    pts.sort((m,n) => m[0]-n[0] || m[1]-n[1]);
    let d = 0, maxD = 0, at = null;
    pts.forEach(([t,v]) => { d += v; if(d > maxD){ maxD = d; at = t; } });
    const deep = maxD > 2 ? { depth: maxD, at } : null;
    return { pairs, deep };
  }
  onMergeDecide = (e) => {
    const key = e.currentTarget.dataset.key, val = e.currentTarget.dataset.val;
    this.setState(s => ({ mergeDecisions: { ...(s.mergeDecisions||{}), [key]: val } }));
  }
  // Resolve every decision into the final card list.
  _mergeResult(){
    const { a, b } = this._mergeChecked();
    const { pairs, deep } = this._collisions();
    const dec = this.state.mergeDecisions || {};
    const byId = {};
    const put = (c, side) => { byId[c.id] = { ...c, _side: side, _keep: true }; };
    a.forEach(c => put(c, 'a')); b.forEach(c => put(c, 'b'));
    const extra = [];
    pairs.forEach(pr => {
      const d = dec[pr.key]; if(!d) return;
      const A = byId[pr.a.id], B = byId[pr.b.id];
      if(!A || !B || !A._keep || !B._keep) return;
      if(pr.contained){
        const inner = pr.contained === 'b' ? B : A, outer = pr.contained === 'b' ? A : B;
        if(d === 'split'){
          const before = { ...outer, end: round3(inner.start) };
          const after = { ...outer, id: uid(), start: round3(inner.end), lyrics: '', w0: undefined, w1: undefined };
          byId[outer.id] = before._keep ? before : { ...before, _keep: true };
          if(after.end - after.start > 0.005) extra.push({ ...after, _side: outer._side, _keep: true });
          if(before.end - before.start <= 0.005) byId[outer.id]._keep = false;
        } else {
          const winner = d === 'a' ? A : B, loser = d === 'a' ? B : A;
          byId[loser.id] = { ...loser, _keep: false };
          byId[winner.id] = { ...winner, _keep: true };
        }
        return;
      }
      // partial: the loser is trimmed back to the winner's edge
      const win = d === 'a' ? A : B, lose = d === 'a' ? B : A;
      const L = { ...lose };
      if(L.start < win.start) L.end = round3(win.start); else L.start = round3(win.end);
      L._keep = L.end - L.start > 0.005;
      L._trimmed = true;
      byId[lose.id] = L; byId[win.id] = { ...win, _keep: true };
    });
    const asl = this._aslNow();
    const cards = [...Object.values(byId), ...extra].filter(c => c._keep)
      .map(c => { const d = c.end - c.start; return { ...c, _dur: d,
        _red: d < this.MIN_SHOT, _amber: !!(asl && d < asl*0.4 && d >= this.MIN_SHOT) }; })
      .sort((x,y) => x.start - y.start);
    const undecided = pairs.filter(pr => !dec[pr.key]).length;
    return { cards, pairs, deep, undecided, reds: cards.filter(c => c._red), ambers: cards.filter(c => c._amber) };
  }
  onMergeDropRed = (e) => {
    const id = e.currentTarget.dataset.id;
    this.setState(s => { const next = { ...(s.mergeChecks || {}) };
      if(!s.mergeChecks){ const cur = this._mergeChecked(); [...cur.a, ...cur.b].forEach(c => { next[c.id] = true; }); }
      delete next[id]; return { mergeChecks: next }; });
  }
  onMergeStep = (e) => {
    const to = +e.currentTarget.dataset.step;
    if(to === 2){
      const { a, b } = this._mergeChecked();
      if(!a.length && !b.length){ alert('Check at least one card.'); return; }
      const { deep } = this._collisions();
      if(deep){ alert('Three or more cards cover the same moment (' + deep.depth + ' at ' + fmtClock(deep.at) + ').\n\nUncheck cards until no more than two overlap.'); return; }
    }
    if(to === 3){
      const r = this._mergeResult();
      if(r.undecided){ alert(r.undecided + ' overlap(s) still need a winner.'); return; }
      if(r.reds.length){ alert(r.reds.length + ' card(s) came out under ' + Math.round(this.MIN_SHOT*1000) + ' ms.\n\nGive the whole span to the other card, or uncheck the short one.'); return; }
    }
    this.setState({ mergeStep: to });
  }
  onConfirmMerge = () => {
    const r = this._mergeResult();
    if(r.undecided || r.reds.length) return;
    if(this._tabs().length >= 8){ alert('Eight shot lists is the cap — delete one first.'); return; }
    const ta = this._tabs().find(t => t.id === this.state.mergeA);
    const tb = this._tabs().find(t => t.id === this.state.mergeB);
    const letter = this._tabLetter(this._tabs().length);
    const cards = r.cards.map(c => { const o = { ...c, id: uid() };
      delete o._side; delete o._keep; delete o._dur; delete o._red; delete o._amber; delete o._trimmed;
      return o; });
    this.logEvent('merge_card_tabs');
    this.updateProject(p => ({ ...p, cardTabs: [...(p.cardTabs||[]),
      { id: uid(), letter, name: 'Tab ' + (ta?ta.letter:'') + (tb?tb.letter:''), cards }] }),
      () => this.setState({ mergeOpen: false, mergeDecisions: {},
        measureWarn: 'Merged into Tab ' + (ta?ta.letter:'') + (tb?tb.letter:'') + ' · ' + cards.length + ' card(s). Both source lists are unchanged.' }));
  }
  // ---------- row check-boxes: scope bulk actions to a chosen subset ----------
  onRowCheck = (e) => {
    const id = e.currentTarget.dataset.id, on = e.target.checked;
    this.setState(s => { const c = { ...(s.checked||{}) }; if(on) c[id] = true; else delete c[id]; return { checked: c }; });
  }
  // one box per macro bracket: checks / unchecks every card filed under it
  onGroupCheck = (e) => {
    const ids = String(e.currentTarget.dataset.ids || '').split(',').filter(Boolean), on = e.target.checked;
    this.setState(s => { const c = { ...(s.checked||{}) }; ids.forEach(i => { if(on) c[i] = true; else delete c[i]; }); return { checked: c }; });
  }
  _checkedIn(list){ const c = this.state.checked || {}; return list.filter(x => c[x.id]).map(x => x.id); }
  // Lock / Clear act on the checked rows only. "All" is how you reach every row, so
  // each pane carries its own select-all box.
  _paneRows(pane){
    const p = this.state.project;
    if(pane === 'lyrics') return this._lyricGroups().filter(g => g.blockIdx != null);
    if(pane === 'macro') return p.macro || [];
    return (p.sections || []).filter(s => this._inView(s));
  }
  onSelectAllPane = (e) => {
    const pane = e.currentTarget.dataset.pane, on = e.target.checked;
    const ids = this._paneRows(pane).map(r => r.id);
    this.setState(s => { const c = { ...(s.checked||{}) };
      ids.forEach(i => { if(on) c[i] = true; else delete c[i]; }); return { checked: c }; });
  }
  _needChecks(pane, verb){
    const rows = this._paneRows(pane);
    if(!rows.length) return true;
    if(this._checkedIn(rows).length) return false;
    alert('Nothing is checked. Tick the rows you want to ' + verb + ', or use the All box.');
    return true;
  }
  _clearChecks(ids){ this.setState(s => { const c = { ...(s.checked||{}) }; ids.forEach(i => delete c[i]); return { checked: c }; }); }

  // quick-add: type "start - stop [optional title]" to create a section card
  onAddMeasureLen = (e) => this.setState({ addMeasureLen: e.target.value });
  // A card created by length has NO position yet: it waits at the top of the list and
  // stays off the waveform until you give it a start and stop and hit Apply.
  onAddByMeasure = () => {
    const divId = this.state.addMeasureLen || this.state.sliceTrackLen;
    const secs = this._divSeconds(divId);
    if(!secs || secs <= 0){ this.setState({ quickAddError: 'Set the BPM and time signature first — measure lengths come from them.' }); return; }
    const kind = this.state.newSectionKind === 'Special' ? 'Special' : 'Lyrical';
    const meta = KIND_META[kind] || KIND_META['Lyrical'];
    const label = (MUSICAL_DIV_MAP[divId] || {}).label || String(divId);
    const sec = { id: uid(), kind, title: '', type: kind === 'Special' ? 'Drop' : 'Verse',
      label: kind, start: 0, end: 0, wantDur: round3(secs), wantLabel: label,
      color: meta.color, lyrics: '', moodNotes: '', lane: 'top', locked: false,
      pending: true, undated: true };
    this.logEvent('add_card_by_measure');
    this.updateProject(p => ({ ...p, sections: [sec, ...p.sections] }), () => this.setState({ quickAddError: '' }));
  }
  onQuickAddText = (e) => this.setState({ quickAddText: e.target.value, quickAddError: '' });
  onQuickAddKey = (e) => { if(e.key === 'Enter'){ e.preventDefault(); this.onQuickAdd(); } };
  onQuickAdd = () => {
    this.logEvent('add_section_box');
    const dur = this.state.project.duration;
    if(!dur){ this.setState({ quickAddError: 'Load audio first, or use "Plan without audio".' }); return; }
    const text = this.state.quickAddText.trim();
    // one button, two routes: times in the box win; an empty box means "by length"
    if(!text){ this.setState({ quickAddError: 'Type a start and stop time — e.g. 00:13:250 - 00:25:600' }); return; }
    let m = text.match(TIME_RANGE_RE);
    if(!m) m = text.match(new RegExp('('+TIME_TOKEN+')\\s+('+TIME_TOKEN+')','i'));
    if(!m){ this.setState({ quickAddError: 'Type a start and stop time — e.g. 00:13:250 - 00:25:600 Piano shot' }); return; }
    let a = parseClock(m[1]), b = parseClock(m[2]);
    if(isNaN(a) || isNaN(b)){ this.setState({ quickAddError: 'Could not read those times. Use MM:SS:mmm or plain seconds.' }); return; }
    if(b < a){ const t = a; a = b; b = t; }
    a = Math.max(0, a); b = Math.min(dur, b);
    if(b - a < 0.05){ this.setState({ quickAddError: 'Stop must be after start (and inside the track).' }); return; }
    let rest = text.replace(m[0], '').replace(/[\[\]\(\)\{\}]/g, ' ').replace(/\s{2,}/g, ' ').trim();
    let kind = this.state.newSectionKind;
    if(/\bgap\b|instrumental/i.test(rest)){ kind = 'Gap'; rest = rest.replace(/\b(instrumental gap|instrumental|gap)\b/i, '').trim(); }
    else if(/\bspecial\b|\bother\b/i.test(rest)){ kind = 'Special'; rest = rest.replace(/\b(special|other)\b/i, '').trim(); }
    else if(/\blyrical\b/i.test(rest)){ kind = 'Lyrical'; rest = rest.replace(/\blyrical\b/i, '').trim(); }
    const id = this.spawnCard(round3(a), round3(b), kind);
    if(rest){ this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, title: rest } : s) })); }
    this.setState({ quickAddText: '', quickAddError: '' });
    this._flashCards([id]);
  }

  // start/end edits buffer here until the user hits Apply — rows don't re-sort mid-typing
  onRowDraft = (e) => {
    const id = e.target.dataset.id, f = e.target.dataset.field;
    const d = this.rowDrafts[id] || (this.rowDrafts[id] = {});
    d[f] = e.target.value;
    this.setState(s => ({ dirtyRows: { ...s.dirtyRows, [id]: true } }));
  }
  onApplyRow = (e) => this._applyRowById(e.currentTarget.dataset.id);
  // a typed start/stop takes effect as soon as you leave the box (or press Enter)
  onRowCommit = (e) => { const id = e.currentTarget.dataset.id; if(this.rowDrafts[id]) this._applyRowById(id); };
  _applyRowById(id){
    const d = this.rowDrafts[id];
    delete this.rowDrafts[id];
    this.setState(s => { const dr = { ...s.dirtyRows }; delete dr[id]; return { dirtyRows: dr }; });
    // commit the pending flag AND any buffered time edits, then re-sort chronologically.
    // Neighbours that were TOUCHING the old edges follow the new edges (gapless) —
    // only a real gap (a + sign) between cards stops the auto-adjust.
    {
      const me0 = this.state.project.sections.find(s => s.id === id);
      if(me0){
        let s0 = me0.start, e0 = me0.end;
        if(d && d.start !== undefined){ const v = parseClock(d.start); if(!isNaN(v)) s0 = v; }
        if(d && d.end !== undefined){ const v = parseClock(d.end); if(!isNaN(v)) e0 = v; }
        if(e0 < s0){ const t = s0; s0 = e0; e0 = t; }
        const hit = (e0 - s0 >= 0.05) ? this._lockedOverlaps(this.state.project.sections, s0, e0, id) : [];
        if(hit.length){ this._warnLocked(hit, 'change'); this.forceUpdate(); return; }
      }
    }
    this.updateProject(p => {
      const me = p.sections.find(s => s.id === id);
      if(!me) return p;
      let start = me.start, end = me.end;
      if(d && d.start !== undefined){ const v = parseClock(d.start); if(!isNaN(v)) start = v; }
      if(d && d.end !== undefined){ const v = parseClock(d.end); if(!isNaN(v)) end = v; }
      if(end < start){ const t = start; start = end; end = t; }
      start = round3(start); end = round3(end);
      const wasUndated = !!me.undated;
      // an undated card only becomes real once it has a genuine span
      if(wasUndated && end - start < 0.05) return p;
      const moved = { ...me, start, end, pending: false, undated: false, timeSet: true };
      delete moved.wantDur; delete moved.wantLabel;
      // no overlaps: the edited card replaces whatever it now covers, and takes over the
      // words sung in the time it took from its neighbours
      const covered = [];
      let sections = this._carveOverlap(p.sections.filter(s => s.id !== id), moved, { covered });
      if(covered.length){
        const cw = this._cardWords(me), n = cw.flat.length, span = Math.max(0.001, me.end - me.start);
        const own = cw.flat.map((x, k) => ({ ...x, src: me.id, t: me.start + (k + 0.5) * span / n, idx: cw.base0 != null ? cw.base0 + k : null }));
        Object.assign(moved, this._wordsCard([...own, ...covered]));
      }
      if(wasUndated) return { ...p, sections: [...sections, moved].sort((a,b)=>a.start-b.start) };
      // the card right before / right after (in time) follows the edited edge so the list stays
      // gapless — when it sat against that edge or within half a second of it
      const eps = 0.5, live = sections.filter(s => !s.undated);
      const prevN = live.filter(s => s.end <= me.start + 0.06).sort((a,b) => b.end - a.end)[0];
      const nextN = live.filter(s => s.start >= me.end - 0.06).sort((a,b) => a.start - b.start)[0];
      sections = sections.map(s => {
        if(s.locked) return s; // LOCKED cards never move — their times are frozen
        let ns = s;
        if(prevN && s.id === prevN.id && Math.abs(s.end - me.start) < eps && Math.abs(start - me.start) > 0.0005 && start > s.start + 0.05) ns = { ...ns, end: start, timeSet: true };
        if(nextN && s.id === nextN.id && Math.abs(s.start - me.end) < eps && Math.abs(end - me.end) > 0.0005 && end < s.end - 0.05) ns = { ...ns, start: end, timeSet: true };
        return ns;
      });
      return { ...p, sections: [...sections, moved].sort((x,y)=>x.start-y.start) };
    }, () => this._draw()); // card re-sorts into place; the page stays put
  }
  // spacebar / Enter in a time field commits it (blur triggers the field's own commit)
  onTimeSetKey = (e) => { if(e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); e.currentTarget.blur(); } }
  // spacebar / Enter in a card's time field hits its Apply
  onRowTimeKey = (e) => { if(e.key === 'Enter'){ e.preventDefault(); e.currentTarget.blur(); } }
  onSplitKey = (e) => { if(e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); this.onSplitSection(e); } }
  onSliceKey = (e) => { if(e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); this.onSliceSection(e); } }
  onBrSliceKey = (e) => { if(e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); this.onSliceBracket(e); } }
  _mouthOf(s){ return (s && s.kind === 'Lyrical') ? (MOUTH_PROMPT[s.mouth] ? s.mouth : 'lip') : null; }
  _migrateNoSync(){
    if(!this.state.project.sections.some(s => s.kind === 'Lyrical' && s.mouth === 'none')) return;
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.kind === 'Lyrical' && s.mouth === 'none' ? { ...s, kind: 'Special', sub: 'vocal_still', mouth: 'lip', color: KIND_META.Special.color, lane: KIND_META.Special.pos === 'bottom' ? 'bottom' : 'top' } : s) }));
  }
  _subOf(s){ const o = s && SUB_OPTS[s.kind === 'Instrumental Gap' ? 'Gap' : s.kind]; return o ? (o.some(x => x[0] === s.sub) ? s.sub : o[0][0]) : null; }
  _genKey(s){
    if(!s) return null;
    if(s.kind === 'Lyrical') return this._mouthOf(s) === 'vocal' ? 'lip_vocal' : 'lip_words';
    if(s.kind === 'Special') return this._subOf(s) === 'vocal_still' ? 'sp_vocal' : 'sp_act';
    return this._subOf({ ...s, kind: 'Gap' }) === 'broll_vocal' ? 'gap_vocal' : 'gap';
  }
  _subVals(s){
    const k = s.kind === 'Instrumental Gap' ? 'Gap' : s.kind, o = SUB_OPTS[k], v = this._subOf(s);
    const col = (KIND_META[s.kind] || {}).color || '#9C90A6';
    return { subSel: !!o, subVal: v || '', subOptions: (o || []).map(([v, label]) => ({ v, label })),
      subTitle: k === 'Special' ? 'What the special shot needs: a character performing (no singing), or a character vocalizing non-words with the mouth still' : 'What the gap shot needs: plain B-roll, or B-roll carrying vocalized non-words (no character)',
      subStyle: 'flex:none;background:var(--panel2);border:1px solid ' + col + '88;color:' + col + ';font-weight:700;border-radius:8px;padding:5px 7px;font-size:12px;outline:none;cursor:pointer;' };
  }
  _mouthVals(s){
    const isLyr = s.kind === 'Lyrical', m = this._mouthOf(s) || 'lip';
    const ask = isLyr && !s.mouthAsked && m === 'lip' && isVocables(s.lyrics);
    const col = { lip: '#6E8BFF', vocal: '#3DFFB0', none: '#9C90A6' }[m];
    const pills = isLyr && this.state.view === 'timeline' && (this.state.wfStep || 1) === 3 && (((this.state.subStepT||{})[3]) || 1) === 2;
    const PC = { lip: '#6E8BFF', vocal: '#3DFFB0', none: '#9C90A6' };
    return { isLyr, mouth: m, mouthAsk: ask && !pills, mouthSel: isLyr && !pills, mouthPills: pills,
      mouthPillOpts: MOUTH_OPTS.map(([v, label]) => ({ v, label: label.replace(/^\S+\s/, ''), on: m === v, c: PC[v],
        title: ({ lip: 'The mouth matches each word', vocal: 'ooh / ahh / la — mouth moves with the sound, no word shapes', none: 'Not singing on camera' })[v],
        style: 'display:inline-flex;align-items:center;gap:5px;cursor:pointer;border-radius:7px;padding:4px 8px;font-size:11.5px;font-weight:700;white-space:nowrap;border:1px solid ' + (m === v ? PC[v] : 'var(--line)') + ';background:' + (m === v ? PC[v] + '24' : 'transparent') + ';color:' + (m === v ? PC[v] : 'var(--dim)') + ';' })),
      mouthOptions: MOUTH_OPTS.map(([v, label]) => ({ v, label })),
      mouthStyle: 'flex:none;background:var(--panel2);border:1px solid ' + col + '88;color:' + col + ';font-weight:700;border-radius:8px;padding:5px 7px;font-size:12px;outline:none;cursor:pointer;',
      mouthTitle: 'How the mouth reads on camera — Lip sync: matched to each word · Vocalizing: moves with the sound (ooh / ahh / la), no word shapes · No sync: not singing on camera. Goes into this card’s video prompt.' };
  }
  // flag answer: "Vocalizing?" → Yes sets vocalizing, No keeps lip sync; either way it stops asking
  onMouthSet = (e) => {
    const id = e.currentTarget.dataset.id, v = e.currentTarget.dataset.v;
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, mouth: v, mouthAsked: true } : s) }));
  }
  // one click: read every lip sync card's lyrics and tick the right option
  onIdentifyMouth = () => {
    let voc = 0, none = 0, lip = 0;
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => {
      if(s.kind !== 'Lyrical' || s.undated || s.locked || s.mouthAsked) return s;
      const txt = (s.lyrics || '').trim();
      if(!txt) return s;
      const mouth = isVocables(txt) ? 'vocal' : 'lip';
      if(mouth === 'vocal') voc++; else if(mouth === 'none') none++; else lip++;
      return { ...s, mouth, mouthAsked: true };
    }) }), () => this.setState({ measureWarn: 'Identified: ' + voc + ' vocalizing · ' + none + ' no sync (no words) · ' + lip + ' synced to words. Locked or already-answered cards were left alone.' }));
  }
  onMouthAll = (e) => {
    const v = e.currentTarget.dataset.v; let n = 0;
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => (s.kind === 'Lyrical' && !s.undated && !s.locked) ? (n++, { ...s, mouth: v, mouthAsked: true }) : s) }),
      () => this.setState({ measureWarn: n + ' lip sync card' + (n === 1 ? '' : 's') + ' set to ' + ({ lip: 'Synced to words', vocal: 'Vocalizing', none: 'No sync' })[v] + '.' }));
  }
  onMouthAnswer = (e) => {
    const id = e.currentTarget.dataset.id, v = e.currentTarget.dataset.v;
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, mouth: v, mouthAsked: true } : s) }));
  }
  onSectionField = (e) => {
    const id = e.target.dataset.id, f = e.target.dataset.field;
    let v = e.target.value;
    if(f === 'start' || f === 'end') v = parseFloat(v) || 0;
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => {
      if(s.id !== id) return s;
      const ns = { ...s, [f]: v };
      if(f === 'mouth') ns.mouthAsked = true;
      if(f === 'mouth' && v === 'none'){ ns.kind = 'Special'; ns.sub = 'vocal_still'; ns.mouth = 'lip'; const meta = KIND_META.Special; ns.color = meta.color; ns.lane = meta.pos === 'bottom' ? 'bottom' : 'top'; }
      if(f === 'type') ns.color = COLOR_BY_TYPE[v] || s.color;
      if(f === 'kind'){ const meta = KIND_META[v] || KIND_META['Lyrical']; ns.color = meta.color; ns.lane = meta.pos === 'bottom' ? 'bottom' : 'top'; }
      // editing a card's lyrics re-anchors its words, so the lyric editor shows the
      // adjusted portion identically on re-entry (locked cards included)
      if(f === 'lyrics'){ const an = this._anchorsFromLyrics(v, s); if(an){ ns.w0 = an.w0; ns.w1 = an.w1; } }
      return ns;
    }) }));
  }
  // locate a card's lyric text in the song's word stream → word anchors (w0/w1).
  // Exact word-sequence match; repeated phrases resolve to the occurrence nearest
  // the card's previous anchor (or its start time).
  // Re-time carved cards from their WORDS, using the current lyrical boundaries — the
  // same protocol carving uses. Nothing is re-carved: a card keeps its words, its notes
  // and its lyrics, and only its start/stop move to where those words now sit.
  onRealignCarves = (silent) => {
    const p = this.state.project;
    if(!(p.meta.lyrics||'').trim()){ if(!silent) alert('Paste your lyrics first.'); return; }
    const words = this.mappingWordModel().lines.flatMap(l => l.words);
    if(!words.length){ if(!silent) alert('No word timing available — set your lyrical boundaries first.'); return; }
    const byIdx = {}; words.forEach(w => { byIdx[w.idx] = w; });
    let n = 0, skipped = 0;
    const next = p.sections.map(s => {
      if(s.locked){ skipped++; return s; }
      if(s.timeSet || s.sliceHome) return s;   // you placed / sliced this card's times by hand — they stay exactly put
      // only anchors that actually read the card's own text are trusted
      const cw = this._cardWords(s);
      if(cw.base0 == null || !cw.flat.length) return s;
      const a = cw.base0, b = cw.base0 + cw.flat.length - 1;
      const w0 = byIdx[a], w1 = byIdx[b];
      if(!w0 || !w1) return s;
      const start = round3(Math.min(w0.t0, w1.t0)), end = round3(Math.max(w0.t1, w1.t1));
      if(!(end > start)) return s;
      if(Math.abs(start - s.start) < 0.005 && Math.abs(end - s.end) < 0.005) return s;
      n++;
      return { ...s, start, end, w0: a, w1: b };
    }).sort((x,y)=>x.start-y.start);
    const guarded = this._guardMoves(p.sections, next).sort((x,y)=>x.start-y.start);
    { const was = {}; p.sections.forEach(s => { was[s.id] = s; });
      n = guarded.filter(s => was[s.id] && (Math.abs(was[s.id].start - s.start) > 0.0005 || Math.abs(was[s.id].end - s.end) > 0.0005)).length; }
    if(!n){ if(!silent) alert('Every carved card is already on its words.' + (skipped ? ' (' + skipped + ' locked card(s) were left alone.)' : '')); return; }
    this.logEvent('realign_carves');
    this.updateProject(pr => ({ ...pr, sections: guarded }), () => { this._draw();
      this.setState({ measureWarn: 'Re-aligned ' + n + ' carved card(s) to their lyrics.' +
        (skipped ? ' ' + skipped + ' locked card(s) left untouched — unlock them to include them.' : '') }); });
  }
  // A card is OUT OF ALIGNMENT when the words it holds no longer sit where the card
  // does — locked cards can't move themselves, so those are the ones that go red.
  _cardDrift(s, byIdx){
    return 0; // estimated line timing is not absolute — user fine-tuning is never flagged

    let d = this._anchorDrift(s);
    if(byIdx && s.w0 != null && s.w1 != null){
      const w0 = byIdx[s.w0], w1 = byIdx[s.w1];
      if(w0 && w1) d = Math.max(d, Math.abs(w0.t0 - s.start), Math.abs(w1.t1 - s.end));
    }
    return d;
  }
  _lyricGroupAt(t0, t1){
    let best = null, bestOv = 0;
    (this.state.project.lyricGroups||[]).forEach(g => {
      const o = Math.min(t1, g.end) - Math.max(t0, g.start);
      if(o > bestOv){ bestOv = o; best = g; }
    });
    return bestOv > 0.02 ? best : null;
  }
  // How far the card's lyrical section has moved since the card was placed in it.
  _anchorDrift(s){
    const a = s.srcG; if(!a) return 0;
    const g = (this.state.project.lyricGroups||[]).find(x => x.id === a.id);
    if(!g) return 0;
    return Math.max(Math.abs(g.start - a.start), Math.abs(g.end - a.end));
  }
  // Every card remembers its lyrical section and that section's span when it was placed.
  // Safety net for every AUTOMATIC re-time (realign, boundary follow, reflow): a card is
  // never moved out of the macro section it sits in, and never moved on top of another
  // card — it is trimmed to the free time beside its neighbours, or left where it was.
  // So the cards on the waveform and the card list always match one-for-one.
  _guardMoves(prevSecs, nextSecs){
    const macs = sanitizeMacro(this.state.project.macro || []);
    const before = {}; (prevSecs || []).forEach(s => { before[s.id] = s; });
    const changed = (s) => { const o = before[s.id]; return !!o && (Math.abs(o.start - s.start) > 0.0005 || Math.abs(o.end - s.end) > 0.0005); };
    const revert = (s) => { const o = before[s.id]; return { ...s, start: o.start, end: o.end }; };
    let out = (nextSecs || []).map(s => {
      if(!changed(s)) return s;
      if(macs.length){
        const hb = this._homeBr(before[s.id], macs), nb = this._homeBr(s, macs);
        if(hb && (!nb || nb.id !== hb.id)) return revert(s);
      }
      return s;
    });
    const live = (x) => !x.undated && x.end > x.start;
    const order = out.map((s, i) => i).filter(i => changed(out[i]) && live(out[i])).sort((a, b) => out[a].start - out[b].start);
    for(const i of order){
      let m = out[i];
      let a = m.start, b = m.end; const mid = (a + b) / 2;
      for(let j=0;j<out.length;j++){
        if(j === i) continue; const x = out[j];
        if(!live(x) || x.end <= a + 0.001 || x.start >= b - 0.001) continue;
        if((x.start + x.end) / 2 <= mid) a = Math.max(a, x.end); else b = Math.min(b, x.start);
      }
      if(b - a >= 0.05) out[i] = (a !== m.start || b !== m.end) ? { ...m, start: round3(a), end: round3(b) } : m;
      else out[i] = revert(m);
    }
    return out;
  }
  // Move a boundary and unlocked cards ride along proportionally; locked cards can't
  // move, so they fall out of alignment and get flagged red.
  _followBoundaries(){
    const p = this.state.project;
    if(!(p.lyricGroups||[]).length || !(p.sections||[]).length) return;
    const byId = {}; p.lyricGroups.forEach(g => { byId[g.id] = g; });
    let moved = 0, seeded = 0;
    const next = p.sections.map(s => {
      const a = s.srcG;
      if(!a || !byId[a.id]){
        const g = this._lyricGroupAt(s.start, s.end);
        if(!g) return s;
        seeded++;
        return { ...s, srcG: { id: g.id, start: g.start, end: g.end } };
      }
      const g = byId[a.id];
      if(Math.abs(g.start - a.start) < 0.005 && Math.abs(g.end - a.end) < 0.005) return s;
      if(s.locked) return s;
      // only lip sync cards ride their micro section; Special / Gap cards and anything you
      // timed by hand stay exactly where you put them
      if(s.kind !== 'Lyrical' || s.timeSet) return { ...s, srcG: { id: g.id, start: g.start, end: g.end } };
      const sp0 = Math.max(0.001, a.end - a.start), sp1 = g.end - g.start;
      const st = round3(g.start + (s.start - a.start) / sp0 * sp1);
      const en = round3(g.start + (s.end - a.start) / sp0 * sp1);
      if(!(en > st)) return s;
      moved++;
      const mapT = (x) => round3(g.start + (x - a.start) / sp0 * sp1);
      const sh = s.sliceHome ? { ...s.sliceHome, start: mapT(s.sliceHome.start), end: mapT(s.sliceHome.end) } : s.sliceHome;
      return { ...s, start: st, end: en, sliceHome: sh, srcG: { id: g.id, start: g.start, end: g.end } };
    });
    if(!moved && !seeded) return;
    this.updateProject(pr => ({ ...pr, sections: this._guardMoves(pr.sections, next).sort((x,y)=>x.start-y.start) }), () => this._draw());
  }
  _wordIndex(){
    try {
      const p = this.state.project;
      if(!(p.meta.lyrics||'').trim() || !(p.lyricGroups||[]).length) return null;
      const m = {}; this.mappingWordModel().lines.forEach(l => l.words.forEach(w => { m[w.idx] = w; }));
      return m;
    } catch(e){ return null; }
  }
  // Boundaries moved → unlocked cards follow them on their own, silently.
  _autoRealign(){ try { this.onRealignCarves(true); } catch(e){} try { this._followBoundaries(); } catch(e){} }
  // Save in the lyric sheet: re-derive every name and re-place everything the sheet drives.
  onSaveLyricsSheet = () => {
    const p = this.state.project;
    this._mapModel = null; this._mapModelKey = null;   // drop the cached word model
    this._syncMacroNames(() => {
      this._autoRealign();
      this._reflowCardsToGroups(this.state.project.lyricGroups || []);
      this._mapSnapMacro = JSON.stringify(this.state.project.macro);
      this._draw();
      const ls = this._lyricGroups().filter(g => g.blockIdx != null).length;
      // with the prep service in play: time the saved lyrics (pass 2) and point at the
      // Lyric Transcription page instead of closing
      if(this.state.project.prepJob || this._alignment){
        this._alignPass2();
        this.setState({ flashTxPage: true, flashLyrics: false, dockNotes: (this.state.dockNotes || []).filter(n => n.kind !== 'lyrics'),
          measureWarn: 'Lyrics saved · now check the Lyric Transcription page (\u2192) for word timing.' });
        if(this.state.project.stemNames && this.state.project.stemNames.length) this._pushDock('STEM SEPARATION COMPLETE:', 'stems');
        return;
      }
      this.setState({ showLyricsModal: false,
        measureWarn: 'Lyrics saved · ' + ls + ' lyrical section(s) and ' + (p.macro||[]).length +
          ' macro-section(s) re-titled from the sheet, cards re-timed to their words.' });
    });
  }
  _anchorsFromLyrics(text, s){
    const norm = t => t.toLowerCase().replace(/[^a-z0-9']+/gi, '');
    const target = (text||'').split(/\s+/).map(norm).filter(Boolean);
    if(!target.length) return null;
    const words = this.mappingWordModel().lines.flatMap(l => l.words);
    const wn = words.map(w => norm(w.text));
    const hits = [];
    for(let j=0; j+target.length<=wn.length; j++){
      let ok = true;
      for(let k=0;k<target.length;k++){ if(wn[j+k] !== target[k]){ ok = false; break; } }
      if(ok) hits.push(j);
    }
    let hint = s.w0;
    if(hint == null){ const w = words.find(w => w.t0 >= (s.start||0) - 0.01); hint = w ? w.idx : 0; }
    if(!hits.length){
      // fuzzy fallback: longest matching PREFIX of the card's lyrics (min 2 words) —
      // covers lyrics that were hand-trimmed/edited on the card and no longer match exactly
      for(let len = target.length - 1; len >= 2; len--){
        const ph = [];
        for(let j=0; j+len<=wn.length; j++){
          let ok = true;
          for(let k=0;k<len;k++){ if(wn[j+k] !== target[k]){ ok = false; break; } }
          if(ok) ph.push(j);
        }
        if(ph.length){
          let b = ph[0];
          for(const h of ph) if(Math.abs(h - hint) < Math.abs(b - hint)) b = h;
          return { w0: b, w1: Math.min(wn.length - 1, b + target.length - 1) };
        }
      }
      return null;
    }
    let best = hits[0];
    for(const h of hits) if(Math.abs(h - hint) < Math.abs(best - hint)) best = h;
    return { w0: best, w1: best + target.length - 1 };
  }
  // macro brackets (Autopilot structure) — primary title + editable boundaries, no cards
  onMacroField = (e) => {
    const id = e.target.dataset.id, f = e.target.dataset.field;
    this.updateProject(p => ({ ...p, macro: p.macro.map(m => m.id === id ? { ...m, [f]: e.target.value } : m) }));
  }
  // per-field time editing: buffer the raw text so digits don't reformat / reorder mid-type,
  // commit (parse) on blur. Never re-sorts, so brackets stay put.
  onMacroDraft = (e) => { const id = e.target.dataset.id, f = e.target.dataset.field; (this.macroDrafts[id] = this.macroDrafts[id] || {})[f] = e.target.value; this.forceUpdate(); }
  onMacroCommit = (e) => {
    const id = e.target.dataset.id, f = e.target.dataset.field;
    const d = this.macroDrafts[id]; if(!d || d[f] === undefined) return;
    const raw = d[f]; delete d[f];
    const v = parseClock(raw);
    if(isNaN(v)){ this.forceUpdate(); return; }
    const nv = round3(v);
    this.updateProject(p => {
      const sorted = [...p.macro].sort((a,b)=>a.start-b.start);
      const idx = sorted.findIndex(m => m.id === id);
      const me = sorted[idx]; if(!me) return p;
      // free ms editing — snap to a measure only when the typed value is already within
      // ~⅓ bar of one (so fine manual adjustments to the ms are honored, not overridden)
      const bar = this._barSeconds();
      let snapped = nv;
      if(bar){ const near = this._snapToBar(nv); if(Math.abs(near - nv) < bar/3) snapped = near; }
      snapped = round3(snapped);
      // auto-align: the touching neighbour's edge follows so the pair stays gapless.
      // Tolerance is a third of a bar (not 6ms) so a snapped/dragged boundary still
      // counts as "touching"; a LOCKED neighbour never moves, and we clamp instead.
      const tol = bar ? bar/3 : 0.25;
      const prev = idx > 0 ? sorted[idx-1] : null;
      const next = idx < sorted.length-1 ? sorted[idx+1] : null;
      if(f === 'start'){
        if(prev && prev.locked) snapped = Math.max(snapped, prev.end);
        snapped = Math.min(snapped, me.end - 0.05);
      } else {
        if(next && next.locked) snapped = Math.min(snapped, next.start);
        snapped = Math.max(snapped, me.start + 0.05);
      }
      snapped = round3(snapped);
      return { ...p, macro: p.macro.map(m => {
        if(m.id === id) return { ...m, [f]: snapped };
        if(f === 'start' && prev && m.id === prev.id && !prev.locked && Math.abs(prev.end - me.start) < tol) return { ...m, end: snapped };
        if(f === 'end' && next && m.id === next.id && !next.locked && Math.abs(next.start - me.end) < tol) return { ...m, start: snapped };
        return m;
      }) };
    });
  }
  onToggleMacroLock = (e) => {
    this.logEvent('lock_bracket_toggle');
    const id = e.currentTarget.dataset.id;
    const cur = (this.state.project.macro||[]).find(m => m.id === id);
    // a macro-section can only lock once its duration is a WHOLE number of measures
    if(cur && !cur.locked){
      const _ms = [...(this.state.project.macro||[])].sort((x,y)=>x.start-y.start);
      const _edge = _ms.length && (_ms[0].id === cur.id || _ms[_ms.length-1].id === cur.id);
      const st = (isLeadBr(cur) || _edge) ? null : this._macroBarStats(cur);
      if(st && st.off){
        alert('This macro-section isn\u2019t a whole measure long (' + (st.short||'') + ').\n\nZoom in and drag its barrier onto a measure line — the red outline clears once the duration is a whole number, then it can lock.');
        return;
      }
    }
    this.updateProject(p => {
      const macro = p.macro.map(m => m.id === id ? { ...m, locked: !m.locked } : m);
      const nowLocked = (macro.find(m => m.id === id) || {}).locked;
      // locking snaps a freshly-added bracket into its chronological place in the list
      return { ...p, macro: nowLocked ? [...macro].sort((a,b)=>a.start-b.start) : macro };
    });
  }
  onDeleteMacro = (e) => { const id = e.currentTarget.dataset.id; const m = this.state.project.macro.find(x => x.id === id); if(m && m.locked) return; this.updateProject(p => ({ ...p, macro: p.macro.filter(m => m.id !== id) })); }
  // colour swatch: click cycles the bracket colour; click-and-drag reorders it up/down
  // (times auto-retile, preserving each bracket's duration, gapless).
  onMacroColorDown = (e) => {
    e.preventDefault();
    const id = e.currentTarget.dataset.id;
    const m = this.state.project.macro.find(x => x.id === id); if(!m) return;
    this._macroDrag = { id, moved: false, startY: e.clientY, locked: !!m.locked };
    window.addEventListener('pointermove', this._onMacroColorMove);
    window.addEventListener('pointerup', this._onMacroColorUp);
  }
  _onMacroColorMove = (e) => {
    const d = this._macroDrag; if(!d || d.locked) return;
    if(!d.moved && Math.abs(e.clientY - d.startY) < 5) return;
    d.moved = true;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const row = el && el.closest ? el.closest('[data-macrorow]') : null;
    if(!row) return;
    const overId = row.getAttribute('data-macrorow');
    if(!overId || overId === d.id) return;
    this.updateProject(p => {
      const arr = [...p.macro];
      const from = arr.findIndex(m => m.id === d.id);
      const to = arr.findIndex(m => m.id === overId);
      if(from < 0 || to < 0) return p;
      const [moved] = arr.splice(from, 1);
      arr.splice(to, 0, moved);
      return { ...p, macro: arr };
    });
  }
  _onMacroColorUp = () => {
    window.removeEventListener('pointermove', this._onMacroColorMove);
    window.removeEventListener('pointerup', this._onMacroColorUp);
    const d = this._macroDrag; this._macroDrag = null;
    if(!d) return;
    if(d.moved){ this.updateProject(p => ({ ...p, macro: this._retileMacro(p.macro) })); }
    else { this.setState(st => ({ macroColorFor: st.macroColorFor === d.id ? null : d.id })); }
  }
  // re-lay brackets end-to-end in their current list order, preserving each duration
  _retileMacro(arr){
    if(!arr.length) return arr;
    let cursor = Math.min.apply(null, arr.map(m => m.start));
    return arr.map(m => { const dur = Math.max(0.05, m.end - m.start); const s = round3(cursor); const e = round3(cursor + dur); cursor += dur; return { ...m, start: s, end: e }; });
  }
  // the colour you pick sticks: renaming from the lyric sheet no longer resets it
  onPickMacroColor = (e) => {
    const id = e.currentTarget.dataset.id, c = e.currentTarget.dataset.c || e.target.value; if(!id || !c) return;
    this.updateProject(p => ({ ...p, macro: p.macro.map(m => m.id === id ? { ...m, color: c, colorSet: true } : m) }), () => this._draw());
    if(e.currentTarget.dataset.c) this.setState({ macroColorFor: null });
  }
  onCloseMacroColor = () => this.setState({ macroColorFor: null });
  // every row dot: open the step that edits this kind of row, zoom the waveform so the
  // span fills about two-thirds of the view, centre it and park the playhead on its start
  _focusSpan(a, b, nav, flashId){
    const dur = this.state.project.duration || 0; if(!dur || !(b > a)) return;
    const sc = this.scrollRef && this.scrollRef.current;
    const viewW = (sc && sc.clientWidth) || 1000, base = viewW;
    const zoom = Math.max(1, Math.min(this._zoomCap(), Math.round(dur / Math.max(0.25, (b - a) * 1.5) * 100) / 100));
    this.marker = a; this._clickStart = a;
    this.setState(st => ({ ...(typeof nav === 'function' ? nav(st) : (nav || {})), zoom, flashWaveId: flashId || null }), () => {
      this._measure();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        this.seek(a);
        const el = this.scrollRef && this.scrollRef.current; if(!el) return;
        const w = this.state.timelineWidth || el.scrollWidth || base * zoom;
        el.scrollLeft = Math.max(0, (a + b) / 2 / dur * w - el.clientWidth / 2);
        const r = el.getBoundingClientRect();
        if(r.top < 60 || r.top > window.innerHeight - 120) window.scrollBy({ top: r.top - 140, behavior: 'smooth' });
        this._draw();
      }));
    });
    clearTimeout(this._flashWaveT); this._flashWaveT = setTimeout(() => this.setState({ flashWaveId: null }), 1600);
  }
  // the dot: show this macro section on the waveform
  onJumpToMacroWave = (e) => {
    const id = e.currentTarget.dataset.id;
    const m = (this.state.project.macro || []).find(x => x.id === id); if(!m) return;
    this._focusSpan(m.start, m.end, st => ({ view: 'timeline', wfStep: 2, subStepT: { ...(st.subStepT||{}), 2: 2 }, activePane: 'macro' }), id);
  }
  cycleMacroColor(id){
    this.updateProject(p => ({ ...p, macro: p.macro.map(m => {
      if(m.id !== id) return m;
      const i = BRACKET_PALETTE.indexOf(m.color);
      return { ...m, color: BRACKET_PALETTE[(i + 1) % BRACKET_PALETTE.length] };
    }) }));
  }
  onMacroAddField = (e) => { this.setState({ [e.target.dataset.field]: e.target.value }); }
  onMacroAddKey = (e) => { if(e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); this.onMacroAdd(); } }
  onMacroAdd = () => {
    const dur = this.state.project.duration;
    if(!dur){ alert('Load an audio file or set a song length first ("Plan without audio").'); return; }
    let a = parseClock(this.state.macroAddStart), b = parseClock(this.state.macroAddEnd);
    if(isNaN(a) || isNaN(b)){ alert('Enter a start and stop time (MM:SS:mmm or plain seconds).'); return; }
    if(b < a){ const t = a; a = b; b = t; }
    a = Math.max(0, a); b = Math.min(dur, b);
    if(b - a < 0.05){ alert('Stop must be after start (and inside the track).'); return; }
    const label = (this.state.macroAddLabel || '').trim();
    const h = label ? this.headerType('[' + label + ']') : null;
    const type = h ? h.type : 'Interlude';
    const mb = { id: uid(), label: (h ? h.label : label) || type, type, color: COLOR_BY_TYPE[type] || '#9C90A6', start: round3(a), end: round3(b), locked: false };
    // a new bracket takes its place in time order, not at the top of the list
    this.updateProject(p => ({ ...p, macro: [mb, ...this._carveMacroOverlap(p.macro, mb)].sort((x,y)=>x.start-y.start) }));
    this.setState({ macroAddLabel: '', macroAddStart: '', macroAddEnd: '' });
  }
  // no overlapping macro-sections: a new/edited one trims or replaces the UNLOCKED ones
  // it covers (locked stay frozen). Same rules as _carveOverlap but for the macro list.
  _carveMacroOverlap(macro, mb){
    const out = [];
    for(const e of macro){
      if(e.id === mb.id) continue;
      if(e.locked){ out.push(e); continue; }
      if(e.end <= mb.start + 0.001 || e.start >= mb.end - 0.001){ out.push(e); continue; } // no overlap
      const leftKeep = e.start < mb.start - 0.05, rightKeep = e.end > mb.end + 0.05;
      if(leftKeep && rightKeep){ out.push({ ...e, end: round3(mb.start) }); out.push({ ...e, id: uid(), start: round3(mb.end) }); }
      else if(leftKeep){ out.push({ ...e, end: round3(mb.start) }); }
      else if(rightKeep){ out.push({ ...e, start: round3(mb.end) }); }
      // else fully covered → dropped
    }
    return out;
  }
  onMacroBarsDraft = (e) => { const id = e.target.dataset.id; (this.macroDrafts[id] = this.macroDrafts[id] || {}).bars = e.target.value; this.forceUpdate(); }
  onMacroBarsCommit = (e) => {
    const id = e.target.dataset.id;
    const d = this.macroDrafts[id]; if(d) delete d.bars;
    const bars = parseFloat(String(e.target.value).replace(/[^0-9.]/g,''));
    const barSec = this._barSeconds();
    if(isNaN(bars) || bars <= 0 || !barSec){ this.forceUpdate(); return; }
    this.updateProject(p => {
      const sorted = [...p.macro].sort((a,b)=>a.start-b.start);
      const idx = sorted.findIndex(m => m.id === id);
      const me = sorted[idx]; if(!me) return p;
      const newEnd = round3(me.start + bars * barSec);
      const moved = { ...me, end: newEnd };
      const next = sorted[idx+1];
      const touching = next && Math.abs(next.start - me.end) < 0.06;
      // shrinking with a LOCKED next section (or none) leaves a hole — fill it with a
      // new macro-section carrying the leftover duration
      const leftover = (newEnd < me.end - 0.05) && (!next || next.locked)
        ? { id: uid(), label: 'Section', type: 'Verse', color: COLOR_BY_TYPE['Verse'] || '#9C90A6', start: newEnd, end: round3(me.end), locked: false }
        : null;
      let macro = this._carveMacroOverlap(p.macro, moved).map(m => {
        if(m.locked) return m;
        if(next && m.id === next.id && touching) return { ...m, start: newEnd };
        return m;
      });
      macro = macro.map(m => m.id === id ? moved : m);
      if(leftover){ const at = macro.findIndex(m => m.id === id); macro.splice(at+1, 0, leftover); }
      return { ...p, macro };
    });
  }
  // ✴ Local prep service (tools/prep/prep.py serve). The browser can't run Whisper or
  // the stem models, so this posts the song (and the sung lines of the lyric sheet, when
  // there are any) to the service on this computer. It returns a prep bundle: words
  // aligned to the lyrics (or transcribed when there are none), stems on disk, beat grid.
  // If the service isn't running, offer to load a prep.json made with `prep.py run`.
  async _callPrep(o){
    o = o || {};
    const blob = await idbGet('current');
    if(!blob){ if(!o.quiet) this._notice('Upload the audio first.'); return null; }
    const lines = o.noLyrics ? [] : this.parseLyrics(this.state.project.meta.lyrics || '').flatMap(b => b.lines);
    const fd = new FormData();
    fd.append('audio', blob, this.state.project.audioName || 'audio.mp3');
    fd.append('lyrics', lines.join('\n'));
    if(o.job) fd.append('job', o.job);
    if(o.grid === false) fd.append('grid', '0');
    try {
      const res = await fetch('http://localhost:8766/pro/transcribe', { method: 'POST', body: fd });
      const data = await res.json().catch(() => null);
      if(!res.ok) throw new Error((data && data.error) || ('service responded ' + res.status));
      this.setState(st => ({ dockNotes: (st.dockNotes || []).filter(n => n.kind !== 'prepdown') }));
      return data;
    } catch(err){
      const down = err instanceof TypeError;   // fetch could not connect at all
      if(o.quiet){ if(down) this._pushDock('PREP SERVICE NOT RUNNING — START IT, THEN PRESS ✦ PREP', 'prepdown'); else this._pushDock('PREP ERROR: ' + String((err && err.message) || err).toUpperCase().slice(0, 60), 'prepdown'); return null; }
      if(await this._ask((down ? 'The prep service isn’t running on this computer.' : 'The prep service hit an error: ' + ((err && err.message) || err)) +
        '\n\nStart it in a terminal (see tools/prep/README.md):\n  python tools/prep/prep.py serve\n\nor process the song offline:\n  python tools/prep/prep.py run song.wav --lyrics lyrics.txt\n\nLoad a prep.json / words.json file now instead?')){
        const inp = document.createElement('input');
        inp.type = 'file'; inp.accept = '.json,application/json';
        inp.onchange = () => { const f = inp.files && inp.files[0]; if(f) this.onLoadAlignment({ target: { files: [f], value: '' } }); };
        inp.click();
      }
      return null;
    }
  }
  // At audio upload: pass 1 runs on its own (stems + transcription, or alignment when a
  // lyric sheet is already pasted). Quiet when the service isn't running — the dock says so.
  _autoPrep = async () => {
    if(this.state.txBusy) return;
    const hadLyrics = !!(this.state.project.meta.lyrics || '').trim();
    this.setState({ txBusy: true, dockNotes: (this.state.dockNotes || []).filter(n => n.kind !== 'prepdown') });
    try {
      const data = await this._callPrep({ quiet: true });
      if(!data) return;
      this._prepJob = data.job || null;
      await new Promise(r => this.updateProject(p => ({ ...p, prepJob: data.job || null }), r));
      const al = normAlignment(data);
      if(al && al.words && al.words.length) await this._storeAlignment(al);
      await this._applyGrid(data.grid);
      await this._loadStemsFromPrep(data);
      if(!hadLyrics && al && al.words && al.words.length){
        // transcription → lyric sheet to review: lines by pauses, a placeholder header to rename
        const GAP = 0.9, out = []; let cur = [];
        al.words.forEach((w, i) => { if(i && w.start - al.words[i-1].end > GAP && cur.length){ out.push(cur.join(' ')); cur = []; } cur.push(w.word); });
        if(cur.length) out.push(cur.join(' '));
        await new Promise(r => this.updateProject(p => ({ ...p, meta: { ...p.meta, lyrics: '[Verse 1]\n' + out.join('\n') } }), r));
        this._pushDock('TRANSCRIPTION RESULTS FINISHED, PLEASE REVIEW LYRICS NOW', 'lyrics');
        this.setState({ flashLyrics: true });
      } else if(this.state.project.stemNames && this.state.project.stemNames.length) this._pushDock('STEM SEPARATION COMPLETE:', 'stems');
    } finally { this.setState({ txBusy: false }); }
  }
  // After the lyric sheet is saved: pass 2 times YOUR corrected words on the dry vocal
  // (re-using the stems from pass 1), which fills the Lyric Transcription page.
  _alignPass2 = async () => {
    if(this.state.txBusy || !(this.state.project.meta.lyrics || '').trim()) return;
    this.setState({ txBusy: true, alignPending: true });
    try {
      const data = await this._callPrep({ quiet: true, job: this.state.project.prepJob || this._prepJob || '', grid: false });
      if(!data) return;
      const al = normAlignment(data);
      if(al && al.words && al.words.length){ await this._storeAlignment(al); this.setState({ flashTxPage: true }); }
    } finally { this.setState({ txBusy: false, alignPending: false }); }
  }
  // no lyric sheet yet: transcribe, then build the sheet and sections from the words
  onTranscribeLyrics = async () => {
    if(this.state.txBusy) return;
    this.setState({ txBusy: true });
    try {
      const data = await this._callPrep();
      if(data){
        await this._acceptAlignment(data);
        const n = await this._loadStemsFromPrep(data);
        // review the transcribed lyrics first; the stems notice follows once that's done
        this._pushDock('TRANSCRIPTION RESULTS FINISHED, PLEASE REVIEW LYRICS NOW', 'lyrics');
        this.setState({ flashLyrics: true });
      }
    } finally { this.setState({ txBusy: false }); }
  }
  // Tab 1: stems + word timing against the pasted lyrics + beat grid, in one go.
  // Cards and sections are left alone; only timing data is loaded.
  onRunPrep = async () => {
    if(this.state.txBusy) return;
    if(!(this.state.project.meta.lyrics || '').trim()){ return this.onTranscribeLyrics(); }
    this.setState({ txBusy: true });
    try {
      const data = await this._callPrep();
      if(data){
        await this._loadAlignmentData(data, 'prep');
        if(await this._loadStemsFromPrep(data)) this._pushDock('STEM SEPARATION COMPLETE:', 'stems');
      }
    } finally { this.setState({ txBusy: false }); }
  }
  // keep alignment data in memory + IndexedDB and refresh every label that shows it
  async _storeAlignment(data, opts){
    this._alignment = data;
    this._timeline = new LyricsTimeline(data);
    if(!(opts && opts.persist === false)){ try { await idbPut('alignment', new Blob([JSON.stringify(data)], { type:'application/json' })); } catch(err){} }
    const shaky = shakyWords(data).length;
    const how = (data.meta && data.meta.model) || 'aligned';
    this.setState({ hasAlignment: true, alignInfo: data.words.length + (data.words.length === 1 ? ' word' : ' words') + (shaky ? ' · ' + shaky + ' shaky' : '') + ' · ' + how });
  }
  _forgetAlignment(){
    this._alignment = null; this._timeline = null;
    try { idbDel('alignment'); } catch(err){}
    this.setState({ hasAlignment: false, alignInfo: '' });
  }
  // one line listing the words to double-check (low confidence) and any it couldn't time
  _alignmentReport(data){
    const sh = shakyWords(data), parts = [];
    if(sh.length) parts.push('⚠ ' + sh.length + ' shaky word' + (sh.length === 1 ? '' : 's') + ' to check: ' +
      sh.slice(0, 12).map(w => '“' + w.word + '” ' + fmtClock(w.start)).join(', ') + (sh.length > 12 ? ' …' : '') + '.');
    if(data.untimed) parts.push(data.untimed + ' word' + (data.untimed === 1 ? '' : 's') + ' could not be timed (check the lyric sheet matches the song).');
    return parts.join(' ');
  }
  // prep grid → BPM, Beat 1 (first downbeat) and time signature. The prep makes the
  // INITIAL Beat 1 placement; once Beat 1 has been set by hand (beat1Manual) it never moves it.
  async _applyGrid(g){
    if(!g || !g.bpm) return false;
    const p = this.state.project, bpm = Math.round(g.bpm * 100) / 100, off = round3(g.beat_offset || 0);
    if(p.beat1Manual) return false;
    const same = p.bpm && Math.abs(p.bpm - bpm) < 0.05 && Math.abs((p.beatOffset || 0) - off) < 0.01;
    if(same) return false;
    await new Promise(r => this.updateProject(q => ({ ...q, bpm, beatOffset: off, beatGridOn: true, ...(g.time_sig ? { timeSig: g.time_sig } : {}) }), r));
    try { this._draw(); this._realignPeaks(); } catch(err){}
    return true;
  }
  // shared: take alignment data → store it, build the lyric sheet, map the sections
  async _acceptAlignment(data){
    data = normAlignment(data);
    if(!data || !Array.isArray(data.words) || !data.words.length){ this._notice('That transcription had no timed words.'); return; }
    await this._storeAlignment(data);
    await this._applyGrid(data.grid);
    // lyric sheet: prefer the transcriber's own sectioned text, else group by pauses
    let text = (data.formatted_text || '').trim();
    if(!text){
      const GAP = 0.9, out = []; let cur = [];
      for(let i=0;i<data.words.length;i++){
        if(i && data.words[i].start - data.words[i-1].end > GAP && cur.length){ out.push(cur.join(' ')); cur = []; }
        cur.push(data.words[i].word);
      }
      if(cur.length) out.push(cur.join(' '));
      text = out.join('\n');
    }
    if(!(this.state.project.meta.lyrics||'').trim()){
      await new Promise(r => this.updateProject(p => ({ ...p, meta: { ...p.meta, lyrics: text } }), r));
    }
    // straight into sectioning — cards appear under the lyrics
    await this.onLyraSectionMap();
    const rep = this._alignmentReport(data);
    if(rep) this.setState({ measureWarn: (this.state.measureWarn ? this.state.measureWarn + ' ' : '') + rep });
  }
  // a loaded words.json / prep.json (any supported shape) → alignment + beat grid
  async _loadAlignmentData(data, how){
    data = normAlignment(data);
    const hasWords = data && Array.isArray(data.words) && data.words.length;
    const hasGrid = data && data.grid && data.grid.bpm;
    if(!hasWords && !hasGrid){ this._notice('No timed words in that file — expected a prep.json or words.json (each word needs a start and end).'); return; }
    if(hasWords) await this._storeAlignment(data);
    const gridDone = hasGrid ? await this._applyGrid(data.grid) : false;
    this.logEvent(how === 'prep' ? 'prep_service' : 'lyra_alignment_loaded');
    const st = data.stems && Object.keys(data.stems).length ? ' Stems saved to ' + (data.out_dir || 'the prep folder') + '.' : '';
    this.setState({ measureWarn: '✴ ' + (hasWords ? 'Word timing loaded — ' + data.words.length + (data.words.length === 1 ? ' word' : ' words') + ((data.meta && data.meta.mode) === 'align' ? ' aligned to your lyric sheet' : '') + '.' : '') +
      (gridDone ? ' Beat grid set to ' + data.grid.bpm + ' BPM.' : '') + st +
      (hasWords ? ' Auto Section Map now cross-checks against word timing (Method C), and “Fill lyrics from alignment” can populate every card. ' + this._alignmentReport(data) : '') });
  }
  onAutoFillLyrics = () => {
    if(!this._timeline){ this._notice('Load word timing first (⏱ Load word timing, or ✦ Prep in Tab 1 step 2).'); return; }
    let filled = 0;
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => {
      if(s.locked) return s;
      const m = this._timeline.matchSlot(s.start, s.end);
      if(!m || !m.text) return s;
      filled++;
      return { ...s, lyrics: m.text };
    }) }), () => this.setState({ measureWarn: '✴ Filled lyrics on ' + filled + ' card' + (filled===1?'':'s') + ' from the word-level alignment. Locked cards were left alone.' }));
  }
  onJumpToCarved = (e) => { const id = e.currentTarget.dataset.id; this._jumpToCardId(id); }
  onSeekMacro = (e) => {
    const id = e.currentTarget.dataset.id;
    const m = this.state.project.macro.find(x => x.id === id); if(!m) return;
    this.playRange(m.id, m.start, m.end);
  }
  // ---------- tap-to-section (two modes) ----------
  onTapMode = (e) => this.setState({ tapMode: e.currentTarget.dataset.mode, tapSetMarks: [] });
  onTapSet = () => {
    const t = round3(this.audio ? this.audio.currentTime : this.state.currentTime);
    const marks = this.state.tapSetMarks;
    if(this.state.tapMode === 'brackets'){
      const next = [...marks, t];
      this.setState({ tapSetMarks: next });
      this.retimeBrackets(next);
      return;
    }
    // section mode: open undesignated (pink) cards, categorise later
    if(marks.length === 0){ this.setState({ tapSetMarks: [t] }); return; }
    const last = marks[marks.length-1];
    if(t <= last + 0.05){ this.setState({ tapSetMarks: [...marks, t] }); return; }
    this.spawnCard(last, t, 'Undesignated', { pending: false });
    this.setState({ tapSetMarks: [...marks, t] });
  }
  // brackets mode: walk the taps and re-time the primary brackets in order
  retimeBrackets(marks){
    this.updateProject(p => {
      const sorted = [...p.macro].sort((a,b)=>a.start-b.start);
      const out = p.macro.map(m => ({ ...m }));
      for(let i=0;i<sorted.length;i++){
        if(marks[i] != null && marks[i+1] != null){
          const ref = out.find(m => m.id === sorted[i].id);
          if(ref && !ref.locked){ ref.start = marks[i]; ref.end = marks[i+1]; }
        }
      }
      return { ...p, macro: out };
    });
  }
  onTapReset = () => this.setState({ tapSetMarks: [] });
  // locking a card whose start/end sits near a bracket boundary SNAPS that boundary to
  // the card's exact time (neighbouring bracket edge follows, gapless) — so bracket
  // times, the lyric editor's horizontal lines and macro titling stay in sync with
  // manually corrected + locked cards, universally.
  _syncBracketsToCard(macro, card){
    const TOL = 1.25;
    const sorted = [...macro].sort((a,b)=>a.start-b.start);
    const snap = {};
    // a slice's INTERIOR seams (cut points inside its parent card) are not section
    // boundaries — locking a slice must never drag a macro line onto one of them
    const h = card.sliceHome;
    const interior = (t) => !!h && t > h.start + 0.01 && t < h.end - 0.01;
    for(let i=0;i<sorted.length-1;i++){
      const bnd = sorted[i].end;
      for(const t of [card.start, card.end]){
        if(interior(t)) continue;
        if(Math.abs(bnd - t) <= TOL && Math.abs(bnd - t) > 0.0005){
          const nb = Math.max(sorted[i].start + 0.05, Math.min(sorted[i+1].end - 0.05, t));
          snap[sorted[i].id] = { end: round3(nb) };
          snap[sorted[i+1].id] = Object.assign(snap[sorted[i+1].id]||{}, { start: round3(nb) });
        }
      }
    }
    if(!Object.keys(snap).length) return macro;
    return macro.map(m => snap[m.id] ? { ...m, ...snap[m.id] } : m);
  }
  onDeleteSection = (e) => {
    const id = e.currentTarget.dataset.id;
    this.updateProject(p => ({ ...p, sections: p.sections.filter(s => s.id !== id), shots: p.shots.map(sh => sh.sectionId === id ? { ...sh, sectionId: null } : sh) }));
  }
  onClearCards = async () => {
    if(this._needChecks('cards', 'remove')) return;
    if(!this.state.project.sections.length) return;
    {
      const picked = this._checkedIn(this.state.project.sections);
      if(picked.length){
        if(!await this._ask('Remove the ' + picked.length + ' checked shot card(s)?')) return;
        this.rowDrafts = {};
        this.updateProject(p => ({ ...p, sections: p.sections.filter(s => !picked.includes(s.id)) }), () => { this.setState({ dirtyRows: {} }); this._clearChecks(picked); });
        return;
      }
    }
    if(!await this._ask('Clear all ' + this.state.project.sections.length + ' section card(s)? The Autopilot structure brackets are kept. (Undo can bring them back.)')) return;
    this.rowDrafts = {};
    this.updateProject(p => ({ ...p, sections: [], shots: p.shots.map(sh => ({ ...sh, sectionId: null })) }), () => this.setState({ dirtyRows: {} }));
  }
  onSeekSection = (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id);
    if(s) this.seek(s.start);
  }
  // dot on a bracket row → jump straight to that bracket's rail in the cards section
  onJumpToBracketCards = (e) => this._jumpToBracketGroup(e.currentTarget.dataset.id);
  _jumpToBracketGroup = (id) => {
    if(this._ensureCardsTab(() => this._jumpToBracketGroup(id))) return;
    if(this.state.activePane !== 'cards'){ this.setState({ activePane: 'cards' }, () => setTimeout(() => this._jumpToBracketGroup(id), 340)); return; }
    const el = document.querySelector(`[data-bracketgroup="${id}"]`);
    if(el){
      const list = el.closest('[data-cardlist]');
      if(list){
        const lr = list.getBoundingClientRect();
        const er = el.getBoundingClientRect();
        list.scrollTo({ top: list.scrollTop + (er.top - lr.top) - 20, behavior: 'smooth' });
      }
      const r = el.getBoundingClientRect();
      window.scrollBy({ top: r.top - 120, behavior: 'smooth' });
    } else {
      // bracket not locked yet → no rail; land at the top of the cards section
      const qa = this.quickAddRef && this.quickAddRef.current;
      if(qa){ const r = qa.getBoundingClientRect(); window.scrollBy({ top: r.top - 140, behavior: 'smooth' }); }
    }
  }
  // plus between two cards → spawn an Undesignated card auto-filled with the gap
  // between its neighbours (upper card's end → lower card's start)
  // ---------- Phase 2: AI-video prompt from density analysis ----------
  // Format: [Subject/Setting], [Aesthetic Style]. Technical Execution:
  // [Motion Density←RMS], [Camera Movement←ZCR], [Lighting/Color←Centroid].
  // Editing Pace: [Cutting Pattern←Tempo].
  // maps density metrics → the exact SHOT_TYPES dropdown values (ported reference)
  _shotType(cent, rms, zcr){
    if(zcr > 0.08 && rms > 0.15) return 'Insert / Detail';
    if(zcr > 0.06 && cent > 2000) return 'POV';
    if(cent > 3500) return zcr < 0.03 ? 'Aerial' : 'Establishing';
    if(cent > 2800) return 'Establishing';
    if(cent > 2200) return 'Wide';
    if(cent > 1600) return 'Full';
    if(cent > 1200){ if(rms >= 0.08 && rms <= 0.15 && zcr < 0.04) return 'Two-shot'; return rms > 0.15 ? 'Over-shoulder' : 'Medium'; }
    if(cent > 900) return 'Medium CU';
    if(cent >= 600) return 'Close-up';
    return rms < 0.05 ? 'Extreme CU' : 'Close-up';
  }
  // detailed directorial mapping (matches the improved reference). rms cross-referenced
  // with bpm for editing pace, exactly like the librosa version.
  _promptTech(m, bpm){
    const rms = m ? m.rms : 0, zcr = m ? m.zcr : 0, cent = m ? m.cent : 0;
    const RT = 0.1, ZT = 0.05, CB = 2000, CD = 800;
    const motion = rms > RT ? 'High Motion Complexity / High Energy Actions' : 'Static Subjects / Minimal Internal Motion';
    const camera = zcr > ZT ? 'Rapid Whip-Pans / Handheld Jitter / Kinetic Sweeps' : 'Smooth Dollies / Fixed Tripod Mounts / Controlled Glides';
    const light = cent > CB ? 'High Exposure / Sharp High-Key Lighting / Blinding Highlights'
      : (cent < CD ? 'Deep Shadows / Low-Key Muted Tones / Heavy Silhouette Contrast' : 'Balanced Midtone Exposure / Stable Natural Gradients');
    const b = bpm ? bpm.toFixed(1) : '—';
    let pace;
    if(bpm > 120) pace = rms > RT ? `Aggressive Accelerated Cuts matching ${b} BPM rapid rhythm` : 'Intermittent Snapping Cuts matching fast framework';
    else pace = rms > RT ? `Steady Metric Cuts following leisurely ${b} BPM pulse` : 'Expansive Lingering Holds / Soft Dissolves';
    return { motion, camera, light, pace, shotType: this._shotType(cent, rms, zcr) };
  }
  // subject/style come from the per-section text entries; blank → subjectless/styleless
  _promptHead(id){
    const s = this.state.project.sections.find(x => x.id === id) || {};
    return { subject: (s.pSubject || '').trim(), style: (s.pStyle || '').trim() };
  }
  _buildPrompt(id){
    const { subject, style } = this._promptHead(id);
    const t = this._promptTech(this.state.densRes[id], this.state.project.bpm || 0);
    const eng = (this.state.engRes||{})[id]; // genre-aware suggestion from mv-engine
    const head = (subject || style)
      ? `[${subject || 'unspecified subject'}], [${style || 'unspecified style'}]. `
      : '';
    const s = this.state.project.sections.find(x => x.id === id) || {};
    const mo = this._mouthOf(s);
    const perf = mo ? ` Performance: [${MOUTH_PROMPT[mo]}].` : '';
    const lyr = (mo !== 'none' && s.lyricsInPrompt && (s.lyrics||'').trim()) ? ` ${mo === 'vocal' ? 'Vocal sounds' : 'Lyrics'}: "${s.lyrics.trim().replace(/\s+/g,' ')}".` : '';
    const meta = this.state.project.meta || {}, q = this.state.songQual;
    let bits = [];
    if((meta.songQualText||'').trim()) bits = [meta.songQualText.trim()];
    else if((s.pGenre||'').trim() || (s.pMood||'').trim()) bits = [s.pGenre, s.pMood].filter(v => (v||'').trim());
    else if(q) bits = [q.genre, q.mood, q.contextual_subject].filter(Boolean);
    const song = bits.length ? ` Song Context: [${bits.join(' · ')}].` : '';
    const engBit = eng ? ` Engine Suggestion: [Shot: ${eng.shot_size}], [Camera: ${eng.motion}], [Ideal length: ${eng.duration}].` : '';
    // manual mode: fold the user's Step-3 footage-criteria text in as-is
    const manual = ((this.state.p2mode||{})[id] === 'manual' && (s.pCriteria||'').trim())
      ? ' ' + s.pCriteria.trim().replace(/\s*\n\s*/g, ' ') : '';
    return `${head}Technical Execution: [Shot Type: ${eng ? eng.shot_size : t.shotType}], [Motion Density: ${t.motion}], [Camera Movement: ${eng ? eng.motion : t.camera}], [Lighting/Color: ${t.light}]. Editing Pace: [${t.pace}].${perf}${song}${engBit}${manual}${lyr}`;
  }
  onClearPrompt = (e) => { const id = e.currentTarget.dataset.id; this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, camNotes: '' } : s) })); }
  onLyricsInPrompt = (e) => { const id = e.currentTarget.dataset.id, on = e.target.checked; this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, lyricsInPrompt: on } : s) })); }
  onPromptEdit = (e) => { const id = e.currentTarget.dataset.id, v = e.target.value; this.setState(st => ({ rowPrompts: { ...st.rowPrompts, [id]: v } })); }
  onVideoToggle = (e) => { const v = e.currentTarget; if(v.paused) v.play(); else v.pause(); }
  onP2VidToggle = (e) => { const v = document.querySelector('video[data-p2v="' + e.currentTarget.dataset.id + '"]'); if(!v) return; if(v.paused) v.play(); else v.pause(); }
  onToggleEnhance = (e) => { const id = e.currentTarget.dataset.id; this.setState(st => ({ enhanceOpen: { ...st.enhanceOpen, [id]: !(st.enhanceOpen||{})[id] } })); }
  onClipDownload = async (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    let blob = null; try { blob = await idbGet('clip_' + id); } catch(err){}
    if(!blob){ this._notice('This clip couldn’t be found — drop the video on this shot again.'); return; }
    const t = blob.type || '', ext = /webm/.test(t) ? 'webm' : /quicktime/.test(t) ? 'mov' : 'mp4';
    const base = (String(s.clipFile || 'clip').replace(/\.[^.]+$/, '').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-')) || 'clip';
    await this._saveFile(base + '.' + ext, blob);
  }
  // ⬇ the reference still currently shown on a Phase 2 card
  onRefDownload = async (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    const idx = ((this.state.refIdx || {})[id]) || 0;
    let blob = null; try { blob = await idbGet('ref_' + id + '_' + idx); } catch(err){}
    if(!blob){ this._notice('This still couldn’t be found — add it again.'); return; }
    const t = blob.type || '', ext = /png/.test(t) ? 'png' : /webp/.test(t) ? 'webp' : /gif/.test(t) ? 'gif' : 'jpg';
    const nm = String(((s.refs || [])[idx]) || ('reference-' + (idx + 1))).replace(/\.[^.]+$/, '').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'reference';
    await this._saveFile(nm + '.' + ext, blob);
  }
  onP2VidState = (e) => { const id = e.currentTarget.getAttribute('data-p2v'); this.setState(st => ({ p2vid: { ...st.p2vid, [id]: !e.currentTarget.paused } })); }
  // per-second directorial timeline across the section (the improved version's core)
  async _buildTimeline(id){
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return [];
    const buf = await this._decodedAudio(); if(!buf) return [];
    const sr = buf.sampleRate, x = buf.getChannelData(0), bpm = this.state.project.bpm || 0;
    const { subject, style } = this._promptHead(id);
    const block = 1.0, out = [];
    for(let t = s.start; t < s.end - 0.05; t += block){
      const bEnd = Math.min(s.end, t + block);
      const a = Math.max(0, Math.floor(t*sr)), b = Math.min(x.length, Math.ceil(bEnd*sr)), N = b - a;
      if(N < 16) continue;
      let sq = 0, zc = 0; for(let i=a;i<b;i++){ sq += x[i]*x[i]; if(i>a && ((x[i]>=0)!==(x[i-1]>=0))) zc++; }
      const rms = Math.sqrt(sq/N), zcr = zc/N;
      // one FFT frame at the block centre for brightness
      let cent = 0; const NF = 2048, off = Math.min(x.length - NF, a);
      if(off >= 0){ const re = new Float32Array(NF); for(let i=0;i<NF;i++){ const w = 0.5-0.5*Math.cos(2*Math.PI*i/(NF-1)); re[i]=x[off+i]*w; } const mag = this._fftMag(re); let nu=0,de=0; for(let k=1;k<mag.length;k++){ const fr=k*sr/NF; nu+=fr*mag[k]; de+=mag[k]; } cent = de>1e-9?nu/de:0; }
      const tech = this._promptTech({ rms, zcr, cent }, bpm);
      out.push({ win: fmtClock(t) + ' – ' + fmtClock(bEnd),
        text: `${subject}, ${style}. Technical Execution: Motion Density: ${tech.motion}, Camera Movement: ${tech.camera}, Lighting/Color: ${tech.light}. Editing Pace: ${tech.pace}.` });
    }
    return out;
  }
  // Generate the prompt for one row. If subject/style are blank but a reference still
  // exists, analyze it (Claude vision) to fill them; if none, output stays style/subjectless.
  onAutoPrompt = async (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    this.setState(st => ({ autoBusy: { ...st.autoBusy, [id]: true } }));
    try {
      if(!this.state.densRes[id]){
        const res = await this.analyzeDensityRange(s.start, s.end);
        if(res) this.setState(st => ({ densRes: { ...st.densRes, [id]: res } }));
      }
      const needsVision = !(s.pSubject||'').trim() && !(s.pStyle||'').trim() && (s.refs||[]).length;
      if(needsVision) await this._analyzeRef(id); // fills pSubject/pStyle
      const out = this._buildPrompt(id);
      this.setState(st => ({ rowPrompts: { ...st.rowPrompts, [id]: out }, rowCopied: { ...st.rowCopied, [id]: false } }));
    } finally { this.setState(st => ({ autoBusy: { ...st.autoBusy, [id]: false } })); }
  }
  onCopyRowPrompt = (e) => {
    const id = e.currentTarget.dataset.id, txt = this.state.rowPrompts[id] || '';
    const done = () => this.setState(st => ({ rowCopied: { ...st.rowCopied, [id]: true } }));
    this._copyNow(txt); done();
  }
  onRowTimeline = async (e) => {
    const id = e.currentTarget.dataset.id;
    this.setState(st => ({ rowTLBusy: { ...st.rowTLBusy, [id]: true } }));
    const tl = await this._buildTimeline(id);
    this.setState(st => ({ rowTimelines: { ...st.rowTimelines, [id]: tl }, rowTLBusy: { ...st.rowTLBusy, [id]: false } }));
  }
  // ---- Claude from the published page: the `sample` capability (spends the viewer's own usage, asks once) ----
  _sampleFn(){
    if(!this._samplePr){ this._samplePr = (async () => { try { const c = window.claude; if(!c || typeof c.use !== 'function') return null; return await c.use('sample'); } catch(err){ return null; } })(); }
    return this._samplePr;
  }
  // accepts the old complete() shapes: a prompt string, or { system?, messages:[{role, content: string | [{type:'text'|'image'}]}] }
  async _complete(arg){
    const sample = await this._sampleFn(); if(!sample) throw new Error('Claude isn’t available in this view');
    const images = [];
    const toText = (c) => typeof c === 'string' ? c : (Array.isArray(c) ? c.map(part => {
      if(part && part.type === 'image' && part.source && part.source.data){
        const bin = atob(part.source.data), u8 = new Uint8Array(bin.length); for(let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        images.push(new Blob([u8], { type: part.source.media_type || 'image/jpeg' })); return '';
      }
      return part && part.text ? part.text : '';
    }).filter(Boolean).join('\n') : String(c || ''));
    let turns = typeof arg === 'string' ? [{ role: 'user', content: arg }] : (arg.messages || []).map(t => ({ role: t.role === 'assistant' ? 'assistant' : 'user', content: toText(t.content) })).filter(t => t.content.trim());
    if(typeof arg === 'object' && arg.system) turns = [{ role: 'user', content: 'Instructions:\n' + arg.system }, ...turns];
    if(!turns.length || turns[turns.length - 1].role !== 'user') turns.push({ role: 'user', content: 'Continue.' });
    const opts = {}; if(images.length) opts.images = images.slice(0, 4);
    try { const r = await sample(turns, opts); return r.text; }
    catch(e){ const code = e && e.code; throw new Error(code === 'not_granted' ? 'Claude wasn’t allowed for this page' : code === 'rate_limited' ? 'too many requests — try again in a moment' : code === 'images_unavailable' ? 'this view can’t send images to Claude' : ((e && e.message) || code || 'Claude call failed')); }
  }
  // ✦ Step 1 auto-fill: subject + style from the reference still; with no still, from the card itself
  onAutoSubjectStyle = async (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    if(!(await this._sampleFn())){ this._notice('Auto-fill uses Claude, which isn’t available in this view. Type the subject and style yourself.'); return; }
    this.setState(st => ({ p2fill: { ...st.p2fill, [id + ':1']: true } }));
    try {
      if((s.refs || []).length){
        const ok = await this._analyzeRef(id);
        if(ok !== true){ this._notice('Couldn’t read the still — ' + ok); return; }
      } else {
        const p = this.state.project, br = this._homeBr ? this._homeBr(s, sanitizeMacro(p.macro || [])) : null;
        const prompt = 'You help write AI music-video shot prompts. There is no reference image, so propose a subject and a visual style for ONE shot from what is known.\n'
          + 'Song: "' + (p.meta.song || 'Untitled') + '" by ' + (p.meta.artist || 'unknown artist') + '.\nShot type: ' + (s.kind === 'Lyrical' ? ({ lip: 'lip sync (the artist sings these lines on camera)', vocal: 'vocalizing (the artist makes these sounds on camera — ooh/ahh-style, no word-by-word lip sync)', none: 'no sync (the artist is on camera but not singing)' })[this._mouthOf(s)] : s.kind) + (s.title ? ' · title: ' + s.title : '') + (br ? ' · song section: ' + (br.label || br.type) : '') + '.\n'
          + 'Lyrics in this shot: ' + ((s.lyrics || '').trim() || '(none — instrumental)') + '\nWhole-song lyrics (for context): ' + (p.meta.lyrics || '').slice(0, 2500) + '\n'
          + 'Reply with only JSON: {"subject":"who/what is on screen, with count and apparent gender of any people, and the setting","style":"aesthetic / visual theme: palette, lighting, era, texture"}. Keep each under 30 words.';
        const obj = this._parseJSON(await this._complete(prompt));
        if(!obj || (!obj.subject && !obj.style)){ this._notice('Claude’s answer couldn’t be read — try again.'); return; }
        this.updateProject(pr => ({ ...pr, sections: pr.sections.map(x => x.id === id ? { ...x, pSubject: String(obj.subject || x.pSubject || ''), pStyle: String(obj.style || x.pStyle || '') } : x) }));
      }
    } catch(err){ this._notice('Auto-fill failed — ' + ((err && err.message) || err)); }
    finally { this.setState(st => ({ p2fill: { ...st.p2fill, [id + ':1']: false } })); }
  }
  // ✦ Step 2 auto-fill: genre / instrumentation / BPM / time signature + context / mood
  onAutoSongDetails = async (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    const p = this.state.project, bpm = p.bpm ? Math.round(p.bpm * 10) / 10 + ' BPM' : '', ts = p.timeSig || '4/4';
    if(!(await this._sampleFn())){
      if(bpm) this.updateProject(pr => ({ ...pr, sections: pr.sections.map(x => x.id === id ? { ...x, pGenre: [x.pGenre, bpm, ts].filter(v => (v || '').trim()).join(' · ') } : x) }));
      this._notice('Claude isn’t available in this view, so only the BPM and time signature were filled. Add genre and mood yourself.'); return;
    }
    this.setState(st => ({ p2fill: { ...st.p2fill, [id + ':2']: true } }));
    try {
      let dens = (this.state.densRes || {})[id];
      if(!dens){ try { if(await idbGet('current')) dens = await this.analyzeDensityRange(s.start, s.end); if(dens) this.setState(st => ({ densRes: { ...st.densRes, [id]: dens } })); } catch(err){} }
      const br = this._homeBr ? this._homeBr(s, sanitizeMacro(p.macro || [])) : null;
      const sq = this.state.songQual || {};
      let img = null;
      if((s.refs || []).length){ try { img = await idbGet('ref_' + id + '_' + (((this.state.refIdx || {})[id]) || 0)); } catch(err){} }
      const lim = img ? await (await this._sampleFn()).limits().catch(() => null) : null; if(!(lim && lim.images)) img = null;
      const prompt = 'You help write AI music-video shot prompts. Describe the SONG for this one shot. You cannot hear the audio: use the measurements, lyrics and context below' + (img ? ', and the attached reference image (the shot’s intended look)' : '') + '.\n'
        + 'Song: "' + (p.meta.song || 'Untitled') + '" by ' + (p.meta.artist || 'unknown artist') + '. Tempo: ' + (bpm || 'unknown') + ', time signature ' + ts + '.\n'
        + 'This shot: ' + fmtClock(s.start) + '–' + fmtClock(s.end) + (br ? ' in the ' + (br.label || br.type) : '') + ' · ' + (s.kind === 'Lyrical' ? ({ lip: 'lip sync', vocal: 'vocalizing (no word-by-word lip sync)', none: 'no sync (not singing on camera)' })[this._mouthOf(s)] : s.kind) + (s.title ? ' · ' + s.title : '') + '.\n'
        + (dens ? 'Measured energy for this shot: density ' + dens.rating + '/10 (' + (dens.band || '') + '), RMS ' + dens.rms + ', spectral centroid ' + dens.cent + ' Hz.\n' : '')
        + ((sq.genre || sq.mood) ? 'Whole-song read so far: ' + [sq.genre, sq.mood, sq.contextual_subject].filter(Boolean).join(' · ') + '.\n' : '')
        + 'Lyrics in this shot: ' + ((s.lyrics || '').trim() || '(instrumental)') + '\nWhole-song lyrics: ' + (p.meta.lyrics || '').slice(0, 2500) + '\n'
        + 'Reply with only JSON: {"genre_instrumentation":"genre and likely instrumentation, under 15 words","context_mood":"context and mood of THIS moment, under 20 words"}.';
      const sample = await this._sampleFn();
      const obj = await sample.json(prompt, img ? { images: [img] } : {});
      if(!obj || (!obj.genre_instrumentation && !obj.context_mood)){ this._notice('Claude’s answer couldn’t be read — try again.'); return; }
      const g = [String(obj.genre_instrumentation || '').trim(), bpm, ts].filter(Boolean).join(' · ');
      this.updateProject(pr => ({ ...pr, sections: pr.sections.map(x => x.id === id ? { ...x, pGenre: g, pMood: String(obj.context_mood || x.pMood || '') } : x) }));
    } catch(err){ this._notice('Auto-fill failed — ' + ((err && err.code) || (err && err.message) || err)); }
    finally { this.setState(st => ({ p2fill: { ...st.p2fill, [id + ':2']: false } })); }
  }
  // analyze the CURRENTLY-SHOWN reference still with Claude vision → fill pSubject/pStyle
  async _analyzeRef(id){
    const s = this.state.project.sections.find(x => x.id === id);
    if(!s || !(s.refs||[]).length) return 'no reference still on this card.';
    if(!(await this._sampleFn())) return 'the Claude vision API is not available in this view.';
    const idx = (this.state.refIdx||{})[id] || 0;
    try {
      const blob = await idbGet('ref_' + id + '_' + idx); if(!blob) return 'the still could not be read from storage — re-upload it.';
      const dataURL = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
      const media = (dataURL.match(/^data:([^;]+);/) || [])[1] || 'image/jpeg';
      const b64 = dataURL.split(',')[1];
      const schema = '{"main_subject":"...","setting":"...","aesthetic_style":"...","key_objects":["..."]}';
      const raw = await this._complete({ max_tokens: 700, messages: [{ role: 'user', content: [
        { type: 'image', source: { type: 'base64', media_type: media, data: b64 } },
        { type: 'text', text: 'Expert image analyst for a music-video shot prompt. Return ONLY JSON matching: ' + schema + ' — main_subject MUST include the count and apparent gender of the person(s) (e.g. "two women", "one man"), and if a romantic pairing/dynamic is clearly central to the scene, state it (e.g. "two women, romantic couple"); setting = environment/atmosphere; aesthetic_style e.g. Cinematic Noir / Neon; key_objects array.' } ] }] });
      let obj = this._parseJSON(raw);
      if(!obj){ const raw2 = await this._complete({ max_tokens: 700, messages: [{ role:'user', content:[ { type:'image', source:{ type:'base64', media_type:media, data:b64 } }, { type:'text', text:'Return ONLY minified JSON: ' + schema } ] }] }); obj = this._parseJSON(raw2); }
      if(!obj) return 'the analyzer returned unreadable output — try again.';
      const subj = [obj.main_subject, obj.setting].filter(Boolean).join(' in ');
      const objs = Array.isArray(obj.key_objects) ? obj.key_objects.join(', ') : '';
      this.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === id ? { ...x, pSubject: (subj + (objs ? ' — ' + objs : '')).trim(), pStyle: obj.aesthetic_style || x.pStyle || '' } : x) }));
      return true;
    } catch(err){ return 'vision call failed (' + ((err && err.message) || err) + ').'; }
  }
  // "visual fill" — always analyze the shown still, carry results into the manual prompt box
  onVisualFill = async (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    if(!(s.refs||[]).length){ alert('Upload a still first.'); return; }
    this.setState(st => ({ autoBusy: { ...st.autoBusy, [id]: true } }));
    try {
      const ok = await this._analyzeRef(id);
      if(ok !== true){ alert('Visual analysis failed — ' + ok); return; }
      const s2 = this.state.project.sections.find(x => x.id === id);
      const head = '-subject/avatar/character/artist: ' + (s2.pSubject||'') + '\n-style/visual scene/aesthetic theme: ' + (s2.pStyle||'');
      const rest = '\n-shot type: \n-camera movement: \n-framing: \n-blocking: \n-lens: \n-lighting: \n-action: ';
      this.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === id ? { ...x, camNotes: head + ((x.camNotes||'').trim() ? '\n' + x.camNotes : rest) } : x) }));
    } finally { this.setState(st => ({ autoBusy: { ...st.autoBusy, [id]: false } })); }
  }
  // "auto-analysis" — switch col 3 to Auto-Prompt: vision (step 1, if subject/style empty),
  // whole-song qualities, then this card's density ranking
  onAutoAnalysis = async (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    // selecting Auto on any card switches ALL cards to auto and fills the shared
    // whole-song analysis (song qualities are project-wide, shown on every card)
    const allAuto = {};
    this.state.project.sections.forEach(x => { allAuto[x.id] = 'auto'; });
    this.setState(st => ({ p2mode: allAuto, autoBusy: { ...st.autoBusy, [id]: true } }));
    try {
      if(!(s.pSubject||'').trim() && !(s.pStyle||'').trim() && (s.refs||[]).length) await this._analyzeRef(id);
      await this._songQualities(); // every card runs the whole-song analysis on Auto
    } finally { this.setState(st => ({ autoBusy: { ...st.autoBusy, [id]: false } })); }
  }
  onBackToManual = (e) => { const id = e.currentTarget.dataset.id; this.setState(st => ({ p2mode: { ...st.p2mode, [id]: 'manual' } })); }
  onEditSongQual = () => this.setState(st => ({ songQualEditing: !st.songQualEditing }));
  // jump a Phase-2 clip straight into Phase 3 for cutting
  onJumpToCut = (e) => {
    const id = e.currentTarget.dataset.id;
    this.setState({ view: 'cut' }, () => { this._p3enter(); setTimeout(() => { const el = document.querySelector('[data-p3vid="' + id + '"]'); if(el && el.scrollIntoView) el.closest('div[style*="border-left"]') && window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' }); }, 250); });
  }
  // "step 2 →" (col 1): requires a subject OR style, then just advances focus to col 2
  onStep2 = (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    if(!(s.pSubject||'').trim() && !(s.pStyle||'').trim()){ alert('Step 1 is required — enter a subject or style (or upload a still) first.'); return; }
  }
  // "get prompt" (Step 4, both modes): ensure analyses ran, combine every step's text
  // into a formatted, editable prompt in the col-3 box
  onGetPrompt = async (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    this.setState(st => ({ autoBusy: { ...st.autoBusy, [id]: true } }));
    try {
      const auto = (this.state.p2mode||{})[id] !== 'manual';
      if(auto){
        if(!(s.pSubject||'').trim() && (s.refs||[]).length) await this._analyzeRef(id);
        await this._songQualities();
        if(!this.state.densRes[id]){
          const res = await this.analyzeDensityRange(s.start, s.end);
          if(res) this.setState(st => ({ densRes: { ...st.densRes, [id]: res } }));
        }
      }
      const out = this._buildPrompt(id);
      this.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === id ? { ...x, camNotes: out } : x) }));
    } finally { this.setState(st => ({ autoBusy: { ...st.autoBusy, [id]: false } })); }
  }
  // whole-song qualities (genre / mood / contextual subject) — one Claude call per song
  async _songQualities(){
    if((this._songQualDone && this.state.songQual) || this.state.songQualBusy) return;
    this.setState({ songQualBusy: true });
    const p = this.state.project;
    try {
      if(await this._sampleFn()){
        const prompt = 'You are an expert musicologist. From the lyrics (and tempo) below, identify the song\'s genre, overall mood, and contextual subject. Song tempo: ' + (p.bpm ? p.bpm + ' BPM' : 'unknown') + '. Lyrics:\n' + (p.meta.lyrics||'').slice(0, 1800) + '\n\nReturn ONLY minified JSON, no other text: {"genre":"e.g. Pop / R&B / Hip-hop","mood":"e.g. wistful, defiant","contextual_subject":"one phrase on what the song is about"}';
        const raw = await this._complete(prompt);
        const obj = this._parseJSON(raw);
        if(obj && (obj.genre || obj.mood || obj.contextual_subject)){ this._songQualDone = true; this.setState({ songQual: obj }); }
        else { this.setState({ songQual: { genre: '', mood: '', contextual_subject: 'Could not read — click ↻ Re-analyze or type it in.' } }); }
      } else {
        this.setState({ songQual: { genre: '', mood: '', contextual_subject: 'AI unavailable — type genre / mood / context here.' } });
      }
    } catch(err){ this.setState({ songQual: { genre: '', mood: '', contextual_subject: 'Analysis failed — click ↻ Re-analyze or type it in.' } }); }
    finally { this.setState({ songQualBusy: false }); }
  }
  // ↻ Re-analyze the whole song (Step 2) — clears the cache and re-runs
  onReanalyzeSong = (e) => {
    this._songQualDone = false;
    this.updateProject(p => ({ ...p, meta: { ...p.meta, songQualText: '' } }));
    this.setState({ songQual: null }, () => this._songQualities());
  }
  // Phase 3 → Phase 2: return to this card
  onEditCardP1 = (e) => {
    const id = e.currentTarget.dataset.id;
    this.setState({ view: 'timeline' }, () => setTimeout(() => this._jumpToCardId(id), 120));
  }
  onJumpToShot = (e) => {
    const id = e.currentTarget.dataset.id;
    this.setState({ view: 'shots' }, () => setTimeout(() => { const el = document.querySelector('image-slot[id="p2img_' + id + '"]') || document.querySelector('[data-p2card="' + id + '"]'); if(el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' }); }, 120));
  }
  // snap the current video frame → add as a reference still on this card (Phase 2)
  onP3Snap = async (e) => {
    const id = e.currentTarget.dataset.id;
    const v = document.querySelector('video[data-p3vid="' + id + '"]'); if(!v){ alert('No video loaded.'); return; }
    const s = this.state.project.sections.find(x => x.id === id);
    if((s.refs||[]).length >= 3){ alert('Up to 3 reference stills per card — remove one in Phase 2 first.'); return; }
    const cv = document.createElement('canvas'); cv.width = v.videoWidth || 640; cv.height = v.videoHeight || 360;
    cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height);
    const blob = await new Promise(res => cv.toBlob(res, 'image/jpeg', 0.85));
    if(!blob){ alert('Could not capture the frame.'); return; }
    blob.name = (s.clipFile || 'clip').replace(/\.[^.]+$/, '') + '-frame-' + Math.round(v.currentTime*1000) + 'ms.jpg';
    await this._acceptRef(id, blob);
    this.setState(st => ({ snapFlash: { ...st.snapFlash, [id]: true } }));
    clearTimeout(this._snapT); this._snapT = setTimeout(() => this.setState(st => ({ snapFlash: { ...st.snapFlash, [id]: false } })), 1600);
  }
  // ✕ take the video off this shot (the card itself stays) — clears its cuts and merged clip too
  onP3RemoveClip = async (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    const had = !!s.clipFile;
    if(!await this._ask(had ? 'Remove the video \u201c' + s.clipFile + '\u201d from this shot and go back to a blank card? Its cuts, speed and merged clip go too. The shot card itself stays.' : 'Reset this card back to blank? Any cuts, speed or merged clip on it go too. The shot card itself stays.')) return;
    for(const k of ['clip_', 'merged_', 'origclip_']){ try { await idbDel(k + id); } catch(err){} }
    for(const f of (s.p3finals || [])){ try { await idbDel('fcut_' + f.id); } catch(err){} if(this._finalUrls && this._finalUrls[f.id]){ URL.revokeObjectURL(this._finalUrls[f.id]); delete this._finalUrls[f.id]; } }
    for(const m of [this._clipUrls, this._mergedUrls]){ if(m && m[id]){ try { URL.revokeObjectURL(m[id]); } catch(err){} delete m[id]; } }
    if(this._p3thumbs) delete this._p3thumbs[id]; if(this._clipDur) delete this._clipDur[id];
    this.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === id ? { ...x, clipFile: '', clipKind: '', p3segs: [], p3done: false, p3speed: 1, p3muted: false, p3finals: [], p3finalSel: null, p3finalClips: null, p3blank: null, p3noFull: false } : x) }));
    this.setState(st => { const sel = { ...(st.p3sel || {}) }, zm = { ...(st.p3zoom || {}) }; delete sel[id]; delete zm[id]; return { p3sel: sel, p3zoom: zm, measureWarn: had ? 'Removed the video — the card is blank again.' : 'Card reset to blank.' }; });
  }
  // 📷 save the frame under the playhead as a full-resolution PNG file
  onP3SaveFrame = async (e) => {
    const id = e.currentTarget.dataset.id;
    const v = document.querySelector('video[data-p3vid="' + id + '"]'); if(!v || !v.videoWidth){ alert('Load the video first.'); return; }
    const s = this.state.project.sections.find(x => x.id === id) || {};
    const cv = document.createElement('canvas'); cv.width = v.videoWidth; cv.height = v.videoHeight;
    try { cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height); } catch(err){ alert('Could not read this frame.'); return; }
    const blob = await new Promise(res => cv.toBlob(res, 'image/png'));
    if(!blob){ alert('Could not capture the frame.'); return; }
    const t = v.currentTime || 0, mm = Math.floor(t / 60), ss = (t % 60).toFixed(3).padStart(6, '0').replace('.', '-');
    const base = (s.clipFile || ('card-' + id)).replace(/\.[^.]+$/, '').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-');
    const r = await this._saveFile(base + '_frame_' + mm + 'm' + ss + 's.png', blob);
    if(r === 'saved') this.setState({ measureWarn: '\ud83d\udcf7 Saved frame at ' + fmtMs(t) + ' (' + cv.width + '\u00d7' + cv.height + ' PNG).' });
  }
  // ---------- Phase 2: reference stills (up to 3 per section) ----------
  onRefDrop = (e) => { e.preventDefault(); const id = e.currentTarget.dataset.id; const f = e.dataTransfer.files && e.dataTransfer.files[0]; if(f) this._acceptRef(id, f); }
  onRefPick = (e) => { const id = e.currentTarget.dataset.id; const f = e.target.files && e.target.files[0]; if(f) this._acceptRef(id, f); e.target.value = ''; }
  async _acceptRef(id, file){
    if(!/^image\//.test(file.type || '')){ alert('Reference stills must be images. Drop the finished .mp4 in column 4.'); return; }
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    const refs = s.refs || [];
    if(refs.length >= 3){ alert('Up to 3 reference stills per section.'); return; }
    const idx = refs.length;
    const name = file.name || ('still-' + Date.now() + '.jpg');
    try { await idbPut('ref_' + id + '_' + idx, file); } catch(err){ alert('Could not store this image.'); return; }
    this._refUrls = this._refUrls || {}; this._refUrls[id] = this._refUrls[id] || [];
    this._refUrls[id][idx] = URL.createObjectURL(file);
    this.setState(st => ({ refIdx: { ...st.refIdx, [id]: idx } }));
    this.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === id ? { ...x, refs: [...refs, name] } : x) }));
  }
  onRefFlip = (e) => {
    const id = e.currentTarget.dataset.id, dir = e.currentTarget.dataset.dir === 'next' ? 1 : -1;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    const n = (s.refs||[]).length; if(!n) return;
    const cur = (this.state.refIdx||{})[id] || 0;
    this.setState(st => ({ refIdx: { ...st.refIdx, [id]: (cur + dir + n) % n } }));
  }
  onRefDelete = async (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    const refs = s.refs || []; const idx = (this.state.refIdx||{})[id] || 0;
    if(!refs.length) return;
    // read every remaining blob first, then rewrite the store compactly
    const kept = [];
    for(let i=0;i<refs.length;i++){ if(i === idx) continue; try { kept.push({ name: refs[i], blob: await idbGet('ref_'+id+'_'+i) }); } catch(err){} }
    for(let i=0;i<refs.length;i++){ try { await idbDel('ref_'+id+'_'+i); } catch(err){} }
    for(let i=0;i<kept.length;i++){ if(kept[i].blob) try { await idbPut('ref_'+id+'_'+i, kept[i].blob); } catch(err){} }
    // rebuild object URLs
    if(this._refUrls && this._refUrls[id]) this._refUrls[id].forEach(u => u && URL.revokeObjectURL(u));
    this._refUrls = this._refUrls || {}; this._refUrls[id] = kept.map(k => k.blob ? URL.createObjectURL(k.blob) : null);
    this.setState(st => ({ refIdx: { ...st.refIdx, [id]: 0 } }));
    this.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === id ? { ...x, refs: kept.map(k => k.name) } : x) }));
  }
  async _restoreRefs(){
    this._refUrls = this._refUrls || {};
    let changed = false;
    for(const s of this.state.project.sections){
      const refs = s.refs || []; if(!refs.length) continue;
      this._refUrls[s.id] = this._refUrls[s.id] || [];
      for(let i=0;i<refs.length;i++){ if(this._refUrls[s.id][i]) continue; try { const b = await idbGet('ref_'+s.id+'_'+i); if(b){ this._refUrls[s.id][i] = URL.createObjectURL(b); changed = true; } } catch(err){} }
    }
    if(changed) this.forceUpdate();
  }
  // analyze the dropped reference IMAGE with Claude vision → fill Subject/Style + key objects.
  // Same schema as the reference script; Claude replaces the OpenAI/Gemini call.
  async onAnalyzeImage(){
    const id = this.state.promptId; if(!id) return;
    const s = this.state.project.sections.find(x => x.id === id);
    if(!s || !s.clipFile || s.clipKind !== 'image'){ alert('Drop a reference IMAGE on this section first (an mp4 is your finished clip — it doesn\u2019t need analysis).'); return; }
    if(!(await this._sampleFn())){ alert('Image analysis isn\u2019t available in this environment. Fill Subject / Style manually.'); return; }
    this.setState({ imgAnalyzeBusy: true });
    try {
      const blob = await idbGet('clip_' + id);
      if(!blob) throw new Error('no image');
      const dataURL = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
      const media = (dataURL.match(/^data:([^;]+);/) || [])[1] || 'image/jpeg';
      const b64 = dataURL.split(',')[1];
      const schema = '{"main_subject":"...","setting":"...","aesthetic_style":"...","key_objects":["..."]}';
      const raw = await this._complete({
        max_tokens: 700,
        messages: [{ role: 'user', content: [
          { type: 'image', source: { type: 'base64', media_type: media, data: b64 } },
          { type: 'text', text: 'You are an expert image analyst preparing a music-video shot prompt. Analyze this reference image and return ONLY a JSON object, no prose, matching exactly: ' + schema + ' — main_subject: concise main subject(s); setting: environment/atmosphere; aesthetic_style: e.g. Cinematic Noir, Retro-Futuristic, Neon; key_objects: array of notable elements.' },
        ] }],
      });
      let obj = this._parseJSON(raw);
      if(!obj){ // one stricter retry
        const raw2 = await this._complete({ max_tokens: 700, messages: [{ role: 'user', content: [
          { type: 'image', source: { type: 'base64', media_type: media, data: b64 } },
          { type: 'text', text: 'Return ONLY valid minified JSON, nothing else: ' + schema } ] }] });
        obj = this._parseJSON(raw2);
      }
      if(!obj){ alert('Could not read the analysis. Fill Subject / Style manually.'); return; }
      const subj = [obj.main_subject, obj.setting].filter(Boolean).join(' in ');
      const objs = Array.isArray(obj.key_objects) ? obj.key_objects.join(', ') : '';
      this.setState(st => ({ promptDraft: { subject: (subj + (objs ? ' — ' + objs : '')).trim(), style: obj.aesthetic_style || (st.promptDraft||{}).style || '' }, promptCopied: false, promptTimeline: [] }));
    } catch(err){ alert('Image analysis failed (offline or unsupported). Fill Subject / Style manually.'); }
    finally { this.setState({ imgAnalyzeBusy: false }); }
  }
  _parseJSON(txt){ if(!txt) return null; try { return JSON.parse(txt); } catch(e){} const m = String(txt).match(/\{[\s\S]*\}/); if(m){ try { return JSON.parse(m[0]); } catch(e){} } return null; }
  onPromptField = (e) => { const f = e.currentTarget.dataset.field; this.setState(st => ({ promptDraft: { ...st.promptDraft, [f]: e.target.value }, promptCopied: false })); }
  onClosePrompt = () => this.setState({ showPrompt: false });
  onCopyPrompt = () => {
    const txt = this._buildPrompt(this.state.promptId);
    const done = () => this.setState({ promptCopied: true });
    this._copyNow(txt); done();
  }
  _copyNow(txt){
    this._clip = txt;
    try {
      const ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly',''); ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, txt.length);
      document.execCommand('copy'); ta.remove();
    } catch(err){}
    try { if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {}); } catch(err){}
  }
  _copyFallback(txt, done){ this._copyNow(txt); if(done) done(); }
  // ---------- Phase 2: reference clip (mp4 / image) per section ----------
  // blob is stored in IndexedDB (key clip_<id>) so it survives reload; the filename
  // lives on the section (s.clipFile / s.clipKind) and is what the PDF references.
  onClipDragOver = (e) => { e.preventDefault(); }
  onClipDrop = (e) => { e.preventDefault(); const id = e.currentTarget.dataset.id; const f = e.dataTransfer.files && e.dataTransfer.files[0]; if(f) this._acceptClip(id, f); }
  onClipPick = (e) => { const id = e.currentTarget.dataset.id; const f = e.target.files && e.target.files[0]; if(f) this._acceptClip(id, f); e.target.value = ''; }
  async _acceptClip(id, file){
    const isVid = /^video\//.test(file.type), isImg = false;
    if(!isVid){ alert('Column 4 takes the finished video (.mp4). Use column 2 for reference stills.'); return; }
    try { await idbPut('clip_' + id, file); } catch(err){ alert('Could not store this clip (too large for browser storage?).'); return; }
    if(this._clipUrls && this._clipUrls[id]) URL.revokeObjectURL(this._clipUrls[id]);
    this._clipUrls = this._clipUrls || {};
    this._clipUrls[id] = URL.createObjectURL(file);
    if(this._p3thumbs) delete this._p3thumbs[id]; // new clip → regenerate the filmstrip
    if(this._clipDur) delete this._clipDur[id];
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, clipFile: file.name, clipKind: isVid ? 'video' : 'image' } : s) }),
      () => { if(this.state.view === 'cut') setTimeout(() => this._p3enter(), 50); });
  }
  onClearClip = async (e) => {
    const id = e.currentTarget.dataset.id;
    try { await idbDel('clip_' + id); } catch(err){}
    if(this._clipUrls && this._clipUrls[id]){ URL.revokeObjectURL(this._clipUrls[id]); delete this._clipUrls[id]; }
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, clipFile: '', clipKind: '' } : s) }));
  }
  // rebuild object URLs for stored clips (called on mount + when entering Phase 2)
  async _restoreClips(){
    if(this._clipMoveQ){ try { await this._clipMoveQ; } catch(err){} }
    this._clipUrls = this._clipUrls || {};
    const secs = this.state.project.sections.filter(s => s.clipFile);
    let changed = false;
    for(const s of secs){
      if(this._clipUrls[s.id]) continue;
      try { const blob = await idbGet('clip_' + s.id); if(blob){ this._clipUrls[s.id] = URL.createObjectURL(blob); changed = true; } } catch(err){}
    }
    if(changed) this.forceUpdate();
  }
  // ---------- Phase 3 · Cut: per-card video cropping / sectioning ----------
  onStopProp = (e) => e.stopPropagation();
  _p3vid(id){ return document.querySelector('video[data-p3vid="' + id + '"]'); }
  _p3segsOf(id){ const s = this.state.project.sections.find(x => x.id === id); return (s && s.p3segs) || []; }
  _p3setSegs(id, segs, skipHist){
    if(!skipHist){ this._p3hist = this._p3hist || {}; (this._p3hist[id] = this._p3hist[id] || []).push(JSON.stringify(this._p3segsOf(id))); }
    // a NEW clip is ticked only if it still fits in the Shot Duration; otherwise it waits unticked
    { const s0 = this.state.project.sections.find(x => x.id === id), shot = s0 ? s0.end - s0.start : 0, effOf = (g) => (g.end - g.start) / (g.speed || 1);
      let acc = segs.filter(g => g.off === false || (g.full && !g.off)).reduce((a, g) => a + effOf(g), 0);
      segs = segs.map(g => { if(g.full || g.off !== undefined) return g; const fits = acc + effOf(g) <= shot + 0.02; if(fits) acc += effOf(g); return { ...g, off: !fits }; }); }
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, p3segs: segs } : s) }));
  }
  async _p3enter(){
    await this._restoreClips();
    await this._restoreRefs(); // still frames for video-less cards
    this._clipDur = this._clipDur || {}; this._p3thumbs = this._p3thumbs || {}; this._mergedUrls = this._mergedUrls || {};
    for(const s of this.state.project.sections){
      if(!(s.clipFile && s.clipKind === 'video')) continue;
      if(!this._p3thumbs[s.id] || !this._p3thumbs[s.id].filter(Boolean).length) this._p3genThumbs(s.id);
      this._finalUrls = this._finalUrls || {};
      for(const f of (s.p3finals || [])){ if(!this._finalUrls[f.id]){ try { const b = await idbGet('fcut_' + f.id); if(b){ this._finalUrls[f.id] = URL.createObjectURL(b); this.forceUpdate(); } } catch(err){} } }
      if((this._clipDur || {})[s.id]) this._p3ensureFull(s.id);
      if(s.p3done && !this._mergedUrls[s.id]){ try { const b = await idbGet('merged_' + s.id); if(b){ this._mergedUrls[s.id] = URL.createObjectURL(b); this.forceUpdate(); } } catch(err){} }
    }
  }
  async _p3genThumbs(id){
    const url = (this._clipUrls||{})[id]; if(!url) return;
    this._p3thumbs = this._p3thumbs || {}; this._clipDur = this._clipDur || {};
    const count = [10,25,40,60][(((this.state.p3zoom||{})[id] || 1)) - 1];
    const v = document.createElement('video'); v.src = url; v.muted = true; v.preload = 'auto'; v.playsInline = true;
    await new Promise(res => { v.oncanplay = res; v.onloadeddata = res; v.onerror = res; setTimeout(res, 3500); });
    const dur = v.duration;
    if(!dur || !isFinite(dur)) return;
    this._clipDur = this._clipDur || {};
    this._clipDur[id] = dur;
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 54; const cx = cv.getContext('2d');
    const arr = [];
    for(let i=0;i<count;i++){
      // robust seek: resolve on seeked OR a timeout so one stuck frame can't hang the strip
      await new Promise(res => { let done = false; const fin = () => { if(!done){ done = true; res(); } };
        v.onseeked = fin; try { v.currentTime = Math.min(dur - 0.05, dur * (i + 0.5) / count); } catch(err){ fin(); } setTimeout(fin, 700); });
      try { cx.drawImage(v, 0, 0, 96, 54); arr.push(cv.toDataURL('image/jpeg', 0.5)); } catch(err){ arr.push(''); }
    }
    const good = arr.filter(Boolean);
    if(good.length) this._p3thumbs[id] = arr.map(t => t || good[0]);
    this._p3ensureFull(id);
    this.forceUpdate();
  }
  onP3EdPause = () => { this._p3songStop(); this.forceUpdate(); }
  // click the unfilled side of the coverage bar → auto-frame sized to the REMAINING audio
  onP3BarClick = (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    const dur = (this._clipDur||{})[id]; if(!dur) return;
    const eff = this._p3segsOf(id).reduce((acc,sg) => acc + (sg.end - sg.start)/(sg.speed||1), 0);
    const rem = (s.end - s.start) - eff;
    if(rem < 0.05) return;
    this.setState(st => ({ p3frame: { ...st.p3frame, [id]: { start: 0, dur: Math.min(rem, dur) } } }));
  }
  // link the SONG's audio (this shot's Phase-1 slice) to Phase-3 video playback:
  // whole clip / merged → song starts at shot.start + video position; section i →
  // shot.start + summed effective durations of the sections before it
  _p3songAt(id, offset){
    const s = this.state.project.sections.find(x => x.id === id);
    if(!s || !this.audio) return;
    // cap the song at THIS card's Phase-1 end — playback never runs into the next shot
    this._activeId = null;
    this._playUntil = s.end;
    try { this.audio.playbackRate = this._p3prev(id); this.audio.currentTime = Math.min(s.end, s.start + Math.max(0, offset || 0)); this.audio.play(); } catch(err){}
  }
  _p3songStop(){ if(this.audio){ this.audio.pause(); this.audio.playbackRate = this.state.playRate || 1; } }
  // the shot's SEQUENCE: its clips end to end, plus one movable block of blank (black) time when
  // they don't yet fill the shot's audio. When they run long, the tail hangs off the end unplayed.
  // clip #1 is ALWAYS the whole video (full:true); `off` keeps a clip out of the Shot Duration fill bar
  _p3ensureFull(id){
    const dur = (this._clipDur || {})[id]; if(!dur || !isFinite(dur)) return;
    const s = this.state.project.sections.find(x => x.id === id); if(!s || !s.clipFile) return;
    const segs = s.p3segs || [];
    if(s.p3noFull) return;
    if(segs[0] && segs[0].full){ if(Math.abs(segs[0].end - dur) > 0.005){ const n = [...segs]; n[0] = { ...n[0], end: round3(dur) }; this._p3setSegs(id, n, true); } return; }
    const shot = s.end - s.start;
    const full = { id: 'full', full: true, start: 0, end: round3(dur), speed: 1, muted: !!s.p3muted, off: dur > shot + 0.02 };
    // generated from a slice with handles (video length ≈ shot + handles): add the shot
    // itself as a ready-trimmed clip, so the handles are cut away automatically
    const gh = s.genHead || 0, gt = s.genTail || 0;
    const trim = !segs.length && (gh || gt) && Math.abs(dur - (shot + gh + gt)) <= 0.35
      ? [{ id: uid(), start: round3(gh), end: round3(Math.min(dur, gh + shot)), speed: 1, muted: !!s.p3muted, handleTrim: true }] : [];
    this._p3setSegs(id, [full, ...trim, ...segs.map(g => ({ ...g, id: g.id || uid() }))], true);
  }
  // the Frame box starts at the Shot Duration — or at the video's own length when the video is shorter
  _p3frameDefault(id){ const s = this.state.project.sections.find(x => x.id === id), shot = s ? round3(s.end - s.start) : 0, dur = (this._clipDur || {})[id] || 0; return dur && dur < shot - 0.005 ? round3(dur) : shot; }
  _p3curSpeed(id){ return 1; }   // new clips are cut at normal speed — only stretching on the Shot Duration bar changes a clip's speed
  _p3view(id){
    const dur = (this._clipDur || {})[id] || 0, sel = (this.state.p3sel || {})[id], sg = sel != null ? this._p3segsOf(id)[sel] : null;
    return sg && !sg.full ? [sg.start, sg.end] : [0, dur];
  }
  _p3seq(id){
    const s = this.state.project.sections.find(x => x.id === id); const segs = (s && s.p3segs) || [];
    const shotDur = s ? Math.max(0, s.end - s.start) : 0;
    const effOf = (sg) => (sg.end - sg.start) / (sg.speed || 1);
    const fill = segs.map((sg, i) => ({ sg, i })).filter(x => !x.sg.off);
    const eff = fill.reduce((a, x) => a + effOf(x.sg), 0);
    const blank = shotDur - eff > 0.02 ? shotDur - eff : 0, over = eff - shotDur > 0.02 ? eff - shotDur : 0;
    const bi = Math.max(0, Math.min(fill.length, s && s.p3blank != null ? s.p3blank : fill.length));
    const items = []; let a = 0;
    fill.forEach((x, k) => { if(blank && bi === k){ items.push({ type: 'blank', a, d: blank }); a += blank; } items.push({ type: 'clip', i: x.i, k, a, d: effOf(x.sg), sg: x.sg }); a += effOf(x.sg); });
    if(blank && bi >= fill.length) items.push({ type: 'blank', a, d: blank });
    return { shotDur, eff, blank, over, bi, items, fill, total: Math.max(shotDur, eff) || 1 };
  }
  _p3priorEff(id, sel){ const q = this._p3seq(id); const it = q.items.find(x => x.type === 'clip' && x.i === sel); return it ? it.a : 0; }
  // grab a clip's edge: into the blank space = slow the clip to fill it; into itself = speed it up
  onP3SeqEdge = (e) => {
    e.preventDefault(); e.stopPropagation();
    const id = e.currentTarget.dataset.id, i = +e.currentTarget.dataset.i, side = e.currentTarget.dataset.side;
    const track = document.querySelector('[data-p3seq="' + id + '"]'); if(!track) return;
    const q0 = this._p3seq(id), sg0 = this._p3segsOf(id)[i]; if(!sg0) return;
    const pps = track.getBoundingClientRect().width / q0.total, raw = sg0.end - sg0.start, eff0 = raw / (sg0.speed || 1), x0 = e.clientX;
    let lo, hi;
    if(q0.blank){ lo = Math.max(raw / 4, Math.min(eff0, raw)); hi = Math.min(raw / 0.1, eff0 + q0.blank); }
    else if(q0.over){ lo = Math.max(raw / 4, eff0 - q0.over); hi = eff0; }
    else return;
    this._p3hist = this._p3hist || {}; (this._p3hist[id] = this._p3hist[id] || []).push(JSON.stringify(this._p3segsOf(id)));
    const mv = (ev) => {
      const dx = (ev.clientX - x0) / pps, ne = Math.max(lo, Math.min(hi, eff0 + (side === 'r' ? dx : -dx)));
      const segs = [...this._p3segsOf(id)]; if(!segs[i]) return;
      segs[i] = { ...segs[i], speed: Math.round(raw / ne * 1e5) / 1e5 };
      this._p3setSegs(id, segs, true);
      const v = this._p3vid(id); if(v && (this.state.p3sel||{})[id] === i) v.playbackRate = this._p3rate(id, segs[i].speed);
    };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      const q = this._p3seq(id), sg = this._p3segsOf(id)[i];
      if(sg) this.setState({ measureWarn: 'Clip ' + (i + 1) + ' now plays at ' + (sg.speed || 1).toFixed(2) + '× for ' + fmtMs(raw / (sg.speed || 1)) + (q.blank ? ' · ' + fmtMs(q.blank) + ' of audio still open.' : q.over ? ' · still ' + fmtMs(q.over) + ' over.' : ' · the row fits the shot exactly.') }); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  _p3setBlank(id, bi){ const n = this._p3seq(id).fill.length; bi = Math.max(0, Math.min(n, bi)); this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, p3blank: bi } : s) })); }
  onP3BlankStep = (e) => { e.stopPropagation(); const id = e.currentTarget.dataset.id; this._p3setBlank(id, this._p3seq(id).bi + (+e.currentTarget.dataset.dir)); }
  onP3BlankDown = (e) => {
    if(e.target.closest && e.target.closest('button')) return;
    e.preventDefault();
    const id = e.currentTarget.dataset.id, el = e.currentTarget, x0 = e.clientX;
    const track = document.querySelector('[data-p3seq="' + id + '"]'); if(!track) return;
    const rect = track.getBoundingClientRect(), q = this._p3seq(id);
    const mv = (ev) => { el.style.transform = 'translateX(' + (ev.clientX - x0) + 'px)'; el.style.zIndex = 9; };
    const up = (ev) => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); el.style.transform = ''; el.style.zIndex = '';
      // a click (no drag) on the blank puts its duration into the Frame box
      if(Math.abs(ev.clientX - x0) < 4){ this._p3setFrameLen(id, q.blank, 'the open Shot Duration'); return; }
      const blk = q.items.find(x => x.type === 'blank'); if(!blk) return;
      const c = ((ev.clientX - x0) / rect.width) * q.total + blk.a + blk.d / 2; let n = 0, acc = 0;
      for(const x of q.fill){ const d = (x.sg.end - x.sg.start) / (x.sg.speed || 1); const mid = acc + d / 2 + (n >= q.bi ? blk.d : 0); if(mid < c) n++; acc += d; }
      this._p3setBlank(id, n); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  _p3setFrameLen(id, v, why){
    v = round3(v); if(!(v > 0)) return;
    const el = document.querySelector('input[data-p3fd="' + id + '"]'); if(el) el.value = fmtClock(v);
    this.setState(st => ({ p3frameDur: { ...st.p3frameDur, [id]: v }, measureWarn: 'Frame set to ' + fmtMs(v) + (why ? ' — ' + why : '') + '. Press ⊞ Frame and slide it over the part you want.' }));
  }
  // ✓ on the fill bar: the checked clips fill the Shot Duration exactly → render them into a final cut
  async _p3renderItems(id, items){
    const v = document.createElement('video'); v.src = (this._clipUrls || {})[id]; v.crossOrigin = 'anonymous';
    await new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = rej; });
    const W = Math.min(1280, v.videoWidth || 640), H0 = Math.round(W * (v.videoHeight || 360) / (v.videoWidth || 640)), H = H0 % 2 ? H0 + 1 : H0;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d');
    const actx = new (window.AudioContext || window.webkitAudioContext)();
    const src = actx.createMediaElementSource(v), gain = actx.createGain(), dest = actx.createMediaStreamDestination();
    src.connect(gain); gain.connect(dest);
    const stream = cv.captureStream(30); dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
    const ms = this._fxMimes(); const pick = ms.find(x => x.ext === 'mp4') || ms[0]; if(!pick) throw new Error('this browser can’t record video');
    const rec = new MediaRecorder(stream, { mimeType: pick.mime, videoBitsPerSecond: 6e6 });
    const chunks = []; rec.ondataavailable = (ev) => { if(ev.data && ev.data.size) chunks.push(ev.data); };
    rec.start(250);
    let raf; const draw = () => { cx.drawImage(v, 0, 0, W, H); raf = requestAnimationFrame(draw); }; draw();
    for(const it of items){
      const sg = it.sg; v.currentTime = sg.start; await new Promise(res => { v.onseeked = res; });
      v.playbackRate = Math.max(0.0625, Math.min(16, sg.speed || 1)); gain.gain.value = sg.muted ? 0 : 1;
      await v.play();
      await new Promise(res => { const chk = () => { if(v.currentTime >= sg.end - 0.01 || v.ended) res(); else setTimeout(chk, 30); }; chk(); });
      v.pause();
    }
    cancelAnimationFrame(raf);
    await new Promise(res => { rec.onstop = res; rec.stop(); }); try { actx.close(); } catch(err){}
    return { blob: new Blob(chunks, { type: pick.ext === 'mp4' ? 'video/mp4' : 'video/webm' }), ext: pick.ext };
  }
  onP3FinalCut = async (e) => {
    const id = e.currentTarget.dataset.id, s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    const q = this._p3seq(id);
    if(!q.fill.length || q.blank || q.over){ this._notice(q.blank ? 'The checked clips leave ' + fmtMs(q.blank) + ' of the Shot Duration open — fill it first.' : q.over ? 'The checked clips run ' + fmtMs(q.over) + ' past the Shot Duration — condense or uncheck a clip first.' : 'Check at least one clip into the Shot Duration bar first.'); return; }
    if((this.state.p3merging || {})[id]) return;
    this.setState(st => ({ p3merging: { ...st.p3merging, [id]: true }, measureWarn: 'Rendering the final cut (' + fmtMs(q.shotDur) + ')… keep this tab open.' }));
    try {
      const items = q.items.filter(x => x.type === 'clip');
      const r = await this._p3renderItems(id, items);
      const fid = uid(), n = (s.p3finals || []).length + 1;
      try { await idbPut('fcut_' + fid, r.blob); } catch(err){}
      this._finalUrls = this._finalUrls || {}; this._finalUrls[fid] = URL.createObjectURL(r.blob);
      const base = (String(s.clipFile || 'shot').replace(/\.[^.]+$/, '').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-')) || 'shot';
      const clips = items.map(it => ({ start: it.sg.start, end: it.sg.end, speed: it.sg.speed || 1, muted: !!it.sg.muted, n: it.i + 1, eff: round3(it.d) }));
      const fin = { id: fid, n, name: base + '-final' + n + '.' + r.ext, dur: round3(q.shotDur), clips, from: items.map(it => it.i + 1) };
      this.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === id ? { ...x, p3finals: [...(x.p3finals || []), fin], p3finalSel: fid } : x) }));
      this.setState({ measureWarn: 'Final cut ' + n + ' ready (' + fmtMs(q.shotDur) + ') — it’s at the bottom of the card. Press Save to keep it for Phase 4.' });
    } catch(err){ this._notice('The final cut failed: ' + ((err && err.message) || err)); }
    finally { this.setState(st => ({ p3merging: { ...st.p3merging, [id]: false } })); }
  }
  onP3FinalPick = (e) => { const id = e.currentTarget.dataset.id, f = e.currentTarget.dataset.f; this.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === id ? { ...x, p3finalSel: f } : x) })); }
  onP3FinalDel = async (e) => {
    const id = e.currentTarget.dataset.id, f = e.currentTarget.dataset.f;
    if(!await this._ask('Delete this final cut?')) return;
    try { await idbDel('fcut_' + f); } catch(err){} if(this._finalUrls && this._finalUrls[f]){ URL.revokeObjectURL(this._finalUrls[f]); delete this._finalUrls[f]; }
    this.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === id ? { ...x, p3finals: (x.p3finals || []).filter(z => z.id !== f), p3finalSel: x.p3finalSel === f ? null : x.p3finalSel } : x) }));
  }
  onP3FinalDl = async (e) => { const id = e.currentTarget.dataset.id, f = e.currentTarget.dataset.f; const s = this.state.project.sections.find(x => x.id === id); const fin = s && (s.p3finals || []).find(z => z.id === f); let b = null; try { b = await idbGet('fcut_' + f); } catch(err){} if(!b || !fin){ this._notice('This final cut couldn’t be found.'); return; } await this._saveFile(fin.name, b); }
  onP3ClipDup = (e) => {
    const id = e.currentTarget.dataset.id, i = +e.currentTarget.dataset.i, segs = [...this._p3segsOf(id)], sg = segs[i]; if(!sg) return;
    const q = this._p3seq(id), d2 = (sg.end - sg.start) / (sg.speed || 1);
    const copy = { ...sg, id: uid(), full: false, off: q.blank < d2 - 0.02, parent: sg.full ? null : (sg.parent || null) };
    segs.splice(i + 1, 0, copy); this._p3setSegs(id, segs);
    this.setState(st => ({ p3sel: { ...st.p3sel, [id]: i + 1 }, measureWarn: 'Clip ' + (i + 1) + ' duplicated as clip ' + (i + 2) + (copy.off ? ' (unticked — no room left in the Shot Duration)' : '') + '.' }));
  }
  onP3LeftToFrame = (e) => { const id = e.currentTarget.dataset.id, q = this._p3seq(id); if(q.blank > 0) this._p3setFrameLen(id, q.blank, 'the Shot Duration left to fill'); }
  onP3ClipOn = (e) => {
    const id = e.currentTarget.dataset.id, i = +e.currentTarget.dataset.i, on = e.currentTarget.checked;
    const segs = [...this._p3segsOf(id)]; if(!segs[i]) return;
    if(on && this._p3seq(id).blank <= 0.02){ e.currentTarget.checked = false; this.setState({ measureWarn: '⚠ The Shot Duration is already full — untick a clip first.' }); return; }
    segs[i] = { ...segs[i], off: !on }; this._p3setSegs(id, segs);
  }
  // "Create a section": start – stop (on the timeline shown), or one length from the playhead
  onP3SecKey = (e) => { if(e.key === 'Enter'){ e.preventDefault(); this.onP3SecAdd({ currentTarget: e.currentTarget }); } }
  onP3SecAdd = (e) => {
    const id = e.currentTarget.dataset.id, el = document.querySelector('input[data-p3sec="' + id + '"]'); if(!el) return;
    const raw = String(el.value || '').trim(); if(!raw){ this._notice('Type a start and stop (00:01:000 - 00:02:500) or a length (00:01:500).'); return; }
    const [v0, v1] = this._p3view(id), L = v1 - v0; if(!(L > 0)){ this._notice('Load the video first.'); return; }
    const vid = this._p3vid(id), sel = (this.state.p3sel || {})[id], segs = this._p3segsOf(id), par = sel != null && segs[sel] && !segs[sel].full ? segs[sel].id : null;
    let a, b; const m2 = raw.match(/^(.+?)\s*(?:–|—|\bto\b|\s-\s|-(?=\s*\d))\s*(.+)$/i);
    if(m2){ a = parseClock(m2[1]); b = parseClock(m2[2]); if(isNaN(a) || isNaN(b) || b <= a){ this._notice('Start and stop need to be times with the stop after the start, e.g. 00:01:000 - 00:02:500.'); return; } a = v0 + a; b = v0 + b; }
    else { const d2 = parseClock(raw); if(isNaN(d2) || d2 <= 0){ this._notice('That isn’t a time — type 00:01:500, or a start and stop.'); return; } const ph = vid ? Math.max(v0, Math.min(v1, vid.currentTime)) : v0; a = ph; b = ph + d2; }
    if(a < v0 - 0.001 || b > v1 + 0.001){ this._notice('That runs outside ' + (par ? 'this clip' : 'the video') + ' (00:00:000 → ' + fmtClock(L) + ').'); return; }
    if(b - a < 0.05){ this._notice('That clip is too short.'); return; }
    const s = this.state.project.sections.find(x => x.id === id);
    this._p3setSegs(id, [...segs, { id: uid(), start: round3(a), end: round3(b), speed: this._p3curSpeed(id), muted: !!(s && s.p3muted), parent: par }]);
    el.value = ''; this.setState({ measureWarn: 'Clip ' + (segs.length + 1) + ' added — ' + fmtMs(b - a) + '.' });
  }
  onP3Tips = () => this.setState(st => ({ p3tips: !st.p3tips }))
  onP3MVToggle = (e) => {
    e.stopPropagation();
    const key = e.currentTarget.dataset.key;
    const v = document.querySelector('video[data-p3v="' + key + '"]'); if(!v) return;
    if(v.paused) v.play(); else v.pause();
  }
  onP3MVPlay = (e) => {
    const key = e.currentTarget.getAttribute('data-p3v');
    this._p3songAt(key.split('|')[0], e.currentTarget.currentTime);
    this.setState(st => ({ p3mv: { ...st.p3mv, [key]: true } }));
  }
  onP3MVPause = (e) => {
    const key = e.currentTarget.getAttribute('data-p3v');
    this._p3songStop();
    this.setState(st => ({ p3mv: { ...st.p3mv, [key]: false } }));
  }
  onP3Meta = (e) => { const id = e.currentTarget.dataset.id; this._clipDur = this._clipDur || {}; this._clipDur[id] = e.currentTarget.duration; this._p3ensureFull(id);
    if(!(this.state.p3frameDur || {})[id]){ const el = document.querySelector('input[data-p3fd="' + id + '"]'); if(el && document.activeElement !== el) el.value = fmtClock(this._p3frameDefault(id)); }
    this.forceUpdate(); }
  // where the clip's playhead lands in the SONG: shot start + time played so far at the clip's speed
  _p3songTime(id, v){
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return 0;
    const segs = this._p3segsOf(id), si = (this._p3segIdx||{})[id], fr = (this.state.p3frame||{})[id], t = (v && v.currentTime) || 0;
    let off;
    if(si != null && segs[si]) off = this._p3priorEff(id, si) + Math.max(0, t - segs[si].start) / (segs[si].speed || 1);
    else if(fr) off = Math.max(0, t - fr.start) / (fr.rate || s.p3speed || 1);
    else off = t / (s.p3speed || 1);
    return Math.min(s.end, s.start + off);
  }
  _p3songLabel(id, v){
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return '';
    const n = this.filteredSections().findIndex(x => x.id === id) + 1;
    return 'Shot ' + n + ' · starts ' + fmtClock(s.start) + ' · song ' + fmtClock(this._p3songTime(id, v));
  }
  onP3Time = (e) => {
    const id = e.currentTarget.dataset.id, v = e.currentTarget;
    const dur = (this._clipDur||{})[id] || v.duration || 1;
    const [v0, v1] = this._p3view(id), L = Math.max(0.001, v1 - v0);
    const ph = document.querySelector('[data-p3ph="' + id + '"]');
    if(ph) ph.style.left = (Math.max(0, Math.min(1, (v.currentTime - v0) / L)) * 100) + '%';
    // running times: the clip shown on the timeline · the song · the Shot Duration
    const rt = document.querySelector('[data-p3rt="' + id + '"]');
    if(rt) rt.textContent = fmtMs(Math.max(0, Math.min(L, v.currentTime - v0))) + ' / ' + fmtMs(L);
    { const sh = this.state.project.sections.find(x => x.id === id), st = this._p3songTime(id, v), q = this._p3seq(id);
      const sgEl = document.querySelector('[data-p3song="' + id + '"]'); if(sgEl) sgEl.textContent = fmtClock(st) + ' / ' + fmtClock(this.state.project.duration || 0);
      const shEl = document.querySelector('[data-p3shot="' + id + '"]'); if(shEl && sh) shEl.textContent = fmtMs(Math.max(0, st - sh.start)) + ' / ' + fmtMs(q.shotDur);
      const fph = document.querySelector('[data-p3fph="' + id + '"]'); if(fph && sh) fph.style.left = (Math.max(0, Math.min(1, (st - sh.start) / q.total)) * 100) + '%'; }
    const until = (this._p3until||{})[id];
    // auto-frame mode: play ONLY the framed window, then stop
    const fr = (this.state.p3frame||{})[id];
    if(until == null && fr && !v.paused){
      const fEnd = fr.start + (fr.dur || 0);
      if(v.currentTime >= fEnd){ v.pause(); this._p3songStop(); this.forceUpdate(); return; }
    }
    if(until != null && v.currentTime < until && !v.paused){ const sh = this.state.project.sections.find(x => x.id === id); if(sh && this._p3seq(id).over && this._p3songTime(id, v) >= sh.end - 0.02){ v.pause(); this._p3songStop(); delete this._p3until[id]; this.forceUpdate(); return; } }
    if(until != null && v.currentTime >= until){
      // chain into the NEXT section in sequence — the song audio carries straight on
      // (its cumulative offsets line up with each section's effective duration)
      const segs = this._p3segsOf(id), q0 = this._p3seq(id);
      const cur = (this._p3segIdx||{})[id], order = q0.fill.map(x => x.i), pos = order.indexOf(cur);
      const nxt = pos >= 0 && pos + 1 < order.length ? order[pos + 1] : null;
      if(nxt != null && segs[nxt]){
        const sg = segs[nxt], q = q0;
        const go = () => { this._p3segIdx[id] = nxt; v.style.opacity = ''; v.currentTime = sg.start; v.playbackRate = this._p3rate(id, sg.speed); v.muted = !!sg.muted; this._p3until[id] = sg.end; this.setState(st => ({ p3sel: { ...st.p3sel, [id]: nxt } })); };
        const sTime = this._p3songTime(id, v), sh = this.state.project.sections.find(x => x.id === id);
        if(sh && sTime >= sh.end - 0.03){ v.pause(); this._p3songStop(); delete this._p3until[id]; this.forceUpdate(); }   // the rest hangs off the end
        else if(q.blank && q.bi === pos + 1){
          // blank space sits here: black for its length while the song keeps running, then carry on
          v.pause(); v.style.opacity = '0'; delete this._p3until[id]; clearTimeout(this._p3blankT);
          this._p3blankT = setTimeout(() => { if(this.audio && this.audio.paused){ v.style.opacity = ''; this.forceUpdate(); return; } go(); const pr = v.play(); if(pr && pr.catch) pr.catch(() => {}); }, q.blank * 1000);
        } else go();
      } else { v.pause(); this._p3songStop(); delete this._p3until[id]; this.forceUpdate(); }
    }
  }
  onP3Play = (e) => {
    const id = e.currentTarget.dataset.id, v = this._p3vid(id); if(!v) return;
    clearTimeout(this._p3blankT); v.style.opacity = '';
    if(!v.paused){ v.pause(); this._p3songStop(); this.forceUpdate(); return; }
    const sel = (this.state.p3sel||{})[id];
    const segs = this._p3segsOf(id);
    const fr = (this.state.p3frame||{})[id];
    this._p3until = this._p3until || {};
    if(fr){ const s = this.state.project.sections.find(x => x.id === id); if(this._p3segIdx) delete this._p3segIdx[id]; delete this._p3until[id]; v.currentTime = fr.start; v.playbackRate = this._p3rate(id, fr.rate || (s && s.p3speed) || 1); v.muted = !!(s && s.p3muted); this._p3songAt(id, fr.seg != null ? this._p3priorEff(id, fr.seg) : 0); }
    else if(sel != null && segs[sel]){ const sg = segs[sel]; this._p3segIdx = this._p3segIdx || {}; this._p3segIdx[id] = sel; { const mk = (this.state.p3mark || {})[id], here = mk != null && mk >= sg.start && mk < sg.end - 0.05 ? mk : (v.currentTime > sg.start + 0.02 && v.currentTime < sg.end - 0.05 ? v.currentTime : sg.start); v.currentTime = here; } v.playbackRate = this._p3rate(id, sg.speed); v.muted = !!sg.muted; this._p3until[id] = sg.end; this._p3songAt(id, this._p3priorEff(id, sel) + Math.max(0, v.currentTime - sg.start) / (sg.speed || 1)); }
    else { const s = this.state.project.sections.find(x => x.id === id); if(this._p3segIdx) delete this._p3segIdx[id]; v.playbackRate = this._p3rate(id, (s && s.p3speed) || 1); v.muted = !!(s && s.p3muted); delete this._p3until[id]; { const mk = (this.state.p3mark || {})[id]; if(mk != null && (v.ended || v.currentTime < 0.02 || Math.abs(v.currentTime - mk) < 0.02)) v.currentTime = mk; } if(v.ended || (isFinite(v.duration) && v.currentTime >= v.duration - 0.05)) v.currentTime = 0; this._p3songAt(id, v.currentTime); }
    v.play(); this.forceUpdate();
  }
  // first playable time: start of clip, or start of the first UNSHADED (not-removed) area
  _p3firstUnshaded(id){
    const segs = [...this._p3segsOf(id)].sort((a,b)=>a.start-b.start);
    let t = 0;
    for(const sg of segs){ if(t >= sg.start - 0.02 && t < sg.end - 0.02) t = sg.end; else if(sg.start > t) break; }
    return t;
  }
  onP3Restart = (e) => {
    const id = e.currentTarget.dataset.id, v = this._p3vid(id); if(!v) return;
    const sel = (this.state.p3sel||{})[id];
    const segs = this._p3segsOf(id);
    const fr = (this.state.p3frame||{})[id];
    const mk = (this.state.p3mark || {})[id];
    if(fr) v.currentTime = fr.start;
    else if(sel != null && segs[sel]) v.currentTime = mk != null && mk >= segs[sel].start && mk < segs[sel].end ? mk : segs[sel].start;
    else v.currentTime = mk != null ? mk : 0;
    if(!v.paused) this.onP3Play(e); // realign audio if playing
    this.forceUpdate();
  }
  // live preview rate = stored speed ÷ zoom (zoom2 = half speed, zoom3 = third, zoom4 = quarter)
  // the playbar SPEED is preview only: it slows / speeds the video AND the song together; a clip's own speed changes only by stretching it on the Shot Duration bar
  _p3prev(id){ return (this.state.p3prev || {})[id] || 1; }
  _p3rate(id, base){ return (base || 1) * this._p3prev(id); }
  onP3MuteToggle = (e) => {
    const id = e.currentTarget.dataset.id, sel = (this.state.p3sel||{})[id];
    if(sel != null){ const segs = [...this._p3segsOf(id)]; if(segs[sel]){ segs[sel] = { ...segs[sel], muted: !segs[sel].muted }; this._p3setSegs(id, segs); } }
    else this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, p3muted: !s.p3muted } : s) }));
    const v = this._p3vid(id); if(v) v.muted = !v.muted;
  }
  // ⟲ next to SPEED: back to normal (1×) for the selected clip, or the whole video when none is selected
  _p3setPrev(id, val){
    const v = this._p3vid(id), old = this._p3prev(id);
    this.setState(st => ({ p3prev: { ...st.p3prev, [id]: val } }));
    if(v){ const base = (v.playbackRate || old) / old; v.playbackRate = base * val; }
    if(this.audio && !this.audio.paused && this._playUntil != null) this.audio.playbackRate = val;
  }
  onP3SpeedReset = (e) => this._setPrevFrom(e.currentTarget.dataset.id, 1)
  onP3Speed = (e) => this._setPrevFrom(e.currentTarget.dataset.id, parseFloat(e.target.value))
  _setPrevFrom(id, val){ if(!(val > 0)) return; this._p3setPrev(id, val); }
  // ⚡ auto-speed: rate = footage length / shot audio duration, so playback lands
  // exactly on the shot's duration. Applies to the selected section, else whole clip.
  onP3AutoSpeed = (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    const shotDur = s.end - s.start; if(shotDur <= 0.01) return;
    const sel = (this.state.p3sel||{})[id];
    const segs = [...this._p3segsOf(id)];
    let rate;
    if(sel != null && segs[sel]){
      rate = (segs[sel].end - segs[sel].start) / shotDur;
      rate = Math.max(0.1, Math.min(4, Math.round(rate*100)/100));
      segs[sel] = { ...segs[sel], speed: rate };
      this._p3setSegs(id, segs);
    } else {
      const dur = (this._clipDur||{})[id]; if(!dur) return;
      rate = Math.max(0.1, Math.min(4, Math.round(dur/shotDur*100)/100));
      this.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === id ? { ...x, p3speed: rate } : x) }));
    }
    const v = this._p3vid(id); if(v) v.playbackRate = this._p3rate(id, rate);
  }
  onP3Zoom = (e) => {
    const id = e.currentTarget.dataset.id, dir = parseInt(e.currentTarget.dataset.dir, 10);
    const z = Math.max(1, Math.min(4, ((this.state.p3zoom||{})[id] || 1) + dir));
    this.setState(st => ({ p3zoom: { ...st.p3zoom, [id]: z } }), () => {
      this._p3genThumbs(id);
      // reapply preview rate for the new zoom
      const v = this._p3vid(id); if(v){ const s = this.state.project.sections.find(x => x.id === id); const sel = (this.state.p3sel||{})[id]; const segs = this._p3segsOf(id); const base = sel != null && segs[sel] ? segs[sel].speed : (s && s.p3speed) || 1; v.playbackRate = this._p3rate(id, base); }
    });
  }
  // drag on the filmstrip: L→R selects (keep), R→L = chop when a section is selected;
  // a plain click just seeks
  onP3StripDbl = (e) => {
    const id = e.currentTarget.dataset.id, rect = e.currentTarget.getBoundingClientRect();
    const [v0, v1] = this._p3view(id), L = v1 - v0; if(!(L > 0)) return;
    const t = round3(v0 + Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * L);
    const old = (this.state.p3mark || {})[id]; if(old != null && Math.abs(old - t) < L * 0.02){ this.onP3MarkClear(e); return; }
    this.setState(st => { const pend = { ...st.p3pend }; delete pend[id]; return { p3pend: pend, p3mark: { ...st.p3mark, [id]: t }, measureWarn: 'Playback marker at ' + fmtClock(t) + ' — ▶ and ⏮ start from here. Double-click it again to remove.' }; });
    const v = this._p3vid(id); if(v && v.paused) v.currentTime = t;
  }
  onP3MarkClear = (e) => { const id = e.currentTarget.dataset.id; this.setState(st => { const mk = { ...st.p3mark }; delete mk[id]; return { p3mark: mk }; }); }
  onP3StripDown = (e) => {
    if(e.detail >= 2) return;
    if(e.target && e.target.closest && e.target.closest('[data-pend]')) return;
    const id = e.currentTarget.dataset.id, rect = e.currentTarget.getBoundingClientRect();
    const [v0, v1] = this._p3view(id), L = v1 - v0; if(!(L > 0)) return;
    e.preventDefault();
    const fr = (cx) => Math.max(0, Math.min(1, (cx - rect.left) / rect.width));
    const f0 = fr(e.clientX); let f1 = f0;
    const mv = (ev) => { f1 = fr(ev.clientX); this.setState(st => ({ p3pend: { ...st.p3pend, [id]: { a: v0 + Math.min(f0, f1) * L, b: v0 + Math.max(f0, f1) * L, chop: false } } })); };
    const up = () => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      const p = (this.state.p3pend||{})[id];
      if(!p || p.b - p.a < 0.08){
        const v = this._p3vid(id); if(v) v.currentTime = v0 + f0 * L;
        this.setState(st => { const n = { ...st.p3pend }; delete n[id]; return { p3pend: n }; });
      }
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  onP3PendEdge = (e) => {
    e.preventDefault(); e.stopPropagation();
    const id = e.currentTarget.dataset.id, side = e.currentTarget.dataset.side;
    const strip = e.currentTarget.parentElement.parentElement, rect = strip.getBoundingClientRect();
    const [v0, v1] = this._p3view(id), L = v1 - v0; if(!(L > 0)) return;
    const p0 = (this.state.p3pend || {})[id]; if(!p0) return;
    const x0 = e.clientX, MIN = 0.03;
    const mv = (ev) => { const dt = (ev.clientX - x0) / rect.width * L; let a = p0.a, b = p0.b;
      if(side === 'l') a = Math.max(v0, Math.min(p0.b - MIN, p0.a + dt)); else b = Math.min(v1, Math.max(p0.a + MIN, p0.b + dt));
      this.setState(st => ({ p3pend: { ...st.p3pend, [id]: { a, b, chop: false } } })); };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  onP3Confirm = (e) => {
    const id = e.currentTarget.dataset.id;
    const p = (this.state.p3pend||{})[id]; if(!p) return;
    const segs = [...this._p3segsOf(id)], sel = (this.state.p3sel || {})[id], par = sel != null && segs[sel] && !segs[sel].full ? segs[sel].id : null;
    const s = this.state.project.sections.find(x => x.id === id);
    if(p.chop){
      // backwards (R→L) drag = DELETE: chop the range out of every overlapping cut clip (clip #1, the full video, is never chopped)
      const parts = [];
      for(const sg of segs){
        if(sg.full || p.b <= sg.start + 0.01 || p.a >= sg.end - 0.01){ parts.push(sg); continue; }
        if(p.a > sg.start + 0.05) parts.push({ ...sg, end: Math.min(p.a, sg.end) });
        if(p.b < sg.end - 0.05) parts.push({ ...sg, id: uid(), start: Math.max(p.b, sg.start) });
      }
      this._p3setSegs(id, parts);
      this.setState(st => ({ p3sel: { ...st.p3sel, [id]: null } }));
    } else {
      segs.push({ id: uid(), start: round3(p.a), end: round3(p.b), speed: this._p3curSpeed(id), muted: !!(s && s.p3muted), parent: par });
      this._p3setSegs(id, segs);
    }
    this.setState(st => { const n = { ...st.p3pend }; delete n[id]; return { p3pend: n }; });
  }
  onP3Cancel = (e) => { const id = e.currentTarget.dataset.id; this.setState(st => { const n = { ...st.p3pend }; delete n[id]; return { p3pend: n }; }); }
  _parseDur(str){
    str = (str||'').trim(); if(!str) return null;
    let m = str.match(/^(\d+)\s*s(?:\s*(\d+)\s*ms)?$/i); if(m) return +m[1] + (+(m[2]||0))/1000;
    m = str.match(/^(\d+)\s*ms$/i); if(m) return +m[1]/1000;
    if(/^\d+:\d+/.test(str)){ const v = parseClock(str); if(!isNaN(v)) return v; }
    const f = parseFloat(str); return isNaN(f) || f <= 0 ? null : f;
  }
  // Full: always the Shot Duration — or a popup when the footage shown is too short for it
  onP3FrameFull = (e) => {
    const id = e.currentTarget.dataset.id, s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    const shot = round3(s.end - s.start), [v0, v1] = this._p3view(id), L = v1 - v0, sel = (this.state.p3sel || {})[id];
    this._p3setFrameLen(id, shot, 'the Shot Duration');
    if(!(L > 0)) return;
    if(L < shot - 0.005){ this._notice('A full frame isn’t possible — this ' + (sel != null && !(this._p3segsOf(id)[sel] || {}).full ? 'clip' : 'video') + ' (' + fmtMs(L) + ') is shorter than the Shot Duration (' + fmtMs(shot) + ').\n\nPlease fill the duration with segmented clips instead.'); return; }
    this.setState(st => ({ p3frame: { ...st.p3frame, [id]: { start: v0, dur: shot } } }));
  }
  onP3FrameDur = (e) => {
    const id = e.currentTarget.dataset.id;
    const v = this._parseDur(e.target.value);
    if(v == null) return;
    this.setState(st => {
      const upd = { p3frameDur: { ...st.p3frameDur, [id]: v } };
      const f = (st.p3frame||{})[id];
      if(f){ const dur = (this._clipDur||{})[id] || v; const fd = Math.min(v, dur); upd.p3frame = { ...st.p3frame, [id]: { start: Math.min(f.start, Math.max(0, dur - fd)), dur: fd } }; }
      return upd;
    });
  }
  _p3flashFrame(id){ this.setState(st => ({ p3fflash: { ...st.p3fflash, [id]: true } })); clearTimeout((this._p3fft = this._p3fft || {})[id]); this._p3fft[id] = setTimeout(() => this.setState(st => ({ p3fflash: { ...st.p3fflash, [id]: false } })), 700); }
  // the ⊞ Frame button: opens a frame — and, when a frame (or a white selection) is showing, takes it as a clip
  onP3FrameBtn = (e) => {
    const id = e.currentTarget.dataset.id, ev = { currentTarget: { dataset: { id } } };
    if((this.state.p3frame || {})[id]){ this.onP3FrameConfirm(ev); this._p3flashFrame(id); return; }
    if((this.state.p3pend || {})[id]){ this.onP3Confirm(ev); this._p3flashFrame(id); return; }
    this.onP3FrameToggle(ev);
  }
  onP3FrameToggle = (e) => {
    const id = e.currentTarget.dataset.id;
    if((this.state.p3frame || {})[id]){ this.setState(st => ({ p3frame: { ...st.p3frame, [id]: null } })); return; }
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    const [v0, v1] = this._p3view(id), L = v1 - v0; if(!(L > 0)) return;
    const want = ((this.state.p3frameDur || {})[id] || this._p3frameDefault(id)) * this._p3curSpeed(id);
    if(want > L + 0.005){ this._notice('The frame (' + fmtMs(want) + ') is longer than the footage shown (' + fmtMs(L) + ').\n\nType a shorter length, or fill the Shot Duration with segmented clips.'); return; }
    this.setState(st => ({ p3frame: { ...st.p3frame, [id]: { start: v0, dur: want } } }));
  }
  onP3FrameEdge = (e) => {
    e.preventDefault(); e.stopPropagation();
    const id = e.currentTarget.dataset.id, side = e.currentTarget.dataset.side;
    const strip = e.currentTarget.parentElement.parentElement, rect = strip.getBoundingClientRect();
    const [v0, v1] = this._p3view(id), L = v1 - v0; if(!(L > 0)) return;
    const f = (this.state.p3frame || {})[id]; if(!f) return;
    const x0 = e.clientX, a0 = f.start, b0 = f.start + f.dur, MIN = 0.05, sp = this._p3curSpeed(id);
    const mv = (ev) => { const dt = (ev.clientX - x0) / rect.width * L;
      let a = a0, b = b0; if(side === 'l') a = Math.max(v0, Math.min(b0 - MIN, a0 + dt)); else b = Math.min(v1, Math.max(a0 + MIN, b0 + dt));
      const el = document.querySelector('input[data-p3fd="' + id + '"]'); if(el) el.value = fmtClock((b - a) / sp);
      this.setState(st => ({ p3frame: { ...st.p3frame, [id]: { start: a, dur: b - a } }, p3frameDur: { ...st.p3frameDur, [id]: round3((b - a) / sp) } })); };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  onP3FrameDown = (e) => {
    const id = e.currentTarget.dataset.id;
    const strip = e.currentTarget.parentElement, rect = strip.getBoundingClientRect();
    const [v0, v1] = this._p3view(id), L = v1 - v0; if(!(L > 0)) return;
    const f = (this.state.p3frame||{})[id]; if(!f) return;
    e.preventDefault(); e.stopPropagation();
    const f0 = f.start, x0 = e.clientX;
    const mv = (ev) => { const ns = Math.max(v0, Math.min(v1 - f.dur, f0 + (ev.clientX - x0) / rect.width * L)); this.setState(st => ({ p3frame: { ...st.p3frame, [id]: { ...f, start: ns } } })); };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  onP3FrameConfirm = (e) => {
    const id = e.currentTarget.dataset.id;
    const f = (this.state.p3frame||{})[id]; if(!f) return;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    const segs = [...this._p3segsOf(id)], sel = (this.state.p3sel || {})[id], par = sel != null && segs[sel] && !segs[sel].full ? segs[sel].id : null;
    segs.push({ id: uid(), start: round3(f.start), end: round3(f.start + f.dur), speed: this._p3curSpeed(id), muted: !!s.p3muted, parent: par });
    this._p3setSegs(id, segs);
    this.setState(st => ({ p3frame: { ...st.p3frame, [id]: null }, measureWarn: 'Clip ' + segs.length + ' taken — ' + fmtMs(f.dur) + '.' }));
  }
  // ---- Phase 3 · Advanced split: cut the uploaded video into clips by typed times / lengths ----
  _p3advStart(id){ const segs = this._p3segsOf(id).filter(g => !g.full); return segs.length ? round3(Math.max(...segs.map(g => g.end))) : 0; }
  onP3AdvOpen = (e) => {
    const id = e.currentTarget.dataset.id; if(!(this._clipDur || {})[id]){ this._notice('Load the video first.'); return; }
    this.setState({ p3adv: { id, mode: 'split', start: fmtClock(this._p3advStart(id)), split: [{ a: '' }], slice: [{ a: '', b: '' }] } });
  }
  onP3AdvClose = () => this.setState({ p3adv: null })
  onP3AdvMode = (e) => { const m2 = e.currentTarget.dataset.m; this.setState(st => ({ p3adv: st.p3adv ? { ...st.p3adv, mode: m2 } : null })); }
  onP3AdvStart = (e) => { const v = e.target.value; this.setState(st => ({ p3adv: st.p3adv ? { ...st.p3adv, start: v } : null })); }
  onP3AdvField = (e) => { const t = e.target, i = +t.dataset.i, f = t.dataset.f, v = t.value; this.setState(st => { if(!st.p3adv) return null; const k = st.p3adv.mode; return { p3adv: { ...st.p3adv, [k]: st.p3adv[k].map((r, j) => j === i ? { ...r, [f]: v } : r) } }; }); }
  onP3AdvAdd = () => this.setState(st => { if(!st.p3adv) return null; const k = st.p3adv.mode; return { p3adv: { ...st.p3adv, [k]: [...st.p3adv[k], { a: '', b: '' }] } }; })
  onP3AdvDel = (e) => { const i = +e.currentTarget.dataset.i; this.setState(st => { if(!st.p3adv) return null; const k = st.p3adv.mode, rows = st.p3adv[k].filter((_, j) => j !== i); return { p3adv: { ...st.p3adv, [k]: rows.length ? rows : [{ a: '', b: '' }] } }; }); }
  _p3advCalc(){
    const a = this.state.p3adv; if(!a) return null;
    const dur = (this._clipDur || {})[a.id] || 0, MIN = 0.1;
    let cur = parseClock(a.start); const startBad = isNaN(cur) || cur < 0 || cur >= dur - MIN; if(startBad) cur = 0;
    const pieces = [], out = []; let bad = startBad;
    (a[a.mode] || []).forEach((r, i) => {
      let info = '', err = ''; const filled = String(r.a || '').trim() !== '' || String(r.b || '').trim() !== '';
      if(a.mode === 'split'){
        if(filled){ const t = parseClock(r.a);
          if(isNaN(t)) err = 'Type a time in the video, e.g. 00:02:500';
          else if(t <= cur + 1e-6) err = 'Must come after ' + fmtClock(cur);
          else if(t - cur < MIN) err = 'Under 0.1 s';
          else if(t > dur + 1e-6) err = 'Past the end of the video (' + fmtClock(dur) + ')';
          else { const s0 = cur; cur = round3(t); pieces.push([s0, cur]); info = fmtClock(s0) + ' → ' + fmtClock(cur) + ' · ' + fmtMs(cur - s0); } }
      } else if(filled){
        const len = parseClock(r.a), n = parseInt(String(r.b || '').trim(), 10);
        if(isNaN(len) || len < MIN) err = 'Type the length of each clip (0.1 s or more)';
        else if(!(n >= 1) || String(n) !== String(r.b).trim()) err = 'Type how many clips (a whole number)';
        else if(cur + len * n > dur + 1e-6) err = 'Too long — ' + fmtMs(Math.max(0, dur - cur)) + ' of video left (' + Math.floor(Math.max(0, dur - cur) / len) + ' clips of that length fit)';
        else { const s0 = cur; for(let k = 0; k < n; k++) pieces.push([round3(s0 + len * k), round3(s0 + len * (k + 1))]); cur = round3(s0 + len * n); info = fmtClock(s0) + ' - ' + fmtClock(cur) + ' · ' + n + ' clip' + (n === 1 ? '' : 's') + ' · ' + fmtMs(len * n) + ' total'; }
      }
      if(err) bad = true; out.push({ i, a: r.a || '', b: r.b || '', info: err || info, err: !!err });
    });
    return { dur, startBad, rows: out, pieces, bad, left: Math.max(0, dur - cur) };
  }
  onP3AdvCreate = () => {
    const a = this.state.p3adv, c = this._p3advCalc(); if(!a || !c) return;
    if(c.startBad){ this.setState({ measureWarn: '⚠ The start time isn’t inside the video.' }); return; }
    if(c.bad){ this.setState({ measureWarn: '⚠ Fix the red entries first.' }); return; }
    if(!c.pieces.length){ this.setState({ measureWarn: '⚠ Fill in at least one entry.' }); return; }
    const s = this.state.project.sections.find(x => x.id === a.id);
    const segs = [...this._p3segsOf(a.id), ...c.pieces.map(([x, y]) => ({ id: uid(), start: x, end: y, speed: 1, muted: !!(s && s.p3muted) }))];
    this._p3setSegs(a.id, segs);
    this.setState({ p3adv: null, measureWarn: 'Took ' + c.pieces.length + ' clip' + (c.pieces.length === 1 ? '' : 's') + ' from ' + fmtClock(c.pieces[0][0]) + ' to ' + fmtClock(c.pieces[c.pieces.length - 1][1]) + ' — they’re in the clip row.' });
  }
  // the uploaded video, whole and untouched — always one click away in the clip row
  onP3Original = (e) => this.onP3SegClick({ currentTarget: { dataset: { id: e.currentTarget.dataset.id, i: '0' } } })
  onP3SegClick = (e) => {
    const id = e.currentTarget.dataset.id, i = parseInt(e.currentTarget.dataset.i, 10);
    { const g = this._p3segsOf(id)[i]; if(g){ const v2 = round3((g.end - g.start) / (g.speed || 1)), el = document.querySelector('input[data-p3fd="' + id + '"]'); if(el) el.value = fmtClock(v2); this.setState(st => ({ p3frameDur: { ...st.p3frameDur, [id]: v2 } })); } }
    const cur = (this.state.p3sel||{})[id];
    const sel = cur === i ? null : i;
    this.setState(st => ({ p3sel: { ...st.p3sel, [id]: sel } }), () => {
      if(sel != null){ const sg = this._p3segsOf(id)[sel], v = this._p3vid(id);
        if(sg && v){ this._p3until = this._p3until || {}; this._p3segIdx = this._p3segIdx || {}; this._p3segIdx[id] = sel; v.currentTime = sg.start; v.playbackRate = this._p3rate(id, sg.speed); v.muted = !!sg.muted; this._p3until[id] = sg.end; v.play(); this._p3songAt(id, this._p3priorEff(id, sel)); } }
      else this._p3songStop();
    });
  }
  onP3SegDel = (e) => {
    const id = e.currentTarget.dataset.id, i = parseInt(e.currentTarget.dataset.i, 10);
    if((this._p3segsOf(id)[i] || {}).full) this.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === id ? { ...x, p3noFull: true } : x) }));
    const segs = [...this._p3segsOf(id)]; segs.splice(i, 1);
    this._p3setSegs(id, segs);
    this.setState(st => ({ p3sel: { ...st.p3sel, [id]: null } }));
  }
  onP3SegMove = (e) => {
    const id = e.currentTarget.dataset.id, i = parseInt(e.currentTarget.dataset.i, 10), dir = parseInt(e.currentTarget.dataset.dir, 10);
    const segs = [...this._p3segsOf(id)];
    const j = i + dir; if(j < 0 || j >= segs.length || (segs[i] || {}).full || (segs[j] || {}).full) return;
    const t = segs[i]; segs[i] = segs[j]; segs[j] = t;
    this._p3setSegs(id, segs);
    this.setState(st => ({ p3sel: { ...st.p3sel, [id]: j } }));
  }
  onP3SegScroll = (e) => {
    const id = e.currentTarget.dataset.id, dir = parseInt(e.currentTarget.dataset.dir, 10);
    const row = document.querySelector('[data-p3segrow="' + id + '"]');
    if(row) row.scrollBy({ left: dir * 200, behavior: 'smooth' });
  }
  onP3Split = (e) => {
    const id = e.currentTarget.dataset.id, dir = e.currentTarget.dataset.dir;
    const order = ['up','mid','down'];
    const cur = (this.state.p3split||{})[id] || 'mid';
    const ni = Math.max(0, Math.min(2, order.indexOf(cur) + (dir === 'up' ? -1 : 1)));
    this.setState(st => ({ p3split: { ...st.p3split, [id]: order[ni] } }));
  }
  onP3Undo = (e) => {
    const id = e.currentTarget.dataset.id;
    const h = (this._p3hist||{})[id];
    if(!h || !h.length) return;
    this._p3setSegs(id, JSON.parse(h.pop()), true);
    this.setState(st => ({ p3sel: { ...st.p3sel, [id]: null } }));
  }
  // plays ONE cut clip (its range, speed and mute) through a hidden player and records it
  async _p3renderSeg(id, sg, onDone){
    const url = (this._clipUrls || {})[id]; if(!url) throw new Error('no video loaded');
    const v = document.createElement('video'); v.src = url; v.playsInline = true; v.preload = 'auto';
    await new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = () => rej(new Error('the video would not open')); });
    const W = Math.min(1280, v.videoWidth || 640), H = Math.round(W * (v.videoHeight || 360) / (v.videoWidth || 640));
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H % 2 ? H + 1 : H; const cx = cv.getContext('2d');
    const actx = new (window.AudioContext || window.webkitAudioContext)();
    const src = actx.createMediaElementSource(v), gain = actx.createGain(), dest = actx.createMediaStreamDestination();
    src.connect(gain); gain.connect(dest); gain.gain.value = sg.muted ? 0 : 1;
    const stream = cv.captureStream(30); dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
    const ms = this._fxMimes(); const pick = ms.find(x => x.ext === 'mp4') || ms[0]; if(!pick) throw new Error('this browser can’t record video');
    const rec = new MediaRecorder(stream, { mimeType: pick.mime, videoBitsPerSecond: 6e6 });
    const chunks = []; rec.ondataavailable = (ev) => { if(ev.data && ev.data.size) chunks.push(ev.data); };
    v.currentTime = sg.start; await new Promise(res => { v.onseeked = res; });
    v.playbackRate = Math.max(0.0625, Math.min(16, sg.speed || 1));
    let raf; const draw = () => { cx.drawImage(v, 0, 0, cv.width, cv.height); raf = requestAnimationFrame(draw); }; draw();
    rec.start(250); await v.play();
    await new Promise(res => { const chk = () => { if(v.currentTime >= sg.end - 0.01 || v.ended) res(); else setTimeout(chk, 40); }; chk(); });
    v.pause(); cancelAnimationFrame(raf);
    await new Promise(res => { rec.onstop = res; rec.stop(); }); try { actx.close(); } catch(err){}
    return { blob: new Blob(chunks, { type: pick.ext === 'mp4' ? 'video/mp4' : 'video/webm' }), ext: pick.ext };
  }
  // ⬇ whatever the bottom row has selected: that cut clip; otherwise the shot's saved clip; otherwise the video as uploaded
  onP3DownloadClip = async (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    if(this._p3dl){ this._notice('A clip is still being rendered — one moment.'); return; }
    const sel = (this.state.p3sel || {})[id], segs = this._p3segsOf(id);
    const base = ((s.clipFile || 'shot').replace(/\.[^.]+$/, '') || 'shot').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'shot';
    const extOf = (b, fb) => { const t = (b && b.type) || ''; return /webm/.test(t) ? 'webm' : /quicktime/.test(t) ? 'mov' : /mp4/.test(t) ? 'mp4' : fb; };
    try {
      if(sel != null && segs[sel] && !segs[sel].full){
        const sg = segs[sel], real = (sg.end - sg.start) / (sg.speed || 1);
        this._p3dl = true; this.setState({ measureWarn: 'Rendering clip ' + (sel + 1) + ' (' + fmtMs(real) + ')… keep this tab open.' });
        const v = this._p3vid(id); if(v && !v.paused){ v.pause(); this._p3songStop(); }
        const r = await this._p3renderSeg(id, sg);
        const res = await this._saveFile(base + '-clip' + (sel + 1) + '.' + r.ext, r.blob);
        this.setState({ measureWarn: res === 'declined' ? 'Download cancelled.' : 'Clip ' + (sel + 1) + ' ready — ' + base + '-clip' + (sel + 1) + '.' + r.ext + '.' });
      } else if(s.p3done){
        let b = null; try { b = await idbGet('merged_' + id); } catch(err){}
        if(!b){ this._notice('Press Save on this shot again to rebuild its clip.'); return; }
        await this._saveFile((s.mergedFile || base + '-cut.' + extOf(b, 'mp4')).replace(/[^\w\-. ]+/g, '_'), b);
      } else {
        let b = null; try { b = await idbGet('clip_' + id); } catch(err){}
        if(!b){ this._notice('There is no video on this shot yet.'); return; }
        const ex = extOf(b, (String(s.clipFile || '').match(/\.(mp4|webm|mov)$/i) || [0, 'mp4'])[1].toLowerCase());
        await this._saveFile(base + '.' + ex, b);
      }
    } catch(err){ this._notice('Download failed: ' + (err && err.message ? err.message : err)); }
    finally { this._p3dl = false; }
  }
  onP3Download = async (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id) || {};
    let blob = null; try { blob = await idbGet('merged_' + id); } catch(err){}
    if(!blob){ this._notice('Press Save on this shot first — then its clip can be downloaded.'); return; }
    await this._saveFile((s.mergedFile || 'shot-cut.webm').replace(/[^\w\-. ]+/g, '_'), blob);
  }
  // merge all sections into one clip: sequential playback through canvas+audio capture
  onP3Merge = async (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    if(s.p3done){ this.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === id ? { ...x, p3done: false } : x) })); return; }
    const fins = s.p3finals || [];
    if(!fins.length){ this._notice('Nothing to save yet.\n\nCheck clips into the Shot Duration bar until it’s filled exactly, press the big ✓ to make a final cut, then Save keeps it for Phase 4.'); return; }
    const f = fins.find(x => x.id === s.p3finalSel) || fins[fins.length - 1];
    let blob = null; try { blob = await idbGet('fcut_' + f.id); } catch(err){}
    if(!blob){ this._notice('That final cut couldn’t be found — make it again with ✓.'); return; }
    try { await idbPut('merged_' + id, blob); } catch(err){}
    this._mergedUrls = this._mergedUrls || {}; if(this._mergedUrls[id]) URL.revokeObjectURL(this._mergedUrls[id]);
    this._mergedUrls[id] = URL.createObjectURL(blob);
    if(this._fxVids && this._fxVids[id]){ try { this._fxVids[id].pause(); } catch(err){} delete this._fxVids[id]; }
    this.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === id ? { ...x, p3done: true, mergedFile: f.name, p3finalSel: f.id, p3finalClips: f.clips } : x) }));
    this.setState({ measureWarn: 'Saved final cut ' + f.n + ' — Phase 4 now plays it.' });
  }
  // ============================================================================
  // PHASE 4 · EFFECTS — every shot's video lined up on the song for continuous playback
  // ============================================================================
  _fxShots(){ return this.filteredSections().filter(s => !s.undated && s.end > s.start); }
  _fxOf(s){ return { tr: 'cut', trDur: 0.5, light: 'none', lightAmt: 60, motion: 'none', br: 100, ct: 100, sat: 100, ...((s && s.fx) || {}) }; }
  _fxDur(){ const sh = this._fxShots(); return Math.max(this.state.project.duration || 0, sh.length ? sh[sh.length - 1].end : 0) || 1; }
  // one clock for everything: the export clock while exporting, else the song, else a stand-in clock
  _fxNow(){
    const ex = this._fxEx; if(ex && ex.actx) return Math.max(0, ex.actx.currentTime - ex.t0);
    if(this.audio) return this.audio.currentTime || 0;
    const c = this._fxClock || (this._fxClock = { t: 0, playing: false, at: 0 });
    return c.playing ? Math.min(this._fxDur(), c.t + (performance.now() - c.at) / 1000) : c.t;
  }
  _fxPlaying(){ if(this._fxEx) return true; if(this.audio) return !this.audio.paused; return !!(this._fxClock && this._fxClock.playing); }
  _fxSeek(t){
    if(this._fxEx) return;
    t = Math.max(0, Math.min(this._fxDur(), t));
    if(this._ws){ this._stopWS(); this._activeId = null; }
    if(this.audio){ try { this.audio.currentTime = t; } catch(err){} }
    const c = this._fxClock || (this._fxClock = { t: 0, playing: false, at: 0 }); c.t = t; c.at = performance.now();
  }
  _fxSetPlay(on){
    if(this._fxEx) return;
    if(this._ws){ this._stopWS(); }
    this._playUntil = null; this._activeId = null; this._liveSecId = null;
    if(this.audio){ if(on){ if(this.audio.currentTime >= this._fxDur() - 0.05) this.audio.currentTime = 0; const pr = this.audio.play(); if(pr && pr.catch) pr.catch(() => {}); } else this.audio.pause(); }
    else { const c = this._fxClock || (this._fxClock = { t: 0, playing: false, at: 0 }); c.t = this._fxNow(); if(on && c.t >= this._fxDur() - 0.05) c.t = 0; c.at = performance.now(); c.playing = !!on; }
    this.setState({ playing: !!on, activePlayId: null });
  }
  async _fxEnter(){
    await this._p3enter();
    this._fxVids = this._fxVids || {};
    const live = {};
    for(const s of this.state.project.sections){
      const url = (s.p3done && (this._mergedUrls || {})[s.id]) || (this._clipUrls || {})[s.id]; if(!url || s.clipKind !== 'video') continue;
      live[s.id] = true;
      let v = this._fxVids[s.id];
      if(!v || v._url !== url){
        v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url; v._url = url;
        v.addEventListener('loadedmetadata', () => { this._fxSize(); this._fxDirty = true; });
        v.addEventListener('seeked', () => { this._fxDirty = true; });
        v.addEventListener('loadeddata', () => { this._fxDirty = true; });
        this._fxVids[s.id] = v;
      }
    }
    for(const id of Object.keys(this._fxVids)) if(!live[id]){ try { this._fxVids[id].pause(); this._fxVids[id].removeAttribute('src'); this._fxVids[id].load(); } catch(err){} delete this._fxVids[id]; }
    if(!this._fxFinalUrl){ try { const b = await idbGet('fx_final'); if(b){ this._fxFinalBlob = b; this._fxFinalUrl = URL.createObjectURL(b); } } catch(err){} }
    if(this.state.fxSel == null || !this._fxShots().some(s => s.id === this.state.fxSel)){ const t = this._fxNow(), sh = this._fxShots(); const cur = sh.find(s => t >= s.start && t < s.end) || sh[0]; this.setState({ fxSel: cur ? cur.id : null }); }
    this._fxSize(); this._fxDirty = true; this.forceUpdate();
    cancelAnimationFrame(this._fxRAF);
    const loop = () => { if(this.state.view !== 'phase4' && !this._fxEx){ this._fxPauseVids(); return; } try { this._fxTick(); } catch(err){ console.warn('fx tick', err); } this._fxRAF = requestAnimationFrame(loop); };
    this._fxRAF = requestAnimationFrame(loop);
  }
  _fxPauseVids(){ for(const id of Object.keys(this._fxVids || {})){ try { this._fxVids[id].pause(); } catch(err){} } }
  // the picture takes the shape of the first video that has loaded (16:9 until then)
  _fxSize(){
    if(this._fxEx) return;
    let ar = 16 / 9;
    for(const s of this._fxShots()){ const v = (this._fxVids || {})[s.id]; if(v && v.videoWidth){ ar = v.videoWidth / v.videoHeight; break; } }
    const q = this._fxQ || 720; const H = ar >= 1 ? q : Math.round(q * 16 / 9), W = Math.round(H * ar / 2) * 2;
    const cv = document.querySelector('canvas[data-fxcv]');
    if(cv && (cv.width !== W || cv.height !== (H % 2 ? H + 1 : H))){ cv.width = W; cv.height = H % 2 ? H + 1 : H; this._fxDirty = true; }
  }
  _fxNoise(){
    if(this._fxNoiseCv) return this._fxNoiseCv;
    const n = document.createElement('canvas'); n.width = n.height = 128; const x = n.getContext('2d'); const d = x.createImageData(128, 128);
    for(let i = 0; i < d.data.length; i += 4){ const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); return (this._fxNoiseCv = n);
  }
  // paint ONE shot (its frame, colour, motion and lighting) into the full canvas
  _fxClips(s){ if(!s || !s.p3done || !Array.isArray(s.p3finalClips) || s.p3finalClips.length < 1) return []; let a = 0; return s.p3finalClips.map((c, k) => { const e = c.eff != null ? c.eff : (c.end - c.start) / (c.speed || 1); const o = { k, a, d: e, c }; a += e; return o; }); }
  _fxClipAt(s, local){ const cl = this._fxClips(s); if(!cl.length) return null; for(const x of cl) if(local < x.a + x.d - 1e-6) return x; return cl[cl.length - 1]; }
  _fxClipFx(s, k){ return ((s && s.fxClips) || {})[k] || {}; }
  _fxPaintShot(cx, W, H, s, local, t){
    const cl = this._fxClipAt(s, local), cfx = cl ? this._fxClipFx(s, cl.k) : {};
    const fx = { ...this._fxOf(s), ...cfx }, v = (this._fxVids || {})[s.id];
    const len = Math.max(0.001, cl ? cl.d : s.end - s.start), p = Math.max(0, Math.min(1, (cl ? local - cl.a : local) / len));
    cx.save();
    cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
    if(v && v.readyState >= 2 && v.videoWidth){
      let f = '';
      if(fx.br !== 100) f += 'brightness(' + fx.br / 100 + ') ';
      if(fx.ct !== 100) f += 'contrast(' + fx.ct / 100 + ') ';
      if(fx.sat !== 100) f += 'saturate(' + fx.sat / 100 + ') ';
      const a = Math.max(0, Math.min(1, (fx.lightAmt == null ? 60 : fx.lightAmt) / 100));
      if(fx.light === 'bw') f += 'grayscale(' + a + ') ';
      if(fx.light === 'sepia') f += 'sepia(' + a + ') ';
      if(fx.light === 'neon') f += 'contrast(' + (1 + 0.25 * a) + ') saturate(' + (1 + 0.6 * a) + ') ';
      try { cx.filter = f.trim() || 'none'; } catch(err){}
      // fit the whole frame inside the picture, then apply the frame motion on top
      const k = Math.min(W / v.videoWidth, H / v.videoHeight); let dw = v.videoWidth * k, dh = v.videoHeight * k;
      let sc = 1, ox = 0, oy = 0;
      if(fx.motion === 'zoomin') sc = 1 + 0.15 * p;
      else if(fx.motion === 'zoomout') sc = 1.15 - 0.15 * p;
      else if(fx.motion === 'panleft'){ sc = 1.12; ox = (0.5 - p) * 0.12 * W; }
      else if(fx.motion === 'panright'){ sc = 1.12; ox = (p - 0.5) * 0.12 * W; }
      else if(fx.motion === 'shake'){ sc = 1.06; ox = Math.sin(t * 37) * 0.012 * W; oy = Math.cos(t * 29) * 0.012 * H; }
      else if(fx.motion === 'pulse'){ const bpm = this.state.project.bpm || 120; const ph = (t * bpm / 60) % 1; sc = 1 + 0.05 * Math.exp(-5 * ph); }
      cx.translate(W / 2 + ox, H / 2 + oy); cx.scale(sc, sc);
      try { cx.drawImage(v, -dw / 2, -dh / 2, dw, dh); } catch(err){}
      cx.setTransform(1, 0, 0, 1, 0, 0); try { cx.filter = 'none'; } catch(err){}
      // lighting overlays
      if(fx.light === 'warm'){ cx.globalCompositeOperation = 'soft-light'; cx.fillStyle = 'rgba(255,150,40,' + 0.75 * a + ')'; cx.fillRect(0, 0, W, H); }
      else if(fx.light === 'cool'){ cx.globalCompositeOperation = 'soft-light'; cx.fillStyle = 'rgba(40,120,255,' + 0.75 * a + ')'; cx.fillRect(0, 0, W, H); }
      else if(fx.light === 'neon'){ cx.globalCompositeOperation = 'screen'; const g = cx.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,79,163,' + 0.45 * a + ')'); g.addColorStop(1, 'rgba(110,139,255,' + 0.4 * a + ')'); cx.fillStyle = g; cx.fillRect(0, 0, W, H); }
      else if(fx.light === 'vignette'){ const g = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) / 2); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + 0.95 * a + ')'); cx.fillStyle = g; cx.fillRect(0, 0, W, H); }
      else if(fx.light === 'leak'){ cx.globalCompositeOperation = 'screen'; const lx = W * (0.15 + 0.7 * ((t * 0.12) % 1)); const g = cx.createRadialGradient(lx, H * 0.2, 0, lx, H * 0.2, W * 0.6); g.addColorStop(0, 'rgba(255,170,60,' + 0.8 * a + ')'); g.addColorStop(0.5, 'rgba(255,60,90,' + 0.3 * a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.fillRect(0, 0, W, H); }
      else if(fx.light === 'grain'){ cx.globalCompositeOperation = 'overlay'; cx.globalAlpha = 0.45 * a; const n = this._fxNoise(); const jx = Math.floor(Math.random() * 128), jy = Math.floor(Math.random() * 128); for(let y = -jy; y < H; y += 128) for(let x = -jx; x < W; x += 128) cx.drawImage(n, x, y); }
      else if(fx.light === 'strobe'){ const ph = (t * 8) % 1; if(ph < 0.35){ cx.globalCompositeOperation = 'screen'; cx.fillStyle = 'rgba(255,255,255,' + 0.55 * a * (1 - ph / 0.35) + ')'; cx.fillRect(0, 0, W, H); } }
    } else {
      // the video is still seeking/loading: hold the last frame so playback flows on without a gap;
      // a shot with no video at all is simply black (no captions over the picture)
      if(v && this._fxLast && this._fxLast.width){ try { cx.drawImage(this._fxLast, 0, 0, W, H); } catch(err){ cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H); } }
      else { cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H); }
    }
    cx.restore();
  }
  // the full composite at song time t: the shot under the playhead plus its transition in
  _fxBlend(cx, tmp, W, H, tr, e){
    if(tr === 'fade'){ cx.fillStyle = 'rgba(0,0,0,' + Math.min(1, e * 2) + ')'; cx.fillRect(0, 0, W, H); cx.globalAlpha = Math.max(0, e * 2 - 1); cx.drawImage(tmp, 0, 0); }
    else if(tr === 'dissolve'){ cx.globalAlpha = e; cx.drawImage(tmp, 0, 0); }
    else if(tr === 'white'){ if(e < 0.5){ cx.fillStyle = 'rgba(255,255,255,' + e * 2 + ')'; cx.fillRect(0, 0, W, H); } else { cx.drawImage(tmp, 0, 0); cx.fillStyle = 'rgba(255,255,255,' + (1 - e) * 2 + ')'; cx.fillRect(0, 0, W, H); } }
    else if(tr === 'wipeleft'){ cx.save(); cx.beginPath(); cx.rect(W * (1 - e), 0, W * e, H); cx.clip(); cx.drawImage(tmp, 0, 0); cx.restore(); }
    else if(tr === 'wiperight'){ cx.save(); cx.beginPath(); cx.rect(0, 0, W * e, H); cx.clip(); cx.drawImage(tmp, 0, 0); cx.restore(); }
    else if(tr === 'slide'){ cx.save(); cx.drawImage(cx.canvas, -W * e, 0); cx.fillStyle = '#000'; cx.fillRect(W * (1 - e), 0, W * e, H); cx.drawImage(tmp, W * (1 - e), 0); cx.restore(); }
    else if(tr === 'zoom'){ cx.globalAlpha = e; const z = 1.35 - 0.35 * e; cx.translate(W / 2, H / 2); cx.scale(z, z); cx.drawImage(tmp, -W / 2, -H / 2); cx.setTransform(1, 0, 0, 1, 0, 0); }
    else cx.drawImage(tmp, 0, 0);
    cx.globalAlpha = 1;
  }
  _fxCompose(cx, W, H, t){
    const sh = this._fxShots(); let i = -1;
    for(let k = 0; k < sh.length; k++){ if(t >= sh[k].start - 1e-6 && t < sh[k].end){ i = k; break; } }
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
    if(i < 0){ cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H); return null; }
    const s = sh[i], local = t - s.start, fx = this._fxOf(s);
    const d = Math.min(fx.trDur || 0.5, (s.end - s.start) * 0.9);
    const prev = i > 0 && Math.abs(sh[i - 1].end - s.start) < 0.08 ? sh[i - 1] : null;
    if(fx.tr === 'cut' || local >= d){
      const cl = this._fxClipAt(s, local), ctr = cl && cl.k > 0 ? this._fxClipFx(s, cl.k) : null;
      if(ctr && ctr.tr && ctr.tr !== 'cut'){
        const cd = Math.min(ctr.trDur || 0.5, cl.d * 0.9), lc = local - cl.a;
        if(lc < cd){
          const key = s.id + ':' + cl.k, tmp = this._fxTmp || (this._fxTmp = document.createElement('canvas')); if(tmp.width !== W || tmp.height !== H){ tmp.width = W; tmp.height = H; }
          if(!this._fxHold || this._fxHold.key !== key){ const hc = document.createElement('canvas'); hc.width = W; hc.height = H; if(this._fxLast && this._fxLast.width === W) hc.getContext('2d').drawImage(this._fxLast, 0, 0); this._fxHold = { key, cv: hc }; }
          this._fxPaintShot(tmp.getContext('2d'), W, H, { ...s, _n: i + 1 }, local, t);
          cx.drawImage(this._fxHold.cv, 0, 0);
          const pp = Math.max(0, Math.min(1, lc / cd)); this._fxBlend(cx, tmp, W, H, ctr.tr, pp * pp * (3 - 2 * pp));
          return s;
        }
      }
      this._fxPaintShot(cx, W, H, { ...s, _n: i + 1 }, local, t); return s;
    }
    const p = Math.max(0, Math.min(1, local / d)), e = p * p * (3 - 2 * p);
    const tmp = this._fxTmp || (this._fxTmp = document.createElement('canvas')); if(tmp.width !== W || tmp.height !== H){ tmp.width = W; tmp.height = H; }
    const tx = tmp.getContext('2d');
    this._fxPaintShot(tx, W, H, { ...s, _n: i + 1 }, local, t);                       // incoming shot → scratch
    if(prev) this._fxPaintShot(cx, W, H, { ...prev, _n: i }, prev.end - prev.start, t); // outgoing shot's last frame
    else { cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H); }
    this._fxBlend(cx, tmp, W, H, fx.tr, e);
    cx.globalAlpha = 1;
    return s;
  }
  // keep each shot's <video> on the song: the one under the playhead runs, the rest wait
  _fxSyncVids(t, playing){
    const sh = this._fxShots(); let cur = null, ci = -1;
    for(let k = 0; k < sh.length; k++){ if(t >= sh[k].start - 1e-6 && t < sh[k].end){ cur = sh[k]; ci = k; break; } }
    for(const id of Object.keys(this._fxVids || {})){
      const v = this._fxVids[id];
      if(cur && id === cur.id){
        const cd = isFinite(v.duration) && v.duration > 0 ? v.duration : 1e9;
        const want = Math.max(0, Math.min(cd - 0.04, t - cur.start));
        const atEnd = (t - cur.start) >= cd - 0.05;
        if(playing && !atEnd){
          if(Math.abs(v.currentTime - want) > 0.3){ try { v.currentTime = want; } catch(err){} }
          if(v.paused){ const pr = v.play(); if(pr && pr.catch) pr.catch(() => {}); }
        } else {
          if(!v.paused) v.pause();
          if(Math.abs(v.currentTime - want) > 0.04 && !v.seeking){ try { v.currentTime = want; } catch(err){} }
        }
      } else {
        if(!v.paused) v.pause();
        const k = sh.findIndex(x => x.id === id);
        // the shot just before the playhead holds its last frame (transitions blend from it); the next one is cued up
        if(k >= 0 && !v.seeking){
          const cd = isFinite(v.duration) && v.duration > 0 ? v.duration : 0;
          if(ci >= 0 && k === ci - 1 && cd){ const w = Math.max(0, Math.min(cd - 0.04, sh[k].end - sh[k].start)); if(Math.abs(v.currentTime - w) > 0.08){ try { v.currentTime = w; } catch(err){} } }
          else if(ci >= 0 && k === ci + 1 && v.currentTime > 0.05){ try { v.currentTime = 0; } catch(err){} }
        }
      }
    }
    return cur;
  }
  _fxTick(){
    const t = this._fxNow(), playing = this._fxPlaying(), dur = this._fxDur();
    if(!this.audio && !this._fxEx && this._fxClock && this._fxClock.playing && t >= dur){ this._fxClock.playing = false; this._fxClock.t = dur; this.setState({ playing: false }); }
    if(this._fxLoopSel && playing && !this._fxEx){ const s = this._fxShots().find(x => x.id === this.state.fxSel); if(s && (t >= s.end - 0.02 || t < s.start - 0.05)) this._fxSeek(s.start); }
    const cur = this._fxSyncVids(t, playing);
    const cv = (this._fxEx && this._fxEx.cv) || document.querySelector('canvas[data-fxcv]');
    const moved = playing || this._fxDirty || Math.abs(t - (this._fxLastT == null ? -1 : this._fxLastT)) > 0.001;
    if(cv && moved){ this._fxCompose(cv.getContext('2d'), cv.width, cv.height, t); }
    // the featured shot below the timeline: the selected shot, at the playhead when it is inside it
    const fc = document.querySelector('canvas[data-fxfeat]');
    if(fc && (moved || this._fxFeatDirty)){
      const s = this._fxShots().find(x => x.id === this.state.fxSel);
      if(cv && (fc.width !== Math.round(cv.width / 2) || fc.height !== Math.round(cv.height / 2))){ fc.width = Math.round(cv.width / 2); fc.height = Math.round(cv.height / 2); }
      const fx2 = fc.getContext('2d');
      if(s){
        const n = this._fxShots().findIndex(x => x.id === s.id) + 1;
        if(cur && cur.id === s.id && cv){ fx2.drawImage(cv, 0, 0, fc.width, fc.height); }
        else { const v = (this._fxVids || {})[s.id]; const lt = v && isFinite(v.duration) ? Math.min(v.currentTime, s.end - s.start) : 0; this._fxPaintShot(fx2, fc.width, fc.height, { ...s, _n: n }, lt, t); }
      } else { fx2.fillStyle = '#000'; fx2.fillRect(0, 0, fc.width, fc.height); }
    }
    if(cv && moved){ const lc = this._fxLast || (this._fxLast = document.createElement('canvas')); if(lc.width !== cv.width || lc.height !== cv.height){ lc.width = cv.width; lc.height = cv.height; } lc.getContext('2d').drawImage(cv, 0, 0); }
    this._fxDirty = false; this._fxFeatDirty = false; this._fxLastT = t;
    const ph = document.querySelector('[data-fxph]'); if(ph) ph.style.left = (Math.max(0, Math.min(1, t / dur)) * 100) + '%';
    const tl = document.querySelector('[data-fxtime]'); if(tl){ const txt = fmtClock(t); if(tl.textContent !== txt) tl.textContent = txt; }
    // shot thumbnails on the timeline (set here — a data: image can't travel through a style string)
    if(((this._fxTickN = (this._fxTickN || 0) + 1) % 20) === 1){ document.querySelectorAll('[data-fxth]').forEach(el => { const th = (((this._p3thumbs || {})[el.dataset.fxth]) || []).filter(Boolean)[0] || ''; if(el._th !== th){ el._th = th; el.style.backgroundImage = th ? 'url("' + th + '")' : 'none'; el.style.display = th ? 'block' : 'none'; } }); }
    const nowId = cur ? cur.id : '';
    if(nowId !== this._fxNowId){ this._fxNowId = nowId; document.querySelectorAll('[data-fxblk]').forEach(el => { el.style.boxShadow = el.dataset.fxblk === nowId ? 'inset 0 0 0 2px #FFFFFF' : 'none'; }); }
    // keep the playhead in view while playing on a zoomed timeline
    if(playing && ph){ const sc = document.querySelector('[data-fxscroll]'); if(sc && sc.scrollWidth > sc.clientWidth + 4){ const x = (t / dur) * sc.scrollWidth; if(x < sc.scrollLeft + 20 || x > sc.scrollLeft + sc.clientWidth - 40) sc.scrollLeft = Math.max(0, x - sc.clientWidth * 0.25); } }
    const ex = this._fxEx; if(ex){ const pr = document.querySelector('[data-fxprog]'); if(pr) pr.textContent = 'Exporting… ' + Math.min(100, Math.round(((t - ex.from) / Math.max(0.01, ex.to - ex.from)) * 100)) + '%'; if(t >= ex.to && !ex.stopping){ ex.stopping = true; ex.finish(); } }
  }
  onFxPlay = () => { this._fxLoopSel = false; this._fxSetPlay(!this._fxPlaying()); }
  onFxRestart = () => { this._fxLoopSel = false; this._fxSeek(0); this._fxDirty = true; }
  onFxPrev = () => { const t = this._fxNow(), sh = this._fxShots(); let k = -1; sh.forEach((s, i) => { if(s.start < t - 0.6) k = i; }); const s = sh[Math.max(0, k)]; if(s){ this._fxLoopSel = false; this._fxSeek(s.start); this._fxDirty = true; this.setState({ fxSel: s.id }); } }
  onFxNext = () => { const t = this._fxNow(), sh = this._fxShots(); const s = sh.find(x => x.start > t + 0.05); if(s){ this._fxLoopSel = false; this._fxSeek(s.start); this._fxDirty = true; this.setState({ fxSel: s.id }); } }
  onFxPickShot = (e) => {
    const id = e.currentTarget.dataset.id, s = this._fxShots().find(x => x.id === id); if(!s) return;
    const r = e.currentTarget.getBoundingClientRect(); const f = r.width > 0 ? Math.max(0, Math.min(0.999, (e.clientX - r.left) / r.width)) : 0;
    this._fxLoopSel = false; this._fxSeek(s.start + (s.end - s.start) * (this.state.fxSel === id ? f : 0)); this._fxDirty = true; this._fxFeatDirty = true;
    this.setState({ fxSel: id, fxClip: null });
  }
  onFxPickClip = (e) => {
    const k = e.currentTarget.dataset.k, s = this._fxShots().find(x => x.id === this.state.fxSel); if(!s) return;
    if(k === 'all'){ this.setState({ fxClip: null }); return; }
    const cl = this._fxClips(s)[+k]; if(!cl) return;
    this._fxLoopSel = false; this._fxSeek(s.start + cl.a + 0.001); this._fxDirty = true; this._fxFeatDirty = true;
    this.setState({ fxClip: +k });
  }
  onFxTrackSeek = (e) => { if(e.target !== e.currentTarget) return; const r = e.currentTarget.getBoundingClientRect(); this._fxLoopSel = false; this._fxSeek(((e.clientX - r.left) / r.width) * this._fxDur()); this._fxDirty = true; }
  onFxPlayShot = () => { const s = this._fxShots().find(x => x.id === this.state.fxSel); if(!s) return; const loopNow = this._fxLoopSel && this._fxPlaying(); if(loopNow){ this._fxLoopSel = false; this._fxSetPlay(false); this.forceUpdate(); return; } this._fxSeek(s.start); this._fxLoopSel = true; this._fxSetPlay(true); }
  onFxZoom = (e) => { const d = +e.currentTarget.dataset.d; this.setState(st => ({ fxZoom: Math.max(1, Math.min(16, (st.fxZoom || 1) * (d > 0 ? 2 : 0.5))) })); }
  onFxField = (e) => {
    const f = e.currentTarget.dataset.f; let v = e.target.value; if(['trDur', 'lightAmt', 'br', 'ct', 'sat'].includes(f)) v = parseFloat(v);
    const id = this.state.fxSel; if(!id) return;
    const ck = this.state.fxClip;
    if(ck != null && !(ck === 0 && (f === 'tr' || f === 'trDur'))){
      this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, fxClips: { ...(s.fxClips || {}), [ck]: { ...((s.fxClips || {})[ck] || {}), [f]: v } } } : s) }));
      this._fxDirty = true; this._fxFeatDirty = true;
      if(f === 'tr' && v !== 'cut'){ const s = this._fxShots().find(x => x.id === id), cl = s && this._fxClips(s)[ck]; if(cl){ this._fxLoopSel = false; this._fxSeek(Math.max(0, s.start + cl.a - 0.8)); this._fxSetPlay(true); clearTimeout(this._fxPrevT); this._fxPrevT = setTimeout(() => { if(this.state.view === 'phase4' && !this._fxEx) this._fxSetPlay(false); }, 2600); } }
      return;
    }
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, fx: { ...this._fxOf(s), [f]: v } } : s) }));
    this._fxDirty = true; this._fxFeatDirty = true;
    // show a transition straight away: jump just before the cut and play through it
    if(f === 'tr' && v !== 'cut'){ const s = this._fxShots().find(x => x.id === id); if(s){ this._fxLoopSel = false; this._fxSeek(Math.max(0, s.start - 0.8)); this._fxSetPlay(true); clearTimeout(this._fxPrevT); this._fxPrevT = setTimeout(() => { if(this.state.view === 'phase4' && !this._fxEx){ this._fxSetPlay(false); } }, 2600); } }
  }
  onFxResetShot = () => { const id = this.state.fxSel; if(!id) return; const ck = this.state.fxClip; this.updateProject(p => ({ ...p, sections: p.sections.map(s => { if(s.id !== id) return s; const c = { ...s }; if(ck != null){ const fc = { ...(c.fxClips || {}) }; delete fc[ck]; c.fxClips = fc; } else { delete c.fx; delete c.fxClips; } return c; }) })); this._fxDirty = true; this._fxFeatDirty = true; }
  onFxApplyAll = async () => {
    const s = this._fxShots().find(x => x.id === this.state.fxSel); if(!s) return;
    const ids = this._fxShots().map(x => x.id);
    if(!await this._ask('Copy this shot’s transition, lighting, motion and colour to all ' + ids.length + ' shots in this list?')) return;
    const fx = this._fxOf(s);
    this.updateProject(p => ({ ...p, sections: p.sections.map(x => ids.includes(x.id) ? { ...x, fx: { ...fx } } : x) })); this._fxDirty = true;
    this.setState({ measureWarn: 'Applied to all ' + ids.length + ' shots.' });
  }
  // ---------- export: play the whole piece through once, recording picture + song ----------
  _fxMimes(){
    const out = []; const MR = window.MediaRecorder; if(!MR) return out;
    for(const m of ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4']){ try { if(MR.isTypeSupported(m)){ out.push({ ext: 'mp4', mime: m, label: 'MP4' }); break; } } catch(err){} }
    for(const m of ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']){ try { if(MR.isTypeSupported(m)){ out.push({ ext: 'webm', mime: m, label: 'WebM' }); break; } } catch(err){} }
    return out;
  }
  onFxExportOpen = () => {
    const ms = this._fxMimes();
    if(!ms.length){ this._notice('This browser can’t record video, so the export isn’t available here. Chrome, Edge and Firefox on a computer can.'); return; }
    if(!this._fxShots().some(s => (this._fxVids || {})[s.id])){ this._notice('No shot has video yet — load footage in Phase 3 first.'); return; }
    this.setState({ fxExp: { ext: (this.state.fxExp && this.state.fxExp.ext) || ms[0].ext, q: (this.state.fxExp && this.state.fxExp.q) || 720, range: 'all' } });
  }
  onFxExpField = (e) => { const f = e.currentTarget.dataset.f, v = e.currentTarget.dataset.v; this.setState(st => ({ fxExp: st.fxExp ? { ...st.fxExp, [f]: f === 'q' ? +v : v } : st.fxExp })); }
  onFxExpClose = () => this.setState({ fxExp: null })
  onFxExportGo = async () => {
    const o = this.state.fxExp; if(!o || this._fxEx) return;
    const m = this._fxMimes().find(x => x.ext === o.ext) || this._fxMimes()[0]; if(!m) return;
    const sh = this._fxShots(); if(!sh.length) return;
    const sel = sh.find(x => x.id === this.state.fxSel);
    const from = o.range === 'shot' && sel ? sel.start : (o.range === 'shots' ? sh[0].start : 0);
    // whole export stops where the clips stop — the last shot that has a video / still loaded
    const withClip = sh.filter(x => (this._fxVids || {})[x.id] || (this._clipUrls || {})[x.id] || (x.p3done && (this._mergedUrls || {})[x.id]));
    const clipEnd = withClip.length ? Math.max(...withClip.map(x => x.end)) : this._fxDur();
    const to = o.range === 'shot' && sel ? sel.end : (o.range === 'shots' ? Math.min(sh[sh.length - 1].end, clipEnd) : clipEnd);
    this.setState({ fxExp: null, fxExporting: true });
    this._fxSetPlay(false);
    const cv = document.querySelector('canvas[data-fxcv]'); if(!cv){ this.setState({ fxExporting: false }); return; }
    const prevQ = this._fxQ; this._fxQ = o.q; this._fxSize();
    let actx = null, rec = null;
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      const stream = cv.captureStream(30);
      let buf = null; try { buf = await this._decodedAudio(); } catch(err){}
      if(buf){ const dest = actx.createMediaStreamDestination(); const src = actx.createBufferSource(); src.buffer = buf; src.connect(dest); dest.stream.getAudioTracks().forEach(tk => stream.addTrack(tk)); this._fxExSrc = src; }
      rec = new MediaRecorder(stream, { mimeType: m.mime, videoBitsPerSecond: o.q >= 1080 ? 10e6 : 5e6, audioBitsPerSecond: 192000 });
      const chunks = []; rec.ondataavailable = (ev) => { if(ev.data && ev.data.size) chunks.push(ev.data); };
      // cue every video to where it must be at the first frame
      for(const s of sh){ const v = (this._fxVids || {})[s.id]; if(v){ try { v.pause(); v.currentTime = (from >= s.start && from < s.end) ? from - s.start : 0; } catch(err){} } }
      await new Promise(r => setTimeout(r, 350));
      if(actx.state === 'suspended') await actx.resume();
      const done = new Promise(res => { rec.onstop = res; });
      const t0 = actx.currentTime + 0.12 - from;
      const ex = { cv, actx, t0, from, to, stopping: false, cancelled: false, finish: () => { try { rec.stop(); } catch(err){} } };
      if(this._fxExSrc) this._fxExSrc.start(actx.currentTime + 0.12, from, Math.max(0.01, to - from));
      this._fxEx = ex; rec.start(500);
      await done;
      const cancelled = ex.cancelled;
      this._fxEx = null; try { if(this._fxExSrc) this._fxExSrc.stop(); } catch(err){} this._fxExSrc = null; try { actx.close(); } catch(err){}
      this._fxPauseVids(); this._fxQ = prevQ; this._fxSize(); this._fxSeek(from); this._fxDirty = true;
      if(cancelled){ this.setState({ fxExporting: false, measureWarn: 'Export cancelled.' }); return; }
      const blob = new Blob(chunks, { type: m.ext === 'mp4' ? 'video/mp4' : 'video/webm' });
      const base = ((this.state.project.meta && this.state.project.meta.title) || this.state.project.audioName || 'shotcaller-video').replace(/\.[^.]+$/, '').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'shotcaller-video';
      const name = base + (o.range === 'shot' ? '-shot' : '') + '.' + m.ext;
      try { await idbPut('fx_final', blob); } catch(err){}
      if(this._fxFinalUrl) URL.revokeObjectURL(this._fxFinalUrl);
      this._fxFinalBlob = blob; this._fxFinalUrl = URL.createObjectURL(blob);
      this.updateProject(p => ({ ...p, fxFinal: { name, ext: m.ext, q: o.q, sec: round3(to - from), at: Date.now(), size: blob.size } }));
      this.setState({ fxExporting: false });
      const r = await this._saveFile(name, blob);
      this.setState({ measureWarn: r === 'declined' ? 'Export finished — it’s kept here; press ⬇ Download when you want the file.' : 'Export finished · ' + name + ' (' + (blob.size / 1048576).toFixed(1) + ' MB).' });
    } catch(err){
      this._fxEx = null; try { if(actx) actx.close(); } catch(e2){} this._fxQ = prevQ; this._fxSize(); this._fxPauseVids();
      this.setState({ fxExporting: false }); this._notice('Export failed: ' + (err && err.message ? err.message : err));
    }
  }
  onFxExportCancel = () => { const ex = this._fxEx; if(ex && !ex.stopping){ ex.cancelled = true; ex.stopping = true; ex.finish(); } }
  onFxDownloadFinal = async () => { const f = this.state.project.fxFinal; if(!this._fxFinalBlob || !f){ this._notice('Nothing exported yet — press Export video first.'); return; } await this._saveFile(f.name, this._fxFinalBlob); }
  onFxShare = async () => {
    const f = this.state.project.fxFinal;
    if(!this._fxFinalBlob || !f){ this._notice('Export the video first — then Share can hand it to your apps.'); return; }
    const file = new File([this._fxFinalBlob], f.name, { type: f.ext === 'mp4' ? 'video/mp4' : 'video/webm' });
    try {
      if(navigator.canShare && navigator.canShare({ files: [file] })){ await navigator.share({ files: [file], title: f.name.replace(/\.[^.]+$/, '') }); return; }
    } catch(err){ if(err && err.name === 'AbortError') return; }
    const r = await this._saveFile(f.name, this._fxFinalBlob);
    this._notice('This browser window can’t open the share sheet for a video file, so ' + (r === 'declined' ? 'nothing was sent.' : 'the video was saved to your device instead.') + '\n\nTo post it: open TikTok, Instagram, YouTube or X and upload “' + f.name + '” from your downloads. On a phone, Share opens the app picker directly.');
  }

  // ============================================================================
  // PHASE 5 · COVER ART — prompts for album covers and music-video thumbnails
  // ============================================================================
  _covers(){ return this.state.project.covers || []; }
  _coverSet(id, patch){ this.updateProject(p => ({ ...p, covers: (p.covers || []).map(c => c.id === id ? { ...c, ...patch } : c) })); }
  async _coverEnter(){
    if(!this._covers().length) this.updateProject(p => ({ ...p, covers: [{ id: uid(), format: 'album' }] }));
    this._coverUrls = this._coverUrls || {}; let ch = false;
    for(const c of this._covers()){ if(c.hasRef && !this._coverUrls[c.id]){ try { const b = await idbGet('cover_' + c.id); if(b){ this._coverUrls[c.id] = URL.createObjectURL(b); ch = true; } } catch(err){} } }
    if(ch) this.forceUpdate();
  }
  onCoverAdd = () => { this.updateProject(p => ({ ...p, covers: [...(p.covers || []), { id: uid(), format: 'album' }] })); }
  onCoverDelete = async (e) => {
    const id = e.currentTarget.dataset.id;
    if(!await this._ask('Delete this cover and its prompt?')) return;
    try { await idbDel('cover_' + id); } catch(err){}
    if(this._coverUrls && this._coverUrls[id]){ URL.revokeObjectURL(this._coverUrls[id]); delete this._coverUrls[id]; }
    this.updateProject(p => ({ ...p, covers: (p.covers || []).filter(c => c.id !== id) }));
  }
  onCoverField = (e) => { const id = e.currentTarget.dataset.id, f = e.currentTarget.dataset.f; const v = e.currentTarget.type === 'checkbox' ? e.currentTarget.checked : e.target.value; this._coverSet(id, { [f]: v }); }
  onCoverFormat = (e) => this._coverSet(e.currentTarget.dataset.id, { format: e.currentTarget.dataset.v })
  async _coverTakeImage(id, f){
    if(!f || !/^image\//.test(f.type)){ this._notice('That isn’t an image — drop a JPG, PNG or WebP.'); return; }
    try { await idbPut('cover_' + id, f); } catch(err){ this._notice('Couldn’t store that image.'); return; }
    this._coverUrls = this._coverUrls || {}; if(this._coverUrls[id]) URL.revokeObjectURL(this._coverUrls[id]);
    this._coverUrls[id] = URL.createObjectURL(f);
    this._coverSet(id, { hasRef: true, refName: f.name });
  }
  onCoverPick = (e) => { const id = e.currentTarget.dataset.id, f = e.target.files && e.target.files[0]; if(f) this._coverTakeImage(id, f); e.target.value = ''; }
  onCoverDrop = (e) => { e.preventDefault(); const id = e.currentTarget.dataset.id, f = e.dataTransfer.files && e.dataTransfer.files[0]; if(f) this._coverTakeImage(id, f); }
  onCoverDragOver = (e) => e.preventDefault()
  onCoverRemoveRef = async (e) => { const id = e.currentTarget.dataset.id; try { await idbDel('cover_' + id); } catch(err){} if(this._coverUrls && this._coverUrls[id]){ URL.revokeObjectURL(this._coverUrls[id]); delete this._coverUrls[id]; } this._coverSet(id, { hasRef: false, refName: '' }); }
  _coverFmt(f){ return ({ album: 'Album / single cover — square 1:1', thumb: 'Music-video thumbnail — 16:9 landscape', vertical: 'Vertical cover / story — 9:16 portrait', poster: 'Poster — 2:3 portrait' })[f] || 'Album / single cover — square 1:1'; }
  async _coverImg(c){ if(!c.hasRef) return null; try { const b = await idbGet('cover_' + c.id); if(!b) return null; const s = await this._sampleFn(); const lim = s ? await s.limits().catch(() => null) : null; return lim && lim.images ? b : null; } catch(err){ return null; } }
  _coverSongBrief(){
    const p = this.state.project, m = p.meta || {};
    return 'Song: "' + (m.song || 'Untitled') + '" by ' + (m.artist || 'unknown artist') + '. Tempo: ' + (p.bpm ? Math.round(p.bpm * 10) / 10 + ' BPM' : 'unknown') + ', ' + (p.timeSig || '4/4') + '.\nSection list: ' + (p.macro || []).map(x => x.label || x.type).filter(Boolean).join(', ') + '\nLyrics: ' + (m.lyrics || '').slice(0, 3000);
  }
  onCoverAutoSubject = async (e) => {
    const id = e.currentTarget.dataset.id, c = this._covers().find(x => x.id === id); if(!c) return;
    const sample = await this._sampleFn(); if(!sample){ this._notice('Auto-fill uses Claude, which isn’t available in this view. Type the subject and style yourself.'); return; }
    this.setState(st => ({ coverBusy: { ...st.coverBusy, [id + ':1']: true } }));
    try {
      const img = await this._coverImg(c);
      const prompt = 'You help write image-generation prompts for a ' + this._coverFmt(c.format) + '. ' + (img ? 'The attached image is the artist’s reference — describe what is in it and its look. ' : 'There is no reference image, so propose a striking concept from the song. ') + '\n' + this._coverSongBrief() + '\nReply with only JSON: {"subject":"who/what is pictured (count and apparent gender of any people) and the setting, under 30 words","style":"aesthetic / visual theme: palette, era, texture, art direction, under 30 words"}';
      const obj = await sample.json(prompt, img ? { images: [img] } : {});
      if(!obj || (!obj.subject && !obj.style)){ this._notice('Claude’s answer couldn’t be read — try again.'); return; }
      this._coverSet(id, { subject: String(obj.subject || c.subject || ''), style: String(obj.style || c.style || '') });
    } catch(err){ this._notice('Auto-fill failed — ' + ((err && err.code) || (err && err.message) || err)); }
    finally { this.setState(st => ({ coverBusy: { ...st.coverBusy, [id + ':1']: false } })); }
  }
  onCoverAutoSong = async (e) => {
    const id = e.currentTarget.dataset.id, c = this._covers().find(x => x.id === id); if(!c) return;
    const p = this.state.project, bpm = p.bpm ? Math.round(p.bpm * 10) / 10 + ' BPM' : '', ts = p.timeSig || '4/4';
    const sample = await this._sampleFn();
    if(!sample){ if(bpm) this._coverSet(id, { genre: [c.genre, bpm, ts].filter(v => (v || '').trim()).join(' · ') }); this._notice('Claude isn’t available in this view, so only the BPM and time signature were filled.'); return; }
    this.setState(st => ({ coverBusy: { ...st.coverBusy, [id + ':2']: true } }));
    try {
      const img = await this._coverImg(c), sq = this.state.songQual || {};
      const prompt = 'Describe this SONG for a cover-art prompt. You cannot hear it: use the tempo, lyrics and context' + (img ? ' and the attached reference image' : '') + '.\n' + this._coverSongBrief() + ((sq.genre || sq.mood) ? '\nEarlier read: ' + [sq.genre, sq.mood, sq.contextual_subject].filter(Boolean).join(' · ') : '') + '\nReply with only JSON: {"genre_instrumentation":"genre and likely instrumentation, under 15 words","context_mood":"the song’s overall story, context and mood, under 25 words"}';
      const obj = await sample.json(prompt, img ? { images: [img] } : {});
      if(!obj || (!obj.genre_instrumentation && !obj.context_mood)){ this._notice('Claude’s answer couldn’t be read — try again.'); return; }
      this._coverSet(id, { genre: [String(obj.genre_instrumentation || '').trim(), bpm, ts].filter(Boolean).join(' · '), mood: String(obj.context_mood || c.mood || '') });
    } catch(err){ this._notice('Auto-fill failed — ' + ((err && err.code) || (err && err.message) || err)); }
    finally { this.setState(st => ({ coverBusy: { ...st.coverBusy, [id + ':2']: false } })); }
  }
  _coverPrompt(c){
    const m = this.state.project.meta || {};
    const head = (c.subject || c.style) ? '[' + ((c.subject || '').trim() || 'unspecified subject') + '], [' + ((c.style || '').trim() || 'unspecified style') + ']. ' : '';
    const fmt = 'Format: [' + this._coverFmt(c.format) + '].';
    const song = [c.genre, c.mood].filter(v => (v || '').trim()).join(' · ');
    const crit = (c.criteria || '').split(/\n/).map(l => l.trim()).filter(l => l && !/^-[^:]+:\s*$/.test(l)).map(l => { const mm = l.match(/^-\s*([^:]+):\s*(.+)$/); const t = mm ? mm[1].trim().charAt(0).toUpperCase() + mm[1].trim().slice(1) + ': ' + mm[2].trim() : l.replace(/^-\s*/, ''); return /[.!?]$/.test(t) ? t : t + '.'; }).join(' ');
    const txt = c.withText ? ' Typography: the title "' + (m.song || 'Untitled') + '" and the artist name "' + (m.artist || '') + '" set clearly on the cover, legible at thumbnail size.' : ' No text, lettering or logos in the image.';
    return head + fmt + (song ? ' Song Context: [' + song + '].' : '') + (crit ? ' ' + crit : '') + txt + ' High detail, print-quality, strong focal point that still reads small.';
  }
  onCoverGetPrompt = (e) => {
    const id = e.currentTarget.dataset.id, c = this._covers().find(x => x.id === id); if(!c) return;
    if(!(c.subject || '').trim() && !(c.style || '').trim() && !c.hasRef){ this._notice('Step 1 first — add a reference image or a subject / style (✦ Auto can fill them).'); return; }
    this._coverSet(id, { prompt: this._coverPrompt(c) });
  }
  onCoverCopy = (e) => { const c = this._covers().find(x => x.id === e.currentTarget.dataset.id); if(c && c.prompt){ this._copyNow(c.prompt); this.setState({ measureWarn: 'Cover prompt copied.' }); } }
  // ---------- Phase 2: camera / shot notes on the section ----------
  onCamField = (e) => {
    const id = e.currentTarget.dataset.id, f = e.currentTarget.dataset.field, v = e.target.value;
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => s.id === id ? { ...s, [f]: v } : s) }));
  }
  // ---------- Phase 2: density analysis (ported from the librosa reference) ----------
  // radix-2 FFT (magnitude of a real frame) for spectral-centroid measurement
  _fftMag(re){
    const n = re.length; const im = new Float32Array(n);
    for(let i=1,j=0;i<n;i++){ let bit = n>>1; for(;j&bit;bit>>=1) j^=bit; j^=bit; if(i<j){ const tr=re[i];re[i]=re[j];re[j]=tr; const ti=im[i];im[i]=im[j];im[j]=ti; } }
    for(let len=2;len<=n;len<<=1){ const ang=-2*Math.PI/len, wr=Math.cos(ang), wi=Math.sin(ang);
      for(let i=0;i<n;i+=len){ let cwr=1, cwi=0;
        for(let k=0;k<len/2;k++){ const a=i+k, b=i+k+len/2;
          const xr=re[b]*cwr-im[b]*cwi, xi=re[b]*cwi+im[b]*cwr;
          re[b]=re[a]-xr; im[b]=im[a]-xi; re[a]+=xr; im[a]+=xi;
          const ncwr=cwr*wr-cwi*wi; cwi=cwr*wi+cwi*wr; cwr=ncwr; } } }
    const half=n>>1, mag=new Float32Array(half);
    for(let k=0;k<half;k++) mag[k]=Math.hypot(re[k],im[k]);
    return mag;
  }
  // Density = INSTRUMENTATION RATIO × PACE, not loudness.
  // occ  — fraction of the (log-banded) spectrum simultaneously active: how many
  //        instruments/layers are playing at once (one voice ≈ few bands; full
  //        multi-instrument mix ≈ most bands).
  // ops  — onset events per second: the rate of the dominant rhythmic content,
  //        normalized against the song's BPM (up to ~8th-note pace = 1.0).
  _blockDensity(x, sr, a, b){
    const NF = 2048, half = NF >> 1, NB = 24, fmin = 60, fmax = sr/2;
    const span = b - a;
    const frames = Math.min(4, Math.max(1, Math.floor(span/NF)));
    const step = Math.max(NF, Math.floor(span/frames));
    let occSum = 0, occN = 0;
    for(let f=0; f<frames; f++){
      const off = a + f*step;
      if(off + NF > b || off + NF > x.length) break;
      const re = new Float32Array(NF);
      for(let i=0;i<NF;i++){ const w = 0.5-0.5*Math.cos(2*Math.PI*i/(NF-1)); re[i] = x[off+i]*w; }
      const mag = this._fftMag(re);
      const bandE = new Float32Array(NB); let total = 0;
      for(let k=1;k<half;k++){
        const fr = k*sr/NF; if(fr < fmin) continue;
        const bi = Math.min(NB-1, Math.floor(Math.log(fr/fmin)/Math.log(fmax/fmin)*NB));
        const e = mag[k]*mag[k]; bandE[bi] += e; total += e;
      }
      if(total > 1e-9){ let on = 0; for(let i=0;i<NB;i++) if(bandE[i] > total/NB*0.35) on++; occSum += on/NB; occN++; }
    }
    const occ = occN ? occSum/occN : 0;
    // onset rate from a 50ms energy envelope
    const hop = Math.floor(sr*0.05), env = [];
    for(let o=a; o+hop<=b; o+=hop){ let s2=0; for(let i=o;i<o+hop;i++) s2+=x[i]*x[i]; env.push(Math.sqrt(s2/hop)); }
    const em = env.reduce((p,q)=>p+q,0)/(env.length||1);
    let onsets = 0;
    for(let i=1;i<env.length;i++){ const d = env[i]-env[i-1]; if(d > Math.max(0.15*em, 0.008) && env[i] > em*0.8) onsets++; }
    return { occ, ops: span > 0 ? onsets/(span/sr) : 0 };
  }
  _densComposite(d, bpm){
    const beatHz = Math.max(60, bpm || 120) / 60;
    return d.occ * 0.55 + Math.min(1, d.ops / (beatHz * 2)) * 0.45; // pace capped at ~8th notes
  }
  // song-wide profile of that composite per 1-second block — sections grade against
  // the song's OWN distribution, so quiet/slow singing lands lowest, basic singing
  // mid-low, belting mid-high, and the fast multi-instrument finale highest.
  async _songProfile(){
    const bpm = this.state.project.bpm || 0;
    if(this._songProf && this._songProfBpm === bpm) return this._songProf;
    const buf = await this._decodedAudio(); if(!buf) return null;
    const sr = buf.sampleRate, x = buf.getChannelData(0);
    const block = Math.floor(sr * 1.0);
    const comps = [];
    for(let a = 0; a + block <= x.length; a += block) comps.push(this._densComposite(this._blockDensity(x, sr, a, a + block), bpm));
    if(!comps.length) return null;
    this._songProf = { sorted: [...comps].sort((p,q)=>p-q) };
    this._songProfBpm = bpm;
    return this._songProf;
  }
  // analyze one section's audio → { rms, zcr, cent, rating, recs[] } — rating is the
  // section's PERCENTILE within this song's own density distribution
  async analyzeDensityRange(start, end, refine){
    const buf = await this._decodedAudio(); if(!buf) return null;
    const sr = buf.sampleRate, x = buf.getChannelData(0);
    const a = Math.max(0, Math.floor(start*sr)), b = Math.min(x.length, Math.ceil(end*sr));
    const N = b - a; if(N < 32) return null;
    // RMS + zero-crossing rate over the whole span
    let sq = 0, zc = 0;
    for(let i=a;i<b;i++){ sq += x[i]*x[i]; if(i>a && ((x[i]>=0) !== (x[i-1]>=0))) zc++; }
    const rms = Math.sqrt(sq/N), zcr = zc/N;
    // spectral centroid: averaged over Hann-windowed FFT frames (capped for speed)
    const NF = 2048, hop = 1024;
    const win = new Float32Array(NF); for(let i=0;i<NF;i++) win[i] = 0.5 - 0.5*Math.cos(2*Math.PI*i/(NF-1));
    let cSum = 0, cN = 0;
    const nframes = Math.max(1, Math.floor((N-NF)/hop));
    const stride = Math.max(1, Math.floor(nframes/160)); // analyze ≤~160 frames
    for(let f=0; f*hop+NF<=N; f+=stride){
      const off = a + f*hop; const re = new Float32Array(NF);
      for(let i=0;i<NF;i++) re[i] = x[off+i]*win[i];
      const mag = this._fftMag(re);
      let num=0, den=0; for(let k=1;k<mag.length;k++){ const fr=k*sr/NF; num+=fr*mag[k]; den+=mag[k]; }
      if(den>1e-9){ cSum += num/den; cN++; }
    }
    const cent = cN ? cSum/cN : 0;
    // 1–10 rating: instrumentation ratio × pace, as a percentile of this song's own
    // per-second distribution — quiet/slow singing lowest, basic singing mid-low,
    // belting mid-high, fast multi-instrument passages highest
    const bpm = this.state.project.bpm || 0;
    const prof = await this._songProfile();
    // average the composite over the section's 1-second blocks
    const blk = Math.floor(sr * 1.0);
    let compSum = 0, compN = 0;
    for(let o = a; o + Math.min(blk, N) <= b; o += blk){ compSum += this._densComposite(this._blockDensity(x, sr, o, Math.min(b, o + blk)), bpm); compN++; }
    const d = this._blockDensity(x, sr, a, b);
    const comp = compN ? compSum/compN : this._densComposite(d, bpm);
    let rating;
    if(prof){
      const arr = prof.sorted;
      let lo = 0, hi = arr.length;
      while(lo < hi){ const mid = (lo + hi) >> 1; if(arr[mid] < comp) lo = mid + 1; else hi = mid; }
      rating = Math.max(1, Math.min(10, Math.round(1 + (lo / arr.length) * 9)));
    } else rating = Math.max(1, Math.min(10, Math.round(comp * 10)));
    // re-analyze refinement: sharpen contrast away from the middle for a crisper read
    if(refine > 0) rating = Math.max(1, Math.min(10, Math.round(5.5 + (rating - 5.5) * (1 + 0.2 * refine))));
    const band = rating<=3?'Low':(rating<=7?'Moderate':'High');
    const recs = [];
    recs.push('~' + Math.round(d.occ*100) + '% of the spectrum active · ~' + (Math.round(d.ops*10)/10) + ' events/sec');
    if(rating <= 2) recs.push('Quiet / slow passage — lowest visual density: long, still takes.');
    else if(rating <= 5) recs.push('Vocal-led with light instrumentation — mid-low density: steady performance coverage.');
    else if(rating <= 7) recs.push('Powerful vocal / fuller arrangement — mid-high density: energetic coverage, moderate cutting.');
    else recs.push('Fast multi-instrument passage — highest density: rapid cuts, layered motion.');
    if(cent > 2000) recs.push('Bright / high-frequency — pair with sharp cuts or bright visual flashes.');
    else if(cent < 800 && cent > 0) recs.push('Dark / low-frequency — use stable shots or rhythmic pulses to match the weight.');
    return { rms: Math.round(rms*1000)/1000, zcr: Math.round(zcr*1000)/1000, cent: Math.round(cent), rating, band, recs };
  }
  // ---- side-built analysis engine (mv-engine.js) integration ----
  async _loadEngine(){
    if(this._engine) return this._engine;
    if(!this._engineP) this._engineP = import('./mv-engine.js').catch(err => { console.warn('mv-engine load failed', err); return null; });
    this._engine = await this._engineP;
    return this._engine;
  }
  _engineGenreId(){
    const q = this.state.songQual, meta = this.state.project.meta || {};
    const txt = ((meta.songQualText||'') + ' ' + (q ? [q.genre, q.mood].join(' ') : '')).toLowerCase();
    const map = [['hip-hop','hip_hop'],['hip hop','hip_hop'],['rap','hip_hop'],['trap','hip_hop'],['r&b','rnb'],['rnb','rnb'],['soul','rnb'],['edm','edm'],['electro','edm'],['house','edm'],['techno','edm'],['dubstep','edm'],['metal','metal'],['punk','punk'],['rock','rock'],['ballad','ballad'],['acoustic','acoustic'],['folk','acoustic'],['country','country'],['jazz','jazz'],['classical','classical'],['reggae','reggae'],['latin','latin'],['indie','indie'],['pop','pop']];
    for(const [k, id] of map){ if(txt.includes(k)) return id; }
    return 'pop';
  }
  _engineSlice(s){
    const d = (this.state.densRes||{})[s.id] || {};
    return { start: s.start, end: s.end, rms: d.rms ?? 0.08, zcr: d.zcr ?? 0.04, centroid: d.cent ?? 1500, bpm: this.state.project.bpm || 120, section: s.kind || 'verse' };
  }
  onAnalyzeDensity = async (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    // each re-analyze tightens the rating one notch toward better accuracy
    const refine = ((this.state.densRefine||{})[id] || 0) + (this.state.densRes[id] ? 1 : 0);
    this.setState(st => ({ densBusy: { ...st.densBusy, [id]: true }, densRefine: { ...st.densRefine, [id]: refine } }));
    try {
      const res = await this.analyzeDensityRange(s.start, s.end, refine);
      let engRes = null;
      try {
        const eng = await this._loadEngine();
        if(eng){ this.state.densRes[id] = res; const a = eng.analyzeSlice(this._engineSlice(s), this._engineGenreId()).suggestion;
          const mo = (a.camera_motion.top_3 && a.camera_motion.top_3[0]) ? a.camera_motion.top_3[0].name : '';
          const dr = Array.isArray(a.duration_range) ? (a.duration_range[0]+'–'+a.duration_range[1]+'s') : '';
          engRes = { shot_size: a.shot_size, motion: mo, duration: dr, warnings: a.warnings || [] }; }
      } catch(err){ console.warn('engine analyzeSlice failed', err); }
      this.setState(st => ({ densRes: { ...st.densRes, [id]: res }, engRes: { ...(st.engRes||{}), [id]: engRes }, densBusy: { ...st.densBusy, [id]: false } }));
      if(!res) alert('Could not analyze — re-upload the audio file to enable density analysis.');
    } catch(err){ this.setState(st => ({ densBusy: { ...st.densBusy, [id]: false } })); }
  }
  onAnalyzeAllDensity = async () => {
    const secs = this.sectionsSorted();
    if(!secs.length) return;
    if(!(await this._decodedAudio())) return;
    this.setState({ densAllBusy: true });
    for(const s of secs){
      this.setState(st => ({ densBusy: { ...st.densBusy, [s.id]: true } }));
      const res = await this.analyzeDensityRange(s.start, s.end);
      this.setState(st => ({ densRes: { ...st.densRes, [s.id]: res }, densBusy: { ...st.densBusy, [s.id]: false } }));
    }
    this.setState({ densAllBusy: false });
  }
  // ---------- per-card audio download (WAV native · MP3 via lamejs) ----------
  async _decodedAudio(){
    if(this._dlBuf) return this._dlBuf;
    const blob = await idbGet('current');
    if(!blob){ alert('Re-upload the audio file to enable downloads.'); return null; }
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
    ctx.close();
    this._dlBuf = buf;
    this._songProf = null; // new audio → rebuild the song-relative density profile
    this._useExactAudio(buf);
    return buf;
  }
  // The main player plays an uncompressed copy of the song: MP3s seek by estimate (off by up
  // to a second), WAV seeks to the exact sample — so every jump lands where the clock says.
  _useExactAudio(buf){
    if(!buf || !this.audio || this._exactFor === buf) return;
    this._exactFor = buf;
    setTimeout(() => {
      try {
        const chans = []; for(let c=0;c<buf.numberOfChannels;c++) chans.push(buf.getChannelData(c));
        const url = URL.createObjectURL(this._wavBlob(chans, buf.sampleRate, buf.length));
        const el = this.audio; if(!el) return;
        const t = el.currentTime, wasPlaying = !el.paused, rate = el.playbackRate;
        if(this._wavURL) URL.revokeObjectURL(this._wavURL);
        this._wavURL = url;
        const back = () => { el.removeEventListener('loadedmetadata', back); try { el.currentTime = t; el.playbackRate = rate; if(wasPlaying) el.play(); } catch(err){} };
        el.addEventListener('loadedmetadata', back);
        el.src = url;
      } catch(err){ console.warn('exact-seek audio unavailable', err); }
    }, 0);
  }
  _wavBlob(chans, sr, len){
    const ch = chans.length, bytes = 44 + len * ch * 2;
    const ab = new ArrayBuffer(bytes), dv = new DataView(ab);
    const ws = (o,s) => { for(let i=0;i<s.length;i++) dv.setUint8(o+i, s.charCodeAt(i)); };
    ws(0,'RIFF'); dv.setUint32(4, bytes-8, true); ws(8,'WAVE'); ws(12,'fmt ');
    dv.setUint32(16,16,true); dv.setUint16(20,1,true); dv.setUint16(22,ch,true);
    dv.setUint32(24,sr,true); dv.setUint32(28,sr*ch*2,true); dv.setUint16(32,ch*2,true); dv.setUint16(34,16,true);
    ws(36,'data'); dv.setUint32(40, len*ch*2, true);
    let o = 44;
    for(let i=0;i<len;i++) for(let c=0;c<ch;c++){ const v = Math.max(-1, Math.min(1, chans[c][i])); dv.setInt16(o, v < 0 ? v*0x8000 : v*0x7FFF, true); o += 2; }
    return new Blob([ab], { type: 'audio/wav' });
  }
  _loadLame(){
    try { if(!lamejs.Mp3Encoder) lamejs(); return Promise.resolve(); } catch(err){}
    if(window.lamejs) return Promise.resolve();
    if(this._lameP) return this._lameP;
    this._lameP = new Promise((res, rej) => {
      const sc = document.createElement('script');
      sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/lamejs/1.2.1/lame.min.js';
      sc.onload = res; sc.onerror = () => { this._lameP = null; rej(new Error('lame load failed')); };
      document.head.appendChild(sc);
    });
    return this._lameP;
  }
  _mp3Blob(chans, sr, len){
    const enc = new lamejs.Mp3Encoder(chans.length, sr, 192);
    const toI16 = (f) => { const a = new Int16Array(f.length); for(let i=0;i<f.length;i++){ const v = Math.max(-1, Math.min(1, f[i])); a[i] = v < 0 ? v*0x8000 : v*0x7FFF; } return a; };
    const L = toI16(chans[0]), R = chans.length > 1 ? toI16(chans[1]) : null;
    const parts = [], BS = 1152;
    for(let i=0;i<len;i+=BS){
      const b = R ? enc.encodeBuffer(L.subarray(i,i+BS), R.subarray(i,i+BS)) : enc.encodeBuffer(L.subarray(i,i+BS));
      if(b.length) parts.push(b);
    }
    const fin = enc.flush(); if(fin.length) parts.push(fin);
    return new Blob(parts, { type: 'audio/mpeg' });
  }
  // one card's audio as bytes (mp3 or wav), cut sample-exact from the decoded song
  async _cardAudio(s, fmt, buf, hd){
    const sr = buf.sampleRate;
    const a = Math.max(0, Math.floor((s.start - ((hd && hd.head) || 0)) * sr)), b = Math.min(buf.length, Math.ceil((s.end + ((hd && hd.tail) || 0)) * sr));
    if(b - a < 8) return null;
    const nch = Math.min(2, buf.numberOfChannels);
    const chans = []; for(let c=0;c<nch;c++) chans.push(buf.getChannelData(c).slice(a, b));
    let blob = null;
    if(fmt === 'mp3'){ try { await this._loadLame(); blob = this._mp3Blob(chans, sr, b - a); } catch(err){ blob = null; } }
    if(!blob){ blob = this._wavBlob(chans, sr, b - a); fmt = 'wav'; }
    return { data: new Uint8Array(await blob.arrayBuffer()), ext: fmt };
  }
  _cardFileBase(s){
    const num = this.sectionsSorted().findIndex(x => x.id === s.id) + 1;
    return (String(num).padStart(3,'0') + ' ' + (s.title || s.kind || 'card')).replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-');
  }
  // download cards' audio as ONE .zip (the published page can't hand out .mp3/.wav files directly)
  async _downloadCards(cards, fmt){
    if(this._dlBusy) return; this._dlBusy = true;
    try {
      const buf = await this._decodedAudio(); if(!buf) return;
      this.setState({ measureWarn: '⬇ Preparing ' + cards.length + ' file' + (cards.length === 1 ? '' : 's') + '…' });
      const files = [], fps = this._fps(), hf = this._handles(), gen = {};
      for(const s of [...cards].sort((x,y) => x.start - y.start)){
        // slice includes the card's handles / lip-sync lead-in (Tab 4 settings)
        const h = hf[s.id] || { headFrames: 0, tailFrames: 0 }, hd = { head: round3(h.headFrames / fps), tail: round3(h.tailFrames / fps) };
        const r = await this._cardAudio(s, fmt, buf, hd); if(!r) continue;
        files.push({ name: this._cardFileBase(s) + '.' + r.ext, data: r.data });
        gen[s.id] = hd;
      }
      // remember the handles so Phase 3 can trim the generated clip back to the shot
      if(Object.keys(gen).length) this.updateProject(p => ({ ...p, sections: p.sections.map(x => gen[x.id] ? { ...x, genHead: gen[x.id].head, genTail: gen[x.id].tail } : x) }));
      if(!files.length){ alert('Those cards are too short to export.'); return; }
      const song = ((this.state.project.meta.song || 'track')).replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-') || 'track';
      const name = files.length === 1 ? files[0].name.replace(/\.(mp3|wav)$/, '') : song + '-' + files.length + '-cards-' + fmt;
      const r = await this._saveFile(name + '.zip', makeZip(files));
      if(r === 'saved') this.setState({ measureWarn: '⬇ Saved ' + files.length + ' ' + fmt.toUpperCase() + ' file' + (files.length === 1 ? '' : 's') + ' in ' + name + '.zip' });
    } finally { this._dlBusy = false; }
  }
  onDownloadCard = async (e) => {
    const id = e.currentTarget.dataset.id, fmt = e.currentTarget.dataset.fmt;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    this.logEvent('download_card_' + fmt);
    await this._downloadCards([s], fmt);
  }
  // ⬇ in the shot card pane: checked cards (or every card in the open list) → pick mp3 / wav
  onOpenBulkDl = () => {
    const vis = (this.state.project.sections || []).filter(s => !s.undated && this._inView(s));
    const chk = vis.filter(s => (this.state.checked||{})[s.id]);
    const cards = chk.length ? chk : vis;
    if(!cards.length){ alert('No shot cards to download yet.'); return; }
    this.setState({ bulkDl: { ids: cards.map(s => s.id), checked: chk.length > 0 } });
  }
  onBulkDlGo = (e) => {
    const fmt = e.currentTarget.dataset.fmt, b = this.state.bulkDl; if(!b) return;
    this.setState({ bulkDl: null });
    const cards = this.state.project.sections.filter(s => b.ids.includes(s.id));
    this.logEvent('download_bulk_' + fmt);
    this._downloadCards(cards, fmt);
  }
  onBulkDlCancel = () => this.setState({ bulkDl: null });
  // export any time range as mp3/wav (shared by shot cards and lyrical sections)
  async _downloadRange(start, end, fmt, name){
    const buf = await this._decodedAudio(); if(!buf) return;
    if(this._dlBusy) return; this._dlBusy = true;
    try {
      const r = await this._cardAudio({ start, end }, fmt, buf);
      if(!r){ alert('This section is too short to export.'); return; }
      const base = ((this.state.project.meta.song || 'track') + ' ' + (name || 'section')).replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-');
      await this._saveFile(base + '.zip', makeZip([{ name: base + '.' + r.ext, data: r.data }]));
    } finally { this._dlBusy = false; }
  }
  // ⧉ copy a card — paste it by LONG-HOLDING a + sign between cards
  onCopyCard = (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    this.logEvent('copy_card');
    this._copiedCard = { kind: s.kind, title: s.title, type: s.type, label: s.label, color: s.color, lyrics: s.lyrics, moodNotes: s.moodNotes, lane: s.lane, dur: Math.max(0.1, s.end - s.start) };
    this.setState({ copiedCardId: id });
  }
  onPlusDown = (e) => {
    const after = e.currentTarget.dataset.after, before = e.currentTarget.dataset.before;
    clearTimeout(this._plusHoldT);
    this._plusPasted = false;
    if(!this._copiedCard) return;
    this._plusHoldT = setTimeout(() => {
      this._plusPasted = true; // consume the upcoming click
      const p = this.state.project;
      const a = p.sections.find(x => x.id === after), b = before === '__end' ? { id: '__end', start: p.duration || 0 } : p.sections.find(x => x.id === before);
      if(!a || !b) return;
      const gap = b.start - a.end; if(gap <= 0.01) return;
      // abort if anything already sits in this gap (stale click / double fire)
      if(p.sections.some(x => x.id !== a.id && x.id !== b.id && x.start < b.start - 0.01 && x.end > a.end + 0.01)) return;
      this._lastPlusT = performance.now();
      const c = this._copiedCard;
      const dur = Math.min(c.dur, gap);
      const sec = { id: uid(), kind: c.kind, title: c.title, type: c.type, label: c.label, start: round3(a.end), end: round3(a.end + dur), color: c.color, lyrics: c.lyrics, moodNotes: c.moodNotes, lane: c.lane, locked: false, pending: false };
      this.logEvent('paste_card');
      this.updateProject(pr => ({ ...pr, sections: [...pr.sections, sec].sort((x,y)=>x.start-y.start) }), () => this._jumpToCardId(sec.id));
    }, 550);
    const up = () => { clearTimeout(this._plusHoldT); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointerup', up);
  }
  onJumpToAdd = (e) => {
    if(this._plusPasted){ this._plusPasted = false; return; } // long-hold paste already handled
    // debounce: a double-click (or a click racing a re-render) must not insert twice
    const now = performance.now();
    if(this._lastPlusT && now - this._lastPlusT < 500) return;
    this._lastPlusT = now;
    this.logEvent('plus_insert_card');
    const after = e.currentTarget.dataset.after, before = e.currentTarget.dataset.before;
    const p = this.state.project;
    const a = p.sections.find(x => x.id === after), b = before === '__end' ? { id: '__end', start: p.duration || 0 } : p.sections.find(x => x.id === before);
    // abort if a card already landed in this gap (stale + from before a re-render)
    if(a && b && p.sections.some(x => x.id !== a.id && x.id !== b.id && x.start < b.start - 0.01 && x.end > a.end + 0.01)) return;
    if(a && b && b.start - a.end > 0.01){
      // spawn IN PLACE (sorted between its neighbours, right where the + lives)
      const id = this.spawnCard(round3(a.end), round3(b.start), 'Undesignated', { pending: false });
      setTimeout(() => this._jumpToCardId(id), 120);
      return;
    }
    // no gap between the neighbours — fall back to the Add section box, pre-filled
    if(a) this.setState({ quickAddText: fmtClock(a.end) + ' - ' + (b ? fmtClock(b.start) : '') });
    const el = this.quickAddRef && this.quickAddRef.current;
    if(el){
      const r = el.getBoundingClientRect();
      window.scrollBy({ top: r.top - 140, behavior: 'smooth' });
      setTimeout(() => el.focus(), 300);
    }
  }
  // dot on a card → jump back to the waveform: scroll it into view, centre on the
  // section and arm its span (marker at start, SPACE plays to the closing barrier)
  onJumpToWave = (e) => {
    const id = e.currentTarget.dataset.id;
    const s = this.state.project.sections.find(x => x.id === id);
    if(!s || s.undated) return;
    const gap = s.kind === 'Gap' || s.kind === 'Instrumental Gap';
    const tab = gap ? 4 : 3, step = gap ? 1 : (s.kind === 'Lyrical' ? 1 : s.kind === 'Special' ? 3 : 4);
    const kind = s.kind === 'Special' ? 'Special' : 'Lyrical';
    this._focusSpan(s.start, s.end, st => ({ view: 'timeline', wfStep: tab, subStepT: { ...(st.subStepT||{}), [tab]: step }, activePane: 'cards',
      ...(tab === 3 && step < 4 ? { waveKind: kind, newSectionKind: kind, ...(st.cardMode ? { cardMode: kind } : {}) } : {}) }), id);
  }
  // flash a set of cards so an action visibly registered
  _flashCards(ids){
    const m = {}; (ids||[]).forEach(i => { m[i] = true; });
    this.setState({ flashIds: m });
    clearTimeout(this._flashIdsT); this._flashIdsT = setTimeout(() => this.setState({ flashIds: null }), 1500);
  }
  // scroll a card's list row into view + flash it
  _jumpToCardId(id, attempt){
    if(this._ensureCardsTab(() => this._jumpToCardId(id))) return;
    // slide the pane over to the shot cards if we're showing macro-sections
    if(this.state.activePane !== 'cards'){ this.setState({ activePane: 'cards' }, () => setTimeout(() => this._jumpToCardId(id), 340)); return; }
    const row = document.querySelector('[data-cardrow="' + id + '"]');
    if(!row){ if((attempt||0) < 5) setTimeout(() => this._jumpToCardId(id, (attempt||0)+1), 150); return; }
    const r = row.getBoundingClientRect();
    // only scroll if the card is actually OUT of view — a plus-spawned card sits right
    // where the + was, so it just flashes without yanking the page anywhere
    // the card list only scrolls itself when it actually has its own scrollbar; otherwise
    // scroll the PAGE to the row (measuring the whole list would land on its top edge)
    const listEl = row.closest('[data-cardlist]');
    const list = (listEl && listEl.scrollHeight > listEl.clientHeight + 4) ? listEl : null;
    if(list){
      const lr = list.getBoundingClientRect();
      if(r.top < lr.top + 10 || r.bottom > lr.bottom - 10) list.scrollTo({ top: list.scrollTop + (r.top - lr.top) - 60, behavior: 'smooth' });
      const vr = list.getBoundingClientRect();
      if(vr.top < 90 || vr.bottom > window.innerHeight - 30) window.scrollTo({ top: window.scrollY + vr.top - 110, behavior: 'smooth' });
    } else if(r.top < 90 || r.bottom > window.innerHeight - 30){
      window.scrollTo({ top: window.scrollY + r.top - 120, behavior: 'smooth' });
    }
    this.setState({ flashCardId: id });
    clearTimeout(this._flashT); this._flashT = setTimeout(() => this.setState({ flashCardId: null }), 1400);
  }
  // click open space on a card's title bar → select it (barriers pop to the front);
  // click again to deselect. The zoom-10 Delete button removes the selected section.
  onSelectCardBar = (e) => {
    if(this.state.zoom < 10 && (this.state.wfStep || 1) !== 3) return; // selection at max zoom — any zoom on the Shot Cards tab
    if(e.target && e.target.dataset && e.target.dataset.edge) return; // edge drags don't select
    const id = e.currentTarget.dataset.id;
    this.setState(s => ({ selectedCardId: s.selectedCardId === id ? null : id }));
  }
  onUnlockSelected = () => {
    const id = this.state.selectedCardId;
    if(!id){ alert('Click a section\u2019s title bar on the waveform to select it first.'); return; }
    this.logEvent('unlock_selected_section');
    this.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === id ? { ...x, locked: !x.locked } : x) }));
  }
  onDeleteSelected = async () => {
    const id = this.state.selectedCardId;
    if(!id){ alert('Click a section\u2019s title bar on the waveform to select it first.'); return; }
    const s = this.state.project.sections.find(x => x.id === id); if(!s){ this.setState({ selectedCardId: null }); return; }
    if(!await this._ask('Delete section "' + (s.title || s.kind) + '" (' + fmtClock(s.start) + ' \u2013 ' + fmtClock(s.end) + ') entirely?')) return;
    this.logEvent('delete_selected_section');
    this.updateProject(p => ({ ...p, sections: p.sections.filter(x => x.id !== id), cardMerges: (p.cardMerges||[]).filter(k => k.indexOf(id) < 0) }));
    this.setState({ selectedCardId: null });
  }
  // clickable dot under a waveform card → scroll its list row into view + flash it
  onJumpToCard = (e) => {
    const id = e.currentTarget.dataset.id;
    this.setState({ selectedCardId: id });
    if(this._ensureCardsTab(() => this._jumpToCardId(id))) return;
    if(this.state.activePane !== 'cards'){ this.setState({ activePane: 'cards' }, () => setTimeout(() => this._jumpToCardId(id), 340)); return; }
    if(!document.querySelector('[data-cardrow="' + id + '"]')){ const s = this.state.project.sections.find(x => x.id === id); if(s) this.seek(s.start); return; }
    this._jumpToCardId(id); // scrolls the card panel's own scrollbar (and the page if needed)
  }
  onAddSection = () => {
    const dur = this.state.project.duration || 0;
    const t = this.state.currentTime || 0;
    const afterLast = this.sectionsSorted().reduce((m,s)=>Math.max(m, s.end), 0);
    const start = (t > 0.05 && t < dur - 0.5) ? t : Math.min(afterLast, Math.max(0, (dur||8) - 8));
    const end = Math.min(dur || start + 8, start + 8);
    this.spawnCard(round3(start), round3(end), 'Undesignated', { pending: true });
  }
  // Fill Instrumental Gaps (Phase 3): capture every uncovered span as unlocked gap cards
  onFillInstrumental = () => {
    this.logEvent('fill_instrumental_gaps');
    const dur = this.state.project.duration;
    if(!dur){ alert('Load audio or set a song length first ("Plan without audio").'); return; }
    const ivs = this.state.project.sections.map(s => [Math.max(0,s.start), Math.min(dur,s.end)]).filter(([a,b]) => b > a).sort((x,y)=>x[0]-y[0]);
    const gaps = []; let cursor = 0;
    for(const [a,b] of ivs){ if(a - cursor > 0.5) gaps.push([cursor, a]); cursor = Math.max(cursor, b); }
    if(dur - cursor > 0.5) gaps.push([cursor, dur]);
    if(!gaps.length){ alert('No gaps found — your section cards already cover the whole track.'); return; }
    const meta = KIND_META['Gap'];
    // one solid card per gap, no matter how large — it can't LOCK until sliced
    // down near the average section size (guard lives in onToggleLock)
    const newSecs = gaps.map(([a,b],i) => ({ id: uid(), kind: 'Gap', title: '', type: 'Interlude', label: 'Gap', start: round3(a), end: round3(b), color: meta.color, lyrics: '', moodNotes: '', lane: 'top', locked: false, pending: false }));
    this.updateProject(p => ({ ...p, sections: [...p.sections, ...newSecs].sort((a,b)=>a.start-b.start) }));
  }

  // ---------- split / merge / slice ----------
  onSplitDraft = (e) => { this.splitDraft[e.target.dataset.id] = e.target.value; }
  // J / L cut checkboxes — placeholders for now; Tab 4 (gaps) will act on them
  onToggleCardJ = (e) => { const id = e.currentTarget.dataset.id, on = e.target.checked; this.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === id ? { ...x, jCut: on } : x) })); }
  onToggleCardL = (e) => { const id = e.currentTarget.dataset.id, on = e.target.checked; this.updateProject(p => ({ ...p, sections: p.sections.map(x => x.id === id ? { ...x, lCut: on } : x) })); }
  // J/L cut: releasing a card's edge past its macro-section boundary. When toggled ON,
  // the enclosing macro-section stretches to keep covering the card's new extent.
  onToggleJL = (e) => {
    const id = e.currentTarget.dataset.id, on = e.target.checked;
    this.updateProject(p => {
      const s = p.sections.find(x => x.id === id); if(!s) return p;
      let macro = p.macro;
      if(on){
        macro = (p.macro||[]).map(m => {
          if(s.start >= m.start - 0.06 && s.end <= m.end + 0.06)
            return { ...m, start: Math.min(m.start, s.start), end: Math.max(m.end, s.end) };
          return m;
        });
      }
      return { ...p, sections: p.sections.map(x => x.id === id ? { ...x, jlCut: on } : x), macro };
    });
  }
  // advisory J/L-cut check: runs the engine across the card sequence, flags where shot
  // boundaries misalign with the musical phrase, and offers the expert-guided fix as a
  // DECISION (never auto-edits timing — the user adjusts boundaries manually).
  onCheckJL = async () => {
    const eng = await this._loadEngine();
    if(!eng){ alert('Analysis engine unavailable.'); return; }
    const secs = this.sectionsSorted();
    if(secs.length < 2){ alert('Add at least two shot cards first.'); return; }
    const genreId = this._engineGenreId();
    let recs;
    try { recs = eng.recommendJLCuts(secs.map(s => this._engineSlice(s)), genreId, 24); }
    catch(err){ alert('Could not run J/L analysis: ' + (err.message||err)); return; }
    const flagged = recs.map((r, i) => ({ r, i })).filter(o => o.r.cut_type === 'j_cut' || o.r.cut_type === 'l_cut');
    if(!flagged.length){ alert('✓ Edit check: every shot boundary lands cleanly on the musical phrase — hard cuts are safe. An editor would approve.'); return; }
    const g = eng.getGenreInfo ? eng.getGenreInfo(genreId) : { name: genreId };
    const lines = flagged.slice(0, 8).map(o => {
      const r = o.r, a = secs[o.i], b = secs[o.i+1];
      const cut = r.cut_type === 'j_cut' ? 'J-cut (audio of the NEXT shot leads in early)' : 'L-cut (audio of THIS shot carries over)';
      return `• ${fmtClock(a.end)} — ${(a.title||a.kind)} → ${(b?(b.title||b.kind):'')}\n   ${cut}, ~${r.offset_frames[0]}–${r.offset_frames[1]} frames. ${r.logic}`;
    }).join('\n\n');
    const more = flagged.length > 8 ? `\n\n…and ${flagged.length - 8} more.` : '';
    const msg = `⚠ Macro / shot alignment — ${g.name || genreId}\n\n${flagged.length} boundary(ies) fall between musical phrases. A pro editor would soften these with split (J/L) cuts so the video doesn't feel mechanically chopped:\n\n${lines}${more}\n\nApply the suggested J/L flags to these cards now?\n(OK = flag them so you can adjust each boundary manually · Cancel = leave as-is)`;
    if(await this._ask(msg)){
      const ids = flagged.map(o => secs[o.i].id);
      this.updateProject(p => ({ ...p, sections: p.sections.map(s => ids.includes(s.id) ? { ...s, jlCut: true, jlSuggested: true } : s) }));
    }
  }
  onSliceDraft = (e) => { this.sliceDraft[e.target.dataset.id] = e.target.value; }
  // The song is mapped in MILLISECONDS from Beat 1: division k begins at
  // originMs + k * stepMs. Cuts land on those absolute positions, never on an
  // offset measured from the card's own start — that is what kept splits off-grid.
  _gridMs(divId){
    const p = this.state.project;
    const secs = this._divSeconds(divId);
    if(!secs || secs <= 0) return null;
    return { originMs: Math.round((p.beatOffset || 0) * 1000), stepMs: secs * 1000 };
  }
  onSplitSection = (e) => {
    const id = e.currentTarget.dataset.id;
    const sec = this.state.project.sections.find(x => x.id === id); if(!sec) return;
    if(sec.locked){ alert('This card is locked \u2014 unlock it before splitting.'); return; }
    const mode = (this.state.splitMode || {})[id] || 'len';
    const raw = String(this.splitDraft[id] || '').trim();
    if(!raw){ this.setState({ measureWarn: mode === 'len' ? '\u26a0 Type how long the first part should be (e.g. 00:01:500) — the card splits that far in.' : '\u26a0 Type the song time to split at (between ' + fmtClock(sec.start) + ' and ' + fmtClock(sec.end) + ').' }); return; }
    let t = parseClock(raw);
    if(isNaN(t)){ this.setState({ measureWarn: '\u26a0 That isn\u2019t a time — type digits like 00:01:500.' }); return; }
    if(mode === 'len'){
      if(!(t > 0 && t < sec.end - sec.start)){ this.setState({ measureWarn: '\u26a0 The length must be shorter than this card (' + fmtMs(sec.end - sec.start) + ').' }); return; }
      t = sec.start + t;
    }
    t = round3(t);
    if(!(t > sec.start + 0.03 && t < sec.end - 0.03)){ this.setState({ measureWarn: '\u26a0 That song time isn\u2019t inside this card (' + fmtClock(sec.start) + ' \u2192 ' + fmtClock(sec.end) + ').' }); return; }
    if(t - sec.start < 0.5 || sec.end - t < 0.5){ this.setState({ measureWarn: '\u26a0 That split would leave a piece under half a second \u2014 pick a time at least 0.5 s from both ends.' }); return; }
    // each half keeps the words that fall in its own time (spread evenly across the card)
    const cw = this._cardWords(sec), nW = cw.flat.length, spanW = Math.max(0.001, sec.end - sec.start);
    const its = cw.flat.map((x, k) => ({ ...x, src: sec.id, t: sec.start + (k + 0.5) * spanW / nW, idx: cw.base0 != null ? cw.base0 + k : null }));
    const wA = nW ? this._wordsCard(its.filter(x => x.t < t)) : { lyrics: sec.lyrics || '', w0: sec.w0, w1: sec.w1 };
    const wB = nW ? this._wordsCard(its.filter(x => x.t >= t)) : { lyrics: '', w0: null, w1: null };
    const hbS = this._homeBr(sec, sanitizeMacro(this.state.project.macro || []));
    const phS = (sec.sliceHome && (sec.start + sec.end) / 2 >= sec.sliceHome.start - 0.05 && (sec.start + sec.end) / 2 <= sec.sliceHome.end + 0.05) ? sec.sliceHome : null;
    const homeS = { br: hbS ? hbS.id : null, start: phS ? phS.start : round3(sec.start), end: phS ? phS.end : round3(sec.end) };
    const a = { ...sec, end: t, pending: false, timeSet: true, sliceHome: homeS, ...wA };
    const b = { ...sec, id: uid(), start: t, locked: false, pending: false, timeSet: true, sliceHome: homeS, ...wB, jCut: false, lCut: false };
    this.updateProject(p => ({ ...p, sections: p.sections.flatMap(x => x.id === id ? [a, b] : [x]).sort((q,r)=>q.start-r.start) }), () => { this._draw(); this._flashCards([a.id, b.id]); });
    this.splitDraft[id] = ''; { const el = document.querySelector('input[data-split][data-id="' + id + '"]'); if(el) el.value = ''; }
  }
  onSplitMode = (e) => { const id = e.currentTarget.dataset.id, md = e.currentTarget.dataset.m; this.splitDraft[id] = ''; const el = document.querySelector('input[data-split][data-id="' + id + '"]'); if(el) el.value = ''; this.setState(st => ({ splitMode: { ...st.splitMode, [id]: md } })); }
  onSplitKey = (e) => { if(e.key === 'Enter'){ e.preventDefault(); this.onSplitSection(e); } }
  // A card's words in sung order (li = the lyric line each sits on), plus where its first
  // word sits in the song's word stream when the text reads straight through the sheet
  // (base0, else null). Text that only repeats / reorders the card's own anchored words
  // (leftovers from merging pieces) is rebuilt from the lyric sheet, in sung order.
  _cardWords(sec){
    let flat = [];
    String((sec && sec.lyrics) || '').split(/\r?\n/).forEach((ln, li) =>
      ln.trim().split(/\s+/).filter(Boolean).forEach(w => flat.push({ w, li })));
    const normW = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9']+/gi, '');
    const byIdx = {}, lineOfIdx = {};
    try { this.mappingWordModel().lines.forEach((l, li) => l.words.forEach(w => { byIdx[w.idx] = w; lineOfIdx[w.idx] = li; })); } catch(err){}
    const readsAt = (b0, toks) => {
      if(b0 == null || b0 < 0 || !toks.length) return false;
      for(let k=0;k<toks.length;k++){ const w = byIdx[b0 + k]; if(!w || normW(w.text) !== normW(toks[k].w)) return false; }
      return true;
    };
    let base0 = null, fromSheet = false;
    if(flat.length){
      if(readsAt(sec.w0, flat)) base0 = sec.w0;
      else { try { const an = this._anchorsFromLyrics(sec.lyrics, sec); if(an && readsAt(an.w0, flat)) base0 = an.w0; } catch(err){} }
    }
    if(base0 == null && flat.length && sec.w0 != null && sec.w1 != null && sec.w1 >= sec.w0){
      const span = []; for(let k=sec.w0;k<=sec.w1;k++){ if(byIdx[k]) span.push(byIdx[k]); }
      if(span.length === sec.w1 - sec.w0 + 1){
        const spanSet = new Set(span.map(w => normW(w.text)));
        const txtSet = new Set(flat.map(x => normW(x.w)));
        const foreign = flat.some(x => normW(x.w) && !spanSet.has(normW(x.w)));
        const covers = span.every(w => !normW(w.text) || txtSet.has(normW(w.text)));
        if(!foreign && covers && flat.length >= span.length){
          flat = span.map(w => ({ w: w.text, li: lineOfIdx[w.idx] }));
          base0 = sec.w0; fromSheet = true;
        }
      }
    }
    return { flat, base0, fromSheet };
  }
  // words → lyric text, a new line wherever the source line changes
  _wordsText(list){
    const out = []; let key = null;
    for(const x of (list || [])){ const k = (x.src || '') + '|' + x.li; if(k !== key){ out.push([]); key = k; } out[out.length-1].push(x.w); }
    return out.map(ws => ws.join(' ')).join('\n');
  }
  // lyrics + word anchors for a run of words gathered from one or more cards
  _wordsCard(list){
    const ws = [...(list || [])].sort((a,b) => a.t - b.t);
    if(!ws.length) return { lyrics: '', w0: null, w1: null };
    let ok = ws.every(x => x.idx != null);
    for(let i=1;ok && i<ws.length;i++) if(ws[i].idx !== ws[i-1].idx + 1) ok = false;
    return { lyrics: this._wordsText(ws), w0: ok ? ws[0].idx : null, w1: ok ? ws[ws.length-1].idx : null };
  }
  // slice a card into N equal-length cards. Count parses "1/8", "30%", or "4".
  // The card's lyrics are divided EVENLY BY WORD COUNT across the slices, in sung order.
  // A cut that lands within a word or so of a line break snaps onto the line break, so
  // pieces read as whole phrases instead of stray words. Every slice is anchored to its
  // own words, so realign / the lyric editor treat the pieces as separate cards.
  onSliceSection = (e) => {
    const id = e.currentTarget.dataset.id;
    { const s0 = this.state.project.sections.find(x => x.id === id); if(s0 && s0.locked){ alert('This card is locked — unlock it before slicing.'); return; } }
    const count = parseSliceCount(this.sliceDraft[id] ?? '4');
    const sec = this.state.project.sections.find(s => s.id === id); if(!sec) return;
    if(count < 2){ alert('Enter how many pieces to cut into — a number (4), a fraction (1/8 = 8), or a percentage (30% = 3).'); return; }
    const total = sec.end - sec.start;
    const step = total / count;
    if(step < 0.5){ this.setState({ measureWarn: '\u26a0 ' + count + ' slices would be under half a second each \u2014 use fewer slices (this card fits at most ' + Math.max(1, Math.floor(total / 0.5)) + ').' }); return; }
    const { flat, base0, fromSheet } = this._cardWords(sec);
    const n = flat.length;
    const per = Math.floor(n / count), extra = n % count;
    // even cut points (leftover words go to the first slices)…
    const cuts = []; { let c = 0; for(let i=0;i<count-1;i++){ c += per + (i < extra ? 1 : 0); cuts.push(c); } }
    // …nudged onto a nearby line break so slices start/end on whole lines
    if(n >= count){
      const lineBreak = (k) => k > 0 && k < n && flat[k].li !== flat[k-1].li;
      const tol = Math.max(1, Math.round(per * 0.25));
      for(let i=0;i<cuts.length;i++){
        const lo = i === 0 ? 1 : cuts[i-1] + 1;
        const hi = (i === cuts.length - 1 ? n : cuts[i+1]) - 1;
        let best = null;
        for(let d=0; d<=tol && best == null; d++){
          for(const k of [cuts[i] - d, cuts[i] + d]){ if(k >= lo && k <= hi && lineBreak(k)){ best = k; break; } }
        }
        if(best != null) cuts[i] = best;
      }
    }
    const ranges = []; { let a = 0; for(let i=0;i<count;i++){ const b = i < count - 1 ? cuts[i] : n; ranges.push([a, b - 1]); a = b; } }
    const textOf = (r) => this._wordsText(flat.slice(r[0], r[1] + 1));
    // --- home section: every slice stays filed under the parent's macro bracket while
    // it sits inside the parent's footprint (re-slicing a slice keeps the original one)
    const hb = this._homeBr(sec, sanitizeMacro(this.state.project.macro || []));
    const ph = (sec.sliceHome && (sec.start + sec.end) / 2 >= sec.sliceHome.start - 0.05 && (sec.start + sec.end) / 2 <= sec.sliceHome.end + 0.05) ? sec.sliceHome : null;
    const sliceHome = { br: hb ? hb.id : null, start: ph ? ph.start : round3(sec.start), end: ph ? ph.end : round3(sec.end) };
    // children inherit the parent's classification — splitting a Lyrical card yields
    // Lyrical cards, not Undesignated ones
    const slices = [];
    // slice edges: at the gap between the words when word-level timing is loaded, else even
    let edges = null;
    if(base0 != null && this._alignment && ranges.every(r => r[1] >= r[0])){
      const ed = [sec.start];
      for(let i=0;i<count-1;i++){
        const A = this._alignedSpan(base0 + ranges[i][1], base0 + ranges[i][1]), B = this._alignedSpan(base0 + ranges[i+1][0], base0 + ranges[i+1][0]);
        if(!A || !B){ ed.length = 0; break; }
        ed.push(round3((A.end + B.start) / 2));
      }
      if(ed.length === count){ ed.push(sec.end); if(ed.every((x, i) => i === 0 || x - ed[i-1] >= 0.5)) edges = ed; }
    }
    for(let i=0;i<count;i++){
      const a = edges ? edges[i] : sec.start + step*i, b = edges ? edges[i+1] : ((i===count-1) ? sec.end : sec.start + step*(i+1));
      const r = ranges[i], has = r[1] >= r[0];
      slices.push({ ...sec, id: i === 0 ? sec.id : uid(), start: round3(a), end: round3(b),
        lyrics: has ? textOf(r) : '',
        w0: has && base0 != null ? base0 + r[0] : null,
        w1: has && base0 != null ? base0 + r[1] : null,
        sliceHome, timeSet: true, locked: false, pending: false });
    }
    this.updateProject(p => ({ ...p, sections: p.sections.flatMap(s => s.id === id ? slices : [s]).sort((a,b)=>a.start-b.start) }),
      () => { this._draw(); this._flashCards(slices.map(x => x.id));
        if(n) this.setState({ measureWarn: 'Sliced into ' + count + ' cards · ' + n + ' word' + (n === 1 ? '' : 's') + ' split ' +
          ranges.map(r => Math.max(0, r[1] - r[0] + 1)).join(' / ') +
          (fromSheet ? ' · lyrics re-read from your lyric sheet (the card’s text had repeated / out-of-order words)' : '') +
          (hb ? ' · all kept in ' + (hb.label || hb.type || 'their section') : '') + '.' }); });
  }

  // ---------- Advanced split / slice popup ----------
  onAdvOpen = (e) => {
    const id = e.currentTarget.dataset.id; const sec = this.state.project.sections.find(x => x.id === id); if(!sec) return;
    if(sec.locked){ this._notice('This card is locked — unlock it before splitting.'); return; }
    this.setState({ adv: { id, mode: 'split', split: [{ kind: 'Lyrical', a: '', b: '' }], slice: [{ kind: 'Lyrical', a: '', b: '' }] } });
  }
  onAdvClose = () => this.setState({ adv: null })
  onAdvMode = (e) => { const m = e.currentTarget.dataset.m; this.setState(st => ({ adv: st.adv ? { ...st.adv, mode: m } : st.adv })); }
  onAdvField = (e) => {
    const t = e.target, i = +t.dataset.i, f = t.dataset.f, v = t.value;
    this.setState(st => { if(!st.adv) return null; const k = st.adv.mode, rows = st.adv[k].map((r, j) => j === i ? { ...r, [f]: v } : r); return { adv: { ...st.adv, [k]: rows } }; });
  }
  onAdvAdd = () => this.setState(st => { if(!st.adv) return null; const k = st.adv.mode, rows = st.adv[k]; const last = rows[rows.length - 1]; return { adv: { ...st.adv, [k]: [...rows, { kind: last ? last.kind : 'Lyrical', a: '', b: '' }] } }; })
  onAdvDel = (e) => { const i = +e.currentTarget.dataset.i; this.setState(st => { if(!st.adv) return null; const k = st.adv.mode, rows = st.adv[k].filter((_, j) => j !== i); return { adv: { ...st.adv, [k]: rows.length ? rows : [{ kind: 'Lyrical', a: '', b: '' }] } }; }); }
  // works out every entry in order, each starting where the last one ended (the card's untouched audio)
  _advCalc(){
    const adv = this.state.adv; if(!adv) return null;
    const sec = this.state.project.sections.find(x => x.id === adv.id); if(!sec) return null;
    const mode = adv.mode, rows = adv[mode], MIN = 1;
    let cur = sec.start, pieces = [], bad = false; const out = [];
    rows.forEach((r, i) => {
      let info = '', err = '', filled = String(r.a || '').trim() !== '';
      if(mode === 'split'){
        if(filled){
          const t = parseClock(r.a);
          if(isNaN(t)) err = 'Type a time like 00:15:000 or 15';
          else if(t <= cur + 1e-6) err = 'Must come after ' + fmtClock(cur);
          else if(t - cur < MIN - 1e-6) err = 'Under 1 second — pick a time at least 1 s after ' + fmtClock(cur);
          else if(t > sec.end + 1e-6) err = 'Past the end of this card (' + fmtClock(sec.end) + ')';
          else { const a = cur; cur = round3(t); pieces.push({ kind: r.kind, a, b: cur }); info = fmtClock(a) + ' → ' + fmtClock(cur) + ' · ' + fmtMs(cur - a); }
        }
      } else {
        const len = parseClock(r.a), n = parseInt(String(r.b || '').trim(), 10);
        if(filled || String(r.b || '').trim()){
          if(isNaN(len)) err = 'Type the length of each card, e.g. 15';
          else if(len < MIN - 1e-6) err = 'Each card must be at least 1 second';
          else if(!(n >= 1) || String(n) !== String(r.b).trim()) err = 'Type how many cards (a whole number)';
          else if(cur + len * n > sec.end + 1e-6) err = 'Too long — this card only has ' + fmtMs(Math.max(0, round3(sec.end - cur))) + ' of untouched audio left (' + Math.floor(Math.max(0, sec.end - cur) / len) + ' card' + (Math.floor(Math.max(0, sec.end - cur) / len) === 1 ? '' : 's') + ' of that length fit)';
          else { const a = cur; for(let k = 0; k < n; k++){ const x0 = round3(a + len * k), x1 = round3(a + len * (k + 1)); pieces.push({ kind: r.kind, a: x0, b: x1 }); } cur = round3(a + len * n); info = fmtClock(a) + ' - ' + fmtClock(cur) + ' · ' + n + ' card' + (n === 1 ? '' : 's') + ' · ' + fmtMs(len * n) + ' total'; }
        }
      }
      if(err) bad = true;
      out.push({ i, kind: r.kind, a: r.a, b: r.b, info: err || info, err: !!err });
    });
    return { sec, mode, rows: out, pieces, bad, left: round3(sec.end - cur) };
  }
  onAdvCreate = () => {
    const c = this._advCalc(); if(!c) return;
    if(c.bad){ this.setState({ measureWarn: '⚠ Fix the red entries first.' }); return; }
    if(!c.pieces.length){ this.setState({ measureWarn: '⚠ Fill in at least one entry.' }); return; }
    const sec = c.sec, id = sec.id;
    const cw = this._cardWords(sec), nW = cw.flat.length, spanW = Math.max(0.001, sec.end - sec.start);
    const its = cw.flat.map((x, k) => ({ ...x, src: sec.id, t: sec.start + (k + 0.5) * spanW / nW, idx: cw.base0 != null ? cw.base0 + k : null }));
    const wordsIn = (a, b) => nW ? this._wordsCard(its.filter(x => x.t >= a && x.t < b)) : { lyrics: '', w0: null, w1: null };
    const hb = this._homeBr(sec, sanitizeMacro(this.state.project.macro || []));
    const ph = (sec.sliceHome && (sec.start + sec.end) / 2 >= sec.sliceHome.start - 0.05 && (sec.start + sec.end) / 2 <= sec.sliceHome.end + 0.05) ? sec.sliceHome : null;
    const sliceHome = { br: hb ? hb.id : null, start: ph ? ph.start : round3(sec.start), end: ph ? ph.end : round3(sec.end) };
    const made = c.pieces.map(p => ({ ...sec, id: uid(), kind: p.kind, title: '', start: p.a, end: p.b, locked: false, pending: false, timeSet: true, sliceHome,
      jCut: false, lCut: false, jlCut: false, jStart: false, lEnd: false, clipFile: '', clipKind: '', p3segs: [], p3done: false, notes: '', moodNotes: '', ...wordsIn(p.a, p.b) }));
    const cutEnd = c.pieces[c.pieces.length - 1].b;
    const rest = sec.end - cutEnd > 0.03 ? { ...sec, start: cutEnd, timeSet: true, sliceHome, ...wordsIn(cutEnd, sec.end + 1) } : null;
    this.logEvent('advanced_split');
    this.updateProject(p => ({ ...p, sections: p.sections.flatMap(x => x.id === id ? [...made, ...(rest ? [rest] : [])] : [x]).sort((q, r) => q.start - r.start) }),
      () => { this._draw(); this._flashCards(made.map(x => x.id)); this.setState({ adv: null, measureWarn: 'Made ' + made.length + ' card' + (made.length === 1 ? '' : 's') + ' from ' + fmtClock(made[0].start) + ' to ' + fmtClock(cutEnd) + (rest ? ' · the original card keeps ' + fmtClock(rest.start) + ' → ' + fmtClock(rest.end) : ' · the original card was used up') + '.' }); });
  }
  onMergeSection = (e) => {
    const id = e.currentTarget.dataset.id;
    const secs = this.sectionsSorted().filter(s => !s.undated);
    const idx = secs.findIndex(s => s.id === id);
    const sec = secs[idx], next = secs[idx + 1];
    if(!sec) return;
    if(!next){ this.setState({ measureWarn: '⚠ This is the last card — there is no card after it to merge with.' }); return; }
    if(sec.locked || next.locked){ this.setState({ measureWarn: '⚠ Locked cards can’t be merged — unlock ' + (sec.locked && next.locked ? 'both' : (sec.locked ? 'this card' : 'the next card')) + ' first.' }); return; }
    // one card: this card's name + type, spanning both (any gap between them is filled);
    // the next card's words and details are added after this card's
    const merged = { ...sec, end: round3(Math.max(sec.end, next.end)), timeSet: true, sliceHome: null };
    const own = this._cardWords(sec), oth = this._cardWords(next);
    const items = [
      ...own.flat.map((x, k) => ({ ...x, src: sec.id, t: k, idx: own.base0 != null ? own.base0 + k : null })),
      ...oth.flat.map((x, k) => ({ ...x, src: next.id, t: 1e6 + k, idx: oth.base0 != null ? oth.base0 + k : null })) ];
    if(items.length) Object.assign(merged, this._wordsCard(items));
    else merged.lyrics = [sec.lyrics, next.lyrics].filter(Boolean).join('\n');
    const join = (a, b) => [a, b].filter(x => (x || '').trim()).join('\n');
    merged.moodNotes = join(sec.moodNotes, next.moodNotes);
    for(const k of ['shotType', 'movement', 'notes', 'clipFile', 'refs']) if(merged[k] == null || merged[k] === '' ) { if(next[k] != null && next[k] !== '') merged[k] = next[k]; }
    // a card whose duration now runs across a section line is a J/L card
    const brs = this._cardBrs(merged, sanitizeMacro(this.state.project.macro || []));
    merged.jlSpan = brs.length > 1;
    this.logEvent('merge_cards');
    this.updateProject(p => ({ ...p,
      sections: p.sections.filter(s => s.id !== next.id).map(s => s.id === id ? merged : s),
      shots: p.shots.map(sh => sh.sectionId === next.id ? { ...sh, sectionId: id } : sh),
      cardMerges: [],
    }), () => { this._draw(); this._flashCards([id]);
      this.setState({ measureWarn: 'Merged into “' + (merged.title || merged.kind) + '” · ' + fmtClock(merged.start) + ' → ' + fmtClock(merged.end) + ' (' + fmtMs(merged.end - merged.start) + ')' +
        (merged.jlSpan ? ' · crosses ' + brs.map(m => m.label || m.type).join(' → ') + ' — marked as a J/L card' : '') + '.' }); });
  }

  // ---------- auto-slice guide lines ----------
  onSliceTrackLen = (e) => this.setState({ sliceTrackLen: e.target.value });
  onSetMarkerMode = (e) => {
    const mode = e.currentTarget.dataset.mode;
    // preserve a sensible default division per mode
    this.setState({ markerMode: mode, sliceTrackLen: mode === 'time' ? '' : 'bar' });
  }
  // human-readable bar math for a macro-section (hover on its stats chip)
  _macroBarStats(m){
    const bar = this._barSeconds(); if(!bar) return { short: '', full: 'Set BPM + time signature to see bar math' };
    const bars = (m.end - m.start) / bar;
    const n = this._beatsPerBar();
    // exact measure COUNT. A clean span is a whole number of bars; anything more than
    // ~3% of a bar off is a downbeat/length error — show 2 decimals + ⚠ so two nearly
    // equal spans never both read as the same clean integer.
    const near = Math.round(bars);
    // the lead-in / lead-out are the song's edges: never flagged, never blocked from locking
    const off = !isLeadBr(m) && Math.abs(bars - near) > 0.03;
    const short = off ? (bars.toFixed(2) + ' bars') : (near + ' bar' + (near === 1 ? '' : 's'));
    return { short, off, full: off
      ? ('⚠ ' + bars.toFixed(2) + ' bars — not a whole number of measures (start/end off the downbeat)')
      : (near + ' bars · ' + n + '/' + this.state.project.timeSig.split('/')[1]) };
  }
  // Send macro-sections → cards. Cards whose start/stop don't land on a main 8/16-bar
  // phrase boundary get a J/L-cut flag: jStart (front off-phrase) / lEnd (tail off-phrase).
  // ---------- Set lyrical boundaries (independent lyric-group markers) ----------
  onGoLyricBounds = () => {
    if(!this.state.project.duration){ alert('Load the audio first.'); return; }
    if(!this.state.lbMode) alert('You are now setting lyrical boundaries.\n\nSet each start time at the very first utterance of the first word, and each stop time at the very last utterance of the last word, of every section of your song.\n\nDon\'t include ad-libs between sections that aren\'t in the provided lyrics.');
    this.logEvent('lyric_bounds_open');
    this.setState({ lbMode: true, mbMode: false, zoom: 10 }, () => { this._measure(); this._draw();
      const el = this.scrollRef.current; if(el){ const r = el.getBoundingClientRect(); window.scrollTo({ top: Math.max(0, window.scrollY + r.top + r.height/2 - window.innerHeight/2), behavior: 'smooth' }); } });
  }
  // ---------- Begin macro sectioning (same recording flow as lyrical boundaries) ----------
  onGoMacroBounds = () => {
    if(!this.state.project.duration){ alert('Load the audio first.'); return; }
    this.logEvent('macro_bounds_open');
    this.setState({ mbMode: true, lbMode: false, zoom: 10 }, () => { this._measure(); this._draw();
      const el = this.scrollRef.current; if(el){ const r = el.getBoundingClientRect(); window.scrollTo({ top: Math.max(0, window.scrollY + r.top + r.height/2 - window.innerHeight/2), behavior: 'smooth' }); } });
  }
  // Tab 3 · manual vocal / special shot cards: same recording flow as micro & macro
  onGoCardMode = (e) => {
    if(!this.state.project.duration){ alert('Load the audio first.'); return; }
    const kind = e.currentTarget.dataset.kind === 'Special' ? 'Special' : 'Lyrical';
    this.logEvent('card_mode_' + kind);
    this.setState({ cardMode: kind, waveKind: kind, newSectionKind: kind, lbMode: false, mbMode: false, zoom: 10 }, () => { this._measure(); this._draw();
      const el = this.scrollRef.current; if(el){ const r = el.getBoundingClientRect(); window.scrollTo({ top: Math.max(0, window.scrollY + r.top + r.height/2 - window.innerHeight/2), behavior: 'smooth' }); } });
  }
  onDoneCardMode = () => {
    if(this.audio) this.audio.pause();
    this._playUntil = null; this._activeId = null;
    this.setState({ cardMode: null, playing: false, activePlayId: null }, () => { this._measure(); this._draw(); });
  }
  onDoneMacroBounds = () => {
    if(this.audio) this.audio.pause();
    this._playUntil = null; this._activeId = null;
    this.updateProject(p => ({ ...p, macro: [...(p.macro||[])].sort((a,b)=>a.start-b.start) }),
      () => this.setState({ mbMode: false, playing: false, activePlayId: null }, () => { this._measure(); this._draw(); }));
  }
  // one Ctrl/⌘-drag span = one macro-section; named from the lyrical section it covers
  _addMacroSpan(lo, hi){
    const a = this._snapBeat(lo), b = this._snapBeat(hi);
    if(b - a < 0.05) return;
    const g = (typeof this._lyricGroupAt === 'function') ? this._lyricGroupAt(a, b) : null;
    const n = (this.state.project.macro||[]).length + 1;
    const nm = g && g.label ? this._cleanSecName(g.label) : ('Section ' + n);
    const t = (SECTION_TYPES.find(x => nm.toLowerCase().includes(x.type.toLowerCase())) || {}).type || 'Verse';
    const mb = { id: uid(), label: nm, type: t, color: COLOR_BY_TYPE[t] || '#9C90A6', start: a, end: b, locked: false };
    this.logEvent('macro_span');
    this.updateProject(p => ({ ...p, macro: [...this._carveMacroOverlap(p.macro||[], mb), mb].sort((x,y)=>x.start-y.start) }), () => this._draw());
  }
  onExitLyricBounds = () => {
    if(this.audio) this.audio.pause();
    this._playUntil = null;
    const gs = [...(this.state.project.lyricGroups||[])].sort((a,b)=>a.start-b.start);
    if(!gs.length){ alert('Span at least one lyric group first — ctrl/\u2318-drag across the waveform.'); return; }
    const reserved = gs.map((g,i) => ({ i, start: round3(g.start), end: round3(g.end) }));
    this.logEvent('lyric_bounds_confirm');
    this.updateProject(p => ({ ...p, lyricSpans: reserved, lyricBoundsSet: true }),
      () => this.setState({ lbMode: false, playing: false, activePlayId: null, subTab: 'setup', wfStep: 1, subStep: 1,
        measureWarn: 'Confirmed ' + reserved.length + ' lyrical sections. They\u2019re listed under Lyric sectioning \u2014 audition each one, then build shot cards from them.' },
        () => { this._measure(); this._draw(); }));
  }
  // spans → gapless macros. Each lyric group's START is a macro start, running to the
  // NEXT group's start. The LAST lyrical macro ends at its own stop time (the one place
  // a group's stop is used) so the Outro can butt against it. Intro caps the front.
  _macrosFromSpans(spans){
    const p = this.state.project, dur = p.duration || 0;
    const sp = [...spans].sort((a,b)=>a.start-b.start);
    const blocks = this.parseLyrics(p.meta.lyrics||'');
    const macro = [];
    if(sp[0].start > 0.3) macro.push({ id: uid(), type: 'Intro', label: 'Intro', start: 0, end: round3(sp[0].start), color: COLOR_BY_TYPE['Intro'] || '#9C90A6' });
    sp.forEach((s, i) => {
      const next = sp[i+1];
      const end = next ? round3(next.start) : round3(Math.min(dur, s.end));
      const b = blocks[i];
      const type = b && SECTION_TYPES.some(t => t.type.toLowerCase() === String(b.type||'').toLowerCase())
        ? SECTION_TYPES.find(t => t.type.toLowerCase() === String(b.type||'').toLowerCase()).type : 'Verse';
      macro.push({ id: uid(), type, label: b ? (b.label || b.type) : ('Section ' + (i+1)),
        start: round3(s.start), end, color: COLOR_BY_TYPE[type] || '#9C90A6',
        lyrics: b && b.lines ? b.lines.join('\n') : '' });
    });
    const lastEnd = macro.length ? macro[macro.length-1].end : 0;
    if(dur - lastEnd > 0.3) macro.push({ id: uid(), type: 'Outro', label: 'Outro', start: round3(lastEnd), end: round3(dur), color: COLOR_BY_TYPE['Outro'] || '#9C90A6' });
    return macro;
  }
  // lyric-section naming: cross-check the group against the lyric sheet so each card is
  // auto-titled "<Macro name> lyric section", with repeated choruses lettered A/B/C…
  // micro section titles are the lyric sheet's own headers, exactly as written — nothing added
  _lyricSectionNames(){
    return this.parseLyrics(this.state.project.meta.lyrics||'').map(b => b.label || b.type || 'Section');
  }
  onLbZoom = (e) => {
    const z = +e.currentTarget.dataset.z || 1;
    this.setState({ zoom: z }, () => { this._measure(); this._draw(); });
  }
  // ctrl/⌘-drag on the waveform spans a lyric group; plain click seeks
  onLbDown = (e) => {
    const dur = this.state.project.duration; if(!dur) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const at = (cx) => this._snapToBeat(Math.max(0, Math.min(rect.width, cx - rect.left)) / rect.width * dur);
    const t0 = at(e.clientX);
    // plain click seeks and drops the marker — same as the main waveform
    if(!(e.ctrlKey || e.metaKey)){ this.marker = t0; this._clickStart = t0; this.seek(t0); return; }
    e.preventDefault();
    // track the span in a local (setState is async — reading it back on pointerup raced)
    let cur = { a: t0, b: t0 };
    this.setState({ lbDrag: cur });
    const mv = (ev) => { cur = { a: t0, b: at(ev.clientX) }; this.setState({ lbDrag: cur }); };
    const up = () => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      this.setState({ lbDrag: null });
      const a = Math.min(cur.a, cur.b), b = Math.max(cur.a, cur.b);
      if(b - a < 0.12) return;
      this.updateProject(p => ({ ...p, lyricGroups: [...(p.lyricGroups||[]), { id: uid(), start: round3(a), end: round3(b) }].sort((x,y)=>x.start-y.start) }), () => this._draw());
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  // grab a lyrical section by its middle and slide the whole span left/right
  onLyricMoveDown = (e) => {
    e.preventDefault(); e.stopPropagation();
    if(!this.state.lbMode){ this._armNote('lyric'); return; }
    const id = e.currentTarget.dataset.id;
    const dur = this.state.project.duration; if(!dur) return;
    const g0 = (this.state.project.lyricGroups||[]).find(x => x.id === id); if(!g0) return;
    if(g0.locked){ this._flashLyric([id]); return; }
    // a section wedged between two touching neighbours has no room to slide — its
    // boundaries are shared, so re-span it instead of dragging it through them
    const srt = [...(this.state.project.lyricGroups||[])].sort((a,b)=>a.start-b.start);
    const si = srt.findIndex(x => x.id === id);
    const prev = srt[si-1], next = srt[si+1];
    // overlaps are allowed — a section slides anywhere inside the song
    const loB = 0, hiB = dur;
    const inner = this.innerRef && this.innerRef.current;
    const rect = (inner || e.currentTarget.parentElement.parentElement).getBoundingClientRect();
    const span = g0.end - g0.start;
    const x0 = e.clientX;
    const el = e.currentTarget;
    el.style.cursor = 'grabbing';
    const mv = (ev) => {
      const dt = (ev.clientX - x0) / rect.width * dur;
      let s = this._snapToBeat(Math.max(loB, Math.min(hiB - span, g0.start + dt)));
      s = Math.max(loB, Math.min(hiB - span, s));
      this.updateProject(p => ({ ...p, lyricGroups: (p.lyricGroups||[]).map(x =>
        x.id === id ? { ...x, start: round3(s), end: round3(s + span) } : x) }), () => this._draw());
    };
    const up = () => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      el.style.cursor = 'grab';
      this.updateProject(p => ({ ...p, lyricGroups: [...(p.lyricGroups||[])].sort((a,b)=>a.start-b.start) }), () => this._autoRealign());
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }
  onClearLyricGroups = async () => {
    if(this._needChecks('lyrics', 'remove')) return;
    const all = this.state.project.lyricGroups || [];
    const picked = this._checkedIn(all);
    if(picked.length){
      if(!await this._ask('Remove the ' + picked.length + ' checked lyrical section(s)?')) return;
      this.updateProject(p => ({ ...p, lyricGroups: (p.lyricGroups||[]).filter(g => !picked.includes(g.id)) }), () => { this._draw(); this._clearChecks(picked); });
      return;
    }
    if(!all.length) return;
    if(!await this._ask('Remove all ' + all.length + ' lyrical section(s)? (Undo can bring them back.)')) return;
    this.updateProject(p => ({ ...p, lyricGroups: [] }), () => this._draw());
  }
  // ---------- playback speed: 20% per step, 5 steps each way ----------
  _applyRate(){ if(this.audio) this.audio.playbackRate = this.state.playRate || 1; }
  _setRate(r){
    const cl = Math.max(0.32, Math.min(2.49, Math.round(r*1000)/1000));
    this.setState({ playRate: cl }, () => this._applyRate());
  }
  onSpeedDown = () => this._setRate((this.state.playRate || 1) * 0.8);
  onSpeedUp = () => this._setRate((this.state.playRate || 1) * 1.2);
  onSpeedReset = () => this._setRate(1);
  // drag either edge of an existing group to realign it
  _snapBeat(t){
    const p = this.state.project; if(!p.bpm) return round3(t);
    const step = (this._divPattern('16th') || { period: (60 / p.bpm) / 4 }).period;   // the meter's 1/16
    const off = p.beatOffset || 0;
    return round3(Math.max(0, off + Math.round((t - off) / step) * step));
  }
  _addLyricGroup(lo, hi){
    const a = this._snapBeat(lo), b = this._snapBeat(hi);
    if(b - a < 0.05) return;
    this.logEvent('lyric_group_span');
    this.updateProject(p => ({ ...p, lyricGroups: [...(p.lyricGroups||[]), { id: uid(), start: a, end: b }].sort((x,y)=>x.start-y.start) }), () => this._draw());
  }
  _zoomForDiv(div){
    const p = this.state.project, pt = this._divPattern(div), el = this.scrollRef.current;
    if(!pt || !p.duration || !el) return 24;
    const base = el.clientWidth || 800;
    return Math.max(1, Math.round((24 * p.duration / (base * pt.period)) * 100) / 100);
  }
  _zoomCap(){ return Math.max(60, Math.ceil(this._zoomForDiv('16th') * 2.5)); }
  onZoom16 = () => this._zoomTo(() => ({ zoom: this._zoomForDiv('16th') }));
  onZoom8 = () => this._zoomTo(() => ({ zoom: this._zoomForDiv(this._meter().unit === 'e' ? 'beat' : '8th') }));
  onArmBeat1 = () => this.setState(st => {
    if(st.armBeat1) return { armBeat1: false, zoom: st._preB1Zoom || st.zoom };   // cancel → restore
    return { armBeat1: true, _preB1Zoom: st.zoom, zoom: 24 };                      // arm → 1/16
  }, () => this._measure());
  // seek from a title lane — ignored when the press is on an edge handle or the ✕
  onLaneSeek = (e) => {
    const d = e.target && e.target.dataset ? e.target.dataset : {};
    if(d.edge || e.target.tagName === 'BUTTON') return;
    const dur = this.state.project.duration; if(!dur) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const t = this.snapTime(x / rect.width * dur);
    this.marker = t; this._clickStart = t;
    this.seek(t);
  }
  onPlaySpan = (e) => {
    const d = e.currentTarget.dataset;
    const a = parseFloat(d.a), b = parseFloat(d.b);
    if(isNaN(a) || isNaN(b) || b <= a) return;
    this.playRange(d.id, a, b);
  }
  onDeleteLyricGroup = (e) => {
    e.preventDefault(); e.stopPropagation();
    const id = e.currentTarget.dataset.id;
    this.updateProject(p => ({ ...p, lyricGroups: (p.lyricGroups||[]).filter(g => g.id !== id) }), () => this._draw());
  }
  onLbClear = async () => {
    if(!(this.state.project.lyricGroups||[]).length) return;
    if(!await this._ask('Clear every lyrical boundary group?')) return;
    this.updateProject(p => ({ ...p, lyricGroups: [] }), () => this._draw());
  }
  onLbPlay = (e) => {
    const i = +e.currentTarget.dataset.i;
    const g = this._lyricGroups()[i]; if(!g) return;
    if(this.state.activePlayId === 'lb'+i && this.state.playing){ this._stopWS(); if(this.audio) this.audio.pause(); this._playUntil = null; this.setState({ playing:false, activePlayId:null }); return; }
    this.playRange('lb'+i, g.start, g.end);
  }
  // ONE group→block map, shared by naming and by word timing so they can never disagree.
  // Groups that carry no words (Intro / Outro) are skipped, so the sung sections line up
  // with the lyric sheet instead of being shifted a block early.
  _groupBlockMap(gsSorted){
    let b = 0;
    // an extra micro section (a detached bit of the same header's vocals) shares its block
    return gsSorted.map(g => /^(intro|outro)\b/i.test(g.nameOverride || '') ? null : (g.extraOf && b > 0 ? b - 1 : b++));
  }
  // groups → lyrics pulled from the sheet by position
  _lyricGroups(){
    const gs = [...(this.state.project.lyricGroups||[])].sort((a,b)=>a.start-b.start);
    const blocks = this.parseLyrics(this.state.project.meta.lyrics||'');
    const names = this._lyricSectionNames();
    const map = this._groupBlockMap(gs);
    // the uploaded lyric sheet names each sung section; word-less groups name themselves
    const bases = gs.map((g,i) => {
      const bi = map[i];
      if(bi == null) return (g.nameOverride || 'Section');
      return names[bi] || (blocks[bi] && blocks[bi].label) || ('Lyric group ' + (i+1));
    });
    this._applyOutroNaming(bases).forEach((b,i) => { bases[i] = b; });
    const total = {};
    bases.forEach(b => { total[b] = (total[b]||0) + 1; });
    const seenN = {};
    return gs.map((g,i) => {
      const bi = map[i];
      const base = bases[i];
      let nm = base;   // the sheet's header, as written (a repeated [Chorus] stays "Chorus")
      if(g.nameOverride) nm = g.nameOverride;
      nm = this._normSecName(nm);
      return { ...g, macroName: nm, name: nm, blockIdx: bi,
        label: nm,
        lyrics: (g.lyricsOverride != null) ? g.lyricsOverride : ((bi != null && blocks[bi] && blocks[bi].lines) ? blocks[bi].lines.join('\n') : '') };
    });
  }
  // Sections that fall after the FINAL chorus and carry no name of their own read as Outro.
  _applyOutroNaming(bases){
    let last = -1;
    bases.forEach((b,i) => { if(/chorus|hook/i.test(b)) last = i; });
    if(last < 0) return bases;
    let n = 0;
    const tail = bases.slice(last+1).filter(b => /^lyric group \d+$/i.test(b)).length;
    return bases.map((b,i) => {
      if(i <= last || !/^lyric group \d+$/i.test(b)) return b;
      n++;
      return tail > 1 ? ('Outro ' + n) : 'Outro';
    });
  }
  _lyricIsEmpty(g){ return !((g.lyrics||'').trim()); }
  _flashLyric(ids){
    if(!ids.length) return;
    this.setState({ flashIds: ids, flashOn: true });
    let n = 0;
    const t = setInterval(() => {
      n++;
      if(n >= 6){ clearInterval(t); this.setState({ flashIds: [], flashOn: false }, () => this._draw()); return; }
      this.setState(s => ({ flashOn: !s.flashOn }), () => this._draw());
    }, 260);
  }
  // grow the box as you type so a card never gets its own scrollbar
  onLyricBoxGrow = (e) => { const el = e.currentTarget; el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; }
  onLbTitle = (e) => {
    const id = e.currentTarget.dataset.id;
    const v = (e.target.value || '').trim();
    this.updateProject(p => ({ ...p, lyricGroups: (p.lyricGroups||[]).map(g =>
      g.id === id ? { ...g, nameOverride: v || null } : g) }), () => this._draw());
  }
  // ---------- reflow existing work onto newly-determined lyrical boundaries ----------
  // Cards carved before the boundaries existed keep their words but sit at the wrong
  // times. Each unlocked card is matched to the lyric block its text came from, then
  // re-timed inside that block's new span, keeping order and relative length.
  _reflowCardsToGroups(groups){
    const p = this.state.project;
    const gs = [...(groups||[])].sort((a,b)=>a.start-b.start);
    if(!gs.length) return 0;
    const blocks = this.parseLyrics(p.meta.lyrics || '');
    if(!blocks.length) return 0;
    // block → its lyrical section, the SAME way the word model pairs them (word-less
    // Intro/Outro groups are skipped) — pairing block i with group i used to shove a
    // section's cards into the NEXT section whenever the two lists didn't line up
    const map = this._groupBlockMap(gs);
    const groupOfBlock = {};
    gs.forEach((g, i) => { const b = map[i]; if(b != null && groupOfBlock[b] == null) groupOfBlock[b] = g; });
    const norm = (s) => (s||'').toLowerCase().replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
    const blockText = blocks.map(b => norm(b.lines.join(' ')));
    const blockOf = (card) => {
      const t = norm(card.lyrics);
      if(!t) return -1;
      const probe = t.split(' ').slice(0, 6).join(' ');
      let hits = blockText.map((bt, bi) => (probe && bt.includes(probe)) ? bi : -1).filter(bi => bi >= 0);
      if(!hits.length) hits = blockText.map((bt, bi) => bt.includes(t) ? bi : -1).filter(bi => bi >= 0);
      if(!hits.length) return -1;
      // repeated lyrics (a chorus line that comes back): the section the card sits in wins
      const ov = (bi) => { const g = groupOfBlock[bi]; return g ? Math.min(card.end, g.end) - Math.max(card.start, g.start) : -1e9; };
      return hits.reduce((best, bi) => ov(bi) > ov(best) ? bi : best, hits[0]);
    };
    const buckets = {};
    (p.sections||[]).forEach(s => {
      // locked cards and cards whose times you set by hand never move
      if(s.locked || s.pending || s.timeSet || s.sliceHome) return;
      const bi = blockOf(s);
      if(bi < 0 || !groupOfBlock[bi]) return;
      (buckets[bi] = buckets[bi] || []).push(s);
    });
    const moved = {};
    let n = 0;
    Object.keys(buckets).forEach(k => {
      const bi = +k, g = groupOfBlock[bi];
      const list = buckets[bi].sort((a,b)=>a.start-b.start);
      // already inside their section → nothing to fix
      if(list.every(s => s.start >= g.start - 0.05 && s.end <= g.end + 0.05)) return;
      const wsum = list.reduce((t,s)=>t + Math.max(0.05, s.end - s.start), 0);
      let t = g.start;
      list.forEach(s => {
        const w = (g.end - g.start) * Math.max(0.05, s.end - s.start) / wsum;
        moved[s.id] = { start: round3(t), end: round3(t + w) };
        t += w; n++;
      });
    });
    if(!n) return 0;
    this.updateProject(pr => {
      const next = pr.sections.map(s => moved[s.id] ? { ...s, ...moved[s.id] } : s);
      return { ...pr, sections: this._guardMoves(pr.sections, next).sort((a,b)=>a.start-b.start) };
    }, () => this._draw());
    return n;
  }
  onLbLyrics = (e) => {
    const id = e.currentTarget.dataset.id, v = e.target.value;
    this.updateProject(p => ({ ...p, lyricGroups: (p.lyricGroups||[]).map(g => g.id === id ? { ...g, lyricsOverride: v } : g) }));
  }
  // Create shot cards from the confirmed LYRICAL sections. Each section's lyric span
  // (first word → last word — more precise than the macro bounds) is divided into equal
  // slices, one per lyric line. Carved selections become Lyrical cards; unselected lines
  // become Gap cards spanning their own slice.
  _macroTitleAt(a, b){
    const mid = (a + b) / 2;
    const m = (this.state.project.macro || []).find(x => mid >= x.start - 0.001 && mid < x.end);
    return m ? this._cleanSecName(m.label || m.type || '') : '';
  }
  // ---------- send sections → shot cards: pick which ones in a popup first ----------
  // ---------- split options: up to three sizes (large / medium / small) per span ----------
  // whole measures when the span is a whole number of bars (copy step), whole beats when asked
  // (gaps with "cuts on the beat"), otherwise equal pieces. o = { bars, beat, asl, minLen, maxLen }
  _splitOptions(a, b, o){
    o = o || {};
    const d = b - a, minLen = o.minLen || 1.5, maxLen = o.maxLen || Infinity, p = this.state.project;
    const bpm = p.bpm || 0, beatSec = bpm ? 60 / bpm : 0, barSec = this._barSeconds() || 0, off = p.beatOffset || 0, fps = this._fps();
    const nMax = Math.floor(d / minLen + 1e-6);
    if(nMax < 2) return [];
    const near = (x) => Math.abs(x - Math.round(x));
    const divs = (N) => { const r = []; for(let k = 2; k <= Math.min(N, nMax); k++) if(N % k === 0 && d / k <= maxLen) r.push(k); return r; };
    const unitOf = {}; let snap = false;
    if(o.bars && barSec && near(d / barSec) < 0.03 && Math.round(d / barSec) >= 2) divs(Math.round(d / barSec)).forEach(k => { unitOf[k] = 'bar'; });
    // too few whole-bar splits (e.g. 11 bars) → also offer splits into whole beats
    if(Object.keys(unitOf).length < 3 && beatSec && (o.beat || o.bars) && near(d / beatSec) < 0.06 && Math.round(d / beatSec) >= 2) divs(Math.round(d / beatSec)).forEach(k => { if(!unitOf[k] && k <= 24) unitOf[k] = 'beat'; });
    let cands = Object.keys(unitOf).map(Number).sort((x, y) => x - y);
    if(!cands.length){ for(let k = 2; k <= nMax; k++) if(d / k <= maxLen) cands.push(k); snap = !!(o.beat && beatSec); }
    if(!cands.length) return [];
    const pick = [];
    if(o.asl){
      [['L', 1.5], ['M', 1], ['S', 0.67]].forEach(([k, f]) => {
        const want = d / (o.asl * f); let best = null;
        cands.forEach(n => { if(best == null || Math.abs(n - want) < Math.abs(best - want)) best = n; });
        if(best != null && !pick.some(x => x.n === best)) pick.push({ k, n: best });
      });
    } else {
      const lo = cands[0], hi = cands[cands.length - 1];
      pick.push({ k: 'L', n: lo });
      if(cands.length > 2){
        const g = Math.sqrt(lo * hi); let best = null;
        cands.forEach(n => { if(n !== lo && n !== hi && (best == null || Math.abs(Math.log(n / g)) < Math.abs(Math.log(best / g)))) best = n; });
        if(best != null) pick.push({ k: 'M', n: best });
      }
      if(hi !== lo) pick.push({ k: 'S', n: hi });
    }
    pick.sort((x, y) => x.n - y.n);
    const NAMES = { L: 'Large', M: 'Medium', S: 'Small' };
    const out = pick.map(({ k, n }) => {
      const unit = unitOf[n] || '';
      let cuts = [];
      const F0 = Math.round(a * fps), F1 = Math.round(b * fps);
      for(let i = 0; i <= n; i++) cuts.push(i === 0 ? a : i === n ? b : (unit ? a + i * d / n : (F0 + Math.round(i * (F1 - F0) / n)) / fps));
      let snapped = 0;
      if(snap){
        for(let i = 1; i < n; i++){
          const kb = Math.round((cuts[i] - off) / beatSec), t = off + kb * beatSec;
          if(Math.abs(t - cuts[i]) <= beatSec / 2 && t - cuts[i-1] >= minLen && cuts[i+1] - t >= minLen){ cuts[i] = t; snapped++; }
        }
      }
      cuts = cuts.map(round3);
      const pd = d / n;
      const piece = unit === 'bar' ? (() => { const x = Math.round(pd / barSec * 100) / 100; return x + ' bar' + (x === 1 ? '' : 's'); })()
        : unit === 'beat' ? (() => { const x = Math.round(pd / beatSec); return x + ' beat' + (x === 1 ? '' : 's'); })()
        : '~' + (Math.round(pd * 10) / 10) + 's';
      return { k, n, cuts, label: NAMES[k] + ' · ' + n + ' × ' + piece + (unit === 'beat' ? ' · on the beat' : (snapped ? ' · ' + snapped + '/' + (n - 1) + ' cuts on the beat' : '')) };
    });
    return this._finishSplits(out, a, b, o);
  }
  // shared tail of _splitOptions: add the Song pace size, then move every cut out of sung words
  _finishSplits(opts, a, b, o){
    const minLen = o.minLen || 1.5, maxLen = o.maxLen || Infinity;
    const pace = this._paceCuts(a, b, { minLen, maxLen });
    if(pace) opts = [...opts, pace];   // kept even when it matches a size, so "Song pace" always exists
    return opts.map(x => { const w = this._wordSafe(x.cuts, minLen); return w.moved ? { ...x, cuts: w.cuts, label: x.label + ' · ' + w.moved + ' cut' + (w.moved === 1 ? '' : 's') + ' moved off words' } : x; });
  }
  // the section a span sits in (macro section at its midpoint)
  _macroAt(a, b){ const mid = (a + b) / 2; return sanitizeMacro(this.state.project.macro || []).find(x => mid >= x.start - 0.001 && mid < x.end) || null; }
  // "Song pace": cut lengths follow the song's structure (lyric-driven shots on the beat).
  //   Intro / verse / bridge / outro: every 2–4 bars (3.5–8 s) so vocals breathe
  //   Pre-chorus / build: accelerate, 2 bars → 1 bar → half a bar, into the drop
  //   Chorus / hook / drop: every bar (1.5–3 s; 2 bars when a bar is shorter than 1.5 s)
  // Cuts land on the bar (or half-bar) grid from Beat 1; the last piece absorbs a short tail.
  _paceCuts(a, b, o){
    const p = this.state.project, barSec = this._barSeconds(), bpm = p.bpm || 0;
    if(!barSec || !bpm) return null;
    const beatSec = 60 / bpm, off = p.beatOffset || 0, d = b - a, minLen = o.minLen || 1.5, maxLen = o.maxLen || Infinity;
    const m = this._macroAt(a, b), type = ((m && (m.type || m.label)) || '').toLowerCase();
    const kind = /pre/.test(type) || /build/.test(type) ? 'pre' : /chorus|hook|refrain|drop/.test(type) ? 'chorus' : 'verse';
    const fit = (bars) => { let x = bars; while(x * barSec > maxLen && x > 0.5) x /= 2; return x; };
    const verseBars = fit(2 * barSec >= 3.5 ? 2 : 4), chorusBars = fit(barSec >= 1.5 ? 1 : 2);
    const unitAt = (t) => {
      if(kind === 'chorus') return chorusBars;
      if(kind === 'verse') return verseBars;
      const f = (t - a) / d;  // pre-chorus: accelerate through the span
      const want = f < 1/3 ? 2 : f < 2/3 ? 1 : 0.5;
      return fit(want * barSec >= minLen ? want : (want * 2 * barSec >= minLen ? want * 2 : 1));
    };
    if(d < 2 * minLen) return null;
    const cuts = [a]; let t = a, guard = 0, units = [];
    while(guard++ < 400){
      const u = unitAt(t), step = u * barSec, grid = u >= 1 ? barSec : u * barSec;
      let next = off + Math.round((t + step - off) / grid) * grid;
      if(next - t < minLen - 1e-6) next += grid;
      if(b - next < Math.max(minLen, step * 0.5)) break;   // short tail joins the last piece
      cuts.push(round3(next)); units.push(u); t = next;
    }
    cuts.push(b);
    if(cuts.length < 3) return null;
    const name = (m && this._cleanSecName(m.label || m.type || '')) || 'Section';
    const fmtU = (u) => (u === 0.5 ? '½ bar' : u + ' bar' + (u === 1 ? '' : 's'));
    const uniq = [...new Set(units)];
    const desc = kind === 'pre' && uniq.length > 1 ? uniq.map(fmtU).join(' → ') : fmtU(units[0]);
    return { k: 'P', n: cuts.length - 1, cuts, pace: kind, label: 'Song pace · ' + name + ' · ' + (cuts.length - 1) + ' × ' + desc };
  }
  // never cut inside a sung word: a cut that lands in a word moves to the nearest beat
  // that is between words (within a beat), else to the edge of that word; neighbours keep
  // at least minLen. Needs word timing (prep.json / words.json).
  _wordSafe(cuts, minLen){
    const words = (this._alignment && this._alignment.words) || [];
    if(!words.length || cuts.length < 3) return { cuts, moved: 0 };
    const p = this.state.project, beatSec = p.bpm ? 60 / p.bpm : 0, off = p.beatOffset || 0, M = 0.03;
    const inWord = (t) => words.find(w => t > w.start + M && t < w.end - M) || null;
    const out = [...cuts]; let moved = 0;
    for(let i = 1; i < out.length - 1; i++){
      const w = inWord(out[i]); if(!w) continue;
      const ok = (t) => !inWord(t) && t - out[i-1] >= minLen - 1e-6 && out[i+1] - t >= minLen - 1e-6;
      // a free beat within one beat wins (earlier on a tie); else the word's own edge
      const byDist = (x, y) => (Math.abs(x - out[i]) - Math.abs(y - out[i])) || (x - y);
      const beats = [];
      if(beatSec){ const k = Math.round((out[i] - off) / beatSec); for(let j = -2; j <= 2; j++){ const t = off + (k + j) * beatSec; if(Math.abs(t - out[i]) <= beatSec + 1e-6) beats.push(t); } }
      const best = beats.filter(ok).sort(byDist)[0] ?? [w.start, w.end].filter(ok).sort(byDist)[0];
      if(best != null){ out[i] = round3(best); moved++; }
    }
    return { cuts: out, moved };
  }
  // size choice → option (falls back to the nearest size that exists)
  _pickSize(opts, size){
    if(!size || !opts.length) return null;
    const pref = { L: ['L', 'M', 'S'], M: ['M', 'L', 'S'], S: ['S', 'M', 'L'], P: ['P', 'M', 'L', 'S'] }[size] || [];
    for(const k of pref){ const o = opts.find(x => x.k === k); if(o) return o; }
    return null;
  }
  _aslSeconds(){
    const p = this.state.project, perf = (p.sections || []).filter(s => (s.kind === 'Lyrical' || s.kind === 'Special') && !s.undated);
    const src = perf.filter(s => s.locked).length ? perf.filter(s => s.locked) : perf;
    return src.length ? src.reduce((t, s) => t + (s.end - s.start), 0) / src.length : 0;
  }
  _gapItems(){
    return (this.state.project.sections || []).filter(s => !s.locked && !s.undated && !s.leadCard && (s.kind === 'Gap' || s.kind === 'Undesignated'))
      .map(s => ({ key: s.id, id: s.id, start: s.start, end: s.end, label: s.title || 'Gap', lyrics: '' }));
  }
  _sendOptsFor(kind, it){
    if(kind === 'gap'){
      const S = this._t4(), fps = this._fps(), s = (this.state.project.sections || []).find(x => x.id === it.id) || {};
      const cap = (S.caps[this._routeOf(s) || 'kling_i2v'] || 10);
      return this._splitOptions(it.start, it.end, { asl: this._aslSeconds() || 3, beat: S.snapBeats, minLen: Math.max(1, S.minShotF / fps), maxLen: cap });
    }
    return this._splitOptions(it.start, it.end, { bars: true });
  }
  _sendItemsOf(kind){ return kind === 'macro' ? this._macroSendItems() : kind === 'gap' ? this._gapItems() : this._microSendItems(); }
  _microSendItems(){
    const p = this.state.project;
    // lip sync timing comes ONLY from the micro sections as they stand now
    const gs = this._lyricGroups();
    return gs.map((g, i) => ({ key: 'm' + i, id: g.id, start: g.start, end: g.end,
        label: this._cleanSecName(g.name || g.label || ('Lyric ' + (i+1))),
        lyrics: g.lyrics || this.lyricsForRange(g.start, g.end) || '' }));
  }
  _macroSendItems(){
    return sanitizeMacro(this.state.project.macro || []).filter(m => !isLeadBr(m)).map(m => ({ key: m.id, id: m.id, start: m.start, end: m.end, label: m.label || m.type || 'Section', color: m.color, lyrics: '' }));
  }
  _openSendPick(kind){
    const items = this._sendItemsOf(kind);
    if(!items.length){ this.setState({ measureWarn: '\u26a0 ' + (kind === 'macro' ? 'Set some macro sections first (Tab 2, step 2).' : kind === 'gap' ? 'No unlocked gap cards to slice — press Fill gaps first.' : 'Set your micro sections first (Tab 2, step 1).') }); return; }
    // rows already ticked in the section list come in ticked; otherwise everything is
    const c = this.state.checked || {};
    const pre = kind === 'gap' ? [] : items.filter(it => it.id && c[it.id]);
    const sel = {}; (pre.length ? pre : items).forEach(it => { sel[it.key] = true; });
    const split = {}; if(kind === 'gap') items.forEach(it => { split[it.key] = 'M'; });
    this.setState({ sendPick: { kind, sel, split, dest: this.state.project.mainTabId || ((this._tabs()[0]||{}).id) || '' } });
  }
  onSendPickToggle = (e) => {
    const k = e.currentTarget.dataset.key, on = e.target.checked;
    this.setState(st => { const sp = st.sendPick; if(!sp) return null; const sel = { ...sp.sel }; if(on) sel[k] = true; else delete sel[k]; return { sendPick: { ...sp, sel } }; });
  }
  onSendPickAll = (e) => {
    const on = e.currentTarget.dataset.on === '1';
    this.setState(st => { const sp = st.sendPick; if(!sp) return null;
      const items = this._sendItemsOf(sp.kind);
      const sel = {}; if(on) items.forEach(it => { sel[it.key] = true; }); return { sendPick: { ...sp, sel } }; });
  }
  onSendPickSplit = (e) => { const k = e.target.dataset.key, v = e.target.value; this.setState(st => st.sendPick ? { sendPick: { ...st.sendPick, split: { ...st.sendPick.split, [k]: v } } } : null); }
  onSendPickSize = (e) => {
    const sz = e.currentTarget.dataset.s;
    this.setState(st => { const sp = st.sendPick; if(!sp) return null; const split = {};
      this._sendItemsOf(sp.kind).forEach(it => { split[it.key] = sz; });
      return { sendPick: { ...sp, split } }; });
  }
  onSendPickDest = (e) => { const v = e.target.value; this.setState(st => st.sendPick ? { sendPick: { ...st.sendPick, dest: v } } : null); }
  onSendPickBeat = () => { const cur = this._t4(); this._setT4({ snapBeats: !cur.snapBeats }); }
  onSendPickCancel = () => this.setState({ sendPick: null });
  onSendPickGo = () => {
    const sp = this.state.sendPick; if(!sp) return;
    const keys = Object.keys(sp.sel || {});
    if(!keys.length){ this.setState({ measureWarn: '\u26a0 Tick at least one section.' }); return; }
    this.setState({ sendPick: null });
    if(sp.kind === 'gap') this._doSliceGaps(keys, sp.split || {});
    else if(sp.kind === 'macro') this._doMacroToCards(keys, sp.split || {}, sp.dest);
    else this._doCardsFromLyricSections(keys, sp.split || {}, sp.dest);
  }
  // spread a card's lyric lines across its pieces, in order
  _splitLines(txt, n){
    const lines = String(txt || '').split('\n').map(x => x.trim()).filter(Boolean), out = Array.from({ length: n }, () => []);
    lines.forEach((ln, j) => out[Math.min(n - 1, Math.floor(j * n / lines.length))].push(ln));
    return out.map(a => a.join('\n'));
  }
  // new cards go to the chosen shot list. Existing cards there adapt around them.
  _mergeNewCards(prev, cards){
    if(!prev.length) return cards.slice().sort((x, y) => x.start - y.start);
    const EPS = 0.03; const kept = [];
    for(const c of prev){
      let a = c.start, b = c.end, drop = false;
      for(const n of cards){
        if(Math.abs(a - n.start) < EPS && Math.abs(b - n.end) < EPS){ drop = true; break; }
        if(a >= n.start - EPS && b <= n.end + EPS){ drop = true; break; }
        if(a < n.start && b > n.start && b <= n.end + EPS) b = n.start;
        else if(a >= n.start - EPS && a < n.end && b > n.end) a = n.end;
        else if(a < n.start && b > n.end){ b = n.start; }
      }
      if(!drop && b - a > 0.05) kept.push({ ...c, start: round3(a), end: round3(b) });
    }
    return [...kept, ...cards].sort((x, y) => x.start - y.start);
  }
  _deliverCards(destId, cards, what){
    const p = this.state.project, tabs = p.cardTabs || [];
    let dest = destId === 'new' ? null : tabs.find(t => t.id === destId);
    let newId = null;
    if(destId === 'new' || !dest){
      newId = uid();
      const letter = this._tabLetter(tabs.length);
      this.updateProject(pr => ({ ...pr, cardTabs: [...(pr.cardTabs||[]), { id: newId, letter, name: 'Tab ' + letter, cards }] }));
      dest = { id: newId, name: 'Tab ' + letter };
    } else if(dest.id === p.mainTabId){
      this.updateProject(pr => { const merged = this._mergeNewCards(pr.sections || [], cards); return { ...pr, sections: merged, savedSeqs: this._saveActiveSeq({ ...pr, sections: merged }) }; });
    } else {
      this.updateProject(pr => ({ ...pr, cardTabs: (pr.cardTabs||[]).map(t => t.id === dest.id ? { ...t, cards: this._mergeNewCards(t.cards || [], cards) } : t) }));
    }
    const go = () => { this.setState({ activePane: 'cards', subTab: 'cards', measureWarn: 'Sent ' + cards.length + ' card' + (cards.length === 1 ? '' : 's') + ' to ' + (dest.name || 'the list') + (what ? ' · ' + what : '') + '.' }); this._draw(); };
    if(dest.id !== this.state.project.mainTabId) setTimeout(() => { this.onPickTab({ currentTarget: { dataset: { id: dest.id } } }); setTimeout(go, 60); }, 40);
    else go();
  }
  // each gap → the chosen size (large / medium / small), 'cuts on the beat' decided by the tick box
  _doSliceGaps(keys, split){
    const p = this.state.project, fps = this._fps(), want = new Set(keys), items = this._gapItems().filter(it => want.has(it.key));
    const plan = {}; let made = 0, touched = 0, onB = 0, cutsN = 0;
    const S = this._t4(), beatSec = p.bpm ? 60 / p.bpm : 0, off = p.beatOffset || 0;
    items.forEach(it => { const o = this._pickSize(this._sendOptsFor('gap', it), split[it.key]); if(o) plan[it.id] = o; });
    if(!Object.keys(plan).length){ this.setState({ measureWarn: 'Nothing sliced — no gap was long enough for the size chosen.' }); return; }
    const out = [];
    for(const s of p.sections){
      const o = plan[s.id]; if(!o){ out.push(s); continue; }
      const home = (() => { const hb = this._homeBr(s, sanitizeMacro(p.macro || [])); return { br: hb ? hb.id : null, start: s.start, end: s.end }; })();
      touched++;
      for(let i = 0; i < o.n; i++){
        const a = o.cuts[i], b = o.cuts[i + 1];
        if(i > 0){ cutsN++; if(beatSec){ const r = (a - off) / beatSec; if(Math.abs(r - Math.round(r)) * beatSec < 0.02) onB++; } }
        out.push({ ...s, id: i === 0 ? s.id : uid(), start: round3(a), end: round3(b), startFrame: Math.round(a * fps), endFrame: Math.round(b * fps), durationFrames: Math.round(b * fps) - Math.round(a * fps),
          lyrics: '', w0: null, w1: null, locked: false, pending: false, timeSet: true, sliceHome: home });
        made++;
      }
    }
    this.logEvent('t4_slice_gaps');
    this.updateProject(pr => ({ ...pr, sections: out.sort((x, y) => x.start - y.start) }), () => { this._draw();
      this.setState({ measureWarn: touched + ' gap' + (touched === 1 ? '' : 's') + ' sliced into ' + made + ' cards' + (S.snapBeats && cutsN ? ' · ' + onB + ' of ' + cutsN + ' cuts on the beat' : '') + '.' }); });
  }
  onCardsFromLyricSections = () => this._openSendPick('micro');
  // ---------- Auto create Lip Sync Shots ----------
  // Every lyric line becomes lip sync shot(s). The box is a STARTING shot length (ASL);
  // each line's length is scaled by its density (denser singing → shorter shots, the same
  // rule gap slicing uses) and cut only between words. Uses word-level timing when it's
  // loaded, otherwise the estimated word timing (so cuts may sit slightly off for now).
  onLsAslDraft = (e) => this.setState({ lsAsl: e.target.value });
  onAutoLipSync = () => {
    const p = this.state.project;
    const raw = String(this.state.lsAsl || '').trim();
    let asl = raw ? parseDur(raw) : 3;
    if(!(asl >= 0.5)){ this.setState({ measureWarn: '⚠ Could not read “' + raw + '” as a shot length — try 00:03:000, 3 or 3s.' }); return; }
    const gs = this._lyricGroups().filter(g => g.blockIdx != null && g.end - g.start > 0.05);
    if(!gs.length){ this.setState({ measureWarn: '⚠ Set your micro sections first (Tab 2) — lip sync timing comes from them.' }); return; }
    let model; try { model = this.mappingWordModel(); } catch(err){ model = null; }
    const exact = !!this._alignment;
    const wt = (w) => { if(exact){ const a = this._alignedSpan(w.idx, w.idx); if(a) return a; } return { start: w.t0, end: w.t1 }; };
    const locked = p.sections.filter(s => s.locked && !s.undated);
    const made = []; let skipped = 0;
    for(const g of gs){
      const A = g.start, B = g.end, dur = B - A;
      // the words that belong to this micro section, held inside its edges
      const ws = ((model && model.lines) || []).filter(l => l.bi === g.blockIdx).flatMap(l => l.words)
        .map(w => { const t = wt(w); return { w, start: Math.max(A, Math.min(B, t.start)), end: Math.max(A, Math.min(B, t.end)) }; });
      const e = this.computeDensity(A, B) || 5;
      const target = Math.max(0.5, asl * Math.max(0.7, Math.min(1.35, 1.35 - (e - 1) * 0.07)));
      let N = Math.max(1, Math.round(dur / target)); while(N > 1 && dur / N < 0.5) N--;
      if(ws.length) N = Math.min(N, ws.length);
      const cuts = [];
      for(let i=1;i<N;i++){
        const tgt = A + dur * i / N; let best = null;
        if(ws.length > 1){
          for(let k=1;k<ws.length;k++){ if(cuts.length && k <= cuts[cuts.length-1].k) continue; const gap = (ws[k-1].end + ws[k].start) / 2; if(best == null || Math.abs(gap - tgt) < Math.abs(best.t - tgt)) best = { k, t: gap }; }
        } else best = { k: 0, t: tgt };
        if(best && best.t - (cuts.length ? cuts[cuts.length-1].t : A) >= 0.5 && B - best.t >= 0.5) cuts.push(best);
      }
      const bounds = [{ k: 0, t: A }, ...cuts, { k: ws.length, t: B }];
      for(let i=0;i<bounds.length-1;i++){
        const st = round3(bounds[i].t), en = round3(bounds[i+1].t), part = ws.slice(bounds[i].k, bounds[i+1].k);
        if(en - st < 0.05) continue;
        if(locked.some(L => L.end > st + 0.001 && L.start < en - 0.001)){ skipped++; continue; }
        made.push({ id: uid(), kind: 'Lyrical', title: this._cleanSecName(g.name || ''), type: 'Verse', label: 'Lyrical',
          start: st, end: en, color: (KIND_META['Lyrical'] || {}).color, lyrics: part.map(x => x.w.text).join(' '), moodNotes: '',
          w0: part.length ? part[0].w.idx : null, w1: part.length ? part[part.length - 1].w.idx : null,
          lane: 'top', locked: false, pending: false, timeSet: true, fromLyrics: true, microId: g.id });
      }
    }
    if(!made.length){ this.setState({ measureWarn: skipped ? '⚠ Every micro section sits under a locked card — unlock to auto create.' : '⚠ No sung micro sections to make cards from.' }); return; }
    this.logEvent('auto_lip_sync');
    this.updateProject(pr => {
      let secs = pr.sections;
      for(const c of made) secs = this._carveOverlap(secs, c);
      return { ...pr, sections: [...secs, ...made].sort((x,y)=>x.start-y.start) };
    }, () => { this._draw();
      this.setState({ measureWarn: made.length + ' lip sync shots from ' + gs.length + ' micro sections · ASL ' + fmtMs(asl) + (skipped ? ' · ' + skipped + ' skipped (locked)' : '') }); });
  }
  // Start Over: wipe one kind of shot card (locked ones too) so it can be rebuilt fresh
  _startOverKind(){
    const t = this.state.wfStep, c = ((this.state.subStepT||{})[t]) || 1;
    if(t === 2 && c === 1) return { list: 'lyricGroups', name: 'micro section' };
    if(t === 2 && c === 2) return { list: 'macro', name: 'macro section' };
    if(t === 3 && c === 1) return { kinds: ['Lyrical'], name: 'Lip Sync' };
    if(t === 3 && c === 3) return { kinds: ['Special'], name: 'Special' };
    if(t === 4 && c === 1) return { kinds: ['Gap', 'Undesignated'], name: 'Gap' };
    return null;
  }
  onStartOver = async () => {
    const k = this._startOverKind(); if(!k) return;
    if(k.list){   // Tab 2: wipe the micro or macro sections (shot cards stay)
      const n = (this.state.project[k.list] || []).length;
      if(!n){ this.setState({ measureWarn: 'No ' + k.name + 's to wipe.' }); return; }
      if(!await this._ask('Wipe all ' + n + ' ' + k.name + (n === 1 ? '' : 's') + ' (locked ones too) and start fresh? Shot cards stay. Undo brings them back.')) return;
      this.updateProject(p => ({ ...p, [k.list]: [], ...(k.list === 'macro' ? { macroMerges: [], macroSaved: false, macrosComplete: false } : { lyricSpans: [] }) }), () => this._draw());
      this.setState({ checked: {}, measureWarn: 'Wiped ' + n + ' ' + k.name + (n === 1 ? '' : 's') + '.' });
      return;
    }
    const n = this.state.project.sections.filter(s => !s.undated && k.kinds.includes(s.kind)).length;
    if(!n){ this.setState({ measureWarn: 'No ' + k.name + ' shot cards to wipe.' }); return; }
    if(!await this._ask('Wipe all ' + n + ' ' + k.name + ' shot card' + (n === 1 ? '' : 's') + ' (locked ones too)? Other cards stay. Undo brings them back.')) return;
    this.updateProject(p => ({ ...p, sections: p.sections.filter(s => s.undated || !k.kinds.includes(s.kind)) }), () => this._draw());
    this.setState({ measureWarn: 'Wiped ' + n + ' ' + k.name + ' shot card' + (n === 1 ? '' : 's') + '.' });
  }
  // one section → one shot card, right from its own card. It takes exactly that span:
  // cards already there are trimmed around it (locked ones block it, with a message).
  onSendOneToCards = (e) => {
    const kind = e.currentTarget.dataset.kind, id = e.currentTarget.dataset.id;
    const it = (kind === 'macro' ? this._macroSendItems() : this._microSendItems()).find(x => x.id === id);
    if(!it) return;
    const before = new Set(this.state.project.sections.map(s => s.id));
    const nid = this.spawnCard(round3(it.start), round3(it.end), kind === 'macro' ? 'Undesignated' : 'Lyrical');
    if(!nid) return;
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => {
      if(s.id !== nid) return s;
      const ns = { ...s, title: it.label };
      if(kind === 'macro'){ const l = this.lyricsForRange(it.start, it.end) || ''; if(l){ ns.lyrics = l; const an = this._anchorsFromLyrics(l, ns); ns.w0 = an ? an.w0 : null; ns.w1 = an ? an.w1 : null; } }
      if(kind === 'micro' && it.lyrics){ ns.lyrics = it.lyrics; const an = this._anchorsFromLyrics(it.lyrics, ns); ns.w0 = an ? an.w0 : null; ns.w1 = an ? an.w1 : null; }
      return ns; }) }), () => this._draw());
    this.setState({ measureWarn: '→ “' + it.label + '” is now a shot card (' + fmtClock(it.start) + ' → ' + fmtClock(it.end) + ').' });
  }
  _doCardsFromLyricSections = (keys, split, dest) => {
    split = split || {};
    const items = this._microSendItems();
    if(!items.length){ this.setState({ measureWarn: '⚠ Set your micro sections first (Tab 2, step 1).' }); return; }
    const lyrMeta = KIND_META['Lyrical'] || {};
    const want = keys ? new Set(keys) : null;
    const cards = [];
    let nSplit = 0;
    items.forEach(it => {
      if(want && !want.has(it.key)) return;
      const o = this._pickSize(this._sendOptsFor('micro', it), split[it.key]);
      const spans = o ? o.cuts.slice(0, -1).map((c, i) => [c, o.cuts[i + 1]]) : [[it.start, it.end]];
      const lyr = o ? this._splitLines(it.lyrics, spans.length) : [it.lyrics];
      if(o) nSplit++;
      spans.forEach(([a, b], i) => {
        const c = { id: uid(), kind: 'Lyrical', title: this._normSecName(it.label), type: 'Verse', start: round3(a), end: round3(b),
          color: lyrMeta.color, lyrics: lyr[i] || '', moodNotes: '', lane: 'top', locked: false, pending: false, timeSet: true, fromLyrics: true, microId: it.id,
          ...(o ? { splitOf: it.id, splitIdx: i, splitN: spans.length } : {}) };
        const an = c.lyrics ? this._anchorsFromLyrics(c.lyrics, c) : null; c.w0 = an ? an.w0 : null; c.w1 = an ? an.w1 : null;
        cards.push(c);
      });
    });
    if(!cards.length){ this.setState({ measureWarn: '⚠ No micro sections to copy.' }); return; }
    this.logEvent('cards_from_lyric_sections');
    this._deliverCards(dest, cards, nSplit ? nSplit + ' section' + (nSplit === 1 ? '' : 's') + ' split' : '');
  }
  onMacroToCards = () => this._openSendPick('macro');
  _doMacroToCards = (keys, split, dest) => {
    split = split || {};
    const p = this.state.project;
    if(!(p.macro||[]).length){ this.setState({ measureWarn: '⚠ Set some macro sections first (Tab 2, step 2).' }); return; }
    const bar = this._barSeconds();
    const onPhrase = (t) => { if(!bar) return true; const off = p.beatOffset||0; const bars = (t-off)/bar; const r = Math.round(bars); return Math.abs(bars-r) < 0.12 && (r % 8 === 0); };
    const srcMacro = keys ? (p.macro||[]).filter(m => keys.includes(m.id)) : p.macro;
    const meta = KIND_META['Undesignated'] || {};
    const cards = []; let nSplit = 0;
    sanitizeMacro(srcMacro).forEach(m => {
      // J/L only when the boundary does NOT sit on a main phrase line, and never both
      const offStart = !onPhrase(m.start), offEnd = !onPhrase(m.end);
      const jStart = offStart, lEnd = offStart ? false : offEnd;
      const lyr = this.lyricsForRange ? (this.lyricsForRange(m.start, m.end) || '') : '';
      const o = this._pickSize(this._sendOptsFor('macro', { start: m.start, end: m.end }), split[m.id]);
      const spans = o ? o.cuts.slice(0, -1).map((c, i) => [c, o.cuts[i + 1]]) : [[m.start, m.end]];
      const lyrs = o ? this._splitLines(lyr, spans.length) : [lyr];
      if(o) nSplit++;
      spans.forEach(([a, b], i) => {
        const js = i === 0 ? jStart : false, le = i === spans.length - 1 ? lEnd : false;
        cards.push({ id: uid(), kind: 'Undesignated', title: this._normSecName(m.label || m.type), type: m.type || 'Verse',
          start: round3(a), end: round3(b), color: meta.color, lyrics: lyrs[i] || '', moodNotes: '',
          lane: 'top', locked: false, pending: false, jlCut: (js || le), jStart: js, lEnd: le,
          ...(o ? { splitOf: m.id, splitIdx: i, splitN: spans.length } : {}) });
      });
    });
    this.logEvent('macro_to_cards');
    this._deliverCards(dest, cards, nSplit ? nSplit + ' section' + (nSplit === 1 ? '' : 's') + ' split' : '');
    this._foldLeadInOut();
  }
  // ---------- alternate card sequences (tabs above the first card) ----------
  _saveActiveSeq(p){ // fold live p.sections back into its saved slot
    return (p.savedSeqs||[]).map(sq => sq.id === p.activeSeqId ? { ...sq, sections: p.sections } : sq);
  }
  onSwitchSeq = (e) => {
    const id = e.currentTarget.dataset.id;
    if(id === this.state.project.activeSeqId) return;
    this.updateProject(p => {
      const seqs = this._saveActiveSeq(p);
      const tgt = seqs.find(sq => sq.id === id); if(!tgt) return p;
      return { ...p, savedSeqs: seqs, activeSeqId: id, sections: tgt.sections };
    });
  }
  onNewSeq = () => {
    this.updateProject(p => {
      const seqs = this._saveActiveSeq(p);
      const sid = uid();
      const name = 'Sequence ' + String.fromCharCode(65 + seqs.length);
      return { ...p, savedSeqs: [...seqs, { id: sid, name, sections: [] }], activeSeqId: sid, sections: [] };
    });
  }
  onRenameSeq = async (e) => {
    const id = e.currentTarget.dataset.id;
    const cur = (this.state.project.savedSeqs||[]).find(s => s.id === id);
    const name = await this._askText('Rename sequence:', cur ? cur.name : ''); if(!name) return;
    this.updateProject(p => ({ ...p, savedSeqs: p.savedSeqs.map(s => s.id === id ? { ...s, name } : s) }));
  }
  onDeleteSeq = async (e) => {
    const id = e.currentTarget.dataset.id;
    if((this.state.project.savedSeqs||[]).length <= 1){ alert('At least one sequence must remain.'); return; }
    if(!await this._ask('Delete this card sequence?')) return;
    this.updateProject(p => {
      const seqs = this._saveActiveSeq(p).filter(s => s.id !== id);
      const active = id === p.activeSeqId ? seqs[0] : seqs.find(s => s.id === p.activeSeqId);
      return { ...p, savedSeqs: seqs, activeSeqId: active.id, sections: active.sections };
    });
  }
  // "Send slices to cards": build cards at the currently-selected musical division. If
  // the active sequence already has cards, start a fresh alternate sequence.
  onSlicesToCards = () => {
    const p = this.state.project, dur = p.duration;
    if(!dur){ alert('Load audio first.'); return; }
    if(!p.bpm){ alert('Set the BPM first — slices are calculated from tempo.'); return; }
    const divId = this.state.sliceTrackLen;
    const len = this._divSeconds(divId);
    if(!len || len <= 0){ alert('Pick a slice division first.'); return; }
    const off = p.beatOffset || 0;
    const meta = KIND_META['Undesignated'] || { color: '#B77DFF' };
    // Build boundaries that MATCH the drawn guide lines exactly: 0 → offset → each
    // grid line → dur. Every card is the span between two adjacent green lines.
    const bounds = [0];
    if(off > 0.03) bounds.push(round3(off));
    for(let t = off + len; t < dur - 0.03; t += len) bounds.push(round3(t));
    bounds.push(round3(dur));
    const cards = [];
    for(let k=0;k<bounds.length-1;k++){
      cards.push({ id: uid(), kind: 'Undesignated', title: '', type: 'Verse', label: 'Slice ' + (k+1), start: bounds[k], end: bounds[k+1], color: meta.color, lyrics: '', moodNotes: '', lane: 'top', locked: false, pending: false });
    }
    this.logEvent('slices_to_cards');
    this.updateProject(pr => {
      const hasWork = (pr.sections||[]).length > 0;
      if(!hasWork){ return { ...pr, sections: cards, savedSeqs: this._saveActiveSeq({ ...pr, sections: cards }) }; }
      const seqs = this._saveActiveSeq(pr);
      const sid = uid();
      const name = (MUSICAL_DIV_MAP[divId] || {}).label || 'Slices';
      return { ...pr, savedSeqs: [...seqs, { id: sid, name, sections: cards }], activeSeqId: sid, sections: cards };
    });
  }
  // musical-division length in seconds from the current BPM (4/4 time)
  _divSeconds(divId){
    if(typeof divId === 'string' && /s$/.test(divId)){ const v = parseFloat(divId); return v > 0 ? v : 0; } // "4s" time mode
    const bpm = this.state.project.bpm; if(!bpm) return 0;
    const pt = this._divPattern(divId); if(!pt) return 0;
    const step = pt.offsets.length > 1 ? 0 : pt.period;     // backbeat / macro have no single step
    return step ? Math.round(step * 1000) / 1000 : 0;
  }
  onAddGuide = () => this.onSliceTrack();
  onSliceTrack = () => {
    if(!this.state.project.duration) return;
    const divId = this.state.sliceTrackLen;
    if(this.state.markerMode !== 'time' && !this.state.project.bpm){ alert('Set the BPM first — musical slice lines are calculated from tempo.'); return; }
    // By time: any length typed in the box — 15, 15s, 0:15 or 00:15:000
    if(this.state.markerMode === 'time'){
      const raw = String(divId || '').trim(), len = raw ? Math.round(parseDur(raw) * 1000) / 1000 : NaN;
      if(!(len >= 0.1)){ alert('Type a marker spacing in seconds \u2014 e.g. 15, 15s or 00:15:000.'); return; }
      if((this.state.project.sliceGuides || []).some(g => g.div == null && Math.abs(g.len - len) < 0.0005)){ this.removeGuide(String(len)); return; }
      this.updateProject(p => ({ ...p, sliceGuides: [...(p.sliceGuides || []), { div: null, len, color: '#9C90A6' }].sort((a,b)=>a.len-b.len) }));
      return;
    }
    // one button, two states: adds this division's lines, removes them if already placed
    const wantLen = String(divId).replace(/s$/,'');
    const exists = (this.state.project.sliceGuides || []).some(g => (g.div != null ? g.div : String(g.len)) === (g.div != null ? String(divId) : wantLen));
    if(exists){ this.removeGuide(this.state.markerMode === 'time' ? wantLen : divId); return; }
    if(this.state.markerMode === 'time'){
      const len = parseFloat(String(divId).replace(/[^0-9.]/g,''));
      if(!len) return;
      this.updateProject(p => ({ ...p, sliceGuides: [...(p.sliceGuides || []), { div: null, len, color: '#9C90A6' }].sort((a,b)=>a.len-b.len) }));
      return;
    }
    const d = MUSICAL_DIV_MAP[divId];
    const len = Math.round(this._divSeconds(divId) * 1000) / 1000;
    this.updateProject(p => ({ ...p, sliceGuides: [...(p.sliceGuides || []), { div: divId, len, color: d.color }].sort((a,b)=>a.len-b.len) }));
  }
  // Align sections to lyrics: after the lyric sheet changes, re-pair the micro sections with it
  // in order — exactly as if they were being made fresh (spans stay where you put them)
  onAlignSectionsToLyrics = async () => {
    const p = this.state.project;
    if(!(p.meta.lyrics || '').trim()){ alert('Paste the lyric sheet first.'); return; }
    const gs = p.lyricGroups || [];
    if(!gs.length){ alert('Make some micro sections first.'); return; }
    const keepName = (g) => /^(intro|outro)\b/i.test(g.nameOverride || '');
    const edited = gs.filter(g => g.lyricsOverride != null || (g.nameOverride && !keepName(g))).length;
    if(edited && !await this._ask('Re-pair every micro section with the lyric sheet, in order?\n\n' + edited + ' section(s) have lyrics or a name you typed by hand \u2014 those edits will be replaced by the sheet.')) return;
    this._mapModel = null; this._mapModelKey = null;
    this.logEvent('align_sections_to_lyrics');
    this.updateProject(pr => ({ ...pr, lyricGroups: (pr.lyricGroups || []).map(g => {
      const n = { ...g }; delete n.lyricsOverride; if(!keepName(g)) delete n.nameOverride; return n; }) }), () => {
      this._mapModel = null; this._draw();
      const sung = this._lyricGroups().filter(g => g.blockIdx != null).length, blocks = this.parseLyrics(this.state.project.meta.lyrics || '').length;
      this.setState({ measureWarn: '\u21bb Aligned ' + sung + ' micro section' + (sung === 1 ? '' : 's') + ' to the lyric sheet' +
        (blocks > sung ? ' \u00b7 ' + (blocks - sung) + ' sheet section(s) have no waveform section yet' : blocks < sung ? ' \u00b7 ' + (sung - blocks) + ' waveform section(s) have no lyrics on the sheet' : '') + '.' });
    });
  }
  // Align macro sections to lyrics: pair the macro sections, in order, with the micro sections
  // (which carry the lyric sheet's titles) — each macro then takes its micro section's name.
  // Lead-in / Lead-out / the automatic Intro keep their names; spans never move.
  onAlignMacrosToLyrics = async () => {
    const p = this.state.project;
    const macs = [...(p.macro || [])].sort((a,b) => a.start - b.start);
    if(!macs.length){ alert('Make some macro sections first.'); return; }
    const gs = this._lyricGroups();
    if(!gs.length){ alert('Make your micro sections first \u2014 macro names come from them.'); return; }
    const free = macs.filter(m => !m.fixedName && !isLeadBr(m));
    const pairs = {}; free.forEach((m, i) => { if(gs[i]) pairs[m.id] = gs[i]; });
    const changed = free.filter(m => pairs[m.id] && this._cleanSecName(pairs[m.id].name || '') !== m.label).length;
    if(changed && !await this._ask('Rename ' + changed + ' macro section' + (changed === 1 ? '' : 's') + ' to match the micro sections, in order? Times stay where they are.')) return;
    this.logEvent('align_macros_to_lyrics');
    this.updateProject(pr => ({ ...pr, macro: this._nameMacrosFromLyrics((pr.macro || []).map(m => pairs[m.id] ? { ...m, microId: pairs[m.id].id, label: this._cleanSecName(pairs[m.id].name || '') } : m)) }), () => {
      this._draw();
      const extra = free.length - gs.length;
      this.setState({ measureWarn: '\u21bb Aligned ' + Math.min(free.length, gs.length) + ' macro section' + (Math.min(free.length, gs.length) === 1 ? '' : 's') + ' to the micro sections' +
        (extra > 0 ? ' \u00b7 ' + extra + ' macro section(s) have no micro section to match' : extra < 0 ? ' \u00b7 ' + (-extra) + ' micro section(s) have no macro section yet' : '') + '.' });
    });
  }
  onRemoveGuide = (e) => this.removeGuide(e.currentTarget.dataset.len);
  // every marker time on the song: the guide lines (from Beat 1) plus the ones you dropped by hand
  _markerTimes(){
    const p = this.state.project, dur = p.duration || 0, out = [];
    for(const g of (p.sliceGuides || [])){
      const pt = g.div != null ? this._divPattern(g.div) : { period: parseFloat(g.len), offsets: [0] };
      if(!pt || !(pt.period > 0.05)) continue;
      const st = p.beatOffset || 0;
      for(let k=0; st + k*pt.period < dur; k++) for(const o of pt.offsets){ const t = st + k*pt.period + o; if(t < dur) out.push(t); }
    }
    (p.placedMarks || []).forEach(t => { if(t > 0 && t < dur) out.push(t); });
    out.sort((a,b) => a-b);
    return out.filter((t,i) => i === 0 || t - out[i-1] > 0.01).map(round3);
  }
  onCardsFromMarkers = async () => {
    const p = this.state.project;
    if(!p.duration){ alert('Upload the audio first.'); return; }
    const ts = this._markerTimes();
    if(ts.length < 2){ alert('Add at least two beat markers first \u2014 a card is made from each stretch between two markers.'); return; }
    const spans = []; for(let i=1;i<ts.length;i++) if(ts[i] - ts[i-1] >= 0.05) spans.push([ts[i-1], ts[i]]);
    const locked = p.sections.filter(s => s.locked && !s.undated);
    const free = spans.filter(([a,b]) => !locked.some(L => L.end > a + 0.01 && L.start < b - 0.01));
    const others = p.sections.filter(s => !s.locked && !s.undated).length;
    if(!await this._ask('Create ' + free.length + ' Special shot cards \u2014 one for every stretch between your beat markers?' +
      (others ? '\n\nUnlocked cards already in those spots will be replaced.' : '') + (spans.length - free.length ? '\n' + (spans.length - free.length) + ' stretch(es) under locked cards are skipped.' : ''))) return;
    const meta = KIND_META['Special'] || {}, macs = sanitizeMacro(p.macro || []);
    const made = free.map(([a,b]) => { const hb = this._homeBr({ start: a, end: b }, macs);
      return { id: uid(), kind: 'Special', title: hb ? this._cleanSecName(hb.label || hb.type || '') : 'Special', type: 'Special', label: 'Special', start: a, end: b,
        color: meta.color, lyrics: '', moodNotes: '', lane: 'bottom', locked: false, pending: false, timeSet: true, fromMarkers: true }; });
    this.logEvent('cards_from_markers');
    this.updateProject(pr => { let secs = pr.sections; for(const c of made) secs = this._carveOverlap(secs, c);
      return { ...pr, sections: [...secs, ...made].sort((x,y) => x.start - y.start) }; }, () => this._draw());
    // straight to the shot cards, Special list open
    this.setState(st => ({ wfStep: 3, subTab: 'cards', activePane: 'cards', subStepT: { ...(st.subStepT||{}), 3: 3 }, waveKind: 'Special', newSectionKind: 'Special',
      measureWarn: 'Created ' + made.length + ' Special shot cards from your beat markers.' }));
    this._showMaster('Special');
  }
  onPinDown = (e) => { e.stopPropagation(); };                 // don't seek / start a drag
  onRemovePin = (e) => {
    e.stopPropagation();
    const t = parseFloat(e.currentTarget.dataset.t);
    this.updateProject(p => ({ ...p, placedMarks: (p.placedMarks||[]).filter(m => Math.abs(m - t) > 0.0005) }), () => this._draw());
  }
  onClearPins = () => this.updateProject(p => ({ ...p, placedMarks: [] }), () => this._draw());
  onClearGuides = () => this.updateProject(p => ({ ...p, sliceGuides: [] }), () => this._draw());
  removeGuide(key){
    const k = String(key);
    this.updateProject(p => ({ ...p, sliceGuides: (p.sliceGuides || []).filter(g => (g.div != null ? g.div : String(g.len)) !== k) }));
  }
  // ---------- create-slice (floating bar): cut the WHOLE song into equal brackets ----------
  onSliceCreateLen = (e) => this.setState({ sliceCreateLen: e.target.value });
  onSliceCreate = () => {
    const dur = this.state.project.duration;
    if(!dur){ alert('Load an audio file or set a song length first ("Plan without audio").'); return; }
    const len = parseFloat(this.state.sliceCreateLen) || 4;
    const brackets = []; let t = 0, i = 1;
    while(t < dur - 0.05){ const e2 = Math.min(dur, t + len); brackets.push({ id: uid(), label: 'Slice ' + i, type: 'Interlude', color: COLOR_BY_TYPE.Interlude, start: round3(t), end: round3(e2), locked: false }); t = e2; i++; }
    this.updateProject(p => ({ ...p, macro: [...p.macro, ...brackets] }));
  }
  // ---------- per-bracket slice into blank (pink) cards ----------
  onBrSliceLen = (e) => { this.brSliceLen[e.target.dataset.id] = e.target.value; }
  // Slice a bracket:
  // — UNLOCKED bracket → the bracket itself is replaced by the sliced sub-brackets.
  // — LOCKED bracket   → the bracket stays; blank (pink) cards spawn in the card
  //   sequence, sorted into place alongside that bracket's other cards.
  onSliceBracket = (e) => {
    const id = e.currentTarget.dataset.id;
    const m = this.state.project.macro.find(x => x.id === id); if(!m) return;
    const count = parseSliceCount(this.brSliceLen[id] ?? '4');
    if(count < 2){ alert('Enter how many pieces to cut into — a number (4), a fraction (1/8 = 8), or a percentage (30% = 3).'); return; }
    const total = m.end - m.start, step = total / count;
    if(!m.locked){
      // replace the bracket with its slices
      const parts = [];
      for(let i=0;i<count;i++){
        const a = m.start + step*i, b = (i===count-1) ? m.end : m.start + step*(i+1);
        parts.push({ ...m, id: uid(), label: (m.label || m.type), start: round3(a), end: round3(b), locked: false });
      }
      this.updateProject(p => ({ ...p, macro: p.macro.flatMap(x => x.id === id ? parts : [x]) }));
      return;
    }
    const um = KIND_META['Undesignated'];
    const cards = [];
    for(let i=0;i<count;i++){
      const a = m.start + step*i, b = (i===count-1) ? m.end : m.start + step*(i+1);
      cards.push({ id: uid(), kind: 'Undesignated', title: '', type: 'Verse', label: 'Undesignated', start: round3(a), end: round3(b), color: um.color, lyrics: '', moodNotes: '', lane: 'top', locked: false, pending: false });
    }
    this.updateProject(p => ({ ...p, sections: [...p.sections, ...cards].sort((a,b)=>a.start-b.start) }),
      () => this._jumpToCardId(cards[0].id));  // land on the first new card for editing
  }
  // copy any time value (ms) to the clipboard — tiny ⧉ button beside time fields
  // ---------- editable durations (micro sections + shot cards) ----------
  // Type or paste a length; the card keeps its start and its END moves to start + length,
  // so it grows (or shrinks) on the card and on the waveform. Commits on Enter / leaving.
  onDurDraft = (e) => {
    const id = e.target.dataset.id;
    (this.durDrafts || (this.durDrafts = {}))[id] = e.target.value;
    this.setState(s => ({ durDirty: { ...(s.durDirty||{}), [id]: true } }));
  }
  _takeDurDraft(id){
    const raw = (this.durDrafts || {})[id];
    if(this.durDrafts) delete this.durDrafts[id];
    this.setState(s => { const d = { ...(s.durDirty||{}) }; delete d[id]; return { durDirty: d }; });
    if(raw == null || !String(raw).trim()) return null;
    const d = parseDur(raw);
    if(!(d >= 0.05)){ this.setState({ measureWarn: '⚠ Could not read “' + raw + '” as a length — try 00:03:250, 3.25 or 3s 250ms.' }); return null; }
    return round3(d);
  }
  onCardDurCommit = (e) => {
    const id = e.currentTarget.dataset.id;
    const d = this._takeDurDraft(id); if(d == null) return;
    const s = this.state.project.sections.find(x => x.id === id); if(!s) return;
    if(s.locked){ this.setState({ measureWarn: '⚠ This card is locked — unlock it before changing its length.' }); return; }
    const dur = this.state.project.duration || Infinity;
    const end = round3(Math.min(dur, s.start + d));
    const dr = this.rowDrafts[id] || (this.rowDrafts[id] = {});
    dr.end = String(end);
    this._applyRowById(id);
    if(end < s.start + d - 0.0005) this.setState({ measureWarn: 'Length capped at the end of the song (' + fmtClock(end - s.start) + ').' });
  }
  onLbDurCommit = (e) => {
    const id = e.currentTarget.dataset.id;
    const d = this._takeDurDraft(id); if(d == null) return;
    const g = (this.state.project.lyricGroups || []).find(x => x.id === id); if(!g) return;
    if(g.locked){ this.setState({ measureWarn: '⚠ This micro section is locked — unlock it before changing its length.' }); return; }
    const dur = this.state.project.duration || Infinity;
    const end = round3(Math.min(dur, g.start + d));
    this.updateProject(p => ({ ...p, lyricGroups: (p.lyricGroups||[]).map(x => x.id === id ? { ...x, end: Math.max(end, x.start + 0.05) } : x).sort((a,b)=>a.start-b.start) }),
      () => { this._draw(); try { this._autoRealign(); } catch(err){} });
  }
  onCopyTime = (e) => {
    e.stopPropagation();
    const ds = e.currentTarget.dataset;
    const t = ds.t; if(t == null || t === '') return;
    const txt = fmtClock(parseFloat(t));
    const k = ds.k || txt;
    this._copyNow(txt);
    this.setState({ copiedTimeKey: k });
    clearTimeout(this._copyTimeT); this._copyTimeT = setTimeout(() => this.setState({ copiedTimeKey: null }), 1200);
  }
  onCopyMacro = (e) => {
    const id = e.currentTarget.dataset.id;
    const m = this.state.project.macro.find(x => x.id === id); if(!m) return;
    const txt = fmtClock(m.start) + ' - ' + fmtClock(m.end);
    const done = () => { this.setState({ copiedMacroId: id }); clearTimeout(this._copyT); this._copyT = setTimeout(() => this.setState({ copiedMacroId: null }), 1300); };
    this._copyNow(txt); done();
  }

  // ---------- lyrics autopilot ----------
  headerType(line){
    const raw = (line||'').trim();
    if(!raw) return null;
    const bracketed = /^[\[\(\{]/.test(raw);
    let s = raw.replace(/^[\[\(\{]\s*/,'').replace(/\s*[\]\)\}]\s*$/,'').replace(/\s*:\s*$/,'').trim();
    s = s.replace(/\s*[\(\[]?\s*[xX]\s?\d+\s*[\)\]]?\s*$/,'').trim();
    if(!s) return null;
    const low = s.toLowerCase();
    // For un-bracketed lines, only accept as a header if every word is a known header word
    // (so real lyric lines that happen to contain "chorus" aren't mistaken for headers).
    if(!bracketed){
      const tokens = low.split(/[\s\-_/]+/).map(t => t.replace(/[^a-z0-9]/g,'')).filter(Boolean);
      if(tokens.length === 0 || tokens.length > 4) return null;
      if(!tokens.every(t => HEADER_WORDS.has(t))) return null;
    }
    const norm = low.replace(/[^a-z0-9]/g,'');
    const rules = [
      [/prechorus/, 'Pre-Chorus'],
      [/postchorus/, 'Post-Chorus'],
      [/chorus/, 'Chorus'],
      [/hook/, 'Hook'],
      [/refrain/, 'Hook'],
      [/verse/, 'Verse'],
      [/(intro|prelude)/, 'Intro'],
      [/(outro|coda|ending)/, 'Outro'],
      [/(buildup|build|riser|rise)/, 'Build'],
      [/drop/, 'Drop'],
      [/(breakdown|break)/, 'Breakdown'],
      [/(bridge|middle8|middleeight)/, 'Bridge'],
      [/(interlude|instrumental|vamp|inst)/, 'Interlude'],
      [/solo/, 'Bridge'],
      [/(reprise|tag)/, 'Bridge'],
      [/(spoken|adlib|skit)/, 'Interlude'],
    ];
    for(const [re, type] of rules){ if(re.test(norm)) return { type, label: s }; }
    return null;
  }
  parseLyrics(text){
    const lines = (text||'').split('\n');
    const blocks = []; let cur = null;
    for(const raw of lines){
      const line = raw.trim();
      // optional time-slot tag on a header line, e.g. [Chorus] 0:45.250 - 1:02.100
      const tm = line.match(TIME_RANGE_RE);
      let times = null, headerLine = line;
      if(tm){
        const a = parseTimeToken(tm[1]), b = parseTimeToken(tm[2]);
        if(!isNaN(a) && !isNaN(b)) times = { start: Math.min(a,b), end: Math.max(a,b) };
        headerLine = line.replace(tm[0], '')
          .replace(/\s*[|:–—-]+\s*([\]\)\}])/g, '$1')
          .replace(/[\[\(\{]\s*[\]\)\}]/g, '')
          .replace(/\s*[|:–—-]+\s*$/, '')
          .replace(/\s{2,}/g, ' ').trim();
      }
      const h = this.headerType(headerLine);
      if(h){ cur = { type: h.type, label: h.label, lines: [], color: COLOR_BY_TYPE[h.type], start: times ? times.start : null, end: times ? times.end : null }; blocks.push(cur); }
      else if(line){ if(!cur){ cur = { type:'Verse', label:'Section 1', lines:[], color: COLOR_BY_TYPE.Verse, start: null, end: null }; blocks.push(cur); } cur.lines.push(line); }
    }
    return blocks;
  }
  onAutopilot = async () => {
    this.logEvent('autopilot_carve');
    const proj = this.state.project, dur = proj.duration;
    if(!dur){ alert('Load an audio file or set a song length first (use "Plan without audio").'); return; }
    const blocks = this.parseLyrics(proj.meta.lyrics);
    if(!blocks.length){ alert('Add lyrics with section headers like [Verse 1], [Chorus], [Bridge] first.'); return; }
    // Autopilot now ONLY carves LYRICAL / SPECIAL shot cards from the lyrics — it does
    // NOT set macro brackets (use "Set macro sections" or "Get Macro-sections" for that).
    const tagged = blocks.filter(b => b.start != null && b.end != null);
    let spans;
    if(tagged.length) spans = this.layoutFromTags(blocks, dur);
    else if(this.noveltyData()) spans = this.onsetLayout(blocks, dur, proj.bpm);
    else spans = this.weightedLayout(blocks, dur, proj.bpm);
    // build one card per lyric block; Interlude/Intro/Outro → Special, the rest → Lyrical
    const existingLy = proj.sections.filter(s => !((s.kind === 'Lyrical' || s.kind === 'Special') && !s.locked));
    const cards = spans.map(b => {
      const special = /Intro|Outro|Interlude|Break|Build|Drop|Breakdown/.test(b.type);
      const kind = special ? 'Special' : 'Lyrical';
      const meta = KIND_META[kind] || {};
      return { id: uid(), kind, title: b.label || b.type, type: b.type, label: b.label,
        start: round3(b.start), end: round3(b.end), color: meta.color,
        lyrics: (b.lyrics || '').trim(), moodNotes: '', lane: special ? 'bottom' : 'top', locked: false, pending: false };
    });
    if((proj.sections||[]).some(s => (s.kind==='Lyrical'||s.kind==='Special') && !s.locked) &&
       !await this._ask('Replace unlocked Lyrical/Special cards with fresh ones carved from your lyrics? Locked cards are kept.')) return;
    this.updateProject(p => ({ ...p, sections: [...existingLy, ...cards].sort((a,b)=>a.start-b.start) }));
  }
  // Measure-first macro sections: lay every section boundary on a MEASURE mark (60/BPM×4)
  // as the primary reference; use lyric headers only to cross-check the count/placement.
  // ---------- forced-alignment helpers (vocal activity + text normalization) ----------
  // Text pre-processing: strip structural tags/stage directions, normalize, expand
  // numerals & symbols, then estimate syllable count — the vocal "weight" of a section.
  _normalizeLyricText(t){
    return String(t||'')
      .replace(/\[[^\]]*\]/g, ' ')          // [Verse 1], [Chorus], [Guitar Solo]
      .replace(/\([^)]*\)/g, ' ')           // (coughing) stage directions
      .toLowerCase()
      .replace(/(\d+)/g, ' $1 ')
      .replace(/&/g, ' and ').replace(/%/g, ' percent ').replace(/\$/g, ' dollars ')
      .replace(/\bdr\./g, 'doctor').replace(/\bst\./g, 'saint')
      .replace(/[^\w\s']/g, ' ')            // strip non-vocal punctuation
      .replace(/\s+/g, ' ').trim();
  }
  _syllables(word){
    const w = word.replace(/[^a-z]/g,'');
    if(!w) return 0;
    const groups = w.replace(/e$/,'').match(/[aeiouy]+/g);
    return Math.max(1, groups ? groups.length : 1);
  }
  _syllableWeight(text){
    const norm = this._normalizeLyricText(text);
    if(!norm) return 0;
    return norm.split(' ').reduce((a,w) => a + this._syllables(w), 0);
  }
  // Audio pre-processing: vocal-activity envelope. High-passes below 80 Hz and measures
  // energy in the vocal formant band (200–4000 Hz) per 20 ms frame, so instrumental-only
  // passages read low and sung passages read high. Cached per decoded track.
  async _vocalActivity(){
    if(this._vad) return this._vad;
    const buf = await this._decodedAudio(); if(!buf) return null;
    const sr = buf.sampleRate, x = buf.getChannelData(0);
    const NF = 2048, hop = Math.round(sr * 0.02);          // 20 ms stride
    const win = new Float32Array(NF);
    for(let i=0;i<NF;i++) win[i] = 0.5 - 0.5*Math.cos(2*Math.PI*i/(NF-1));
    const loK = Math.floor(200 / (sr/NF)), hiK = Math.ceil(4000 / (sr/NF)), hpK = Math.floor(80 / (sr/NF));
    const env = [];
    for(let off=0; off+NF<=x.length; off+=hop){
      const re = new Float32Array(NF);
      for(let i=0;i<NF;i++) re[i] = x[off+i]*win[i];
      const mag = this._fftMag(re);
      let voc = 0, tot = 0;
      for(let k=hpK;k<mag.length;k++){ const e = mag[k]*mag[k]; tot += e; if(k>=loK && k<=hiK) voc += e; }
      // vocal-band share × absolute energy — both must be present for a true vocal frame
      env.push(tot > 1e-9 ? (voc/tot) * Math.sqrt(voc) : 0);
    }
    let mx = 1e-9; for(const v of env) if(v > mx) mx = v;
    const norm = env.map(v => v/mx);
    this._vad = { env: norm, sr: 1/0.02 };
    return this._vad;
  }
  // first frame at/after `from` where vocal activity crosses the speaking threshold
  _vocalOnsetAfter(vad, from, dur){
    if(!vad) return null;
    const { env, sr } = vad;
    const mean = env.reduce((a,b)=>a+b,0)/env.length;
    const thr = Math.max(0.08, mean * 1.15);
    const need = 4; // ~80 ms of sustained voice to count as an onset (rejects transients)
    let run = 0;
    for(let i=Math.max(0, Math.floor(from*sr)); i<env.length; i++){
      if(env[i] >= thr){ if(++run >= need) return Math.max(0, Math.min(dur, (i-need+1)/sr)); }
      else run = 0;
    }
    return null;
  }
  // Measure-first macro sections, now vocal-aligned: lyric sections are weighted by
  // syllable count, anchored to real vocal onsets (VAD), then snapped to measure marks.
  // ✴ LYRA — Auto Section Map: lyrics set count/names, audio novelty finds transitions,
  // boundaries snap to the phrase grid. Replaces manual slicing as the one-click Step 1.
  onLyraSectionMap = async () => {
    const p = this.state.project;
    if(!p.duration){ alert('Upload the audio first.'); return; }
    if(this.state.lyraBusy) return;
    this.setState({ lyraBusy: true });
    try {
      const mod = await import('./mv-section-detector.js');
      const blob = await idbGet('current');
      if(!blob){ alert('Re-upload the audio file to run the section map.'); return; }
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
      ctx.close();
      const res = mod.autoDetectSections(p.meta.lyrics || '', buf, this._alignment || null);
      const v = res.validation || {};
      if(v.valid === false && (v.errors||[]).length){
        alert('✴ LYRA — lyric format needs a fix:\n\n• ' + v.errors.join('\n• '));
        return;
      }
      if(!(res.sections||[]).length){ alert('✴ LYRA could not detect any sections.'); return; }
      const macro = res.sections.map((s, i) => ({
        id: uid(), label: s.name || s.role || ('Section ' + (i+1)),
        type: SECTION_TYPES.some(t => t.type.toLowerCase() === String(s.role||'').toLowerCase())
          ? SECTION_TYPES.find(t => t.type.toLowerCase() === String(s.role||'').toLowerCase()).type : 'Verse',
        color: (res.markers && res.markers[i] && res.markers[i].color) || COLOR_BY_TYPE['Verse'] || '#9C90A6',
        start: round3(s.startSec), end: round3(s.endSec), locked: false,
        lyraConfidence: s.confidence, lyraMeasures: s.measures, lyraPhrase: s.phraseSize, lyraFlags: s.flags || [],
      }));
      this.logEvent('lyra_section_map');
      this.updateProject(pr => ({ ...pr,
        macro,
        bpm: (res.audio && res.audio.bpm) ? res.audio.bpm : pr.bpm,
      }), () => this._draw());
      const warns = (v.warnings||[]).length ? '\n\nNotes:\n• ' + v.warnings.join('\n• ') : '';
      const low = macro.filter(m => (m.lyraConfidence||1) < 0.7).length;
      // cross-check: methods A (novelty+proportional), B (chorus-first tactics) and
      // C (word alignment, when loaded) vote on each boundary — disagreements are flagged
      const dis = macro.filter(m => (m.lyraFlags||[]).some(f => String(f).startsWith('disagree')));
      const methods = 'A+B' + (this._alignment ? '+C (aligned)' : '');
      this.setState({ measureWarn: '✴ LYRA mapped ' + macro.length + ' sections at ' + Math.round((res.audio||{}).bpm||p.bpm||0) + ' BPM · cross-checked ' + methods + '.' +
        (low ? ' ' + low + ' low-confidence.' : '') +
        (dis.length ? ' ⚠ ' + dis.length + ' boundary disagreement(s) between methods — check: ' + dis.map(m => m.label).join(', ') + '.' : ' All methods agreed.') +
        ' Drag any barrier to adjust, then Save.' + warns });
    } catch(err){
      alert('✴ LYRA could not run: ' + ((err && err.message) || err));
    } finally { this.setState({ lyraBusy: false }); }
  }
  // ---------- stems (from tools/prep) ----------
  // Stem audio lives in IndexedDB (stem_<id>); the project keeps the list of ids and the
  // lane view: stemView = { lanes: [ids shown under the master], off: { id|master: true },
  // solo: id|'master'|null }. Each stem is an <audio> element kept in step with whatever
  // is playing (the master <audio> or the sample-exact Web Audio path) in _syncStems.
  async _loadStemsFromPrep(data){
    const urls = data && data.stem_urls; if(!urls) return 0;
    let n = 0;
    for(const d of STEM_DEFS){
      const u = urls[d.id]; if(!u) continue;
      try { const r = await fetch(u); if(!r.ok) continue; const blob = await r.blob(); await idbPut('stem_' + d.id, blob); await this._initStem(d.id, blob); n++; } catch(err){}
    }
    if(n) await this._setStemNames(Object.keys(this._stems || {}));
    return n;
  }
  async _setStemNames(ids){
    const order = STEM_DEFS.map(d => d.id).filter(id => ids.includes(id));
    await new Promise(r => this.updateProject(p => ({ ...p, stemNames: order, stemView: { lanes: [], off: {}, solo: null, ...(p.stemView || {}) } }), r));
  }
  async _initStem(id, blob){
    this._stems = this._stems || {};
    const old = this._stems[id]; if(old){ try { old.audio.pause(); URL.revokeObjectURL(old.url); } catch(e){} }
    const url = URL.createObjectURL(blob), audio = new Audio(url);
    audio.preload = 'auto';
    const st = { url, audio, peaks: null }; this._stems[id] = st;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = this._stemCtx || (this._stemCtx = new AC());
      const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
      const N = (this.state.project.peaks || []).length || 2600, dur = this.state.project.duration || buf.duration;
      // same bins as the master waveform: bin i covers [i/N, (i+1)/N] of the song
      const ch = buf.getChannelData(0), ch2 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : null, sr = buf.sampleRate, peaks = new Array(N).fill(0);
      for(let i = 0; i < N; i++){
        const a = Math.floor(i / N * dur * sr), b = Math.min(ch.length, Math.floor((i + 1) / N * dur * sr)); let m = 0;
        for(let j = a; j < b; j += 2){ const v = Math.abs(ch[j]) + (ch2 ? Math.abs(ch2[j]) : 0); if(v > m) m = v; }
        peaks[i] = ch2 ? m / 2 : m;
      }
      st.peaks = peaks;
    } catch(err){ st.peaks = []; }
    this._draw();
  }
  async _restoreStems(){
    const ids = this.state.project.stemNames || [];
    for(const id of ids){ if(this._stems && this._stems[id]) continue; try { const b = await idbGet('stem_' + id); if(b) await this._initStem(id, b); } catch(err){} }
  }
  // offline route: pick the stem .wav files from ~/shotcaller-prep/<song>/stems
  onLoadStemFiles = async (e) => {
    const files = [...((e.target && e.target.files) || [])]; if(e.target) e.target.value = '';
    let n = 0;
    for(const f of files){
      const base = f.name.toLowerCase().replace(/\.[a-z0-9]+$/, '');
      const d = [...STEM_DEFS].sort((x, y) => y.id.length - x.id.length).find(x => base === x.id || base.endsWith('_' + x.id) || base.includes('(' + x.id + ')') || base.includes(x.id));
      if(!d) continue;
      await idbPut('stem_' + d.id, f); await this._initStem(d.id, f); n++;
    }
    if(!n){ this._notice('No stems found in those files — pick drums.wav, bass.wav, other.wav, vocals*.wav from the prep folder.'); return; }
    await this._setStemNames(Object.keys(this._stems || {}));
    this._pushDock('STEM SEPARATION COMPLETE:', 'stems');
  }
  _stemView(){ const v = this.state.project.stemView || {}; return { lanes: (v.lanes || []).filter(id => this._stems && this._stems[id]), off: v.off || {}, solo: v.solo || null }; }
  _setStemView(fn){ this.updateProject(p => { const v = { lanes: [], off: {}, solo: null, ...(p.stemView || {}) }; return { ...p, stemView: fn(v) }; }, () => this._measure()); }
  // who is audible: master + the stems in view; solo wins; a lane's speaker can switch it off
  _mix(){ const v = this._stemView(), r = {}; ['master', ...v.lanes].forEach(id => { r[id] = v.solo ? v.solo === id : !v.off[id]; }); return r; }
  _syncStems(){
    const st = this._stems; if(!st) return;
    let playing = false, t = 0, rate = 1;
    if(this._ws && this._wsCtx){ playing = true; t = this._wsTime(); rate = this._ws.rate || 1; }
    else if(this.audio && !this.audio.paused){ playing = true; t = this.audio.currentTime; rate = this.audio.playbackRate || 1; }
    const mix = this._mix(), vol = this.state.volume == null ? 1 : this.state.volume, mute = !!this.state.muted;
    for(const id in st){
      const a = st[id].audio; if(!a) continue;
      if(!(playing && mix[id])){ if(!a.paused) a.pause(); continue; }
      if(a.volume !== vol) a.volume = vol; if(a.muted !== mute) a.muted = mute;
      if(a.playbackRate !== rate) a.playbackRate = rate;
      if(Math.abs(a.currentTime - t) > 0.06) a.currentTime = t;
      if(a.paused) a.play().catch(() => {});
    }
    if(this.audio){ const mu = mute || !mix.master; if(this.audio.muted !== mu) this.audio.muted = mu; }
    if(this._ws && this._ws.gain){ const g = (mute || !mix.master) ? 0 : vol; if(this._ws.gain.gain.value !== g) this._ws.gain.gain.value = g; }
  }
  onStemChip = (e) => { const id = e.currentTarget.dataset.id; this._setStemView(v => v.lanes.includes(id) ? { ...v, lanes: v.lanes.filter(x => x !== id), solo: v.solo === id ? null : v.solo } : { ...v, lanes: [...v.lanes, id] }); }
  onLaneClose = (e) => { const id = e.currentTarget.dataset.id; this._setStemView(v => ({ ...v, lanes: v.lanes.filter(x => x !== id), solo: v.solo === id ? null : v.solo })); }
  onLaneSpeaker = (e) => { const id = e.currentTarget.dataset.id; this._setStemView(v => ({ ...v, off: { ...v.off, [id]: !v.off[id] } })); }
  onLaneSolo = (e) => { const id = e.currentTarget.dataset.id; this._setStemView(v => ({ ...v, solo: v.solo === id ? null : id })); }
  // ---------- Lyric Transcription page (2nd page of the lyric sheet) ----------
  // Words laid out under the sheet's section headers, line by line (word counts of each
  // sung line, in order). Shaky words are red. Clicking a word opens the timing popup.
  _txRows(){
    const al = this._alignment, words = (al && al.words) || [];
    const blocks = this.parseLyrics(this.state.project.meta.lyrics || ''), rows = [];
    const sel = this.state.wordEdit != null ? this.state.wordEdit : -1;
    const chip = (w, i) => { const shaky = w.conf != null && w.conf < SHAKY_CONF && !w.approved;
      return { i, word: w.word, t: fmtClock(w.start), title: fmtClock(w.start) + ' \u2192 ' + fmtClock(w.end) + (w.conf != null ? ' \u00b7 confidence ' + Math.round(w.conf * 100) + '%' : '') + (w.approved ? ' \u00b7 checked' : ''),
        style: `cursor:pointer;display:inline-flex;flex-direction:column;align-items:flex-start;gap:1px;margin:0 3px 6px 0;padding:3px 7px;border-radius:6px;border:1px solid ${i === sel ? '#FFFFFF' : shaky ? '#FF3366' : 'var(--line)'};background:${shaky ? 'rgba(255,51,102,.16)' : i === sel ? 'rgba(255,255,255,.10)' : 'var(--panel2)'};color:${shaky ? '#FF6B8B' : w.approved ? '#8FFFD4' : 'var(--txt)'};font-size:13.5px;font-weight:${shaky ? 800 : 600};line-height:1.2;` }; };
    let k = 0;
    const counted = blocks.reduce((t, b) => t + b.lines.reduce((u, l) => u + l.split(/\s+/).filter(Boolean).length, 0), 0);
    if(words.length && Math.abs(counted - words.length) <= Math.max(2, words.length * 0.03)){
      blocks.forEach(b => {
        rows.push({ isHead: true, head: b.label || b.type || 'Section', words: [] });
        b.lines.forEach(l => { const n = l.split(/\s+/).filter(Boolean).length; const ws = words.slice(k, k + n).map((w, j) => chip(w, k + j)); k += n; if(ws.length) rows.push({ isHead: false, head: '', words: ws }); });
      });
      if(k < words.length) rows.push({ isHead: false, head: '', words: words.slice(k).map((w, j) => chip(w, k + j)) });
    } else {
      // transcription not yet matched to the saved sheet: lines by pauses, no headers yet
      let cur = [];
      words.forEach((w, i) => { if(i && w.start - words[i-1].end > 0.9 && cur.length){ rows.push({ isHead: false, head: '', words: cur }); cur = []; } cur.push(chip(w, i)); });
      if(cur.length) rows.push({ isHead: false, head: '', words: cur });
    }
    return rows;
  }
  onLyrPage = (e) => { const n = Number(e.currentTarget.dataset.p) || 0; this.setState({ lyrPage: n, wordEdit: null, ...(n === 1 ? { flashTxPage: false } : {}) }); }
  onWordPick = (e) => { const i = Number(e.currentTarget.dataset.i); this.setState({ wordEdit: this.state.wordEdit === i ? null : i }); }
  onWordClose = () => this.setState({ wordEdit: null });
  onWordPlay = (e) => {
    const i = this.state.wordEdit, w = this._alignment && this._alignment.words; if(i == null || !w || !w[i]) return;
    const wide = e.currentTarget.dataset.wide === '1';
    const a = wide && w[i-1] ? w[i-1].start : w[i].start, b = wide && w[i+1] ? w[i+1].end : w[i].end;
    if(this.marks) delete this.marks.wordplay;
    this.playRange('wordplay', Math.max(0, a - (wide ? 0 : 0.03)), b + (wide ? 0 : 0.03));
  }
  onWordApprove = () => { const i = this.state.wordEdit, w = this._alignment && this._alignment.words; if(i == null || !w || !w[i]) return; w[i].approved = true; this._storeAlignment(this._alignment); this.setState({ wordEdit: null }); }
  // move the whole word (start + end) by dms milliseconds; it stops 1 ms short of its
  // neighbours, which never move
  _nudgeWord(i, dms){
    const ws = this._alignment && this._alignment.words; if(!ws || !ws[i]) return;
    const x = ws[i], prev = ws[i-1], next = ws[i+1], GAP = 0.001; let d = dms / 1000;
    if(d < 0){ let lim = -x.start; if(prev) lim = Math.max(lim, Math.min(0, prev.end + GAP - x.start)); d = Math.max(d, lim); }
    if(d > 0){ const dur = this.state.project.duration || Infinity; let lim = dur - x.end; if(next) lim = Math.min(lim, Math.max(0, next.start - GAP - x.end)); d = Math.min(d, lim); }
    if(!d) return;
    x.start = round3(x.start + d); x.end = round3(x.end + d); x.edited = true; x.approved = true;
    this._timeline = new LyricsTimeline(this._alignment);
    this.setState({ wordTick: (this.state.wordTick || 0) + 1 });
  }
  onNudgeDown = (e) => {
    const i = this.state.wordEdit; if(i == null) return;
    const dir = Number(e.currentTarget.dataset.dir) || 1;
    this._nudgeWord(i, dir);            // a click = 1 ms
    this._nudgeStop();
    // held: after a short pause it keeps going at half real time (2 real ms = 1 ms)
    const t0 = performance.now(); let done = 1;
    this._nudgeTimer = setInterval(() => { const held = performance.now() - t0 - 350; if(held <= 0) return; const want = 1 + Math.floor(held / 2); if(want > done){ this._nudgeWord(i, dir * (want - done)); done = want; } }, 20);
    const up = () => { this._nudgeStop(); this._storeAlignment(this._alignment); };
    this._nudgeUp = up; window.addEventListener('pointerup', up, { once: true }); window.addEventListener('pointercancel', up, { once: true });
  }
  _nudgeStop(){ if(this._nudgeTimer){ clearInterval(this._nudgeTimer); this._nudgeTimer = null; } if(this._nudgeUp){ window.removeEventListener('pointerup', this._nudgeUp); window.removeEventListener('pointercancel', this._nudgeUp); this._nudgeUp = null; } }
  _txVals(){
    const page = this.state.lyrPage || 0, al = this._alignment, ws = (al && al.words) || [], i = this.state.wordEdit, w = i != null ? ws[i] : null;
    const sh = al ? shakyWords(al).length : 0;
    return {
      lyrPage0: page === 0, lyrPage1: page === 1, lyrPage0Disp: page === 0 ? 'flex' : 'none', lyrPage1Disp: page === 1 ? 'flex' : 'none',
      txArrowStyle: 'cursor:pointer;background:rgba(183,125,255,.16);border:1px solid #B77DFF;color:#E0C8FF;border-radius:8px;padding:7px 13px;font-size:12px;font-weight:800;' + (this.state.flashTxPage ? 'animation:mvpblinkwave 1s ease-in-out infinite;box-shadow:0 0 0 3px rgba(183,125,255,.55);' : ''),
      txRows: page === 1 ? this._txRows() : [],
      txEmpty: page === 1 && !ws.length,
      txNote: this.state.alignPending ? '\u23f3 Timing your saved lyrics against the vocal\u2026 (about a minute on CPU)' : ws.length ? ws.length + ' words \u00b7 ' + (sh ? sh + ' shaky (red) to check' : 'no shaky words') + ' \u00b7 click any word to play or nudge it' : '',
      txEmptyNote: this.state.txBusy ? 'Working on it\u2026 the prep service is running.' : 'No word timing yet. It fills in after the prep runs (\u2726 Prep in Tab 1 step 2) and you save the lyric sheet.',
      wordOn: !!w, wordText: w ? w.word : '', wordTimes: w ? fmtClock(w.start) + ' \u2192 ' + fmtClock(w.end) + '  \u00b7  ' + Math.round((w.end - w.start) * 1000) + ' ms' : '',
      wordShaky: !!(w && w.conf != null && w.conf < SHAKY_CONF && !w.approved), wordConf: w && w.conf != null ? 'confidence ' + Math.round(w.conf * 100) + '%' : '',
      onLyrPage: this.onLyrPage, onWordPick: this.onWordPick, onWordClose: this.onWordClose, onWordPlay: this.onWordPlay, onWordApprove: this.onWordApprove, onNudgeDown: this.onNudgeDown,
    };
  }
  _stemVals(){
    const ids = (this.state.project.stemNames || []).filter(id => STEM_DEF[id]), v = this._stemView(), mix = this._mix();
    const notes = this.state.dockNotes || [], note = notes[0] || null;
    const chip = (c, on) => `cursor:pointer;flex:none;box-sizing:border-box;height:28px;min-width:28px;display:flex;align-items:center;justify-content:center;background:${on ? c + '55' : c + '22'};border:1px solid ${c};color:${on ? '#130F17' : c};box-shadow:0 0 ${on ? 10 : 6}px ${c}66;border-radius:6px;padding:2px 6px;font-size:13px;font-weight:700;font-family:'JetBrains Mono';white-space:nowrap;line-height:1;` + (on ? `background:${c};` : '');
    const n = v.lanes.length, rowH = 176 / (n + 1);
    const mini = (c, on) => `cursor:pointer;width:18px;height:${Math.max(12, Math.min(18, rowH - 6))}px;display:flex;align-items:center;justify-content:center;border-radius:4px;border:1px solid ${c};background:${on ? c : c + '1A'};color:${on ? '#130F17' : c};font-size:9px;font-weight:800;line-height:1;padding:0;`;
    const row = (id, c, name) => ({ id, name, closable: id !== 'master',
      rowStyle: `height:${rowH}px;flex:none;overflow:hidden;box-sizing:border-box;display:flex;flex-direction:row;align-items:center;justify-content:flex-end;gap:2px;padding:0 3px;border-top:${id === 'master' ? 'none' : '1px solid ' + c + '66'};`,
      xStyle: mini(c, false), spkStyle: mini(c, !!mix[id] && !(v.off[id])), soloStyle: mini(c, v.solo === id),
      spk: (mix[id] ? '🔊' : '🔇'), spkTitle: (mix[id] ? 'Playing — click to turn ' : 'Silent — click to turn ') + name + (mix[id] ? ' off' : ' on'), soloTitle: (v.solo === id ? 'Un-solo ' : 'Solo ') + name });
    return {
      hasStems: ids.length > 0,
      stemChips: ids.map(id => { const d = STEM_DEF[id]; return { id, sym: d.sym, name: d.name + (v.lanes.includes(id) ? ' — in view (click to hide)' : ' — click to show under the waveform'), style: chip(d.color, v.lanes.includes(id)) }; }),
      hasStemStrip: n > 0,
      stemRows: n ? [row('master', '#F06CB5', 'Master'), ...v.lanes.map(id => row(id, STEM_DEF[id].color, STEM_DEF[id].name))] : [],
      dockNote: note ? note.text : '', hasDockNote: !!note, dockNoteIsStems: !!(note && note.kind === 'stems'),
      dockNoteTitle: note ? (note.kind === 'lyrics' ? 'Open the lyric sheet to review the transcription' : 'Click to dismiss') + (notes.length > 1 ? ' (' + (notes.length - 1) + ' more)' : '') : '',
      dockNoteStyle: 'flex:none;cursor:pointer;border-radius:7px;padding:6px 10px;font-size:10.5px;font-weight:800;letter-spacing:.06em;white-space:nowrap;background:rgba(61,255,176,.12);border:1px solid #3DFFB0;color:#8FFFD4;' + (note && note.kind === 'lyrics' ? 'animation:mvppulse 1.2s ease-in-out infinite;background:rgba(183,125,255,.16);border-color:#B77DFF;color:#E0C8FF;' : ''),
      lyricsBtnFlash: this.state.flashLyrics ? 'animation:mvpblinkwave 1s ease-in-out infinite;box-shadow:0 0 0 3px rgba(183,125,255,.55);' : '',
      prepBtnShort: this.state.txBusy ? '◌ Working…' : '✦ Prep',
    };
  }
  // ♪ Tab 3 step 4 · On the beat: every unlocked lip sync + special card's start and end
  // move to the nearest beat that isn't inside a sung word, the way gap slices are cut.
  // A lip sync card never loses its own first or last word. Shared edges move together
  // and cards never overlap their neighbours. Edges with no safe beat stay put.
  _beatAlignPlan(list){
    const p = this.state.project, beat = p.bpm ? 60 / p.bpm : 0, off = p.beatOffset || 0, M = 0.03;
    if(!beat) return null;
    const words = (this._alignment && this._alignment.words) || [];
    const inWord = (t) => words.some(w => t > w.start + M && t < w.end - M);
    const all = p.sections.filter(s => !s.undated).sort((a, b) => a.start - b.start);
    const tgt = new Set(list.map(s => s.id));
    const own = (s) => words.filter(w => (w.start + w.end) / 2 >= s.start && (w.start + w.end) / 2 <= s.end);
    const plan = {}; let moved = 0, kept = 0;
    const snap = (t, lo, hi) => {
      const k = Math.round((t - off) / beat), c = [];
      for(let j = -4; j <= 4; j++){ const b = off + (k + j) * beat; if(b >= lo - 1e-6 && b <= hi + 1e-6 && b >= 0 && !inWord(b) && Math.abs(b - t) <= beat * 2 + 1e-6) c.push(b); }
      c.sort((x, y) => (Math.abs(x - t) - Math.abs(y - t)) || (x - y));
      return c.length ? round3(c[0]) : null;
    };
    all.forEach((s, i) => {
      if(!tgt.has(s.id)) return;
      const prev = all[i-1], next = all[i+1], ws = s.kind === 'Lyrical' ? own(s) : [];
      const prevNew = prev && plan[prev.id] ? plan[prev.id].end : (prev ? prev.end : 0);
      const shared = prev && Math.abs(prev.end - s.start) < 0.002;
      let a = shared && plan[prev.id] ? plan[prev.id].end : null;
      if(a == null){
        const lo = shared ? Math.max(prev.start + 0.25, prev.locked || !tgt.has(prev.id) ? s.start : 0) : prevNew;
        const hi = Math.min(ws.length ? ws[0].start + M : Infinity, s.end - 0.25);
        a = (shared && (prev.locked || !tgt.has(prev.id))) ? s.start : snap(s.start, lo, hi);
      }
      const nextFixed = next && Math.abs(next.start - s.end) < 0.002 && (next.locked || !tgt.has(next.id));
      let hiE = next ? (Math.abs(next.start - s.end) < 0.002 ? next.end - 0.25 : next.start) : (p.duration || Infinity);
      if(next && next.kind === 'Lyrical'){ const nw = own(next); if(nw.length) hiE = Math.min(hiE, nw[0].start + M); }   // never steal the next card's first word
      let b = nextFixed ? s.end : snap(s.end, Math.max((a ?? s.start) + 0.25, ws.length ? ws[ws.length - 1].end - M : -Infinity), hiE);
      if(a == null){ a = s.start; kept++; } else if(Math.abs(a - s.start) > 0.0005) moved++;
      if(b == null){ b = s.end; kept++; } else if(Math.abs(b - s.end) > 0.0005) moved++;
      plan[s.id] = { start: a, end: b };
    });
    // a shared edge that moved drags its (non-target) neighbour's matching edge along
    return { plan, moved, kept };
  }
  onBeatAlign = () => {
    const p = this.state.project;
    if(!p.bpm){ this.setState({ measureWarn: '⚠ Set the BPM and Beat 1 first (Tab 1) so there is a beat to cut on.' }); return; }
    const picked = this._checkedIn(p.sections || []);
    const list = p.sections.filter(s => !s.undated && !s.locked && (s.kind === 'Lyrical' || s.kind === 'Special') && (!picked.length || picked.includes(s.id)));
    if(!list.length){ this.setState({ measureWarn: 'No unlocked lip sync or special cards to put on the beat.' }); return; }
    const r = this._beatAlignPlan(list); if(!r) return;
    this.updateProject(q => ({ ...q, sections: q.sections.map(s => r.plan[s.id] ? { ...s, start: r.plan[s.id].start, end: r.plan[s.id].end, timeSet: true, onBeat: true } : s) }), () => this._draw());
    const over = this.state.project.sections.filter(s => r.plan[s.id] && this._overMax({ ...s, ...r.plan[s.id] })).length;
    this.setState({ measureWarn: '♪ ' + list.length + ' card' + (list.length === 1 ? '' : 's') + ' on the beat · ' + r.moved + ' edge' + (r.moved === 1 ? '' : 's') + ' moved' +
      (r.kept ? ' · ' + r.kept + ' left where ' + (r.kept === 1 ? 'it was' : 'they were') + ' (no beat without cutting a word)' : '') +
      (over ? ' · ' + over + ' longer than the model max: locking will offer to slice ' + (over === 1 ? 'it' : 'them') : '') + '.' });
  }
  // ---------- generation size: lock gate + beat-cut auto slicing (nested cards) ----------
  // A card longer than its model's max (⚙ Generation rules) can't lock. Approving the
  // slice replaces it with near-even pieces cut on the beat (never inside a sung word),
  // each within the max. The pieces nest in the original card's bracket: the original is
  // kept in project.cardParents[id] and each piece carries gp = that id. Two levels max —
  // re-slicing a piece adds siblings under the same parent.
  _overMax(s){ const r = this._genRuleFor(s); return r && !s.undated && (s.end - s.start) > r.max + 0.0005 ? r : null; }
  _sliceCuts(a, b, max){
    const p = this.state.project, beat = p.bpm ? 60 / p.bpm : 0, off = p.beatOffset || 0, dur = b - a, M = 0.03, MIN = 0.5;
    const words = (this._alignment && this._alignment.words) || [];
    const inWord = (t) => words.some(w => t > w.start + M && t < w.end - M);
    for(let n = Math.max(2, Math.ceil(dur / max - 1e-9)); n <= Math.ceil(dur / max) + 4; n++){
      const cuts = [a]; let ok = true;
      for(let k = 1; k < n; k++){
        const prev = cuts[k-1], target = a + k * dur / n;
        const lo = Math.max(prev + MIN, b - (n - k) * max), hi = Math.min(prev + max, b - MIN);
        if(lo > hi + 1e-6){ ok = false; break; }
        const cand = [];
        if(beat){ for(let t = off + Math.ceil((lo - off) / beat - 1e-9) * beat; t <= hi + 1e-9; t += beat) if(!inWord(t)) cand.push({ t, pri: 0 }); }
        words.forEach((w, i) => { const nx = words[i+1]; if(nx && nx.start - w.end > 0){ const t = (w.end + nx.start) / 2; if(t >= lo && t <= hi) cand.push({ t, pri: 1 }); } });
        cand.sort((x, y) => (x.pri - y.pri) || (Math.abs(x.t - target) - Math.abs(y.t - target)));
        cuts.push(round3(cand.length ? cand[0].t : Math.min(hi, Math.max(lo, target))));
      }
      if(ok && b - cuts[cuts.length - 1] <= max + 0.0005){ cuts.push(round3(b)); return cuts; }
    }
    const n = Math.ceil(dur / max); return Array.from({ length: n + 1 }, (_, k) => round3(a + k * dur / n));
  }
  // lyrics per piece: by word timing when the card's words are timed, else by share of time
  _pieceLyrics(sec, cuts){
    const { flat } = this._cardWords(sec), n = cuts.length - 1, out = Array.from({ length: n }, () => []);
    if(!flat.length) return out.map(() => '');
    const ws = ((this._alignment && this._alignment.words) || []).filter(w => (w.start + w.end) / 2 >= sec.start - 0.05 && (w.start + w.end) / 2 <= sec.end + 0.05);
    const pieceAt = (t) => { for(let k = 0; k < n; k++) if(t < cuts[k+1]) return k; return n - 1; };
    flat.forEach((x, i) => {
      const t = ws.length === flat.length ? (ws[i].start + ws[i].end) / 2 : sec.start + (i + 0.5) / flat.length * (sec.end - sec.start);
      out[pieceAt(t)].push(x);
    });
    return out.map(l => this._wordsText(l));
  }
  _sliceForGen(p, ids, lock){
    const parents = { ...(p.cardParents || {}) }; let sections = [...p.sections], made = 0;
    ids.forEach(id => {
      const s = sections.find(x => x.id === id), r = s && this._overMax(s); if(!r) return;
      const cuts = this._sliceCuts(s.start, s.end, r.max), lyr = this._pieceLyrics(s, cuts);
      const gp = s.gp || s.id;
      if(!s.gp) parents[gp] = { ...s, locked: false };
      const kids = cuts.slice(0, -1).map((a, k) => ({ ...s, id: uid(), start: a, end: cuts[k+1], lyrics: lyr[k], w0: null, w1: null, gp, genModel: r.name,
        timeSet: true, locked: !!lock, pending: false }));
      sections = sections.flatMap(x => x.id === id ? kids : [x]); made += kids.length;
    });
    return { ...p, sections, cardParents: parents, _made: made };
  }
  async _lockGate(ids, lock){
    const over = ids.map(id => this.state.project.sections.find(s => s.id === id)).filter(s => s && !s.locked && this._overMax(s));
    if(!over.length) return ids;
    const r0 = this._overMax(over[0]);
    const msg = over.length === 1
      ? 'This card is ' + fmtMs(over[0].end - over[0].start) + ', longer than ' + r0.name + '’s max of ' + r0.max + 's.\n\nSlice it into ' + (this._sliceCuts(over[0].start, over[0].end, r0.max).length - 1) + ' cards, cut on the beat, each within the max? The lyrics follow their words. The original stays as the bracket around them.'
      : over.length + ' cards are longer than their model’s max shot length.\n\nSlice each one into cards cut on the beat, each within the max? The originals stay as brackets around their pieces.';
    const skip = new Set(over.map(s => s.id));
    if(!await this._ask(msg)){ this.setState({ measureWarn: '⚠ ' + over.length + ' card' + (over.length === 1 ? '' : 's') + ' left unlocked: longer than the model’s max shot length.' }); return ids.filter(id => !skip.has(id)); }
    let made = 0;
    await new Promise(res => this.updateProject(p => { const q = this._sliceForGen(p, over.map(s => s.id), lock); made = q._made; delete q._made; return q; }, res));
    this._draw();
    this.setState({ measureWarn: 'Sliced ' + over.length + ' card' + (over.length === 1 ? '' : 's') + ' into ' + made + ' on the beat' + (lock ? ' and locked them' : '') + '.' });
    return ids.filter(id => !skip.has(id));
  }
  // open / close a sliced card's bracket, and put the original card back
  onGpToggle = (e) => { const id = e.currentTarget.dataset.id; this.setState(st => ({ gpOpen: { ...(st.gpOpen || {}), [id]: !(st.gpOpen || {})[id] } })); }
  onGpUndo = async (e) => {
    const id = e.currentTarget.dataset.id, par = (this.state.project.cardParents || {})[id]; if(!par) return;
    const kids = this.state.project.sections.filter(s => s.gp === id);
    if(kids.some(k => k.locked) && !await this._ask('Undo this slice? Its ' + kids.length + ' cards (some locked) go back to the one original card.')) return;
    this.updateProject(p => { const cp = { ...(p.cardParents || {}) }; delete cp[id];
      const at = p.sections.findIndex(s => s.gp === id);
      const rest = p.sections.filter(s => s.gp !== id); rest.splice(Math.max(0, at), 0, { ...par, locked: false });
      return { ...p, sections: rest, cardParents: cp }; }, () => this._draw());
  }
  // ---------- ⚙ Generation rules: model + max shot length per shot type ----------
  // project.genRules = { types: { lip_words: { model, max }, … } } over the six GEN_TYPES
  // (Denae's card types). Optional: skipped or blank means no size limit. Phase 1
  // generates nothing; the limits only decide how cards lock and slice. The real
  // pipeline's rules come later and will replace these.
  _genRuleFor(s){
    const g = this.state.project.genRules, t = g && g.types && g.types[this._genKey(s)];
    if(!t || !(t.max > 0)) return null;
    const gt = GEN_TYPES.find(x => x[0] === this._genKey(s));
    return { name: (t.model || '').trim() || (gt ? gt[1] + ' (' + gt[2] + ')' : 'this shot type'), max: t.max };
  }
  onOpenGenRules = () => {
    const t = ((this.state.project.genRules || {}).types) || {};
    this.setState({ grOpen: true, grErr: '', grRows: GEN_TYPES.map(([k]) => ({ id: k, model: (t[k] && t[k].model) || '', max: t[k] && t[k].max ? String(t[k].max) : '' })) });
  }
  onGrField = (e) => { const d = e.currentTarget.dataset, v = e.target.value; this.setState(st => ({ grRows: st.grRows.map(r => r.id === d.id ? { ...r, [d.field]: v } : r), grErr: '' })); }
  // copy the first filled row's model + max to every empty row
  onGrFillDown = () => this.setState(st => { const src = st.grRows.find(r => r.model.trim() || r.max.trim()); if(!src) return {};
    return { grRows: st.grRows.map(r => (r.model.trim() || r.max.trim()) ? r : { ...r, model: src.model, max: src.max }) }; });
  onGrSkip = () => { if(!this.state.project.genRules) this.updateProject(p => ({ ...p, genRules: { types: {}, skipped: true } })); this.setState({ grOpen: false }); }
  onGrSave = () => {
    const rows = this.state.grRows || [];
    const bad = rows.find(r => (r.model.trim() || r.max.trim()) && !(parseFloat(r.max) > 0));
    if(bad){ const gt = GEN_TYPES.find(x => x[0] === bad.id); this.setState({ grErr: 'Add a max shot length in seconds for ' + gt[1] + ' · ' + gt[2] + ' (or clear that row).' }); return; }
    const types = {}; rows.forEach(r => { if(parseFloat(r.max) > 0) types[r.id] = { model: r.model.trim(), max: round3(parseFloat(r.max)) }; });
    const n = Object.keys(types).length;
    this.updateProject(p => ({ ...p, genRules: { types } }));
    this.setState({ grOpen: false, measureWarn: n ? 'Generation rules saved for ' + n + ' shot type' + (n === 1 ? '' : 's') + ' · cards longer than their max slice themselves on the beat when you lock them.' : 'No generation rules · cards lock at any length.' });
  }
  _grVals(){
    const st = this.state, g = st.project.genRules, t = (g && g.types) || {};
    const set = Object.keys(t).length;
    let lastGrp = '';
    return { grOpen: !!st.grOpen, grErr: st.grErr || '', grHasErr: !!st.grErr,
      grRows: (st.grRows || []).map(r => { const gt = GEN_TYPES.find(x => x[0] === r.id) || ['', '', ''], col = (KIND_META[gt[1] === 'Lip sync' ? 'Lyrical' : gt[1]] || {}).color || '#9C90A6';
        const head = gt[1] !== lastGrp; lastGrp = gt[1];
        return { ...r, grp: head ? gt[1] : '', desc: gt[2], grpStyle: `font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:${col};min-height:${head ? 14 : 0}px;`, dot: `flex:none;width:8px;height:8px;border-radius:50%;background:${col};` }; }),
      grBtnTitle: 'Generation rules: ' + (set ? set + ' shot type' + (set === 1 ? '' : 's') + ' sized' : 'none set'),
      onOpenGenRules: this.onOpenGenRules, onGrField: this.onGrField, onGrFillDown: this.onGrFillDown, onGrSkip: this.onGrSkip, onGrSave: this.onGrSave };
  }
  // ---------- Tab 1 step 2 dock notices (click to move to the next one) ----------
  _pushDock(text, kind){ this.setState(st => ({ dockNotes: [...(st.dockNotes || []).filter(n => n.kind !== kind), { text, kind }] })); }
  onDockNotice = () => this.setState(st => {
    const q = [...(st.dockNotes || [])], cur = q.shift();
    // the lyrics notice can't be clicked away: it clears when the lyric sheet is reviewed
    if(cur && cur.kind === 'lyrics'){ return { showLyricsModal: true }; }
    return { dockNotes: q };
  });
  // closing the lyric sheet after a transcription = reviewed → show the stems notice
  _afterLyricReview(){
    if(!this.state.flashLyrics) return;
    this.setState(st => ({ flashLyrics: false, dockNotes: (st.dockNotes || []).filter(n => n.kind !== 'lyrics') }), () => {
      if(this.state.project.stemNames && this.state.project.stemNames.length) this._pushDock('STEM SEPARATION COMPLETE:', 'stems');
    });
  }
  // ✴ LYRA — load word timing: prep.json / words.json from tools/prep, or a WhisperX /
  // stable-ts JSON. Feeds Method C of the section detector and auto-populates card
  // lyrics with the split-word dash rule; a prep.json also carries the beat grid.
  onLoadAlignment = (e) => {
    const file = e.target.files && e.target.files[0]; if(!file) return;
    e.target.value = '';
    const rd = new FileReader();
    rd.onload = async () => {
      let data = null;
      try { data = JSON.parse(rd.result); } catch(err){}
      if(!data || typeof data !== 'object'){ this._notice('That file isn’t valid JSON.'); return; }
      try { await this._loadAlignmentData(data, 'file'); }
      catch(err){ this._notice('Could not load the word timing: ' + ((err && err.message) || err)); }
    };
    rd.readAsText(file);
  }
  // populate every shot card's lyrics from the loaded alignment (dash rule on split words)
  onFillLyricsFromAlignment = () => {
    if(!this._timeline){ this._notice('Load word timing first (⏱ Load word timing, or ✦ Prep in Tab 1 step 2).'); return; }
    const tl = this._timeline;
    this.logEvent('lyra_fill_lyrics');
    let filled = 0, split = 0;
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => {
      if(s.locked) return s; // locked cards keep their text
      const slot = tl.matchSlot(s.start, s.end);
      if(!slot || !slot.text) return { ...s, lyrics: '' };
      filled++; if(slot.splitStart || slot.splitEnd) split++;
      return { ...s, lyrics: slot.text };
    }) }), () => this.setState({ measureWarn: '✴ Filled ' + filled + ' card(s) from the alignment' + (split ? ' · ' + split + ' had a word split across a boundary (shown with —)' : '') + '. Locked cards were left untouched.' }));
  }
  onClearMacros = async () => {
    if(this._needChecks('macro', 'remove')) return;
    if(!(this.state.project.macro||[]).length) return;
    const picked = this._checkedIn(this.state.project.macro||[]);
    if(picked.length){
      if(!await this._ask('Remove the ' + picked.length + ' checked macro-section(s)?')) return;
      this.updateProject(p => ({ ...p, macro: (p.macro||[]).filter(m => !picked.includes(m.id)) }), () => { this._draw(); this._clearChecks(picked); });
      return;
    }
    if(!await this._ask('Remove every macro-section? Shot cards are not affected.')) return;
    this.logEvent('clear_macros');
    this.updateProject(p => ({ ...p, macro: [], macroMerges: [], macroSaved: false, macrosComplete: false }), () => this._draw());
  }
  // Get Macro-sections: the user's lyrical boundaries ARE the macro spans. Instrumental
  // music between them is absorbed into the neighbouring section, and the run before the
  // first lyric / after the last becomes the Intro / Outro.
  onMeasureSections = async () => {
    this.logEvent('measure_sections');
    const p = this.state.project, dur = p.duration;
    if(!dur){ alert('Load an audio file or set a song length first.'); return; }
    const gs = this._lyricGroups();
    if(!gs.length){ alert('Set your lyrical boundaries first (Step 1) — Get Macro-sections builds from them.'); return; }
    if((p.macro||[]).length && !await this._ask('Replace the current ' + p.macro.length + ' macro-sections with a layout built from your lyrical boundaries?')) return;

    const bar = this._barSeconds();
    const snapBar = (t) => { if(!bar) return round3(t); const off = p.beatOffset || 0; return round3(Math.max(0, off + Math.round((t - off)/bar)*bar)); };
    const typeOf = (nm) => (SECTION_TYPES.find(x => String(nm||'').toLowerCase().includes(x.type.toLowerCase())) || {}).type || 'Verse';
    const mk = (label, type, st, en) => ({ id: uid(), label, type, color: COLOR_BY_TYPE[type] || '#9C90A6', start: round3(st), end: round3(en), locked: false });

    const out = [];
    // Intro — everything before the first sung word
    const first = gs[0];
    if(first.start > 0.25) out.push(mk('Intro', 'Intro', 0, round3(first.start)));

    for(let i=0;i<gs.length;i++){
      const g = gs[i], next = gs[i+1];
      let st = (i === 0 && first.start <= 0.25) ? 0 : round3(g.start);
      let en;
      if(next){
        // instrumental gap between two lyric groups: split it at the nearest measure so
        // the whole run is absorbed — no orphan sections left between sections
        const gap = next.start - g.end;
        en = gap > 0.05 ? round3(g.end + gap/2) : round3(next.start);
      } else {
        en = round3(g.end);
      }
      const nm = this._cleanSecName(g.label || ('Section ' + (i+1)));
      out.push(mk(nm, typeOf(nm), st, en));
    }
    // the first sung section always opens on beat 1 (Intro ends there too)
    {
      const firstSung = out.find(x => !/^intro$/i.test(x.label));
      if(firstSung){
        // snap to the nearest DOWNBEAT (beat-1 anchored measure line), not the raw offset
        const barS = this._barSeconds();
        let db;
        if(bar && (p.beatOffset || p.beatOffset === 0)){
          const off = p.beatOffset || 0;
          db = round3(Math.max(0, off + Math.round((firstSung.start - off) / bar) * bar));
        } else {
          db = this._firstDownbeat();
        }
        if(db >= 0){
          firstSung.start = db;
          const intro = out.find(x => /^intro$/i.test(x.label));
          if(intro) intro.end = db;
        }
      }
    }
    // Outro — everything after the last sung word
    const last = out[out.length-1];
    if(last && dur - last.end > 0.25) out.push(mk('Outro', 'Outro', last.end, dur));
    else if(last) last.end = dur;
    // gapless + ordered
    out.sort((x,y) => x.start - y.start);
    for(let i=0;i<out.length-1;i++) out[i].end = out[i+1].start;   // ends meet the next exact start

    const final = this._outroTail(out);
    this.updateProject(pr => ({ ...pr, macro: final, macroSaved: true }),
      () => { this.setState({ subTab: 'design', wfStep: 2, activePane: 'macro' }); this._draw(); });
  }
  onDismissMeasureWarn = () => this.setState({ measureWarn: '' });
  // ---------- Step 1 → Step 2 phase model ----------
  // While !macroSaved: macros are the live DRAFT drawn on waveform #1 (movable, gaps OK).
  // Save closes gaps into their own sections, sorts, and flips to waveform #2 (Step 2).
  onSlicesToMacros = () => {
    const p = this.state.project, dur = p.duration;
    if(!dur){ alert('Load audio first.'); return; }
    const guides = (p.sliceGuides||[]).map(g => parseFloat(g.len)).filter(l => l > 0);
    if(!guides.length){ alert('Add marker lines first (Set markers by measures / time).'); return; }
    const len = Math.min.apply(null, guides), off = p.beatOffset || 0;
    const bounds = [0]; if(off > 0.05) bounds.push(round3(off));
    for(let t = off + len; t < dur - 0.05; t += len) bounds.push(round3(t));
    bounds.push(round3(dur));
    const macro = [];
    for(let i=0;i<bounds.length-1;i++) macro.push({ id: uid(), type: 'Verse', label: 'Section ' + (i+1), start: bounds[i], end: bounds[i+1], color: COLOR_BY_TYPE.Verse });
    this.logEvent('markers_to_macros');
    this.updateProject(pr => ({ ...pr, macro, macroSaved: false }));
  }
  onSaveMacros = () => {
    const p = this.state.project, dur = p.duration || 0;
    let macro = [...(p.macro||[])].sort((a,b)=>a.start-b.start);
    if(!macro.length){ alert('Set or get macro-sections first, then Save.'); return; }
    // gaps between/around sections become their own Interlude sections
    const filled = []; let cursor = 0;
    for(const m of macro){
      if(m.start - cursor > 0.3) filled.push({ id: uid(), type: 'Interlude', label: 'Section', start: round3(cursor), end: round3(m.start), color: COLOR_BY_TYPE.Interlude || '#9C90A6' });
      filled.push(m); cursor = m.end;
    }
    if(dur - cursor > 0.3) filled.push({ id: uid(), type: 'Interlude', label: 'Section', start: round3(cursor), end: round3(dur), color: COLOR_BY_TYPE.Interlude || '#9C90A6' });
    this.logEvent('macros_save');
    this.updateProject(pr => ({ ...pr, macro: filled, macroSaved: true }));
    if(this.audio) this.audio.pause();
  }
  onEditMacros = () => this.updateProject(p => ({ ...p, macroSaved: false })); // back to Step 1 waveform
  // Complete: requires every macro locked → sends them to the cards section as brackets
  onCompleteMacros = () => {
    const p = this.state.project;
    if(!(p.macro||[]).length){ alert('No macro-sections to complete.'); return; }
    if(!p.macro.every(m => m.locked)){ alert('Lock every macro-section first — Complete sends the locked structure to your shot cards as brackets.'); return; }
    this.logEvent('macros_complete');
    this._doMacroToCards(null);
    this.setState({ macrosComplete: true, activePane: 'cards' });
  }
  onToggleLyrics = () => this.setState(s => ({ lyricsOpen: !s.lyricsOpen }));
  onSlidePane = (e) => this.setState({ activePane: e.currentTarget.dataset.pane });
  // a list pane shows in every tab once it has something in it (plus the panes the
  // current tab is building)
  _panesAvail(){
    const p = this.state.project, st = this.state.wfStep || 1, out = [];
    if((p.lyricGroups || []).length || st === 2) out.push('lyricbounds');
    if((p.macro || []).length || st === 2) out.push('macro');
    if((p.sections || []).length || st >= 3) out.push('cards');
    return out;
  }
  _paneNow(){ const av = this._panesAvail(), a = this.state.activePane || 'lyricbounds'; return av.includes(a) ? a : (av[0] || 'lyricbounds'); }
  onPaneArrow = (e) => {
    const order = this._panesAvail(); if(!order.length) return;
    const cur = order.indexOf(this._paneNow());
    const d = parseInt(e.currentTarget.dataset.dir, 10);
    const nxt = (cur + d + order.length) % order.length;
    this.setState({ activePane: order[nxt] });
  }
  // Where singing actually starts and stops. Word-level alignment is exact; without it,
  // fall back to a vocal-band energy estimate against the track's own quiet baseline.
  _vocalWindow(buf){
    const al = this._alignment;
    if(al && Array.isArray(al.words) && al.words.length){
      const ws = al.words.filter(w => typeof w.start === 'number' && typeof w.end === 'number');
      if(ws.length) return { first: Math.max(0, ws[0].start), last: ws[ws.length-1].end, exact: true };
    }
    if(!buf) return null;
    const sr = buf.sampleRate, ch = buf.getChannelData(0);
    const hop = Math.round(sr * 0.02), win = hop * 2;
    const n = Math.max(1, Math.floor((ch.length - win) / hop));
    const e = new Float32Array(n);
    for(let i=0;i<n;i++){
      let s = 0, o = i*hop;
      // first difference ≈ high-pass: emphasises voice/consonants over bass and kick
      for(let j=1;j<win;j++){ const d = ch[o+j] - ch[o+j-1]; s += d*d; }
      e[i] = Math.sqrt(s/win);
    }
    const sorted = Float32Array.from(e).sort();
    const med = sorted[Math.floor(n*0.5)] || 0;
    const hi = sorted[Math.floor(n*0.95)] || 0;
    const thr = med + (hi - med) * 0.42;
    const need = Math.max(1, Math.round(0.35 / 0.02));
    let first = null, last = null, run = 0;
    for(let i=0;i<n;i++){ if(e[i] > thr){ if(++run >= need){ first = (i - need + 1) * hop / sr; break; } } else run = 0; }
    run = 0;
    for(let i=n-1;i>=0;i--){ if(e[i] > thr){ if(++run >= need){ last = (i + need) * hop / sr; break; } } else run = 0; }
    if(first == null || last == null || last <= first) return null;
    return { first, last, exact: false };
  }
  // Auto get lyrical sections — same detector as the macro map, but the result lands on
  // the LYRICAL boundary lane (lyricGroups) instead of the macro lane.
  onAutoLyricSections = async () => {
    const p = this.state.project;
    if(!p.duration){ alert('Upload the audio first.'); return; }
    if(!(p.meta.lyrics||'').trim()){ alert('Paste your lyrics first — section headers like [Verse 1] / [Chorus] set the section count and names.'); return; }
    if(this.state.autoLsBusy) return;
    const existing = (p.lyricGroups||[]);
    if(existing.length && !await this._ask('Replace the ' + existing.length + ' existing lyrical section(s) with auto-detected boundaries?')) return;
    this.setState({ autoLsBusy: true });
    try {
      const mod = await import('./mv-section-detector.js');
      const blob = await idbGet('current');
      if(!blob){ alert('Re-upload the audio file to auto-detect lyrical sections.'); return; }
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
      ctx.close();
      const res = mod.autoDetectSections(p.meta.lyrics || '', buf, this._alignment || null);
      const v = res.validation || {};
      if(v.valid === false && (v.errors||[]).length){
        alert('Lyric format needs a fix:\n\n• ' + v.errors.join('\n• '));
        return;
      }
      const secs = (res.sections||[]);
      if(!secs.length){ alert('No lyrical sections could be detected.'); return; }
      let groups = secs.map(s => ({ id: uid(), start: round3(s.startSec), end: round3(s.endSec), locked: false }))
        .filter(g => g.end - g.start > 0.05).sort((a,b)=>a.start-b.start);
      // The sung part of the song owns the lyrical sections. Whatever plays before the
      // first word is an Intro; whatever plays after the last word is an Outro — however
      // long or short, and whether or not that stretch has any words of its own.
      const vw = this._vocalWindow(buf);
      let vocalNote = '';
      if(vw && groups.length){
        const songEnd = round3(p.duration);
        const first = round3(this._snapToBeat(Math.max(0, Math.min(vw.first, groups[0].end - 0.1))));
        const last = round3(this._snapToBeat(Math.max(first + 0.2, Math.min(vw.last, songEnd))));
        // squeeze the detected sections into first → last, keeping their relative widths
        const a0 = groups[0].start, b0 = groups[groups.length-1].end;
        const span0 = Math.max(0.001, b0 - a0), span1 = last - first;
        groups = groups.map(g => ({ ...g,
          start: round3(first + (g.start - a0) / span0 * span1),
          end: round3(first + (g.end - a0) / span0 * span1) }));
        groups[0].start = first;
        groups[groups.length-1].end = last;
        if(first > 0.05) groups.unshift({ id: uid(), start: 0, end: first, locked: false, nameOverride: 'Intro' });
        if(songEnd - last > 0.05) groups.push({ id: uid(), start: last, end: songEnd, locked: false, nameOverride: 'Outro' });
        vocalNote = ' Vocals ' + fmtMs(first) + '–' + fmtMs(last) +
          (vw.exact ? ' (from word timings).' : ' (estimated from the audio — nudge the Intro/Outro edges if it is off).');
      }
      this.logEvent('auto_lyric_sections');
      this.updateProject(pr => ({ ...pr, lyricGroups: groups, lyricBoundsSet: true,
        bpm: (res.audio && res.audio.bpm) ? res.audio.bpm : pr.bpm }),
        () => { this._draw(); this._reflowCardsToGroups(groups); this._syncMacroNames(); this._autoRealign(); });
      const warns = (v.warnings||[]).length ? '\n\nNotes:\n• ' + v.warnings.join('\n• ') : '';
      const low = secs.filter(s => (s.confidence||1) < 0.7).length;
      this.setState({ measureWarn: 'Auto-detected ' + groups.length + ' lyrical section(s) at ' +
        Math.round((res.audio||{}).bpm || p.bpm || 0) + ' BPM.' + vocalNote + (low ? ' ' + low + ' low-confidence — check those edges.' : '') +
        ' Drag any edge to adjust, then lock each one.' + warns });
    } catch(err){
      alert('Auto lyrical sections could not run: ' + ((err && err.message) || err));
    } finally { this.setState({ autoLsBusy: false }); }
  }
  // GO · Carve lyrics — the dedicated lyric sheet, Lyrical carves only. Done returns
  // to the lyrics tab (not the macro tab).
  onGoCarveLyrics = () => {
    if(!(this.state.project.meta.lyrics||'').trim()){ alert('Paste your lyrics first.'); return; }
    this._mapLyricOnly = true;
    this.onGo();
    this.setState({ mappingMode: 'lyrical', mapLyricOnly: true, mapCheckOnly: false, mapReturnTab: 'cards' });
  }
  // Check macro sectioning — the same sheet, read-only for carving: barrier lines only,
  // already placed from the uploaded lyric headers. Drag one only to fix a mistake.
  onCheckMacroSectioning = () => {
    if(!(this.state.project.meta.lyrics||'').trim()){ alert('Paste your lyrics first.'); return; }
    if(!(this.state.project.macro||[]).length){ alert('Create macro-sections first.'); return; }
    this._mapLyricOnly = false;
    this._syncMacroNames();
    this.onGo();
    // snapshot the brackets on entry so Reset restores THESE lines — and only these
    this._mapSnapMacro = JSON.stringify(this.state.project.macro);
    this.setState({ mappingMode: 'check', mapLyricOnly: false, mapCheckOnly: true, mapReturnTab: 'design' });
  }
  onDoneLyricBounds = () => {
    if(this.audio) this.audio.pause();
    this._playUntil = null; this._activeId = null;
    const n = this._reflowCardsToGroups(this.state.project.lyricGroups || []);
    this._syncMacroNames();
    this._autoRealign();
    this.setState({ lbMode: false, playing: false, activePlayId: null,
      ...(n ? { measureWarn: 'Re-timed ' + n + ' shot card(s) into their lyrical sections.' } : {}) },
      () => { this._measure(); this._draw(); });
  }
  // lyrical boundaries → macro-sections (each group becomes a macro of the same name)
  // word-level transcription isn't wired yet → build from the vocal (micro) sections
  onAutoMacroPending = () => this.onMacrosFromLyricSections();
  _waveHint(){
    const st = this.state, tab = st.wfStep || 1;
    const KEYS = 'Ctrl-click start · Click end · Space play · Esc cancel';
    if(st.pendingStart != null) return '● Armed at ' + fmtMs(st.pendingStart) + ' — click where it ends · Esc cancels';
    if(st.lbMode || st.mbMode || st.cardMode) return KEYS;
    const c = tab === 1 ? (st.subStep || 1) : ((st.subStepT||{})[tab] || 1);
    return (({
      1: { 1: 'Upload the song, then paste or import lyrics with [Section] headers.', 2: 'Start the prep service (python tools/prep/prep.py serve), then press ✦ Prep. Stem chips appear here when it finishes.', 3: 'Press ⚑ Beat 1, click the first downbeat.', 4: 'Add beat markers — double-click to drop, click a cap to remove.' },
      2: { 1: 'Create micro sections, check each fits its lyrics, then lock.', 2: 'Create macro sections, check the edges, then lock.', 3: 'Copy sections to shot cards — as they are, or split into shorter shots.' },
      3: { 1: 'Lip sync shots — manual, from lyrics, or auto by ASL.', 2: 'Set each lip sync card: synced to words, vocalizing, or no sync.', 3: 'Special shots — Ctrl/⌘-click to span.', 4: 'Put lip sync + special cards on the beat, then lock. Too long for the model? Locking slices it on the beat.' },
      4: { 1: 'Fill gaps, then slice to ASL.', 2: 'Set J/L cut frames and section patterns.', 3: 'Play each gap slice, lock the keepers.', 4: 'Set routes, clear errors, export.' },
    })[tab] || {})[c] || KEYS;
  }
  // ✦ Auto micro sections from word timing: one micro section per header block of the
  // saved lyric sheet, first sung word's start → last sung word's end. Words are handed
  // to blocks in sheet order by word count (the alignment is of these very lines).
  // Before the first word = Intro, after the last = Outro (word-less, named so).
  _wordBlockSpans(){
    const ws = (this._alignment && this._alignment.words) || [];
    const blocks = this.parseLyrics(this.state.project.meta.lyrics || '').filter(b => b.lines.length);
    if(!ws.length || !blocks.length) return null;
    const counts = blocks.map(b => b.lines.reduce((t, l) => t + l.split(/\s+/).filter(Boolean).length, 0));
    const total = counts.reduce((a, b) => a + b, 0) || 1;
    // a few extra/missing tokens (contractions, hyphens) are spread proportionally
    const scale = ws.length / total;
    let k = 0, acc = 0;
    return blocks.map((b, i) => {
      acc += counts[i];
      const to = i === blocks.length - 1 ? ws.length : Math.min(ws.length, Math.round(acc * scale));
      const part = ws.slice(k, Math.max(k, to)); k = Math.max(k, to);
      if(!part.length) return null;
      // a detached bit of this header's vocals (a long rest first) is its own micro section
      const bar = this._barSeconds(), GAP = bar ? Math.max(2 * bar, 2.5) : 4, parts = [[part[0]]];
      for(let j = 1; j < part.length; j++){ if(part[j].start - part[j-1].end >= GAP) parts.push([]); parts[parts.length - 1].push(part[j]); }
      return { label: b.label, start: round3(part[0].start), end: round3(part[part.length - 1].end),
        parts: parts.map(q => ({ start: round3(q[0].start), end: round3(q[q.length - 1].end) })) };
    });
  }
  _microFromWords(quiet){
    const spans = this._wordBlockSpans();
    if(!spans || spans.some(s => !s)){
      if(!quiet) this._notice(spans ? 'Some lyric sections have no timed words yet. Check the Lyric Transcription page, or use Manual create micro sections.' : 'Micro sections need word timing: upload the audio with the prep service running, save the lyric sheet, then try again.');
      return false;
    }
    const songEnd = round3(this.state.project.duration || spans[spans.length - 1].end);
    const groups = spans.flatMap(s => s.parts.map((q, j) => ({ id: uid(), start: q.start, end: Math.max(q.end, round3(q.start + 0.05)), locked: false, fromWords: true, ...(j ? { extraOf: true } : {}) })));
    // neighbouring blocks may not overlap: a block ends where the next one's first word starts
    for(let i = 0; i < groups.length - 1; i++) if(groups[i].end > groups[i+1].start) groups[i].end = groups[i+1].start;
    if(groups[0].start > 0.05) groups.unshift({ id: uid(), start: 0, end: groups[0].start, locked: false, nameOverride: 'Intro' });
    const last = groups[groups.length - 1].end;
    if(songEnd - last > 0.05) groups.push({ id: uid(), start: last, end: songEnd, locked: false, nameOverride: 'Outro' });
    this.logEvent('auto_micro_from_words');
    this.updateProject(pr => ({ ...pr, lyricGroups: groups, lyricBoundsSet: true }),
      () => { this._draw(); this._reflowCardsToGroups(groups); this._syncMacroNames(); this._autoRealign(); });
    { const extra = groups.filter(g => g.extraOf).length; this.setState({ measureWarn: spans.length + ' micro section(s) from your word timing (first word → last word of each lyric section)' + (extra ? ' + ' + extra + ' detached vocal bit' + (extra === 1 ? '' : 's') + ' as extra micro section' + (extra === 1 ? '' : 's') + ' under the same header' : '') + '. Check each one, then lock.' }); }
    return true;
  }
  onAutoMicroPending = async () => {
    if((this.state.project.lyricGroups || []).length && !await this._ask('Replace the existing micro sections with ones built from the word timing?')) return;
    this._microFromWords(false);
  }
  // Tab 2: micro sections are ready when you arrive; macro sections first appear at step 2.
  // Never overwrites existing work.
  _readySections(){
    const st = this.state, p = st.project;
    if((st.wfStep || 1) !== 2) return;
    if(!(p.lyricGroups || []).length){ if(!this._microFromWords(true)) return; }
    if((((st.subStepT || {})[2]) || 1) === 2 && !(p.macro || []).length && (this.state.project.lyricGroups || []).length) this.onMacrosFromLyricSections();
  }
  onMacrosFromLyricSections = async () => {
    const allGs = this._lyricGroups().filter(g => !g.extraOf);   // a detached bit belongs to its header's macro
    const pickedL = this._checkedIn(allGs);
    const gs = pickedL.length ? allGs.filter(g => pickedL.includes(g.id)) : allGs;
    if(!gs.length){ alert('Set some lyrical boundaries first.'); return; }
    if((this.state.project.macro||[]).length && !await this._ask('Replace the existing macro-sections with your lyrical boundaries?')) return;
    // each macro runs from its lyric section's start to the NEXT section's start, so the
    // whole track is covered with no gaps; the last one runs out to the end of the song.
    const songEnd = this.state.project.duration || (gs[gs.length-1].end);
    // each macro BEGINS on the closest red (bar) line at or LEFT of its micro section's
    // start — so it holds the whole micro section, reaching back to that measure mark
    const starts = [];
    const beat1 = (this.state.project.beatOffset || 0) > 0.01 ? round3(this.state.project.beatOffset) : 0;
    gs.forEach((g,i) => {
      let t = this._floorBar(g.start);
      if(i === 0 && t < beat1) t = beat1;   // the Intro starts at Beat 1; before it is the Lead-in
      if(i > 0 && t <= starts[i-1] + 0.05) t = round3(starts[i-1] + (this._barSeconds() || 0.5));
      starts.push(t);
    });
    const macro0 = gs.map((g,i) => {
      const nm = this._cleanSecName(g.label || 'Section');
      const t = (SECTION_TYPES.find(x => nm.toLowerCase().includes(x.type.toLowerCase())) || {}).type || 'Verse';
      // MEASURE-FIRST: the macro locks to the nearest Beat-1 downbeats. A vocal that
      // starts ahead of its downbeat is a J-cut lead; one that runs past is an L-cut hang.
      const rawEnd = (i < gs.length - 1) ? gs[i+1].start : songEnd;
      let ms = starts[i], me = (i < gs.length - 1) ? starts[i+1] : round3(songEnd);
      if(me - ms < 0.05) me = round3(ms + (this._barSeconds() || 0.5));
      const lead = Math.max(0, round3(ms - g.start)), hang = Math.max(0, round3(g.end - me));
      return { id: uid(), label: nm, type: t, color: COLOR_BY_TYPE[t] || '#9C90A6',
        start: ms, end: me, locked: false, microId: g.id,   // named after THIS micro section, always
        jl: { lead, hang, inType: lead > 0.02 ? 'j_cut' : (g.start - ms > 0.02 ? 'delayed_vocal_entry' : 'hard_cut'), outType: hang > 0.02 ? 'l_cut' : 'hard_cut',
              leadF: this._F(lead), hangF: this._F(hang) } };
    });
    this.logEvent('macros_from_lyric_sections');
    // everything before the first lyrical section is its own Intro macro, lyrics or not
    const first = macro0.length ? macro0[0].start : 0;
    const b1 = (this.state.project.beatOffset || 0) > 0.01 ? round3(this.state.project.beatOffset) : 0;
    if(first - b1 > 0.05){
      macro0.unshift({ id: uid(), label: 'Intro', type: 'Intro', color: COLOR_BY_TYPE.Intro || '#6E8BFF',
        start: b1, end: round3(first), locked: false, fixedName: true });
    }
    if(b1 > 0.05){
      macro0.unshift({ id: uid(), label: 'Lead-in', type: 'Intro', color: '#6A5E72',
        start: 0, end: b1, locked: false, leadIn: true, fixedName: true });
    }
    {
      const bar = this._barSeconds(), off = this.state.project.beatOffset || 0;
      const last = macro0[macro0.length - 1];
      if(bar && last){
        // mirror of the Lead-in: whatever plays after the song's last full bar line
        const phraseEnd = round3(off + Math.floor((songEnd - off) / bar + 1e-6) * bar);
        if(phraseEnd > last.start + bar * 0.5 && songEnd - phraseEnd > 0.05){
          last.end = phraseEnd;
          macro0.push({ id: uid(), label: 'Lead-out', type: 'Outro', color: '#6A5E72',
            start: phraseEnd, end: round3(songEnd), locked: false, fixedName: true });
        }
      }
    }
    const macro = this._nameMacrosFromLyrics(macro0);   // names copied straight from the micro sections
    this.updateProject(p => ({ ...p, macro, macroSaved: true }), () => { this.setState(st => ({ subTab: 'design', wfStep: 2, subStepT: { ...(st.subStepT||{}), 2: 2 }, activePane: 'macro' })); this._draw(); });
  }
  // Macro titles come from the uploaded lyric sheet by way of the lyrical boundaries:
  // whichever lyrical section sits inside a macro names it. Macros with no lyrical
  // section inside read Intro (before the first), Outro (after the last), Interlude
  // (between two). Returns a NEW list — start/stop are never touched.
  _nameMacrosFromLyrics(list){
    const gs = this._lyricGroups();
    if(!gs.length) return list;
    // only groups that actually carry lyrics can name a macro
    const sung = gs.filter(g => g.blockIdx != null);
    if(!sung.length) return list;
    const firstG = sung[0].start, lastG = sung[sung.length-1].end;
    const ordered = [...list].sort((a,b)=>a.start-b.start);
    const gById = {}; gs.forEach(g => { gById[g.id] = g; });
    const fromMicro = (m) => m.microId && gById[m.microId] ? this._cleanSecName(gById[m.microId].name || '') : null;
    // pass 1: the base name each macro derives from the lyric sheet
    const bases = ordered.map(m => {
      // greatest time overlap wins, so a short macro sitting in a gap keeps its real name
      let best = null, bestOv = 0;
      sung.forEach(g => {
        const ov = Math.min(m.end, g.end) - Math.max(m.start, g.start);
        if(ov > bestOv){ bestOv = ov; best = g; }
      });
      if(m.fixedName) return this._normSecName(m.label);
      const own = fromMicro(m); if(own) return own;          // made from a micro section → its exact name
      if(best && bestOv > 0.02) return this._cleanSecName(best.name || '');
      if(m.end <= firstG + 0.02) return 'Intro';
      if(m.start >= lastG - 0.02) return 'Outro';
      return 'Interlude';
    });
    // pass 2: several macros can share one lyrical section (a chorus split across three
    // brackets). Keep whatever suffix the macro already carries; otherwise letter them.
    const total = {};
    bases.forEach(b => { total[b] = (total[b] || 0) + 1; });
    const seen = {};
    return ordered.map((m, i) => {
      const base = bases[i];
      let nm = base;
      // no a / b / c lettering — a repeated section keeps the sheet's plain name
      const t = (SECTION_TYPES.find(x => base.toLowerCase().includes(x.type.toLowerCase())) || {}).type
        || (base === 'Interlude' ? 'Interlude' : 'Verse');
      return { ...m, label: nm, type: t, color: m.colorSet ? m.color : (COLOR_BY_TYPE[t] || m.color) };
    });
  }
  // Keep macro titles true to the lyric sheet without a button: re-derive them whenever
  // the boundaries that define them have just been set or are about to be reviewed.
  _syncMacroNames(cb){
    const p = this.state.project;
    if(!(p.macro||[]).length || !this._lyricGroups().length){ if(cb) cb(); return; }
    const next = this._nameMacrosFromLyrics(p.macro);
    const cur = [...p.macro].sort((a,b)=>a.start-b.start);
    if(next.every((m,i) => m.label === cur[i].label)){ if(cb) cb(); return; }
    this.updateProject(pr => ({ ...pr, macro: next }), () => { this._draw(); if(cb) cb(); });
  }
  // "LS7 - Chorus C" → "Chorus C"; macro titles carry the section name only
  // strip a leftover " a" / " b" lettering from a section name ("Chorus b" → "Chorus")
  _dropLetter(nm){
    const m = String(nm||'').match(/^(.*\S)\s+[a-hA-H]$/);
    if(!m) return nm;
    const w = m[1].trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z-]/g,'');
    return (HEADER_WORDS.has(w) || /^(pre|post)-?chorus/.test(w) || /^lead-?(in|out)$/.test(w)) ? m[1].trim() : nm;
  }
  _cleanSecName(nm){ return this._normSecName(String(nm||'').replace(/^\s*LS\s*\d*\s*[-–—]\s*/i, '').trim()) || 'Section'; }
  // house naming: never a trailing a/b/c · verses keep the number from the lyric sheet ·
  // Chorus / Pre-Chorus / Post-Chorus are always plain, never numbered
  _normSecName(nm){
    let n = this._dropLetter(String(nm || '').trim());
    n = n.replace(/^(.*\d)\s?[a-hA-H]$/, '$1');                 // "Verse 1a" → "Verse 1"
    const m = n.match(/^(pre[\s-]?chorus|post[\s-]?chorus|chorus)\s*[-–.]?\s*(\d+[a-h]?|[a-h]|i{1,3}|iv|v)?\s*$/i);
    if(m) return /^pre/i.test(m[1]) ? 'Pre-Chorus' : /^post/i.test(m[1]) ? 'Post-Chorus' : 'Chorus';
    return n;
  }
  // one pass over names already stored in the project (macros, micro overrides, card titles)
  _cleanStoredNames(){
    const p = this.state.project; let hit = 0;
    const fix = (v) => { if(typeof v !== 'string' || !v) return v; const n = this._normSecName(v); if(n !== v) hit++; return n; };
    const macro = (p.macro||[]).map(m => (m.label && fix(m.label) !== m.label) ? { ...m, label: this._normSecName(m.label) } : m);
    const lg = (p.lyricGroups||[]).map(g => (g.nameOverride && this._normSecName(g.nameOverride) !== g.nameOverride) ? { ...g, nameOverride: this._normSecName(g.nameOverride) } : g);
    const fixCards = (cs) => (cs||[]).map(c => (c.title && /^(pre[\s-]?chorus|post[\s-]?chorus|chorus|verse|intro|outro|bridge|hook|interlude|breakdown|drop|build)\b/i.test(c.title) && this._normSecName(c.title) !== c.title) ? { ...c, title: this._normSecName(c.title) } : c);
    const sections = fixCards(p.sections);
    const tabs = (p.cardTabs||[]).map(t => t.cards ? { ...t, cards: fixCards(t.cards) } : t);
    const before = JSON.stringify([p.macro, p.lyricGroups, p.sections, p.cardTabs]);
    const after = JSON.stringify([macro, lg, sections, tabs]);
    if(before === after) return;
    this.updateProject(pr => ({ ...pr, macro, lyricGroups: lg, sections, cardTabs: tabs }));
  }
  // everything AFTER the final chorus becomes an Outro (lyrics allowed, numbered if several)
  _outroTail(list){
    let lastChorus = -1;
    list.forEach((x,i) => { if(/chorus|hook/i.test(x.label||'')) lastChorus = i; });
    if(lastChorus < 0) return list;
    const tail = list.slice(lastChorus + 1).filter(x => !x.fixedName).length;
    if(tail <= 0) return list;
    let n = 0;
    return list.map((x,i) => {
      if(i <= lastChorus || x.fixedName) return x;
      n++;
      const nm = tail > 1 ? ('Outro ' + n) : 'Outro';
      return { ...x, label: nm, type: 'Outro', color: COLOR_BY_TYPE['Outro'] || x.color };
    });
  }
  // first downbeat: the set beat-1 offset, else the best-judgement first strong beat
  _firstDownbeat(){
    const p = this.state.project;
    if(p.beatOffset && p.beatOffset > 0.01) return round3(p.beatOffset);
    const bar = this._barSeconds();
    if(!bar) return 0;
    const nov = this._novelty, sr = this._noveltySr;
    if(nov && nov.length && sr){
      let best = 0, bestV = -1;
      const lim = Math.min(nov.length, Math.ceil(bar * 4 * sr));
      for(let i=0;i<lim;i++){ if(nov[i] > bestV){ bestV = nov[i]; best = i; } }
      return round3(best / sr);
    }
    return 0;
  }
  // ---------- in-app dialogs (browser dialogs are blocked in the published page) ----------
  _openDlg(d){ return new Promise(res => { if(this._dlgRes) this._dlgRes(d.kind === 'prompt' ? null : false); this._dlgRes = res; this.setState({ dlg: d }); }); }
  _ask(msg){ return this._openDlg({ kind: 'confirm', msg: String(msg) }); }
  _askText(msg, def){ return this._openDlg({ kind: 'prompt', msg: String(msg), value: def == null ? '' : String(def) }); }
  _notice(msg){ if(this.state.dlg && this.state.dlg.kind !== 'alert'){ this.setState({ measureWarn: String(msg) }); return; } this._openDlg({ kind: 'alert', msg: String(msg) }); }
  _closeDlg(v){ const r = this._dlgRes; this._dlgRes = null; this.setState({ dlg: null }); if(r) r(v); }
  onDlgOk = () => { const d = this.state.dlg; if(!d) return; this._closeDlg(d.kind === 'prompt' ? (d.value || '') : true); }
  onDlgCancel = () => { const d = this.state.dlg; if(!d) return; this._closeDlg(d.kind === 'prompt' ? null : false); }
  onDlgText = (e) => { const v = e.target.value; this.setState(st => st.dlg ? { dlg: { ...st.dlg, value: v } } : null); }
  onDlgKey = (e) => { if(e.key === 'Enter'){ e.preventDefault(); this.onDlgOk(); } else if(e.key === 'Escape'){ e.preventDefault(); this.onDlgCancel(); } }
  // Tab 3 step 4: lock every Lip Sync or every Special card in one go (cards over the lock limit stay open)
  onLockKind = async (e) => {
    const kind = e.currentTarget.dataset.kind, name = kind === 'Special' ? 'Special' : 'Lip Sync';
    const max = this.maxLockSeconds();
    const all = this.state.project.sections.filter(s => !s.undated && s.kind === kind);
    if(!all.length){ this.setState({ measureWarn: 'No ' + name + ' shot cards to lock.' }); return; }
    const fit = await this._lockGate(all.filter(s => !s.locked).map(s => s.id), true);
    const ok = this.state.project.sections.filter(s => fit.includes(s.id) && !(max > 0 && s.end - s.start > max)), ids = new Set(ok.map(s => s.id)), over = fit.length - ok.length;
    this.updateProject(p => ({ ...p, sections: p.sections.map(s => ids.has(s.id) ? { ...s, locked: true, pending: false } : s) }), () => this._draw());
    this.setState({ measureWarn: '\u{1F512} Locked ' + ok.length + ' ' + name + ' shot card' + (ok.length === 1 ? '' : 's') + (over ? ' \u00b7 ' + over + ' over the ' + max + 's limit left open' : '') + '.' });
  }
  onLockAllLyric = () => {
    if(this._needChecks('lyrics', 'lock')) return;
    const all = this._lyricGroups();
    const picked = this._checkedIn(all);
    const gs = picked.length ? all.filter(g => picked.includes(g.id)) : all;
    const any = gs.some(g => g.locked);
    if(picked.length){
      const empties = gs.filter(g => !any && this._lyricIsEmpty(g)).map(g => g.id);
      this.updateProject(p => ({ ...p, lyricGroups: (p.lyricGroups||[]).map(g =>
        (picked.includes(g.id) && !empties.includes(g.id)) ? { ...g, locked: !any } : g) }), () => { this._draw(); this._flashLyric(empties); });
      return;
    }
    if(!any){
      const empties = gs.filter(g => this._lyricIsEmpty(g)).map(g => g.id);
      this.updateProject(p => ({ ...p, lyricGroups: (p.lyricGroups||[]).map(g =>
        empties.includes(g.id) ? g : { ...g, locked: true }) }), () => { this._draw(); this._flashLyric(empties); });
      return;
    }
    this.updateProject(p => ({ ...p, lyricGroups: (p.lyricGroups||[]).map(g => ({ ...g, locked: false })) }), () => this._draw());
  }
  _unusedLockAllLyric = () => this.updateProject(p => {
    const any = (p.lyricGroups||[]).some(g => g.locked);
    return { ...p, lyricGroups: (p.lyricGroups||[]).map(g => ({ ...g, locked: !any })) };
  }, () => this._draw());
  onJumpMacroWave = (e) => {
    const id = e.currentTarget.dataset.id;
    const m = (this.state.project.macro||[]).find(x => x.id === id); if(!m) return;
    this.marker = m.start; this._clickStart = m.start; this.seek(m.start);
    const el = this.scrollRef && this.scrollRef.current;
    if(el){
      const w = this.state.timelineWidth || el.scrollWidth;
      el.scrollLeft = (m.start / (this.state.project.duration||1)) * w - el.clientWidth/2;
      const r = el.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + r.top - 100, behavior: 'smooth' });
    }
  }
  onOpenLyricsModal = () => this.setState({ showLyricsModal: true });
  onCloseLyricsModal = async () => {
    // shaky words left on the Lyric Transcription page → say so before closing
    if(this._alignment && ((this._alignment.meta || {}).mode !== 'transcribe') && shakyWords(this._alignment).length && !this._txCloseOk){
      const n = shakyWords(this._alignment).length;
      const review = await this._ask('\u201cShaky\u201d words exist (' + n + ').\n\nPlease review the Lyric Transcription page (\u2192) to fix or approve the results.\n\nOK = review them now \u00b7 Cancel = close anyway');
      if(review){ this.setState({ lyrPage: 1, flashTxPage: false }); return; }
      this._txCloseOk = true;
    }
    this._closeLyricsModal();
  }
  _closeLyricsModal = () => this.setState({ showLyricsModal: false, lyrPage: 0, wordEdit: null }, () => {
    this._txCloseOk = false;
    this._afterLyricReview();
    if((this.state.wfStep||1) === 1 && (this.state.subStep||1) === 1 && (this.state.project.meta.lyrics||'').trim() && this.state.project.duration) this._advanceSub(3);
  });
  onToggleLbLock = (e) => {
    const id = e.currentTarget.dataset.id;
    const g0 = this._lyricGroups().find(x => x.id === id);
    if(g0 && !g0.locked && this._lyricIsEmpty(g0)){ this._flashLyric([id]); return; }
    this.updateProject(p => ({ ...p, lyricGroups: (p.lyricGroups||[]).map(g => g.id === id ? { ...g, locked: !g.locked } : g) }), () => { this._draw(); this._maybeAutoMacros(); });
  }
  // when every lyrical section is locked, fill in any macros that don't exist yet
  _maybeAutoMacros(){
    const p = this.state.project, gs = p.lyricGroups || [];
    if(!gs.length || !gs.every(g => g.locked)) return;
    if((p.macro||[]).length) return;               // never overwrite existing macro work
    if(this._autoMacrosDone) return;
    this._autoMacrosDone = true;
    if(typeof this.onLyraSectionMap === 'function') this.onLyraSectionMap();
  }
  onLbDot = (e) => {
    const id = e.currentTarget.dataset.id, i = +e.currentTarget.dataset.i;
    const gs = [...(this.state.project.lyricGroups||[])].sort((a,b)=>a.start-b.start);
    const g = (id && gs.find(x => x.id === id)) || gs[i]; if(!g) return;
    this._focusSpan(g.start, g.end, st => ({ view: 'timeline', wfStep: 2, subStepT: { ...(st.subStepT||{}), 2: 1 }, activePane: 'lyricbounds' }), g.id);
  }
  // micro-card time boxes: typing only drafts; the time is applied on Enter or when you leave the box
  onLbDraft = (e) => { this._lbDraft = this._lbDraft || {}; this._lbDraft[e.currentTarget.dataset.id + '|' + e.currentTarget.dataset.field] = e.target.value; }
  onLbTimeKey = (e) => { if(e.key === 'Enter'){ e.preventDefault(); this.onLbTime(e); } else if(e.key === 'Escape'){ const el = e.currentTarget; if(this._lbDraft) delete this._lbDraft[el.dataset.id + '|' + el.dataset.field]; el.value = el.dataset.v || ''; el.blur(); } }
  onLbTime = (e) => {
    const id = e.currentTarget.dataset.id, f = e.currentTarget.dataset.field, el = e.currentTarget;
    const key = id + '|' + f, raw = (this._lbDraft || {})[key] != null ? this._lbDraft[key] : el.value;
    if(this._lbDraft) delete this._lbDraft[key];
    if(String(raw).trim() === String(el.dataset.v || '').trim()) return;
    const v = parseClock(raw);
    if(isNaN(v)){ el.value = el.dataset.v || ''; this.setState({ measureWarn: '⚠ That isn’t a time — type digits like 00:01:500.' }); return; }
    // exactly the time typed — no snapping, and neighbours are left alone. If the new start lands
    // at/after the end (or the end at/before the start), the other edge moves with it so the
    // section keeps its length.
    const dur = this.state.project.duration || Infinity, t = round3(Math.max(0, Math.min(dur, v)));
    const g0 = (this.state.project.lyricGroups || []).find(g => g.id === id);
    if(!g0){ return; } if(g0.locked){ el.value = el.dataset.v || ''; this.setState({ measureWarn: '⚠ This section is locked — unlock it to change its times.' }); return; }
    const len = Math.max(0.05, g0.end - g0.start);
    let a = g0.start, b = g0.end;
    if(f === 'start'){ a = t; if(b <= a + 0.01) b = round3(Math.min(dur, a + len)); }
    else { b = t; if(b <= a + 0.01) a = round3(Math.max(0, b - len)); }
    this.updateProject(p => ({ ...p, lyricGroups: (p.lyricGroups||[]).map(g => g.id === id ? { ...g, start: a, end: b } : g).sort((x,y)=>x.start-y.start) }), () => { this._draw(); this.setState({ measureWarn: 'Section set to ' + fmtClock(a) + ' → ' + fmtClock(b) + '.' }); });
  }
  onToggleMacroOpen = () => this.setState(s => ({ macroOpen: !s.macroOpen }));
  onToggleCardsOpen = () => this.setState(s => ({ cardsOpen: !s.cardsOpen }));
  // ---------- manual "Set macro sections" mode ----------
  // Press play, then double-click a measure marker at each section boundary. Section
  // titles come from the pasted lyrics, filling the waveform title bar left→right.
  onStartSetMacro = async () => {
    const p = this.state.project;
    if(!p.duration){ alert('Load an audio file first.'); return; }
    if((p.macro||[]).length){
      if(p.macro.some(m => m.locked)){ alert('Some brackets are locked. Unlock all, then Clear before setting macro sections manually.'); return; }
      if(!await this._ask('Setting macro sections manually will replace the current ' + p.macro.length + ' brackets. Continue?')) return;
    }
    const blocks = this.parseLyrics(p.meta.lyrics);
    let names = blocks.length ? blocks.map(b => b.label || b.type) : ['Verse','Chorus','Verse','Chorus','Bridge','Outro'];
    // every song opens with an Intro (unless the lyrics already start on one)
    if(!/^intro/i.test(names[0]||'')) names = ['Intro', ...names];
    this.logEvent('set_macro_start');
    this.seek(0);
    this._setMacroFollow = true;
    this.setState({ setMacroActive: true, setMacroNames: names, setMacroBounds: [0], setMacroIdx: 0, zoom: Math.max(this.state.zoom, 6) }, () => { this._measure(); this._draw(); });
  }
  // called on double-space (or double-click) while the mode is active — records the
  // END of the current section at the playhead, snapped to the nearest measure mark
  _setMacroBoundary(t){
    const st = this.state;
    const bounds = st.setMacroBounds || [0];
    const snapped = this._snapToBar(round3(Math.max(0, Math.min(this.state.project.duration, t))));
    if(snapped <= bounds[bounds.length-1] + 0.05) return; // must move forward
    const names = st.setMacroNames || [];
    if(bounds.length - 1 >= names.length) return; // all sections placed
    this.setState({ setMacroBounds: [...bounds, snapped], setMacroIdx: bounds.length }, () => this._draw());
  }
  onSaveSetMacro = () => {
    const st = this.state, p = this.state.project, dur = p.duration;
    let bounds = [...(st.setMacroBounds || [0])];
    const names = st.setMacroNames || [];
    if(bounds[bounds.length-1] < dur - 0.05) bounds.push(round3(dur)); // close final section at song end
    const macro = [];
    for(let i=0;i<bounds.length-1 && i<names.length;i++){
      const h = this.headerType(names[i]);
      const ty = h ? h.type : 'Verse';
      macro.push({ id: uid(), type: ty, label: names[i], start: round3(bounds[i]), end: round3(bounds[i+1]), color: COLOR_BY_TYPE[ty] || COLOR_BY_TYPE.Verse });
    }
    if(!macro.length){ alert('Set at least one boundary first (double-click a measure marker while the song plays).'); return; }
    this.logEvent('set_macro_save');
    this.updateProject(pr => ({ ...pr, macro }));
    this.setState({ setMacroActive: false, setMacroBounds: [0], setMacroIdx: 0 });
    if(this.audio) this.audio.pause();
  }
  onCancelSetMacro = () => { this.setState({ setMacroActive: false, setMacroBounds: [0], setMacroIdx: 0 }); if(this.audio) this.audio.pause(); }
  onResetSetMacro = () => { this.setState({ setMacroBounds: [0], setMacroIdx: 0 }, () => this._draw()); if(this.audio){ this.audio.pause(); this.seek(0); } }
  layoutFromTags(blocks, dur){
    const out = blocks.map(b => ({ type: b.type, label: b.label, lyrics: b.lines.join('\n'), start: b.start, end: b.end, w: Math.max(1, b.lines.length) }));
    let i = 0;
    while(i < out.length){
      if(out[i].start != null && out[i].end != null){ i++; continue; }
      const runStart = i;
      while(i < out.length && !(out[i].start != null && out[i].end != null)) i++;
      const prevEnd = runStart > 0 ? out[runStart-1].end : 0;
      const nextStart = i < out.length ? out[i].start : dur;
      const run = out.slice(runStart, i);
      const wsum = run.reduce((a,b)=>a+b.w, 0);
      let t = prevEnd;
      for(const b of run){ const w = Math.max(0.05, nextStart - prevEnd) * b.w / wsum; b.start = t; b.end = t + w; t += w; }
    }
    let cursor = 0;
    for(const b of out){
      b.start = Math.max(cursor, Math.min(dur, b.start));
      b.end = Math.max(b.start + 0.05, Math.min(dur, Math.max(b.end, b.start + 0.05)));
      cursor = b.end;
    }
    return out;
  }

  // ---------- onset detection (drives Autopilot boundaries) ----------
  noveltyData(){ return (this._novelty && this._novelty.length) ? { nov: this._novelty, sr: this._noveltySr } : null; }
  // Snap an estimated time to a real vocal/instrument ONSET near it. Uses an adaptive
  // threshold (mean + k·std) over the search window and picks the most prominent local
  // peak, lightly biased toward the estimate. Returns tEst unchanged if no audio novelty.
  snapToOnset(tEst, window, minT){
    const d = this.noveltyData(); if(!d) return tEst;
    const { nov, sr } = d;
    const lo = Math.max(0, Math.floor((tEst - window) * sr));
    const hi = Math.min(nov.length - 1, Math.ceil((tEst + window) * sr));
    if(hi - lo < 2) return tEst;
    let mean = 0; for(let i=lo;i<=hi;i++) mean += nov[i]; mean /= (hi - lo + 1);
    let vr = 0; for(let i=lo;i<=hi;i++){ const x = nov[i] - mean; vr += x*x; } vr /= (hi - lo + 1);
    const thr = mean + 1.1 * Math.sqrt(vr);
    let best = null, bestScore = -Infinity;
    for(let i=lo+1;i<hi;i++){
      if(nov[i] >= thr && nov[i] >= nov[i-1] && nov[i] >= nov[i+1]){
        const t = i / sr;
        if(minT != null && t < minT) continue;
        const score = nov[i] - Math.abs(t - tEst) * 0.18; // prominence minus distance penalty
        if(score > bestScore){ bestScore = score; best = t; }
      }
    }
    return best != null ? Math.round(best * 1000) / 1000 : tEst;
  }
  // Onset-anchored layout: each lyric block starts on the vocal onset nearest its
  // estimated position; each block ends exactly where the next begins. Intro fills the
  // pre-vocal span; Outro (added by frameIntroOutro) fills after the last section.
  onsetLayout(blocks, dur, bpm){
    const est = this.weightedLayout(blocks, dur, bpm);
    const avgLen = dur / Math.max(1, blocks.length);
    const W = Math.min(2.4, Math.max(0.8, avgLen * 0.4));
    let prev = 0;
    const out = est.map((b, i) => {
      const minT = i === 0 ? 0 : prev + Math.min(1.5, avgLen * 0.3);
      let s = this.snapToOnset(b.start, W, minT);
      if(s < prev + 0.2) s = prev + 0.2;
      prev = s;
      return { type: b.type, label: b.label, lyrics: b.lyrics, start: s, end: dur };
    });
    for(let i=0;i<out.length-1;i++) out[i].end = out[i+1].start;   // ends meet the next exact start
    const lastEst = est[est.length - 1];
    out[out.length - 1].end = Math.min(dur, Math.max(out[out.length - 1].start + 0.5, lastEst.end));
    return out;
  }

  weightedLayout(blocks, dur, bpm){
    const beat = bpm ? 60/bpm : 0.5;
    const introLen = Math.min(dur * 0.12, Math.max(4, beat * 16));
    const outroLen = Math.min(dur * 0.12, Math.max(4, beat * 16));
    const usable = Math.max(1, dur - introLen - outroLen);
    const weights = blocks.map(b => Math.max(1, b.lines.length));
    const sum = weights.reduce((a,b)=>a+b, 0);
    let t = introLen;
    return blocks.map((b,i) => {
      const w = usable * weights[i] / sum;
      const s = { type: b.type, label: b.label, lyrics: b.lines.join('\n'), start: t, end: Math.min(dur, t + w) };
      t += w; return s;
    });
  }

  // snap a time to the nearest MEASURE (bar) mark — every macro-section boundary must
  // fall on a bar line (60/BPM × 4). No BPM → unchanged.
  // snap to the nearest BEAT line (60/BPM) — every lyrical boundary lands on a beat
  _snapToBeat(t){
    const p = this.state.project; if(!p.bpm) return round3(t);
    const beat = 60 / p.bpm, off = p.beatOffset || 0;
    return round3(off + Math.round((t - off) / beat) * beat);
  }
  _snapToBar(t){
    const p = this.state.project; if(!p.bpm) return round3(t);
    const bar = (60 / p.bpm) * this._beatsPerBar(), off = p.beatOffset || 0;
    return round3(off + Math.round((t - off) / bar) * bar);
  }
  // every song is framed by an instrumental Intro and Outro — unless vocals start on the first beat
  frameIntroOutro(spans, dur){
    const out = [...spans].sort((a,b)=>a.start-b.start);
    if(!out.length) return out;
    const first = out[0], last = out[out.length-1];
    if(first.type !== 'Intro'){
      if(first.start > 0.5) out.unshift({ type: 'Intro', label: 'Intro', lyrics: '', start: 0, end: first.start });
      else first.start = 0;
    } else first.start = 0;
    if(last.type !== 'Outro'){
      if(dur - last.end > 0.5) out.push({ type: 'Outro', label: 'Outro', lyrics: '', start: last.end, end: dur });
      else last.end = dur;
    } else last.end = dur;
    return out;
  }

  // MIR-style structural estimate (macro lyrical structure), millisecond boundaries
  async aiEstimateSections(blocks, dur, proj){
    if(!(await this._sampleFn())) return null;
    const m = proj.meta;
    const list = blocks.map((b,i) => `${i+1}. ${b.type} "${b.label}" — ${b.lines.length} lyric lines`).join('\n');
    const sys = 'You are an expert Audio Engineer, DSP specialist and Music Information Retrieval system. You produce millisecond-accurate structural timeline maps of songs (macro lyrical structure: Intro, Verses, Pre-Choruses, Choruses, Bridge, Outro) with explicit start-end boundaries, no gaps and no overlaps. Reply with ONLY a JSON array, no prose.';
    const prompt = `Song "${m.song || 'Untitled'}" by ${m.artist || 'unknown artist'}. Exact duration: ${dur.toFixed(3)}s (${Math.round(dur*1000)} ms). Precise BPM: ${proj.bpm || 'unknown'}.
Lyric sections in performance order:
${list}

Task (macro lyrical structure): estimate every section's [start ms]-[end ms] boundary.
Rules:
- Boundaries are contiguous: each section starts where the previous ends; together they cover 0 to ${Math.round(dur*1000)} ms with no gaps or overlaps.
- Every song gets an instrumental "Intro" before the first vocal section and an "Outro" after the last vocal section — omit the Intro ONLY if vocals clearly begin on the first beat.
- Choruses of the same song have near-equal durations; verse length scales with lyric line count. If BPM is known, make section lengths whole multiples of 4-beat bars.
Return ONLY a JSON array like:
[{"label":"Intro","type":"Intro","startMs":0,"endMs":13250,"src":null},{"label":"Verse 1","type":"Verse","startMs":13250,"endMs":25600,"src":1}]
- "type" must be one of: ${SECTION_TYPE_NAMES.join(', ')}
- "src" is the input section number the entry corresponds to, or null for inserted instrumental Intro/Outro/Interludes. Every input section must appear exactly once.`;
    const txt = await this._complete({ system: sys, max_tokens: 1600, messages: [{ role: 'user', content: prompt }] });
    const arr = JSON.parse(this.extractJSON(txt));
    if(!Array.isArray(arr) || !arr.length) return null;
    const used = new Set(arr.map(a => a.src).filter(Boolean));
    if(used.size < blocks.length) return null; // AI dropped a section — fall back
    const spans = [];
    for(const a of arr){
      const start = Math.max(0, (Number(a.startMs) || 0) / 1000);
      const end = Math.min(dur, (Number(a.endMs) || 0) / 1000);
      if(end <= start + 0.05) continue;
      const src = a.src ? blocks[a.src - 1] : null;
      spans.push({
        type: src ? src.type : (SECTION_TYPE_NAMES.includes(a.type) ? a.type : 'Interlude'),
        label: src ? src.label : (a.label || a.type || 'Section'),
        lyrics: src ? src.lines.join('\n') : '',
        start, end,
      });
    }
    if(!spans.length) return null;
    spans.sort((a,b)=>a.start-b.start);
    let cursor = 0;
    for(const s of spans){ s.start = cursor; s.end = Math.max(s.start + 0.05, s.end); cursor = s.end; }
    spans[spans.length-1].end = dur;
    return spans;
  }

  // ---------- shots ----------
  onAddShot = (e) => {
    const sectionId = e.currentTarget.dataset.section === 'null' ? null : e.currentTarget.dataset.section;
    const shot = { id: uid(), sectionId, shotType: 'Medium', movement: 'Static', lyricLine: '', duration: this.dsd(), notes: '', location: '', status: 'Planned', ai: false };
    this.updateProject(p => ({ ...p, shots: [...p.shots, shot] }));
  }
  onShotField = (e) => {
    const id = e.target.dataset.id, f = e.target.dataset.field;
    let v = e.target.value;
    if(f === 'duration') v = parseFloat(v) || 0;
    this.updateProject(p => ({ ...p, shots: p.shots.map(sh => sh.id === id ? { ...sh, [f]: v } : sh) }));
  }
  onShotDurationPreset = (e) => {
    const v = e.target.value; if(v === '__custom') return;
    const id = e.target.dataset.id; const nv = parseFloat(v);
    this.updateProject(p => ({ ...p, shots: p.shots.map(sh => sh.id === id ? { ...sh, duration: nv } : sh) }));
  }
  onDeleteShot = (e) => {
    const id = e.currentTarget.dataset.id;
    this.updateProject(p => ({ ...p, shots: p.shots.filter(sh => sh.id !== id) }));
  }
  onCycleStatus = (e) => {
    const id = e.currentTarget.dataset.id;
    this.updateProject(p => ({ ...p, shots: p.shots.map(sh => {
      if(sh.id !== id) return sh;
      const i = STATUS_ORDER.indexOf(sh.status);
      return { ...sh, status: STATUS_ORDER[(i+1)%STATUS_ORDER.length] };
    }) }));
  }
  onStatusFilter = (e) => this.setState({ statusFilter: e.currentTarget.dataset.filter });

  // ---------- meta / callsheet ----------
  // the header shows song + artist only, so the song field also carries the project name
  onMeta = (e) => { const f = e.target.dataset.field; const v = e.target.value;
    this.updateProject(p => ({ ...p, meta: { ...p.meta, [f]: v, ...(f === 'song' ? { name: v } : {}) } })); }
  // ---------- lyric vault ----------
  onSaveLyrics = () => {
    const text = (this.state.project.meta.lyrics || '').trim();
    if(!text){ alert('Paste some lyrics first, then save them to the vault.'); return; }
    const name = (this.state.project.meta.song || this.state.project.meta.name || 'Untitled').trim() + ' — ' + new Date().toLocaleDateString();
    const entry = { id: uid(), name, text, savedAt: Date.now() };
    this.updateProject(p => ({ ...p, lyricVault: [entry, ...(p.lyricVault||[])] }), () => this.setState({ showVault: true }));
  }
  onRestoreLyrics = async (e) => {
    const id = e.currentTarget.dataset.id;
    const entry = (this.state.project.lyricVault||[]).find(v => v.id === id); if(!entry) return;
    if((this.state.project.meta.lyrics||'').trim() && !await this._ask('Replace the current lyrics with this saved copy?')) return;
    this.updateProject(p => ({ ...p, meta: { ...p.meta, lyrics: entry.text } }));
  }
  onDeleteLyrics = (e) => {
    const id = e.currentTarget.dataset.id;
    this.updateProject(p => ({ ...p, lyricVault: (p.lyricVault||[]).filter(v => v.id !== id) }));
  }
  onToggleVault = () => this.setState(s => ({ showVault: !s.showVault }));
  // the top-bar button OPENS the vault — it used to just silently save a copy
  onOpenVault = () => this.setState({ showLyricsModal: true, showVault: true });
  // ---------- generate cards by audio density (Phase 1) ----------
  onGenerateDensity = async () => {
    const p = this.state.project; const dur = p.duration;
    if(!dur){ alert('Load an audio file first — density needs the waveform.'); return; }
    if(!(p.peaks||[]).length){ alert('Density analysis needs a real audio file (not "plan without audio").'); return; }
    if(p.sections.length && !await this._ask('Generate density cards across the whole track? This adds blank cards for each energy region.')) return;
    const win = 2.5; // rolling window
    const segs = [];
    for(let t=0;t<dur;t+=win){ const e = Math.min(dur, t+win); const d = this.computeDensity(t, e) || 5; segs.push({ start: t, end: e, d }); }
    // merge neighbours in the same density band
    const band = (d) => d<=3?'lo':(d<=7?'mid':'hi');
    const merged = [];
    for(const s of segs){ const last = merged[merged.length-1]; if(last && band(last.d)===band(s.d)){ last.end = s.end; last.d = Math.max(last.d, s.d); } else merged.push({ ...s }); }
    const um = KIND_META['Undesignated'], sp = KIND_META['Special'];
    const cards = merged.map(m => {
      const hi = band(m.d) === 'hi';
      const meta = hi ? sp : um;
      return { id: uid(), kind: hi ? 'Special' : 'Undesignated', title: '', type: hi ? 'Drop' : 'Verse', label: hi ? 'Special' : 'Undesignated', start: round3(m.start), end: round3(m.end), color: meta.color, lyrics: '', moodNotes: '', lane: meta.pos === 'bottom' ? 'bottom' : 'top', locked: false, pending: true };
    });
    this.updateProject(p => ({ ...p, sections: [...p.sections, ...cards].sort((a,b)=>a.start-b.start) }));
  }
  onCall = (e) => { const f = e.target.dataset.field; const v = e.target.value; this.updateProject(p => ({ ...p, callsheet: { ...p.callsheet, [f]: v } })); }

  // ---------- nav / misc ----------
  onView = (e) => {
    const v = e.currentTarget.dataset.view;
    if(v === 'shots') setTimeout(() => { this._restoreClips(); this._restoreRefs(); }, 50);
    if(v === 'cut') setTimeout(() => this._p3enter(), 50);
    if(this.state.view === 'phase4' && v !== 'phase4' && !this._fxEx){ this._fxLoopSel = false; if(this._fxPlaying()) this._fxSetPlay(false); }
    if(this.state.view === 'cut' && v !== 'cut'){ document.querySelectorAll('video[data-p3vid]').forEach(x => { try { x.pause(); } catch(err){} }); if(this.audio) this.audio.playbackRate = this.state.playRate || 1; }
    if(v === 'phase4') setTimeout(() => this._fxEnter(), 50);
    if(v === 'cover') setTimeout(() => this._coverEnter(), 50);
    if(v === 'shots' && this.state.view === 'timeline' && this.state.project.duration && !this.canAdvance()){
      this.setState({ showIncomplete: true }); // notify only — does not block
    }
    this.setState({ view: v });
  }
  // normalize any loaded project (localStorage OR an opened .mvp.json) to the current schema
  _rethemeProject(proj){
    const M = {"#141210": "#130f17", "#100e0c": "#0e0b12", "#0c0b09": "#0e0b12", "#0a0908": "#0e0b12", "#15130f": "#0e0b12", "#0a0a0a": "#0e0b12", "#08110b": "#0f0c14", "#0d1a10": "#0f0c14", "#221f1a": "#231c2a", "#241f1a": "#231c2a", "#1c1a16": "#1a1520", "#1f1c17": "#1a1520", "#232019": "#211a28", "#2a261e": "#2a2132", "#2a271f": "#2a2132", "#2c281f": "#2a2132", "#2e2a22": "#2a2132", "#332f27": "#33293c", "#34302a": "#33293c", "#3a342a": "#40344a", "#3a352b": "#40344a", "#3a352c": "#40344a", "#4a4436": "#40344a", "#504a3d": "#40344a", "#544f45": "#54475e", "#6b665c": "#75687d", "#6f695c": "#75687d", "#7a6f68": "#75687d", "#8a8474": "#75687d", "#8b8577": "#93859a", "#a8a293": "#bfb0c4", "#c9c2b2": "#d8ccdb", "#cfcabb": "#d8ccdb", "#bfb8aa": "#d8ccdb", "#ece7dd": "#f3ebf4", "#e7e2d6": "#f3ebf4", "#e8e4da": "#f3ebf4", "#f4f1ea": "#fff4f7", "#7c9cff": "#6E8BFF", "#afc3ff": "#B3C1FF", "#bfd0ff": "#B3C1FF", "#5b7cff": "#4B6BFF", "#3a5ce0": "#4B6BFF", "#2442b8": "#4B6BFF", "#0f1420": "#12142a", "#ff5c38": "#FFB020", "#f2552e": "#FFB020", "#ff8f70": "#FFC24D", "#ff7c5a": "#FFC24D", "#ff9a6b": "#FFC24D", "#ff8f5a": "#FFC24D", "#ff9f8a": "#FFC24D", "#ff7c6a": "#FFC24D", "#ff8f6b": "#FFC24D", "#ffae6b": "#FFC24D", "#ffb59f": "#FFE2A6", "#d9a79e": "#FFE2A6", "#d8443a": "#F09400", "#b12c22": "#F09400", "#2a0f0c": "#2a1a08", "#1a0806": "#2a1a08", "#3be07a": "#3DFFB0", "#6fe08c": "#3DFFB0", "#3fbf6a": "#1FE39A", "#8ef0ad": "#9CFFD6", "#ff5c5c": "#FF3366", "#ff5c7a": "#FF3366", "#ff7a7a": "#FF4FA3", "#f4d6d0": "#f8d3dc", "#c08cff": "#B77DFF", "#c58af9": "#B77DFF", "#a98bff": "#A97BFF", "#9b59b6": "#B77DFF", "#dcc4ff": "#E0C8FF", "#ffc24b": "#FFD23D", "#f2b33d": "#FFD23D", "#e6c36b": "#FFD23D", "#c9a227": "#FFD23D", "#4be0d0": "#2EF2DC", "#9aa6b2": "#9c90a6", "#c7d0d8": "#9c90a6", "#89b0c4": "#9c90a6", "#4cc38a": "#3DF2C0", "#f2c94c": "#FFE14D", "#f2994a": "#C8F560", "#3cc6c1": "#4FE3FF", "#d9b38c": "#FFB98A", "#8fa3b8": "#A89BC9", "#e07a3e": "#FF6FD0", "#5fb0a0": "#4DF0C2", "#7d8796": "#9A88B8", "#5e6b7a": "#6a5e72"};
    Object.assign(M, {"#ff8fa3": "#ff4fa3", "#8fa7ff": "#6e8bff", "#c3cfff": "#b3c1ff", "#5d78f0": "#4b6bff", "#ffb454": "#ffb020", "#ffc983": "#ffc24d", "#ffe0b5": "#ffe2a6", "#e08f25": "#f09400", "#6ee7b7": "#3dffb0", "#3fc795": "#1fe39a", "#a9f2d3": "#9cffd6", "#ff5c7c": "#ff3366", "#c9a4ff": "#b77dff", "#e6d4ff": "#e0c8ff", "#ffd27a": "#ffd23d", "#7fdccf": "#2ef2dc", "#cdb8e0": "#d3a8ff", "#7ed6b9": "#3df2c0", "#f5d27e": "#ffe14d", "#d7e08a": "#c8f560", "#84d3e6": "#4fe3ff", "#b9a2ff": "#a97bff", "#e8c3a8": "#ffb98a", "#a59bb3": "#a89bc9", "#f0a6cf": "#ff6fd0", "#e2b85c": "#ffc93d", "#8ccfb4": "#4df0c2", "#8e8399": "#9a88b8"});
    const fix = (c) => { if(typeof c !== 'string') return c; const k = c.slice(0, 7).toLowerCase(); return M[k] ? M[k] + c.slice(7) : c; };
    const fixList = (list) => Array.isArray(list) ? list.map(x => (x && x.color) ? { ...x, color: fix(x.color) } : x) : list;
    proj.macro = fixList(proj.macro); proj.sections = fixList(proj.sections); proj.sliceGuides = fixList(proj.sliceGuides);
    proj.lyricGroups = fixList(proj.lyricGroups);
    if(Array.isArray(proj.savedSeqs)) proj.savedSeqs = proj.savedSeqs.map(q => ({ ...q, sections: fixList(q.sections) }));
    if(Array.isArray(proj.cardTabs)) proj.cardTabs = proj.cardTabs.map(t => ({ ...t, cards: fixList(t.cards) }));
    return proj;
  }
  _normalizeProject(raw){
    const proj = Object.assign(defaultProject(), raw || {});
    // projects saved before the Plum Night theme carry the old colours — swap them over
    try { this._rethemeProject(proj); } catch(e){}
    if(Array.isArray(proj.macro)){
      const OLD = ['#6E8BFF','#FFF4F7','#FFD23D','#2EF2DC','#B77DFF','#FFC24D','#FFB020','#3DFFB0','#9C90A6','#9C90A6','#FF3366','#FFC24D','#CBFF3C'];
      proj.macro = proj.macro.map((m, i) => (!m.color || OLD.includes(String(m.color).toUpperCase())) ? { ...m, color: COLOR_BY_TYPE[m.type] || SECTION_PALETTE[i % SECTION_PALETTE.length] } : m);
    }
    if(Array.isArray(proj.sections)) proj.sections = proj.sections.filter(s => !s.undated).map(s => s.pending ? { ...s, pending: false } : s);
    if(!Array.isArray(proj.macro)) proj.macro = [];
    proj.macro = sanitizeMacro(proj.macro); // repair inverted / overlapping brackets from older sessions
    if(!Array.isArray(proj.macroMerges)) proj.macroMerges = [];
    proj.cardMerges = []; // merge-mode links are retired
    if(!Array.isArray(proj.lyricVault)) proj.lyricVault = [];
    if(!Array.isArray(proj.lyricGroups)) proj.lyricGroups = [];
    if(!Array.isArray(proj.lyricSpans)) proj.lyricSpans = [];
    proj.lyricBoundsSet = !!proj.lyricBoundsSet;
    proj.macroSaved = !!proj.macroSaved; proj.macrosComplete = !!proj.macrosComplete;
    proj.sections = (proj.sections||[]).map(s => ({ ...s,
      kind: (s.kind === 'Instrumental Gap' ? 'Gap' : s.kind) || ((s.lane||'top')==='bottom' ? 'Special' : 'Lyrical'),
      title: s.title || '', locked: !!s.locked, pending: false }));
    // alternate card sequences: p.sections is the ACTIVE set; savedSeqs holds every
    // sequence keyed by id, activeSeqId names the current one
    if(!Array.isArray(proj.savedSeqs) || !proj.savedSeqs.length){
      const sid = uid();
      proj.savedSeqs = [{ id: sid, name: 'Sequence A', sections: proj.sections }];
      proj.activeSeqId = sid;
    } else if(!proj.savedSeqs.find(s => s.id === proj.activeSeqId)){
      proj.activeSeqId = proj.savedSeqs[0].id;
    }
    return proj;
  }
  // ---------- project file save / open (.mvp.json — works at ANY progress level) ----------
  onSaveProject = async () => {
    this.logEvent('save_project_file');
    let audio = null;
    try {
      const blob = await idbGet('current');
      if(blob){
        const dataURL = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
        audio = { name: this.state.project.audioName || 'audio', type: blob.type || 'audio/mpeg', dataURL };
      }
    } catch(e){}
    const payload = {
      magic: 'mvp-project', version: 1, savedAt: new Date().toISOString(),
      project: this.state.project,
      novelty: (this._novelty && this._novelty.length) ? { sr: this._noveltySr, data: this._novelty } : null,
      alignment: this._alignment || await this._restoreAlignment() || null,   // word timing travels with the project
      audio, // embedded so the file alone restores playback — no separate re-upload
    };
    const name = ((this.state.project.meta && this.state.project.meta.title) || 'music-video-plan').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-') || 'music-video-plan';
    // a .json the artifact viewer will accept (".mvp.json" still opens with Open saved project)
    this._saveFile(name + '.mvp.json', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
  }
  onOpenProject = async (e) => {
    const file = e.target.files && e.target.files[0]; if(!file) return;
    e.target.value = '';
    const rd = new FileReader();
    rd.onload = async () => {
      let payload = null;
      try { payload = JSON.parse(rd.result); } catch(err){}
      if(!payload || payload.magic !== 'mvp-project' || !payload.project){ alert('Not a valid project file — expected a .mvp.json saved by this tool.'); return; }
      if(!await this._ask('Open "' + file.name + '"? This replaces the project currently on screen (it is backed up to memory first).')) return;
      this.logEvent('open_project_file');
      try { pushBackup(JSON.stringify(this.state.project)); } catch(err){}
      if(this.audio){ this.audio.pause(); this.audio = null; }
      // novelty curve (Autopilot onset anchoring)
      this._novelty = payload.novelty ? payload.novelty.data : null;
      this._noveltySr = payload.novelty ? payload.novelty.sr : null;
      const proj = this._normalizeProject(payload.project);
      // word timing belongs to this project's song: load it, or drop the previous song's
      const al = payload.alignment ? normAlignment(payload.alignment) : null;
      if(al && Array.isArray(al.words) && al.words.length) await this._storeAlignment(al); else this._forgetAlignment();
      try {
        if(payload.novelty) localStorage.setItem('mvp_novelty_v1', JSON.stringify({ name: proj.audioName || '', dur: proj.duration || 0, sr: payload.novelty.sr, data: payload.novelty.data }));
        else localStorage.removeItem('mvp_novelty_v1');
      } catch(err){}
      // embedded audio → back into IndexedDB, then rebuild the player
      if(payload.audio && payload.audio.dataURL){
        try {
          const blob = await (await fetch(payload.audio.dataURL)).blob();
          await idbPut('current', blob);
        } catch(err){}
      } else { try { await idbDel('current'); } catch(err){} }
      this.undoStack = []; this.rowDrafts = {}; this._playUntil = null; this._activeId = null;
      this._allowShrink = true;
      this.setState({ project: proj, undoCount: 0, dirtyRows: {}, currentTime: 0, playing: false, hasAudio: false, zoom: 1, mergeMode: false, oversizedIds: [], view: 'timeline' },
        () => { this.persist(); this._allowShrink = false; this._measure(); this.restoreAudio(); });
    };
    rd.readAsText(file);
  }
  // Export PDF — draws the shot list onto Letter pages (canvas) and writes a real .pdf
  // (the published page can't open the print dialog, so window.print() did nothing).
  onExport = async () => {
    this.logEvent('export_pdf');
    try {
      const v = this.renderVals();
      const blob = await this._shotListPdf(v);
      const base = (v.printTitle || 'shot-list').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-') || 'shot-list';
      const r = await this._saveFile(base + '.shot-list.pdf', blob);
      if(r === 'saved') this.setState({ measureWarn: 'Shot list PDF saved.' });
    } catch(err){ this.setState({ measureWarn: '⚠ Couldn’t make the PDF: ' + ((err && err.message) || err) }); }
  }
  async _shotListPdf(v){
    const W = 612, H = 792, M = 40, S = 2.2;     // Letter, points; canvas at S px per point
    const pages = [];
    let cv, ctx, y;
    const font = (sz, wt) => { ctx.font = (wt || 400) + ' ' + sz + 'px "Space Grotesk", Helvetica, Arial, sans-serif'; };
    const newPage = () => {
      cv = document.createElement('canvas'); cv.width = Math.round(W * S); cv.height = Math.round(H * S);
      ctx = cv.getContext('2d'); ctx.scale(S, S); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
      ctx.textBaseline = 'top'; pages.push(cv); y = M;
      font(8, 600); ctx.fillStyle = '#999';
      ctx.fillText('ShotCaller MV · shot list', M, H - 26);
      const ft = v.printFooter || ''; ctx.fillText(ft + '   ·   page ' + pages.length, W - M - ctx.measureText(ft + '   ·   page ' + pages.length).width, H - 26);
    };
    const need = (h) => { if(y + h > H - 44) newPage(); };
    const wrap = (txt, maxW) => {
      const out = [];
      String(txt || '').split('\n').forEach(par => {
        let line = '';
        par.split(/\s+/).forEach(w => {
          const t = line ? line + ' ' + w : w;
          if(ctx.measureText(t).width > maxW && line){ out.push(line); line = w; } else line = t;
        });
        out.push(line);
      });
      return out;
    };
    newPage();
    // header
    font(9, 700); ctx.fillStyle = '#C2187A'; ctx.fillText('SHOT LIST', M, y); y += 14;
    font(22, 700); ctx.fillStyle = '#111'; ctx.fillText(v.printTitle || 'Untitled song', M, y);
    font(9, 400); ctx.fillStyle = '#666'; const dt = v.printDate || ''; ctx.fillText(dt, W - M - ctx.measureText(dt).width, y + 6);
    y += 28;
    if(v.printHasArtist){ font(12, 500); ctx.fillStyle = '#444'; ctx.fillText(v.printArtist, M, y); y += 18; }
    y += 4;
    // stats row
    const st = v.printStats || [], cw = (W - 2 * M) / Math.max(1, st.length);
    ctx.strokeStyle = '#ddd'; ctx.lineWidth = 0.75;
    st.forEach((x, i) => {
      const x0 = M + i * cw; ctx.strokeRect(x0 + 1, y, cw - 4, 34);
      font(7, 700); ctx.fillStyle = '#888'; ctx.fillText(String(x.k).toUpperCase(), x0 + 7, y + 6);
      font(12, 700); ctx.fillStyle = '#111'; ctx.fillText(String(x.v), x0 + 7, y + 17);
    });
    y += 46;
    // song structure strip
    if(v.printHasStructure){
      font(9, 700); ctx.fillStyle = '#111'; ctx.fillText('SONG STRUCTURE', M, y); y += 13;
      const mac = (this.state.project.macro || []).slice().sort((a, b) => a.start - b.start), dur = this.state.project.duration || 1;
      mac.forEach(m => {
        const x0 = M + m.start / dur * (W - 2 * M), w = Math.max(1, (m.end - m.start) / dur * (W - 2 * M));
        ctx.globalAlpha = 0.4; ctx.fillStyle = m.color || '#bbb'; ctx.fillRect(x0, y, w, 18); ctx.globalAlpha = 1;
        ctx.fillStyle = '#fff'; ctx.fillRect(x0 + w - 0.6, y, 0.6, 18);
        font(7, 700); ctx.fillStyle = '#222'; const lb = m.label || m.type || '';
        if(ctx.measureText(lb).width < w - 4){ ctx.fillText(lb, x0 + 3, y + 6); }
      });
      y += 26;
      // legend, 3 columns
      const ps = v.printStructure || [], colW = (W - 2 * M) / 3;
      ps.forEach((x, i) => {
        const col = i % 3; if(col === 0 && i) y += 13; need(13);
        const x0 = M + col * colW, m = mac[i];
        ctx.fillStyle = (m && m.color) || '#bbb'; ctx.fillRect(x0, y + 1, 7, 7);
        font(8, 700); ctx.fillStyle = '#111'; ctx.fillText(x.label, x0 + 11, y);
        const lw = ctx.measureText(x.label).width; font(8, 400); ctx.fillStyle = '#777'; ctx.fillText(x.timeLabel, x0 + 16 + lw, y);
      });
      y += 22;
    }
    // table
    const cols = [M, M + 24, M + 128, M + 178, M + 238], textW = W - M - cols[4];
    const head = () => {
      need(30);
      font(7, 700); ctx.fillStyle = '#888';
      ['#', 'IN → OUT', 'LENGTH', 'TYPE', 'SHOT · LYRICS · NOTES'].forEach((t, i) => ctx.fillText(t, cols[i], y));
      y += 11; ctx.fillStyle = '#ccc'; ctx.fillRect(M, y, W - 2 * M, 0.75); y += 4;
    };
    head();
    const typeCol = { Vocalizing: '#2BC98C', 'No sync': '#9C90A6', 'Lip sync': '#4B6BFF', Special: '#FFB020', Gap: '#9C90A6', Blank: '#E8C9D4' };
    (v.printGroups || []).forEach(g => {
      need(40);
      const mc = ((this.state.project.macro || []).find(m => (m.label || m.type) === g.label) || {}).color || '#999';
      ctx.globalAlpha = 0.14; ctx.fillStyle = mc; ctx.fillRect(M, y + 4, W - 2 * M, 18); ctx.globalAlpha = 1;
      ctx.fillStyle = mc; ctx.fillRect(M, y + 4, 3, 18);
      font(10, 700); ctx.fillStyle = '#111'; ctx.fillText(g.label, M + 8, y + 8);
      font(8, 400); ctx.fillStyle = '#555'; ctx.fillText(g.meta, W - M - 6 - ctx.measureText(g.meta).width, y + 9);
      y += 28;
      (g.rows || []).forEach(r => {
        font(9, 700); const tl = wrap(r.title + (r.hasCuts ? '   [' + r.cuts + ']' : ''), textW);
        font(8.5, 400); const ll = r.hasLyrics ? wrap('“' + r.lyrics + '”', textW) : [];
        const nl = r.hasNotes ? wrap(r.notes, textW) : [];
        const h = tl.length * 12 + ll.length * 11 + nl.length * 11 + 8;
        if(y + h > H - 44){ newPage(); head(); }
        font(9, 700); ctx.fillStyle = '#111'; ctx.fillText(r.num, cols[0], y);
        font(9, 400); ctx.fillText(r.inOut, cols[1], y); ctx.fillText(r.dur, cols[2], y);
        ctx.fillStyle = typeCol[r.type] || '#999'; ctx.fillRect(cols[3], y + 2, 6, 6);
        ctx.fillStyle = '#111'; ctx.fillText(r.type, cols[3] + 9, y);
        let yy = y;
        font(9, 700); tl.forEach(t => { ctx.fillText(t, cols[4], yy); yy += 12; });
        font(8.5, 400); ctx.fillStyle = '#444'; ll.forEach(t => { ctx.fillText(t, cols[4], yy); yy += 11; });
        ctx.fillStyle = '#777'; nl.forEach(t => { ctx.fillText(t, cols[4], yy); yy += 11; });
        y = Math.max(yy, y + 12) + 4;
        ctx.fillStyle = '#eee'; ctx.fillRect(M, y - 2, W - 2 * M, 0.5);
      });
    });
    if(v.printNoCards){ font(10, 400); ctx.fillStyle = '#777'; ctx.fillText('No shot cards yet.', M, y + 6); }
    // pages → JPEG → PDF
    const jpgs = await Promise.all(pages.map(c => new Promise(res => c.toBlob(b => b.arrayBuffer().then(ab => res({ u8: new Uint8Array(ab), w: c.width, h: c.height })), 'image/jpeg', 0.9))));
    return this._pdfFromJpegs(jpgs, W, H);
  }
  _pdfFromJpegs(imgs, W, H){
    const enc = new TextEncoder(), parts = [], offs = [];
    let len = 0;
    const push = (x) => { const u = typeof x === 'string' ? enc.encode(x) : x; parts.push(u); len += u.length; };
    const obj = (n, body) => { offs[n] = len; push(n + ' 0 obj\n'); body(); push('\nendobj\n'); };
    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    const N = imgs.length, kids = [];
    for(let i = 0; i < N; i++) kids.push((3 + i * 3) + ' 0 R');
    obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => push('<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + N + ' >>'));
    imgs.forEach((im, i) => {
      const pg = 3 + i * 3, img = pg + 1, cs = pg + 2;
      obj(pg, () => push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /XObject << /Im0 ' + img + ' 0 R >> >> /Contents ' + cs + ' 0 R >>'));
      obj(img, () => { push('<< /Type /XObject /Subtype /Image /Width ' + im.w + ' /Height ' + im.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + im.u8.length + ' >>\nstream\n'); push(im.u8); push('\nendstream'); });
      const c = 'q ' + W + ' 0 0 ' + H + ' 0 0 cm /Im0 Do Q';
      obj(cs, () => push('<< /Length ' + c.length + ' >>\nstream\n' + c + '\nendstream'));
    });
    const total = 3 + N * 3, xref = len;
    let x = 'xref\n0 ' + total + '\n0000000000 65535 f \n';
    for(let n = 1; n < total; n++) x += String(offs[n]).padStart(10, '0') + ' 00000 n \n';
    push(x + 'trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    return new Blob(parts, { type: 'application/pdf' });
  }
  // Clear all: removes every card AND bracket (undoable) — audio/lyrics/meta stay.
  onClearAll = async () => {
    if(!await this._ask('Clear all cards and brackets? Audio and lyrics are kept. (Undo can bring them back.)')) return;
    this.rowDrafts = {};
    this.updateProject(p => ({ ...p, macro: [], sections: [], cardMerges: [], sliceGuides: [], shots: p.shots.map(sh => ({ ...sh, sectionId: null })) }), () => this.setState({ dirtyRows: {} }));
  }
  _wipeToBlank(){
    if(this.audio){ this.audio.pause(); }
    this.audio = null;
    try { idbDel('current'); } catch(e){}
    try { localStorage.removeItem('mvp_novelty_v1'); } catch(e){}
    this._novelty = null; this._noveltySr = null;
    this.rowDrafts = {};
    this._allowShrink = true;
    this.setState({ project: defaultProject(), dirtyRows: {}, currentTime: 0, playing: false, hasAudio: false, zoom: 1, mergeMode: false }, () => { this.persist(); this._allowShrink = false; this._measure(); });
  }
  // Reset all: wipes EVERYTHING for this song — audio, lyrics, title, all cached data.
  onResetAll = async () => {
    if(!await this._ask('Erase all song data and start over? This wipes the audio, lyrics, saved title, brackets, cards, shots and ALL cached data for this song.')) return;
    this.undoStack.push(JSON.stringify(this.state.project));
    this.setState({ undoCount: this.undoStack.length });
    this._wipeToBlank();
  }
  // New: commits the current work to memory (restore point), then opens a clean project.
  onNewProject = async () => {
    if(!await this._ask('Save and open new project?')) return;
    try { pushBackup(JSON.stringify(this.state.project)); } catch(e){}
    this._wipeToBlank();
  }

  // ---------- AI ----------
  extractJSON(t){ const a = t.indexOf('['); const b = t.lastIndexOf(']'); return (a>=0 && b>a) ? t.slice(a,b+1) : t; }
  onAiShots = async (e) => {
    const id = e.currentTarget.dataset.section === 'null' ? null : e.currentTarget.dataset.section;
    const sec = this.state.project.sections.find(s => s.id === id);
    const key = id || 'unassigned';
    this.setState(s => ({ aiBusy: { ...s.aiBusy, [key]: true } }));
    try {
      const m = this.state.project.meta;
      const sys = 'You are an award-winning music video director planning coverage. Reply with ONLY a JSON array, no prose.';
      const secDesc = sec ? `${sec.type} "${sec.label}" (${fmt(sec.start)}–${fmt(sec.end)}, ${Math.round(sec.end-sec.start)}s)` : 'a general sequence';
      const lyr = sec ? (sec.lyrics || '(no lyrics — invent visually-driven coverage)') : '(no lyrics)';
      const prompt = `Song: "${m.song||'Untitled'}" by ${m.artist||'unknown artist'}.
Overall visual treatment / vibe: ${m.vibe || m.treatment || 'not specified'}.
Section: ${secDesc}.
Lyrics for this section:
${lyr}

Design 4–6 distinct, shootable shots that cover this section with visual variety and rhythm. For each shot return an object: {"shotType","movement","lyricLine","duration","notes"}.
- shotType MUST be one of: ${SHOT_TYPES.join(', ')}
- movement MUST be one of: ${MOVES.join(', ')}
- lyricLine: the exact lyric line this shot covers (copy from lyrics above), or "" if none
- duration: seconds (number, integer or .5)
- notes: one concise sentence of visual direction (framing, action, lighting)
Return ONLY the JSON array.`;
      const txt = await this._complete({ system: sys, max_tokens: 1600, messages: [{ role: 'user', content: prompt }] });
      const arr = JSON.parse(this.extractJSON(txt));
      const shots = arr.map(a => ({
        id: uid(), sectionId: id,
        shotType: SHOT_TYPES.includes(a.shotType) ? a.shotType : 'Medium',
        movement: MOVES.includes(a.movement) ? a.movement : 'Static',
        lyricLine: a.lyricLine || '', duration: Number(a.duration) || this.dsd(),
        notes: a.notes || '', location: '', status: 'Planned', ai: true,
      }));
      this.updateProject(p => ({ ...p, shots: [...p.shots, ...shots] }));
    } catch(err){ console.warn(err); alert('AI shot suggestion failed. Try again.'); }
    this.setState(s => ({ aiBusy: { ...s.aiBusy, [key]: false } }));
  }
  onAiTreatment = async () => {
    this.setState({ aiTreatmentBusy: true });
    try {
      const m = this.state.project.meta;
      const secList = this.state.project.sections.map(s => `${s.type} (${fmt(s.start)}–${fmt(s.end)})`).join(', ') || 'not yet mapped';
      const prompt = `Write a punchy director's treatment (110–160 words) for a music video.
Song: "${m.song||'Untitled'}" by ${m.artist||'unknown artist'}.
Desired vibe / references: ${m.vibe || 'open — propose a strong distinctive direction'}.
Song structure: ${secList}.
Cover: the core visual concept & narrative, the look (palette, lensing, lighting), key recurring motifs, and how the energy tracks the song's structure. Write it as prose, confident and specific. Return ONLY the treatment text.`;
      const txt = await this._complete({ max_tokens: 700, messages: [{ role: 'user', content: prompt }] });
      this.updateProject(p => ({ ...p, meta: { ...p.meta, treatment: txt.trim() } }), () => this.forceUpdate());
    } catch(err){ console.warn(err); alert('AI treatment failed. Try again.'); }
    this.setState({ aiTreatmentBusy: false });
  }

  // ---------- derived ----------
  sectionsSorted(){ return [...this.state.project.sections].sort((a,b)=>a.start-b.start); }
  // Phase 2/3/PDF card filter: 'full' shows all; otherwise any mix of lyrical/special/gap
  _cardFilter(){ return this.state.cardFilter || { full: true, lyrical: false, special: false, gap: false }; }
  filteredSections(){
    const f = this._cardFilter();
    if(f.full) return this.sectionsSorted();
    return this.sectionsSorted().filter(s => {
      const k = s.kind;
      return (f.lyrical && k === 'Lyrical') || (f.special && k === 'Special') || (f.gap && (k === 'Gap' || k === 'Instrumental Gap' || k === 'Undesignated'));
    });
  }
  onCardFilter = (e) => {
    const key = e.currentTarget.dataset.f, p = this.state.project, FULL = { full: true, lyrical: false, special: false, gap: false };
    const after = () => { if(this.state.view === 'cut') setTimeout(() => this._p3enter(), 60); if(this.state.view === 'phase4') setTimeout(() => this._fxEnter(), 60); };
    // a list the user made: show that list's cards (un-ticking it goes back to All shot cards)
    if(String(key).startsWith('tab:')){
      const id = key.slice(4);
      this.setState({ cardFilter: FULL }, () => { if(id === p.mainTabId) this._showMaster(null, after); else { this.onPickTab({ currentTarget: { dataset: { id } } }); after(); } });
      return;
    }
    const apply = () => this.setState(st => {
      const cur = st.cardFilter || FULL;
      if(key === 'full') return { cardFilter: FULL };
      const next = { ...cur, full: false, [key]: !cur[key] };
      if(!next.lyrical && !next.special && !next.gap) next.full = true; // nothing left → back to all
      return { cardFilter: next };
    }, after);
    const m = this._masterTab();
    if(m && m.id !== p.mainTabId) this.setState({ cardFilter: FULL }, () => this._showMaster(null, apply)); else apply();
  }
  // density 1–10 for a time window, from the audio peaks (mean energy + transient activity)
  computeDensity(start, end){
    const p = this.state.project; const peaks = p.peaks || []; const dur = p.duration || 0;
    if(!peaks.length || !dur || end <= start) return null;
    const i0 = Math.max(0, Math.floor(start/dur*peaks.length));
    const i1 = Math.min(peaks.length, Math.ceil(end/dur*peaks.length));
    if(i1 <= i0) return null;
    let sum = 0, flux = 0, prev = peaks[i0];
    for(let i=i0;i<i1;i++){ sum += peaks[i]; flux += Math.max(0, peaks[i]-prev); prev = peaks[i]; }
    const n = i1 - i0;
    const mean = sum/n;                       // 0..1 loudness
    const activity = flux/n;                   // transient density
    // track-wide reference for normalization
    if(this._peakMax == null){ this._peakMax = Math.max(0.0001, ...peaks); }
    const norm = Math.min(1, (mean/this._peakMax)*0.75 + activity*6);
    return Math.max(1, Math.min(10, Math.round(1 + norm*9)));
  }
  lyricLinesFor(sec){ return (sec.lyrics||'').split('\n').map(l=>l.trim()).filter(Boolean); }
  // word timing model: each lyric block is matched to its macro bracket and its words
  // spread across THAT bracket's span — so instrumental intros/interludes don't drift the karaoke.
  mappingWordModel(){
    const p = this.state.project; const dur = p.duration || 0;
    const key = (p.meta.lyrics||'') + '|' + (p.macro||[]).map(m=>m.start+','+m.end+','+m.label+','+m.type).join(';') + '|' + dur;
    if(this._mapModel && this._mapModelKey === key) return this._mapModel;
    const blocks = this.parseLyrics(p.meta.lyrics || '');
    const sorted = sanitizeMacro(p.macro || []);
    // The lyrical boundaries YOU set are the authority for word timing: block i of the
    // uploaded sheet belongs to lyrical section i, and its words spread across that
    // section's real start→stop. Intro/Outro sections carry no words, so they're skipped.
    const gsAll = [...(p.lyricGroups||[])].sort((a,b)=>a.start-b.start);
    const gmap = this._groupBlockMap(gsAll);
    if(gsAll.length){
      const byBlock = {};
      gsAll.forEach((g,i) => { if(gmap[i] != null) byBlock[gmap[i]] = g; });
      const spans = blocks.map((b,i) => byBlock[i] ? { start: byBlock[i].start, end: byBlock[i].end } : { start: null, end: null });
      return this._spreadWords(blocks, spans, dur, key);
    }
    // brackets that can carry lyrics (not intro/outro/instrumental spans)
    const lyrical = sorted.filter(m => !/intro|outro|instrumental|interlude|gap|break/i.test(((m.type||'')+' '+(m.label||''))));
    let spans;
    if(lyrical.length && blocks.length === lyrical.length){
      // fully designated structure (incl. brackets added/renamed/split after Autopilot):
      // map blocks to lyrical brackets 1:1 in order — labels don't need to match
      spans = blocks.map((b, i) => ({ start: lyrical[i].start, end: lyrical[i].end }));
    } else {
      // pass 1: forward label/type match
      let ptr = 0;
      const used = new Set();
      spans = blocks.map(b => {
        for(let j=ptr;j<sorted.length;j++){
          const m = sorted[j];
          if((m.label||'').toLowerCase() === (b.label||'').toLowerCase() || m.type === b.type){ ptr = j + 1; used.add(m.id); return { start: m.start, end: m.end }; }
        }
        return { start: null, end: null };
      });
      // pass 2: unmatched blocks take unused LYRICAL brackets in chronological order,
      // so brackets created after Autopilot still receive their words
      const spare = lyrical.filter(m => !used.has(m.id));
      let si = 0;
      let lastEnd = -1;
      for(let bi=0; bi<spans.length; bi++){
        if(spans[bi].start != null){ lastEnd = spans[bi].end; continue; }
        while(si < spare.length && spare[si].start < lastEnd) si++;
        if(si < spare.length){ spans[bi] = { start: spare[si].start, end: spare[si].end }; lastEnd = spare[si].end; si++; }
      }
    }
    return this._spreadWords(blocks, spans, dur, key);
  }
  // shared tail of mappingWordModel: fill unanchored spans, then lay each block's words
  // evenly across its span and cache the result.
  _spreadWords(blocks, spans, dur, key){
    // interpolate blocks with no matching bracket between their anchored neighbours
    let i = 0;
    while(i < spans.length){
      if(spans[i].start != null){ i++; continue; }
      const runStart = i;
      while(i < spans.length && spans[i].start == null) i++;
      const prevEnd = runStart > 0 ? spans[runStart-1].end : 0;
      const nextStart = i < spans.length ? spans[i].start : dur;
      const run = spans.slice(runStart, i);
      const weights = run.map((_,k) => Math.max(1, blocks[runStart+k].lines.length));
      const wsum = weights.reduce((a,b)=>a+b,0);
      let t = prevEnd;
      run.forEach((s,k) => { const w = Math.max(0.05, nextStart - prevEnd) * weights[k] / wsum; s.start = t; s.end = t + w; t += w; });
    }
    const lines = []; let gi = 0;
    blocks.forEach((b, bi) => {
      const allWords = b.lines.flatMap(l => l.split(/\s+/).filter(Boolean));
      const n = allWords.length || 1;
      const span = spans[bi];
      const per = Math.max(0.01, (span.end - span.start) / n);
      let wi = 0;
      let firstOfBlock = true;
      b.lines.forEach(l => {
        const ws = l.split(/\s+/).filter(Boolean).map(w => { const t0 = span.start + per*wi, t1 = span.start + per*(wi+1); wi++; return { text: w, t0, t1, idx: gi++ }; });
        if(ws.length){
          lines.push({ words: ws, firstIdx: gi - ws.length, bi,
            secLabel: firstOfBlock ? (b.label || b.type || '') : '',
            secColor: LYRIC_LANE_COLS[bi % LYRIC_LANE_COLS.length] });
          firstOfBlock = false;
        }
      });
    });
    this._mapModelKey = key;
    this._mapModel = { lines, total: gi };
    return this._mapModel;
  }
  // lyric word grid for the mapping page — words coloured by the card covering them,
  // draggable bracket barriers (check mode), click-drag carving (lyrical/special modes).
  mappingLines(){
    const p = this.state.project;
    const model = this.mappingWordModel();
    const mode = this.state.mappingMode;
    const carve = mode !== 'check';
    const dr = this.state.dragRange;
    const lines = model.lines.map((ln, li) => {
      const base = ln.secColor || '#75687D';
      const ws = ln.words.map(w => {
        const mid = (w.t0 + w.t1) / 2;
        let color = base, weight = '500', bg = 'transparent', deco = 'none';
        // words inside LOCKED cards are taken — shown in their colour, underlined, immovable.
        // Word-anchored (w0/w1) when available, so time edits made outside the lyric
        // editor never change which words belong to a locked card.
        const lockedSec = p.sections.find(s => s.locked && (s.w0 != null && s.w1 != null
          ? (w.idx >= s.w0 && w.idx <= s.w1)
          : (mid >= s.start && mid < s.end)));
        if(lockedSec){ const km = KIND_META[lockedSec.kind] || KIND_META['Lyrical']; color = km.color; weight = '700'; deco = 'underline'; }
        // draft carves colour the words by WORD INDEX (commit happens on Done)
        // carved words get a tinted pill, not just a hue — the section base colour can
        // otherwise match the carve colour and the two become indistinguishable.
        const cv = !lockedSec && (this.state.carves||[]).find(c => w.idx >= c.i0 && w.idx <= c.i1);
        if(cv){ const km = KIND_META[cv.kind] || KIND_META['Lyrical']; color = km.color; weight = '700'; bg = km.color + '2E'; }
        if(dr && !lockedSec && w.idx >= dr.i0 && w.idx <= dr.i1){ color = '#130F17'; weight = '700'; bg = mode === 'special' ? '#FFB020' : '#6E8BFF'; }
        return { text: w.text, idx: w.idx, t0: round3(w.t0), t1: round3(w.t1),
          style: `cursor:${carve && !lockedSec ?'crosshair':'default'};color:${color};font-weight:${weight};background:${bg};text-decoration:${deco};border-radius:4px;padding:1px 3px;user-select:none;` };
      });
      return { idx: li, words: ws, lineT: ws.length ? ws[0].t0 : 0,
        hasHead: mode !== 'check' && !!ln.secLabel, headLabel: ln.secLabel || '',
        headStyle: `display:flex;align-items:center;gap:10px;margin:18px 0 7px;`,
        headTextStyle: `font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:${ln.secColor};white-space:nowrap;`,
        headRuleStyle: `flex:1;height:1px;background:${ln.secColor}55;` };
    });
    // bracket barriers belong to Check macro sectioning only — the carve sheet shows the
    // lyric sheet's own section headers instead.
    const sorted = mode === 'check' ? [...p.macro].sort((a,b)=>a.start-b.start) : [];
    const barriers = [];
    for(let i=1;i<sorted.length;i++){
      const bt = sorted[i].start;
      let li = model.lines.findIndex(l => l.words.length && l.words[0].t0 >= bt - 0.001);
      if(li < 0) li = model.lines.length ? model.lines.length - 1 : 0;
      const locked = !!(sorted[i-1].locked || sorted[i].locked);
      barriers.push({ line: li, label: (locked ? '🔒 ' : '⇕ ') + (sorted[i].label || sorted[i].type || 'Section'), aid: sorted[i-1].id, bid: sorted[i].id, locked });
    }
    return { lines, barriers, hasLyrics: model.lines.length > 0 };
  }
  // drag a barrier bar up/down across the lyrics to move that bracket boundary
  onBarDown = (e) => {
    if(this.state.mappingMode !== 'check') return;
    if(e.currentTarget.dataset.locked === '1') return;
    e.preventDefault(); e.stopPropagation();
    this._bar = { aid: e.currentTarget.dataset.a, bid: e.currentTarget.dataset.b };
    window.addEventListener('pointermove', this._onBarMove);
    window.addEventListener('pointerup', this._onBarUp);
  }
  _onBarMove = (e) => {
    if(!this._bar) return;
    // target the word under the pointer, or fall back to the whole LINE under it —
    // so vertical drags track smoothly instead of only registering over words
    const el = document.elementFromPoint(e.clientX, e.clientY);
    let t = null;
    const sp = el && el.closest ? el.closest('[data-t0]') : null;
    if(sp) t = parseFloat(sp.dataset.t0);
    else { const ln = el && el.closest ? el.closest('[data-linet]') : null; if(ln) t = parseFloat(ln.dataset.linet); }
    if(t == null || isNaN(t)) return;
    this._barT = round3(t);
    if(!this._barRAF) this._barRAF = requestAnimationFrame(() => { this._barRAF = null; this._applyBar(); });
  }
  _applyBar(){
    const b = this._bar; if(!b || this._barT == null) return;
    this.updateProject(p => {
      const A = p.macro.find(m => m.id === b.aid), B = p.macro.find(m => m.id === b.bid);
      if(!A || !B || A.locked || B.locked) return p;
      if(B.end - A.start < 0.15) return p; // seam too tight — clamping would invert
      const t = Math.max(A.start + 0.05, Math.min(B.end - 0.05, this._barT));
      return { ...p, macro: p.macro.map(m => m.id===b.aid ? { ...m, end: t } : (m.id===b.bid ? { ...m, start: t } : m)) };
    });
  }
  _onBarUp = () => {
    window.removeEventListener('pointermove', this._onBarMove);
    window.removeEventListener('pointerup', this._onBarUp);
    if(this._barRAF){ cancelAnimationFrame(this._barRAF); this._barRAF = null; this._applyBar(); }
    this._bar = null; this._barT = null;
  }
  shotsForSection(id){ return this.state.project.shots.filter(sh => (sh.sectionId||null) === (id||null)); }

  renderVals(){
    const p = this.state.project;
    const acc = this.accent();
    const dur = p.duration || 0;
    const sections = this.sectionsSorted();
    const hasSong = !!(dur > 0);
    // shipping build: shot card creation only — the phase nav is hidden and every view resolves to the tabs
    const view = SHOW_PHASES ? this.state.view : 'timeline';   // shipping: Phase 1 only

    // Phase 1 (sectioning) + Phase 2 (shot planning). Storyboard/schedule/moodboard
    // stay dormant in the codebase for future versions.
    const tabs = [['timeline','Phase 1 · Sections'],['shots','Phase 2 · Video Prompt Builder'],['cut','Phase 3 · Video Shot Editor'],['phase4','Phase 4 · Effects'],['cover','Phase 5 · Cover Art']];
    // tab-shaped: bordered, top-rounded, the active one merged into the panel below it
    const navItems = tabs.filter(([id]) => SHOW_PHASES || id === 'timeline' || id === 'shots' || id === 'cut' || id === 'phase4' || id === 'cover').map(([id,label]) => { const on = view === id; return { id, label, style:
      `flex:1 1 auto;min-width:0;cursor:pointer;background:${on?'var(--panel)':'transparent'};border:1px solid ${on?'var(--line)':'#231C2A'};border-bottom:1px solid ${on?'var(--panel)':'var(--line)'};margin-bottom:-1px;border-radius:9px 9px 0 0;padding:9px 10px;font-size:11px;font-weight:700;letter-spacing:.02em;text-transform:uppercase;text-align:center;white-space:nowrap;color:${on?'var(--txt)':'#75687D'};box-shadow:${on?'inset 0 2px 0 '+acc+',0 -4px 14px rgba(255,244,247,.08)':'none'};` }; });
    const _navOld = tabs.map(([id,label]) => ({ id, label, style:
      `cursor:pointer;background:transparent;border:none;padding:13px 16px;font-size:13px;font-weight:600;white-space:nowrap;border-bottom:2px solid ${view===id?acc:'transparent'};color:${view===id?'var(--txt)':'var(--dim)'};` }));

    // chronological card numbers (stable, by start time) — shown on the bar + list + hover
    const chrono = p.sections.filter(s => !s.undated).sort((a,b)=>a.start-b.start);
    const cardNum = {}; chrono.forEach((s,i) => cardNum[s.id] = i+1);
    // undated cards have no position, so no number — the hole still needs a value
    const numOf = (id) => cardNum[id] ? cardNum[id] : '—';
    // secondary-section title bar — one bar under the bracket bar. Each head is grey
    // while editing and turns green once the card is locked (completed).
    // ids of cards linked by an ACTIVE merge (both cards present and touching)
    const mergedIds = new Set();
    {
      const srt = [...sections].sort((a,b)=>a.start-b.start);
      const marr = p.cardMerges || [];
      for(let i=0;i<srt.length-1;i++){
        if(Math.abs(srt[i].end - srt[i+1].start) < 0.06 && marr.includes(srt[i].id + '|' + srt[i+1].id)){ mergedIds.add(srt[i].id); mergedIds.add(srt[i+1].id); }
      }
    }
    const cardBar = dur ? sections.filter(s => !s.undated).map(s => {
      const left = s.start/dur*100, w = Math.max(0.3,(s.end-s.start)/dur*100);
      const meta = KIND_META[s.kind] || KIND_META['Lyrical'];
      const locked = !!s.locked;
      const undes = s.kind === 'Undesignated';
      // locked + merged (outside merge mode) = SOLID green bar: no title, no dot,
      // no edge handles — just the bar. Re-entering merge mode restores the
      // transparent green + titles + connectors for un-linking.
      // TWO independent signals: colour = the card exists (by kind); solid green = locked.
      const solid = locked && !this.state.mergeMode;
      // label/handle suppression stays tied to MERGED cards only — a plain locked card
      // keeps its number, title and edge handles on top of the solid green fill.
      const anon = locked && mergedIds.has(s.id) && !this.state.mergeMode;
      const kindCol = undes ? UNDESIGNATED_PINK : (meta.color || '#D8CCDB');
      const bg = locked ? LOCK_GREEN : kindCol + '33';
      const col = locked ? '#0F0C14' : kindCol;
      const n = cardNum[s.id];
      const sel = this.state.selectedCardId === s.id;
      const flashW = this.state.flashWaveId === s.id;
      return { id: s.id, label: anon ? '' : String(n), numTitle: 'Card ' + n + (s.title ? ' — ' + s.title : ' — ' + s.kind),
        style: `position:absolute;top:2px;bottom:2px;left:${left}%;width:${w}%;background:${bg};border-left:3px solid ${solid?LOCK_GREEN:kindCol};overflow:${sel?'visible':'hidden'};pointer-events:auto;cursor:pointer;${sel?'outline:2px solid #fff;outline-offset:-1px;z-index:9;filter:brightness(1.3);':''}${flashW?'animation:mvpblinkwave .4s ease-in-out 4;z-index:11;':''}`,
        edgeVis: sel && !anon ? 'background:rgba(255,255,255,.85);z-index:12;' : '',
        dotStyle: anon ? 'display:none;' : `position:absolute;top:50%;left:${(s.start/dur*100 + (s.end-s.start)/dur*100/2)}%;transform:translate(-50%,-50%);width:7px;height:7px;border-radius:50%;background:${locked?LOCK_GREEN:meta.color};border:1px solid rgba(0,0,0,.5);cursor:pointer;z-index:8;`,
        edgeHide: anon ? 'display:none;' : '',
        labelStyle: `position:absolute;top:50%;transform:translateY(-50%);left:9px;font-size:9px;font-weight:700;color:${col};font-family:'JetBrains Mono';white-space:nowrap;pointer-events:none;` };
    }) : [];
    // macro brackets (Autopilot structure) — shown identically above AND below the waveform
    const macroBlocks = dur ? [...(p.macro||[])].sort((a,b)=>a.start-b.start).map(mb => {
      const left = mb.start/dur*100, w = Math.max(0.4,(mb.end-mb.start)/dur*100);
      const jl = mb.jl || {};
      const showJL = !!this.state.showJL;
      const jlBits = [];
      if(showJL && jl.inType === 'j_cut' && jl.lead > 0.02) jlBits.push('J +' + (jl.leadF || this._F(jl.lead)) + 'f');
      if(showJL && jl.outType === 'l_cut' && jl.hang > 0.02) jlBits.push('L +' + (jl.hangF || this._F(jl.hang)) + 'f');
      return { id: mb.id, label: (mb.label || mb.type) + (jlBits.length ? '  ·  ' + jlBits.join(' ') : ''),
        style: `position:absolute;top:2px;bottom:2px;left:${left}%;width:${w}%;background:${mb.color}30;border-left:2px solid ${mb.color};${showJL && jl.outType === 'l_cut' && jl.hang > 0.02 ? 'border-right:2px dashed #FFB020;' : ''}${showJL && jl.inType === 'j_cut' && jl.lead > 0.02 ? 'box-shadow:inset 3px 0 0 #6E8BFF;' : ''}overflow:hidden;pointer-events:none;`,
        labelStyle: `position:absolute;top:50%;transform:translateY(-50%);left:4px;font-size:9px;font-weight:700;color:${mb.color};font-family:'JetBrains Mono';white-space:nowrap;letter-spacing:.03em;pointer-events:none;` };
    }) : [];
    // top lane: lyrical sections take it over once they exist / while sectioning
    const lgCols2 = SECTION_PALETTE;
    // the lane draws from the SAME sorted, macro-named source as the cards below, so a
    // block on the waveform and its card are always the same section (no intro/outro logic)
    const _lgSrc = this._lyricGroups();
    const lyricLaneBlocks = dur ? _lgSrc.map((g,i) => {
      const left = g.start/dur*100, w = Math.max(0.4,(g.end-g.start)/dur*100);
      const c = lgCols2[i % lgCols2.length];
      // overlap with the NEXT section (decay tail) — drawn as a striped tail, never trimmed
      const nx = _lgSrc[i+1];
      const ovl = nx && nx.start < g.end - 0.01 ? (g.end - nx.start) : 0;
      const tailStyle = ovl > 0 ? `position:absolute;top:0;bottom:0;right:0;width:${Math.min(100, ovl/(g.end-g.start)*100)}%;background:repeating-linear-gradient(135deg,${c}66 0 3px,transparent 3px 6px);pointer-events:none;` : 'display:none;';
      // the lane uses the short lyrical-section code (LS-V1, LS-PCA…), never the macro name
      return { id: g.id, label: (g.name || g.label || ('Section ' + (i+1))) + (ovl > 0 ? '  ›› ' + fmtMs(ovl) : ''),
        tailStyle, tailTitle: ovl > 0 ? ('Decay tail — vocals run ' + fmtMs(ovl) + ' into the next section') : '',
        xStyle: (this.state.lbMode && ((w/100) * (this.state.timelineWidth || 900)) > 40) ? `position:absolute;right:12px;top:1px;width:14px;height:14px;line-height:1;display:grid;place-items:center;cursor:pointer;background:rgba(0,0,0,.55);border:none;color:${c};border-radius:3px;font-size:9px;padding:0;pointer-events:auto;z-index:4;` : 'display:none;',
        style: `position:absolute;top:2px;bottom:2px;left:${left}%;width:${w}%;background:${(this.state.flashOn && (this.state.flashIds||[]).includes(g.id)) ? '#FF3366' : c+'40'};border-left:2px solid ${(this.state.flashOn && (this.state.flashIds||[]).includes(g.id)) ? '#FF3366' : c};overflow:hidden;pointer-events:none;`,
        labelStyle: `position:absolute;top:50%;transform:translateY(-50%);left:4px;font-size:9px;font-weight:700;color:${c};font-family:'JetBrains Mono';white-space:nowrap;letter-spacing:.03em;pointer-events:none;` };
    }) : [];
    const macroTopBlocks = ((p.lyricGroups||[]).length || this.state.lbMode) ? [] : macroBlocks;
    // merge/split boundary handles — outside merge mode only MERGED pairs show a green
    // connector; in merge mode (max zoom) every touching pair gets an interactive handle
    const mkBoundaries = (list, kind, mergeSet) => {
      if(!dur) return [];
      const mm = this.state.mergeMode;
      const sorted = [...list].sort((a,b)=>a.start-b.start);
      const out = [];
      for(let i=0;i<sorted.length-1;i++){
        const a = sorted[i], b = sorted[i+1];
        if(Math.abs(a.end - b.start) < 0.06){
          const key = a.id + '|' + b.id, merged = mergeSet.includes(key);
          if(!mm && !merged) continue;
          if(!mm && merged && a.locked && b.locked) continue; // solid green bar covers it
          out.push({ key, glyph: merged ? '»«' : '·',
            title: mm ? (merged ? 'Merged — click to split' : 'Touching — click to merge') : 'Merged boundary (edges move together)',
            style: `position:absolute;top:50%;left:${a.end/dur*100}%;transform:translate(-50%,-50%);width:${mm?18:14}px;height:${mm?15:10}px;border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:700;line-height:1;cursor:${mm?'pointer':'default'};z-index:10;pointer-events:${mm?'auto':'none'};border:1px solid ${merged?LOCK_GREEN:'#75687D'};background:${merged?'rgba(31,227,154,.95)':'rgba(19,15,23,.94)'};color:${merged?'#0F0C14':'#F3EBF4'};` });
        }
      }
      return out;
    };
    const macroBoundaries = [];
    const cardBoundaries = mkBoundaries(p.sections||[], 'card', p.cardMerges||[]);
    // macro editor rows — kept in stored order (no re-sort) so editing never moves a row
    const _noB1 = !(p.beatOffset && p.beatOffset > 0.01);
    const macroRows = (p.macro||[]).map((mb, mi) => {
      const d = this.macroDrafts[mb.id] || {};
      const locked = !!mb.locked;
      const chk = !!(this.state.checked||{})[mb.id];
      const st = this._macroBarStats(mb);
      // odd measure counts are legitimate on the very first / very last section
      if(mi === 0 || mi === (p.macro||[]).length - 1) st.off = false;
      return { id: mb.id, label: mb.label||mb.type, color: mb.color, locked, chk, colorOpen: this.state.macroColorFor === mb.id,
        swatches: SECTION_PALETTE.concat(['#FF4FA3', '#FFFFFF']).map(c => ({ c, id: mb.id, style: `cursor:pointer;width:18px;height:18px;border-radius:4px;padding:0;background:${c};border:2px solid ${c === mb.color ? '#FFFFFF' : 'transparent'};` })),
        durPad: fmtDurPad(mb.end - mb.start).padStart(9,' '),
        barsVal: d.bars !== undefined ? d.bars : (st.short || ''), barStats: st.full, barShort: st.short,
        barsStyle: `width:64px;background:transparent;border:1px solid ${st.off?'#FFB02066':'transparent'};color:${st.off?'#FFC24D':'var(--soft)'};border-radius:6px;padding:4px 5px;font-size:11px;font-family:'JetBrains Mono';text-align:right;outline:none;`,
        start: d.start !== undefined ? d.start : fmtClock(mb.start),
        end: d.end !== undefined ? d.end : fmtClock(mb.end),
        startSec: mb.start, endSec: mb.end,
        copyStartStyle: `cursor:pointer;background:transparent;border:none;color:${this.state.copiedTimeKey===mb.id+'s'?LOCK_GREEN:'var(--dim)'};font-size:11px;padding:0 2px;flex:none;`,
        copyEndStyle: `cursor:pointer;background:transparent;border:none;color:${this.state.copiedTimeKey===mb.id+'e'?LOCK_GREEN:'var(--dim)'};font-size:11px;padding:0 2px;flex:none;`,
        playIcon: (this.state.playing && this.state.activePlayId === mb.id) ? '❚❚' : '▶',
        copyIcon: this.state.copiedMacroId === mb.id ? '✓' : '⧉',
        lockIcon: locked ? '🔒' : '🔓',
        lockStyle: `cursor:pointer;background:${locked?'rgba(31,227,154,.16)':'var(--panel2)'};border:1px solid ${locked?LOCK_GREEN:'var(--line)'};color:${locked?LOCK_GREEN:'var(--dim)'};border-radius:6px;width:28px;height:28px;font-size:12px;`,
        timeStyle: `width:96px;background:${locked?'var(--panel)':'var(--panel2)'};border:1px solid var(--line);color:${locked?'var(--dim)':'var(--soft)'};border-radius:6px;padding:5px 7px;font-size:12px;font-family:'JetBrains Mono';outline:none;`,
        labelStyle: `flex:1;min-width:120px;background:${locked?'var(--panel)':'var(--panel2)'};border:1px solid var(--line);color:${locked?'var(--dim)':'var(--txt)'};font-weight:600;border-radius:6px;padding:5px 8px;font-size:13px;outline:none;` };
    });
    // auto-slice guide chips
    const guideChips = (p.sliceGuides || []).map(g => { const d = MUSICAL_DIV_MAP[g.div] || {}, gc = d.color || g.color || '#E2A6FF'; return { len: (g.div != null ? g.div : String(g.len)), label: (d.label || (g.len + 's')) + ' · ' + fmtMs(g.len),
      style: `cursor:pointer;background:${gc}22;border:1px solid ${gc};color:${gc};border-radius:20px;padding:4px 10px;font-size:11px;font-weight:700;font-family:'JetBrains Mono';`, miniLabel: (d.label || (g.len + 's')), miniStyle: `cursor:pointer;flex:none;box-sizing:border-box;height:28px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:${gc}22;border:1px solid ${gc};color:${gc};box-shadow:0 0 6px ${gc}66;border-radius:6px;padding:2px 5px;font-size:9px;font-weight:700;font-family:'JetBrains Mono';white-space:nowrap;` }; });;

    // section cards — pending (just-created) float to the top until Applied, rest chronological
    const _wIdx = this._wordIndex();
    const maxLock = this.maxLockSeconds();
    // undated cards (created by length, no times yet) hold the very top until confirmed
    const undated = p.sections.filter(s => s.undated && this._inView(s));
    const pend = [];
    const commAll = p.sections.filter(s => !s.undated).sort((a,b)=>a.start-b.start);
    const comm = commAll.filter(s => this._inView(s));
    const ordered = [...undated, ...pend, ...comm];
    // merged-run info (green right-side bracket: sequential merged cards share one
    // bracket; when everything is merged it spans the whole list) + plus-insert gaps
    const mergesArr = p.cardMerges || [];
    const runInfo = {}, plusNext = {};
    for(let i=0;i<commAll.length;i++){
      const comm = commAll;
      const prevLinked = i>0 && mergesArr.includes(comm[i-1].id + '|' + comm[i].id);
      const nextLinked = i<comm.length-1 && mergesArr.includes(comm[i].id + '|' + comm[i+1].id);
      runInfo[comm[i].id] = prevLinked && nextLinked ? 'mid' : (prevLinked ? 'end' : (nextLinked ? 'start' : null));
      // open time after the LAST card, up to the end of the song
      if(i === comm.length - 1 && p.duration && p.duration - comm[i].end > 0.06) plusNext[comm[i].id] = '__end';
      // + only where something is actually MISSING: no + when the pair's times touch
      // (no gap to fill) or their lyrics are word-contiguous (no missing lyrics)
      if(i<comm.length-1){
        const a = comm[i], b = comm[i+1];
        const touching = Math.abs(b.start - a.end) < 0.06;
        const wordContig = a.w0 != null && a.w1 != null && b.w0 != null && b.w1 != null && b.w0 <= a.w1 + 1;
        if(!nextLinked && !touching && !wordContig) plusNext[a.id] = b.id;
      }
    }
    const sectionRows = ordered.map(s => {
      const d = this.rowDrafts[s.id] || {};
      const dirty = !!this.state.dirtyRows[s.id];
      const meta = KIND_META[s.kind] || KIND_META['Lyrical'];
      const over = maxLock > 0 && (s.end - s.start) > maxLock;
      const lockDisabled = !s.locked && over;
      const needsApply = dirty;
      const dens = this.computeDensity(s.start, s.end);
      const dm = densityMaps();
      return {
        id: s.id, kind: s.kind, title: s.title || '', color: meta.color, locked: !!s.locked, pending: false, num: numOf(s.id),
        undes: s.kind === 'Undesignated',
        ...(() => {
          const macs = sanitizeMacro(p.macro||[]);
          const TOL = 0.06;
          // A card only needs a J/L cut when one of its own edges lands NEAR a macro
          // boundary without matching it. Perfect alignment = no cut needed at all.
          const near = (t) => { let best = null;
            for(const m of macs){ for(const b of [m.start, m.end]){
              const d = Math.abs(b - t); if(best == null || d < best) best = d; } }
            return best; };
          const dStart = near(s.start), dEnd = near(s.end);
          const inSong = (t) => t > TOL && t < (p.duration||0) - TOL;
          // off-alignment window: close enough to be the same boundary, not exact
          const offJ = inSong(s.end)   && dEnd   != null && dEnd   > TOL && dEnd   < 1.5;
          const offL = inSong(s.start) && dStart != null && dStart > TOL && dStart < 1.5;
          // never both — the closer misalignment wins
          const useJ = offJ && (!offL || dEnd <= dStart);
          const useL = offL && !useJ;
          return { showJ: useJ, showL: useL, jlCut: !!s.jlCut, jlColor: s.jlCut ? (s.jlSuggested ? '#6E8BFF' : '#FFD23D') : 'var(--dim)' };
        })(),
        jCut: !!s.jCut, lCut: !!s.lCut,
        kindOptions: (s.kind === 'Undesignated' ? ['Undesignated', ...CARD_KINDS] : CARD_KINDS).map(k => ({ v: k, label: k === 'Lyrical' ? 'Lip sync' : k })),
        ...this._mouthVals(s), ...this._subVals(s),
        chk: !!(this.state.checked||{})[s.id],
        undated: !!s.undated,
        undatedNote: s.wantLabel ? ('Needs start / stop · ' + s.wantLabel + ' (' + fmtMs(s.wantDur || 0) + ')') : 'Needs start / stop',
        drift: this._cardDrift(s, _wIdx) > 0.25,
        driftLabel: '⚠ off its lyrics',
        lyricsBoxStyle: `width:100%;box-sizing:border-box;margin-top:10px;background:var(--panel2);border:1px solid ${this._cardDrift(s, _wIdx) > 0.25 ? '#FFB020' : 'var(--line)'};color:${this._cardDrift(s, _wIdx) > 0.25 ? '#FFC24D' : 'var(--soft)'};border-radius:8px;padding:8px 10px;font-size:13px;line-height:1.5;outline:none;`,
        rowStyle: `position:relative;background-color:${this._cardDrift(s, _wIdx) > 0.25?'rgba(255,176,32,.08)':((this.state.flashCardId===s.id || (this.state.flashIds||{})[s.id])?'rgba(255,244,247,.22)':'var(--panel)')};border:1px solid ${this._cardDrift(s, _wIdx) > 0.25?'#FFB020':(this.state.oversizedIds||[]).includes(s.id)&&s.locked?'#FF3366':((this.state.flashCardId===s.id || (this.state.flashIds||{})[s.id])?acc:'var(--line)')};${this._stripeCss(s, meta.color)}border-radius:12px;padding:14px 16px;transition:background .3s,border-color .3s;${(this.state.oversizedIds||[]).includes(s.id)&&s.locked?'animation:mvpblinkred 1.1s infinite;':''}`,
        hasMergeBar: !!runInfo[s.id],
        mergeBarStyle: runInfo[s.id] ? `position:absolute;right:4px;width:5px;background:${LOCK_GREEN};top:${runInfo[s.id]==='start'?'8px':'-12px'};bottom:${runInfo[s.id]==='end'?'8px':'-12px'};border-radius:${runInfo[s.id]==='start'?'4px 4px 0 0':(runInfo[s.id]==='end'?'0 0 4px 4px':'0')};pointer-events:none;z-index:2;` : '',
        hasPlusAfter: !!plusNext[s.id], nextId: plusNext[s.id] || '',
        copyBg: this.state.copiedCardId === s.id ? 'rgba(255,244,247,.25)' : 'var(--panel2)',
        hasDensity: dens != null, density: dens || 0,
        densityStyle: dens != null ? `flex:none;display:inline-flex;align-items:center;gap:4px;background:${dm.color(dens)}22;border:1px solid ${dm.color(dens)}66;color:${dm.color(dens)};border-radius:6px;padding:4px 8px;font-family:'JetBrains Mono';font-size:11px;font-weight:700;` : '',
        densityTitle: dens != null ? ('Density '+dens+'/10 · '+dm.band(dens)+' — '+dm.pacing(dens)) : '',
        start: d.start !== undefined ? d.start : fmtClock(s.start),
        end: d.end !== undefined ? d.end : fmtClock(s.end),
        durLabel: fmtDur(s.end-s.start), needsApply,
        durVal: (this.durDrafts||{})[s.id] !== undefined ? this.durDrafts[s.id] : fmtClock(s.end - s.start), durSec: round3(s.end - s.start),
        copyDurStyle: `cursor:pointer;background:transparent;border:none;color:${this.state.copiedTimeKey===s.id+'d'?LOCK_GREEN:'var(--dim)'};font-size:11px;padding:0 2px;flex:none;`,
        framesLabel: s.undated ? '' : ((this._F(s.end) - this._F(s.start)) + 'f'),
        framesTitle: s.undated ? '' : ('Frames ' + this._F(s.start) + ' → ' + this._F(s.end) + ' at ' + this._fps() + ' fps' + (s.cutStyle && s.cutStyle !== 'hard_cut' ? ' · ' + s.cutStyle.replace('_','-') + (s.jlOffset ? ' +' + s.jlOffset + 'f' : '') : '')),
        playLabel: (this.state.playing && this.state.activePlayId === s.id) ? '❚❚ Pause' : '▶ Play',
        cardBorder: s.locked ? LOCK_GREEN : meta.color,
        timeBorder: needsApply ? acc : 'var(--line)',
        startSec: s.start, endSec: s.end,
        ...(() => { const sm = (this.state.splitMode || {})[s.id] || 'len', on = 'cursor:pointer;background:var(--accent,#FF4FA3);color:#130F17;border:none;padding:4px 8px;font-size:10.5px;font-weight:700;', off = 'cursor:pointer;background:var(--panel2);color:var(--soft);border:none;padding:4px 8px;font-size:10.5px;font-weight:600;';
          return { splitLenStyle: sm === 'len' ? on : off, splitAtStyle: sm === 'at' ? on : off,
            splitPh: sm === 'len' ? '00:01:500' : fmtClock(round3((s.start + s.end) / 2)),
            splitTitle: sm === 'len' ? 'How far into this card to split — e.g. 00:01:500 makes the first card 1.5 s long (this card is ' + fmtMs(s.end - s.start) + ')' : 'The song time to split at — between ' + fmtClock(s.start) + ' and ' + fmtClock(s.end) }; })(),
        copyStartStyle: `cursor:pointer;background:transparent;border:none;color:${this.state.copiedTimeKey===s.id+'s'?LOCK_GREEN:'var(--dim)'};font-size:11px;padding:0 2px;flex:none;`,
        copyEndStyle: `cursor:pointer;background:transparent;border:none;color:${this.state.copiedTimeKey===s.id+'e'?LOCK_GREEN:'var(--dim)'};font-size:11px;padding:0 2px;flex:none;`,
        lockLabel: s.locked ? '🔒 Locked' : (lockDisabled ? 'Too long' : 'Lock'), lockDisabled,
        lockStyle: `cursor:${lockDisabled?'not-allowed':'pointer'};background:${s.locked?'rgba(31,227,154,.16)':'var(--panel2)'};border:1px solid ${s.locked?LOCK_GREEN:'var(--line)'};color:${s.locked?LOCK_GREEN:(lockDisabled?'var(--dim)':'var(--txt)')};border-radius:7px;padding:6px 11px;font-size:12px;font-weight:700;opacity:${lockDisabled?0.55:1};`,
        lockTitle: lockDisabled ? ('This section is '+fmtDur(s.end-s.start)+' — over the '+maxLock+'s lock limit. Slice it smaller first.') : (s.locked ? 'Click to unlock' : 'Lock to complete this section'),
        lyrics: s.lyrics || '', shotCount: this.shotsForSection(s.id).length,
      };
    });
    // group card rows under their LOCKED macro brackets — each shows a coloured rail
    // with a rotated title; cards outside any locked bracket render rail-less, in order.
    const lockedBrs = sanitizeMacro(p.macro||[]).filter(m => m.locked && !isLeadBr(m));
    const secById = {}; p.sections.forEach(s => { secById[s.id] = s; });
    const gstream = lockedBrs.map(m => ({ t: m.start, br: m, cards: [] }));
    sectionRows.forEach(row => {
      const s = secById[row.id];
      const br = (s && !row.pending) ? this._homeBr(s, lockedBrs, 0.02) : null;
      if(br){ gstream.find(g => g.br === br).cards.push(row); }
      else gstream.push({ t: row.pending ? -1 : (s ? s.start : 0), br: null, cards: [row] });
    });
    gstream.sort((a,b) => a.t - b.t);
    // a bracket rail turns GREEN once its whole span is filled by sequential cards
    const railFilled = (br) => {
      const tol = 0.12;
      const inBr = p.sections.filter(s => !s.pending && this._homeBr(s, lockedBrs, 0.02) === br)
        .sort((a,b)=>a.start-b.start);
      if(!inBr.length) return false;
      if(inBr[0].start > br.start + tol) return false;
      let reach = inBr[0].end;
      for(let i=1;i<inBr.length;i++){
        if(inBr[i].start > reach + tol) return false;
        reach = Math.max(reach, inBr[i].end);
      }
      return reach >= br.end - tol;
    };
    const cardGroups = [];
    for(const g of gstream){
      const last = cardGroups[cardGroups.length-1];
      if(!g.br && last && !last.hasRail){ last.cards.push(...g.cards); continue; }
      const filled = g.br ? railFilled(g.br) : false;
      cardGroups.push({ id: g.br ? g.br.id : ('loose'+cardGroups.length), hasRail: !!g.br,
        label: g.br ? (g.br.label || g.br.type || 'Section') : '',
        color: g.br ? g.br.color : 'transparent',
        empty: !!g.br && g.cards.length === 0,
        chk: g.cards.length > 0 && g.cards.every(c => (this.state.checked||{})[c.id]), ids: g.cards.map(c => c.id).join(','),
        cards: g.cards });
    }
    // sliced-for-generation families: the original card is a bracket around its pieces
    // (pieces to the right, parent colour, green once every piece is locked)
    const parents = p.cardParents || {}, gpOpen = this.state.gpOpen || {}, chkd = this.state.checked || {};
    cardGroups.forEach(g => {
      const items = [];
      g.cards.forEach(row => {
        const sx = secById[row.id], gp = sx && sx.gp && parents[sx.gp] ? sx.gp : null, last = items[items.length - 1];
        if(gp && last && last.gp === gp){ last.cards.push(row); return; }
        items.push({ gp, cards: [row] });
      });
      g.items = items.map((it, k) => {
        if(!it.gp) return { key: 'c' + it.cards[0].id, fam: false, gp: '', cards: it.cards, wrapStyle: 'display:flex;flex-direction:column;gap:10px;', kidsStyle: 'display:flex;flex-direction:column;gap:10px;', headStyle: '', ids: '', chk: false, caret: '', title: '', times: '', badge: '', badgeStyle: '', open: false, lyrics: '', color: '' };
        const par = parents[it.gp], kids = p.sections.filter(x => x.gp === it.gp), done = kids.length > 0 && kids.every(x => x.locked);
        const col = (par.color || (secById[it.cards[0].id] || {}).color || it.cards[0].color || '#9C90A6'), rail = done ? LOCK_GREEN : col;
        const model = (kids[0] && kids[0].genModel) || '';
        return { key: 'f' + it.gp, fam: true, gp: it.gp, cards: it.cards, color: col, open: !!gpOpen[it.gp],
          caret: gpOpen[it.gp] ? '\u25be' : '\u25b8', title: (par.title || '').trim() || (par.kind === 'Lyrical' ? 'Lip sync' : (par.kind || 'Card')),
          times: fmtClock(par.start) + ' \u2192 ' + fmtClock(par.end) + ' \u00b7 ' + fmtMs(par.end - par.start),
          badge: done ? '\u2713 ' + kids.length + ' cards locked' : 'Sliced into ' + kids.length + (model ? ' for ' + model : ''),
          badgeStyle: `flex:none;border-radius:6px;padding:2px 8px;font-size:10.5px;font-weight:800;letter-spacing:.04em;background:${done ? 'rgba(31,227,154,.16)' : col + '22'};border:1px solid ${done ? LOCK_GREEN : col + '88'};color:${done ? LOCK_GREEN : col};`,
          lyrics: (par.lyrics || '').trim() || 'No lyrics on the original card.',
          ids: kids.map(x => x.id).join(','), chk: kids.length > 0 && kids.every(x => chkd[x.id]),
          wrapStyle: `display:flex;flex-direction:column;gap:8px;border:1px solid ${rail}${done ? '' : '66'};border-left:5px solid ${rail};border-radius:10px;padding:8px 8px 8px 10px;background:${col}0d;`,
          headStyle: 'padding:2px 2px 0;',
          kidsStyle: 'display:flex;flex-direction:column;gap:10px;margin-left:22px;' };
      });
    });
    // advancement gate
    const cov = this.coverage();
    const allLocked = sections.length > 0 && sections.every(s => s.locked);
    const lockedCount = sections.filter(s => s.locked).length;
    const canAdvance = sections.length > 0 && cov.full && allLocked;
    const coveragePct = dur ? Math.min(100, Math.round(cov.covered/dur*100)) : 0;

    // PDF export — Phase 1 report only: song basics, bracket structure, sections.
    // (No audio-analysis ratings or camera-shot suggestions — those are later phases.)
    const printBrackets = sanitizeMacro(p.macro||[]).map(m => ({
      label: m.label || m.type,
      timeLabel: fmtClock(m.start) + '–' + fmtClock(m.end),
    }));
    // ---- printable shot list: header stats, structure strip, shots grouped by macro ----
    const _pSec = [...this.filteredSections()].sort((x,y)=>x.start-y.start);
    const _pMac = [...sanitizeMacro(p.macro||[])].sort((x,y)=>x.start-y.start);
    const _pType = (k) => ({ Lyrical: ['Lip sync', '#4B6BFF'], Special: ['Special', '#FFB020'], Gap: ['Gap', '#9C90A6'], 'Instrumental Gap': ['Gap', '#9C90A6'], Undesignated: ['Blank', '#FFF4F7'] })[k] || [k || '—', '#999'];
    const _pDot = (c) => 'flex:none;width:9px;height:9px;border-radius:2px;background:' + c + ';';
    const _pBars = (a2, b2) => { const bs = this._barSeconds(); if(!bs) return ''; const n = Math.round((b2 - a2) / bs * 4) / 4; return n + (n === 1 ? ' bar' : ' bars'); };
    const _pRow = (s2, i) => { let [t, c] = _pType(s2.kind); const _mo = this._mouthOf(s2); if(_mo === 'vocal'){ t = 'Vocalizing'; c = '#2BC98C'; } else if(_mo === 'none'){ t = 'No sync'; c = '#9C90A6'; } else if(this._subOf(s2) === 'vocal_still'){ t = 'Special · vocalizing, mouth still'; } else if(this._subOf(s2) === 'broll_vocal'){ t = 'B-roll · vocalizing'; } else if(this._subOf(s2) === 'broll'){ t = 'B-roll'; } return {
      num: String(i+1).padStart(2,'0'), inOut: fmtClock(s2.start) + ' → ' + fmtClock(s2.end), dur: fmtDur(s2.end - s2.start),
      type: t, dotStyle: _pDot(c), title: s2.title || (s2.kind === 'Undesignated' ? 'Untitled shot' : t + ' shot'),
      hasLyrics: !!(s2.lyrics||'').trim(), lyrics: (s2.lyrics||'').trim(),
      hasNotes: !!(s2.moodNotes||'').trim(), notes: (s2.moodNotes||'').trim(),
      hasCuts: !!(s2.jCut || s2.lCut), cuts: [s2.jCut ? 'J-cut' : '', s2.lCut ? 'L-cut' : ''].filter(Boolean).join(' · ') }; };
    const _pNum = {}; _pSec.forEach((x,i) => { _pNum[x.id] = i; });
    const _pHead = (c, top) => 'display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-top:' + top + 'px;padding:6px 8px;background:' + c + '22;border-left:4px solid ' + c + ';break-after:avoid;';
    let printGroups;
    if(_pMac.length){
      const used = new Set();
      printGroups = _pMac.map(m => {
        const rows = _pSec.filter(x => { const mid = (x.start + x.end) / 2; return !used.has(x.id) && mid >= m.start - 0.01 && mid < m.end + 0.01; });
        rows.forEach(x => used.add(x.id));
        const c = m.color || '#bbbbbb', bars = _pBars(m.start, m.end);
        return { label: m.label || m.type, meta: fmtClock(m.start) + ' → ' + fmtClock(m.end) + '  ·  ' + fmtDur(m.end - m.start) + (bars ? '  ·  ' + bars : '') + '  ·  ' + rows.length + ' shot' + (rows.length === 1 ? '' : 's'),
          headStyle: _pHead(c, 12), rows: rows.map(x => _pRow(x, _pNum[x.id])) };
      }).filter(g => g.rows.length);
      const loose = _pSec.filter(x => !used.has(x.id));
      if(loose.length) printGroups.push({ label: 'Outside the song structure', meta: loose.length + ' shots', headStyle: _pHead('#999999', 12), rows: loose.map(x => _pRow(x, _pNum[x.id])) });
    } else {
      printGroups = _pSec.length ? [{ label: 'Shots', meta: _pSec.length + ' shots', headStyle: _pHead('#999999', 8), rows: _pSec.map((x,i) => _pRow(x, i)) }] : [];
    }
    const _pAsl = _pSec.length ? _pSec.reduce((a2,x) => a2 + (x.end - x.start), 0) / _pSec.length : 0;
    const printInfo = {
      printTitle: (p.meta.song || '').trim() || (p.audioName || 'Untitled song').replace(/\.[^.]+$/, ''),
      printArtist: (p.meta.artist || '').trim(), printHasArtist: !!(p.meta.artist || '').trim(),
      printDate: new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }),
      printStats: [
        { k: 'Length', v: dur ? fmtClock(dur) : '—' }, { k: 'Tempo', v: p.bpm ? (Math.round(p.bpm*10)/10) + ' BPM' : '—' },
        { k: 'Time sig', v: p.timeSig || '4/4' }, { k: 'Sections', v: String(_pMac.length) },
        { k: 'Shots', v: String(_pSec.length) }, { k: 'Avg shot', v: _pAsl ? fmtDur(_pAsl) : '—' } ],
      printHasStructure: _pMac.length > 0 && dur > 0,
      printStructure: _pMac.map(m => { const c = m.color || '#bbbbbb', w = (m.end - m.start) / (dur || 1) * 100;
        return { label: m.label || m.type, short: w > 5 ? (m.label || m.type) : '', timeLabel: fmtClock(m.start),
          barStyle: 'flex:none;width:' + w + '%;background:' + c + '55;border-right:1px solid #fff;display:flex;align-items:center;overflow:hidden;',
          dotStyle: _pDot(c) }; }),
      printGroups, printNoCards: _pSec.length === 0,
      printFooter: (p.audioName || '') + (p.audioName ? '  ·  ' : '') + _pSec.length + ' shots',
    };
    const printCards = this.filteredSections().map((s,i) => ({
      num: String(i+1).padStart(2,'0'),
      title: (s.title ? s.title + ' · ' : '') + (s.kind === 'Undesignated' ? 'Blank' : s.kind),
      timeLabel: fmtClock(s.start) + ' → ' + fmtClock(s.end),
      durLabel: fmtDur(s.end - s.start),
      hasLyrics: !!(s.lyrics||'').trim(), lyrics: s.lyrics || '',
      hasNotes: !!(s.moodNotes||'').trim(), notes: s.moodNotes || '',
      hasCam: !!((s.camShot||'') || (s.camMove||'') || (s.camNotes||'').trim()),
      cam: [s.camShot, s.camMove].filter(Boolean).join(' · ') + ((s.camNotes||'').trim() ? ((s.camShot||s.camMove?' — ':'') + s.camNotes.trim()) : ''),
      hasClip: !!s.clipFile, clip: (s.clipKind === 'video' ? '🎬 ' : '🖼 ') + (s.clipFile || ''),
    }));

    // mapping page data (only when active)
    const mapRaw = view === 'mapping' ? this.mappingLines() : { lines: [], barriers: [], hasLyrics: false };
    // several boundaries can land on the same lyric line — keep them ALL, stacked, or
    // the ones that collide become impossible to correct on this page
    const barrierByLine = {}; mapRaw.barriers.forEach(b => { (barrierByLine[b.line] = barrierByLine[b.line] || []).push(b); });
    const mapCheck = this.state.mappingMode === 'check';
    const mapLines = mapRaw.lines.map(l => { const bs = barrierByLine[l.idx] || []; return { ...l, hasBar: bs.length > 0,
      bars: bs.map(b => ({ label: b.label, aid: b.aid, bid: b.bid, locked: b.locked ? '1' : '0',
        title: b.locked ? 'Locked — unlock these brackets in Phase 1 to move this line' : (mapCheck ? 'Drag up / down to move this section barrier' : 'Section barrier (drag it in Check brackets mode)'),
        style: `display:flex;align-items:center;gap:8px;margin:5px 0;padding:5px 0;touch-action:none;cursor:${b.locked ? 'not-allowed' : (mapCheck ? 'ns-resize' : 'default')};opacity:${mapCheck ? 1 : .55};` })) }; });
    const mapHasLyrics = mapRaw.hasLyrics;
    const mmBtn = (m, c) => `cursor:pointer;border:none;border-radius:8px;padding:9px 12px;font-size:13px;font-weight:700;background:${this.state.mappingMode===m?(c||acc):'transparent'};color:${this.state.mappingMode===m?'#130F17':'var(--dim)'};`;

    // shots grouped
    const filter = this.state.statusFilter;
    const groupFor = (sec) => {
      const lines = sec.id ? this.lyricLinesFor(sec) : [];
      let shots = this.shotsForSection(sec.id);
      const totalDur = shots.reduce((a,b)=>a+(b.duration||0),0);
      if(filter !== 'all') shots = shots.filter(sh => sh.status === filter);
      const shotsV = shots.map((sh,i) => {
        const st = STATUSES[sh.status] || STATUSES.Planned;
        return { ...sh, num: i+1, statusBg: st.bg, statusColor: st.color,
          durLabel: fmtMs(sh.duration), durPresetVal: DURATION_PRESETS.includes(sh.duration) ? String(sh.duration) : '__custom',
          printNote: [sh.lyricLine?('“'+sh.lyricLine+'”'):'', sh.notes, sh.location?('@ '+sh.location):''].filter(Boolean).join(' — ') };
      });
      const key = sec.id || 'unassigned';
      const busy = this.state.aiBusy[key];
      const dens = sec.id ? this.computeDensity(sec.start, sec.end) : null;
      const dm = densityMaps();
      return {
        id: sec.id || 'null', label: sec.title || sec.kind || sec.label || sec.type, color: (KIND_META[sec.kind]||{}).color || sec.color,
        laneLabel: sec.kind || ((sec.lane||'top') === 'bottom' ? 'Special' : 'Lyrical'),
        timeLabel: sec.id ? (fmtClock(sec.start)+' – '+fmtClock(sec.end)) : '—',
        shotCount: this.shotsForSection(sec.id).length, durLabel: fmtDur(totalDur),
        hasDensity: dens != null, density: dens || 0,
        densityStyle: dens != null ? `flex:none;display:inline-flex;align-items:center;gap:4px;background:${dm.color(dens)}22;border:1px solid ${dm.color(dens)}66;color:${dm.color(dens)};border-radius:6px;padding:3px 8px;font-family:'JetBrains Mono';font-size:11px;font-weight:700;` : '',
        densityTitle: dens != null ? ('Density '+dens+'/10 · '+dm.band(dens)+' — '+dm.pacing(dens)+' · '+dm.physics(dens)) : '',
        empty: shotsV.length === 0, shots: shotsV, lyricLines: lines,
        aiLabel: busy ? 'Thinking…' : '✦ AI shots',
        aiStyle: `cursor:${busy?'wait':'pointer'};background:${busy?'#2A2132':'rgba(255,244,247,.12)'};border:1px solid ${acc}55;color:${acc};border-radius:8px;padding:7px 12px;font-size:12px;font-weight:600;${busy?'animation:mvppulse 1s infinite;':''}`,
      };
    };
    const shotGroups = sections.map(groupFor);
    const unassigned = this.shotsForSection(null);
    if(unassigned.length){ shotGroups.push(groupFor({ id: null, kind: 'Special', label: 'Unassigned', type: 'Outro', color: '#9C90A6', start: 0, end: 0, lyrics: '', lane: 'bottom' })); }

    // stats
    const allShots = p.shots;
    const totalPlanned = allShots.reduce((a,b)=>a+(b.duration||0),0);
    const editedCount = allShots.filter(s=>s.status==='Edited').length;
    // % completed = share of the track covered by LOCKED sections (locked = completed)
    const lockedIvSecs = p.sections.filter(s=>s.locked).map(s=>[Math.max(0,s.start),Math.min(dur,s.end)]).filter(([a,b])=>b>a).sort((x,y)=>x[0]-y[0]);
    let lockedCov = 0, lcEnd = -Infinity;
    for(const [a,b] of lockedIvSecs){ if(a>lcEnd){ lockedCov += b-a; lcEnd=b; } else if(b>lcEnd){ lockedCov += b-lcEnd; lcEnd=b; } }
    const statProgress = dur ? Math.min(100, Math.round(lockedCov/dur*100)) : 0;

    // storyboard
    const orderedShots = [];
    sections.forEach(sec => this.shotsForSection(sec.id).forEach(sh => orderedShots.push({ sh, sec })));
    this.shotsForSection(null).forEach(sh => orderedShots.push({ sh, sec: null }));
    const storyItems = orderedShots.map(({sh,sec},i) => {
      const st = STATUSES[sh.status] || STATUSES.Planned;
      return { sbId: 'sb_'+sh.id, placeholder: sh.shotType+' · '+sh.movement, num: i+1,
        sectionLabel: sec ? (sec.title||sec.kind||sec.label||sec.type) : 'Unassigned', color: sec ? ((KIND_META[sec.kind]||{}).color || sec.color) : '#9C90A6',
        shotType: sh.shotType, movement: sh.movement, durLabel: fmtMs(sh.duration),
        status: sh.status, statusBg: st.bg, statusColor: st.color,
        hasLyric: !!sh.lyricLine, lyricLine: sh.lyricLine, hasNotes: !!sh.notes, notes: sh.notes };
    });

    // schedule
    const byLoc = {};
    orderedShots.forEach(({sh,sec},i) => {
      const loc = (sh.location||'').trim() || 'Unassigned location';
      if(!byLoc[loc]) byLoc[loc] = [];
      byLoc[loc].push({ num: i+1, color: sec?((KIND_META[sec.kind]||{}).color||sec.color):'#9C90A6', sectionLabel: sec?(sec.title||sec.kind||sec.label||sec.type):'—',
        desc: sh.shotType+' · '+sh.movement+(sh.lyricLine?(' — “'+sh.lyricLine+'”'):(sh.notes?(' — '+sh.notes):'')), durLabel: fmtMs(sh.duration), dur: sh.duration||0 });
    });
    const scheduleGroups = Object.keys(byLoc).map(name => ({ name, count: byLoc[name].length,
      totalLabel: fmtDur(byLoc[name].reduce((a,b)=>a+b.dur,0)), shots: byLoc[name] }));

    // moodboard
    const moodSections = sections.map(s => ({ id: s.id, label: s.title||s.kind||s.label||s.type, color: (KIND_META[s.kind]||{}).color||s.color, notes: s.moodNotes||'',
      slots: [0,1,2].map(k => ({ id: 'mood_'+s.id+'_'+k, placeholder: k===0?'Reference':'Drop ref' })) }));

    // structure key: once brackets exist it mirrors the LIVE macro list (updates as
    // the user adds/locks brackets); before that it previews the parsed lyric blocks
    const lyricStructure = (p.macro||[]).length
      ? sanitizeMacro(p.macro).map(m => ({ type: m.type, label: (m.locked ? '🔒 ' : '') + (m.label || m.type), color: m.color, lineCount: fmtDurPad(m.end - m.start) }))
      : this.parseLyrics(p.meta.lyrics).map(b => ({ type: b.type, label: b.label, color: b.color, lineCount: b.lines.length + 'L' }));

    const kindBtn = (which) => `cursor:pointer;border:none;border-radius:6px;padding:6px 12px;font-size:12px;font-weight:600;white-space:nowrap;background:${this.state.newSectionKind===which?(KIND_META[which].color):'transparent'};color:${this.state.newSectionKind===which?'#130F17':'var(--dim)'};`;

    return {
      accent: acc,
      metaName: p.meta.name, metaSong: p.meta.song || p.meta.name || '', metaArtist: p.meta.artist, metaVibe: p.meta.vibe, metaTreatment: p.meta.treatment, metaLyrics: p.meta.lyrics,
      onMeta: this.onMeta, onExport: this.onExport, onNew: this.onNew,
      statShots: allShots.length, statProgress, statRuntime: fmtDur(totalPlanned),
      navItems, onView: this.onView, showPhases: SHOW_PHASES,
      isTimeline: view==='timeline', isShots: view==='shots', isComingSoon: false, isFx: view==='phase4', isCover: view==='cover', comingSoonPhase: ({ shots: 'Phase 2 · Video Prompt Builder', cut: 'Phase 3 · Video Shot Editor', phase4: 'Phase 4 · Transitional Effects' })[view] || '', isStoryboard: view==='storyboard', isSchedule: view==='schedule', isMoodboard: view==='moodboard',
      noSong: !hasSong, hasSong,
      onPlaySpan: this.onPlaySpan,
      step1Label: hasSong ? ((p.audioName || 'audio loaded') + ' · ' + fmtClock(dur)) : 'no audio loaded',
      step1Btn: hasSong ? '↻ Replace audio' : '⬆ Upload audio',
      step1Border: hasSong ? LOCK_GREEN + '66' : 'var(--accent,#FF4FA3)',
      step2Label: (p.meta.lyrics||'').trim() ? ((p.meta.lyrics||'').split('\n').filter(l => l.trim()).length + ' lines') : (this.state.startNoLyrics ? 'instrumental' : 'paste the lyric sheet'),
      step2Border: ((p.meta.lyrics||'').trim() || this.state.startNoLyrics) ? LOCK_GREEN + '66' : '#6E8BFF66',
      onSetWaveKind: this.onSetWaveKind, waveLyricalStyle: (((this.state.waveKind || 'Lyrical') === 'Lyrical') ? 'cursor:pointer;border:none;border-radius:6px;padding:6px 12px;font-size:12px;font-weight:600;white-space:nowrap;background:' + ((KIND_META['Lyrical']||{}).color || '#6E8BFF') + ';color:#130F17;' : 'cursor:pointer;border:none;border-radius:6px;padding:6px 12px;font-size:12px;font-weight:600;white-space:nowrap;background:transparent;color:var(--soft);'), waveSpecialStyle: (((this.state.waveKind || 'Lyrical') === 'Special') ? 'cursor:pointer;border:none;border-radius:6px;padding:6px 12px;font-size:12px;font-weight:600;white-space:nowrap;background:' + ((KIND_META['Special']||{}).color || '#6E8BFF') + ';color:#130F17;' : 'cursor:pointer;border:none;border-radius:6px;padding:6px 12px;font-size:12px;font-weight:600;white-space:nowrap;background:transparent;color:var(--soft);'),
      onUpload: this.onUpload, onPlanNoAudio: this.onPlanNoAudio, onToggleNoLyrics: this.onToggleNoLyrics,
      ...(() => {
        const hasLyr = !!(p.meta.lyrics||'').trim(), ok = hasLyr || this.state.startNoLyrics;
        return {
          startNoLyrics: !!this.state.startNoLyrics, startBlocked: !ok,
          startLyricReq: ok ? '' : '(required)',
          startLyricStyle: `width:100%;background:var(--panel2);border:1px solid ${hasLyr?'var(--line)':'#FFB02055'};color:var(--soft);border-radius:8px;padding:10px 12px;font-size:13px;line-height:1.55;outline:none;resize:vertical;${this.state.startNoLyrics?'opacity:.4;':''}`,
          startUploadStyle: `cursor:${ok?'pointer':'not-allowed'};background:${ok?'var(--accent,#FF4FA3)':'var(--panel2)'};color:${ok?'#130F17':'var(--dim)'};font-weight:700;border:1px solid ${ok?'var(--accent,#FF4FA3)':'var(--line)'};border-radius:10px;padding:12px 22px;font-size:14px;${ok?'':'pointer-events:none;opacity:.55;'}`,
          startPlanStyle: `cursor:${ok?'pointer':'not-allowed'};background:var(--panel2);border:1px solid var(--line);color:${ok?'var(--txt)':'var(--dim)'};border-radius:10px;padding:12px 22px;font-size:14px;${ok?'':'opacity:.55;'}`,
        };
      })(),
      needsReupload: hasSong && (p.peaks && p.peaks.length>0) && !this.audio,
      onPrevSection: this.onPrevSection, onNextSection: this.onNextSection, onToggleFollow: this.onToggleFollow,
      followStyle: `cursor:pointer;background:${this.state.followOn !== false ? 'linear-gradient(180deg,#FFFFFF,' + acc + ' 55%,color-mix(in srgb,' + acc + ' 80%,#000))' : 'var(--panel2)'};${this.state.followOn !== false ? 'box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(0,0,0,.22),0 3px 10px rgba(0,0,0,.55),0 0 16px rgba(255,244,247,.22);' : ''}border:1px solid ${this.state.followOn !== false ? acc : 'var(--line)'};color:${this.state.followOn !== false ? '#130F17' : 'var(--dim)'};border-radius:8px;width:clamp(18px,1.67vw,34px);height:clamp(18px,1.67vw,34px);font-size:clamp(10px,0.68vw,14px);font-weight:700;flex:none;`,
      onTogglePlay: this.onTogglePlay, onResetToStart: this.onResetToStart, playSymbol: this.state.playing ? '❚❚' : '▶',
      playBtnStyle: `cursor:pointer;background:linear-gradient(180deg,#FFFFFF,${acc} 55%,color-mix(in srgb,${acc} 80%,#000));color:#130F17;box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(0,0,0,.22),0 3px 10px rgba(0,0,0,.55),0 0 16px rgba(255,244,247,.22);border:none;border-radius:9px;width:clamp(30px,2.34vw,46px);height:clamp(18px,1.67vw,34px);font-size:clamp(11px,0.74vw,15px);font-weight:700;display:grid;place-items:center;padding:0;line-height:1;flex:none;margin-right:2px;`,
      currentLabel: fmtClock(this.state.currentTime), durationLabel: fmtClock(dur), timeLabelRef: this.timeLabelRef,
      bpmInput: p.bpm==null?'':p.bpm, onBpm: this.onBpm, onTap: this.onTap,
      timeSigVal: p.timeSig || '4/4', onTimeSig: this.onTimeSig, timeSigOptions: Object.keys(METERS),
      timeSigTitle: p.timeSigAuto ? ('Auto-detected ' + p.timeSigAuto + ' from the audio — change it if it sounds wrong (5/4 and 7/8 are picked by hand)') : 'Time signature — beat & measure math follow it',
      tapHint: this.state.tapTimes.length>=2 ? '('+this.state.tapTimes.length+')' : '',
      beatGridOn: p.beatGridOn,
      beatToggleStyle: `cursor:pointer;background:${p.beatGridOn?'rgba(255,244,247,.14)':'var(--panel2)'};border:1px solid ${p.beatGridOn?acc+'66':'var(--line)'};color:${p.beatGridOn?acc:'var(--dim)'};border-radius:7px;padding:6px 12px;font-size:12px;font-weight:600;`,
      onToggleBeats: this.onToggleBeats,
      onZoomIn: this.onZoomIn, onZoomOut: this.onZoomOut, onZoomSlider: this.onZoomSlider, zoomVal: this.state.zoom, zoomLabel: this.state.zoom.toFixed(2).replace(/\.?0+$/,'')+'×',
      onZoomMax: this.onZoomMax,
      zoomMaxStyle: `cursor:pointer;background:${this.state.zoom>=10?'var(--accent,#FF4FA3)':'var(--panel2)'};border:1px solid ${this.state.zoom>=10?'var(--accent,#FF4FA3)':'var(--line)'};color:${this.state.zoom>=10?'#130F17':'var(--soft)'};border-radius:6px;padding:0 clamp(3px,0.29vw,7px);height:clamp(18px,1.67vw,34px);font-size:clamp(10px,0.64vw,13px);font-weight:700;font-family:'JetBrains Mono';flex:none;`,
      // marker lines (measures / time modes)
      sliceTrackLen: this.state.sliceTrackLen, onSliceTrackLen: this.onSliceTrackLen,
      onSetMarkerMode: this.onSetMarkerMode, onMacroToCards: this.onMacroToCards,
      ...(() => {
        const sp = this.state.sendPick;
        if(!sp) return { sendPickOpen: false, sendPickRows: [] };
        const kind = sp.kind, items = this._sendItemsOf(kind);
        const n = items.filter(it => sp.sel[it.key]).length;
        const cols = SECTION_PALETTE, isGap = kind === 'gap', S = this._t4();
        const tabs = this._tabs(), main = this.state.project.mainTabId;
        const verb = isGap ? 'Slice' : 'Send';
        return { sendPickOpen: true, sendPickIsGap: isGap, sendPickIsCopy: !isGap,
          sendPickTitle: isGap ? 'Slice gaps into shots' : (kind === 'macro' ? 'Copy macro sections to shot cards' : 'Copy micro sections to shot cards'),
          sendPickNote: isGap
            ? 'Pick a size for each gap. Large / Medium / Small are built around your average shot length' + (S.snapBeats ? ', with every cut on the beat where the length allows.' : '. Tick “Cuts on the beat” to land them on the beat.') + ' “As is” leaves a gap alone.'
            : (kind === 'macro'
              ? 'Tick the macro sections to copy, choose which shot list they go to, and optionally divide each into shorter shots. Each piece keeps its section’s name and color.'
              : 'Tick the micro sections to copy, choose which shot list they go to, and optionally divide each into shorter shots. Cards already in that list adapt around them.'),
          sendPickCount: n + ' of ' + items.length + ' selected',
          sendPickGoLabel: n ? (verb + ' ' + n + (isGap ? ' gap' + (n === 1 ? '' : 's') + ' →' : ' to shot cards →')) : 'Nothing selected',
          sendPickGoStyle: `cursor:${n ? 'pointer' : 'not-allowed'};background:${n ? 'var(--accent,#FF4FA3)' : '#211A28'};color:${n ? '#130F17' : '#93859A'};border:1px solid ${n ? 'var(--accent,#FF4FA3)' : '#33293C'};border-radius:8px;padding:9px 16px;font-size:13px;font-weight:700;`,
          sendPickDest: sp.dest || main || '',
          sendPickDests: [...tabs.map((t, i) => ({ v: t.id, label: (t.name || ('Tab ' + t.letter)) + ' · ' + this._cardsOfTab(t).length + ' card' + (this._cardsOfTab(t).length === 1 ? '' : 's') + (t.id === main ? ' · current' : '') })), { v: 'new', label: '＋ New shot list' }],
          sendPickBeatLabel: (S.snapBeats ? '✓ ' : '') + 'Cuts on the beat',
          sendPickBeatStyle: `cursor:pointer;border-radius:6px;padding:4px 10px;font-size:11px;font-weight:700;background:${S.snapBeats ? 'rgba(61,255,176,.16)' : '#211A28'};border:1px solid ${S.snapBeats ? '#3DFFB0' : '#33293C'};color:${S.snapBeats ? '#8FFFD4' : '#BFB0C4'};`,
          sendPickRows: items.map((it, i) => {
            const opts = this._sendOptsFor(kind, it), cur = sp.split[it.key] || '';
            const chosen = this._pickSize(opts, cur);
            return { key: it.key, on: !!sp.sel[it.key], label: it.label,
              times: fmtClock(it.start) + ' → ' + fmtClock(it.end) + '  ·  ' + fmtDur(it.end - it.start),
              lyric: (it.lyrics || '').replace(/\s+/g, ' ').trim().slice(0, 90),
              splitVal: chosen ? chosen.k : '',
              splitOpts: [{ v: '', label: isGap ? 'As is — leave this gap' : '1 card — as is' }, ...opts.map(o => ({ v: o.k, label: o.label }))],
              hasSplit: opts.length > 0,
              dotStyle: `width:9px;height:9px;border-radius:50%;flex:none;background:${it.color || cols[i % cols.length]};`,
              rowStyle: `display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:8px;cursor:pointer;background:${sp.sel[it.key] ? 'rgba(255,244,247,.06)' : 'transparent'};border:1px solid ${sp.sel[it.key] ? '#40344A' : 'transparent'};` };
          }) };
      })(),
      onSendPickSplit: this.onSendPickSplit, onSendPickSize: this.onSendPickSize, onSendPickDest: this.onSendPickDest, onSendPickBeat: this.onSendPickBeat,
      onSendPickToggle: this.onSendPickToggle, onSendOneToCards: this.onSendOneToCards, onAutoLipSync: this.onAutoLipSync, onAlignMacrosToLyrics: this.onAlignMacrosToLyrics, onPickMacroColor: this.onPickMacroColor, onCloseMacroColor: this.onCloseMacroColor, onJumpToMacroWave: this.onJumpToMacroWave, onAlignSectionsToLyrics: this.onAlignSectionsToLyrics, onCardsFromMarkers: this.onCardsFromMarkers, onOpenBulkDl: this.onOpenBulkDl, onBulkDlGo: this.onBulkDlGo, onBulkDlCancel: this.onBulkDlCancel, bulkDlOn: !!this.state.bulkDl, bulkDlMsg: this.state.bulkDl ? ('Download ' + this.state.bulkDl.ids.length + (this.state.bulkDl.checked ? ' checked' : '') + ' shot card' + (this.state.bulkDl.ids.length === 1 ? '' : 's') + ' as:') : '', dlgOn: !!this.state.dlg, dlgMsg: (this.state.dlg||{}).msg || '', dlgIsPrompt: (this.state.dlg||{}).kind === 'prompt', dlgHasCancel: !!this.state.dlg && this.state.dlg.kind !== 'alert', dlgValue: (this.state.dlg||{}).value || '', dlgOkLabel: (this.state.dlg||{}).kind === 'alert' ? 'OK' : ((this.state.dlg||{}).kind === 'prompt' ? 'Save' : 'Yes'), onDlgOk: this.onDlgOk, onDlgCancel: this.onDlgCancel, onDlgText: this.onDlgText, onDlgKey: this.onDlgKey, onLoadAlignment: this.onLoadAlignment, alignLabel: this._alignment ? ('\u23f1 Word timing \u00b7 ' + this._alignment.words.length + ' words') : '\u23f1 Load word timing', onLockKind: this.onLockKind, onCopySelectedCards: this.onCopySelectedCards, onGroupCheck: this.onGroupCheck, onStartOver: this.onStartOver, startOverOn: !!this._startOverKind(), startOverTitle: (() => { const k = this._startOverKind(); return k ? (k.list ? 'Wipe ' + k.name + 's and start fresh' : 'Wipe ' + k.name + ' shot cards and start fresh') : ''; })(), onLsAslDraft: this.onLsAslDraft, lsAsl: this.state.lsAsl || '', onSendPickAll: this.onSendPickAll, onSendPickCancel: this.onSendPickCancel, onSendPickGo: this.onSendPickGo,
      // ---------- Tab 4 panels ----------
      ...(() => {
        if((this.state.wfStep || 1) !== 4) return { t4PanelJL: false, t4PanelGap: false, t4Panel4: false };
        const cur = ((this.state.subStepT||{})[4]) || 1, S = this._t4(), fps = this._fps();
        const chip = (on) => `cursor:pointer;border-radius:7px;padding:6px 10px;font-size:11px;font-weight:700;white-space:nowrap;background:${on ? 'rgba(255,79,163,.16)' : 'transparent'};border:1px solid ${on ? 'var(--accent,#FF4FA3)' : 'var(--line)'};color:${on ? 'var(--accent,#FF4FA3)' : 'var(--dim)'};`;
        const vals = { t4PanelJL: cur === 2, t4PanelGap: false, t4Panel4: cur === 4, onT4LockGaps: this.onT4LockGaps,
          t4EnergyLabel: (S.energyScaled ? '✓ ' : '') + 'Energy sets shot length', t4EnergyStyle: chip(S.energyScaled),
          t4BeatsLabel: (S.snapBeats ? '✓ ' : '') + 'Cuts on the beat', t4BeatsStyle: chip(S.snapBeats),
          t4HandleLabel: 'Handles: ' + (S.handleSec ? S.handleSec + 's' : 'off'), t4HandleStyle: chip(!!S.handleSec), onT4Handle: this.onT4Handle,
          t4LeadLabel: (S.leadIn ? '✓ ' : '') + 'Lip-sync lead-in 1 beat', t4LeadStyle: chip(S.leadIn),
          onT4Fill: this.onT4Fill, onSendOneToCards: this.onSendOneToCards, onT4Profile: this.onT4Profile, onT4Toggle: this.onT4Toggle, onT4Slice: this.onT4Slice, onT4CheckJL: this.onT4CheckJL,
          onT4JLFrames: this.onT4JLFrames, onT4JLClear: this.onT4JLClear, onT4Pattern: this.onT4Pattern, onT4LipRoute: this.onT4LipRoute, onT4Cap: this.onT4Cap,
          onT4Route: this.onT4Route, onT4Jump: this.onT4Jump, onT4Export: this.onT4Export, onT4Copy: this.onT4Copy };
        if(cur === 2){
          const secs = this.state.project.sections.filter(x => !x.undated).sort((a,b)=>a.start-b.start);
          const num = {}; secs.forEach((x, i) => { num[x.id] = i + 1; });
          const rows = [];
          secs.forEach(x => { const o = this._jlOffsets(x);
            if(x.jCut || x.jStart) rows.push({ id: x.id, side: 'j', num: num[x.id], label: (x.title || x.kind), where: 'J cut · end ' + fmtClock(x.end), frames: String(x.jFrames != null ? x.jFrames : Math.max(1, Math.round((o.j || 0.25) * fps))) });
            if(x.lCut || x.lEnd || x.jlCut) rows.push({ id: x.id, side: 'l', num: num[x.id], label: (x.title || x.kind), where: 'L cut · start ' + fmtClock(x.start), frames: String(x.lFrames != null ? x.lFrames : Math.max(1, Math.round((o.l || 0.25) * fps))) });
          });
          vals.t4JLRows = rows; vals.t4HasJL = rows.length > 0; vals.t4NoJL = !rows.length;
          vals.t4PatRows = sanitizeMacro(this.state.project.macro || []).map(m => ({ id: m.id, label: m.label || m.type || 'Section', val: m.editPattern || '',
            times: fmtClock(m.start) + ' → ' + fmtClock(m.end), dot: `width:9px;height:9px;border-radius:50%;flex:none;background:${m.color || '#A89BC9'};`,
            opts: T4_PATTERNS.map(([v, l]) => ({ v, label: l })) }));
          vals.t4HasPat = vals.t4PatRows.length > 0; vals.t4NoPat = !vals.t4PatRows.length;
        }
        if(cur === 3){
          const secs = this.state.project.sections.filter(x => !x.undated).sort((a,b)=>a.start-b.start);
          const num = {}; secs.forEach((x, i) => { num[x.id] = i + 1; });
          const macs = sanitizeMacro(this.state.project.macro || []);
          const gaps = secs.filter(x => x.kind === 'Gap' || x.kind === 'Undesignated');
          const nL = gaps.filter(x => x.locked).length;
          vals.t4GapSummary = gaps.length ? (nL + ' of ' + gaps.length + ' locked') : '';
          vals.t4NoGapRows = !gaps.length;
          vals.t4GapRows = gaps.map(x => { const hb = this._homeBr(x, macs), dF = Math.round(x.end * fps) - Math.round(x.start * fps);
            return { id: x.id, num: '#' + num[x.id], title: x.title || 'Gap', section: hb ? (hb.label || hb.type || '') : '—',
              times: fmtClock(x.start) + ' → ' + fmtClock(x.end), dur: dF + ' f',
              playLabel: (this.state.playing && this.state.activePlayId === x.id) ? '❚❚' : '▶',
              lockLabel: x.locked ? '🔒 Locked' : 'Lock',
              lockStyle: `cursor:pointer;border-radius:6px;padding:4px 9px;font-size:11px;font-weight:700;flex:none;background:${x.locked ? 'rgba(31,227,154,.16)' : 'var(--panel2)'};border:1px solid ${x.locked ? '#1FE39A' : 'var(--line)'};color:${x.locked ? '#1FE39A' : 'var(--txt)'};`,
              rowStyle: `display:flex;align-items:center;gap:9px;padding:6px 8px;border-radius:8px;background:var(--panel2);border-left:3px solid ${x.locked ? '#1FE39A' : 'transparent'};` }; });
        }
        if(cur === 4){
          const pf = this._preflight();
          vals.t4Pipeline = SHOW_PHASES;
          vals.t4GridStyle = SHOW_PHASES ? 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:14px;' : 'display:block;';
          vals.t4LipRoute = S.lipRoute;
          vals.t4LipOpts = [{ v: 'omnihuman', label: 'OmniHuman 1.5' }, { v: 'kling_latentsync', label: 'Kling + LatentSync' }];
          vals.t4CapRows = ['omnihuman', 'kling_latentsync', 'kling_i2v'].map(r => ({ route: r, label: ROUTE_LABEL[r], val: String(S.caps[r]) }));
          vals.t4Summary = pf.secs.length + ' cards · ' + (pf.errors.length ? pf.errors.length + ' error' + (pf.errors.length === 1 ? '' : 's') : 'no errors') + ' · ' + pf.warnings.length + ' warning' + (pf.warnings.length === 1 ? '' : 's') + ' · ' + fps + ' fps';
          vals.t4SummaryStyle = `font-size:13px;font-weight:700;color:${pf.errors.length ? '#FF4FA3' : '#3DFFB0'};`;
          const issue = (lvl) => (x) => ({ id: x.id, has: !!x.id, ref: x.id ? '#' + x.num : 'Song', msg: x.msg,
            style: `display:flex;align-items:baseline;gap:9px;padding:6px 9px;border-radius:7px;font-size:12px;line-height:1.4;cursor:${x.id ? 'pointer' : 'default'};background:${lvl === 'e' ? 'rgba(255,51,102,.08)' : 'transparent'};`,
            tagStyle: `flex:none;font-family:'JetBrains Mono';font-size:10.5px;font-weight:700;color:${lvl === 'e' ? '#FF4FA3' : '#FFC24D'};min-width:44px;` });
          vals.t4Issues = [...pf.errors.map(issue('e')), ...pf.warnings.map(issue('w'))].slice(0, 200);
          vals.t4HasIssues = vals.t4Issues.length > 0; vals.t4Clean = !vals.t4Issues.length;
          const ropts = [{ v: 'auto', label: 'Auto' }, { v: 'omnihuman', label: 'OmniHuman 1.5' }, { v: 'kling_latentsync', label: 'Kling + LatentSync' }, { v: 'kling_i2v', label: 'Kling i2v' }];
          const hd = this._handles(), macs = sanitizeMacro(this.state.project.macro || []);
          vals.t4RouteRows = pf.secs.map(x => { const r = this._routeOf(x), dF = Math.round(x.end * fps) - Math.round(x.start * fps), capF = r ? Math.floor((S.caps[r] || 0) * fps) : 0, hb = this._homeBr(x, macs), h = hd[x.id] || {};
            return { id: x.id, num: '#' + pf.num[x.id], kind: x.kind === 'Lyrical' ? 'Lip sync' : x.kind, section: hb ? (hb.label || hb.type || '') : '—',
              dur: dF + ' f', over: !!(capF && dF > capF), val: x.route || 'auto', opts: ropts, routeLabel: r ? ROUTE_LABEL[r] : 'no route',
              handles: (h.headFrames || h.tailFrames) ? ('+' + (h.headFrames || 0) + ' / +' + (h.tailFrames || 0) + ' f') : '',
              durStyle: `font-family:'JetBrains Mono';font-size:11px;color:${capF && dF > capF ? '#FF4FA3' : 'var(--soft)'};min-width:52px;text-align:right;` }; });
        }
        return vals;
      })(),
      onGoLyricBounds: this.onGoLyricBounds, onExitLyricBounds: this.onExitLyricBounds, onCardsFromLyricSections: this.onCardsFromLyricSections,
      lbGateStyle: '',
      onLbClear: this.onLbClear, onLbDouble: this.onLbDouble, onLbPlay: this.onLbPlay,
      onLbZoom: this.onLbZoom, lbOverlayRef: this.lbOverlayRef,
      lbZoom1Style: `cursor:pointer;background:${this.state.zoom<10?'var(--accent,#FF4FA3)':'var(--panel2)'};border:1px solid ${this.state.zoom<10?'var(--accent,#FF4FA3)':'var(--line)'};color:${this.state.zoom<10?'#130F17':'var(--soft)'};border-radius:7px;padding:0 9px;height:26px;font-size:11px;font-weight:700;font-family:'JetBrains Mono';`,
      lbZoom10Style: `cursor:pointer;background:${this.state.zoom>=10?'var(--accent,#FF4FA3)':'var(--panel2)'};border:1px solid ${this.state.zoom>=10?'var(--accent,#FF4FA3)':'var(--line)'};color:${this.state.zoom>=10?'#130F17':'var(--soft)'};border-radius:7px;padding:0 9px;height:26px;font-size:11px;font-weight:700;font-family:'JetBrains Mono';`,
      isLyricBounds: false,
      lyricLaneBlocks, macroTopBlocks, onDeleteLyricGroup: this.onDeleteLyricGroup, onLaneSeek: this.onLaneSeek,
      ...(() => {
        const cols = LYRIC_LANE_COLS;
        // word-less sections (Intro / Outro) shade the waveform and become macros, but
        // they are not lyrical sections — the list starts at Verse 1
        const gsAll = this._lyricGroups();
        const gs = gsAll.map((g,i) => ({ ...g, _i: i })).filter(g => g.blockIdx != null);
        return {
          hasLyricCards: gs.length > 0, noLyricCards: gs.length === 0,
          ...(() => {
            const blocks = this.parseLyrics(p.meta.lyrics || '');
            const names = (typeof this._lyricSectionNames === 'function') ? this._lyricSectionNames() : [];
            const used = new Set(gs.map(g => g.blockIdx));
            const pend = blocks.map((b, bi) => ({ b, bi })).filter(o => !used.has(o.bi) && (o.b.lines||[]).length).map(o => {
              const c = o.b.color || '#6E8BFF';
              return { name: names[o.bi] || o.b.label || ('Section ' + (o.bi+1)), color: c, lyrics: o.b.lines.join('\n'),
                style: `background:var(--panel2);border:1px dashed var(--line);border-left:4px solid ${c};border-radius:10px;padding:10px 12px;opacity:.9;` };
            });
            return { sheetPending: pend, hasSheetPending: pend.length > 0, noLyricAtAll: gs.length === 0 && pend.length === 0 };
          })(),
          lyricCards: gs.map((g,gi) => {
            const i = g._i;
            const c = cols[i % cols.length], lk = !!g.locked;
            const empty = this._lyricIsEmpty(g);
            const fl = this.state.flashOn && (this.state.flashIds||[]).includes(g.id);
            return {
            i, id: g.id, title: g.label, color: c, locked: lk, unlocked: !lk,
            chk: !!(this.state.checked||{})[g.id],
            name: g.name,
            titleStyle: `flex:none;min-width:90px;max-width:210px;background:transparent;border:1px solid transparent;color:${c};font-weight:700;font-size:13px;font-family:inherit;border-radius:6px;padding:3px 6px;outline:none;`,
            lyricsText: g.lyrics || '',
            lyricsRows: Math.max(3, (g.lyrics || '').split('\n').length),
            lyricsBoxStyle: `width:100%;box-sizing:border-box;margin-top:7px;background:var(--panel);border:1px solid ${empty ? '#FFB02055' : 'var(--line)'};color:var(--soft);border-radius:8px;padding:8px 10px;font-size:12.5px;line-height:1.55;font-family:inherit;font-style:italic;resize:vertical;overflow-y:hidden;outline:none;`,
            num: String(gi+1).padStart(2,'0'),
            times: fmtClock(g.start) + ' → ' + fmtClock(g.end),
            start: fmtClock(g.start), end: fmtClock(g.end),
            startSec: g.start, endSec: g.end,
            durLabel: fmtDurPad(g.end - g.start).padStart(9,' '),
            durVal: (this.durDrafts||{})[g.id] !== undefined ? this.durDrafts[g.id] : fmtClock(g.end - g.start), durSec: round3(g.end - g.start),
            copyDurStyle: `cursor:pointer;background:transparent;border:none;color:${this.state.copiedTimeKey===g.id+'d'?LOCK_GREEN:'var(--dim)'};font-size:11px;padding:0 2px;flex:none;`,
            lyrics: g.lyrics || '(no lyric lines matched — check your lyric sheet order)',
            playIcon: (this.state.playing && this.state.activePlayId === 'lb'+i) ? '❚❚ Stop' : '▶ Play',
            copyLabel: this.state.lbCopied === g.id ? '✓ copied' : '⧉ copy',
            lockIcon: lk ? '🔒' : '🔓',
            lockStyle: `cursor:pointer;background:${lk ? 'rgba(61,255,176,.16)' : 'var(--panel)'};border:1px solid ${lk ? LOCK_GREEN : 'var(--line)'};color:${lk ? LOCK_GREEN : 'var(--dim)'};border-radius:6px;width:26px;height:26px;font-size:11px;flex:none;`,
            timeStyle: `width:96px;background:${lk ? 'var(--panel)' : 'var(--panel2)'};border:1px solid var(--line);color:${lk ? 'var(--dim)' : 'var(--soft)'};border-radius:6px;padding:5px 7px;font-size:12px;font-family:'JetBrains Mono';outline:none;flex:none;`,
            copyStartStyle: `cursor:pointer;background:transparent;border:none;color:${this.state.copiedTimeKey===g.id+'s'?LOCK_GREEN:'var(--dim)'};font-size:11px;padding:0 2px;flex:none;`,
            copyEndStyle: `cursor:pointer;background:transparent;border:none;color:${this.state.copiedTimeKey===g.id+'e'?LOCK_GREEN:'var(--dim)'};font-size:11px;padding:0 2px;flex:none;`,
            cardStyle: `background:${fl ? 'rgba(255,176,32,.18)' : 'var(--panel2)'};border:1px solid ${fl ? '#FFB020' : (lk ? LOCK_GREEN : 'var(--line)')};border-left:4px solid ${fl ? '#FFB020' : c};border-radius:10px;padding:11px 13px;`,
          };}),
        };
      })(),
      lbMode: !!this.state.lbMode, lbOff: !this.state.lbMode, always: true,
      lbGoLabel: this.state.lbMode ? "● Setting micro sections…" : "MANUAL CREATE MICRO SECTIONS →",
      mbGoLabel: this.state.mbMode ? "● Macro sectioning…" : "MANUAL EDIT OR CREATE MACRO SECTIONS →",
      mbMode: !!this.state.mbMode, onGoMacroBounds: this.onGoMacroBounds, onDoneMacroBounds: this.onDoneMacroBounds,
      waveUngate: '',
      onZoom16: this.onZoom16, onArmBeat1: this.onArmBeat1,
      onZoom8: this.onZoom8, onPinDown: this.onPinDown, onRemovePin: this.onRemovePin, onClearPins: this.onClearPins,
      hasPins: (p.placedMarks||[]).length > 0, pinCount: (p.placedMarks||[]).length,
      placedPins: dur ? (p.placedMarks||[]).map(m => ({ t: m, title: 'Your marker @ ' + fmtMs(m) + ' — click to remove',
        style: 'position:absolute;top:-1px;left:calc(' + (m/dur*100) + '% - 7px);width:14px;height:14px;padding:0;border:none;border-radius:0 0 7px 7px;background:transparent;color:transparent;font-size:8px;font-weight:800;line-height:14px;cursor:pointer;z-index:6;opacity:.9;' })) : [],
      durHalfStyle: (this.state.winW || (typeof window !== 'undefined' ? window.innerWidth : 1400)) < 1100 ? 'display:none;' : 'color:var(--dim);', onClearGuides: this.onClearGuides, hasManyGuides: (p.sliceGuides||[]).length > 1,
      zoom8Style: (() => { const z8 = this._zoomForDiv(this._meter().unit === 'e' ? 'beat' : '8th'); const on = Math.abs(this.state.zoom - z8) < 0.6; return "cursor:pointer;background:" + (on?'#FFD23D':'var(--panel2)') + ";border:1px solid " + (on?'#FFD23D':'var(--line)') + ";color:" + (on?'#130F17':'var(--soft)') + ";border-radius:6px;padding:0 clamp(3px,0.29vw,7px);height:clamp(18px,1.67vw,34px);font-size:clamp(10px,0.59vw,13px);font-weight:700;font-family:'JetBrains Mono';flex:none;"; })(),
      zoom16Style: "cursor:pointer;background:" + (Math.abs(this.state.zoom - this._zoomForDiv('16th')) < 0.6 || this.state.zoom>=this._zoomForDiv('16th')?'#FF3366':'var(--panel2)') + ";border:1px solid " + (this.state.zoom>=this._zoomForDiv('16th')?'#FF3366':'var(--line)') + ";color:" + (this.state.zoom>=this._zoomForDiv('16th')?'#130F17':'var(--soft)') + ";border-radius:6px;padding:0 clamp(3px,0.29vw,7px);height:clamp(18px,1.67vw,34px);font-size:clamp(10px,0.64vw,13px);font-weight:700;font-family:'JetBrains Mono';flex:none;",
      beat1Style: "cursor:pointer;background:" + (this.state.armBeat1?'#FF3366':'var(--panel2)') + ";border:1px solid " + (this.state.armBeat1?'#FF3366':'var(--line)') + ";color:" + (this.state.armBeat1?'#130F17':'var(--soft)') + ";border-radius:7px;padding:6px 10px;font-size:12px;font-weight:600;",
      ...(() => {
        const gsRaw = [...(p.lyricGroups||[])].sort((a,b)=>a.start-b.start);
        const groups = this._lyricGroups();
        const dur = p.duration || 1;
        const pct = (t) => (t/dur*100);
        const d = this.state.lbDrag;
        return {
          lbNote: groups.length ? (groups.length + ' group' + (groups.length===1?'':'s') + ' set') : 'no groups yet',
          lbHint: groups.length ? (groups.length + ' lyric group' + (groups.length===1?'':'s')) : 'ctrl/⌘-drag to span the first lyric group',
          lbEmpty: groups.length === 0,
          lbHasDrag: !!d,
          lbDragStyle: d ? `position:absolute;top:20px;bottom:0;left:${pct(Math.min(d.a,d.b))}%;width:${Math.max(0.2, Math.abs(pct(d.b)-pct(d.a)))}%;background:rgba(255,255,255,.22);border:1px solid rgba(255,255,255,.8);pointer-events:none;z-index:15;` : '',
          lbEdges: gsRaw.flatMap((g,i) => ['start','end'].map(side => ({ i, side,
            title: (side === 'start' ? 'Drag the first-word edge' : 'Drag the last-word edge') + ' · ' + fmtClock(side === 'start' ? g.start : g.end),
            style: `position:absolute;top:20px;bottom:0;left:${pct(side === 'start' ? g.start : g.end)}%;width:11px;transform:translateX(-5.5px);cursor:ew-resize;z-index:17;background:linear-gradient(90deg,transparent 4px,${side==='start'?'#6E8BFF':'#FFF4F7'} 4px,${side==='start'?'#6E8BFF':'#FFF4F7'} 7px,transparent 7px);` }))),
          lbBars: groups.map((g,i) => ({ label: g.label, title: g.label + ' · ' + fmtClock(g.start) + ' → ' + fmtClock(g.end),
            style: `position:absolute;top:2px;bottom:2px;left:${pct(g.start)}%;width:${Math.max(0.2, pct(g.end)-pct(g.start))}%;background:rgba(110,139,255,.28);border-left:2px solid #6E8BFF;overflow:hidden;border-radius:2px;`,
            labelStyle: 'position:absolute;left:4px;top:50%;transform:translateY(-50%);font-size:10px;font-weight:700;color:#B3C1FF;white-space:nowrap;' })),
          lbTitleBars: groups.map((g,i) => ({ label: g.label, title: g.label + ' · ' + fmtClock(g.start) + ' → ' + fmtClock(g.end),
            style: `position:absolute;top:170px;height:19px;left:${pct(g.start)}%;width:${Math.max(0.2, pct(g.end)-pct(g.start))}%;background:rgba(110,139,255,.5);border-left:2px solid #6E8BFF;overflow:hidden;border-radius:2px;z-index:13;`,
            labelStyle: 'position:absolute;left:5px;top:50%;transform:translateY(-50%);font-size:10px;font-weight:700;color:#12142A;white-space:nowrap;' })),
          lbGroups: groups.map((g,i) => ({ i, num: String(i+1).padStart(2,'0'), label: g.label,
            timeLabel: fmtClock(g.start) + ' → ' + fmtClock(g.end), durLabel: fmtDur(g.end - g.start),
            lyrics: g.lyrics || '(no lyric lines matched this group)',
            playIcon: (this.state.playing && this.state.activePlayId === 'lb'+i) ? '❚❚ Stop' : '▶ Play',
            copyLabel: this.state.lbCopied === g.id ? '✓ copied' : '⧉ copy',
            cardStyle: 'background:var(--panel);border:1px solid var(--line);border-left:4px solid #6E8BFF;border-radius:11px;padding:13px 15px;' })),
        };
      })(),
      markerModeWord: (this.state.markerMode === 'time') ? 'every' : 'at', markerIsTime: this.state.markerMode === 'time', markerIsMeasures: this.state.markerMode !== 'time',
      markerModeMeasuresStyle: `cursor:pointer;border:none;padding:6px 11px;font-size:11px;font-weight:700;background:${this.state.markerMode!=='time'?'var(--accent,#FF4FA3)':'var(--panel2)'};color:${this.state.markerMode!=='time'?'#130F17':'var(--soft)'};`,
      markerModeTimeStyle: `cursor:pointer;border:none;border-left:1px solid var(--line);padding:6px 11px;font-size:11px;font-weight:700;background:${this.state.markerMode==='time'?'var(--accent,#FF4FA3)':'var(--panel2)'};color:${this.state.markerMode==='time'?'#130F17':'var(--soft)'};`,
      sliceLenOptions: (this.state.markerMode === 'time'
        ? ['2s','3s','4s','5s','6s','8s','10s','12s','16s'].map(v => ({ v, label: v }))
        : this._divsForMeter().map(d => { const secs = this._divSeconds(d.id); return { v: d.id, label: d.label + (secs ? ' · ' + fmtMs(secs) : '') }; })),
      onSliceTrack: this.onSliceTrack, onAddGuide: this.onAddGuide, onRemoveGuide: this.onRemoveGuide, guideChips, hasGuideChips: (p.sliceGuides||[]).length > 0,
      ...(() => {
        // time-mode keys arrive as "4s" but are stored as the bare length — normalise both
        const want = String(this.state.sliceTrackLen || '').replace(/s$/,'');
        const on = (p.sliceGuides || []).some(g => (g.div != null ? g.div : String(g.len)) === (g.div != null ? String(this.state.sliceTrackLen) : want));
        const nm = (MUSICAL_DIV_MAP[this.state.sliceTrackLen]||{}).label || String(this.state.sliceTrackLen || '');
        return {
          sliceBtnLabel: on ? '− Remove' : '+ Add',
          sliceBtnStyle: `cursor:pointer;background:${on ? 'transparent' : 'var(--panel2)'};border:1px solid ${on ? '#FFB02066' : 'var(--line)'};color:${on ? '#FFE2A6' : 'var(--txt)'};border-radius:7px;padding:6px 12px;font-size:12px;font-weight:600;white-space:nowrap;`
        };
      })(),
      // waveform
      scrollRef: this.scrollRef, timelineWidthPx: (this.state.timelineWidth||0) + 'px',
      waveCanvas: this.canvasRef, overlayRef: this.overlayRef, onWaveDown: this.onWaveDown, onWaveDouble: this.onWaveDouble,
      cardBar, hasCards: sections.length > 0, macroBlocks, playheadRef: this.playheadRef, selectionRef: this.selectionRef, onEdgeDown: this.onEdgeDown,
      macroBoundaries, cardBoundaries, onUnlockAllMacro: this.onUnlockAllMacro, onUnlockAllCards: this.onUnlockAllCards,
      ...(() => {
        const chk = this.state.checked || {};
        // the label follows the CHECKED rows, since that is what the button acts on
        const lbl = (rows) => { const sel = rows.filter(r => chk[r.id]); const src = sel.length ? sel : rows;
          return src.some(r => r.locked) ? '🔓 Unlock' : '🔒 Lock'; };
        const allOn = (rows) => rows.length > 0 && rows.every(r => chk[r.id]);
        const lg = this._lyricGroups().filter(g => g.blockIdx != null);
        return {
          lockAllCardsLabel: lbl(p.sections||[]), lockAllMacroLabel: lbl(p.macro||[]), lockAllLyricLabel: lbl(lg),
          selAllCards: allOn(p.sections||[]), selAllMacro: allOn(p.macro||[]), selAllLyric: allOn(lg),
          onSelectAllPane: this.onSelectAllPane,
          selAllStyle: 'display:flex;align-items:center;gap:6px;cursor:pointer;background:var(--panel2);border:1px solid var(--line);color:var(--soft);border-radius:8px;padding:6px 11px;font-size:12px;font-weight:600;user-select:none;',
          lockBtnStyle: 'cursor:pointer;background:var(--panel2);border:1px solid var(--line);color:var(--soft);border-radius:8px;padding:6px 12px;font-size:12px;font-weight:600;',
          clearBtnStyle: 'cursor:pointer;background:transparent;border:1px solid #FFB02066;color:#FFE2A6;border-radius:8px;padding:7px 13px;font-size:12px;font-weight:700;'
        };
      })(),
      onLockAllLyric: this.onLockAllLyric, onClearLyricGroups: this.onClearLyricGroups,
      onLyricMoveDown: this.onLyricMoveDown,
      onSpeedDown: this.onSpeedDown, onSpeedUp: this.onSpeedUp, onSpeedReset: this.onSpeedReset,
      speedLabel: ((this.state.playRate || 1)).toFixed(2) + '×',
      speedStyle: `font-family:'JetBrains Mono';font-size:clamp(10px,0.64vw,13px);font-weight:700;min-width:clamp(32px,2.36vw,48px);text-align:center;color:${(this.state.playRate||1) === 1 ? 'var(--dim)' : 'var(--accent,#FF4FA3)'};`,
      onSlicesToCards: this.onSlicesToCards, onSwitchSeq: this.onSwitchSeq, onNewSeq: this.onNewSeq, onRenameSeq: this.onRenameSeq, onDeleteSeq: this.onDeleteSeq,
      showSeqTabs: (p.savedSeqs||[]).length > 1,
      seqTabs: (p.savedSeqs||[]).map(sq => { const on = sq.id === p.activeSeqId; return { id: sq.id, name: sq.name,
        wrapStyle: `display:flex;align-items:center;gap:2px;border-radius:8px;padding:1px 2px 1px 4px;${on ? 'background:rgba(255,244,247,.14);border:1px solid var(--accent,#FF4FA3);' : 'background:var(--panel2);border:1px solid var(--line);'}`,
        btnStyle: `cursor:pointer;background:transparent;border:none;color:${on ? 'var(--accent,#FF4FA3)' : 'var(--soft)'};font-weight:${on ? '700' : '500'};font-size:12px;padding:4px 6px;` }; }),
      hasBoundaryPopup: false,
      laneTopColor: KIND_META['Lyrical'].color, laneBottomColor: KIND_META['Special'].color,
      onJumpToCarved: this.onJumpToCarved,
      onLoadAlignment: this.onLoadAlignment, onAutoFillLyrics: this.onAutoFillLyrics, onRunPrep: this.onRunPrep,
      onStemChip: this.onStemChip, onLaneClose: this.onLaneClose, onLaneSpeaker: this.onLaneSpeaker, onLaneSolo: this.onLaneSolo, onDockNotice: this.onDockNotice, onLoadStemFiles: this.onLoadStemFiles,
      onTranscribeLyrics: this.onTranscribeLyrics,
      noLyricsYet: !(p.meta.lyrics||'').trim(),
      transcribeLabel: this.state.txBusy ? '✴ Transcribing…' : '✴ Transcribe lyrics',
      ...this._stemVals(), ...this._txVals(), ...this._grVals(), onGpToggle: this.onGpToggle, onGpUndo: this.onGpUndo, onBeatAlign: this.onBeatAlign,
      alignLabel: this.state.alignInfo ? ('✓ ' + this.state.alignInfo) : '⏱ Load word timing',
      prepLabel: this.state.txBusy ? '◌ Working… (stems + word timing can take several minutes)' : '✦ Prep',
      prepStyle: 'flex:none;cursor:' + (this.state.txBusy ? 'progress' : 'pointer') + ';border-radius:7px;padding:6px 12px;font-size:11px;font-weight:700;letter-spacing:.02em;white-space:nowrap;background:rgba(183,125,255,.16);border:1.5px solid #B77DFF;color:#E0C8FF;',
      alignBtnLabel: this.state.alignInfo ? ('✓ ' + this.state.alignInfo) : '⏱ Load word timing',
      alignBtnStyle: `cursor:pointer;background:${this.state.alignInfo?'rgba(61,255,176,.14)':'var(--panel2)'};border:1px solid ${this.state.alignInfo?'#3DFFB066':'var(--line)'};color:${this.state.alignInfo?'#3DFFB0':'var(--soft)'};border-radius:8px;padding:8px 13px;font-size:12px;font-weight:600;`,
      ...(() => {
        const withLyr = (p.sections||[]).filter(s => (s.lyrics||'').trim());
        const macs = sanitizeMacro(p.macro||[]);
        return {
          hasCarvedList: withLyr.length > 0, carvedCount: withLyr.length + ' card' + (withLyr.length===1?'':'s'),
          carvedCards: withLyr.map(s => {
            const mac = this._homeBr(s, macs);
            const meta = KIND_META[s.kind] || KIND_META['Lyrical'];
            return { id: s.id, num: numOf(s.id), color: s.locked ? LOCK_GREEN : meta.color,
              text: (s.lyrics||'').trim().replace(/\s+/g,' '),
              macroLabel: mac ? (mac.label || mac.type) : '—',
              macroTime: mac ? (fmtClock(mac.start) + '–' + fmtClock(mac.end)) : '' };
          }),
        };
      })(),
      hasMacro: (p.macro||[]).length > 0, macroRows, onMacroField: this.onMacroField, onMacroDraft: this.onMacroDraft, onMacroCommit: this.onMacroCommit, onMacroBarsDraft: this.onMacroBarsDraft, onMacroBarsCommit: this.onMacroBarsCommit, onDeleteMacro: this.onDeleteMacro, onMacroColorDown: this.onMacroColorDown, onSeekMacro: this.onSeekMacro, onToggleMacroLock: this.onToggleMacroLock, onCopyMacro: this.onCopyMacro,
      macroAddLabel: this.state.macroAddLabel, macroAddStart: this.state.macroAddStart, macroAddEnd: this.state.macroAddEnd, onMacroAddField: this.onMacroAddField, onMacroAdd: this.onMacroAdd,
      // floating transport + create-slice
      showTransport: view === 'timeline',
      // ---------- tab mode ----------
      ...(() => {
        const tm = this.state.tabMode, st = this.state.subTab;
        const hh = 0; // the title bar scrolls away with the page, so pinned bars sit at the very top
        const row = (on) => on ? 'display:flex;align-items:center;gap:7px;' : 'display:none;';
        return {
          tabsBtnStyle: `cursor:pointer;background:${tm?'var(--accent,#FF4FA3)':'var(--panel2)'};border:1px solid ${tm?'var(--accent,#FF4FA3)':'var(--line)'};color:${tm?'#130F17':'var(--soft)'};border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;`,
          showSubTabs: (this.state.view || 'timeline') === 'timeline',
          alwaysTabs: true,
          subTabItems: [
            ['setup','1 · Setup & Conform','Audio, lyrics + auto-transcribe, Beat 1, beat markers'],
            ['design','2 · Micro & Macro Designation','Lyrical boundaries and Beat-1 locked macro-sections'],
            ['cards','3 · Shot Cards','Carve Lyrical and Special shot cards'],
            ['gaps','4 · Gaps & ASL Slicing','Fill what is left and slice it to the average shot length'],
          ].map(([id,label,title]) => { const on = st === id; return { id, label, title,
            style: `flex:none;cursor:pointer;background:${on?'var(--bg)':'transparent'};border:1px solid ${on?'var(--line)':'transparent'};border-bottom:1px solid ${on?'var(--bg)':'var(--line)'};margin-bottom:-1px;border-radius:7px 7px 0 0;padding:7px 13px;font-size:12px;font-weight:600;white-space:nowrap;text-align:center;color:${on?'var(--txt)':'var(--dim)'};box-shadow:${on?'inset 0 2px 0 '+acc:'none'};` }; }),
          onSubTab: this.onSubTab, onToggleTabMode: this.onToggleTabMode,
          transportStyle: tm
            ? `position:sticky;top:${hh}px;z-index:35;background:rgba(19,15,23,.96);backdrop-filter:blur(12px);border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.35);padding:10px 16px;margin-bottom:12px;`
            : 'position:fixed;left:0;right:0;bottom:0;z-index:150;background:rgba(19,15,23,.97);backdrop-filter:blur(12px);border-top:1px solid var(--line);box-shadow:0 -8px 30px rgba(0,0,0,.45);padding:clamp(8px,0.68vw,14px) clamp(10px,1.09vw,22px);',
          waveCtlStyle: 'display:flex;align-items:center;gap:13px;',
          waveRowStyle: row(true),
          cardsRowStyle: row(true),
          showWavePane: '',
          markersPaneStyle: 'display:none;',
          lbPaneStyle: (st === 'design') ? '' : 'display:none;',
          showBracketsPane: '',
          cardsColStyle: '',
          lyricsColStyle: 'display:none;',
        };
      })(),
      sliceCreateLen: this.state.sliceCreateLen, onSliceCreateLen: this.onSliceCreateLen, onSliceCreate: this.onSliceCreate,
      // per-bracket slice
      onBrSliceLen: this.onBrSliceLen, onSliceBracket: this.onSliceBracket, onJumpToCard: this.onJumpToCard,
      // quick add
      quickAddText: this.state.quickAddText, onQuickAddText: this.onQuickAddText, onQuickAddKey: this.onQuickAddKey, onQuickAdd: this.onQuickAdd,
      quickAddError: this.state.quickAddError, hasQuickAddError: !!this.state.quickAddError,
      kindLyricalStyle: kindBtn('Lyrical'), kindSpecialStyle: kindBtn('Special'), kindGapStyle: kindBtn('Gap'), onSetNewKind: this.onSetNewKind,
      sectionTypeList: SECTION_TYPE_NAMES, cardKindList: CARD_KINDS, cardKindOptions: CARD_KIND_OPTIONS,
      // GO → mapping page (lyric-based sectioning)
      onAutoLyricSections: this.onAutoLyricSections,
      autoTranscribeLabel: this.state.txBusy ? '◌ Transcribing…' : '✴ Auto transcribe',
      autoLbLabel: this.state.autoLsBusy ? '◌ Detecting…' : '✦ Auto boundaries',
      autoLbStyle: 'cursor:' + (this.state.autoLsBusy ? 'progress' : 'pointer') + ';background:rgba(110,139,255,.16);border:1px solid #6E8BFF;color:#B3C1FF;border-radius:7px;padding:6px 11px;font-size:11px;font-weight:700;letter-spacing:.03em;',
      autoLsStyle: 'cursor:' + (this.state.txBusy ? 'progress' : 'pointer') + ';background:rgba(183,125,255,.16);border:1px solid #B77DFF;color:#E0C8FF;border-radius:8px;padding:7px 13px;font-size:12px;font-weight:700;',
      onGoCarveLyrics: this.onGoCarveLyrics, onRealignCarves: this.onRealignCarves,
      mapShowSpecial: !this.state.mapLyricOnly && !this.state.mapCheckOnly,
      mapCheckOnly: !!this.state.mapCheckOnly,
      mapCarveOnly: !this.state.mapCheckOnly,
      onCheckMacroSectioning: this.onCheckMacroSectioning,
      onGo: this.onGo, onExitMapping: this.onExitMapping, onCancelMapping: this.onCancelMapping, onMappingMode: this.onMappingMode, onMappingReset: this.onMappingReset, onMappingUndo: this.onMappingUndo,
      isMapping: view === 'mapping',
      mapModeCheckStyle: mmBtn('check'), mapModeLyricalStyle: mmBtn('lyrical', '#6E8BFF'), mapModeSpecialStyle: mmBtn('special'),
      mapCount: (this.state.carves||[]).length,
      mapLines, mapHasLyrics,
      noMapLyrics: view === 'mapping' && !mapHasLyrics,
      mapHintCheck: this.state.mappingMode === 'check', mapHintLyr: this.state.mappingMode === 'lyrical', mapHintSpc: this.state.mappingMode === 'special',
      onWordDown: this.onWordDown, onBarDown: this.onBarDown,
      // merge mode (max zoom, waveform tab)
      showMergeToggle: false,
      onCardsScroll: this.onCardsScroll, onCardsPage: this.onCardsPage,
      cardsCanUp: !!this.state.cardsCanUp, cardsCanDown: !!this.state.cardsCanDown, onToggleMergeMode: this.onToggleMergeMode, onMergeHandleDown: this.onMergeHandleDown,
      mergeModeLabel: this.state.mergeMode ? '\u2713 Merge mode' : '\u21c4 Merge mode',
      lockSelLabel: (() => { const id = this.state.selectedCardId; const sec = id ? (p.sections||[]).find(x => x.id === id) : null; return (sec && sec.locked) ? '\ud83d\udd13 Unlock section' : '\ud83d\udd12 Lock section'; })(),
      mergeModeStyle: `cursor:pointer;background:${this.state.mergeMode ? LOCK_GREEN : 'var(--panel2)'};border:1px solid ${this.state.mergeMode ? LOCK_GREEN : 'var(--line)'};color:${this.state.mergeMode ? '#0F0C14' : 'var(--txt)'};border-radius:7px;padding:6px 11px;font-size:12px;font-weight:700;`,
      cardEdgeCursor: this.state.mergeMode ? 'default' : 'ew-resize',
      // header actions
      onClearAll: this.onClearAll, onResetAll: this.onResetAll, onNewProject: this.onNewProject,
      onToggleKeys: this.onToggleKeys, showKeys: this.state.showKeys,
      // KEYS — mouse & keyboard commands only
      keyRows: [
        {k: "Space",v: "Play / pause"},
        {k: "Space ×2",v: "Back to your last marker while sectioning — otherwise restart the section you’re in"},
        {k: "Space ×3",v: "Skip to the next section ahead"},
        {k: "Ctrl/⌘-click, then click",v: "Start a section, then end it (while a Begin / Manual create mode is on)"},
        {k: "Esc",v: "Cancel a section you’ve started but not ended"},
        {k: "Click the waveform",v: "Move the playhead there"},
        {k: "Click a title bar",v: "Select that section"},
        {k: "Drag a title-bar edge",v: "Move that boundary — it snaps to the grid"},
        {k: "Delete / Backspace",v: "Delete the selected section (leaves a gap)"},
        {k: "Ctrl/⌘ + Z",v: "Undo the last action"},
        {k: "◀◀  /  ▶▶",v: "Previous / next section start"},
        {k: "⇄",v: "Follow on / off — keeps the playing moment centred"},
        {k: "Vol − / +",v: "Volume down / up"},
        {k: "Speed ↺",v: "Back to normal speed"},
        {k: "10×  ·  1/8  ·  1/16",v: "Zoom views — 1/8 and 1/16 size themselves from the BPM"},
        {k: "◀ ▶ under the waveform",v: "Flip between the Micro, Macro and Shot card lists"},
        {k: "Enter in a time box",v: "Set the typed time (leaving the box does the same)"},
        {k: "Long-hold a + sign",v: "Paste a copied card into that gap — a quick click adds a card that fills it"},
        {k: "⧉ next to a time",v: "Copy that time"},
        {k: "Lyric sheet: drag across words",v: "Highlight a carve — drag the same colour again to remove it"},
      ],
      // TIPS — app usability by editor, for a first-time user
      onToggleCaps: this.onToggleCaps, showCaps: this.state.showCaps,
      capRows: [
        {h: "1 · Setup & conform"},
        {k: "Upload audio",v: "BPM and time signature are detected for you. Check both in the play bar — 5/4 and 7/8 are picked by hand"},
        {k: "Lyrics",v: "Paste or import the lyric sheet with headers like [Verse 1] and [Chorus], or mark the song instrumental"},
        {k: "Beat 1",v: "Drop it on the first heavy downbeat. The whole grid starts there and the view moves to 10× so you can check it. A red warning appears if it looks too late"},
        {k: "Beat markers",v: "Pick a level and + Add. The levels follow the time signature (Backbeat in 4/4, Macro-beat in 6/8, Group in 5/4 and 7/8). Bigger levels draw taller lines; 1/16 and 1/8 stay faint. ✕ a chip to remove it, or ✕ all"},
        {h: "2 · Micro & macro designation"},
        {k: "Micro sections",v: "Span each sung section from the first sound of its first word to the last sound of its last word. Leave out ad-libs that aren’t on the lyric sheet"},
        {k: "Macro sections",v: "Auto create builds them from your micro sections — before Beat 1 is the Lead-in, the phrase before Verse 1 is the Intro, sections snap to 8-bar phrases. Or create them by hand"},
        {k: "Check & lock",v: "Steps 3 and 4: check every micro and macro card, then lock them. Moving on with anything unlocked gives you a heads-up"},
        {k: "Red bar count",v: "A macro that isn’t a whole number of bars — or any macro while Beat 1 isn’t set — outlines red. Hover it for the reason"},
        {k: "Lock all / Clear",v: "Only affect the list for the step you’re on"},
        {h: "3 · Shot cards"},
        {k: "Copy sections (optional)",v: "Turn your micro or macro sections into shot cards as a starting point"},
        {k: "Lyric sheet (optional)",v: "Fix up the lyrics, then highlight words — each run becomes a shot at its share of its micro section"},
        {k: "Lip sync footage shots",v: "Flip Lip sync / Special above the waveform, press Begin, then Ctrl-click to start and click to end each shot. Lip sync cards are blue, Special are red"},
        {k: "On the beat + size",v: "Step 4: put lip sync and special cards on the beat (never inside a sung word), then lock. A card longer than its model’s max (⚙ Generation rules) offers to slice itself into cards on the beat, nested under the original"},
        {k: "On each card",v: "Play, Lock, ✕, mp3 / wav download, Lip sync / Special type, split at a typed time, slice into equal parts, J-cut / L-cut boxes. Typed times apply when you leave the box; new cards flash"},
        {k: "+ between cards",v: "Adds a card that fills exactly that gap — only shows where there is one"},
        {k: "Lists",v: "Import / Export .cards.json packs, or Merge two lists into a new one"},
        {h: "4 · Gaps & ASL slicing"},
        {k: "Fill remaining gaps",v: "Every unused stretch becomes a Gap card"},
        {k: "Check J/L cuts",v: "Flags cuts that fall between musical phrases and suggests J or L cuts — you adjust the timing"},
        {h: "Finishing"},
        {k: "Locked = complete",v: "A locked section never moves and turns green. Completion counts locked coverage"},
        {k: "Export PDF",v: "Prints a clean shot list — song stats, the song structure, and every shot grouped by section with its times, type, lyrics and notes"},
        {k: "Save your work",v: "Save file writes the whole project; Open saved project brings it back. Save before any big change"},
      ].map(c => c.h
        ? { k: c.h, v: '', rowStyle: 'display:flex;gap:12px;padding:12px 0 4px;border-bottom:1px solid var(--line);', kStyle: 'flex:none;font-weight:800;color:var(--accent,#FF4FA3);font-size:12px;letter-spacing:.06em;text-transform:uppercase;' }
        : { ...c, rowStyle: 'display:flex;gap:12px;padding:7px 0;border-bottom:1px dotted #2A2132;', kStyle: 'flex:none;min-width:170px;font-weight:700;color:var(--txt);font-size:12px;' }),
      // ADMIN — usage sequence
      showAdmin: this.state.showAdmin, onToggleAdmin: this.onToggleAdmin,
      onCopyAnalytics: this.onCopyAnalytics, onClearAnalytics: this.onClearAnalytics,
      adminRows: this.state.showAdmin ? (() => { try {
        return JSON.parse(localStorage.getItem('mvp_analytics_v1') || '[]').slice(-500).map((ev,i) => ({ i, time: new Date(ev.t).toLocaleTimeString(), a: ev.a }));
      } catch(err){ return []; } })() : [],
      // undo / tips / next
      onUndo: this.onUndo,
      undoStyle: `cursor:${this.state.undoCount?'pointer':'default'};background:transparent;border:1px solid var(--line);color:${this.state.undoCount?'var(--txt)':'var(--dim)'};border-radius:7px;padding:6px 11px;font-size:11px;font-weight:700;letter-spacing:.03em;white-space:nowrap;flex:none;opacity:${this.state.undoCount?1:.45};`,
      onToggleTips: this.onToggleTips, showTips: this.state.showTips, stop: (e) => e.stopPropagation(),
      onNext: this.onNext, canAdvance,
      nextStyle: `cursor:pointer;background:${canAdvance?LOCK_GREEN:'var(--panel2)'};color:${canAdvance?'#0F0C14':'var(--dim)'};border:1px solid ${canAdvance?LOCK_GREEN:'var(--line)'};border-radius:8px;padding:8px 16px;font-size:13px;font-weight:700;`,
      lockedCount, sectionTotal: sections.length, coveragePct, gateHint: canAdvance ? 'Ready — all sections locked & timeline full' : (coveragePct+'% completed · '+lockedCount+'/'+sections.length+' locked'),
      showIncomplete: this.state.showIncomplete, onCloseIncomplete: this.onCloseIncomplete,
      // sections list
      sectionCount: sections.length, noSections: sections.length===0, sectionRows, cardGroups,
      onSectionField: this.onSectionField, onMouthAnswer: this.onMouthAnswer, onMouthSet: this.onMouthSet, onIdentifyMouth: this.onIdentifyMouth, onMouthAll: this.onMouthAll, onToggleCardJ: this.onToggleCardJ, onToggleCardL: this.onToggleCardL, onSplitKey: this.onSplitKey, onRowDraft: this.onRowDraft, onApplyRow: this.onApplyRow, onDeleteSection: this.onDeleteSection, onSeekSection: this.onSeekSection,
      onSaveProject: this.onSaveProject, onOpenProject: this.onOpenProject,
      onSelectCardBar: this.onSelectCardBar, onDeleteSelected: this.onDeleteSelected, onUnlockSelected: this.onUnlockSelected,
      showCardFilter: (this.state.view === 'shots' || this.state.view === 'cut' || this.state.view === 'phase4') && ((p.cardTabs||[]).length > 1 || sections.length > 0),
      onCardFilter: this.onCardFilter,
      cardFilterOpts: (() => { const f = this._cardFilter(), tabs = p.cardTabs || [], master = tabs[0], onM = !master || master.id === p.mainTabId;
        const mk = (id, label, on, col) => ({ id, label, on: !!on, color: on ? col : 'var(--soft)' });
        return [ mk('full', 'All shot cards', onM && f.full, 'var(--accent,#FF4FA3)'), mk('lyrical', 'Lip Sync', onM && f.lyrical, '#6E8BFF'), mk('special', 'Special', onM && f.special, '#FFB020'), mk('gap', 'Gap', onM && f.gap, '#9C90A6'),
          ...tabs.slice(1).map(t => mk('tab:' + t.id, t.name, t.id === p.mainTabId, '#3DFFB0')) ]; })(),
      selLockLabel: (() => { const s = p.sections.find(x => x.id === this.state.selectedCardId); return s && s.locked ? '🔓 Unlock selection' : '🔒 Lock section'; })(),
      onCheckSizes: this.onCheckSizes, onResyncCarves: this.onResyncCarves, onTimeSetKey: this.onTimeSetKey, onRowTimeKey: this.onRowTimeKey, onSplitKey: this.onSplitKey, onSliceKey: this.onSliceKey, onBrSliceKey: this.onBrSliceKey, onMacroAddKey: this.onMacroAddKey,
      ...(() => {
        const a = this._avgLocked();
        let red = false;
        if(a){ const ls = p.sections.filter(s=>s.locked); const sd = Math.sqrt(ls.reduce((acc,s)=>acc+Math.pow((s.end-s.start)-a,2),0)/ls.length); red = sd/a > 0.45 || ls.some(s=>(s.end-s.start) > a*1.75); }
        // no locked cards yet → fall back to the average across ALL cards so the number
        // is useful from the first card on; shown dimmed to mark it as provisional.
        const all = p.sections.length ? p.sections.reduce((t,s)=>t+(s.end-s.start),0)/p.sections.length : 0;
        const val = a || all;
        return {
          avgSecLabel: val ? fmtMs(val) : '—',
          avgSecTitle: a ? ('Average Shot Length — live mean of your ' + p.sections.filter(s=>s.locked).length + ' locked shot cards')
                         : (all ? 'Average Shot Length — provisional mean of all ' + p.sections.length + ' cards (lock cards to make it final)'
                                : 'Average Shot Length — appears once you have shot cards'),
          avgSecStyle: `font-family:'JetBrains Mono';font-size:12px;font-weight:700;color:${val ? (a ? (red ? '#FF3366' : 'var(--accent,#FF4FA3)') : 'var(--soft)') : 'var(--dim)'};`
        };
      })(),
      onToggleLock: this.onToggleLock, onPlaySection: this.onPlaySection, onJumpToWave: this.onJumpToWave, onJumpToAdd: this.onJumpToAdd, quickAddRef: this.quickAddRef,
      onCopyCard: this.onCopyCard, onPlusDown: this.onPlusDown, onDownloadCard: this.onDownloadCard,
      onGoWave: this.onGoWave, onGoCards: this.onGoCards,
      onCardZoomOut: this.onCardZoomOut, onCardZoomIn: this.onCardZoomIn, onJumpToBracketCards: this.onJumpToBracketCards,
      cardZoomPct: Math.round(this.state.cardZoom*100) + '%',
      cardListStyle: `display:flex;flex-direction:column;gap:12px;zoom:${this.state.cardZoom};overscroll-behavior:contain;padding-right:8px;scrollbar-gutter:stable;`,
      onAddSection: this.onAddSection, onFillInstrumental: this.onFillInstrumental, onClearCards: this.onClearCards,
      onSplitDraft: this.onSplitDraft, onSplitSection: this.onSplitSection, onToggleJL: this.onToggleJL, onCheckJL: this.onCheckJL,
      splitDivOptions: [['beat','1 beat'],['bar','1 bar'],['2bar','2 bars'],['4bar','4 bars'],['8bar','8 bars']].map(([v,l]) => { const s = this._divSeconds(v); return { v, label: l + (s ? ' · ' + fmtMs(s) : '') }; }),
      onSliceDraft: this.onSliceDraft, onSliceSection: this.onSliceSection, onMergeSection: this.onMergeSection,
      sectionSliceOptions: SECTION_SLICE_LENGTHS,
      // lyrics
      onAutopilot: this.onAutopilot,
      onLoadAlignment: this.onLoadAlignment, onFillLyricsFromAlignment: this.onFillLyricsFromAlignment,
      hasAlignment: !!(this.state.hasAlignment || this.state.alignInfo),
      onClearMacros: this.onClearMacros,
      onMeasureSections: this.onMeasureSections,
      onLyraSectionMap: this.onLyraSectionMap,
      lyraBtnLabel: this.state.lyraBusy ? '◌ Mapping…' : 'AUTO MACROS →',
      lyraBtnStyle: `cursor:${this.state.lyraBusy?'progress':'pointer'};background:rgba(183,125,255,.16);border:1px solid #B77DFF;color:#E0C8FF;border-radius:7px;padding:6px 11px;font-size:11px;font-weight:700;letter-spacing:.03em;`, onDismissMeasureWarn: this.onDismissMeasureWarn, measureWarn: this.state.measureWarn || '', hasMeasureWarn: !!this.state.measureWarn,
      onStartSetMacro: this.onStartSetMacro, onSaveSetMacro: this.onSaveSetMacro, onCancelSetMacro: this.onCancelSetMacro, onCopyTime: this.onCopyTime, onDurDraft: this.onDurDraft, onCardDurCommit: this.onCardDurCommit, onLbDurCommit: this.onLbDurCommit, onZoomMax: this.onZoomMax,
      onSlicesToMacros: this.onSlicesToMacros, onSaveMacros: this.onSaveMacros, onEditMacros: this.onEditMacros, onCompleteMacros: this.onCompleteMacros, onToggleLyrics: this.onToggleLyrics,
      alwaysTrue: true,
      cardListMaxPx: (this.state.cardListMax ? this.state.cardListMax : 620) + 'px',
      onSlidePane: this.onSlidePane, onToggleLbLock: this.onToggleLbLock, onLbDot: this.onLbDot, onLbTime: this.onLbTime, onLbLyrics: this.onLbLyrics, onLbTitle: this.onLbTitle,
      onRowCheck: this.onRowCheck, checkedMap: this.state.checked || {}, onLyricBoxGrow: this.onLyricBoxGrow,
      ...(() => {
        // ---- Phase-1 tab 1: four guided sub-steps ----
        const su = this.state.subStep || 1;
        const fl = this.state.flashSub || 0;
        const hasAud = !!(p.duration && (p.peaks||[]).length);
        const hasLyr = !!((p.meta.lyrics||'').trim());
        const b1 = !!(p.beatOffset && p.beatOffset > 0.001);
        const nGuides = (p.sliceGuides||[]).length;
        const done = [hasAud && hasLyr, false, b1, nGuides > 0];
        const defs = [
          ['Upload audio & lyrics', (hasAud ? fmtClock(p.duration) : 'No track') + ' · ' + (hasLyr ? (p.meta.lyrics||'').split('\n').filter(l=>l.trim()).length + ' lines' : 'no lyrics'), 'Load the master audio file, then paste or import the lyric sheet'],
          ['Stems + word timing', this.state.txBusy ? 'Working…' : (this.state.alignInfo ? this.state.alignInfo.split(' · ').slice(0, 2).join(' · ') : 'Optional · local prep'), 'Split the song into drums, bass, other and a dry lead vocal, time every lyric word on it, and detect the beat grid (runs tools/prep on this computer)'],
          ['Beat 1 placement', b1 ? ('Beat 1 @ ' + fmtMs(p.beatOffset)) : (p.bpm ? 'Estimated grid — set it' : 'Set the BPM first'), 'Drop the downbeat; Verse 1 starts there and everything before it is the Intro'],
          ['Beat markers', nGuides ? (nGuides + ' marker set' + (nGuides>1?'s':'')) : 'None added', 'Add marker lines by measures or by time'],
        ];
        const cols = [acc, '#6E8BFF', '#FFC24D', '#1FE39A'];
        const ghost = 'flex:none;cursor:pointer;border-radius:7px;padding:6px 9px;font-size:11px;font-weight:700;letter-spacing:.02em;white-space:nowrap;';
        const ready = (on, c) => ghost + `background:${on ? c + '26' : 'var(--panel2)'};border:1px solid ${on ? c : 'var(--line)'};color:${on ? c : 'var(--soft)'};`;
        const waiting = !!this.state.b1Waiting || !!this.state.armBeat1;
        const sub = {
          subStep: su, onSubStep: this.onSubStep,
          su1: su === 1, su2: su === 2, su3: su === 3, su4: su === 4,
          subSteps: defs.map(([label, stat, title], i) => { const n = i+1, on = n === su, c = cols[i], dn = done[i], fx = fl === n;
            return { n, label, stat, title, mark: dn ? '✓' : String(n),
              style: `flex:1 1 0;min-width:0;cursor:pointer;text-align:left;display:flex;flex-direction:column;gap:3px;background:${fx ? c + '2E' : (on ? 'var(--panel)' : 'transparent')};border:1px solid ${fx ? c : (on ? c : 'var(--line)')};border-radius:9px;padding:7px 11px;color:${on||fx ? 'var(--txt)' : 'var(--dim)'};box-shadow:${on ? 'inset 0 2px 0 '+c : 'none'};transition:background .25s,border-color .25s;`,
              numStyle: `flex:none;width:18px;height:18px;border-radius:5px;display:grid;place-items:center;font-size:10px;font-weight:800;background:${dn ? '#1FE39A' : (on||fx ? c : 'var(--panel2)')};color:${dn||on||fx ? '#130F17' : 'var(--dim)'};font-family:'JetBrains Mono';`,
              statStyle: `flex:none;display:block;font-family:'JetBrains Mono';font-size:10px;color:${on||fx ? c : 'var(--dim)'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;` }; }),
          ...(() => {
            const tab = this.state.wfStep || 1;
            const railStyle = (n, on, c, dn, fx, empty) => ({
              style: `flex:1 1 0;min-width:0;cursor:${empty ? 'default' : 'pointer'};text-align:left;display:flex;flex-direction:column;gap:3px;background:${fx ? c + '2E' : (on && !empty ? 'var(--panel)' : 'transparent')};border:1px ${empty ? 'dashed' : 'solid'} ${fx ? c : (on && !empty ? c : 'var(--line)')};border-radius:9px;padding:7px 11px;min-height:44px;color:${on||fx ? 'var(--txt)' : 'var(--dim)'};box-shadow:${on && !empty ? 'inset 0 2px 0 '+c : 'none'};transition:background .25s,border-color .25s;`,
              numStyle: `flex:none;width:18px;height:18px;border-radius:5px;display:grid;place-items:center;font-size:10px;font-weight:800;background:${dn ? '#1FE39A' : (on && !empty ? c : 'var(--panel2)')};color:${dn||(on && !empty) ? '#130F17' : 'var(--dim)'};font-family:'JetBrains Mono';`,
              statStyle: `flex:none;display:block;font-family:'JetBrains Mono';font-size:10px;color:${on ? c : 'var(--dim)'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;` });
            if(tab === 1) return {};
            let cur = ((this.state.subStepT||{})[tab]) || 1;
            if(tab === 2 && cur > 3) cur = 1;
            let defsT;
            if(tab === 2){
              const nLg = (p.lyricGroups||[]).length, nM = (p.macro||[]).length;
              const nLk = (p.lyricGroups||[]).filter(g => g.locked).length, nMk = (p.macro||[]).filter(m => m.locked).length;
              defsT = [
                { label: 'Micro sections', stat: nLg ? (nLk + '/' + nLg + ' locked') : 'Auto or manual', title: 'Create the micro (vocal) sections, check each one holds exactly its lyrics, then lock', mark: '1', c: '#6E8BFF', dn: nLg > 0 && nLk === nLg },
                { label: 'Macro sections', stat: nM ? (nMk + '/' + nM + ' locked') : 'Auto or manual', title: 'Create the macro sections, check their edges, then lock', mark: '2', c: '#FFC24D', dn: nM > 0 && nMk === nM },
                { label: 'Copy to shot cards', stat: (p.sections||[]).length ? (p.sections||[]).length + ' cards' : 'As is or split', title: 'Copy micro or macro sections to a shot card list — as they are, or divided into shorter shots', mark: '3', c: '#FFF4F7', dn: (p.sections||[]).length > 0 },
              ];
            } else if(tab === 3){
              const sec = p.sections || [];
              const nV = sec.filter(x => x.kind === 'Lyrical').length, nS = sec.filter(x => x.kind === 'Special').length, nFL = sec.filter(x => x.fromLyrics).length;
              const nVoc = sec.filter(x => x.kind === 'Lyrical' && x.mouth === 'vocal').length, nNo = sec.filter(x => x.kind === 'Lyrical' && x.mouth === 'none').length;
              defsT = [
                { label: '#1 Lip Sync Shots', stat: nV ? nV + ' lip sync' : 'Manual · lyrics · auto', title: 'Make the lip sync shots — by hand on the waveform, from the lyric sheet, or automatically from the vocals', mark: '1', c: '#6E8BFF', dn: nV > 0 },
                { label: '#2 Mouth: sync / vocalize', stat: nV ? (nVoc + ' vocalizing · ' + nNo + ' no sync') : 'No lip sync cards', title: 'Choose per card: synced to words, vocalizing (ooh / ahh), or no sync — one click can identify them for you', mark: '2', c: '#3DFFB0', dn: nV > 0 && sec.filter(x => x.kind === 'Lyrical').every(x => x.mouthAsked) },
                { label: '#3 Special Shots', stat: nS ? nS + ' special' : 'Your own picks', title: 'Span the special shots on the waveform — these are yours to decide', mark: '3', c: '#FFB020', dn: nS > 0 },
                { label: 'On the beat + size', stat: sec.length ? (sec.filter(x => x.locked).length + '/' + sec.length + ' locked') : 'No cards yet', title: 'Put lip sync and special cards on the beat, then lock them. Cards longer than their model’s max shot slice themselves on the beat', mark: '4', c: '#1FE39A', dn: sec.length > 0 && sec.every(x => x.locked) },
              ];
            } else if(tab === 4){
              const sec = (p.sections || []).filter(x => !x.undated);
              const gapsN = sec.filter(x => x.kind === 'Gap' || x.kind === 'Undesignated').length;
              const pf = this._preflight();
              const uncovered = pf.errors.some(x => !x.id && /has no card/.test(x.msg));
              const capErr = pf.errors.filter(x => /longer than the/.test(x.msg)).length;
              const nJL = sec.filter(x => x.jCut || x.lCut || x.jStart || x.lEnd || x.jlCut).length;
              const nPat = (p.macro || []).filter(m => m.editPattern).length;
              const gapsC = sec.filter(x => x.kind === 'Gap' || x.kind === 'Undesignated');
              const gapsL = gapsC.filter(x => x.locked).length;
              defsT = [
                { label: '#3 Gap Shots by ASL', stat: uncovered ? 'Uncovered time left' : (capErr ? capErr + ' over the cap' : (gapsC.length ? gapsC.length + ' gap slice' + (gapsC.length === 1 ? '' : 's') : 'No gaps')), title: 'Fill every empty stretch with a gap placeholder, then slice the gaps into shots using the density reading', mark: '1', c: '#FFC24D', dn: sec.length > 0 && !uncovered && !capErr },
                { label: 'J/L cuts & rhythm', stat: nJL + ' J/L · ' + nPat + ' pattern' + (nPat === 1 ? '' : 's'), title: 'Confirm J/L cuts and their frames, and pick an editing pattern for each section', mark: '2', c: '#B77DFF', dn: nJL > 0 || nPat > 0 },
                { label: 'Check gap slices & lock', stat: gapsC.length ? gapsL + '/' + gapsC.length + ' locked' : 'Nothing to check yet', title: 'Audition each gap slice, then lock them', mark: '3', c: '#1FE39A', dn: gapsC.length > 0 && gapsL === gapsC.length },
                { label: SHOW_PHASES ? 'Route & export' : 'Check & export', stat: pf.errors.length ? pf.errors.length + ' error' + (pf.errors.length === 1 ? '' : 's') : (pf.warnings.length ? 'Ready · ' + pf.warnings.length + ' warning' + (pf.warnings.length === 1 ? '' : 's') : 'Ready'), title: SHOW_PHASES ? 'Give every card its render route, check it, and export the shot list for the pipeline' : 'Check the shot list, then export it as a PDF', mark: '4', c: '#3DFFB0', dn: sec.length > 0 && !pf.errors.length },
              ];
            } else {
              defsT = [1,2,3,4].map(n => ({ label: '', stat: '', title: '', mark: String(n), c: 'var(--line)', dn: false, empty: true }));
            }
            return { railSteps: defsT.map((d, i) => { const n = i + 1, on = n === cur;
              return { n, label: d.label, stat: d.stat, title: d.title, mark: d.dn ? '✓' : d.mark, ...railStyle(n, on, d.c, d.dn, false, !!d.empty) }; }),
              t2Micro: tab === 2 && cur === 1, t2Align: tab === 2 && cur === 1, t2AlignMacro: tab === 2 && cur === 2, t2Mac: tab === 2 && cur === 2, t2Copy: tab === 2 && cur === 3, t4s1: tab === 4 && cur === 1, t4s2: tab === 4 && cur === 2, t4s3: tab === 4 && cur === 3, t4s4: tab === 4 && cur === 4,
              t3Create: false, t3Carve: tab === 3 && cur === 1, t3Mouth: tab === 3 && cur === 2, t3Vocal: tab === 3 && cur === 3, t3Special: tab === 3 && cur === 4 };
          })(),
          dropStyle: ghost + `display:flex;align-items:center;gap:8px;flex:1 1 0;min-width:0;justify-content:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;border:1.5px dashed ${acc}66;background:rgba(255,244,247,.06);color:var(--soft);padding:6px 11px;height:31px;box-sizing:border-box;font-size:12px;font-size:12px;`,
          audioDropLabel: hasAud ? ('Replace audio — ' + (p.audioName || 'track loaded')) : 'Upload audio',
          lyricDropLabel: hasLyr ? 'Replace lyric file' : 'Import lyric file',
          pasteBtnStyle: ghost + 'display:flex;align-items:center;gap:8px;flex:1 1 0;min-width:0;justify-content:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;background:rgba(183,125,255,.10);border:1.5px dashed #B77DFF88;color:#E0C8FF;padding:6px 11px;height:31px;box-sizing:border-box;font-size:12px;font-size:12px;',
          onImportLyricFile: this.onImportLyricFile, onStartBeat1: this.onStartBeat1,
          setB1Label: waiting ? '● Waiting for your downbeat' : (b1 ? '⚑ Re-set Beat 1' : '⚑ Set Beat 1'),
          setB1Style: ghost + (waiting ? 'background:#FF3366;color:#130F17;border:none;padding:8px 14px;font-size:12px;' : 'background:#FFC24D;color:#130F17;border:none;padding:8px 14px;font-size:12px;'),
          b1Hint: waiting ? 'Drop beat 1 on the first heavy downbeat of the song.'
                          : (b1 ? ('Beat 1 locked at ' + fmtMs(p.beatOffset) + ' · everything before it is the Intro.') : 'The grid is on its estimated placement. Set Beat 1 to lock the true origin.'),
          b1HintStyle: `font-size:11.5px;line-height:1.45;color:${waiting ? '#FFE2A6' : 'var(--dim)'};${waiting ? 'animation:mvppulse 1.1s ease-in-out infinite;' : ''}`,
          sliceAddStyle: ghost + 'background:var(--panel2);border:1px solid var(--line);color:var(--txt);padding:6px 12px;font-size:12px;',
          audioReadyStyle: ready(hasAud, acc),
          lyricsReadyStyle: ready(hasLyr, '#B77DFF'),
        };
        if(!sub.railSteps) sub.railSteps = sub.subSteps;
        const st = this.state.wfStep || 1;
        const cf = this._conform();
        const fps = this._fps();
        const nVocal = this._lyricGroups().filter(g => g.blockIdx != null).length;
        const nMacro = (p.macro||[]).length;
        const nSpecial = p.sections.filter(s => s.kind === 'Special').length;
        const nLyr = p.sections.filter(s => s.kind === 'Lyrical').length;
        const pct = this._railsPct();
        const perf = p.sections.filter(s => (s.kind === 'Lyrical' || s.kind === 'Special') && !s.undated);
        const src = perf.filter(s => s.locked).length ? perf.filter(s => s.locked) : perf;
        const aslF = src.length ? Math.max(1, Math.round(src.reduce((t,s) => t + (this._F(s.end) - this._F(s.start)), 0) / src.length)) : 0;
        const cols2 = [acc, '#6E8BFF', '#FFB020', '#1FE39A'];
        const defs2 = [
          ['Setup & Conform', p.bpm ? (Math.round(p.bpm*100)/100 + ' BPM · ' + fps + ' fps' + (cf ? ' · ' + cf.frC + ' frames' : '')) : 'Set BPM on the play bar', 'Audio, lyrics, BPM, time signature, video FPS, measure guides'],
          ['Lyrical & Macro', (nVocal ? nVocal + ' vocal blocks' : 'No vocal blocks') + ' · ' + (nMacro ? nMacro + ' macros' : 'no macros') + (nLyr ? ' · ' + nLyr + ' Lyrical' : ''), 'Transcribe, set lyrical boundaries, carve Lyrical cards, Beat-1 macros with J/L cuts'],
          ['Special Shots', nSpecial ? nSpecial + ' Special' : 'None yet', 'Carve instrument leads, solos, dance breaks — snapped to measures'],
          ['Gaps & ASL Slicing', 'Rails ' + pct + '% covered' + (aslF ? ' · ASL ' + aslF + 'f' : ''), 'Fill gaps, slice by ASL in integer frames, verify green, advance'],
        ];
        return {
          ...sub,
          panesWrapStyle: this._panesAvail().length ? '' : 'display:none;',
          waveHintStyle: st === 1 ? 'display:none;' : '',
          wfStep: st, wfIs1: st === 1, wfNot1: st !== 1, pickerOn: st === 3 && [1, 3].includes(((this.state.subStepT||{})[3]) || 1),
          onDockLock: this.onDockLock, onDockClear: this.onDockClear,
          onGoCardMode: this.onGoCardMode, onDoneCardMode: this.onDoneCardMode,
          cmLyricalOn: this.state.cardMode === 'Lyrical', cmSpecialOn: this.state.cardMode === 'Special',
          cmOn: !!this.state.cardMode, cmKind: (this.state.waveKind === 'Special') ? 'Special' : 'Lyrical',
          cmLabel: this.state.cardMode ? ('● Setting ' + (this.state.cardMode === 'Special' ? 'special' : 'lip sync') + ' cards…') : 'BEGIN MANUAL SHOT CARDS',
          cmBtnStyle: 'flex:none;cursor:pointer;border-radius:7px;padding:6px 9px;font-size:11px;font-weight:700;letter-spacing:.02em;white-space:nowrap;border:none;color:#130F17;background:' + (this.state.waveKind === 'Special' ? '#FFB020' : '#6E8BFF') + ';',
          cmLyricalLabel: this.state.cardMode === 'Lyrical' ? '● Setting vocal cards…' : 'BEGIN MANUAL VOCAL SHOT CARDS',
          cmSpecialLabel: this.state.cardMode === 'Special' ? '● Setting special/other cards…' : 'BEGIN MANUAL SPECIAL/OTHER SHOT CARDS',
          dockScopeTitle: ({ lyrics: 'Acts on the lyrical sections only', macro: 'Acts on the macro-sections only', cards: 'Acts on the shot cards only' })[this._dockScope()], wfIs2: st === 2, wfIs3: st === 3, wfIs4: st === 4, onWfStep: this.onWfStep,
          wfSteps: defs2.map(([label, stat, title], i) => { const n = i+1, on = n === st, c = cols2[i];
            return { n, label, stat, title,
              style: `flex:1 1 0;min-width:0;cursor:pointer;text-align:left;display:flex;flex-direction:column;gap:3px;background:${on?'var(--panel)':'transparent'};border:1px solid ${on?c:'var(--line)'};border-radius:9px;padding:7px 11px;color:${on?'var(--txt)':'var(--dim)'};box-shadow:${on?'inset 0 2px 0 '+c:'none'};`,
              numStyle: `flex:none;width:18px;height:18px;border-radius:5px;display:grid;place-items:center;font-size:10px;font-weight:800;background:${on?c:'var(--panel2)'};color:${on?'#130F17':'var(--dim)'};font-family:'JetBrains Mono';`,
              statStyle: `flex:none;display:block;font-family:'JetBrains Mono';font-size:10px;color:${on?c:'var(--dim)'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;` }; }),
          fpsVal: String(fps), fpsOptions: this.FPS_OPTIONS.map(String), onFps: this.onFps,
          wfBpmChip: p.bpm ? (Math.round(p.bpm*1000)/1000 + ' BPM · ' + (p.timeSig || '4/4')) : 'BPM —',
          conformChip: cf ? ('⟂ ' + cf.frC + 'f · A ' + cf.bpmA.toFixed(3) + ' · B ×' + cf.C.toFixed(6)) : '⟂ conform —',
          conformTitle: cf ? ('Zero-drift conform · ' + cf.measures + ' measures = ' + cf.frT.toFixed(2) + ' frames → ' + cf.frC + ' (' + cf.drift.toFixed(2) + 'f drift prevented)\nMethod A: set DAW tempo to ' + cf.bpmA.toFixed(5) + ' BPM at speed 1.0\nMethod B: keep ' + p.bpm + ' BPM, scale video speed by C = ' + cf.C.toFixed(6)) : 'Set BPM and load audio to compute the frame conform',
          jlToggleStyle: `flex:none;cursor:pointer;border-radius:7px;padding:6px 9px;font-size:11px;font-weight:700;letter-spacing:.02em;white-space:nowrap;background:${this.state.showJL?'rgba(110,139,255,.18)':'var(--panel2)'};border:1px solid ${this.state.showJL?'#6E8BFF':'var(--line)'};color:${this.state.showJL?'#B3C1FF':'var(--soft)'};`,
          onToggleJL: this.onToggleJL, onLockLyrical: this.onLockLyrical, onLockSpecial: this.onLockSpecial, onLockAllWf: this.onLockAllWf,
          onSnapSpecial: this.onSnapSpecial, onGoCarveSpecial: this.onGoCarveSpecial, onAutoSliceASL: this.onAutoSliceASL, onAdvancePhase2: this.onAdvancePhase2,
          aslSliceLabel: aslF ? ('⚡ Auto-Slice by ASL: ' + fmtMs(aslF / fps)) : '⚡ Auto-Slice by ASL',
          aslSliceTitle: aslF ? ('Performance ASL = ' + aslF + ' frames at ' + fps + ' fps. Each Gap card is cut into round(gap ÷ ASL) integer-frame shots, remainder frames spread over the first slices — 0 drift.') : 'Carve Lyrical / Special cards first so an ASL exists',
          advanceStyle: `flex:none;cursor:pointer;border-radius:7px;padding:6px 12px;font-size:11px;font-weight:800;letter-spacing:.03em;white-space:nowrap;border:none;background:${pct >= 100 ? '#1FE39A' : 'var(--panel2)'};color:${pct >= 100 ? '#0F0C14' : 'var(--dim)'};${pct >= 100 ? '' : 'border:1px solid var(--line);'}`,
          advanceTitle: pct >= 100 ? 'Rails 100% green — every frame has a card. Go to Phase 2.' : ('Rails ' + pct + '% covered — fill and slice the remaining gaps first (you can still advance).'),
        };
      })(),
      addMeasureLen: this.state.addMeasureLen || this.state.sliceTrackLen,
      onAddMeasureLen: this.onAddMeasureLen, onAddByMeasure: this.onAddByMeasure, onRowCommit: this.onRowCommit,
      ...(() => {
        const tabs = p.cardTabs || [];
        const chk = this.state.checked || {};
        return {
          hasTabs: tabs.length > 0, canMerge: tabs.length > 1, mainTabId: p.mainTabId || '', onPickTabSelect: this.onPickTabSelect,
          onAddTab: this.onAddTab, onPickTab: this.onPickTab, onRenameTab: this.onRenameTab,
          onDuplicateTab: this.onDuplicateTab, onDeleteTab: this.onDeleteTab,
          onExportCards: this.onExportCards, onImportCards: this.onImportCards, onOpenMerge: this.onOpenMerge,
          cardTabs: (() => {
            const master = tabs[0], kv = this.state.kindView || null, clipN = this.state.clipN || 0;
            const mk = (id, name, cards, on, canEdit, title) => { const nChk = on ? cards.filter(c => chk[c.id]).length : 0;
              return { id, name, isMain: false, notMain: !on, count: cards.length, hasChecks: nChk > 0, checkLabel: nChk ? (nChk + ' ✓') : '',
                canEdit, canPaste: clipN > 0, pasteTitle: 'Paste ' + clipN + ' copied card' + (clipN === 1 ? '' : 's') + ' into this list', title,
                style: `flex:none;cursor:${on?'default':'pointer'};background:${on?'var(--bg)':'transparent'};border:1px solid ${on?'var(--line)':'transparent'};border-bottom:1px solid ${on?'var(--bg)':'var(--line)'};margin-bottom:-1px;border-radius:7px 7px 0 0;padding:6px 10px;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:${on?'var(--txt)':'var(--soft)'};` }; };
            if(!master) return [];
            const mCards = master.id === p.mainTabId ? (p.sections||[]) : (master.cards||[]);
            const out = [mk(master.id, 'All shot cards', mCards, master.id === p.mainTabId && !kv, false, 'Every shot card')];
            [['Lyrical', 'Lip Sync'], ['Special', 'Special'], ['Gap', 'Gap']].forEach(([k, nm]) => { const ks = this._viewKinds(k);
              out.push(mk('view:' + k, nm, mCards.filter(c => ks.includes(c.kind)), kv === k, false, nm + ' shot cards only — the same cards as All, filtered')); });
            tabs.slice(1).forEach(t => { const on = t.id === p.mainTabId && !kv, cards = on ? (p.sections||[]) : (t.cards||[]);
              out.push(mk(t.id, t.name, cards, on, true, t.name + ' · ' + cards.length + ' card(s)' + (t.origin ? ' · from ' + t.origin : ''))); });
            return out;
          })(),
          onPasteCards: this.onPasteCards, onCopySelectedCards: this.onCopySelectedCards,
        };
      })(),
      ...(() => {
        const pv = this.state.importPreview;
        if(!pv) return { importOpen: false };
        const tot = pv.rows.reduce((t,r) => t + (r.end - r.start), 0);
        return { importOpen: true, importName: pv.name,
          importNote: pv.rows.length + ' card(s) · ' + fmtDur(tot) + ' total · read from ' +
            (pv.source === 'json' ? 'a card pack' : pv.source === 'pdf' ? 'PDF text' : 'plain text'),
          importUndesignated: pv.source !== 'json',
          importRows: pv.rows.slice(0, 300).map((r,i) => ({ n: String(i+1).padStart(2,'0'),
            times: fmtClock(r.start) + ' → ' + fmtClock(r.end), dur: fmtMs(r.end - r.start),
            title: r.title || '—' })),
          importMore: pv.rows.length > 300 ? ('+ ' + (pv.rows.length - 300) + ' more') : '',
          onCancelImport: this.onCancelImport, onConfirmImport: this.onConfirmImport };
      })(),
      ...(() => {
        if(!this.state.mergeOpen) return { mergeOpen: false };
        const st = this.state.mergeStep || 1;
        const tabs = this._tabs();
        const opts = tabs.map(t => ({ id: t.id, name: t.name }));
        const tA = tabs.find(t => t.id === this.state.mergeA), tB = tabs.find(t => t.id === this.state.mergeB);
        const rowsFor = (t) => this._cardsOfTab(t).map(c => {
          const on = this.state.mergeChecks ? !!this.state.mergeChecks[c.id] : !c.locked;
          const meta = KIND_META[c.kind] || KIND_META['Undesignated'];
          return { id: c.id, on, locked: !!c.locked, unlocked: !c.locked,
            label: (c.title ? c.title + ' · ' : '') + c.kind,
            times: fmtClock(c.start) + ' → ' + fmtClock(c.end), dur: fmtMs(c.end - c.start),
            dotStyle: `width:8px;height:8px;border-radius:2px;flex:none;background:${c.locked?LOCK_GREEN:meta.color};`,
            rowStyle: `display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:7px;background:${c.locked?'transparent':(on?'rgba(255,244,247,.07)':'transparent')};opacity:${c.locked?.45:1};` };
        });
        const { deep } = this._collisions();
        const r = this._mergeResult();
        const nA = rowsFor(tA).filter(x => x.on).length, nB = rowsFor(tB).filter(x => x.on).length;
        const dec = this.state.mergeDecisions || {};
        const btn = (active, col) => `cursor:pointer;background:${active?col:'var(--panel2)'};border:1px solid ${active?col:'var(--line)'};color:${active?'#130F17':'var(--soft)'};border-radius:6px;padding:5px 10px;font-size:11px;font-weight:700;white-space:nowrap;`;
        return { mergeOpen: true, mergeStep: st,
          mergeIs1: st === 1, mergeIs2: st === 2, mergeIs3: st === 3,
          mergeTabOpts: opts, mergeA: this.state.mergeA, mergeB: this.state.mergeB,
          mergeAName: tA ? tA.name : '', mergeBName: tB ? tB.name : '',
          mergeARows: rowsFor(tA), mergeBRows: rowsFor(tB),
          mergeACount: nA + ' of ' + this._cardsOfTab(tA).length + ' checked',
          mergeBCount: nB + ' of ' + this._cardsOfTab(tB).length + ' checked',
          mergeDeep: !!deep,
          mergeDeepNote: deep ? (deep.depth + ' cards cover ' + fmtClock(deep.at) + ' — uncheck until no more than two overlap.') : '',
          mergeFloorNote: 'Hard floor ' + Math.round(this.MIN_SHOT*1000) + ' ms · advisory under 40% of ASL' + (this._aslNow() ? ' (' + fmtMs(this._aslNow()*0.4) + ')' : ''),
          mergeNoCollisions: r.pairs.length === 0,
          mergeCollisions: r.pairs.map(pr => {
            const d = dec[pr.key] || '';
            return { key: pr.key, span: fmtClock(pr.s) + ' → ' + fmtClock(pr.e) + '  (' + fmtMs(pr.e - pr.s) + ')',
              aLabel: (pr.a.title ? pr.a.title + ' · ' : '') + pr.a.kind + '  ' + fmtClock(pr.a.start) + '–' + fmtClock(pr.a.end),
              bLabel: (pr.b.title ? pr.b.title + ' · ' : '') + pr.b.kind + '  ' + fmtClock(pr.b.start) + '–' + fmtClock(pr.b.end),
              contained: !!pr.contained,
              kindNote: pr.contained ? 'One card sits entirely inside the other' : 'Partial overlap — the loser is trimmed to the winner’s edge',
              aStyle: btn(d === 'a', '#6E8BFF'), bStyle: btn(d === 'b', '#FFD23D'), splitStyle: btn(d === 'split', '#3DFFB0'),
              decided: !!d, rowStyle: `border:1px solid ${d?'var(--line)':'#FFB02066'};background:var(--panel2);border-radius:9px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;` };
          }),
          mergeUndecided: r.undecided,
          mergeStatus: r.undecided ? (r.undecided + ' overlap(s) need a winner')
            : (r.reds.length ? (r.reds.length + ' card(s) under the floor — resolve to continue') : 'All overlaps resolved'),
          mergeStatusStyle: `font-size:12px;font-weight:700;color:${(r.undecided||r.reds.length)?'#FFC24D':'#9CFFD6'};`,
          mergeReds: r.reds.map(c => ({ id: c.id, label: (c.title ? c.title + ' · ' : '') + c.kind + '  ' + fmtClock(c.start) + '–' + fmtClock(c.end) + '  ' + fmtMs(c.end-c.start) })),
          mergeHasReds: r.reds.length > 0,
          mergeAmberNote: r.ambers.length ? (r.ambers.length + ' card(s) are well under your ASL — allowed, just short.') : '',
          mergeOutCount: r.cards.length,
          mergeSummary: nA + ' + ' + nB + ' cards in · ' + r.pairs.length + ' overlap(s) resolved · ' + r.cards.length + ' cards out',
          mergeOutName: 'Tab ' + (tA?tA.letter:'') + (tB?tB.letter:''),
          mergeOutRows: r.cards.map((c,i) => ({ n: String(i+1).padStart(2,'0'),
            label: (c.title ? c.title + ' · ' : '') + c.kind, times: fmtClock(c.start) + ' → ' + fmtClock(c.end),
            dur: fmtMs(c._dur), from: c._side === 'a' ? (tA?tA.letter:'A') : (tB?tB.letter:'B'),
            style: `display:flex;align-items:center;gap:9px;padding:5px 8px;border-radius:6px;font-size:11px;background:${c._amber?'rgba(255,210,61,.10)':'transparent'};color:${c._amber?'#FFD23D':'var(--soft)'};` })),
          onCloseMerge: this.onCloseMerge, onMergePick: this.onMergePick, onMergeCheck: this.onMergeCheck,
          onMergeCheckAll: this.onMergeCheckAll, onMergeDecide: this.onMergeDecide, onMergeStep: this.onMergeStep,
          onConfirmMerge: this.onConfirmMerge, onMergeDropRed: this.onMergeDropRed,
          mergeStep1Style: `cursor:pointer;background:${st===1? 'linear-gradient(180deg,#FFFFFF,' + acc + ' 55%,color-mix(in srgb,' + acc + ' 80%,#000))' : 'var(--panel2)'};${st===1? 'box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(0,0,0,.22),0 3px 10px rgba(0,0,0,.55),0 0 16px rgba(255,244,247,.22);' : ''}border:1px solid ${st===1?acc:'var(--line)'};color:${st===1?'#130F17':'var(--dim)'};border-radius:7px;padding:6px 12px;font-size:11px;font-weight:700;`,
          mergeStep2Style: `cursor:pointer;background:${st===2? 'linear-gradient(180deg,#FFFFFF,' + acc + ' 55%,color-mix(in srgb,' + acc + ' 80%,#000))' : 'var(--panel2)'};${st===2? 'box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(0,0,0,.22),0 3px 10px rgba(0,0,0,.55),0 0 16px rgba(255,244,247,.22);' : ''}border:1px solid ${st===2?acc:'var(--line)'};color:${st===2?'#130F17':'var(--dim)'};border-radius:7px;padding:6px 12px;font-size:11px;font-weight:700;`,
          mergeStep3Style: `cursor:pointer;background:${st===3? 'linear-gradient(180deg,#FFFFFF,' + acc + ' 55%,color-mix(in srgb,' + acc + ' 80%,#000))' : 'var(--panel2)'};${st===3? 'box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(0,0,0,.22),0 3px 10px rgba(0,0,0,.55),0 0 16px rgba(255,244,247,.22);' : ''}border:1px solid ${st===3?acc:'var(--line)'};color:${st===3?'#130F17':'var(--dim)'};border-radius:7px;padding:6px 12px;font-size:11px;font-weight:700;` };
      })(),
      checkBoxStyle: 'width:15px;height:15px;flex:none;cursor:pointer;accent-color:var(--accent,#FF4FA3);margin:0;',
      hasB1Warn: !!this.state.b1Warn, b1WarnText: this.state.b1Warn || '', onDismissB1Warn: this.onDismissB1Warn, onRearmB1: this.onRearmB1,
      onVolume: this.onVolume, onToggleMute: this.onToggleMute, onZoomReset: this.onZoomReset,
      volVal: this.state.volume == null ? 1 : this.state.volume,
      onVolDown: this.onVolDown, onVolUp: this.onVolUp,
      podLabelStyle: (this.state.winW || (typeof window !== 'undefined' ? window.innerWidth : 1400)) < 1180
        ? 'display:none;'
        : 'font-size:clamp(8px,0.70vw,10.5px);font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--dim);padding:0 clamp(3px,0.47vw,7px) 0 clamp(2px,0.33vw,5px);',
      ...(() => { const v = this.state.volume == null ? 1 : this.state.volume; const edge = v >= 1 || v <= 0;
        return { volLabel: v >= 1 ? 'MAX' : v <= 0 ? 'MIN' : Math.round(v * 10),
          volStyle: `font-family:'JetBrains Mono';font-size:clamp(9px,0.59vw,12px);font-weight:700;min-width:clamp(20px,1.57vw,32px);text-align:center;flex:none;color:${edge ? 'var(--accent,#FF4FA3)' : 'var(--soft)'};` }; })(),
      volIcon: (this.state.muted || this.state.volume === 0) ? '🔇' : ((this.state.volume == null || this.state.volume > 0.5) ? '🔊' : '🔉'),
      onDoneLyricBounds: this.onDoneLyricBounds, onMacrosFromLyricSections: this.onMacrosFromLyricSections, onAutoMacroPending: this.onAutoMacroPending, onAutoMicroPending: this.onAutoMicroPending, onOpenLyricsModal: this.onOpenLyricsModal, onCloseLyricsModal: this.onCloseLyricsModal, onSaveLyricsSheet: this.onSaveLyricsSheet, onStopProp: (e) => e.stopPropagation(),
      lyricsEmpty: !((p.meta.lyrics||'').trim()),
      waveHintText: this._waveHint(), hasWaveHint: !!String(this._waveHint() || '').trim(),
      _waveHintOld: this.state.pendingStart != null
        ? ('● Section armed at ' + fmtMs(this.state.pendingStart) + ' — play, scrub, take your time, then click the waveform where it ends. Esc cancels.')
        : 'Ctrl-click — start\u2003\u2003Click — end\u2003\u2003Spacebar — play/pause\u2003\u2003Double-tap — last marker\u2003\u2003Triple-tap — next section',
      lyricsModalNote: (() => { const n = (p.meta.lyrics||'').split('\n').filter(l => l.trim()).length; return n ? (n + ' lines') : 'paste your lyric sheet with [Section] headers'; })(),
      showLyricsModal: !!this.state.showLyricsModal,
      paneShift: this._paneNow() === 'cards' ? '-66.6667%' : (this._paneNow() === 'macro' ? '-33.3333%' : '0%'),
      onPaneArrow: this.onPaneArrow,
      isLyricTab: this._paneNow() === 'lyricbounds', isMacroTab: this._paneNow() === 'macro', isCardsTab: this._paneNow() === 'cards',
      paneLabel: ({ lyricbounds:'Micro sections', macro:'Macro-sections', cards:'Shot cards' })[this._paneNow()],
      paneLabelStyle: `background:linear-gradient(180deg,#FFFFFF,${acc} 55%,color-mix(in srgb,${acc} 80%,#000));color:#130F17;box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(0,0,0,.22),0 3px 10px rgba(0,0,0,.55),0 0 16px rgba(255,244,247,.22);border-radius:8px;padding:7px 14px;font-size:12.5px;font-weight:800;letter-spacing:.02em;white-space:nowrap;flex:none;width:168px;box-sizing:border-box;text-align:center;`,
      paneArrowStyle: 'cursor:pointer;background:var(--panel2);border:1px solid var(--line);color:var(--txt);border-radius:7px;width:28px;height:28px;font-size:11px;flex:none;',
      paneMacroStyle: `cursor:pointer;background:${this.state.activePane!=='cards'?'var(--accent,#FF4FA3)':'var(--panel2)'};border:1px solid ${this.state.activePane!=='cards'?'var(--accent,#FF4FA3)':'var(--line)'};color:${this.state.activePane!=='cards'?'#130F17':'var(--soft)'};border-radius:8px;padding:6px 13px;font-size:12px;font-weight:700;`,
      paneCardsStyle: `cursor:pointer;background:${this.state.activePane==='cards'?'var(--accent,#FF4FA3)':'var(--panel2)'};border:1px solid ${this.state.activePane==='cards'?'var(--accent,#FF4FA3)':'var(--line)'};color:${this.state.activePane==='cards'?'#130F17':'var(--soft)'};border-radius:8px;padding:6px 13px;font-size:12px;font-weight:700;`,
      onToggleMacroOpen: this.onToggleMacroOpen, onToggleCardsOpen: this.onToggleCardsOpen,
      macroOpen: !!this.state.macroOpen, macroCaret: this.state.macroOpen ? '▾' : '▸', macroOpenPad: this.state.macroOpen ? '10px' : '0',
      macroCountLabel: (p.macro||[]).length ? ('· ' + p.macro.length) : '',
      cardsOpen: true, cardsCaret: '',
      macroSaved: !!p.macroSaved, macroUnsaved: !p.macroSaved, lyricsOpen: true,
      lyricsCaret: '', lyricsHeadMargin: 'margin-bottom:6px;',
      completeMacroStyle: `cursor:pointer;width:100%;margin-top:11px;border:none;border-radius:9px;padding:10px 14px;font-size:13px;font-weight:800;${(p.macro||[]).length && p.macro.every(m=>m.locked) ? 'background:#3DFFB0;color:#0F0C14;' : 'background:var(--panel2);color:var(--dim);border:1px solid var(--line);'}`,
      setMacroActive: !!this.state.setMacroActive,
      setMacroBtnLabel: this.state.setMacroActive ? '● Setting…' : '♫♪ Set macro-sections',
      setMacroBtnStyle: `cursor:pointer;background:${this.state.setMacroActive?'rgba(110,139,255,.28)':'rgba(110,139,255,.14)'};border:1px solid #6E8BFF${this.state.setMacroActive?'':'66'};color:#B3C1FF;border-radius:8px;padding:7px 13px;font-size:12px;font-weight:700;`,
      ...(() => { const st = this.state; if(!st.setMacroActive) return { setMacroHint: '' };
        const names = st.setMacroNames||[], idx = (st.setMacroBounds||[0]).length - 1;
        const cur = names[idx];
        return { setMacroHint: cur
          ? ('Press ▶ play, then double-click a measure marker at the END of “' + cur + '” (' + (idx+1) + ' of ' + names.length + '). Placed: ' + idx + '.')
          : ('All ' + names.length + ' sections placed — Save sections to create the brackets.') }; })(),
      autopilotLabel: this.state.autopilotBusy ? 'Carving…' : '✦ Carve lyric cards',
      autopilotStyle: `cursor:${this.state.autopilotBusy?'wait':'pointer'};background:rgba(255,244,247,.12);border:1px solid ${acc}55;color:${acc};border-radius:8px;padding:7px 13px;font-size:12px;font-weight:700;${this.state.autopilotBusy?'animation:mvppulse 1s infinite;':''}`,
      lyricStructure, hasLyricStructure: lyricStructure.length>0, lyricStructureCount: lyricStructure.length,
      // "Detected" is internal — the panel reads "Designated" once every bracket is locked
      lyricStructureTitle: ((p.macro||[]).length > 0 && p.macro.every(m => m.locked)) ? 'Designated' : 'Detected',
      // lyric vault + density generate
      onSaveLyrics: this.onSaveLyrics, onRestoreLyrics: this.onRestoreLyrics, onDeleteLyrics: this.onDeleteLyrics,
      onToggleVault: this.onToggleVault, onOpenVault: this.onOpenVault, showVault: !!this.state.showVault,
      noVault: (p.lyricVault||[]).length === 0,
      vaultBadge: (p.lyricVault||[]).length ? ('· ' + (p.lyricVault||[]).length) : '',
      vaultToggleStyle: `cursor:pointer;background:${this.state.showVault?'var(--panel)':'var(--panel2)'};border:1px solid ${this.state.showVault?'var(--accent,#FF4FA3)':'var(--line)'};color:${this.state.showVault?'var(--accent,#FF4FA3)':'var(--soft)'};border-radius:8px;padding:7px 12px;font-size:12px;`,
      vaultItems: (p.lyricVault||[]).map(v => ({ id: v.id, name: v.name, preview: (v.text||'').replace(/\s+/g,' ').slice(0,60) })),
      vaultCount: (p.lyricVault||[]).length, hasVault: (p.lyricVault||[]).length > 0,
      onGenerateDensity: this.onGenerateDensity,
      // treatment
      onAiTreatment: this.onAiTreatment,
      aiTreatmentLabel: this.state.aiTreatmentBusy ? 'Writing…' : '✦ AI draft',
      aiTreatmentStyle: `cursor:${this.state.aiTreatmentBusy?'wait':'pointer'};background:rgba(255,244,247,.12);border:1px solid ${acc}55;color:${acc};border-radius:8px;padding:7px 13px;font-size:12px;font-weight:600;${this.state.aiTreatmentBusy?'animation:mvppulse 1s infinite;':''}`,
      // ---------- Phase 2 rows ----------
      p2Count: sections.length,
      analyzeAllLabel: this.state.densAllBusy ? 'Analyzing…' : '⚡ Analyze density (all)',
      onCamField: this.onCamField, onAnalyzeDensity: this.onAnalyzeDensity, onAnalyzeAllDensity: this.onAnalyzeAllDensity,
      onClipDrop: this.onClipDrop, onClipDragOver: this.onClipDragOver, onClipPick: this.onClipPick, onClearClip: this.onClearClip,
      onLyricsInPrompt: this.onLyricsInPrompt, onP2VidToggle: this.onP2VidToggle, onP2VidState: this.onP2VidState, onToggleEnhance: this.onToggleEnhance, onClipDownload: this.onClipDownload,
      onRefDrop: this.onRefDrop, onRefPick: this.onRefPick, onRefFlip: this.onRefFlip, onRefDelete: this.onRefDelete,
      onCopyRowPrompt: this.onCopyRowPrompt, onRowTimeline: this.onRowTimeline,
      onAutoPrompt: this.onAutoPrompt, onPromptField: this.onPromptField, onClosePrompt: this.onClosePrompt, onCopyPrompt: this.onCopyPrompt,
      onVisualFill: this.onVisualFill, onAutoAnalysis: this.onAutoAnalysis, onBackToManual: this.onBackToManual, onGetPrompt: this.onGetPrompt, onStep2: this.onStep2, onFullSong: this.onFullSong,
      onEditSongQual: this.onEditSongQual, onJumpToCut: this.onJumpToCut, onJumpToShot: this.onJumpToShot, onEditCardP1: this.onEditCardP1, onP3Snap: this.onP3Snap, onStep3: this.onStep3, onClearPrompt: this.onClearPrompt,
      onReanalyzeSong: this.onReanalyzeSong, songReanalyzeLabel: this.state.songQualBusy ? 'Analyzing…' : ((this.state.songQual || (this.state.project.meta.songQualText||'').trim()) ? '↻ Re-analyze' : '⚡ Analyze'),
      songQualEditing: this.state.songQualEditing, songQualShow: !this.state.songQualEditing,
      songQualLine: (this.state.project.meta.songQualText) || (this.state.songQual ? [this.state.songQual.genre, this.state.songQual.mood, this.state.songQual.contextual_subject].filter(Boolean).join(' · ') : (this.state.songQualBusy ? 'Analyzing the whole song…' : 'Run Full Song Analysis to reveal genre · mood · subject.')),
      showPrompt: this.state.showPrompt,
      promptText: this.state.showPrompt ? this._buildPrompt(this.state.promptId) : '',
      promptSubject: (this.state.promptDraft||{}).subject || '', promptStyle: (this.state.promptDraft||{}).style || '',
      promptSection: (() => { const s = this.state.project.sections.find(x => x.id === this.state.promptId); return s ? (cardNum[s.id] + ' · ' + s.kind) : ''; })(),
      copyPromptLabel: this.state.promptCopied ? '✓ Copied' : 'Copy prompt',
      onBuildTimeline: this.onBuildTimeline, promptTimeline: this.state.promptTimeline || [],
      hasTimeline: !!(this.state.promptTimeline && this.state.promptTimeline.length),
      timelineBtnLabel: this.state.promptTLBusy ? 'Building…' : '✦ Build timeline',
      onAnalyzeImage: () => this.onAnalyzeImage(),
      canAnalyzeImage: (() => { const s = this.state.project.sections.find(x => x.id === this.state.promptId); return !!(s && s.clipKind === 'image' && s.clipFile); })(),
      analyzeImgLabel: this.state.imgAnalyzeBusy ? 'Analyzing image…' : '✦ Analyze image',
      hasSections: sections.length > 0,
      // ---------- Phase 3 rows ----------
      isCut: view === 'cut', p3tipsOn: !!this.state.p3tips, onP3Tips: this.onP3Tips, onP3FrameBtn: this.onP3FrameBtn, onP3PendEdge: this.onP3PendEdge, onP3StripDbl: this.onP3StripDbl, onP3MarkClear: this.onP3MarkClear, onP3FrameEdge: this.onP3FrameEdge, onP3ClipDup: this.onP3ClipDup, onP3LeftToFrame: this.onP3LeftToFrame, onLbDraft: this.onLbDraft, onLbTimeKey: this.onLbTimeKey, onP3FinalCut: this.onP3FinalCut, onP3FinalPick: this.onP3FinalPick, onP3FinalDel: this.onP3FinalDel, onP3FinalDl: this.onP3FinalDl, onP3ClipOn: this.onP3ClipOn, onP3SecAdd: this.onP3SecAdd, onP3SecKey: this.onP3SecKey, onP3SpeedReset: this.onP3SpeedReset, onRefDownload: this.onRefDownload, onRestartSection: this.onRestartSection, onRestartLb: this.onRestartLb, onRestartMacro: this.onRestartMacro, onSplitMode: this.onSplitMode, onAutoSubjectStyle: this.onAutoSubjectStyle, onAutoSongDetails: this.onAutoSongDetails, onP3DownloadClip: this.onP3DownloadClip, onP3SeqEdge: this.onP3SeqEdge, onP3BlankDown: this.onP3BlankDown, onP3BlankStep: this.onP3BlankStep, showPhase2Link: true, onP3RemoveClip: this.onP3RemoveClip, onP3SaveFrame: this.onP3SaveFrame,
      ...(() => {
        if(view !== 'phase4') return { fxBlocks: [], fxNoShots: false, fxHasSel: false, fxExpOn: false, fxExporting: false, fxTrOpts: [], fxLightOpts: [], fxMotionOpts: [], fxDurOpts: [], fxExpFmts: [], fxExpQs: [], fxExpRanges: [] };
        const sh = this._fxShots(), durT = this._fxDur(), selId = this.state.fxSel, sel = sh.find(s => s.id === selId) || null, zoom = this.state.fxZoom || 1;
        const ckv = this.state.fxClip, fx = { ...this._fxOf(sel), ...(sel && ckv != null && ckv > 0 ? this._fxClipFx(sel, ckv) : (sel && ckv === 0 ? (() => { const o = { ...this._fxClipFx(sel, 0) }; delete o.tr; delete o.trDur; return o; })() : {})) };
        const fin = p.fxFinal && this._fxFinalBlob ? p.fxFinal : null, ex = this.state.fxExp, ms = this._fxMimes();
        const pill = (on) => 'cursor:pointer;border-radius:8px;padding:6px 14px;font-size:12px;font-weight:700;' + (on ? 'background:var(--accent,#FF4FA3);border:1px solid var(--accent,#FF4FA3);color:#130F17;' : 'background:var(--panel2);border:1px solid var(--line);color:var(--soft);');
        const selN = sel ? sh.findIndex(s => s.id === sel.id) + 1 : 0;
        const expSec = ex ? (ex.range === 'shot' && sel ? sel.end - sel.start : ex.range === 'shots' && sh.length ? sh[sh.length - 1].end - sh[0].start : durT) : 0;
        return {
          fxNoShots: sh.length === 0, fxHasShots: sh.length > 0, fxDurLabel: fmtClock(durT), fxPlaySymbol: this.state.playing ? '❚❚' : '▶',
          fxInnerStyle: 'position:relative;height:74px;width:' + (zoom * 100) + '%;min-width:100%;background:#0E0B12;border:1px solid var(--line);border-radius:10px;cursor:pointer;overflow:hidden;',
          fxZoomLabel: zoom + '×',
          fxBlocks: sh.map((s, i) => { const meta = KIND_META[s.kind] || KIND_META['Lyrical'], on = s.id === selId, th = ((this._p3thumbs || {})[s.id] || []).filter(Boolean)[0], has = !!(this._clipUrls || {})[s.id], f = this._fxOf(s);
            const marks = (f.tr !== 'cut' ? '⇄' : '') + (f.light !== 'none' ? '☀' : '') + (f.motion !== 'none' ? '↗' : '');
            return { id: s.id, n: i + 1, marks,  title: 'Shot ' + (i + 1) + ' · ' + (s.title ? s.title + ' · ' : '') + (s.kind === 'Lyrical' ? 'Lip sync' : s.kind) + ' · ' + fmtClock(s.start) + ' → ' + fmtClock(s.end) + (has ? '' : ' · no video yet'),
              style: 'position:absolute;top:3px;bottom:3px;left:' + (s.start / durT * 100) + '%;width:calc(' + ((s.end - s.start) / durT * 100) + '% - 2px);box-sizing:border-box;border-radius:6px;overflow:hidden;cursor:pointer;border:2px solid ' + (on ? 'var(--accent,#FF4FA3)' : meta.color + '88') + ';background:' + (th ? '#000' : (has ? '#1A1520' : 'repeating-linear-gradient(45deg,#17121C,#17121C 6px,#1F1826 6px,#1F1826 12px)')) + ';' + (on ? 'outline:2px solid var(--accent,#FF4FA3);outline-offset:-1px;z-index:2;' : ''),
              numStyle: 'position:absolute;left:3px;top:2px;font-family:\'JetBrains Mono\';font-size:10px;font-weight:800;color:#fff;background:' + meta.color + ';color:#130F17;border-radius:4px;padding:0 4px;line-height:15px;' }; }),
          fxHasSel: !!sel, fxNoSel: !sel && sh.length > 0,
          fxSelTitle: sel ? 'Shot ' + selN + ' · ' + (sel.title ? sel.title + ' · ' : '') + (sel.kind === 'Lyrical' ? 'Lip sync' : sel.kind) : '',
          fxSelTimes: sel ? fmtClock(sel.start) + ' → ' + fmtClock(sel.end) + ' · ' + fmtMs(sel.end - sel.start) + ((this._clipUrls || {})[sel.id] ? '' : ' · no video yet — add footage in Phase 3') : '',
          fxSelColor: sel ? (KIND_META[sel.kind] || KIND_META['Lyrical']).color : 'var(--line)',
          fxPlayShotLabel: this._fxLoopSel && this.state.playing ? '❚❚ Stop' : '▶ Loop this shot',
          ...(() => { const cls = sel ? this._fxClips(sel) : [], ck = this.state.fxClip != null && cls[this.state.fxClip] ? this.state.fxClip : null;
            const chip = (on) => 'flex:none;cursor:pointer;border-radius:8px;padding:0;overflow:hidden;background:#000;border:2px solid ' + (on ? 'var(--accent,#FF4FA3)' : 'var(--line)') + ';display:flex;flex-direction:column;width:96px;';
            return { fxHasClips: cls.length > 0, fxNoClips: !!sel && cls.length === 0, fxClipNote: sel && !sel.p3done ? 'Save a final cut in Phase 3 to see its clips here.' : 'This shot is one clip.',
              fxAllStyle: 'flex:none;cursor:pointer;border-radius:8px;padding:6px 10px;font-size:11.5px;font-weight:700;align-self:stretch;' + (ck == null ? 'background:var(--accent,#FF4FA3);border:1px solid var(--accent,#FF4FA3);color:#130F17;' : 'background:var(--panel2);border:1px solid var(--line);color:var(--soft);'),
              fxClipRow: cls.map(x => { const f2 = this._fxClipFx(sel, x.k), th = ((this._p3thumbs || {})[sel.id] || []), dur2 = (this._clipDur || {})[sel.id] || 0, ti = th.length && dur2 ? Math.min(th.length - 1, Math.floor(x.c.start / dur2 * th.length)) : 0;
                return { k: String(x.k), thKey: sel.id + '|' + ti, label: 'Clip ' + (x.k + 1) + ' · ' + fmtMs(x.d) + ((f2.tr && f2.tr !== 'cut') || (f2.light && f2.light !== 'none') || (f2.motion && f2.motion !== 'none') ? ' ✦' : ''), style: chip(ck === x.k) }; }),
              fxEditing: ck == null ? 'Effects for the whole shot' : 'Effects for clip ' + (ck + 1) + ' of this shot' + (ck > 0 ? ' — its transition plays from clip ' + ck : ''),
              fxTrLabel: ck == null || ck === 0 ? 'Transition into this shot' : 'Transition into this clip' }; })(),
          fxTr: fx.tr, fxTrDur: String(fx.trDur), fxLight: fx.light, fxLightAmt: fx.lightAmt, fxMotion: fx.motion, fxBr: fx.br, fxCt: fx.ct, fxSat: fx.sat,
          fxLightAmtLabel: fx.lightAmt + '%', fxBrLabel: fx.br + '%', fxCtLabel: fx.ct + '%', fxSatLabel: fx.sat + '%', fxTrOff: fx.tr === 'cut', fxLightOff: fx.light === 'none',
          fxTrOpts: [['cut', 'Straight cut (none)'], ['dissolve', 'Cross dissolve'], ['fade', 'Fade through black'], ['white', 'Dip to white'], ['wipeleft', 'Wipe ←'], ['wiperight', 'Wipe →'], ['slide', 'Slide in'], ['zoom', 'Zoom in']].map(([v, label]) => ({ v, label })),
          fxDurOpts: [['0.25', '¼ s'], ['0.5', '½ s'], ['1', '1 s'], ['1.5', '1½ s'], ['2', '2 s']].map(([v, label]) => ({ v, label })),
          fxLightOpts: [['none', 'None'], ['warm', 'Warm glow'], ['cool', 'Cool blue'], ['neon', 'Neon'], ['bw', 'Black & white'], ['sepia', 'Sepia'], ['vignette', 'Vignette'], ['leak', 'Light leak'], ['grain', 'Film grain'], ['strobe', 'Strobe']].map(([v, label]) => ({ v, label })),
          fxMotionOpts: [['none', 'None'], ['zoomin', 'Slow zoom in'], ['zoomout', 'Slow zoom out'], ['panleft', 'Pan ←'], ['panright', 'Pan →'], ['shake', 'Handheld shake'], ['pulse', 'Pulse on the beat']].map(([v, label]) => ({ v, label })),
          fxHasFinal: !!fin, fxFinalLabel: fin ? fin.name + ' · ' + (fin.size / 1048576).toFixed(1) + ' MB' : '',
          fxExpOn: !!ex, fxExporting: !!this.state.fxExporting,
          fxExpFmts: ex ? ms.map(m => ({ f: 'ext', v: m.ext, label: m.label, style: pill(ex.ext === m.ext) })) : [],
          fxExpQs: ex ? [[720, '720p'], [1080, '1080p']].map(([v, label]) => ({ f: 'q', v, label, style: pill(ex.q === v) })) : [],
          fxExpRanges: ex ? [['all', 'Start → end of last clip'], ['shots', 'First shot → last clip'], ...(sel ? [['shot', 'Selected shot only']] : [])].map(([v, label]) => ({ f: 'range', v, label, style: pill(ex.range === v) })) : [],
          fxExpNote: ex ? 'The export plays the video through once in real time — about ' + fmtDur(expSec) + '. Keep this tab open and in front until it finishes.' + (ms.some(m => m.ext === 'mp4') ? '' : ' This browser records WebM only; Chrome and Edge also offer MP4.') : '',
        }; })(),
      onFxPlay: this.onFxPlay, onFxPickClip: this.onFxPickClip, onFxRestart: this.onFxRestart, onFxPrev: this.onFxPrev, onFxNext: this.onFxNext, onFxPickShot: this.onFxPickShot, onFxTrackSeek: this.onFxTrackSeek, onFxPlayShot: this.onFxPlayShot, onFxZoom: this.onFxZoom, onFxField: this.onFxField, onFxResetShot: this.onFxResetShot, onFxApplyAll: this.onFxApplyAll,
      onFxExportOpen: this.onFxExportOpen, onFxExpField: this.onFxExpField, onFxExpClose: this.onFxExpClose, onFxExportGo: this.onFxExportGo, onFxExportCancel: this.onFxExportCancel, onFxDownloadFinal: this.onFxDownloadFinal, onFxShare: this.onFxShare,
      ...(() => {
        if(view !== 'cover') return { coverRows: [] };
        const pill = (on) => 'cursor:pointer;border-radius:7px;padding:5px 10px;font-size:11px;font-weight:700;' + (on ? 'background:var(--accent,#FF4FA3);border:1px solid var(--accent,#FF4FA3);color:#130F17;' : 'background:var(--panel2);border:1px solid var(--line);color:var(--soft);');
        const busy = this.state.coverBusy || {};
        return { coverRows: this._covers().map((c, i) => ({ id: c.id, n: i + 1, subject: c.subject || '', style: c.style || '', genre: c.genre || '', mood: c.mood || '', criteria: c.criteria || '', prompt: c.prompt || '', withText: !!c.withText,
          hasRef: !!(c.hasRef && (this._coverUrls || {})[c.id]), noRef: !(c.hasRef && (this._coverUrls || {})[c.id]), refBg: 'url("' + ((this._coverUrls || {})[c.id] || '') + '")',
          fmtLabel: this._coverFmt(c.format), critPh: "-subject: \n-style: \n-genre/instrumentation: \n-context/mood: \n-composition/framing: \n-lens: \n-lighting: \n-color palette: \n-texture/finish: \n-mood of the image: ",
          fmts: [['album', 'Album 1:1'], ['thumb', 'Thumbnail 16:9'], ['vertical', 'Vertical 9:16'], ['poster', 'Poster 2:3']].map(([v, l]) => ({ v, label: l, style: pill((c.format || 'album') === v) })),
          fill1: busy[c.id + ':1'] ? '◌ Filling…' : (c.hasRef ? '✦ Auto subject & style from the image' : '✦ Auto subject & style'),
          fill2: busy[c.id + ':2'] ? '◌ Filling…' : '✦ Auto-fill song details',
          hasPrompt: !!(c.prompt || '').trim() })) }; })(),
      onCoverAdd: this.onCoverAdd, onCoverDelete: this.onCoverDelete, onCoverField: this.onCoverField, onCoverFormat: this.onCoverFormat, onCoverPick: this.onCoverPick, onCoverDrop: this.onCoverDrop, onCoverDragOver: this.onCoverDragOver, onCoverRemoveRef: this.onCoverRemoveRef, onCoverAutoSubject: this.onCoverAutoSubject, onCoverAutoSong: this.onCoverAutoSong, onCoverGetPrompt: this.onCoverGetPrompt, onCoverCopy: this.onCoverCopy,
      ...(() => { const c = this._p3advCalc(); if(!c) return { p3advOn: false, p3advRows: [] };
        const a = this.state.p3adv, sp = a.mode === 'split';
        const tab = (on) => 'cursor:pointer;border-radius:8px;padding:6px 14px;font-size:12px;font-weight:700;' + (on ? 'background:var(--accent,#FF4FA3);border:1px solid var(--accent,#FF4FA3);color:#130F17;' : 'background:var(--panel2);border:1px solid var(--line);color:var(--soft);');
        return { p3advOn: true, p3advIsSlice: !sp, p3advSplitTab: tab(sp), p3advSliceTab: tab(!sp), p3advStart: a.start,
          p3advStartBorder: c.startBad ? '#FF5C5C' : 'var(--line)',
          p3advLabel: 'Video is ' + fmtMs(c.dur) + ' long. Clips are cut from the start time onward, one after another — they join the clip row below.',
          p3advHelp: sp ? 'Each entry makes one clip: type the time in the video where it should end.' : 'Each entry: the length of one clip, then how many of that length.',
          p3advRows: c.rows.map(r => ({ ...r, border: r.err ? '#FF5C5C' : 'var(--line)', infoColor: r.err ? '#FF7A7A' : 'var(--soft)', aPh: sp ? '00:02:500' : '00:01:000' })),
          p3advSummary: c.pieces.length ? c.pieces.length + ' clip' + (c.pieces.length === 1 ? '' : 's') + ' will be taken · ' + fmtMs(c.left) + ' of video left after them.' : '',
          p3advCreateLabel: c.pieces.length ? 'Take ' + c.pieces.length + ' clip' + (c.pieces.length === 1 ? '' : 's') : 'Take clips' }; })(),
      onP3AdvOpen: this.onP3AdvOpen, onP3AdvClose: this.onP3AdvClose, onP3AdvMode: this.onP3AdvMode, onP3AdvStart: this.onP3AdvStart, onP3AdvField: this.onP3AdvField, onP3AdvAdd: this.onP3AdvAdd, onP3AdvDel: this.onP3AdvDel, onP3AdvCreate: this.onP3AdvCreate, onP3Original: this.onP3Original, onP3FrameFull: this.onP3FrameFull,
      advOn: !!this.state.adv, onAdvOpen: this.onAdvOpen, onAdvClose: this.onAdvClose, onAdvMode: this.onAdvMode, onAdvField: this.onAdvField, onAdvAdd: this.onAdvAdd, onAdvDel: this.onAdvDel, onAdvCreate: this.onAdvCreate, ...(() => {
        const c = this._advCalc(), sp = c ? c.mode === 'split' : true;
        const tab = (on) => 'cursor:pointer;border-radius:8px;padding:6px 14px;font-size:12px;font-weight:700;' + (on ? 'background:var(--accent,#FF4FA3);border:1px solid var(--accent,#FF4FA3);color:#130F17;' : 'background:var(--panel2);border:1px solid var(--line);color:var(--soft);');
        const kc = { Lyrical: '#FF4FA3', Special: '#6E8BFF', Gap: '#3DFFB0' };
        return { advIsSlice: !sp, advSplitTab: tab(sp), advSliceTab: tab(!sp), advKinds: CARD_KINDS.map(k => ({ v: k, label: k === 'Lyrical' ? 'Lip sync' : k })),
          advCardLabel: c ? 'Working on the card ' + fmtClock(c.sec.start) + ' → ' + fmtClock(c.sec.end) + ' (' + fmtMs(c.sec.end - c.sec.start) + '). New cards are cut from the front of its untouched audio; whatever is left stays on the original card.' : '',
          advHelp: sp ? 'Each entry makes one card. Type the time in the song where it should end — it starts where the last one ended.' : 'Each entry: the length of one card, then how many of that length. The next entry picks up where the last one ended.',
          advRows: c ? c.rows.map(r => ({ ...r, color: kc[r.kind] || 'var(--txt)', border: r.err ? '#FF5C5C' : 'var(--line)', infoColor: r.err ? '#FF7A7A' : 'var(--soft)', aPh: '00:15:000', aTitle: sp ? 'Time in the song where this card ends — just type the digits, the colons fill themselves' : 'Length of each card (00:15:000 = 15 seconds, 1 second minimum) — just type the digits' })) : [],
          advSummary: c ? (c.pieces.length ? c.pieces.length + ' card' + (c.pieces.length === 1 ? '' : 's') + ' will be made · ' + fmtMs(Math.max(0, c.left)) + ' stays on the original card.' : '') : '',
          advCreateLabel: c && c.pieces.length ? 'Create ' + c.pieces.length + ' card' + (c.pieces.length === 1 ? '' : 's') : 'Create' }; })(), onP3Undo: this.onP3Undo, onP3Merge: this.onP3Merge, onP3Meta: this.onP3Meta, onP3Time: this.onP3Time,
      onP3Play: this.onP3Play, onP3MuteToggle: this.onP3MuteToggle, onP3Speed: this.onP3Speed, onP3Zoom: this.onP3Zoom,
      onP3StripDown: this.onP3StripDown, onP3Confirm: this.onP3Confirm, onP3Cancel: this.onP3Cancel, onStopProp: this.onStopProp,
      onP3FrameToggle: this.onP3FrameToggle, onP3FrameDown: this.onP3FrameDown, onP3FrameConfirm: this.onP3FrameConfirm,
      onP3SegClick: this.onP3SegClick, onP3SegDel: this.onP3SegDel, onP3SegMove: this.onP3SegMove, onP3SegScroll: this.onP3SegScroll,
      onP3Split: this.onP3Split, onP3Download: this.onP3Download,
      onP3MVToggle: this.onP3MVToggle, onP3MVPlay: this.onP3MVPlay, onP3MVPause: this.onP3MVPause,
      onP3BarClick: this.onP3BarClick, onP3EdPause: this.onP3EdPause, onP3FrameDur: this.onP3FrameDur, onP3AutoSpeed: this.onP3AutoSpeed, onP3Restart: this.onP3Restart,
      ...(() => {
        const rows = this.filteredSections().map(s => {
          const hasVid = !!(s.clipFile && s.clipKind === 'video');
          const meta = KIND_META[s.kind] || KIND_META['Lyrical'];
          const dur = (this._clipDur||{})[s.id] || 0;
          const thumbs = (this._p3thumbs||{})[s.id] || [];
          const segsRaw = s.p3segs || [];
          const sel = (this.state.p3sel||{})[s.id];
          const pend = (this.state.p3pend||{})[s.id];
          const frame = (this.state.p3frame||{})[s.id];
          const split = (this.state.p3split||{})[s.id] || 'mid';
          const shotDur = s.end - s.start;
          const eff = segsRaw.reduce((acc,sg) => acc + (sg.end - sg.start)/(sg.speed||1), 0);
          const merging = (this.state.p3merging||{})[s.id];
          const v = this._p3vid ? this._p3vid(s.id) : null;
          const speedVal = this._p3prev(s.id);
          const muted = sel != null && segsRaw[sel] ? !!segsRaw[sel].muted : !!s.p3muted;
          const mergedUrl = (this._mergedUrls||{})[s.id] || '';
          const [v0, v1] = this._p3view(s.id), VL = Math.max(0.001, v1 - v0), q = this._p3seq(s.id);
          const zf = [1, 2.5, 6, 12][(((this.state.p3zoom || {})[s.id] || 1)) - 1];
          const ref = Math.max(dur || 0, q.total) || 1;                     // one scale (px per second) for both timelines
          const selSg = sel != null ? segsRaw[sel] : null, clipView = !!(selSg && !selSg.full);
          const vpc = (t) => ((t - v0) / VL * 100) + '%';
          const st3 = !hasVid ? ['No video yet', 'var(--dim)'] : ((s.p3finals || []).some(f => Math.abs((f.dur || 0) - shotDur) <= 0.02) || (s.p3done && (this._mergedUrls || {})[s.id])) ? ['✓', '#3DFFB0'] : !dur ? ['Reading the video…', 'var(--dim)'] : dur < shotDur - 0.02 ? ['Video too short', '#FFB020'] : dur > shotDur + 0.02 ? ['Video too long', '#FF5C7A'] : ['Video matches', '#3DFFB0'];
          return {
            id: s.id, num: numOf(s.id), kind: (s.title ? s.title + ' · ' : '') + s.kind, color: meta.color,
            status: st3[0], statusStyle: st3[0] === '✓' ? 'display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#3DFFB0;color:#0F0C14;font-size:15px;font-weight:900;' : 'font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;padding:3px 9px;border-radius:6px;border:1px solid ' + st3[1] + ';color:' + st3[1] + ';',
            lenLabel: 'Shot Duration ' + fmtMs(shotDur) + ' · Video ' + (dur ? fmtMs(dur) : '…') + (dur && Math.abs(dur - shotDur) > 0.02 ? ' (' + (dur > shotDur ? '+' : '−') + fmtMs(Math.abs(dur - shotDur)) + ')' : ''),
            vidWrapStyle: 'position:relative;flex:none;width:' + (VL / ref * 100 * zf) + '%;min-width:40px;margin:' + (clipView ? '0 auto' : '0') + ';',
            fillWrapStyle: 'position:relative;flex:none;width:' + (q.total / ref * 100 * zf) + '%;min-width:40px;',
            thumbRowStyle: 'position:absolute;top:0;height:54px;display:flex;left:' + (dur ? (-v0 / VL * 100) : 0) + '%;width:' + (dur ? (dur / VL * 100) : 100) + '%;pointer-events:none;',
            viewName: 'Clip ' + ((sel != null ? sel : 0) + 1),
            selInfo: (() => { const g = segsRaw[sel != null ? sel : 0]; if(!g) return ''; const e2 = (g.end - g.start) / (g.speed || 1), par = g.parent ? segsRaw.findIndex(x => x.id === g.parent) : -1;
              return 'Clip ' + ((sel != null ? sel : 0) + 1) + ' · ' + (Math.abs(e2 - shotDur) <= 0.02 ? 'shot duration' : (g.full ? 'whole video' : fmtClock(g.start) + ' → ' + fmtClock(g.end) + ' of the video')) + (Math.abs((g.speed || 1) - 1) > 0.005 ? ' · ' + (g.speed || 1).toFixed(2) + '×' : '') + (par >= 0 ? ' · cut from clip ' + (par + 1) : '') + (g.off ? ' · not in the Shot Duration' : ''); })(),
            hasLeft: q.blank > 0.02, leftLabel: 'Shot Duration left to fill: ' + fmtClock(q.blank) + '  → Frame',
            markStyle: (() => { const mk = (this.state.p3mark || {})[s.id]; return mk != null && mk >= v0 && mk <= v1 ? 'position:absolute;top:0;height:54px;width:3px;margin-left:-1px;background:#FFD23D;box-shadow:0 0 8px #FFD23D,0 0 2px #000;border-top:6px solid #FFD23D;pointer-events:none;z-index:8;left:' + vpc(mk) + ';' : 'display:none;'; })(),
            markOn: (this.state.p3mark || {})[s.id] != null, markLabel: (this.state.p3mark || {})[s.id] != null ? '⚑ ' + fmtClock((this.state.p3mark || {})[s.id]) : '',
            hasPendInfo: !!pend && !pend.chop, noPendInfo: !(pend && !pend.chop),
            pendInfo: pend && !pend.chop ? 'New clip ' + fmtMs(pend.b - pend.a) + ' · would sit ' + fmtClock(q.eff) + ' → ' + fmtClock(q.eff + (pend.b - pend.a)) + ' in the Shot Duration' : '',
            shotRunLabel: '0s / ' + fmtMs(shotDur),
            songDurLabel: fmtClock(s.start) + ' / ' + fmtClock(this.state.project.duration || 0),
            fcOn: !!(q.fill.length && !q.blank && !q.over), fcBusy: !!merging,
            fcStyle: 'flex:none;cursor:pointer;width:46px;height:46px;border-radius:10px;font-size:22px;font-weight:900;padding:0;' + ((q.fill.length && !q.blank && !q.over) ? 'background:#3DFFB0;border:1px solid #3DFFB0;color:#0F0C14;box-shadow:0 0 14px rgba(61,255,176,.5);' : 'background:var(--panel2);border:1px solid var(--line);color:var(--dim);'),
            fcTitle: (q.fill.length && !q.blank && !q.over) ? 'The checked clips fill the Shot Duration exactly — make a final cut from them' : 'Fill the Shot Duration exactly with checked clips first',
            finals: (s.p3finals || []).map(f => { const on = (s.p3finalSel || ((s.p3finals || [])[(s.p3finals || []).length - 1] || {}).id) === f.id; return { id: f.id, url: (this._finalUrls || {})[f.id] || '', label: 'Final cut ' + f.n + ' · ' + fmtMs(f.dur), from: 'from clips ' + (f.from || []).join(', '), on, pickLabel: on ? (s.p3done && s.p3finalSel === f.id ? '✓ Saved' : '● Chosen') : 'Choose', style: 'flex:none;width:220px;border-radius:10px;padding:8px;background:var(--panel2);border:2px solid ' + (on ? '#3DFFB0' : 'var(--line)') + ';display:flex;flex-direction:column;gap:6px;' }; }),
            hasFinals: !!(s.p3finals || []).length,
            shotDurLabel: fmtMs(shotDur), vidDurLabel: dur ? fmtMs(dur) : '…', clipUrl: (this._clipUrls||{})[s.id] || '',
            hasClip: !!((this._clipUrls||{})[s.id]), removeTitle: (this._clipUrls||{})[s.id] ? 'Remove the video and go back to a blank card' : 'Reset this card to blank',
            mergeLabel: merging ? 'Saving…' : (s.p3done ? '✓ Saved' : 'Save'),
            mergeStyle: s.p3done
              ? 'cursor:pointer;background:#3DFFB0;color:#0F0C14;font-weight:800;border:none;border-radius:8px;padding:6px 14px;font-size:12px;'
              : 'cursor:pointer;background:var(--panel2);border:1px solid var(--line);color:var(--txt);border-radius:8px;padding:6px 14px;font-size:12px;font-weight:700;',
            showMerged: hasVid && !!(s.p3done && mergedUrl), showEditor: hasVid && !(s.p3done && mergedUrl),
            snapLabel: (this.state.snapFlash||{})[s.id] ? '✓ Still added' : '📸 Snap still',
            snapStyle: (this.state.snapFlash||{})[s.id]
              ? 'cursor:pointer;background:#3DFFB0;color:#0F0C14;border:1px solid #3DFFB0;border-radius:7px;padding:5px 10px;font-size:12px;font-weight:700;'
              : 'cursor:pointer;background:var(--panel2);border:1px solid var(--line);color:var(--soft);border-radius:7px;padding:5px 10px;font-size:12px;',
            noVid: !hasVid,
            hasStill: !hasVid && !!(((this._refUrls||{})[s.id])||[])[0], stillUrl: (((this._refUrls||{})[s.id])||[])[0] || '',
            stillBg: (((this._refUrls||{})[s.id])||[])[0] ? 'url("' + (((this._refUrls||{})[s.id])||[])[0] + '")' : 'none',
            noStill: !hasVid && !(((this._refUrls||{})[s.id])||[])[0],
            audioLabel: this.state.activePlayId === s.id ? '⏸ Pause shot audio' : '▶ Play shot audio',
            mergedUrl, mergedDurLabel: fmtMs(eff),
            keyOrig: s.id + '|orig', keyMerged: s.id + '|merged',
            mvOrigSym: (this.state.p3mv||{})[s.id + '|orig'] ? '⏸' : '▶',
            mvMergedSym: (this.state.p3mv||{})[s.id + '|merged'] ? '⏸' : '▶',
            showUpper: split !== 'up', showLower: split !== 'down',
            // fixed-height panes: the card stays the same size in all three split positions
            upperStyle: `padding:14px 16px;display:flex;flex-direction:column;gap:9px;overflow-y:auto;height:${split === 'down' ? 520 : 372}px;`,
            lowerStyle: `padding:12px 16px;display:flex;flex-direction:column;gap:9px;overflow-y:auto;height:${split === 'up' ? 462 : 232}px;`,
            vidMax: 280,
            playSym: v && !v.paused ? '⏸' : '▶',
            rtLabel: fmtMs(Math.max(0, Math.min(VL, ((v && v.currentTime) || 0) - v0))) + ' / ' + fmtMs(dur ? VL : 0), songLabel: this._p3songLabel(s.id, v),
            dlLabel: '⬇',
            dlTitle: sel != null && segsRaw[sel] ? 'Download clip ' + (sel + 1) + ' — as you cut it, at its speed (it is rendered in real time, so it takes as long as the clip)' : (s.p3done ? 'Download this shot’s saved clip' : 'Download the video as uploaded'),
            dlStyle: 'flex:none;cursor:pointer;background:var(--accent,#FF4FA3);border:1px solid var(--accent,#FF4FA3);color:#130F17;border-radius:10px;width:36px;height:36px;font-size:16px;font-weight:800;padding:0;',
            clipSoundLabel: muted ? '🔇 Clip sound off' : '🔊 Clip sound', clipSoundTitle: muted ? 'Clip audio is silenced. Click to hear it again.' : 'Clip audio is playing. Click to silence it.', clipSoundStyle: 'cursor:pointer;border-radius:7px;padding:5px 11px;font-size:12px;' + (muted ? 'background:var(--panel2);border:1px solid var(--line);color:var(--dim);' : 'background:var(--panel2);border:1px solid #3DFFB0;color:#3DFFB0;'), muteLabel: muted ? '🔇' : '🔊', muteTitle: muted ? 'Unmute' : 'Mute',
            speedVal: String(speedVal), speedLabel: speedVal.toFixed(2) + '×',
            speedNote: '',
            zoomLabel: (() => { const z = (this.state.p3zoom||{})[s.id] || 1; return z + '× · ' + [100,50,20,10][z-1] + 'ms'; })(),
            frameDurVal: fmtClock((this.state.p3frameDur||{})[s.id] || this._p3frameDefault(s.id)),
            frameLabel: frame ? fmtMs(frame.dur || 0) : '',
            frameBtnLabel: (this.state.p3fflash || {})[s.id] ? '✓ Taken' : ((frame || pend) ? '✓ Take clip' : '⊞ Frame'),
            frameBtnTitle: (frame || pend) ? 'Take the framed / selected part as a clip (same as its little ✓)' : 'Frame — a window of the length in the box. Slide it over the part you want, then press this again (or its ✓) to take it as a clip',
            frameBtnStyle: (this.state.p3fflash || {})[s.id]
              ? 'cursor:pointer;background:#3DFFB0;border:1px solid #3DFFB0;color:#0F0C14;border-radius:7px;padding:5px 10px;font-size:12px;font-weight:800;box-shadow:0 0 14px rgba(61,255,176,.7);'
              : (frame || pend)
              ? 'cursor:pointer;background:rgba(110,139,255,.25);border:1px solid #6E8BFF;color:#B3C1FF;border-radius:7px;padding:5px 10px;font-size:12px;font-weight:700;'
              : 'cursor:pointer;background:var(--panel2);border:1px solid var(--line);color:var(--soft);border-radius:7px;padding:5px 10px;font-size:12px;',
            thumbs,
            thumbStyles: thumbs.map((t, ti) => ({ k: s.id + '|' + ti, style: 'flex:1;min-width:0;height:100%;background-color:#000;background-size:cover;background-position:center;pointer-events:none;' })),
            hasPend: !!pend,
            pendDur: pend ? (pend.chop ? '− ' : '') + fmtMs(pend.b - pend.a) : '',
            audioDurLabel: sel != null && segsRaw[sel] ? fmtMs((segsRaw[sel].end - segsRaw[sel].start)/(segsRaw[sel].speed||1)) : fmtMs(shotDur),
            videoDurLabel: sel != null && segsRaw[sel] ? fmtMs(segsRaw[sel].end - segsRaw[sel].start) : (dur ? fmtMs(dur) : '…'),
            selNote: sel != null && segsRaw[sel] ? ' (section ' + (sel+1) + ')' : '',
            used: dur ? segsRaw.filter((sg, k) => !sg.full && k !== sel && sg.end > v0 + 0.001 && sg.start < v1 - 0.001).map(sg => { const a = Math.max(sg.start, v0), b = Math.min(sg.end, v1); return `position:absolute;top:0;height:54px;left:${vpc(a)};width:${(b - a) / VL * 100}%;background:rgba(14,11,18,.62);border-left:1px solid #3DFFB088;border-right:1px solid #3DFFB088;pointer-events:none;z-index:4;`; }) : [],
            pendStyle: pend && dur ? `position:absolute;top:0;height:54px;left:${vpc(pend.a)};width:${(pend.b-pend.a)/VL*100}%;background:${pend.chop?'rgba(255,51,102,.3)':'rgba(255,255,255,.28)'};border:1px solid ${pend.chop?'#FF3366':'#fff'};z-index:6;` : '',
            frameOn: !!frame,
            frameStyle: frame && dur ? `position:absolute;top:0;height:54px;left:${vpc(frame.start)};width:${(frame.dur||0)/VL*100}%;background:rgba(110,139,255,.22);border:2px solid #6E8BFF;cursor:grab;z-index:7;touch-action:none;` : '',
            stripW: ([1,2.5,6,12][(((this.state.p3zoom||{})[s.id] || 1)) - 1] * 100) + '%',
            // marks per zoom level: 1×=100ms · 2×=50ms · 3×=20ms · 4×=10ms
            rulerStyle: dur ? (() => { const mi = [0.1,0.05,0.02,0.01][(((this.state.p3zoom||{})[s.id] || 1)) - 1]; return `position:relative;height:18px;border-top:1px solid var(--line);background-image:linear-gradient(to right,rgba(255,255,255,.45) 1px,transparent 1px);background-size:${mi/VL*100}% 6px;background-repeat:repeat-x;background-position:${(-(v0 % mi)) / VL * 100}% 0;`; })() : '',
            secLabels: dur ? (() => { const out = []; for(let t = Math.ceil(v0 + 0.0001); t <= v1 && out.length < 120; t++) out.push({ t: t + 's', style: `position:absolute;bottom:3px;left:${vpc(t)};transform:translateX(3px);font-size:8px;color:var(--soft);font-family:'JetBrains Mono';pointer-events:none;border-left:1px solid rgba(255,255,255,.75);padding-left:2px;height:12px;` }); return out; })() : [],
            segScroll: segsRaw.length > 3,
            origStyle: `position:relative;flex:none;border-radius:7px;padding:2px;border:2px solid ${sel == null ? 'var(--accent,#FF4FA3)' : 'transparent'};`,
            origBg: `width:${split==='up'?280:74}px;height:${split==='up'?158:42}px;border-radius:6px;display:block;cursor:pointer;background-color:#000;background-size:cover;background-position:center;box-shadow:inset 0 0 0 2px #3DFFB0;`,
            origThKey: s.id + '|0', origLabel: 'Original · ' + (dur ? fmtMs(dur) : '…'),
            segs: segsRaw.map((sg, i) => ({
              i, isSel: sel === i,
              thumb: thumbs.length && dur ? thumbs[Math.min(thumbs.length-1, Math.floor(sg.start/dur*thumbs.length))] : '',
              durLabel: fmtMs((sg.end - sg.start)/(sg.speed||1)), num: String(i + 1), isFull: !!sg.full, notFull: !sg.full, on: !sg.off, canMove: !sg.full,
              lockTick: !!sg.off && this._p3seq(s.id).blank <= 0.02,
              wrapStyle: `position:relative;flex:none;width:92px;box-sizing:border-box;border-radius:7px;padding:2px;border:2px solid ${sel===i?'var(--accent,#FF4FA3)':'transparent'};opacity:${sg.off ? .55 : 1};`,
              // sections enlarge when the lower pane takes the full card (▲)
              imgStyle: `width:${split==='up'?280:74}px;height:${split==='up'?158:42}px;object-fit:cover;border-radius:6px;display:block;cursor:pointer;`,
              thKey: s.id + '|' + (thumbs.length && dur ? Math.min(thumbs.length-1, Math.floor(sg.start/dur*thumbs.length)) : -1),
              bgStyle: `width:84px;height:47px;border-radius:6px;display:block;cursor:pointer;background-color:#000;background-size:cover;background-position:center;`,
            })),
            barStyle: `position:absolute;top:0;bottom:0;left:0;width:${Math.min(100, shotDur > 0 ? eff/shotDur*100 : 0)}%;background:#3DFFB0;`,
            barLabel: fmtMs(eff) + ' sectioned',
            ...(() => { const q = this._p3seq(s.id), T = q.total, pc = (x) => (x / T * 100) + '%';
              const HND = 'position:absolute;top:0;bottom:0;width:9px;cursor:ew-resize;background:#fff;opacity:.9;z-index:4;touch-action:none;';
              return { seqOn: true, seqOff: false,
                seqNote: q.blank ? '' : q.over ? 'over by ' + fmtMs(q.over) + ' — the end of the last clip hangs off and won’t play' : '✓ the clips fill the Shot Duration exactly — press the big ✓',
                seqNoteStyle: 'font-weight:700;color:' + (q.blank ? '#FFB020' : q.over ? '#FF5C7A' : '#3DFFB0') + ';',
                seqHint: q.blank ? (q.fill.length ? 'click the black block to put its length in the Frame box · drag a clip’s white edge into it to slow that clip down · drag the block (or ‹ ›) to move it' : 'click the black block to put the Shot Duration in the Frame box, then take clips — or check clips in the list above') : q.over ? 'drag any clip’s white edge into itself to speed it up until the row fits — or uncheck a clip' : '',
                seqEndStyle: q.over ? 'position:absolute;top:0;bottom:0;left:' + pc(q.shotDur) + ';right:0;background:repeating-linear-gradient(45deg,rgba(255,51,102,.35),rgba(255,51,102,.35) 5px,rgba(14,11,18,.6) 5px,rgba(14,11,18,.6) 10px);border-left:2px solid #FF3366;pointer-events:none;z-index:3;' : 'display:none;',
                seqItems: q.items.map((it, k) => { const prev = q.items[k - 1], next = q.items[k + 1], isC = it.type === 'clip';
                  const base = 'position:absolute;top:2px;bottom:2px;box-sizing:border-box;left:' + pc(it.a) + ';width:' + pc(it.d) + ';border-radius:5px;overflow:hidden;';
                  return isC ? { isClip: true, isBlank: false, i: it.i, key: 'c' + it.i,
                      thKey: s.id + '|' + (thumbs.length && dur ? Math.min(thumbs.length - 1, Math.floor(it.sg.start / dur * thumbs.length)) : -1),
                      label: (it.i + 1) + ' · ' + fmtMs(it.d) + (Math.abs((it.sg.speed || 1) - 1) > 0.005 ? ' · ' + (it.sg.speed || 1).toFixed(2) + '×' : ''),
                      style: base + 'cursor:pointer;background:#000;border:2px solid ' + (sel === it.i ? '#3DFFB0' : '#3DFFB055') + ';' + (sel === it.i ? 'box-shadow:inset 0 0 0 100px rgba(61,255,176,.38);' : ''),
                      lHandle: !!(q.over || (q.blank && prev && prev.type === 'blank')), rHandle: !!(q.over || (q.blank && next && next.type === 'blank')),
                      lStyle: HND + 'left:0;border-radius:3px 0 0 3px;', rStyle: HND + 'right:0;border-radius:0 3px 3px 0;' }
                    : { isClip: false, isBlank: true, i: -1, key: 'blank', label: 'blank · ' + fmtMs(it.d), canL: q.bi > 0, canR: q.bi < q.fill.length,
                      style: base + 'cursor:grab;touch-action:none;background:#000;border:2px dashed #FFB020;display:flex;align-items:center;justify-content:center;gap:5px;color:#FFB020;font-family:\'JetBrains Mono\';font-size:9.5px;white-space:nowrap;' }; }) }; })(),
          };
        });
        return { phase3Rows: rows, noCutRows: rows.length === 0 && this.state.view === 'cut' };
      })(),
      phase2Rows: this.filteredSections().map((s) => {
        const meta = KIND_META[s.kind] || KIND_META['Lyrical'];
        const res = this.state.densRes[s.id], busy = this.state.densBusy[s.id];
        const dm = densityMaps();
        const dc = res ? dm.color(res.rating) : '#FFC24D';
        const refs = s.refs || [], ri = (this.state.refIdx||{})[s.id] || 0;
        const refUrls = (this._refUrls && this._refUrls[s.id]) || [];
        const autoBusy = (this.state.autoBusy||{})[s.id];
        const prompt = (this.state.rowPrompts||{})[s.id] || '';
        const tl = (this.state.rowTimelines||{})[s.id] || [];
        return {
          id: s.id, num: numOf(s.id), kind: s.kind, color: s.locked ? '#3DFFB0' : meta.color,
          laneLabel: (s.lane||'top') === 'bottom' ? 'Special' : 'Lyrical',
          hasTitle: !!(s.title||'').trim(), title: s.title || '',
          timeLabel: fmtClock(s.start) + ' – ' + fmtClock(s.end), durLabel: fmtDur(s.end - s.start),
          hasLyrics: !!(s.lyrics||'').trim(), lyrics: s.lyrics || '',
          hasCarryNotes: !!(s.moodNotes||'').trim(), carryNotes: s.moodNotes || '',
          camNotes: s.camNotes || '', pSubject: s.pSubject || '', pStyle: s.pStyle || '',
          playLabel: this.state.activePlayId === s.id ? '⏸ Pause' : '▶ Play',
          imgH: Math.round(Math.max(130, Math.min(340, (s.end - s.start) * 22))),
          // col 2 · reference stills
          hasRefs: refs.length > 0, noRefs: refs.length === 0, multiRefs: refs.length > 1, canAddRef: refs.length < 3,
          refUrl: refUrls[ri] || '', refBg: refUrls[ri] ? 'url("' + refUrls[ri] + '")' : 'none', refPos: (ri+1) + ' / ' + refs.length,
          // col 3 · density + prompt
          analyzed: !!res, analyzeLabel: busy ? 'Analyzing…' : (res ? '↻ Re-analyze' : '⚡ Analyze'),
          rms: res ? res.rms : '', zcr: res ? res.zcr : '', cent: res ? res.cent : '', shotType: res ? this._shotType(res.cent, res.rms, res.zcr) : '',
          densRating: res ? res.rating : '', densBand: res ? res.band : '', recs: res ? res.recs : [],
          densStyle: res ? `flex:none;display:inline-flex;align-items:center;gap:4px;background:${dc}22;border:1px solid ${dc}66;color:${dc};border-radius:6px;padding:2px 8px;font-family:'JetBrains Mono';font-size:11px;font-weight:700;` : '',
          autoPromptLabel: autoBusy ? '✦ Generating…' : (prompt ? '↻ Regenerate prompt' : '✦ Auto-prompt'),
          p2title: ((this.state.p2mode||{})[s.id] === 'auto') ? 'Auto-Prompt' : 'Build Prompt Manually',
          p2titleColor: ((this.state.p2mode||{})[s.id] === 'auto') ? '#B77DFF' : 'var(--dim)',
          isManual: (this.state.p2mode||{})[s.id] !== 'auto', isAuto: (this.state.p2mode||{})[s.id] === 'auto',
          vfLabel: autoBusy ? '👁 Analyzing…' : '👁 Visual fill',
          manBtnStyle: `cursor:pointer;border-radius:6px;padding:5px 10px;font-size:11px;font-weight:700;${(this.state.p2mode||{})[s.id] !== 'auto' ? 'background:linear-gradient(180deg,#FFFFFF,var(--accent,#FF4FA3) 55%,color-mix(in srgb,var(--accent,#FF4FA3) 80%,#000));color:#130F17;box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(0,0,0,.22),0 3px 10px rgba(0,0,0,.55),0 0 16px rgba(255,244,247,.22);border:1px solid var(--accent,#FF4FA3);' : 'background:var(--panel2);color:var(--soft);border:1px solid var(--line);'}`,
          autoBtnStyle: `cursor:pointer;border-radius:6px;padding:5px 10px;font-size:11px;font-weight:700;${(this.state.p2mode||{})[s.id] === 'auto' ? 'background:#B77DFF;color:#130F17;border:1px solid #B77DFF;' : 'background:rgba(183,125,255,.14);color:#B77DFF;border:1px solid #B77DFF66;'}`,
          pGenre: s.pGenre || '', pMood: s.pMood || '', pCriteria: s.pCriteria || '',
          fill1Label: (this.state.p2fill || {})[s.id + ':1'] ? '◌ Filling…' : ((s.refs || []).length ? '✦ Auto subject & style from the still' : '✦ Auto subject & style'),
          fill2Label: (this.state.p2fill || {})[s.id + ':2'] ? '◌ Filling…' : '✦ Auto-fill song details',
          step2Style: ((s.pSubject||'').trim() || (s.pStyle||'').trim()) ? 'cursor:pointer;background:var(--panel2);border:1px solid var(--line);color:var(--txt);border-radius:7px;padding:7px 11px;font-size:12px;font-weight:700;margin-top:2px;' : 'cursor:not-allowed;background:var(--panel2);border:1px solid var(--line);color:var(--dim);border-radius:7px;padding:7px 11px;font-size:12px;font-weight:700;margin-top:2px;opacity:.55;',
          step3Style: ((s.pGenre||'').trim() || (s.pMood||'').trim()) ? 'cursor:pointer;background:linear-gradient(180deg,#FFFFFF,var(--accent,#FF4FA3) 55%,color-mix(in srgb,var(--accent,#FF4FA3) 80%,#000));color:#130F17;box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(0,0,0,.22),0 3px 10px rgba(0,0,0,.55),0 0 16px rgba(255,244,247,.22);border:none;border-radius:7px;padding:7px 11px;font-size:12px;font-weight:700;margin-top:2px;' : 'cursor:not-allowed;background:var(--panel2);border:1px solid var(--line);color:var(--dim);border-radius:7px;padding:7px 11px;font-size:12px;font-weight:700;margin-top:2px;opacity:.55;',
          manualPlaceholder: '-subject: \n-style: \n-genre/instrumentation: \n-context/mood: \n-shot type: \n-camera movement: \n-framing: \n-blocking: \n-lens: \n-lighting: \n-action: ',
          refineNote: ((this.state.densRefine||{})[s.id] || 0) > 0 ? ' · refined ×' + (this.state.densRefine[s.id]) : '',
          remainingCriteria: (() => { const left = []; if(!(s.pSubject||'').trim()) left.push('subject'); if(!(s.pStyle||'').trim()) left.push('style'); return left.length ? left.join(' · ') : 'all filled ✓'; })(),
          hasPrompt: !!prompt, promptOut: prompt, copyLabel: (this.state.rowCopied||{})[s.id] ? '✓ Copied' : 'Copy',
          tlLabel: (this.state.rowTLBusy||{})[s.id] ? 'Building…' : '✦ Timeline', hasRowTL: tl.length > 0, timeline: tl,
          // col 4 · resulting video
          hasVideo: !!s.clipFile && s.clipKind === 'video', noVideo: !(s.clipFile && s.clipKind === 'video'), clipFile: s.clipFile || '',
          p2vidTop: 4,
          clipUrl: (this._clipUrls && this._clipUrls[s.id]) || '',
          hasClip: !!(this._clipUrls && this._clipUrls[s.id]),
          lyricsInPrompt: !!s.lyricsInPrompt,
          ...this._mouthVals(s),
          p2vidSym: (this.state.p2vid||{})[s.id] ? '⏸' : '▶',
          enhanceOpen: !!(this.state.enhanceOpen||{})[s.id],
        };
      }),
      // shots (legacy phase-2 views, dormant)
      shotGroups, shotTypeList: SHOT_TYPES, moveList: MOVES, durationPresets: DURATION_PRESETS.map(v => ({ v: String(v), label: fmtMs(v) })),
      printCards, printCardCount: printCards.length, printBrackets, ...printInfo,
      onAddShot: this.onAddShot, onAiShots: this.onAiShots, onShotField: this.onShotField, onShotDurationPreset: this.onShotDurationPreset, onDeleteShot: this.onDeleteShot, onCycleStatus: this.onCycleStatus,
      onStatusFilter: this.onStatusFilter,
      filterOptions: [['all','All'],['Planned','Planned'],['Shot','Shot'],['Edited','Edited']].map(([id,label]) => ({ id, label,
        style: `cursor:pointer;background:${filter===id? 'linear-gradient(180deg,#FFFFFF,' + acc + ' 55%,color-mix(in srgb,' + acc + ' 80%,#000))' : 'var(--panel2)'};${filter===id? 'box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 0 -1px 0 rgba(0,0,0,.22),0 3px 10px rgba(0,0,0,.55),0 0 16px rgba(255,244,247,.22);' : ''}color:${filter===id?'#130F17':'var(--dim)'};border:1px solid ${filter===id?acc:'var(--line)'};border-radius:8px;padding:7px 13px;font-size:12px;font-weight:600;` })),
      noShots: allShots.length===0, storyItems,
      callDate: p.callsheet.date, callTime: p.callsheet.callTime, callCrew: p.callsheet.crew, onCall: this.onCall, scheduleGroups,
      moodSections,
      printSubtitle: [p.meta.song, p.meta.artist].filter(Boolean).join(' — ') + (dur?('  ·  '+fmt(dur)+(p.bpm?('  ·  '+p.bpm+' BPM'):'')):''),
      hasTreatment: false, // treatment is Phase 2 — excluded from the Phase 1 report
    };
  }
}
