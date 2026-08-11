import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { RLAI, FONT_STACK } from "./theme";

export interface Word {
  w: string;
  s: number;
  e: number;
}

/**
 * Burned-in captions, identical spec in all 16 modules (accessibility +
 * compliance). Groups words into short lines and highlights the spoken word.
 */
export const Captions: React.FC<{ words: Word[]; maxWords?: number }> = ({
  words,
  maxWords = 7,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Chunk into caption lines, breaking on a gap in speech.
  const lines: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const gap = prev ? w.s - prev.e : 0;
    if (cur.length >= maxWords || (prev && gap > 0.45)) {
      if (cur.length) lines.push(cur);
      cur = [];
    }
    cur.push(w);
  });
  if (cur.length) lines.push(cur);

  const active = lines.find((l) => t >= l[0].s - 0.18 && t <= l[l.length - 1].e + 0.5);
  if (!active) return null;

  const start = active[0].s - 0.18;
  const end = active[active.length - 1].e + 0.5;
  const fade = Math.min(
    interpolate(t, [start, start + 0.18], [0, 1], { extrapolateRight: "clamp", extrapolateLeft: "clamp" }),
    interpolate(t, [end - 0.22, end], [1, 0], { extrapolateRight: "clamp", extrapolateLeft: "clamp" })
  );

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 74,
        display: "flex",
        justifyContent: "center",
        opacity: fade,
      }}
    >
      <div
        style={{
          maxWidth: 1400,
          padding: "20px 40px",
          borderRadius: 14,
          background: "rgba(9, 16, 27, 0.82)",
          border: `1px solid rgba(247,245,241,0.10)`,
          backdropFilter: "blur(6px)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0 14px",
          fontFamily: FONT_STACK,
          fontSize: 40,
          fontWeight: 500,
          letterSpacing: "-0.01em",
          lineHeight: 1.3,
        }}
      >
        {active.map((w, i) => {
          const spoken = t >= w.s - 0.03;
          return (
            <span
              key={i}
              style={{
                color: spoken ? RLAI.paper : "rgba(247,245,241,0.45)",
                textShadow: spoken ? `0 0 26px rgba(42,167,155,0.30)` : "none",
                transition: "none",
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
