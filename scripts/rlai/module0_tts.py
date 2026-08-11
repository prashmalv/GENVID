"""Module 0 narration — VERBATIM from RLAI_POSH_Training_Script.md.

Words are never changed. Two production-only adjustments, both allowed by the brief:
  * em-dashes become real pauses (punctuation-only pacing)
  * "RLAI" is fed to the synthesiser as letters so it is pronounced correctly;
    the caption token is merged back to "RLAI" so on-screen text stays exact.
"""
import json, os, subprocess, wave

from piper import PiperVoice
from piper.config import SynthesisConfig

OUT = "projects/rlai-posh-training/assets/audio/module0"
MODELS = os.path.expanduser("~/.piper/models")
VOICE = "en_US-ryan-high"
os.makedirs(OUT, exist_ok=True)

# (text_for_tts, caption_text) — identical unless pronunciation needs a nudge.
UNITS = [
    ("Welcome to R L A I's Workplace Respect and POSH Training.",
     "Welcome to RLAI's Workplace Respect and POSH Training."),
    ("In today's session, we will discuss an important responsibility shared by every employee",
     "In today's session, we will discuss an important responsibility shared by every employee"),
    ("creating a workplace where people are treated with dignity, respect and professionalism.",
     "creating a workplace where people are treated with dignity, respect and professionalism."),
    ("This training covers the Indian POSH framework as well as key workplace harassment principles applicable in the United States.",
     "This training covers the Indian POSH framework as well as key workplace harassment principles applicable in the United States."),
    ("We will also look at situations that can arise in modern workplaces",
     "We will also look at situations that can arise in modern workplaces"),
    ("including WhatsApp messages, Teams meetings, social media and even AI-generated content.",
     "including WhatsApp messages, Teams meetings, social media and even AI-generated content."),
    ("By the end of this session, you should be able to recognize inappropriate workplace conduct, understand how to respond, know where to report a concern, and understand why retaliation is never acceptable.",
     "By the end of this session, you should be able to recognize inappropriate workplace conduct, understand how to respond, know where to report a concern, and understand why retaliation is never acceptable."),
    ("Let's begin.", "Let's begin."),
]


def word_times(alignments, rate, text):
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


def remap(spoken_words, caption_text):
    """Collapse the spelled-out tokens back onto the real caption words."""
    target = caption_text.split()
    if len(spoken_words) == len(target):
        return [{**w, "word": t} for w, t in zip(spoken_words, target)]
    # merge runs of spoken tokens until each caption word is covered
    out, si = [], 0
    for t in target:
        letters = t.replace("'", "").replace("-", "")
        take, consumed = 1, spoken_words[si]["word"].replace("'", "")
        while si + take < len(spoken_words) and len(consumed.replace("'", "")) < len(letters):
            consumed += spoken_words[si + take]["word"].replace("'", "")
            take += 1
        out.append({"word": t,
                    "start": spoken_words[si]["start"],
                    "end": spoken_words[si + take - 1]["end"]})
        si += take
    return out


voice = PiperVoice.load(f"{MODELS}/{VOICE}.onnx", include_alignments=True)
cfg = SynthesisConfig(length_scale=1.14, noise_scale=0.667, noise_w_scale=0.8)

units = []
for i, (tts_text, cap_text) in enumerate(UNITS):
    path = f"{OUT}/u{i:02d}.wav"
    with wave.open(path, "wb") as wf:
        al = voice.synthesize_wav(tts_text, wf, syn_config=cfg, include_alignments=True)
    with wave.open(path) as wf:
        rate, dur = wf.getframerate(), wf.getnframes() / wf.getframerate()
    words = remap(word_times(al, rate, tts_text), cap_text)
    units.append({"index": i, "duration": round(dur, 3), "text": cap_text, "words": words})
    print(f"  u{i:02d} {dur:6.2f}s  {len(words):2d} words | {cap_text[:58]}")

print(f"\nspeech total {sum(u['duration'] for u in units):.2f}s")
json.dump(units, open(f"{OUT}/units.json", "w"), indent=2)
