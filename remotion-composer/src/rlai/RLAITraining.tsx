import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig, useCurrentFrame, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { RLAI, FONT_STACK } from "./theme";
import { SCENES } from "./Scenes";
import { Captions, Word } from "./Captions";

const { fontFamily } = loadFont();

export interface RLAITrainingProps {
  audioSrc: string;
  durationSeconds: number;
  words: Word[];
  scenes: any[];
  moduleLabel?: string;
}

/** Lower third carried across every module — number + title, in and out early. */
const LowerThird: React.FC<{ label: string }> = ({ label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const o = Math.min(
    interpolate(t, [2.6, 3.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(t, [8.4, 9.1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );
  if (o <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: 115, bottom: 250, opacity: o, display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ width: 8, height: 46, background: RLAI.teal, borderRadius: 4 }} />
      <div style={{ fontFamily: FONT_STACK, fontSize: 27, fontWeight: 600, letterSpacing: "0.06em", color: RLAI.paper }}>
        {label}
      </div>
    </div>
  );
};

export const RLAITraining: React.FC<RLAITrainingProps> = ({
  audioSrc,
  words,
  scenes,
  moduleLabel = "SAMPLE · WORKPLACE RESPECT",
}) => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ background: RLAI.ink, fontFamily: fontFamily || FONT_STACK }}>
      <Audio src={staticFile(audioSrc)} />

      {scenes.map((s, i) => {
        const Comp = SCENES[s.type];
        if (!Comp) return null;
        const from = Math.round(s.start * fps);
        const dur = Math.max(1, Math.round((s.end - s.start) * fps));
        return (
          <Sequence key={i} from={from} durationInFrames={dur} layout="none">
            {/* scenes read absolute time, so pass their own start back in */}
            <AbsoluteFill>
              <Comp {...s} start={0} {...timeShift(s)} />
            </AbsoluteFill>
          </Sequence>
        );
      })}

      <LowerThird label={moduleLabel} />
      <Captions words={words} />
    </AbsoluteFill>
  );
};

/**
 * Scenes are authored against absolute programme time (the narration cues are
 * absolute). Inside a Sequence the frame counter restarts, so rebase every
 * absolute cue on the sequence start.
 */
function timeShift(s: any) {
  const keys = ["hit", "rowsStart", "blankAt", "lineAt", "crossAt", "enterAt", "smallAt", "recapAt", "at", "aliasAt", "footnoteAt", "questionAt", "thinkFrom", "thinkTo", "answerAt"];
  const out: Record<string, any> = {};
  for (const k of keys) {
    if (typeof s[k] === "number") out[k] = s[k] - s.start;
  }
  for (const list of ["items", "panels", "steps", "examples", "parts", "markers"]) {
    if (Array.isArray(s[list])) {
      out[list] = s[list].map((it: any) => ({
        ...it,
        at: it.at - s.start,
        // journey steps carry their own nested detail cues
        ...(Array.isArray(it.details)
          ? { details: it.details.map((d: any) => ({ ...d, at: d.at - s.start })) }
          : {}),
      }));
    }
  }
  return out;
}
