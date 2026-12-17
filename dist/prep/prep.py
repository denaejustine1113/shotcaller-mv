#!/usr/bin/env python3
"""ShotCaller MV audio prep: stems, word timing and beat grid for one song.

The browser app can't run the ML models, so this script does the heavy audio work
and hands the app one file it already knows how to load.

    # one song, offline  ->  out/<song>/prep.json (+ stems/, words.json, grid.json)
    python tools/prep/prep.py run song.wav --lyrics lyrics.txt

    # or keep it running and use the app's "Stems + word timing" button
    python tools/prep/prep.py serve

Pipeline (each step can be skipped):
  1. stems   audio-separator: Demucs htdemucs -> drums / bass / other / vocals,
             then lead vs backing vocals (karaoke model) and de-reverb of the lead
             -> stems/vocals_dry.wav
  2. words   stable-ts (Whisper). With a lyric sheet it ALIGNS your words to the
             dry vocal (it never rewrites them); without one it transcribes.
             Every word keeps a 0-1 confidence score so the app can flag shaky ones.
  3. grid    BPM, beats, downbeats (Beat 1 = first downbeat, after any pickup) and the
             time signature from beat_this on the full mix (MIT, CPU), counted bar by
             bar into meter segments; also grid.beats (Sonic Visualiser). Falls back to
             allin1 (adds verse/chorus sections) or librosa on the drum stem.
"""
import argparse
import email.parser
import email.policy
import json
import os
import re
import shutil
import sys
import tempfile
import time
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

DEFAULT_OUT = Path.home() / 'shotcaller-prep'
MODEL_DIR = Path(os.environ.get('SHOTCALLER_MODELS', Path.home() / '.cache' / 'shotcaller-prep' / 'models'))

# audio-separator model files (downloaded on first use, cached by audio-separator)
STEM_MODEL = 'htdemucs.yaml'                                   # drums / bass / other / vocals (fast)
STEM_MODEL_BEST = 'htdemucs_ft.yaml'                           # fine-tuned, ~4x slower (--quality best)
VOCAL_MODEL = 'model_bs_roformer_ep_317_sdr_12.9755.ckpt'      # cleaner vocal (--quality best)
KARAOKE_MODEL = 'UVR_MDXNET_KARA_2.onnx'                       # lead vs backing vocals
DEREVERB_MODEL = 'UVR-DeEcho-DeReverb.pth'                     # strips reverb / echo from the lead

SECTION_HEADER_RE = re.compile(
    r'^\s*(\[.*\]|\(.*\)|\{.*\}|'
    r'(intro|outro|verse|pre[\s-]?chorus|chorus|post[\s-]?chorus|hook|refrain|bridge|breakdown|'
    r'interlude|instrumental|drop|tag|ad[\s-]?libs?)\b[^a-z]*:?)\s*$', re.I)


def log(*a):
    print('[prep]', *a, file=sys.stderr, flush=True)


# ---------------------------------------------------------------- lyrics

def sung_lines(text):
    """Lyric sheet -> the lines that are actually sung (section headers removed)."""
    out = []
    for raw in (text or '').splitlines():
        line = raw.strip()
        if not line or SECTION_HEADER_RE.match(line):
            continue
        out.append(line)
    return out


# ---------------------------------------------------------------- 1. stems

def _pick(files, outdir, tag):
    """Find the output file whose name carries '(tag)', case-insensitive."""
    tag = '(' + tag.lower() + ')'
    for f in files:
        p = Path(f)
        if not p.is_absolute():
            p = Path(outdir) / p
        if tag in p.name.lower():
            return p
    return None


def _run_model(model, src, outdir, fmt='WAV'):
    from audio_separator.separator import Separator
    MODEL_DIR.mkdir(parents=True, exist_ok=True)   # keep downloads (audio-separator's default is /tmp)
    sep = Separator(output_dir=str(outdir), output_format=fmt, model_file_dir=str(MODEL_DIR), log_level=30)
    sep.load_model(model_filename=model)
    return sep.separate(str(src))


def separate(audio, outdir, quality='fast', dry=True):
    """Returns {name: path} for drums, bass, other, vocals, and (if dry) vocals_lead,
    vocals_backing, vocals_dry."""
    outdir = Path(outdir)
    stems_dir = outdir / 'stems'
    work = outdir / '_work'
    stems_dir.mkdir(parents=True, exist_ok=True)
    work.mkdir(parents=True, exist_ok=True)
    stems = {}

    model = STEM_MODEL_BEST if quality == 'best' else STEM_MODEL
    log('stems: splitting drums / bass / other / vocals with', model)
    files = _run_model(model, audio, work)
    for name, tag in (('drums', 'Drums'), ('bass', 'Bass'), ('other', 'Other'), ('vocals', 'Vocals')):
        p = _pick(files, work, tag)
        if p:
            stems[name] = shutil.move(str(p), stems_dir / (name + '.wav'))

    if quality == 'best':
        log('stems: cleaner vocal with', VOCAL_MODEL)
        files = _run_model(VOCAL_MODEL, audio, work)
        p = _pick(files, work, 'Vocals')
        if p:
            stems['vocals'] = shutil.move(str(p), stems_dir / 'vocals.wav')

    if dry and stems.get('vocals'):
        log('stems: lead vs backing vocals with', KARAOKE_MODEL)
        files = _run_model(KARAOKE_MODEL, stems['vocals'], work)
        lead = _pick(files, work, 'Vocals')
        backing = _pick(files, work, 'Instrumental')
        if lead:
            stems['vocals_lead'] = shutil.move(str(lead), stems_dir / 'vocals_lead.wav')
        if backing:
            stems['vocals_backing'] = shutil.move(str(backing), stems_dir / 'vocals_backing.wav')
        if stems.get('vocals_lead'):
            log('stems: removing reverb from the lead with', DEREVERB_MODEL)
            files = _run_model(DEREVERB_MODEL, stems['vocals_lead'], work)
            p = _pick(files, work, 'No Echo') or _pick(files, work, 'No Reverb') or _pick(files, work, 'noreverb')
            if p:
                stems['vocals_dry'] = shutil.move(str(p), stems_dir / 'vocals_dry.wav')

    shutil.rmtree(work, ignore_errors=True)
    return {k: str(v) for k, v in stems.items()}


# ---------------------------------------------------------------- 2. words

_MODELS = {}


def _whisper(name, device):
    key = (name, device)
    if key not in _MODELS:
        import stable_whisper
        log('words: loading Whisper', name, 'on', device)
        _MODELS[key] = stable_whisper.load_model(name, device=device)
    return _MODELS[key]


def _default_model(device):
    # alignment needs far less model than transcription; small is the CPU sweet spot
    return 'large-v3' if device == 'cuda' else 'small'


def _device(pref):
    if pref != 'auto':
        return pref
    # No silent fallback: a torch that fails to load here used to be swallowed, and the next
    # import (audio-separator, whisper) then said only "can only be initialized once per
    # process", hiding the real cause. Fail with the real error instead.
    try:
        import torch
    except Exception as e:
        raise RuntimeError('PyTorch did not load in this python: %r. Fix that first '
                           '(on Windows: install the Microsoft Visual C++ Redistributable, '
                           'open a NEW PowerShell, activate the venv, restart prep.py serve).' % (e,)) from e
    return 'cuda' if torch.cuda.is_available() else 'cpu'


def _torch_in_process():
    """Import torch once, in THIS process, at start-up. The fresh-python checks in _preflight
    can pass while this process still fails, and a half-loaded torch can't be retried in the
    same process, so the service would then keep returning that error until restarted."""
    try:
        import torch  # noqa: F401
        return None
    except Exception as e:
        return repr(e)


def words_from_result(d):
    words = []
    for seg in d.get('segments', []):
        for w in seg.get('words') or []:
            text = (w.get('word') or '').strip()
            if not text:
                continue
            words.append({
                'word': text,
                'start': round(float(w['start']), 3),
                'end': round(float(w['end']), 3),
                'score': None if w.get('probability') is None else round(float(w['probability']), 3),
            })
    return words


def align_words(vocal, lyrics_text, model='auto', device='auto', language=None):
    """Align the given lyrics to the vocal; transcribe when there are no lyrics."""
    device = _device(device)
    if model == 'auto':
        model = _default_model(device)
    m = _whisper(model, device)
    lines = sung_lines(lyrics_text)
    if lines:
        log('words: aligning', sum(len(l.split()) for l in lines), 'lyric words to', Path(vocal).name)
        res = m.align(str(vocal), '\n'.join(lines), language=language or 'en', original_split=True)
        mode = 'align'
    else:
        log('words: no lyrics given, transcribing', Path(vocal).name)
        res = m.transcribe(str(vocal), language=language, word_timestamps=True)
        mode = 'transcribe'
    d = res.to_dict() if hasattr(res, 'to_dict') else res
    words = words_from_result(d)
    return {
        'words': words,
        'meta': {'model': 'whisper-' + model, 'mode': mode, 'source': Path(vocal).name,
                 'tool': 'stable-ts', 'device': device},
    }


# ---------------------------------------------------------------- 3. grid

def canonical_grid(beats, downs, duration=None, meter=None):
    """Time signature spec (Denae 2026-12-15) §4: beats with bar_index / beat_in_bar, meter
    segments from downbeat-to-downbeat counting, pickup before the first downbeat, global
    BPM = 60 / median inter-beat interval, constant vs variable tempo."""
    import statistics
    beats = sorted(float(b) for b in beats)
    downs = sorted(float(d) for d in downs)
    if len(beats) < 2:
        return {'global_bpm': None, 'tempo_mode': 'constant', 'primary_time_signature': '%d/4' % (meter or 4),
                'pickup_offset_seconds': 0.0, 'meter_segments': [], 'beats_detail': []}
    ibis = [b - a for a, b in zip(beats, beats[1:])]
    med = statistics.median(ibis)
    cv = statistics.pstdev(ibis) / med if med else 0
    # beat number inside its bar: count from the latest downbeat at or before it
    detail, di, bar, n_in = [], -1, -1, 0
    tol = med * 0.25
    for b in beats:
        while di + 1 < len(downs) and downs[di + 1] <= b + tol:
            di += 1; bar += 1; n_in = 0
        n_in += 1
        is_down = di >= 0 and abs(b - downs[di]) <= tol and n_in == 1
        detail.append({'time': round(b, 3), 'bar_index': max(bar, 0) if di >= 0 else -1,
                       'beat_in_bar': n_in if di >= 0 else None, 'type': 'downbeat' if is_down else 'beat'})
    # beats per bar = beats between consecutive downbeats; run-length → meter segments
    counts = []
    for a, b in zip(downs, downs[1:]):
        counts.append(sum(1 for t in beats if a - tol <= t < b - tol))
    if meter:
        counts = [meter] * len(counts)
    segs = []
    for i, c in enumerate(counts):
        if c < 1:
            continue
        if segs and segs[-1]['numerator'] == c and segs[-1]['end_bar'] == i:
            segs[-1]['end_bar'] = i + 1; segs[-1]['end_time'] = round(downs[i + 1], 3)
        else:
            segs.append({'start_time': round(downs[i], 3), 'end_time': round(downs[i + 1], 3), 'start_bar': i,
                         'end_bar': i + 1, 'numerator': c, 'denominator': 4, 'sub_beat_grouping': None})
    # short glitches (a bar or two of a different count) fold into their neighbours
    segs = [g for g in segs if g['end_bar'] - g['start_bar'] >= 2] or segs
    bars_of = {}
    for g in segs:
        bars_of[g['numerator']] = bars_of.get(g['numerator'], 0) + g['end_bar'] - g['start_bar']
    mode = max(bars_of, key=bars_of.get) if bars_of else (meter or 4)
    # pickup beats count back from the first bar: 2 pickups before a 4/4 bar are beats 3, 4
    pk = [d for d in detail if d['beat_in_bar'] is None]
    for i, d in enumerate(pk):
        d['beat_in_bar'] = max(1, mode - (len(pk) - i) + 1)
    return {
        'global_bpm': round(60.0 / med, 2),
        'tempo_mode': 'variable' if cv > 0.03 else 'constant',
        'primary_time_signature': '%d/4' % mode,
        'pickup_offset_seconds': round(downs[0], 3) if downs else 0.0,
        'pickup_beats': sum(1 for t in beats if downs and t < downs[0] - tol),
        'meter_segments': segs,
        'beats_detail': detail,
        'duration_seconds': round(float(duration), 3) if duration else None,
    }


def write_beats_tsv(grid, path):
    """Standard .beats file (time <tab> beat number, 1 = downbeat) for Sonic Visualiser."""
    lines = ['%.3f\t%d' % (b['time'], b['beat_in_bar'] or 0) for b in grid.get('beats_detail', []) if b['beat_in_bar']]
    Path(path).write_text('\n'.join(lines) + ('\n' if lines else ''))


def beat_grid(audio, meter=None, drums=None, grid_model='final0'):
    """Beats + downbeats. beat_this (MIT, CPU) on the full mix first; then allin1; then
    librosa on the drum stem. meter=None lets the downbeats decide beats per bar."""
    try:
        from beat_this.inference import File2Beats
        log('grid: beat_this (%s, CPU) on' % grid_model, Path(audio).name)
        beats, downs = File2Beats(checkpoint_path=grid_model, device='cpu', dbn=False)(str(audio))
        beats = [round(float(b), 3) for b in beats]
        downs = [round(float(d), 3) for d in downs]
        if len(beats) >= 8 and downs:
            c = canonical_grid(beats, downs, meter=meter)
            return {
                'bpm': c['global_bpm'], 'beats': beats, 'downbeats': downs,
                'beat_offset': downs[0], 'time_sig': c['primary_time_signature'],
                'sections': [], 'tool': 'beat_this-' + grid_model, 'engine_used': 'beat_this', **c,
            }
        log('grid: beat_this found too few beats, falling back')
    except ImportError:
        pass
    meter = meter or 4
    audio = drums or audio
    try:
        import allin1  # optional: beats + downbeats + sections in one model
        log('grid: allin1 on', Path(audio).name)
        r = allin1.analyze(str(audio))
        beats = [round(float(b), 3) for b in r.beats]
        downs = [round(float(b), 3) for b in r.downbeats]
        return {
            'bpm': round(float(r.bpm), 2), 'beats': beats, 'downbeats': downs,
            'beat_offset': downs[0] if downs else (beats[0] if beats else 0.0),
            'time_sig': '%d/4' % meter,
            'sections': [{'label': s.label, 'start': round(float(s.start), 3), 'end': round(float(s.end), 3)}
                         for s in r.segments],
            'tool': 'allin1', 'engine_used': 'allin1', **canonical_grid(beats, downs, meter=meter),
        }
    except ImportError:
        pass

    import numpy as np
    import librosa
    log('grid: librosa on', Path(audio).name)
    y, sr = librosa.load(str(audio), sr=22050, mono=True)
    onset = librosa.onset.onset_strength(y=y, sr=sr)
    _, beat_frames = librosa.beat.beat_track(onset_envelope=onset, sr=sr)
    beats = librosa.frames_to_time(beat_frames, sr=sr)
    if len(beats) < 2:
        return {'bpm': None, 'beats': [], 'downbeats': [], 'beat_offset': 0.0,
                'time_sig': '%d/4' % meter, 'sections': [], 'tool': 'librosa'}
    # tempo = slope of a straight line through the beat times (steadier than the
    # median gap, which is quantised to the analysis hop)
    period = float(np.polyfit(np.arange(len(beats)), beats, 1)[0])
    bpm = 60.0 / period
    # downbeat phase: the beat position in the bar with the strongest low-end hits
    lo = librosa.onset.onset_strength(y=y, sr=sr, fmax=200, n_mels=32)
    strength = lo[np.clip(beat_frames, 0, len(lo) - 1)]
    phase = int(np.argmax([strength[p::meter].mean() for p in range(meter)]))
    downs = list(beats[phase::meter])
    # the tracker often locks on a few beats late: walk Beat 1 back by whole bars
    # while there is still music there
    onsets = librosa.onset.onset_detect(onset_envelope=onset, sr=sr, units='time')
    first_sound = float(onsets[0]) if len(onsets) else float(beats[0])
    bar = period * meter
    while downs and downs[0] - bar >= first_sound - period / 2:
        downs.insert(0, downs[0] - bar)
    return {
        'bpm': round(bpm, 2),
        'beats': [round(float(b), 3) for b in beats],
        'downbeats': [round(float(b), 3) for b in downs],
        'beat_offset': round(float(downs[0]), 3),
        'time_sig': '%d/4' % meter,
        'sections': [],
        'tool': 'librosa', 'engine_used': 'librosa',
        **canonical_grid([float(b) for b in beats], [float(d) for d in downs], meter=meter),
    }


# ---------------------------------------------------------------- the whole run

def run(audio, lyrics_text='', out=None, stems=True, dry=True, quality='fast',
        model='auto', device='auto', language=None, words=True, grid=True, meter=None, grid_model='final0'):
    audio = Path(audio)
    out = Path(out) if out else DEFAULT_OUT / audio.stem
    out.mkdir(parents=True, exist_ok=True)
    t0 = time.time()
    if stems:
        st = separate(audio, out, quality=quality, dry=dry)
    else:   # re-use stems from an earlier run in this folder (e.g. the second, lyric-aligned pass)
        st = {f.stem: str(f) for f in sorted((out / 'stems').glob('*.wav'))} if (out / 'stems').is_dir() else {}
    bundle = {'version': 1, 'song': audio.name, 'stems': st}

    if words:
        vocal = st.get('vocals_dry') or st.get('vocals_lead') or st.get('vocals') or str(audio)
        wd = align_words(vocal, lyrics_text, model=model, device=device, language=language)
        bundle.update(wd)
        if lyrics_text.strip():
            bundle['formatted_text'] = lyrics_text.strip()
        (out / 'words.json').write_text(json.dumps(wd, indent=1))
        shaky = sum(1 for w in wd['words'] if w['score'] is not None and w['score'] < 0.5)
        log('words: %d timed, %d shaky (score < 0.5)' % (len(wd['words']), shaky))

    if grid:
        g = beat_grid(audio, meter=meter, drums=st.get('drums'), grid_model=grid_model)
        bundle['grid'] = g
        (out / 'grid.json').write_text(json.dumps(g, indent=1))
        write_beats_tsv(g, out / 'grid.beats')
        log('grid: %s BPM, %s, Beat 1 at %.3fs (%s)' % (g['bpm'], g['time_sig'], g['beat_offset'], g.get('engine_used')))

    (out / 'prep.json').write_text(json.dumps(bundle, indent=1))
    log('done in %.0fs ->' % (time.time() - t0), out / 'prep.json')
    return bundle


# ---------------------------------------------------------------- local service for the app

def _multipart(headers, body):
    msg = email.parser.BytesParser(policy=email.policy.HTTP).parsebytes(
        b'Content-Type: ' + headers['Content-Type'].encode() + b'\r\n\r\n' + body)
    fields, files = {}, {}
    for part in msg.iter_parts():
        name = part.get_param('name', header='content-disposition')
        fname = part.get_filename()
        data = part.get_payload(decode=True) or b''
        if fname:
            files[name] = (fname, data)
        else:
            fields[name] = data.decode('utf-8', 'replace')
    return fields, files


TORCH_CPU = 'https://download.pytorch.org/whl/cpu'
# (import name, pip args, what it does). Order matters: the CPU torch set goes in first so
# nothing later pulls a mismatched torch / torchvision from the normal package index.
DEPS = [
    ('numpy', ['numpy'], 'arrays'),
    ('torch', ['--index-url', TORCH_CPU, 'torch', 'torchvision', 'torchaudio'], 'PyTorch, CPU build'),
    ('torchvision', ['--index-url', TORCH_CPU, 'torch', 'torchvision', 'torchaudio'], 'PyTorch, CPU build'),
    ('torchaudio', ['--index-url', TORCH_CPU, 'torch', 'torchvision', 'torchaudio'], 'PyTorch, CPU build'),
    ('soundfile', ['soundfile'], 'reading audio'),
    ('audioread', ['audioread'], 'reading audio'),
    ('librosa', ['librosa>=0.10'], 'audio analysis'),
    ('audio_separator.separator', ['audio-separator[cpu]>=0.49'], 'stems'),
    ('stable_whisper', ['stable-ts>=2.19'], 'word timing'),
    ('beat_this.inference', ['beat-this>=1.1'], 'beat grid'),
]
DLL_HINT = ('Windows: install the Microsoft Visual C++ runtime, then close and reopen PowerShell:\n'
            '    winget install Microsoft.VCRedist.2015+.x64')


def _import_check(mod):
    """Import in a FRESH python so one half-loaded torch can't poison the next check.
    Returns None when it imports, else the last lines of the error."""
    import subprocess
    r = subprocess.run([sys.executable, '-c', 'import %s' % mod], capture_output=True, text=True)
    if r.returncode == 0:
        return None
    lines = [l for l in (r.stderr or r.stdout or '').strip().splitlines() if l.strip()]
    return '\n'.join(lines[-6:]) or 'exit code %d' % r.returncode


def setup():
    """Install everything prep needs into THIS python, one library at a time, in a working
    order, then check each import. A failure in one library no longer stops the rest."""
    import subprocess
    pip = [sys.executable, '-m', 'pip', 'install']
    log('python %s at %s' % (sys.version.split()[0], sys.executable))
    subprocess.run(pip + ['--upgrade', 'pip', 'wheel', 'setuptools'])
    done = set()
    for mod, args, what in DEPS:
        if _import_check(mod) is None:
            log('ok      %-28s (%s)' % (mod, what))
            continue
        key = ' '.join(args)
        if key not in done:
            done.add(key)
            log('install %-28s (%s) ...' % (mod, what))
            subprocess.run(pip + args)
        if _import_check(mod) is None:
            log('ok      %-28s (%s)' % (mod, what))
    # a later library can still drag in a different torch: make sure the CPU set loads together
    if _import_check('torch, torchvision, torchaudio'):
        log('fixing the torch set (CPU build, matching versions) ...')
        subprocess.run(pip + ['--force-reinstall', '--no-deps', '--index-url', TORCH_CPU, 'torch', 'torchvision', 'torchaudio'])
    still = [(mod, args, _import_check(mod)) for mod, args, _ in DEPS]
    still = [x for x in still if x[2]]
    if still:
        log('=' * 60)
        for mod, args, err in still:
            log('STILL MISSING: %s' % mod)
            log(err)
            if 'DLL' in err or 'WinError' in err:
                log(DLL_HINT)
            log('  try:  python -m pip install %s' % ' '.join('"%s"' % x if '[' in x or '>' in x else x for x in args))
            log('-' * 60)
        log('Copy everything between the ==== bars and send it to support.')
        log('=' * 60)
        return 1
    log('All set. Start the service with:  python prep.py serve')
    return 0


def _pipcmd(args):
    return 'python -m pip install ' + ' '.join('"%s"' % a if any(c in a for c in '[]<>=') else a for a in args)


def _preflight():
    """Check every library, each in a fresh python. A failed first `import torch` leaves torch
    half-loaded, and every later try only says "can only be initialized once per process",
    which hides the real cause, so show each FIRST error and its own fix.
    Returns (message or None, list of {module, what, error, fix})."""
    bad = []
    for mod, args, what in DEPS:
        err = _import_check(mod)
        if err:
            last = err.splitlines()[-1]
            fix = _pipcmd(args)
            if 'DLL' in err or 'WinError' in err:
                fix = 'winget install Microsoft.VCRedist.2015+.x64  (then reopen PowerShell), then ' + fix
            bad.append({'module': mod, 'what': what, 'error': last, 'fix': fix, 'full': err})
    if not bad:
        return None, []
    log('=' * 60)
    log('python used: %s' % sys.executable)
    for b in bad:
        log('MISSING OR BROKEN: %s (%s)' % (b['module'], b['what']))
        log(b['full'])
        log('fix: ' + b['fix'])
        log('-' * 60)
    log('Or fix everything at once: stop this (Ctrl+C), then run:  python prep.py setup')
    log('If that still fails, copy everything between the ==== bars and send it to support.')
    log('=' * 60)
    msg = ('Missing or broken in the prep folder\'s Python (%s):\n' % sys.executable +
           '\n'.join('  %s (%s): %s\n    fix: %s' % (b['module'], b['what'], b['error'], b['fix']) for b in bad) +
           '\nOr fix everything at once with: python prep.py setup')
    for b in bad:
        b.pop('full', None)
    return msg, bad


def serve(port=8766, **opts):
    import traceback
    libs = {}

    def recheck():
        libs['err'], libs['missing'] = _preflight()
        if not libs['err']:
            log('libraries OK (python %s at %s)' % (sys.version.split()[0], sys.executable))
    recheck()
    torch_err = _torch_in_process()
    if torch_err:
        print('ERROR: PyTorch fails to load inside this running python, so the service cannot run jobs.\n  '
              + torch_err + '\nFix: install the Microsoft Visual C++ Redistributable (Windows), open a NEW '
              'PowerShell, activate the venv, then run: python prep.py serve', file=sys.stderr)
        sys.exit(1)

    class H(BaseHTTPRequestHandler):
        def _cors(self):
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', '*')
            self.send_header('Access-Control-Allow-Private-Network', 'true')

        def _json(self, code, obj):
            b = json.dumps(obj).encode()
            self.send_response(code)
            self._cors()
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(b)))
            self.end_headers()
            self.wfile.write(b)

        def do_OPTIONS(self):
            self.send_response(204)
            self._cors()
            self.end_headers()

        def do_GET(self):
            from urllib.parse import urlparse, parse_qs
            u = urlparse(self.path)
            if u.path.rstrip('/') in ('/pro/health', '/health'):
                return self._json(200, {'ok': True, 'service': 'shotcaller-prep', 'python': sys.executable,
                                       'import_error': libs['err'], 'missing': libs['missing']})
            if u.path.rstrip('/') == '/pro/stem':
                # stem audio for the app's stem lanes; only files inside DEFAULT_OUT/<job>/stems
                q = parse_qs(u.query)
                job, name = (q.get('job') or [''])[0], (q.get('name') or [''])[0]
                if not re.fullmatch(r'[\w\-]+', job or '') or not re.fullmatch(r'[\w]+', name or ''):
                    return self._json(400, {'error': 'bad job or stem name'})
                f = (DEFAULT_OUT / job / 'stems' / (name + '.wav')).resolve()
                if DEFAULT_OUT.resolve() not in f.parents or not f.is_file():
                    return self._json(404, {'error': 'no such stem'})
                data = f.read_bytes()
                self.send_response(200)
                self._cors()
                self.send_header('Content-Type', 'audio/wav')
                self.send_header('Content-Length', str(len(data)))
                self.end_headers()
                self.wfile.write(data)
                return
            self._json(404, {'error': 'not found'})

        def do_POST(self):
            if self.path.rstrip('/') != '/pro/transcribe':
                return self._json(404, {'error': 'not found'})
            if libs['err']:
                recheck()   # libraries installed while the service runs count without a restart
            if libs['err']:
                return self._json(500, {'error': libs['err'], 'missing': libs['missing']})
            try:
                n = int(self.headers.get('Content-Length') or 0)
                fields, files = _multipart(self.headers, self.rfile.read(n))
                if 'audio' not in files:
                    return self._json(400, {'error': 'send the song as the "audio" field'})
                fname, data = files['audio']
                stem = Path(fname).stem or 'song'
                o = dict(opts)
                job = fields.get('job', '')
                if job and re.fullmatch(r'[\w\-]+', job) and (DEFAULT_OUT / job / 'stems').is_dir():
                    out = DEFAULT_OUT / job       # second pass: same song, keep its stems
                    o['stems'] = False
                else:
                    out = DEFAULT_OUT / ('%s-%s' % (re.sub(r'[^\w\-]+', '_', stem), time.strftime('%Y%m%d-%H%M%S')))
                out.mkdir(parents=True, exist_ok=True)
                src = out / ('source' + (Path(fname).suffix or '.wav'))
                src.write_bytes(data)
                if fields.get('stems') == '0':
                    o['stems'] = False
                if fields.get('grid') == '0':
                    o['grid'] = False
                bundle = run(src, fields.get('lyrics', ''), out=out, **o)
                bundle['song'] = fname
                bundle['out_dir'] = str(out)
                bundle['job'] = out.name
                bundle['stem_urls'] = {k: 'http://127.0.0.1:%d/pro/stem?job=%s&name=%s' % (port, out.name, k)
                                       for k in bundle.get('stems', {})}
                self._json(200, bundle)
            except Exception as e:  # report to the app instead of dropping the connection
                log('error:', repr(e))
                log(traceback.format_exc().rstrip())
                self._json(500, {'error': str(e)})

        def log_message(self, fmt, *a):
            log(fmt % a)

    srv = HTTPServer(('127.0.0.1', port), H)
    log('listening on http://127.0.0.1:%d  (POST /pro/transcribe, GET /pro/health). Ctrl+C to stop.' % port)
    log('results are saved under', DEFAULT_OUT)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


# ---------------------------------------------------------------- CLI

def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)

    def common(p):
        p.add_argument('--no-stems', action='store_true', help='skip stem separation (align on the full mix)')
        p.add_argument('--no-dry', action='store_true', help='keep the plain vocal stem; skip lead/backing split and de-reverb')
        p.add_argument('--quality', choices=['fast', 'best'], default='fast',
                       help='best = fine-tuned Demucs + a BS-RoFormer vocal pass (several times slower, cleaner)')
        p.add_argument('--model', default='auto',
                       help='Whisper model: tiny, base, small, medium, large-v3 (auto = small on CPU, large-v3 on a GPU)')
        p.add_argument('--device', default='auto', help='auto, cuda, cpu or mps')
        p.add_argument('--language', default=None, help='lyric language code, e.g. en (default: en when aligning)')
        p.add_argument('--meter', type=int, default=None, help='beats per bar (default: found from the downbeats)')
        p.add_argument('--grid-model', default='final0', help='beat_this checkpoint: final0 (78 MB) or small0 (8 MB, faster)')
        p.add_argument('--no-words', action='store_true', help='skip word timing')
        p.add_argument('--no-grid', action='store_true', help='skip the beat grid')

    r = sub.add_parser('run', help='process one song into a prep.json the app can load')
    r.add_argument('audio')
    r.add_argument('--lyrics', help='lyric sheet (.txt); section headers like [Chorus] are ignored')
    r.add_argument('-o', '--out', help='output folder (default ~/shotcaller-prep/<song>)')
    common(r)

    sub.add_parser('setup', help='install everything prep needs into this python, one library at a time')

    s = sub.add_parser('serve', help='run a local service on port 8766 for the app buttons')
    s.add_argument('--port', type=int, default=8766)
    common(s)

    a = ap.parse_args(argv)
    if a.cmd == 'setup':
        sys.exit(setup())
    opts = dict(stems=not a.no_stems, dry=not a.no_dry, quality=a.quality, model=a.model,
                device=a.device, language=a.language, words=not a.no_words, grid=not a.no_grid, meter=a.meter, grid_model=a.grid_model)
    if a.cmd == 'run':
        lyrics = Path(a.lyrics).read_text(encoding='utf-8') if a.lyrics else ''
        run(a.audio, lyrics, out=a.out, **opts)
    else:
        serve(a.port, **opts)


if __name__ == '__main__':
    main()
