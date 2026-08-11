"""Module 2 — What Counts as Workplace Harassment. Narration verbatim.

No stock footage of real people in this module: the narration describes
misconduct, and putting identifiable actors under it would imply they are
harassers or victims. Icons and type carry it.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rlai_kit import assemble, verify_verbatim

MOD = "module2"
units = json.load(open(f"projects/rlai-posh-training/assets/audio/{MOD}/units.json"))

CUES = [6.5, 13.5, 30.3, 47.2, 49.5, 64.3, 81.2, 96.0]
TOTAL = 110.0

words = assemble(MOD, units, CUES, TOTAL)
verify_verbatim(2, words)


def at(phrase):
    toks = [re.sub(r"[^a-z']", "", t.lower()) for t in phrase.split()]
    clean = [re.sub(r"[^a-z']", "", x["w"].lower()) for x in words]
    for i in range(len(clean) - len(toks) + 1):
        if clean[i:i + len(toks)] == toks:
            return words[i]["s"]
    raise SystemExit(f"phrase not found: {phrase!r}")


EYEBROW = "Workplace harassment can take many forms"


def category(start, end, index, name, icon, at_phrase, examples):
    return {
        "type": "category", "start": start, "end": end,
        "eyebrow": EYEBROW, "index": index, "total": 4,
        "name": name, "icon": icon, "at": at(at_phrase),
        "examples": [{"text": txt, "at": at(cue)} for txt, cue in examples],
    }


props = {
    "audioSrc": "rlai/module2.wav",
    "durationSeconds": TOTAL,
    "moduleLabel": "MODULE 2 · WHAT COUNTS AS HARASSMENT",
    "words": words,
    "scenes": [
        {"type": "open", "start": 0.0, "end": 12.0,
         "eyebrow": "RLAI", "title": "WHAT COUNTS AS\nWORKPLACE HARASSMENT",
         "sub": "Module 2"},

        category(12.0, 29.0, 1, "Sexual", "flag", "It can be sexual", [
            ("Unwelcome sexual comments", "unwelcome sexual comments"),
            ("Advances", "advances"),
            ("Requests", "requests"),
            ("Touching", "touching"),
            ("Sexualized communication", "sexualized communication"),
        ]),

        category(29.0, 46.0, 2, "Verbal or non-verbal", "speech", "It can be verbal", [
            ("Humiliating remarks", "humiliating remarks"),
            ("Inappropriate jokes", "inappropriate jokes"),
            ("Gestures", "gestures"),
            ("Degrading comments", "degrading comments"),
        ]),

        category(46.0, 63.0, 3, "Digital", "chat", "It can happen digitally", [
            ("Email", "email"),
            ("WhatsApp", "WhatsApp"),
            ("Slack", "Slack"),
            ("Teams", "Teams"),
            ("Direct messages", "direct messages"),
            ("Video calls", "video calls"),
        ]),

        category(63.0, 80.0, 4, "Third parties", "group", "And it can involve", [
            ("Customers", "customers"),
            ("Vendors", "vendors"),
            ("Contractors", "contractors"),
            ("Business partners", "business partners"),
        ]),

        # the principle, verbatim structure preserved
        {"type": "closing", "start": 80.0, "end": 95.0, "ground": "paper",
         "big": "Employees should not assume",
         "small": "that inappropriate behavior becomes acceptable\nsimply because nobody objected immediately",
         "smallAt": at("that inappropriate behavior")},

        {"type": "statement", "start": 95.0, "end": 104.0, "ground": "paper",
         "big": "Professional boundaries matter.", "hit": at("Professional boundaries matter")},

        {"type": "endcard", "start": 104.0, "end": TOTAL,
         "mark": "RLAI", "title": "Workplace Respect & POSH Training",
         "sub": "Module 2 · What Counts as Workplace Harassment"},
    ],
}

json.dump(props, open("projects/rlai-posh-training/artifacts/module2_props.json", "w"), indent=2)
print("wrote module2_props.json")
