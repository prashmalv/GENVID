"""Module 3 — India: POSH Framework. Narration verbatim.

The most statute-heavy module. Two rules applied strictly:
  * the Act's formal long title is shown exactly as the narration says it
  * the statutory periods (3 months, 90 days) are never shown without the
    narration's own caveat about extensions in specified circumstances
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rlai_kit import assemble, verify_verbatim

MOD = "module3"
units = json.load(open(f"projects/rlai-posh-training/assets/audio/{MOD}/units.json"))

CUES = [6.5, 12.5, 16.5, 20.0, 34.5, 49.5, 56.5, 67.5, 82.5, 97.5, 111.5, 115.5]
TOTAL = 147.0

words = assemble(MOD, units, CUES, TOTAL)
verify_verbatim(3, words)


def at(phrase):
    toks = [re.sub(r"[^a-z']", "", t.lower()) for t in phrase.split()]
    clean = [re.sub(r"[^a-z']", "", x["w"].lower()) for x in words]
    for i in range(len(clean) - len(toks) + 1):
        if clean[i:i + len(toks)] == toks:
            return words[i]["s"]
    raise SystemExit(f"phrase not found: {phrase!r}")


props = {
    "audioSrc": "rlai/module3.wav",
    "durationSeconds": TOTAL,
    "moduleLabel": "MODULE 3 · INDIA — POSH FRAMEWORK",
    "words": words,
    "scenes": [
        {"type": "open", "start": 0.0, "end": 11.0,
         "eyebrow": "RLAI · Module 3", "title": "INDIA\nPOSH FRAMEWORK",
         "sub": "Let us now look at India"},

        # the Act's formal long title, assembled exactly as narrated
        {"type": "statute", "start": 11.0, "end": 33.0,
         "eyebrow": "The statute",
         "parts": [
             {"text": "The Sexual Harassment of Women at Workplace",
              "at": at("The Sexual Harassment of Women")},
             {"text": "Prevention, Prohibition and Redressal",
              "at": at("Prevention, Prohibition and Redressal")},
             {"text": "Act, 2013", "at": at("Act, 2013")},
         ],
         "alias": "the POSH Act",
         "aliasAt": at("commonly known as")},

        {"type": "closing", "start": 33.0, "end": 48.0, "ground": "paper",
         "big": "A statutory framework",
         "small": "for prevention and redressal of sexual harassment\nof women at the workplace",
         "smallAt": at("for prevention and redressal")},

        # who the complaint goes to
        {"type": "journey", "start": 48.0, "end": 66.0,
         "eyebrow": "Making a statutory complaint",
         "steps": [
             {"label": "Internal Committee", "icon": "group",
              "at": at("For applicable organizations"),
              "details": [
                  {"text": "An important part of this framework",
                   "at": at("is an important part")},
                  {"text": "For applicable organizations",
                   "at": at("For applicable organizations")},
              ]},
             {"label": "Designated process", "icon": "route",
              "at": at("An employee who wants"),
              "details": [
                  {"text": "The organization's designated POSH or Internal Committee process",
                   "at": at("should use the")},
              ]},
         ]},

        # the periods — caveat travels with them
        {"type": "statutory_timeline", "start": 66.0, "end": 96.0,
         "eyebrow": "Statutory periods under the Act",
         "markers": [
             {"title": "The incident", "big": "", "sub": "or the last incident in a series",
              "at": at("Under the Act")},
             {"title": "Complaint", "big": "3 months",
              "sub": "a complaint is ordinarily made within three months of the incident",
              "at": at("within three months")},
             {"title": "Inquiry", "big": "90 days",
              "sub": "for completion of the inquiry under Section 11",
              "at": at("provides a 90-day period")},
         ],
         "footnote": "Subject to statutory provisions allowing an extension in specified circumstances.",
         "footnoteAt": at("subject to statutory provisions")},

        {"type": "closing", "start": 96.0, "end": 110.0, "ground": "paper",
         "big": "Confidentiality",
         "small": "is also an important statutory requirement",
         "smallAt": at("is also an important")},

        # the practical takeaway
        {"type": "chips3", "start": 110.0, "end": 140.0,
         "eyebrow": "The practical takeaway is simple",
         "heading": "Know the channel. Preserve the facts.\nUse the proper process.",
         "items": [
             {"label": "Know your organization's\nPOSH channel", "icon": "route",
              "at": at("Know your organization's")},
             {"label": "Preserve relevant facts", "icon": "flag",
              "at": at("preserve relevant facts")},
             {"label": "Raise concerns through\nthe proper process", "icon": "speech",
              "at": at("and raise concerns")},
         ]},

        {"type": "endcard", "start": 140.0, "end": TOTAL,
         "mark": "RLAI", "title": "Workplace Respect & POSH Training",
         "sub": "Module 3 · India — POSH Framework"},
    ],
}

json.dump(props, open("projects/rlai-posh-training/artifacts/module3_props.json", "w"), indent=2)
print("wrote module3_props.json")
