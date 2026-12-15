# ShotCaller MV

**Shipping scope (Denae, 2026-12-15): Phase 1 only — shot card designation + PDF export.** `SHOW_PHASES` (dc.js) hides Phases 2–5; `?phases=1` or `localStorage.sc_dev_phases = '1'` brings them back for development (tests for those phases set it). No generation happens in Phase 1.

Music-video shot planner. Started life as a Claude artifact (published single-file page); this repo is the source for its own hosting at https://shotcallermv.com (Vercel, team VANTAGECORP) and growing it.

## Layout
- `src/markup.html` — the whole UI template (dc-runtime markup: `{{ binding }}`, `<sc-if>`, `<sc-for>`, `<sc-raw-select>`, `sc-camel-on-click/change`). Contains the placeholder `@@DC_SCRIPT@@` where dc.js is injected.
- `src/dc.js` — all logic. `class Component extends DCLogic`; `renderVals()` returns every binding the template uses. ~11k lines.
- `dist/index.html` — the built, self-contained page (runtime + template + logic). This is what you host.
- `src/head.html` — static `<head>` tags (title, canonical, Open Graph) that `tools/sethead.py` writes into the outer page of `dist/index.html`, where link-preview crawlers read them. `src/og.png` → `dist/og.png` (1200×630 share image). The name is **ShotCaller MV** everywhere users see it.
- `vercel.json` — Vercel serves `dist/` as-is (no install or build step there; commit the rebuilt `dist/`), www → apex redirect. Push to `main` = production at https://shotcallermv.com.
- `tools/repack2.py` — injects markup + dc.js into an existing bundle (`dist/index.html` is its own template). `tools/shots.js` — seed demo project for tests.
- `tools/prep/prep.py` — Python audio prep (stems via audio-separator, Whisper word alignment via stable-ts against the pasted lyrics, librosa/allin1 beat grid). `run` writes `prep.json`; `serve` is the local service on :8766 the app calls (`_callPrep`). See tools/prep/README.md.
- `tests/*.js` — Playwright scripts (need `npm i`, then `npx playwright install chromium`). `v4.js` currently times out (waits for a "Complete" label); the rest pass. `prep.js` covers word timing + the prep service (mocked); `pace.js` covers Song pace, word-safe cuts, handles/lead-in and Phase 3 auto-trim; `stems.js` covers stem chips, lanes, strip, playback sync; `tx.js` covers the Lyric Transcription page, word popup/nudge, close guard, auto prep on upload and pass 2; `sections.js` covers micro/macro sections from word timing; `genslice.js` covers hidden phases, ⚙ Generation rules, On the beat, lock → nested slices, undo.

## Payments (★ Pro) — same design as VoxPass (denaejustine1113/slice-merge-master)
- Free = 3 songs, counted in this browser (`sc_free_v1`, one slot per song id = audio name + length, `_songId`); exports (`onExport` PDF, `onT4Export`, `onExportCards`) call `_allowExport()`. Pro = unlimited ($9/mo, $79/yr; Denae 2026-12-15).
- `api/index.ts` (one Vercel function; `vercel.json` rewrites `/api/*` to it) + `server/licence.ts`: `POST /api/checkout` (form, plan=monthly|annual), `GET /api/license?session_id=`, `POST /api/license/{activate,validate,deactivate}`, `POST /api/stripe-webhook`, `GET /api/config` → `{ checkout }` (Get Pro greyed until `STRIPE_CHECKOUT=1`; runtime, no rebuild). Keys `SCM-<pi_|sub_ id>-<HMAC>`; Stripe metadata `scm_key`, `scm_email`, `scm_act`. Product tag `shotcaller_pro`. Stripe API `2026-04-22.dahlia`.
- Client: `_initLicense`, `_activateKey`, `_licRecheck` (daily, 7 days offline), `_claimPurchase` (`/?checkout=<session>`), Pro window `proOpen` (`_proVals`), header button `data-probtn`. Licence in `sc_license_v1`.
- Env (Vercel, Production + Preview): `STRIPE_SECRET_KEY`, `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_ANNUAL`, `STRIPE_WEBHOOK_SECRET`, `LICENSE_SIGNING_SECRET` (never change after the first sale), `LICENSE_MAX_ACTIVATIONS` (default 3), `STRIPE_CHECKOUT=1`.
- Pages: `src/pages/{pricing,refunds,privacy}.html` + `legal.css` + `logo.svg` → copied to `dist/` by build.sh (served at /pricing etc. via cleanUrls).
- Tests: `npm run test:api` (Stripe mocked), `node tests/pro.js` (paywall UI, licence API mocked).

## Build
`./build.sh` — syntax-checks dc.js, then rebuilds `dist/index.html`. Always edit `src/`, never `dist/`.
Test pattern: build, then `node tests/<name>.js`. Tests grab the component via the React fiber (`window.__inst`).

## Template quirks (learned the hard way)
- `sc-camel-on-change` fires on every keystroke (React onChange). Controlled `value=` inputs revert typing unless state updates. Pattern for text/time boxes: `sc-camel-default-value` + `data-sync="1" data-v="{{...}}"`; componentDidUpdate syncs `el.value` when not focused. Commit on blur/Enter.
- A `data:` image can't go in a style string; paint `data-p3th` / `data-fxth` elements in componentDidUpdate.
- Time boxes `data-tmask="1"` auto-fill colons (mm:ss:mmm).
- Use the in-app `_ask`, `_notice`, `measureWarn` — never native `alert/confirm` (blocked when hosted as an artifact; `alert` still exists in older code paths).

## Artifact-sandbox leftovers to replace when self-hosting
- `_saveFile(name, blob)` uses `claude.use('downloads')`, falls back to an `<a download>` click — fine outside Claude.
- `_sampleFn()` / `_complete()` bridge to Claude's `sample` API (Auto subject & style, Auto-fill song details, ref-still analysis, cover prompts). Outside Claude these do nothing: replace with a server endpoint (your own API key, server side).
- Project autosave is localStorage + IndexedDB (`mvp_project_v2`, idb keys `clip_<id>`, `ref_<id>_<n>`, `alignment`, `fcut_<id>`, `merged_<id>`). "Save file" writes a `.mvp.json` with audio.

## Product model (so you can navigate dc.js)
- Auto prep (local) is OFF by default (hosted app): `localStorage.sc_local_prep = '1'` / the ⚙ Auto prep popup (`_lpVals`, `LP_STEPS`) turns it on. Off = no localhost calls, prep/word-timing/stem buttons hidden, Auto micro sections shown only with word timing. Tests that cover prep set the flag. `build.sh` copies tools/prep/prep.py + requirements.txt to `dist/prep/` so the setup steps can curl them from https://shotcallermv.com/prep/.
- Phase 1 Sections: Tab 1 Setup (audio + lyrics, step 2 prep dock: ✦ Prep, stem chips → stem lanes under the waveform with a left strip ✕/speaker/S (`_stemView`, `_mix`, `_syncStems`), Beat 1, beat markers). Prep flow: `_autoPrep` runs at audio upload (pass 1: stems + transcription/alignment + grid, dock notices via `_pushDock`); saving the lyric sheet runs `_alignPass2` (same `prepJob`, stems reused). The grid sets Beat 1 only until the user moves it (`beat1Manual`). Lyric modal page 2 = Lyric Transcription (`_txRows`, word popup, `_nudgeWord` moves the whole word, 1 ms short of neighbours) · Tab 2 Micro & Macro (opening Tab 2 builds micro sections from word timing via `_readySections`/`_microFromWords` (first word → last word per header block; a detached bit of the same header's vocals after a rest of ≥ 2 bars becomes an extra micro section with `extraOf`, sharing the header's name and block, and folding into that header's macro); step 2 builds macro sections the first time (`onMacrosFromLyricSections`: bar line before the next section's first word, Intro from Beat 1, Lead-in 0→Beat 1, Lead-out after the last full bar); existing work is never overwritten; step 1 micro + check, step 2 macro + check, step 3 copy to shot cards with split sizes + destination tab) · Tab 3 Shot Cards (1 lip sync, 2 mouth: synced/vocalizing/no sync, 3 special, 4 check durations) · Tab 4 Gaps & ASL (slice gaps by Large/Medium/Small, optionally on the beat).
- Phase 2 Video Prompt Builder (per-card prompt; mouth setting adds a Performance line). Phase 3 Video Shot Editor (clips, fill bar, final cuts). Phase 4 Effects (composite canvas, per-shot/per-clip effects, MediaRecorder export ending at the last clip). Phase 5 Cover Art.
- Card lists are `cardTabs` (first = "All shot cards"); the active tab's cards live in `project.sections`. `_splitOptions()` is the shared split engine (copy step + gap slicing); `_finishSplits` adds the "Song pace" size (`_paceCuts`: verse 2–4 bars, pre-chorus accelerating, chorus 1 bar, from the macro type at the span) and moves every cut out of sung words (`_wordSafe`, needs word timing).
- `_handles()` = J/L handles + Tab 4 `handleSec` (default 1 s) + lip-sync lead-in (1 beat before the first word). Card audio downloads include them and store `genHead/genTail`; `_p3ensureFull` then adds a ready-trimmed clip.
- Card subtypes (Denae): Lip sync `mouth` = lip (words) | vocal (non-words, mouth moves) — "no sync" moved to Special. Special `sub` = act (character performing, no singing) | vocal_still (vocalizing non-words, mouth still). Gap `sub` = broll | broll_vocal (vocalized non-words, no character). `_subOf`, `_genKey` → the six `GEN_TYPES`; `_migrateNoSync` converts old mouth 'none' cards. Render route still comes from the card type (`_routeOf`).
- ⚙ Generation rules (`project.genRules.types[genKey] = { model, max }`): optional, opens on first visit to Tab 3 (`onWfStep`), header button; blank row = no limit. Tab 3 step 4 "On the beat + size": `onBeatAlign`/`_beatAlignPlan` snap lip sync + special edges to free beats. Every lock path goes through `_lockGate`: a card over its max asks, then `_sliceForGen` replaces it with beat-cut pieces (`_sliceCuts`, lyrics via `_pieceLyrics`) that carry `gp`; the original is kept in `project.cardParents[gp]` (2 levels max). The card list renders families as `g.items` (bracket header `data-gphead`, `onGpToggle`, `onGpUndo`). Tab 4 step 4 is "Check & export" (pipeline route/cap/fps checks only with SHOW_PHASES; BPM detection at upload is unchanged).
- Naming rules: no a/b/c suffixes; verses numbered from the lyric sheet; Chorus/Pre-Chorus never numbered (`_normSecName`).

## Next planned work
1. Word timing follow-ups: the prep script, WhisperX/stable-ts import, confidence (`conf`, `shakyWords`), and saving alignment in `.mvp.json` are done. Cut-on-word protection and the beat PDF's cutting rules are done. The shaky-word review UI (Lyric Transcription page) is done. Micro sections from word timing are done. Still to do: split-lyric distribution, vocable → mouth=vocal, single-beat accents on drum fills (needs fill detection).
2. Stems in the app: stems are written to disk by tools/prep but not loaded yet (guide lanes under the waveform, beat detection on the drum stem, grid `sections` → macro).
3. Move from artifact hosting to own domain; replace `sample` calls with a server endpoint.
4. Optional: auto editing-pattern picker (Intensify / Isolate / Reveal / Opposition) — discussed, not approved.
