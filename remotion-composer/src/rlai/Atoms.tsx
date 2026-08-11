import React from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, Loop, staticFile, useVideoConfig } from "remotion";
import { RLAI } from "./theme";

/**
 * Stock footage layer. Always sits behind an ink scrim so captions stay legible
 * and the series palette holds — footage is texture here, never the subject.
 * Slightly slowed; looped when the clip is shorter than the beat it sits under.
 */
export const Footage: React.FC<{
  src: string;
  /** clip length in seconds, so short clips loop instead of freezing */
  clipSeconds: number;
  scrim?: number;
  rate?: number;
  cover?: boolean;
}> = ({ src, clipSeconds, scrim = 0.78, rate = 0.85, cover = true }) => {
  const { fps } = useVideoConfig();
  const loopFrames = Math.max(1, Math.floor((clipSeconds / rate) * fps) - 2);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Loop durationInFrames={loopFrames}>
        <OffthreadVideo
          src={staticFile(src)}
          playbackRate={rate}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: cover ? "cover" : "contain",
            filter: "saturate(0.72) contrast(1.03)",
          }}
        />
      </Loop>
      <AbsoluteFill style={{ background: RLAI.ink, opacity: scrim }} />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(15,26,43,0.55) 0%, rgba(15,26,43,0.15) 42%, rgba(15,26,43,0.92) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Fine film grain — keeps large flat fields from reading as dead vector. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.055 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity, mixBlendMode: "overlay" }}>
    <svg width="100%" height="100%">
      <filter id="rlai-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#rlai-grain)" />
    </svg>
  </AbsoluteFill>
);

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.35 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);

/** Horizontal hairline that draws left-to-right. `p` is 0..1 progress. */
export const Rule: React.FC<{
  p: number;
  width: number;
  color?: string;
  thickness?: number;
}> = ({ p, width, color = RLAI.teal, thickness = 4 }) => (
  <div
    style={{
      width: width * Math.max(0, Math.min(1, p)),
      height: thickness,
      background: color,
      borderRadius: thickness,
    }}
  />
);

/** Small letterspaced label used above every headline in the series. */
export const Eyebrow: React.FC<{
  children: React.ReactNode;
  color?: string;
  opacity?: number;
}> = ({ children, color = RLAI.teal, opacity = 1 }) => (
  <div
    style={{
      fontSize: 24,
      fontWeight: 600,
      letterSpacing: "0.28em",
      textTransform: "uppercase",
      color,
      opacity,
    }}
  >
    {children}
  </div>
);

/** Fade + rise, the series' single enter gesture. */
export const Rise: React.FC<{
  p: number;
  distance?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ p, distance = 26, children, style }) => (
  <div
    style={{
      opacity: interpolate(p, [0, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      transform: `translateY(${interpolate(p, [0, 1], [distance, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })}px)`,
      ...style,
    }}
  >
    {children}
  </div>
);
