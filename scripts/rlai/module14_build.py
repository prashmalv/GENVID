"""Module 14 — Knowledge Check. Narration verbatim.

The script asks for each answer to be revealed "after a short pause". That
pause is the module's actual teaching, so it is generous (~11s per question)
and visible on screen as a filling bar rather than dead air.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rlai_kit import assemble, verify_verbatim

MOD = "module14"
units = json.load(open(f"projects/rlai-posh-training/assets/audio/{MOD}/units.json"))

CUES = [6.5, 12.5, 28.5, 36.5, 52.5, 60.5, 78.0, 86.5, 102.0, 109.5, 127.0]
TOTAL = 142.0

words = assemble(MOD, units, CUES, TOTAL)
verify_verbatim(14, words)


def at(phrase):
    toks = [re.sub(r"[^a-z']", "", t.lower()) for t in phrase.split()]
    clean = [re.sub(r"[^a-z']", "", x["w"].lower()) for x in words]
    for i in range(len(clean) - len(toks) + 1):
        if clean[i:i + len(toks)] == toks:
            return words[i]["s"]
    raise SystemExit(f"phrase not found: {phrase!r}")


# (scene start, scene end, question cue, answer cue, on-screen question, answer, tone)
QS = [
    (11.0, 35.0, 12.5, 28.5,
     "Can workplace harassment occur through\nWhatsApp, Teams or email?", "Yes", "teal"),
    (35.0, 59.0, 36.5, 52.5,
     "Does an employee have to confront the alleged\nharasser before reporting?", "No", "teal"),
    (59.0, 85.0, 60.5, 78.0,
     "Can inappropriate conduct involving a customer\nor vendor be a workplace concern?", "Yes", "teal"),
    (85.0, 108.0, 86.5, 102.0,
     "Is retaliation acceptable if someone\nmakes a complaint?", "No", "teal"),
    (108.0, 135.0, 109.5, 127.0,
     "Should employees create sexualized AI or\ndeepfake content involving colleagues?", "Absolutely not", "amber"),
]

scenes = [
    {"type": "open", "start": 0.0, "end": 11.0,
     "eyebrow": "RLAI · Module 14", "title": "KNOWLEDGE\nCHECK",
     "sub": "Let's test what you've learned"},
]

for i, (s, e, qat, aat, q, a, tone) in enumerate(QS, start=1):
    scenes.append({
        "type": "quiz", "start": s, "end": e,
        "index": i, "total": 5,
        "question": q, "answer": a, "tone": tone,
        "questionAt": qat,
        # the pause runs from the end of the spoken question to the answer
        "thinkFrom": qat + units[(i - 1) * 2 + 1]["duration"],
        "thinkTo": aat,
        "answerAt": aat,
    })

scenes.append({"type": "endcard", "start": 135.0, "end": TOTAL,
               "mark": "RLAI", "title": "Workplace Respect & POSH Training",
               "sub": "Module 14 · Knowledge Check"})

props = {
    "audioSrc": "rlai/module14.wav",
    "durationSeconds": TOTAL,
    "moduleLabel": "MODULE 14 · KNOWLEDGE CHECK",
    "words": words,
    "scenes": scenes,
}

json.dump(props, open("projects/rlai-posh-training/artifacts/module14_props.json", "w"), indent=2)
print("wrote module14_props.json")
