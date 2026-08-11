"""Module 0 timeline: place verbatim units on cues, derive visual beats, mix audio."""
import json, re, subprocess, wave

OUT = "projects/rlai-posh-training/assets/audio/module0"
units = json.load(open(f"{OUT}/units.json"))
D = [u["duration"] for u in units]

# Cues chosen so every silence has something on screen being read.
CUES = [7.0, 12.4, 18.8, 28.0, 41.0, 46.2, 57.5, 77.5]
TOTAL = 90.0

for i, (c, d) in enumerate(zip(CUES, D)):
    nxt = CUES[i + 1] if i + 1 < len(CUES) else TOTAL
    assert c + d <= nxt, f"unit {i} overruns by {c + d - nxt:.2f}s"
    print(f"u{i:02d}  {c:5.2f} -> {c+d:5.2f}   hold {nxt - (c+d):5.2f}s")

# absolute word timeline
words = []
for u, c in zip(units, CUES):
    for w in u["words"]:
        words.append({"w": w["word"], "s": round(c + w["start"], 3), "e": round(c + w["end"], 3)})


def at(phrase, default=None):
    toks = [re.sub(r"[^a-z']", "", t.lower()) for t in phrase.split()]
    clean = [re.sub(r"[^a-z']", "", x["w"].lower()) for x in words]
    for i in range(len(clean) - len(toks) + 1):
        if clean[i:i + len(toks)] == toks:
            return words[i]["s"]
    if default is not None:
        return default
    raise SystemExit(f"phrase not found: {phrase!r}")


props = {
    "audioSrc": "rlai/module0.wav",
    "durationSeconds": TOTAL,
    "moduleLabel": "MODULE 0 · OPENING",
    "words": words,
    "scenes": [
        {"type": "open", "start": 0.0, "end": 12.4,
         "eyebrow": "RLAI", "title": "WORKPLACE\nRESPECT",
         "sub": "Module 0 · Opening"},

        # "...treated with dignity, respect and professionalism."
        {"type": "chips3", "start": 12.4, "end": 28.0,
         "eyebrow": "In today's session",
         "heading": "An important responsibility\nshared by every employee",
         "footage": {"src": "rlai/clips/pexels_6325851.mp4", "seconds": 11.2, "scrim": 0.80},
         "items": [
             {"label": "Dignity", "icon": "hand", "at": at("dignity")},
             {"label": "Respect", "icon": "group", "at": at("respect and")},
             {"label": "Professionalism", "icon": "shield", "at": at("professionalism")},
         ]},

        # "...the Indian POSH framework ... principles applicable in the United States."
        {"type": "jurisdictions", "start": 28.0, "end": 41.0,
         "eyebrow": "What this training covers",
         "panels": [
             {"region": "India", "label": "The Indian POSH framework", "at": at("the Indian POSH"),
              "footage": {"src": "rlai/clips/pexels_7581202.mp4", "seconds": 13.57, "scrim": 0.68}},
             {"region": "United States", "label": "Key workplace harassment principles",
              "at": at("key workplace harassment"),
              "footage": {"src": "rlai/clips/pexels_7147717.mp4", "seconds": 10.72, "scrim": 0.68}},
         ]},

        # "...WhatsApp messages, Teams meetings, social media and even AI-generated content."
        {"type": "chips4", "start": 41.0, "end": 57.5,
         "eyebrow": "Situations that can arise in modern workplaces",
         "items": [
             {"label": "WhatsApp", "sub": "messages", "icon": "message", "at": at("WhatsApp messages")},
             {"label": "Teams", "sub": "meetings", "icon": "video", "at": at("Teams meetings")},
             {"label": "Social media", "sub": "", "icon": "globe", "at": at("social media")},
             {"label": "AI-generated", "sub": "content", "icon": "spark", "at": at("AI-generated content")},
         ]},

        # "By the end of this session, you should be able to..."
        {"type": "chips4", "start": 57.5, "end": 77.5,
         "eyebrow": "By the end of this session",
         "items": [
             {"label": "Recognize", "sub": "inappropriate workplace conduct", "icon": "eye",
              "at": at("recognize inappropriate")},
             {"label": "Respond", "sub": "how to respond", "icon": "speech",
              "at": at("understand how to respond")},
             {"label": "Report", "sub": "where to report a concern", "icon": "route",
              "at": at("know where to report")},
             {"label": "Never retaliate", "sub": "why retaliation is never acceptable",
              "icon": "shield", "at": at("understand why retaliation")},
         ]},

        {"type": "presenter", "start": 77.5, "end": 84.0,
         "line": "Let's begin.", "enterAt": at("Let's begin")},

        {"type": "endcard", "start": 84.0, "end": 90.0,
         "mark": "RLAI", "title": "Workplace Respect & POSH Training",
         "sub": "Module 0 · Opening"},
    ],
}

json.dump(props, open("projects/rlai-posh-training/artifacts/module0_props.json", "w"), indent=2)

# ---- assemble narration at cues, then duck the music bed underneath ----
inputs, filters, labels = [], [], []
for i, c in enumerate(CUES):
    inputs += ["-i", f"{OUT}/u{i:02d}.wav"]
    filters.append(f"[{i}:a]aresample=48000,adelay={int(c*1000)}|{int(c*1000)}[a{i}]")
    labels.append(f"[a{i}]")
fc = ";".join(filters) + ";" + "".join(labels) + (
    f"amix=inputs={len(CUES)}:normalize=0,apad,atrim=0:{TOTAL},"
    "loudnorm=I=-18:TP=-2:LRA=9,aformat=sample_fmts=s16:sample_rates=48000:channel_layouts=stereo[out]")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", fc,
                "-map", "[out]", f"{OUT}/narration.wav"], check=True)

with wave.open(f"{OUT}/narration.wav") as w:
    print(f"\nnarration.wav {w.getnframes()/w.getframerate():.2f}s | {len(words)} words aligned")
print("wrote module0_props.json")
