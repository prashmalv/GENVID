"""Module 5 — India vs USA. Narration verbatim.

Footage is safe here: the narration is comparative and neutral, so real
office clips sit behind the India / United States panels.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rlai_kit import assemble, verify_verbatim

MOD = "module5"
units = json.load(open(f"projects/rlai-posh-training/assets/audio/{MOD}/units.json"))

CUES = [6.5, 14.0, 27.5, 43.0, 50.0, 56.5, 60.0, 64.0, 68.5, 73.0, 82.0]
TOTAL = 108.0

words = assemble(MOD, units, CUES, TOTAL)
verify_verbatim(5, words)


def at(phrase):
    toks = [re.sub(r"[^a-z']", "", t.lower()) for t in phrase.split()]
    clean = [re.sub(r"[^a-z']", "", x["w"].lower()) for x in words]
    for i in range(len(clean) - len(toks) + 1):
        if clean[i:i + len(toks)] == toks:
            return words[i]["s"]
    raise SystemExit(f"phrase not found: {phrase!r}")


props = {
    "audioSrc": "rlai/module5.wav",
    "durationSeconds": TOTAL,
    "moduleLabel": "MODULE 5 · INDIA vs USA",
    "words": words,
    "scenes": [
        {"type": "open", "start": 0.0, "end": 12.0,
         "eyebrow": "RLAI · Module 5", "title": "INDIA\nvs USA",
         "sub": "How should employees think about both?"},

        {"type": "jurisdictions", "start": 12.0, "end": 42.0,
         "eyebrow": "Two frameworks, one standard of behaviour",
         "panels": [
             {"region": "India", "label": "The POSH Act creates a specific statutory framework",
              "at": at("In India, the POSH Act"),
              "footage": {"src": "rlai/clips/pexels_7581202.mp4", "seconds": 13.57, "scrim": 0.70}},
             {"region": "United States", "label": "Federal anti-discrimination law, including Title VII",
              "at": at("In the United States"),
              "footage": {"src": "rlai/clips/pexels_7147717.mp4", "seconds": 10.72, "scrim": 0.70}},
         ]},

        {"type": "closing", "start": 42.0, "end": 49.5, "ground": "paper",
         "big": "The organizational mechanisms",
         "small": "may therefore look different",
         "smallAt": at("may therefore look different")},

        {"type": "list", "start": 49.5, "end": 80.0,
         "eyebrow": "But from an employee perspective",
         "heading": "The core principle is remarkably similar",
         "items": [
             {"text": "Treat people with respect", "at": at("Treat people with respect")},
             {"text": "Maintain professional boundaries", "at": at("Maintain professional boundaries")},
             {"text": "Report concerns through the appropriate channel", "at": at("Report concerns through")},
             {"text": "Cooperate with legitimate investigations", "at": at("Cooperate with legitimate")},
             {"text": "Never retaliate", "at": at("And never retaliate")},
         ]},

        {"type": "closing", "start": 80.0, "end": 101.0, "ground": "paper",
         "big": "A strong global standard",
         "small": "supported by local legal and procedural requirements",
         "smallAt": at("supported by local legal")},

        {"type": "endcard", "start": 101.0, "end": TOTAL,
         "mark": "RLAI", "title": "Workplace Respect & POSH Training",
         "sub": "Module 5 · India vs USA"},
    ],
}

json.dump(props, open("projects/rlai-posh-training/artifacts/module5_props.json", "w"), indent=2)
print("wrote module5_props.json")
