# RLAI — Workplace Respect & POSH Training

16-module corporate compliance training, 16:9, produced one module at a time and
stitched by the client in an external editor.

**Zero-key production path.** Nothing here calls a paid API. Total cash cost: $0.00.

| Layer | Tool | Cost |
|---|---|---|
| Narration | Piper `en_US-ryan-high`, local | free |
| Motion graphics | Remotion (hand-authored, `remotion-composer/src/rlai/`) | free |
| Presenter | Local SVG vector rig — no image API | free |
| Captions | Word timings from Piper phoneme alignments | free |
| Stock footage | Pexels via `direct_clip_search` | free key |
| Music | Pixabay, keyless (Pixabay Content License) | free |

## Hard rules

1. **Narration is never rewritten.** It is legal/compliance text (POSH Act 2013,
   Title VII, EEOC). `rlai_kit.verify_verbatim()` diffs the spoken word list
   against `RLAI_POSH_Training_Script.md` and aborts the build on any drift.
   Only two production adjustments are permitted, neither of which changes words:
   - em-dashes and sentence breaks become real pauses (punctuation-only pacing)
   - a token may be spelled out for pronunciation while its caption stays exact
     (e.g. `R L A I` is spoken, `RLAI` is displayed)
2. **On-screen text comes only from that module's own narration.** Module 0 says
   "the Indian POSH framework", not "POSH Act 2013" — so the panel says the
   former. No invented statutes, figures, or statistics, even decoratively.
3. **Footage of real people appears only under positive or neutral narration.**
   Never under narration describing harassment or misconduct — that would imply
   the people on screen are harassers or victims. Illustrated figures carry all
   misconduct scenarios.
4. **Captions burned in on every module** (accessibility + compliance).
5. **Every module ends on an identical 1.5s clean hold** so the client's editor
   can cut between modules seamlessly.

## Runtime reality

The verbatim narration totals ~1,600 words ≈ 12 minutes of speech against the
brief's 60-minute target. The agreed resolution is non-narrated on-screen
learning beats — timed card builds and read-and-reflect holds — landing the
series at roughly 30–35 minutes. Modules therefore run shorter than the original
per-module targets by design (Module 0: 1:30 vs 1:30; Module 1: 1:34 vs 2:00).

## Build a module

```bash
source .venv/bin/activate

# 1. synthesise narration + exact word alignments
PYTHONPATH=. python scripts/rlai/module0_tts.py

# 2. place units on cues, mix music, emit Remotion props, verify verbatim
PYTHONPATH=. python scripts/rlai/module0_build.py

# 3. render, then mux the ducked mix
cd remotion-composer
npx remotion render src/index.tsx RLAITraining \
  ../projects/rlai-posh-training/renders/module0_nomusic.mp4 \
  --props=../projects/rlai-posh-training/artifacts/module0_props.json
cd ..
ffmpeg -y -i projects/rlai-posh-training/renders/module0_nomusic.mp4 \
       -i projects/rlai-posh-training/assets/audio/module0/mix.wav \
       -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest \
       projects/rlai-posh-training/renders/RLAI_Module0_Opening.mp4
```

`projects/` is gitignored — renders and audio are regenerable from these scripts.

## Setup notes

- Piper voices download to `~/.piper/models`:
  `python -m piper.download_voices en_US-ryan-high`
- Piper alignments require the `onnx` package (`pip install onnx`).
- Stock footage needs `PEXELS_API_KEY` in `.env` (free at pexels.com/api).

## Scene kit

`remotion-composer/src/rlai/` — the series' private component kit. Atelier-authored
rather than assembled from the stock scene-type catalog, but deliberately reused
across all 16 modules because cross-module consistency is a client requirement.

| Scene | Used for |
|---|---|
| `open` | module title card + presenter entry |
| `chips3` / `chips4` | card grids that build on the spoken word |
| `jurisdictions` | India \| United States side-by-side panels |
| `journey` | multi-step rail with per-step detail (Module 1) |
| `statement` / `closing` | single-line typographic beats |
| `line` | professional-boundary visual |
| `presenter` | illustrated presenter beat |
| `endcard` | the identical bookend every module ends on |

Design tokens and motion config live in `theme.ts`. Decisions and their rationale
are recorded in `projects/rlai-posh-training/artifacts/decision_log.json`.
