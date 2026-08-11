"""Module 1 — Today's Learning Journey. Narration verbatim from the source script."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rlai_kit import assemble, verify_verbatim

MOD = "module1"
units = json.load(open(f"projects/rlai-posh-training/assets/audio/{MOD}/units.json"))

CUES = [6.5, 12.0, 14.5, 32.0, 34.6, 48.0, 50.3, 63.0, 65.6, 69.8]
TOTAL = 94.0

words = assemble(MOD, units, CUES, TOTAL)
verify_verbatim(1, words)


def at(phrase):
    toks = [re.sub(r"[^a-z']", "", t.lower()) for t in phrase.split()]
    clean = [re.sub(r"[^a-z']", "", x["w"].lower()) for x in words]
    for i in range(len(clean) - len(toks) + 1):
        if clean[i:i + len(toks)] == toks:
            return words[i]["s"]
    raise SystemExit(f"phrase not found: {phrase!r}")


props = {
    "audioSrc": "rlai/module1.wav",
    "durationSeconds": TOTAL,
    "moduleLabel": "MODULE 1 · TODAY'S LEARNING JOURNEY",
    "words": words,
    "scenes": [
        {"type": "open", "start": 0.0, "end": 12.0,
         "eyebrow": "RLAI", "title": "TODAY'S\nLEARNING JOURNEY",
         "sub": "Module 1"},

        {"type": "journey", "start": 12.0, "end": 88.0,
         "eyebrow": "Our learning journey has four objectives",
         "recapAt": 78.0,
         "recapTitle": "Recognize · Understand · Respond · Prevent",
         "steps": [
             {"label": "Recognize", "icon": "eye", "at": at("First, recognize"),
              "details": [
                  {"text": "Sexual harassment", "at": at("sexual harassment")},
                  {"text": "Inappropriate workplace behavior", "at": at("inappropriate workplace behavior")},
                  {"text": "Digital misconduct", "at": at("digital misconduct")},
                  {"text": "Power-related situations", "at": at("power-related situations")},
                  {"text": "Third-party conduct", "at": at("third-party conduct")},
              ]},
             {"label": "Understand", "icon": "globe", "at": at("Second, understand"),
              "details": [
                  {"text": "The key differences between India and the United States",
                   "at": at("the key differences")},
                  {"text": "From a workplace compliance perspective",
                   "at": at("from a workplace compliance")},
              ]},
             {"label": "Respond", "icon": "speech", "at": at("Third, respond"),
              "details": [
                  {"text": "If you experience or witness inappropriate conduct",
                   "at": at("If you experience")},
                  {"text": "What should you actually do?", "at": at("what should you actually")},
              ]},
             {"label": "Prevent", "icon": "shield", "at": at("And finally, prevent"),
              "details": [
                  {"text": "Not just about responding to complaints",
                   "at": at("not just about responding")},
                  {"text": "Creating a culture where inappropriate behavior is less likely to happen",
                   "at": at("creating a culture")},
              ]},
         ]},

        {"type": "endcard", "start": 88.0, "end": TOTAL,
         "mark": "RLAI", "title": "Workplace Respect & POSH Training",
         "sub": "Module 1 · Today's Learning Journey"},
    ],
}

json.dump(props, open("projects/rlai-posh-training/artifacts/module1_props.json", "w"), indent=2)
print("wrote module1_props.json")
