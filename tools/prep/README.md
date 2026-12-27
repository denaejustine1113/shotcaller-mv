# Audio prep: stems, word timing, beat grid

The app can't run audio ML in the browser, so `prep.py` does it on your computer and
hands the app one file. It runs on the CPU by default; a GPU just makes it faster.

What one run produces (in `~/shotcaller-prep/<song>/`):

| File | What it is |
|---|---|
| `stems/drums.wav`, `bass.wav`, `other.wav`, `vocals.wav` | Demucs split |
| `stems/vocals_lead.wav`, `vocals_backing.wav` | lead vs backing vocals (karaoke model) |
| `stems/vocals_dry.wav` | lead vocal with reverb / echo removed (what word timing runs on) |
| `words.json` | every word with start, end and a 0–1 confidence `score` |
| `grid.json` | BPM, beats, downbeats, Beat 1, time signature, meter segments, pickup, per-beat bar/beat numbers (beat_this; sections with allin1) |
| `grid.beats` | The same beats as a `.beats` file (time, beat number; 1 = downbeat) for Sonic Visualiser |
| `prep.json` | all of the above in one file: this is what you load in the app |

**Word timing is Whisper.** With a lyric sheet, it *aligns* your words to the dry vocal
(stable-ts forced alignment), so the words are always yours and only the timing is
detected. Without a lyric sheet it transcribes. Words under 0.5 confidence show up in the
app as "shaky" so you can check them. If the sheet is missing an ad-lib or a repeat, the
words around it get squeezed, so keep the sheet complete.

## Setup on Pop!_OS / Ubuntu (CPU only)

```bash
sudo apt install python3-venv python3-dev ffmpeg
python3 -m venv ~/.venvs/shotcaller-prep
source ~/.venvs/shotcaller-prep/bin/activate
# installs the CPU PyTorch set first (no 3 GB of CUDA), then each library one by one,
# checking every import; anything still broken is printed with its fix
python tools/prep/prep.py setup
```

On Windows install Python 3.11, ffmpeg and the Microsoft C++ runtime first
(`winget install Python.Python.3.11 Gyan.FFmpeg Microsoft.VCRedist.2015+.x64`); torch
can't load its DLLs without the runtime. `serve` checks every library when it starts and
prints the first real error of any that fail, with the fix.

The first run downloads the models (about 3 GB in total, half of it the medium Whisper model) into
`~/.cache/shotcaller-prep/models` and the Whisper cache. After that it works offline.

## Use it

**From the app (easiest).** Leave this running in a terminal:

```bash
source ~/.venvs/shotcaller-prep/bin/activate
python tools/prep/prep.py serve
```

Then in the app: Tab 1, step 2, **✦ Prep**. It sends the song and your
lyric sheet, waits, then loads word timing and offers the beat grid. With no lyrics
pasted, **✴ Transcribe lyrics** uses the same service. Works when the app is opened as
a local file or on Chrome/Firefox from a hosted page; Safari blocks calls to localhost
from https pages, so use the offline route there.

With lyrics on the sheet the app first asks where each section starts (◧ Section marks):
click the waveform once per section, then **✦ Time the words**. No `.json` upload is
involved while the service runs.

**Offline.** Process the song, then load `prep.json` with **⏱ Load word timing**:

```bash
python tools/prep/prep.py run song.wav --lyrics lyrics.txt
# better: also give one start time per [Section] on the sheet, in order (81.4 or 1:21.4 per line)
python tools/prep/prep.py run song.wav --lyrics lyrics.txt --marks marks.txt
```

Lyric sheet headers like `[Chorus]` or `Verse 2:` are skipped automatically.

## Options

| Flag | Default | Notes |
|---|---|---|
| `--model` | `auto` | Whisper size. `auto` = `medium` to time your lyrics. To write lyrics down when there are none, `small` on CPU and `large-v3` on a GPU. |
| `--quality best` | `fast` | Fine-tuned Demucs + BS-RoFormer vocal pass. Cleaner, several times slower on CPU. |
| `--no-stems` | | Align on the full mix (fast, less accurate under loud music). |
| `--no-dry` | | Skip lead/backing split and de-reverb. |
| `--meter 3` | `4` | Beats per bar for downbeats. |
| `--no-words`, `--no-grid` | | Skip a step. |
| `--meter N` | from the downbeats | Force N beats per bar. |
| `--grid-model` | `final0` | beat_this model: `final0` (78 MB) or `small0` (8 MB, faster on old CPUs). |
| `--language` | `en` when aligning | Lyric language code. |

Speed on CPU: stems are the slow part. Expect several minutes per song with the default
`fast` settings on a typical laptop, and much longer with `--quality best`.

## Section marks and timing corrections

With marks, Whisper hears each section on its own with only that section's lyrics, so a
passage can't land elsewhere in the song. Backing lines in (parentheses) are always timed
(Denae, 2026-12-25). Without marks they cost a little accuracy on Count Down (68 edges over
300 ms instead of 63), so marks are still the better route.

Aligned words are then corrected (`refine_words`): a lost word borrows from the same words
elsewhere in the song, a first word that swallowed a pause is cut back, boundaries shift by
the model's usual error (`MODEL_FIX`), and edges move onto dips in the vocal within 120 ms.
The untouched timing stays in each word's `raw`.

Measured on one song timed by ear (255 words, 510 edges, 2026-12-25): edges more than
300 ms off went from 116 (small, whole song, before) to 44 (medium, exact marks, all
corrections). `MODEL_FIX` was tuned on that same song, so refit it when more songs exist.

## Also accepted by the app

**⏱ Load word timing** also reads WhisperX output (`segments[].words` / `word_segments`)
and stable-ts / faster-whisper JSON, keeping their confidence scores.

## Words that aren't on the lyric sheet

Before timing your lyrics, the script listens once without them (Whisper transcribe, same model) and
compares what it heard with the sheet. A phrase it heard clearly between two lyric words, with no sheet
words left over there, is sung but missing from the sheet: it is timed with the rest and comes back
with `"extra": true`, and the app shows it in amber so you can add it to the sheet or dismiss it. This
adds one listening pass (about 1.5 minutes on a CPU for a 4-minute song). Lines in ( ) are timed like
any other line, unless they only name a section, such as `(Chorus)`.
