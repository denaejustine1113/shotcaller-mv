#!/usr/bin/env python3
"""SHOTCALLER MV audio prep: stems, word timing and beat grid for one song.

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
  3. grid    BPM, beats, downbeats (Beat 1) from the drum stem with librosa,
             or with allin1 (adds verse/chorus sections) when it is installed.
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
    try:
        import torch
        return 'cuda' if torch.cuda.is_available() else 'cpu'
    except Exception:
        return 'cpu'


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

def beat_grid(audio, meter=4):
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
            'tool': 'allin1',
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
        'tool': 'librosa',
    }


# ---------------------------------------------------------------- the whole run

def run(audio, lyrics_text='', out=None, stems=True, dry=True, quality='fast',
        model='auto', device='auto', language=None, words=True, grid=True, meter=4):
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
        g = beat_grid(st.get('drums') or audio, meter=meter)
        bundle['grid'] = g
        (out / 'grid.json').write_text(json.dumps(g, indent=1))
        log('grid: %s BPM, Beat 1 at %.3fs' % (g['bpm'], g['beat_offset']))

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


def serve(port=8766, **opts):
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
                return self._json(200, {'ok': True, 'service': 'shotcaller-prep'})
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
                bundle['stem_urls'] = {k: 'http://localhost:%d/pro/stem?job=%s&name=%s' % (port, out.name, k)
                                       for k in bundle.get('stems', {})}
                self._json(200, bundle)
            except Exception as e:  # report to the app instead of dropping the connection
                log('error:', repr(e))
                self._json(500, {'error': str(e)})

        def log_message(self, fmt, *a):
            log(fmt % a)

    srv = HTTPServer(('127.0.0.1', port), H)
    log('listening on http://localhost:%d  (POST /pro/transcribe, GET /pro/health). Ctrl+C to stop.' % port)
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
        p.add_argument('--meter', type=int, default=4, help='beats per bar for downbeats (default 4)')
        p.add_argument('--no-words', action='store_true', help='skip word timing')
        p.add_argument('--no-grid', action='store_true', help='skip the beat grid')

    r = sub.add_parser('run', help='process one song into a prep.json the app can load')
    r.add_argument('audio')
    r.add_argument('--lyrics', help='lyric sheet (.txt); section headers like [Chorus] are ignored')
    r.add_argument('-o', '--out', help='output folder (default ~/shotcaller-prep/<song>)')
    common(r)

    s = sub.add_parser('serve', help='run a local service on port 8766 for the app buttons')
    s.add_argument('--port', type=int, default=8766)
    common(s)

    a = ap.parse_args(argv)
    opts = dict(stems=not a.no_stems, dry=not a.no_dry, quality=a.quality, model=a.model,
                device=a.device, language=a.language, words=not a.no_words, grid=not a.no_grid, meter=a.meter)
    if a.cmd == 'run':
        lyrics = Path(a.lyrics).read_text(encoding='utf-8') if a.lyrics else ''
        run(a.audio, lyrics, out=a.out, **opts)
    else:
        serve(a.port, **opts)


if __name__ == '__main__':
    main()
