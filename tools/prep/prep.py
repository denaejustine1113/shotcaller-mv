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
             dry vocal (it never rewrites them); without one it transcribes. With a
             start mark per section it aligns one section at a time. Aligned edges are
             then corrected and moved onto dips in the vocal (refine_words).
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
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DEFAULT_OUT = Path.home() / 'shotcaller-prep'
FEATURES = ['sections', 'extras']      # what this copy of the script can do; the app reads it from /pro/health
MODEL_DIR = Path(os.environ.get('SHOTCALLER_MODELS', Path.home() / '.cache' / 'shotcaller-prep' / 'models'))

# audio-separator model files (downloaded on first use, cached by audio-separator)
STEM_MODEL = 'htdemucs.yaml'                                   # drums / bass / other / vocals (fast)
STEM_MODEL_BEST = 'htdemucs_ft.yaml'                           # fine-tuned, ~4x slower (--quality best)
VOCAL_MODEL = 'model_bs_roformer_ep_317_sdr_12.9755.ckpt'      # cleaner vocal (--quality best)
KARAOKE_MODEL = 'UVR_MDXNET_KARA_2.onnx'                       # lead vs backing vocals
DEREVERB_MODEL = 'UVR-DeEcho-DeReverb.pth'                     # strips reverb / echo from the lead

SECTION_HEADER_RE = re.compile(
    r'^\s*(\[.*\]|\{.*\}|'          # a line in ( ) is sung (backing vocals) unless it names a section
    r'\(?\s*(intro|outro|verse|pre[\s-]?chorus|chorus|post[\s-]?chorus|hook|refrain|bridge|breakdown|'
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


def _default_model(device, task='align'):
    # Measured against a song timed by ear (2026-12-25): medium places words best, small loses
    # passages, large-v3 is the worst of the three at timing. Writing the lyrics down is a
    # different job: large-v3 is best at it, and small keeps it bearable without a GPU.
    if task == 'align':
        return 'medium'
    return 'large-v3' if device == 'cuda' else 'small'


def _device(pref):
    if pref != 'auto':
        return pref
    try:
        import torch
        return 'cuda' if torch.cuda.is_available() else 'cpu'
    except Exception:
        return 'cpu'


def words_from_result(d, offset=0.0):
    """Words of a stable-ts result. line_first / line_last mark the ends of each lyric line."""
    words = []
    for seg in d.get('segments', []):
        line = [w for w in seg.get('words') or [] if (w.get('word') or '').strip()]
        for k, w in enumerate(line):
            words.append({
                'word': w['word'].strip(),
                'start': round(offset + float(w['start']), 3),
                'end': round(offset + float(w['end']), 3),
                'score': None if w.get('probability') is None else round(float(w['probability']), 3),
                'line_first': k == 0, 'line_last': k == len(line) - 1,
            })
    return words


VOCAL_RATE = 16000       # what whisper.audio.load_audio returns
SECTION_PAD = 0.3        # audio kept before and after a section, so a slightly late mark doesn't cut a word


def clean_sections(raw):
    """[{name, start, lines}] from the app or a marks file -> usable sections in song order."""
    out = []
    for x in raw or []:
        lines = [str(l).strip() for l in (x.get('lines') or []) if str(l).strip()]
        start = float(x['start'])
        if not lines:
            continue
        if start < 0 or (out and start <= out[-1]['start']):
            raise ValueError('Section marks must be in song order: check "%s".' % x.get('name', ''))
        out.append({'name': str(x.get('name') or 'Section'), 'start': start, 'lines': lines})
    return out


def align_sections(m, audio, sections, language=None):
    """Align each section's own lyrics inside its own stretch of the song, then join them."""
    total, words = len(audio) / VOCAL_RATE, []
    for k, sec in enumerate(sections):
        stop = sections[k + 1]['start'] if k + 1 < len(sections) else total
        a, b = max(0.0, sec['start'] - SECTION_PAD), min(total, stop + SECTION_PAD)
        if b - a < 2 * SECTION_PAD + 0.1:
            raise ValueError('Section "%s" has no room: check its mark.' % sec['name'])
        log('words: %s, %.1f-%.1fs (%d of %d)' % (sec['name'], a, b, k + 1, len(sections)))
        res = m.align(audio[int(a * VOCAL_RATE):int(b * VOCAL_RATE)], '\n'.join(sec['lines']),
                      language=language or 'en', original_split=True)
        got = words_from_result(res.to_dict() if hasattr(res, 'to_dict') else res, a) if res else []
        if not got:
            log('words: nothing could be placed in %s' % sec['name'])
        if words and got and words[-1]['end'] > got[0]['start']:   # the padding overlaps: meet in the middle
            x, y = words[-1], got[0]
            mid = round(min(max((x['end'] + y['start']) / 2, x['start']), y['end']), 3)
            x['end'], y['start'] = mid, mid
        words += got
    return words


# How each model misplaces edges, learned from one song timed by ear (see README). shift: seconds
# added to a boundary between touching words; stretch: plus this share of the first word's length;
# fill: hold a line's last word until the next word if the gap is at most this.
MODEL_FIX = {
    'small': {'shift': 0.05, 'stretch': 0.2, 'fill': 0.8},
    'medium': {'shift': -0.07, 'stretch': 0.0, 'fill': 0.0},
}
FIRST_MAX, FIRST_LEN = 0.7, 0.33      # a line's first word longer than this swallowed the pause before it
DIP_WINDOW, DIP_MIN, DIP_PULL = 0.12, 4.0, 0.01   # look 120 ms around; ignore dips under 4 dB; 1 dB is worth 10 ms
HOP = 0.005


class VocalCurve:
    """Loudness of the vocal every 5 ms in the 300-3400 Hz band, and the dips in it. By ear, word
    edges get placed on those dips. Bass, hiss and reverb tails outside the band hide them."""
    def __init__(self, x, rate=VOCAL_RATE):
        import numpy as np
        size = 1
        while size < len(x):
            size *= 2
        spec, hz = np.fft.rfft(x, size), np.fft.rfftfreq(size, 1 / rate)
        x = np.fft.irfft(spec * ((hz >= 300) & (hz <= 3400)), size)[:len(x)]
        n = int(len(x) / rate / HOP)
        c = np.concatenate([[0.0], np.cumsum(x.astype('f8') ** 2)])
        mid = np.arange(n) * HOP * rate
        a = np.clip(mid - 0.0125 * rate, 0, len(x)).astype(int)
        b = np.clip(mid + 0.0125 * rate, 0, len(x)).astype(int)
        db = 10 * np.log10((c[b] - c[a]) / np.maximum(1, b - a) + 1e-10)
        loud = float(np.percentile(db[db > -60], 90)) if (db > -60).any() else -20.0
        v = np.maximum(db, loud - 45)
        self.voice = v > loud - 35
        self.dips, w = [], int(0.15 / HOP)
        for i in range(1, n - 1):
            if v[i] <= v[i - 1] and v[i] < v[i + 1]:
                depth = float(min(v[max(0, i - w):i].max(), v[i + 1:i + w + 1].max()) - v[i])
                if depth >= DIP_MIN:
                    j = i
                    while j > 0 and v[j - 1] == v[i]:
                        j -= 1
                    self.dips.append(((i + j) / 2 * HOP, depth))
        self.times = [d[0] for d in self.dips]

    def near(self, t):
        from bisect import bisect_left, bisect_right
        return self.dips[bisect_left(self.times, t - DIP_WINDOW):bisect_right(self.times, t + DIP_WINDOW)]

    def edge(self, t, step, limit, want):
        """Walk from t until voice starts (want=True) or stops; t itself if it doesn't within limit."""
        i = int(round(t / HOP))
        for k in range(int(max(0, limit) / HOP) + 1):
            j = i + step * k
            if not 0 <= j < len(self.voice):
                break
            if bool(self.voice[j]) == want:
                return j * HOP if k else t
        return t

    def voiced(self, t):
        i = int(round(t / HOP))
        return 0 <= i < len(self.voice) and bool(self.voice[i])


def _norm(word):
    return re.sub(r"[^\w]", '', word.lower())


EXTRA_SCORE = 0.45       # how sure Whisper must be of words that aren't on the sheet (average per phrase)


def hear_words(m, audio, language=None):
    """What Whisper hears without being told the lyrics."""
    res = m.transcribe(audio, language=language or 'en', word_timestamps=True)
    return [w for w in words_from_result(res.to_dict() if hasattr(res, 'to_dict') else res) if _norm(w['word'])]


def find_extras(lines, heard, voc=None):
    """Words that are sung but missing from the sheet. lines: the sheet's lines; heard: hear_words().
    Both are paired by text, in order. A heard phrase that sits between two sheet words with
    nothing left on the sheet to pair with is extra; heard words facing unpaired sheet words are
    just misheard. Returns [{'at': index of the sheet word it comes before, 'words': [...]}]."""
    sheet, starts = [], set()
    for line in lines:
        starts.add(len(sheet))
        sheet += [_norm(x) for x in line.split()]
    joined = {a + b: len(a) for a, b in zip(sheet, sheet[1:]) if a and b and a + b not in sheet}
    h = []
    for w in heard:              # "countdown" heard for "count down"
        t = _norm(w['word'])
        if t in joined:
            mid = (w['start'] + w['end']) / 2
            h += [dict(w, word=t[:joined[t]], end=mid), dict(w, word=t[joined[t]:], start=mid)]
        else:
            h.append(w)
    n, k = len(sheet), len(h)
    if not n or not k:
        return []
    H = [_norm(w['word']) for w in h]

    def pair(a, b):
        if a == b:
            return 3.0
        if min(len(a), len(b)) >= 3 and (a.startswith(b) or b.startswith(a) or (a[1:] == b[1:]) or (a[:-1] == b[:-1])):
            return 2.0
        return -1.5
    # best pairing in order (Gotoh): opening a gap costs more than making it longer, so an extra
    # phrase stays in one piece, and one that starts a new line costs a little less
    OPEN, LONG, bad = 1.0, 0.1, -1e9
    M = [[bad] * (k + 1) for _ in range(n + 1)]
    X = [[bad] * (k + 1) for _ in range(n + 1)]      # sheet word nobody sang (or heard)
    Y = [[bad] * (k + 1) for _ in range(n + 1)]      # heard word that isn't on the sheet
    M[0][0] = 0.0
    for i in range(n + 1):
        gap = OPEN - (0.3 if i in starts or i == n else 0.0)
        for j in range(k + 1):
            if i and j:
                M[i][j] = pair(sheet[i - 1], H[j - 1]) + max(M[i - 1][j - 1], X[i - 1][j - 1], Y[i - 1][j - 1])
            if i:
                X[i][j] = max(M[i - 1][j] - OPEN, Y[i - 1][j] - OPEN, X[i - 1][j] - LONG)
            if j:
                Y[i][j] = max(M[i][j - 1] - gap, X[i][j - 1] - gap, Y[i][j - 1] - LONG)
    i, j, steps = n, k, []
    table = max((M, X, Y), key=lambda q: q[n][k])
    while i or j:
        v = table[i][j]
        if table is M:
            hit = pair(sheet[i - 1], H[j - 1])
            steps.append(('hit' if hit > 0 else 'miss', i - 1, j - 1))
            i, j = i - 1, j - 1
            table = max((M, X, Y), key=lambda q: q[i][j])
        elif table is X:
            steps.append(('sheet', i - 1, None))
            i -= 1
            table = X if abs(X[i][j] - LONG - v) < 1e-6 else M if abs(M[i][j] - OPEN - v) < 1e-6 else Y
        else:
            gap = OPEN - (0.3 if i in starts or i == n else 0.0)
            steps.append(('heard', i, j - 1))
            j -= 1
            table = Y if abs(Y[i][j] - LONG - v) < 1e-6 else M if abs(M[i][j] - gap - v) < 1e-6 else X
    steps.reverse()
    out, a = [], 0
    while a < len(steps):
        if steps[a][0] == 'hit':
            a += 1
            continue
        b = a
        while b < len(steps) and steps[b][0] != 'hit':
            b += 1
        run = steps[a:b]
        a = b
        if any(x[0] != 'heard' for x in run):
            continue             # sheet words are unpaired here too: misheard, not extra
        phrase = []
        for x in run + [None]:   # a rest of over a second splits it into two phrases
            w = h[x[2]] if x else None
            if phrase and (w is None or w['start'] - phrase[-1]['end'] > 1.0):
                sure = [q['score'] for q in phrase if q['score'] is not None]
                a0, b0 = phrase[0]['start'], phrase[-1]['end']
                sung = voc is None or sum(voc.voiced(a0 + (b0 - a0) * q / 20) for q in range(21)) >= 8
                said, at = [_norm(q['word']) for q in phrase], run[0][1]
                # Whisper stutters: a short phrase repeating the words right beside it wasn't sung twice
                echo = len(said) <= 4 and said in (sheet[max(0, at - len(said)):at], sheet[at:at + len(said)])
                if sung and not echo and sure and sum(sure) / len(sure) >= EXTRA_SCORE:
                    out.append({'at': at, 'words': phrase})
                phrase = []
            if w is not None:
                phrase.append(w)
    return out


def add_extras(sections, extras):
    """Put the extra phrases between the sheet's lines, so the aligner gives them their own time
    instead of stretching the words next to them. Returns (sections, flag per word in order)."""
    out, flags, n = [], [], 0
    todo = list(extras)
    for s, sec in enumerate(sections):
        lines = []

        def take(at, last=False):
            while todo and todo[0]['at'] == at:
                t = (todo[0]['words'][0]['start'] + todo[0]['words'][-1]['end']) / 2
                # between two sections: the mark says which one it belongs to
                if last and s + 1 < len(sections) and (sections[s + 1].get('start') is not None) and t >= sections[s + 1]['start']:
                    return
                ws = [w['word'] for w in todo.pop(0)['words']]
                lines.append(' '.join(ws))
                flags.extend([True] * len(ws))
        for line in sec['lines']:
            ws, cur = line.split(), []
            for w in ws:
                if todo and todo[0]['at'] == n:
                    if cur:
                        lines.append(' '.join(cur))
                        cur = []
                    take(n)
                cur.append(w)
                flags.append(False)
                n += 1
            lines.append(' '.join(cur))
        take(n, last=True)
        out.append(dict(sec, lines=lines))
    return out, flags


def _repeats(tokens, size=4):
    """Passages sung with the same words, e.g. two choruses: [(i, j, length)]."""
    out = []
    for lag in range(size, len(tokens)):
        i = 0
        while i + lag < len(tokens):
            k = 0
            while i + lag + k < len(tokens) and tokens[i + k] == tokens[i + lag + k]:
                k += 1
            if k >= size:
                out.append((i, i + lag, k))
            i += k + 1
    return out


def _from_repeats(words, orig, t):
    """A lost word takes its timing from the same words elsewhere in the song. Returns their indexes."""
    from statistics import median
    n = len(words)
    bad = {i for i, w in enumerate(words) if orig[i][1] - orig[i][0] < 0.04
           or (w['score'] is not None and w['score'] < 0.1)
           or (w.get('line_first') and orig[i][1] - orig[i][0] > 0.8)}
    bad |= {i for i in range(1, n - 1) if i - 1 in bad and i + 1 in bad}
    options = {}
    for a, b, size in _repeats([re.sub(r"[^\w']", '', w['word'].lower()) for w in words]):
        good = [k for k in range(size) if a + k not in bad and b + k not in bad]
        if len(good) < 3:
            continue
        off = median(orig[b + k][0] - orig[a + k][0] for k in good)
        agree = sum(abs(orig[b + k][0] - orig[a + k][0] - off) < 0.12 for k in good)
        if agree < 3 or agree < 0.4 * len(good):
            continue             # same words, but not sung the same way
        for k in range(size):
            for me, you, sign in ((a + k, b + k, -1), (b + k, a + k, 1)):
                if you not in bad:
                    s, e = orig[you][0] + sign * off, orig[you][1] + sign * off
                    if me in bad or abs(orig[me][0] - s) > 0.6:
                        options.setdefault(me, []).append((agree, s, e))
    fixed = set()
    for me, opts in options.items():
        _, s, e = max(opts)
        if me not in bad and s < orig[me][0]:
            continue             # both copies look healthy: the aligner errs early, so the later one wins
        if orig[me][1] - orig[me][0] >= 0.04 and abs(orig[me][0] - s) < 0.3:
            continue             # already about right
        t[me] = (max(0.0, s), max(0.0, e))
        fixed.add(me)
    crossed = True
    while crossed:           # a borrowed time that lands on the wrong side of a neighbour is no use
        crossed = [i for i in fixed if (i and t[i][0] < t[i - 1][0]) or (i + 1 < n and t[i][0] > t[i + 1][0])]
        for i in crossed:
            t[i] = orig[i]
            fixed.discard(i)
    return fixed


def _snap(t, voc):
    """Move edges onto dips. A run of touching words is solved together and in order, so two
    edges can't take one dip and a dip between syllables doesn't pull a word apart."""
    n, i = len(t), 0
    while i < n:
        j = i
        while j + 1 < n and -0.001 <= t[j + 1][0] - t[j][1] < 0.05 and t[j + 1][1] > t[j + 1][0]:
            j += 1
        a, b = t[i][0], t[j][1]
        before = t[i - 1][1] if i else 0.0
        after = t[j + 1][0] if j + 1 < n else b + DIP_WINDOW
        a = voc.edge(a, -1, min(DIP_WINDOW, a - before), False) if voc.voiced(a) else voc.edge(a, 1, min(DIP_WINDOW, t[i][1] - a - 0.05), True)
        b = voc.edge(b, 1, min(DIP_WINDOW, after - b), False) if voc.voiced(b) else voc.edge(b, -1, min(DIP_WINDOW, b - t[j][0] - 0.05), True)
        layers = [[(a, 0.0, None)]]
        for k in range(i, j):
            c, layer = t[k + 1][0], []
            for x, cost in [(c, 0.0)] + [(d, abs(d - c) - DIP_PULL * depth) for d, depth in voc.near(c)]:
                best = min(((q[1], m) for m, q in enumerate(layers[-1]) if x - q[0] >= 0.05), default=None)
                if best:
                    layer.append((x, best[0] + cost, best[1]))
            if not layer:
                break
            layers.append(layer)
        ends = [(q[1], m) for m, q in enumerate(layers[-1]) if b - q[0] >= 0.05]
        if len(layers) == j - i + 1 and ends:
            m, cuts = min(ends)[1], [b]
            for layer in reversed(layers):
                cuts.append(layer[m][0])
                m = layer[m][2]
            cuts.reverse()
            for k in range(i, j + 1):
                t[k] = (cuts[k - i], cuts[k - i + 1])
        i = j + 1


def refine_words(words, audio, model):
    """Correct the aligner's known habits, then place edges on dips in the vocal. Each word keeps
    the untouched timing in raw, so a finished song can be compared with it later."""
    fix = MODEL_FIX.get(re.sub(r'\.en$', '', model), {'shift': 0.0, 'stretch': 0.0, 'fill': 0.0})
    orig = [(w['start'], w['end']) for w in words]
    t, n = list(orig), len(words)
    fixed = _from_repeats(words, orig, t)
    for i, w in enumerate(words):
        if i not in fixed and w.get('line_first') and '..' not in w['word'] and t[i][1] - t[i][0] > FIRST_MAX:
            t[i] = (t[i][1] - FIRST_LEN, t[i][1])
    for i in range(n - 1):
        if t[i + 1][0] - t[i][1] < 0.021 and t[i + 1][0] >= t[i][0]:
            cut = t[i + 1][0] + fix['shift'] + fix['stretch'] * (t[i][1] - t[i][0])
            if t[i][0] + 0.03 < cut < t[i + 1][1] - 0.03:
                t[i], t[i + 1] = (t[i][0], cut), (cut, t[i + 1][1])
    for i in range(n - 1):
        if words[i].get('line_last') and 0 < t[i + 1][0] - t[i][1] <= fix['fill']:
            t[i] = (t[i][0], t[i + 1][0])
    _snap(t, VocalCurve(audio))
    for i in range(n - 1):       # never run into the next word
        if t[i][1] > t[i + 1][0] > t[i][0]:
            t[i] = (t[i][0], t[i + 1][0])
    for i in range(n - 1):       # a word squeezed to nothing takes a little from the next one
        if t[i][1] - t[i][0] < 0.03 and 0 <= t[i + 1][0] - t[i][0] < 0.03 and t[i + 1][1] - t[i][0] > 0.1:
            cut = t[i][0] + 0.05
            t[i], t[i + 1] = (t[i][0], cut), (cut, t[i + 1][1])
    for w, (s, e), raw in zip(words, t, orig):
        w['start'], w['end'], w['raw'] = round(s, 3), round(max(s, e), 3), list(raw)
    return words


def _flag_extras(words, tokens, flags):
    if len(words) == len(tokens):
        pairs = list(zip(range(len(words)), range(len(tokens))))
    else:                        # the aligner left some out: pair what came back by text
        from difflib import SequenceMatcher
        blocks = SequenceMatcher(None, [_norm(w['word']) for w in words], [_norm(t) for t in tokens], autojunk=False)
        pairs = [(a + q, b + q) for a, b, size in blocks.get_matching_blocks() for q in range(size)]
    for i, k in pairs:
        if flags[k]:
            words[i]['extra'] = True


def align_words(vocal, lyrics_text, model='auto', device='auto', language=None, sections=None, extras=True):
    """Align the given lyrics to the vocal; transcribe when there are no lyrics. sections
    ([{name, start, lines}]) aligns one section at a time, which stops a passage landing in
    the wrong part of the song. extras also listens for sung words that aren't on the sheet:
    they are timed with the rest and come back with extra: true."""
    device = _device(device)
    sections = clean_sections(sections)
    lines = sung_lines(lyrics_text)
    if model == 'auto':
        model = _default_model(device, 'align' if sections or lines else 'transcribe')
    m = _whisper(model, device)
    if sections or lines:
        from whisper.audio import load_audio
        audio = load_audio(str(vocal))
        plan, flags = sections or [{'name': 'Song', 'start': None, 'lines': lines}], []
        if extras:
            log('words: listening for words that are not on the lyric sheet, with', model)
            found = find_extras([l for x in plan for l in x['lines']], hear_words(m, audio, language), VocalCurve(audio))
            for x in found:
                log('words: not on the sheet, %.1fs: %s' % (x['words'][0]['start'], ' '.join(w['word'] for w in x['words'])))
            plan, flags = add_extras(plan, found)
            sections, lines = plan if sections else sections, plan[0]['lines'] if not sections else lines
        if sections:
            log('words: aligning', sum(len(l.split()) for x in sections for l in x['lines']), 'lyric words to',
                Path(vocal).name, 'in %d sections, with %s' % (len(sections), model))
            words, mode = align_sections(m, audio, sections, language), 'align-sections'
        else:
            log('words: aligning', sum(len(l.split()) for l in lines), 'lyric words to', Path(vocal).name, 'with', model)
            res = m.align(audio, '\n'.join(lines), language=language or 'en', original_split=True)
            words, mode = words_from_result(res.to_dict() if hasattr(res, 'to_dict') else res) if res else [], 'align'
        if any(flags):
            _flag_extras(words, [t for x in plan for l in x['lines'] for t in l.split()], flags)
        words = refine_words(words, audio, model)
    else:
        log('words: no lyrics given, transcribing', Path(vocal).name, 'with', model)
        res = m.transcribe(str(vocal), language=language, word_timestamps=True)
        words, mode = words_from_result(res.to_dict() if hasattr(res, 'to_dict') else res), 'transcribe'
    for w in words:
        w.pop('line_first', None)
        w.pop('line_last', None)
    return {
        'words': words,
        'meta': {'model': 'whisper-' + model, 'mode': mode, 'source': Path(vocal).name,
                 'tool': 'stable-ts', 'device': device, **({'sections': len(sections)} if sections else {})},
    }


def read_marks(text, lyrics_text):
    """A marks file (one start time per [Header] on the sheet, in order) -> sections."""
    secs = []
    for raw in lyrics_text.splitlines():
        s = raw.strip()
        if re.match(r'^\[.*\]$', s):
            secs.append({'name': s[1:-1], 'lines': []})
        elif s:
            if not secs:
                secs.append({'name': 'Section 1', 'lines': []})
            secs[-1]['lines'].append(s)
    secs = [x for x in secs if x['lines']]
    times = []
    for raw in text.splitlines():
        m = re.search(r'\d+(?::\d+)*(?:\.\d+)?', raw)
        if m:
            t = 0.0
            for part in m.group(0).split(':'):
                t = t * 60 + float(part)
            times.append(t)
    if len(times) != len(secs):
        raise ValueError('%d sections with lyrics on the sheet but %d marks.' % (len(secs), len(times)))
    return [dict(x, start=t) for x, t in zip(secs, times)]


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
        model='auto', device='auto', language=None, words=True, grid=True, meter=None, grid_model='final0', sections=None, extras=True):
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
        wd = align_words(vocal, lyrics_text, model=model, device=device, language=language, sections=sections, extras=extras)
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
    import hashlib
    import queue
    import threading
    import traceback
    libs = {}
    # One song at a time, on the main thread. Requests get threads of their own, so the health check
    # and the stems still answer during a run that takes many minutes.
    todo, lock, now = queue.Queue(), threading.Lock(), {'job': None, 'last': None}

    def busy():
        j = now['job']
        return {'song': j['song'], 'minutes': int((time.time() - j['t0']) / 60)} if j else None

    def recheck():
        libs['err'], libs['missing'] = _preflight()
        if not libs['err']:
            log('libraries OK (python %s at %s)' % (sys.version.split()[0], sys.executable))
    recheck()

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
                                       'features': FEATURES, 'busy': busy(), 'import_error': libs['err'], 'missing': libs['missing']})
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
                fields, files = _multipart(self.headers, self.rfile.read(n))   # read it all first: answering early drops the connection
                if 'audio' not in files:
                    return self._json(400, {'error': 'send the song as the "audio" field'})
                fname, data = files['audio']
                key = hashlib.sha256(json.dumps(sorted(fields.items())).encode() + b'\0' + data).hexdigest()
                with lock:
                    job, last = now['job'], now['last']
                    if not job and last and last['key'] == key and Path(last['answer'][1]['out_dir']).is_dir():
                        job = last       # finished while the page was closed or reloading
                    elif job and job['key'] != key:
                        b = busy()
                        return self._json(409, {'busy': b, 'error': 'still working on "%s" (%d min so far). Wait for it to finish, then press ✦ Prep again. To drop that song, press Ctrl+C in the prep window and start it again.' % (b['song'], b['minutes'])})
                    elif not job:
                        job = {'key': key, 'song': fname, 'fields': fields, 'data': data, 't0': time.time(),
                               'done': threading.Event(), 'answer': None}
                        now['job'] = job
                        todo.put(job)
                job['done'].wait()       # the same song asked for again (page reloaded) waits for the run already going
                self._json(*job['answer'])
            except (ConnectionError, TimeoutError):
                log('the page closed before the answer was sent; the results are saved')
            except Exception as e:  # report to the app instead of dropping the connection
                log('error:', repr(e))
                log(traceback.format_exc().rstrip())
                self._json(500, {'error': str(e)})

        def log_message(self, fmt, *a):
            log(fmt % a)

    def work(job):
        if libs['err']:
            recheck()   # libraries installed while the service runs count without a restart
        if libs['err']:
            return 500, {'error': libs['err'], 'missing': libs['missing']}
        try:
            fields, fname = job['fields'], job['song']
            o = dict(opts)
            old = fields.get('job', '')
            if old and re.fullmatch(r'[\w\-]+', old) and (DEFAULT_OUT / old / 'stems').is_dir():
                out = DEFAULT_OUT / old       # second pass: same song, keep its stems
                o['stems'] = False
            else:
                out = DEFAULT_OUT / ('%s-%s' % (re.sub(r'[^\w\-]+', '_', Path(fname).stem or 'song'), time.strftime('%Y%m%d-%H%M%S')))
            out.mkdir(parents=True, exist_ok=True)
            src = out / ('source' + (Path(fname).suffix or '.wav'))
            src.write_bytes(job['data'])
            for k in ('stems', 'grid', 'words'):
                if fields.get(k) == '0':
                    o[k] = False
            if fields.get('sections'):
                o['sections'] = json.loads(fields['sections'])
            bundle = run(src, fields.get('lyrics', ''), out=out, **o)
            bundle['song'] = fname
            bundle['out_dir'] = str(out)
            bundle['job'] = out.name
            bundle['stem_urls'] = {k: 'http://127.0.0.1:%d/pro/stem?job=%s&name=%s' % (port, out.name, k)
                                   for k in bundle.get('stems', {})}
            return 200, bundle
        except Exception as e:  # report to the app
            log('error:', repr(e))
            log(traceback.format_exc().rstrip())
            return 500, {'error': str(e)}

    class Server(ThreadingHTTPServer):
        daemon_threads = True
        allow_reuse_address = os.name != 'nt'   # on Windows it would let two copies share the port

    try:
        srv = Server(('127.0.0.1', port), H)
    except OSError as e:
        sys.exit('Port %d is already in use (%s). The prep is probably running in another window: use that one, or close it first.' % (port, e))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    log('listening on http://127.0.0.1:%d  (POST /pro/transcribe, GET /pro/health). Ctrl+C to stop.' % port)
    log('results are saved under', DEFAULT_OUT)
    try:
        while True:
            try:
                job = todo.get(timeout=0.5)   # a short wait, so Ctrl+C works on Windows
            except queue.Empty:
                continue
            job['answer'] = work(job)
            with lock:
                job['data'] = None
                now['last'], now['job'] = (job if job['answer'][0] == 200 else None), None
            job['done'].set()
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
                       help='Whisper model: tiny, base, small, medium, large-v3 (auto = medium when timing your lyrics; to transcribe, small on CPU and large-v3 on a GPU)')
        p.add_argument('--device', default='auto', help='auto, cuda, cpu or mps')
        p.add_argument('--language', default=None, help='lyric language code, e.g. en (default: en when aligning)')
        p.add_argument('--meter', type=int, default=None, help='beats per bar (default: found from the downbeats)')
        p.add_argument('--grid-model', default='final0', help='beat_this checkpoint: final0 (78 MB) or small0 (8 MB, faster)')
        p.add_argument('--no-words', action='store_true', help='skip word timing')
        p.add_argument('--no-grid', action='store_true', help='skip the beat grid')

    r = sub.add_parser('run', help='process one song into a prep.json the app can load')
    r.add_argument('audio')
    r.add_argument('--lyrics', help='lyric sheet (.txt); section headers like [Chorus] are ignored')
    r.add_argument('--marks', help='text file with one start time per [Section] on the lyric sheet, in order (seconds or m:ss.mmm)')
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
        if a.marks and not lyrics.strip():
            ap.error('--marks needs --lyrics')
        sections = read_marks(Path(a.marks).read_text(encoding='utf-8'), lyrics) if a.marks else None
        run(a.audio, lyrics, out=a.out, sections=sections, **opts)
    else:
        serve(a.port, **opts)


if __name__ == '__main__':
    main()
