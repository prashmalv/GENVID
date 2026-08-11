"""Reusable narration kit for the RLAI series.

synth_units()  -> renders each verbatim unit with Piper + exact word alignments
assemble()     -> places units on cues, mixes music, returns the absolute word list

Words are never altered. Only two production-level adjustments are permitted:
  * em-dashes and sentence breaks become real pauses (punctuation-only pacing)
  * a token may be spelled out for pronunciation while its caption stays exact
"""
import json, os, subprocess, wave

from piper import PiperVoice
from piper.config import SynthesisConfig

MODELS = os.path.expanduser("~/.piper/models")
VOICE = "en_US-ryan-high"
MUSIC = "projects/rlai-posh-training/assets/music/bed.mp3"


def _word_times(alignments, rate, text):
    groups, cur, t = [], [0.0, 0.0], 0.0
    for a in alignments:
        d = int(a.num_samples) / rate
        if a.phoneme == " ":
            if cur[1] > cur[0]:
                groups.append(tuple(cur))
            t += d
            cur = [t, t]
        else:
            if cur[1] == cur[0]:
                cur[0] = t
            t += d
            cur[1] = t
    if cur[1] > cur[0]:
        groups.append(tuple(cur))
    words = text.split()
    if len(groups) != len(words):
        span = t / max(len(words), 1)
        groups = [(i * span, (i + 1) * span) for i in range(len(words))]
    return [{"word": w, "start": s, "end": e} for w, (s, e) in zip(words, groups)]


def _remap(spoken, caption_text):
    target = caption_text.split()
    if len(spoken) == len(target):
        return [{**w, "word": t} for w, t in zip(spoken, target)]
    out, si = [], 0
    for t in target:
        letters = t.replace("'", "").replace("-", "")
        take, acc = 1, spoken[si]["word"].replace("'", "")
        while si + take < len(spoken) and len(acc.replace("'", "")) < len(letters):
            acc += spoken[si + take]["word"].replace("'", "")
            take += 1
        out.append({"word": t, "start": spoken[si]["start"], "end": spoken[si + take - 1]["end"]})
        si += take
    return out


def synth_units(module_id, units, length_scale=1.14):
    """units: list of (tts_text, caption_text). Returns list of dicts with durations+words."""
    out_dir = f"projects/rlai-posh-training/assets/audio/{module_id}"
    os.makedirs(out_dir, exist_ok=True)
    voice = PiperVoice.load(f"{MODELS}/{VOICE}.onnx", include_alignments=True)
    cfg = SynthesisConfig(length_scale=length_scale, noise_scale=0.667, noise_w_scale=0.8)

    res = []
    for i, (tts_text, cap_text) in enumerate(units):
        path = f"{out_dir}/u{i:02d}.wav"
        with wave.open(path, "wb") as wf:
            al = voice.synthesize_wav(tts_text, wf, syn_config=cfg, include_alignments=True)
        with wave.open(path) as wf:
            rate, dur = wf.getframerate(), wf.getnframes() / wf.getframerate()
        res.append({"index": i, "duration": round(dur, 3), "text": cap_text,
                    "words": _remap(_word_times(al, rate, tts_text), cap_text)})
        print(f"  u{i:02d} {dur:6.2f}s  {len(res[-1]['words']):2d}w | {cap_text[:56]}", flush=True)
    print(f"  speech total {sum(u['duration'] for u in res):.2f}s", flush=True)
    json.dump(res, open(f"{out_dir}/units.json", "w"), indent=2)
    return res


def assemble(module_id, units, cues, total, music_volume=0.16):
    """Place units at cues, build narration + ducked mix. Returns absolute word list."""
    out_dir = f"projects/rlai-posh-training/assets/audio/{module_id}"
    for i, (c, u) in enumerate(zip(cues, units)):
        nxt = cues[i + 1] if i + 1 < len(cues) else total
        end = c + u["duration"]
        assert end <= nxt, f"unit {i} overruns next cue by {end - nxt:.2f}s"
        print(f"  u{i:02d} {c:6.2f} -> {end:6.2f}   hold {nxt - end:5.2f}s")

    words = [{"w": w["word"], "s": round(c + w["start"], 3), "e": round(c + w["end"], 3)}
             for u, c in zip(units, cues) for w in u["words"]]

    inputs, filters, labels = [], [], []
    for i, c in enumerate(cues):
        inputs += ["-i", f"{out_dir}/u{i:02d}.wav"]
        filters.append(f"[{i}:a]aresample=48000,adelay={int(c*1000)}|{int(c*1000)}[a{i}]")
        labels.append(f"[a{i}]")
    fc = ";".join(filters) + ";" + "".join(labels) + (
        f"amix=inputs={len(cues)}:normalize=0,apad,atrim=0:{total},"
        "loudnorm=I=-18:TP=-2:LRA=9,aformat=sample_fmts=s16:sample_rates=48000:channel_layouts=stereo[out]")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs,
                    "-filter_complex", fc, "-map", "[out]", f"{out_dir}/narration.wav"], check=True)

    from tools.tool_registry import registry
    registry.discover()
    r = registry._tools["audio_mixer"].execute({
        "operation": "duck",
        "tracks": [
            {"path": f"{out_dir}/narration.wav", "role": "speech", "volume": 1.0},
            {"path": MUSIC, "role": "music", "volume": music_volume,
             "fade_in_seconds": 2.5, "fade_out_seconds": 4.0},
        ],
        "output_path": f"{out_dir}/mix.wav",
    })
    assert r.success, r.error
    print(f"  narration + ducked mix written ({len(words)} words aligned)")
    return words


def verify_verbatim(module_number, words):
    """Fail loudly if the spoken text drifts from the source script."""
    import re
    src = open("RLAI_POSH_Training_Script.md").read()
    m = re.search(rf"## MODULE {module_number}\b.*?\*\*Narration \(verbatim\):\*\*\n(.*?)(\n---|\Z)", src, re.S)
    orig = " ".join(m.group(1).split())
    spoken = " ".join(w["w"] for w in words)
    norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
    ok = norm(orig) == norm(spoken)
    print(f"  VERBATIM MATCH: {ok}  (source {len(orig.split())} tokens, spoken {len(spoken.split())})")
    if not ok:
        import difflib
        for d in list(difflib.unified_diff(orig.split(), spoken.split(), lineterm=""))[:24]:
            print("   ", d)
        raise SystemExit("narration drifted from source — refusing to proceed")
    return ok
