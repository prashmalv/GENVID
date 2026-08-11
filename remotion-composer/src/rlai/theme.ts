/**
 * RLAI training visual system.
 * Authored once here; every one of the 16 modules reads these tokens so the
 * series stitches together as a single training rather than 16 lookalikes.
 */

export const RLAI = {
  ink: "#0F1A2B",
  inkSoft: "#17263C",
  paper: "#F7F5F1",
  paperDim: "#E7E3DC",
  teal: "#1E7F76",
  tealBright: "#2AA79B",
  amber: "#E0A33E",
  slate: "#64748B",
  slateLight: "#94A3B8",
} as const;

/** Motion: restrained. Enters settle, they never bounce. */
export interface SpringConfig {
  damping: number;
  stiffness: number;
  mass: number;
}
export const SPRING: SpringConfig = { damping: 18, stiffness: 120, mass: 1 };
export const SPRING_SOFT: SpringConfig = { damping: 22, stiffness: 90, mass: 1 };

/** 6% safe area on a 1920x1080 canvas. */
export const SAFE = { x: 115, y: 65 } as const;

/** Bottom band reserved for burned-in captions — scene content stays above it. */
export const CAPTION_BAND = 210;

export const FONT_STACK =
  'Inter, "Helvetica Neue", -apple-system, BlinkMacSystemFont, sans-serif';

export const type = {
  eyebrow: {
    fontSize: 24,
    fontWeight: 600,
    letterSpacing: "0.28em",
    textTransform: "uppercase" as const,
  },
  display: { fontSize: 128, fontWeight: 700, letterSpacing: "-0.035em", lineHeight: 1.02 },
  title: { fontSize: 86, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.08 },
  heading: { fontSize: 56, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.15 },
  body: { fontSize: 34, fontWeight: 400, letterSpacing: "-0.005em", lineHeight: 1.45 },
  chip: { fontSize: 30, fontWeight: 600, letterSpacing: "-0.01em", lineHeight: 1.25 },
  small: { fontSize: 24, fontWeight: 400, letterSpacing: "0.01em" },
} as const;
