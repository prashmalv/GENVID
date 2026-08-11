import React from "react";
import { RLAI } from "./theme";

/**
 * The series presenter — a flat vector rig, not a generated image.
 * Because it is drawn from parameters, it is provably identical in all 16
 * modules; only the pose and gesture phase change.
 */
export const Presenter: React.FC<{
  /** 0..1 gesture phase — drives the arm sweep and a small weight shift. */
  gesture?: number;
  height?: number;
  skin?: string;
  hair?: string;
  top?: string;
  /** Mirror the rig so the gesturing arm points at the content, not off-frame. */
  flip?: boolean;
}> = ({ gesture = 0, height = 620, skin = "#E0B084", hair = "#241B14", top = RLAI.teal, flip = false }) => {
  // In SVG's y-down space, -90deg points a downward limb straight out to the
  // right; past that it lifts toward the board.
  const armAngle = -72 - gesture * 48;
  const lean = gesture * 2;
  const breathe = Math.sin(gesture * Math.PI) * 3;
  const topShade = "#166058";

  return (
    <svg viewBox="0 0 300 640" height={height} style={{ overflow: "visible" }}>
      {/* contact shadow — stops the figure from floating on the flat ground */}
      <ellipse cx={150} cy={614} rx={86} ry={11} fill="#000" opacity={0.28} />

      <g
        transform={`translate(0 ${-breathe}) rotate(${lean} 150 610)${
          flip ? " translate(300 0) scale(-1 1)" : ""
        }`}
      >
        {/* far arm, tucked behind the torso */}
        <g transform="translate(114 196) rotate(6)">
          <rect x={-13} y={0} width={26} height={150} rx={13} fill={topShade} />
          <circle cx={0} cy={152} r={14} fill="#C9995F" />
        </g>

        {/* legs */}
        <rect x={122} y={352} width={28} height={244} rx={14} fill="#2B3648" />
        <rect x={152} y={352} width={28} height={244} rx={14} fill="#36435A" />
        {/* shoes read against the ink ground */}
        <path d="M112 586h38v14a6 6 0 01-6 6h-26a6 6 0 01-6-6z" fill={RLAI.slate} />
        <path d="M152 586h38v14a6 6 0 01-6 6h-26a6 6 0 01-6-6z" fill="#7C8AA0" />

        {/* torso — narrower shoulders, shorter body than the first pass */}
        <path
          d="M150 186c-28 0-47 14-51 38l-13 92c-2 15 7 25 22 25h84c15 0 24-10 22-25l-13-92c-4-24-23-38-51-38z"
          fill={top}
        />
        <path d="M150 190v146" stroke={topShade} strokeWidth={2.5} opacity={0.75} />
        <path d="M131 192c7 12 13 18 19 18s12-6 19-18" fill="none" stroke={topShade} strokeWidth={3.5} />

        {/* gesturing arm, presenting toward the board */}
        <g transform={`translate(196 210) rotate(${armAngle})`}>
          <rect x={-13} y={-13} width={26} height={126} rx={13} fill={top} />
          <circle cx={0} cy={118} r={15} fill={skin} />
        </g>

        {/* neck + head — head is ~12% of total height, not 17% */}
        <rect x={139} y={160} width={22} height={32} rx={11} fill="#C9995F" />
        <circle cx={150} cy={128} r={45} fill={skin} />
        <path
          d="M106 126c0-29 20-49 44-49s44 20 44 49c0 5-1 10-3 14-4-22-17-32-41-32s-37 10-41 32c-2-4-3-9-3-14z"
          fill={hair}
        />
        {/* face — deliberately minimal; this is a guide, not a caricature */}
        <circle cx={136} cy={131} r={3.8} fill={RLAI.ink} />
        <circle cx={164} cy={131} r={3.8} fill={RLAI.ink} />
        <path d="M142 148c5 4 11 4 16 0" fill="none" stroke={RLAI.ink} strokeWidth={3} strokeLinecap="round" />
      </g>
    </svg>
  );
};

/** A second, seated figure — used for the "crossing the line" beat. */
export const Walker: React.FC<{ height?: number; color?: string; stride?: number }> = ({
  height = 190,
  color = RLAI.paper,
  stride = 0,
}) => {
  const swing = Math.sin(stride * Math.PI * 2) * 16;
  return (
    <svg viewBox="0 0 110 240" height={height} style={{ overflow: "visible" }}>
      <circle cx={55} cy={30} r={24} fill={color} />
      <path d="M55 60c-18 0-30 10-32 26l-6 46c-1 9 5 15 13 15h50c8 0 14-6 13-15l-6-46c-2-16-14-26-32-26z" fill={color} />
      <g transform={`rotate(${swing} 55 148)`}>
        <rect x={40} y={146} width={16} height={84} rx={8} fill={color} />
      </g>
      <g transform={`rotate(${-swing} 55 148)`}>
        <rect x={58} y={146} width={16} height={84} rx={8} fill={color} opacity={0.75} />
      </g>
    </svg>
  );
};

const ICON: Record<string, React.ReactNode> = {
  speech: (
    <>
      <path d="M6 10a4 4 0 014-4h16a4 4 0 014 4v10a4 4 0 01-4 4H16l-7 6v-6a4 4 0 01-3-4V10z" />
      <path d="M24 18h10a4 4 0 014 4v8a4 4 0 01-4 4h-2v5l-6-5" />
    </>
  ),
  group: (
    <>
      <circle cx={16} cy={16} r={7} />
      <circle cx={32} cy={18} r={5.5} />
      <path d="M5 39c0-7 5-12 11-12s11 5 11 12" />
      <path d="M29 30c6 0 10 4 10 9" />
    </>
  ),
  chat: (
    <>
      <rect x={12} y={5} width={24} height={38} rx={5} />
      <path d="M12 13h24M12 35h24" />
      <circle cx={24} cy={39} r={1.6} />
      <path d="M18 20h12M18 26h8" />
    </>
  ),
  eye: (
    <>
      <path d="M4 24s7-12 20-12 20 12 20 12-7 12-20 12S4 24 4 24z" />
      <circle cx={24} cy={24} r={6} />
    </>
  ),
  flag: (
    <>
      <path d="M12 44V6" />
      <path d="M12 8h22l-5 8 5 8H12" />
    </>
  ),
  hand: (
    <>
      <path d="M18 24V11a3.5 3.5 0 017 0v11" />
      <path d="M25 22V9a3.5 3.5 0 017 0v15" />
      <path d="M32 24v-6a3.5 3.5 0 017 0v14c0 8-6 13-14 13s-13-5-13-13v-8a3.5 3.5 0 017 0" />
    </>
  ),
  route: (
    <>
      <circle cx={11} cy={11} r={5} />
      <circle cx={37} cy={37} r={5} />
      <path d="M11 16v13a8 8 0 008 8h13" />
    </>
  ),
  message: (
    <>
      <path d="M24 6C13 6 4 13.6 4 23c0 5.3 2.9 10 7.4 13.1L10 44l8.4-4.2c1.8.4 3.7.6 5.6.6 11 0 20-7.6 20-17S35 6 24 6z" />
      <path d="M16 22h16M16 29h10" />
    </>
  ),
  video: (
    <>
      <rect x={5} y={13} width={26} height={22} rx={4} />
      <path d="M31 21l12-6v18l-12-6z" />
    </>
  ),
  globe: (
    <>
      <circle cx={24} cy={24} r={18} />
      <path d="M6 24h36" />
      <path d="M24 6c5 5.5 7.5 11.5 7.5 18S29 36.5 24 42c-5-5.5-7.5-11.5-7.5-18S19 11.5 24 6z" />
    </>
  ),
  spark: (
    <>
      <path d="M18 6l3.4 9.6L31 19l-9.6 3.4L18 32l-3.4-9.6L5 19l9.6-3.4L18 6z" />
      <path d="M35 27l1.9 5.1L42 34l-5.1 1.9L35 41l-1.9-5.1L28 34l5.1-1.9L35 27z" />
    </>
  ),
  shield: (
    <>
      <path d="M24 5l16 6v13c0 10-6.8 17.4-16 20-9.2-2.6-16-10-16-20V11l16-6z" />
      <path d="M17 24l5 5 10-10" />
    </>
  ),
};

/** Line icon that draws itself in. `p` is 0..1. */
export const Icon: React.FC<{ name: string; p?: number; size?: number; color?: string }> = ({
  name,
  p = 1,
  size = 48,
  color = RLAI.tealBright,
}) => (
  <svg viewBox="0 0 48 48" width={size} height={size}>
    <g
      fill="none"
      stroke={color}
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - Math.max(0, Math.min(1, p))}
    >
      {ICON[name] ?? ICON.speech}
    </g>
  </svg>
);

/** Flat office band used behind the opening beats. */
export const OfficeBand: React.FC<{ width?: number; opacity?: number }> = ({
  width = 1920,
  opacity = 0.5,
}) => (
  <svg viewBox="0 0 1920 300" width={width} style={{ opacity }}>
    <g fill="none" stroke={RLAI.slate} strokeWidth={3}>
      {[120, 520, 920, 1320, 1720].map((x, i) => (
        <g key={i} transform={`translate(${x} 60)`}>
          <rect x={0} y={120} width={210} height={12} rx={6} fill={RLAI.slate} stroke="none" opacity={0.55} />
          <rect x={20} y={132} width={10} height={70} fill={RLAI.slate} stroke="none" opacity={0.35} />
          <rect x={180} y={132} width={10} height={70} fill={RLAI.slate} stroke="none" opacity={0.35} />
          <rect x={64} y={64} width={82} height={54} rx={5} />
          <path d="M105 118v14M86 132h38" />
        </g>
      ))}
    </g>
  </svg>
);
