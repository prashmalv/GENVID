import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { RLAI, SPRING, SPRING_SOFT, SAFE, CAPTION_BAND, FONT_STACK, type, SpringConfig } from "./theme";
import { Grain, Vignette, Rule, Eyebrow, Rise, Footage } from "./Atoms";
import { Presenter, Walker, Icon, OfficeBand } from "./Figures";

/** Local time helper: seconds since this scene started. */
const useLocal = (start: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { t: frame / fps - start, fps, frame };
};

const springAt = (t: number, fps: number, delay = 0, config: SpringConfig = SPRING) =>
  spring({ frame: Math.max(0, (t - delay) * fps), fps, config });

const Ground: React.FC<{ ground?: string; children: React.ReactNode }> = ({ ground, children }) => (
  <AbsoluteFill
    style={{
      background: ground === "paper" ? RLAI.paper : RLAI.ink,
      fontFamily: FONT_STACK,
    }}
  >
    {children}
    <Grain opacity={ground === "paper" ? 0.03 : 0.06} />
    {ground !== "paper" && <Vignette strength={0.4} />}
  </AbsoluteFill>
);

/* ── 1. Opening title ─────────────────────────────────────────────── */
export const OpenScene: React.FC<any> = ({ start, eyebrow, title, sub }) => {
  const { t, fps } = useLocal(start);
  const eb = springAt(t, fps, 0.35, SPRING_SOFT);
  const rule = interpolate(t, [0.7, 1.7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lines = String(title).split("\n");

  return (
    <Ground>
      <div style={{ position: "absolute", left: SAFE.x, top: 300 }}>
        <Rise p={eb}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </Rise>
        <div style={{ height: 30 }} />
        <Rule p={rule} width={210} thickness={5} />
        <div style={{ height: 44 }} />
        {lines.map((ln: string, i: number) => (
          <Rise key={i} p={springAt(t, fps, 1.1 + i * 0.16)} distance={40}>
            <div style={{ ...type.display, color: RLAI.paper }}>{ln}</div>
          </Rise>
        ))}
        <div style={{ height: 40 }} />
        <Rise p={springAt(t, fps, 1.9, SPRING_SOFT)}>
          <div style={{ ...type.body, color: RLAI.slateLight }}>{sub}</div>
        </Rise>
      </div>
      <div style={{ position: "absolute", right: 210, bottom: CAPTION_BAND - 40, opacity: 0.95 }}>
        <Rise p={springAt(t, fps, 1.4, SPRING_SOFT)} distance={60}>
          <Presenter
            flip
            gesture={interpolate(t, [1.6, 3.6], [0.05, 0.7], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
            height={640}
          />
        </Rise>
      </div>
    </Ground>
  );
};

/* ── 2. Ledger — "not on the balance sheet" ───────────────────────── */
export const LedgerScene: React.FC<any> = ({ start, heading, rows, blankRow, rowsStart, blankAt }) => {
  const { t, fps } = useLocal(start);
  const abs = t + start;
  const head = springAt(t, fps, 0.1);

  return (
    <Ground>
      <div style={{ position: "absolute", left: SAFE.x, top: 210, width: 760 }}>
        <Rise p={head}>
          <Eyebrow opacity={0.9}>The part that matters</Eyebrow>
          <div style={{ height: 26 }} />
          <div style={{ ...type.title, color: RLAI.paper }}>{heading}</div>
        </Rise>
      </div>

      {/* ledger card */}
      <div
        style={{
          position: "absolute",
          right: SAFE.x,
          top: 200,
          width: 780,
          background: RLAI.paper,
          borderRadius: 16,
          padding: "44px 48px",
          boxShadow: "0 40px 90px rgba(0,0,0,0.45)",
          transform: `translateY(${interpolate(springAt(t, fps, 0.25), [0, 1], [40, 0])}px)`,
          opacity: springAt(t, fps, 0.25),
        }}
      >
        <div style={{ ...type.small, color: RLAI.slate, letterSpacing: "0.2em", textTransform: "uppercase" }}>
          Balance sheet
        </div>
        <div style={{ height: 26 }} />
        {rows.map((r: string, i: number) => {
          const p = springAt(abs - rowsStart, fps, 0.25 + i * 0.28, SPRING_SOFT);
          return (
            <div
              key={r}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "18px 0",
                borderBottom: `1px solid ${RLAI.paperDim}`,
                opacity: p,
                transform: `translateX(${interpolate(p, [0, 1], [18, 0])}px)`,
              }}
            >
              <span style={{ ...type.chip, color: RLAI.ink, fontWeight: 500 }}>{r}</span>
              {/* abstract value bars — a compliance deck should never show invented figures */}
              <span style={{ display: "flex", gap: 7, alignItems: "center" }}>
                {[0, 1, 2, 3].map((b) => (
                  <span
                    key={b}
                    style={{
                      width: b === 3 ? 26 : 40,
                      height: 12,
                      borderRadius: 6,
                      background: RLAI.paperDim,
                      opacity: interpolate(p, [0, 1], [0, 1]),
                    }}
                  />
                ))}
              </span>
            </div>
          );
        })}
        {/* the row that can't be measured */}
        {(() => {
          const p = springAt(abs - blankAt, fps, 0, SPRING_SOFT);
          const pulse = 0.55 + 0.45 * Math.sin(Math.max(0, abs - blankAt) * 3.4);
          return (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "22px 0 6px",
                opacity: p,
              }}
            >
              <span style={{ ...type.chip, color: RLAI.teal, fontWeight: 700 }}>Respect</span>
              <span style={{ ...type.chip, color: RLAI.teal, opacity: pulse }}>{blankRow}</span>
            </div>
          );
        })()}
        <div style={{ marginTop: 8, height: 4, width: `${100 * springAt(abs - blankAt, fps, 0.15)}%`, background: RLAI.teal, borderRadius: 4 }} />
      </div>

      <div style={{ position: "absolute", left: 0, bottom: CAPTION_BAND - 20 }}>
        <OfficeBand opacity={interpolate(springAt(t, fps, 0.5), [0, 1], [0, 0.32])} />
      </div>
    </Ground>
  );
};

/* ── 3. The single-word statement ─────────────────────────────────── */
export const StatementScene: React.FC<any> = ({ start, big, hit, ground }) => {
  const { t, fps } = useLocal(start);
  const abs = t + start;
  const p = springAt(abs - hit, fps, 0, { damping: 20, stiffness: 140, mass: 1 });
  const rule = interpolate(abs - hit, [0.25, 1.1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // step the display size down so long statements stay inside the safe area
  const len = String(big).length;
  const size = len <= 10 ? 190 : len <= 20 ? 148 : len <= 34 ? 118 : 96;

  return (
    <Ground ground={ground}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            ...type.display,
            fontSize: size,
            maxWidth: 1920 - SAFE.x * 2,
            textAlign: "center",
            color: RLAI.ink,
            opacity: p,
            transform: `scale(${interpolate(p, [0, 1], [0.94, 1])})`,
          }}
        >
          {big}
        </div>
        <div style={{ height: 34 }} />
        <Rule p={rule} width={420} thickness={6} />
      </AbsoluteFill>
    </Ground>
  );
};

/* ── 4. Three example chips ───────────────────────────────────────── */
export const Chips3Scene: React.FC<any> = ({ start, eyebrow, heading, items, footage }) => {
  const { t, fps } = useLocal(start);
  const abs = t + start;

  return (
    <Ground>
      {footage ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: interpolate(t, [0, 1.0], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <Footage src={footage.src} clipSeconds={footage.seconds} scrim={footage.scrim ?? 0.8} />
        </div>
      ) : null}
      <div style={{ position: "absolute", left: SAFE.x, top: 170 }}>
        <Rise p={springAt(t, fps, 0.1)}>
          {eyebrow ? (
            <>
              <Eyebrow>{eyebrow}</Eyebrow>
              <div style={{ height: 24 }} />
            </>
          ) : null}
          <div style={{ ...type.heading, color: RLAI.paper, whiteSpace: "pre-line" }}>{heading}</div>
        </Rise>
      </div>

      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 400,
          display: "flex",
          gap: 34,
        }}
      >
        {items.map((it: any, i: number) => {
          const p = springAt(abs - it.at, fps, 0);
          const draw = interpolate(abs - it.at, [0.1, 0.9], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={i}
              style={{
                flex: 1,
                position: "relative",
                minHeight: 300,
                borderRadius: 18,
                // the slot is always drawn, so the row reads as a set of three
                // from the first frame instead of one card in dead space
                border: `1px dashed rgba(247,245,241,${0.10 * (1 - p)})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: RLAI.inkSoft,
                  border: `1px solid rgba(247,245,241,0.09)`,
                  borderRadius: 18,
                  padding: "40px 36px",
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [34, 0])}px)`,
                }}
              >
                <Icon name={it.icon} p={draw} size={54} />
                <div style={{ height: 30 }} />
                <div style={{ ...type.chip, color: RLAI.paper, whiteSpace: "pre-line", fontSize: 34 }}>
                  {it.label}
                </div>
                <div
                  style={{
                    marginTop: 26,
                    height: 3,
                    width: `${64 * draw}px`,
                    background: RLAI.teal,
                    borderRadius: 3,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Ground>
  );
};

/* ── 5. The line, and someone crossing it ─────────────────────────── */
export const LineScene: React.FC<any> = ({ start, lineAt, crossAt, labelA, labelB }) => {
  const { t, fps } = useLocal(start);
  const abs = t + start;
  const draw = interpolate(abs - lineAt, [0.15, 1.5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cross = interpolate(abs - crossAt, [0, 2.2], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const Y = 620;
  const lineW = 1920 - SAFE.x * 2;
  const walkerX = interpolate(cross, [0, 1], [SAFE.x + 120, SAFE.x + lineW - 300]);
  const crossed = cross > 0.52;

  return (
    <Ground>
      <div style={{ position: "absolute", left: SAFE.x, top: 190, width: 1200 }}>
        <Rise p={springAt(abs - lineAt, fps, 0)}>
          <div style={{ ...type.heading, color: RLAI.paper }}>{labelA}</div>
        </Rise>
        <div style={{ height: 22 }} />
        <Rise p={springAt(abs - crossAt, fps, 0)}>
          <div style={{ ...type.body, color: RLAI.slateLight, fontSize: 38 }}>{labelB}</div>
        </Rise>
      </div>

      {/* the line itself — teal until it is crossed, then amber past the break */}
      <div style={{ position: "absolute", left: SAFE.x, top: Y }}>
        <svg width={lineW} height={64} style={{ overflow: "visible" }}>
          <line x1={0} y1={8} x2={lineW * draw} y2={8} stroke={RLAI.teal} strokeWidth={8} strokeLinecap="round" />
          {/* tick marks give the line a measured, deliberate character */}
          {Array.from({ length: 15 }).map((_, i) => {
            const x = (lineW / 14) * i;
            return x <= lineW * draw ? (
              <line key={i} x1={x} y1={14} x2={x} y2={30} stroke={RLAI.teal} strokeWidth={2} opacity={0.4} />
            ) : null;
          })}
          {crossed && (
            <line
              x1={lineW * 0.52}
              y1={8}
              x2={lineW * draw}
              y2={8}
              stroke={RLAI.amber}
              strokeWidth={8}
              strokeLinecap="round"
              opacity={interpolate(cross, [0.52, 0.75], [0, 1], { extrapolateRight: "clamp" })}
            />
          )}
        </svg>
        <div
          style={{
            marginTop: 26,
            ...type.small,
            fontSize: 22,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: crossed ? RLAI.amber : RLAI.teal,
            opacity: 0.85,
          }}
        >
          {crossed ? "Boundary crossed" : "Professional boundary"}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: walkerX,
          top: Y - 190,
          opacity: interpolate(abs - crossAt, [-0.2, 0.35], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <Walker stride={cross * 3.2} color={crossed ? RLAI.amber : RLAI.paper} height={190} />
      </div>
    </Ground>
  );
};

/* ── 6. Presenter beat ────────────────────────────────────────────── */
export const PresenterScene: React.FC<any> = ({ start, line, enterAt }) => {
  const { t, fps } = useLocal(start);
  const abs = t + start;
  const p = springAt(abs - enterAt, fps, 0, SPRING_SOFT);

  return (
    <Ground>
      <div
        style={{
          position: "absolute",
          left: 150,
          bottom: CAPTION_BAND - 30,
          opacity: p,
          transform: `translateX(${interpolate(p, [0, 1], [-80, 0])}px)`,
        }}
      >
        <Presenter
          gesture={interpolate(abs - enterAt, [0.3, 2.2], [0.1, 0.85], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
          height={600}
        />
      </div>
      <div style={{ position: "absolute", left: 620, top: 300, width: 1080 }}>
        <Rise p={springAt(abs - enterAt, fps, 0.3)} distance={30}>
          <Eyebrow>Your part in it</Eyebrow>
          <div style={{ height: 26 }} />
          <div style={{ ...type.title, color: RLAI.paper, fontSize: 74 }}>{line}</div>
        </Rise>
      </div>
    </Ground>
  );
};

/* ── 6b. Two jurisdictions, side by side ──────────────────────────── */
export const JurisdictionsScene: React.FC<any> = ({ start, eyebrow, panels }) => {
  const { t, fps } = useLocal(start);
  const abs = t + start;

  return (
    <Ground>
      <div style={{ position: "absolute", left: SAFE.x, top: 150 }}>
        <Rise p={springAt(t, fps, 0.05)}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </Rise>
      </div>
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: 290,
          display: "flex",
          gap: 40,
        }}
      >
        {panels.map((pn: any, i: number) => {
          const p = springAt(abs - pn.at, fps, 0);
          return (
            <div
              key={i}
              style={{
                flex: 1,
                position: "relative",
                minHeight: 380,
                background: RLAI.inkSoft,
                border: `1px solid rgba(247,245,241,0.09)`,
                borderRadius: 20,
                padding: "46px 44px",
                overflow: "hidden",
                opacity: p,
                transform: `translateY(${interpolate(p, [0, 1], [34, 0])}px)`,
              }}
            >
              {/* real office footage for this jurisdiction, held well back */}
              {pn.footage ? (
                <div style={{ position: "absolute", inset: 0, borderRadius: 20, overflow: "hidden" }}>
                  <Footage
                    src={pn.footage.src}
                    clipSeconds={pn.footage.seconds}
                    scrim={pn.footage.scrim ?? 0.7}
                  />
                </div>
              ) : null}
              <div
                style={{
                  position: "relative",
                  fontSize: 28,
                  fontWeight: 700,
                  letterSpacing: "0.2em",
                  color: RLAI.tealBright,
                  textTransform: "uppercase",
                }}
              >
                {pn.region}
              </div>
              <div
                style={{
                  position: "relative",
                  marginTop: 20,
                  height: 4,
                  width: 90 * Math.min(1, Math.max(0, (abs - pn.at) / 0.9)),
                  background: RLAI.teal,
                  borderRadius: 4,
                }}
              />
              <div style={{ height: 34 }} />
              <div
                style={{
                  ...type.heading,
                  position: "relative",
                  fontSize: 46,
                  color: RLAI.paper,
                  lineHeight: 1.25,
                }}
              >
                {pn.label}
              </div>
            </div>
          );
        })}
      </div>
    </Ground>
  );
};

/* ── 7. Four-card grid — reused for channels and for objectives ───── */
export const Chips4Scene: React.FC<any> = ({ start, eyebrow, heading, items }) => {
  const { t, fps } = useLocal(start);
  const abs = t + start;

  return (
    <Ground>
      <div style={{ position: "absolute", left: SAFE.x, top: 140, width: 1500 }}>
        <Rise p={springAt(t, fps, 0.05)}>
          <Eyebrow>{eyebrow ?? "What you can actually do"}</Eyebrow>
          {heading ? (
            <>
              <div style={{ height: 22 }} />
              <div style={{ ...type.heading, fontSize: 50, color: RLAI.paper }}>{heading}</div>
            </>
          ) : null}
        </Rise>
      </div>
      <div
        style={{
          position: "absolute",
          left: SAFE.x,
          right: SAFE.x,
          top: heading ? 350 : 300,
          display: "flex",
          gap: 26,
        }}
      >
        {items.map((it: any, i: number) => {
          const p = springAt(abs - it.at, fps, 0);
          const draw = interpolate(abs - it.at, [0.1, 0.85], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={i}
              style={{
                flex: 1,
                position: "relative",
                minHeight: 330,
                borderRadius: 18,
                border: `1px dashed rgba(247,245,241,${0.10 * (1 - p)})`,
              }}
            >
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: RLAI.inkSoft,
                border: `1px solid ${p > 0.5 ? "rgba(42,167,155,0.35)" : "rgba(247,245,241,0.08)"}`,
                borderRadius: 18,
                padding: "38px 30px",
                opacity: p,
                transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`,
              }}
            >
              <Icon name={it.icon} p={draw} size={50} />
              <div style={{ height: 34 }} />
              <div
                style={{
                  // long labels ("NEVER RETALIATE") step down rather than overflow
                  fontSize: it.label.length > 12 ? 32 : it.label.length > 8 ? 37 : 42,
                  fontWeight: 700,
                  letterSpacing: "0.02em",
                  color: RLAI.paper,
                  lineHeight: 1.15,
                }}
              >
                {it.label}
              </div>
              <div style={{ height: 14 }} />
              <div style={{ ...type.small, fontSize: 26, color: RLAI.slateLight, lineHeight: 1.35 }}>
                {it.sub}
              </div>
              <div
                style={{
                  marginTop: 22,
                  height: 3,
                  width: 52 * draw,
                  background: RLAI.teal,
                  borderRadius: 3,
                }}
              />
            </div>
            </div>
          );
        })}
      </div>
    </Ground>
  );
};

/* ── 7b. Four-step journey rail with a detail panel per step ──────── */
export const JourneyScene: React.FC<any> = ({ start, eyebrow, steps, recapAt, recapTitle }) => {
  const { t, fps } = useLocal(start);
  const abs = t + start;
  const W = 1920 - SAFE.x * 2;
  const slot = W / steps.length;
  const railY = 330;

  const lit = steps.map((s: any) => abs >= s.at);
  const activeIdx = lit.lastIndexOf(true);
  const inRecap = typeof recapAt === "number" && abs >= recapAt;
  const active = activeIdx >= 0 ? steps[activeIdx] : null;

  return (
    <Ground>
      <div style={{ position: "absolute", left: SAFE.x, top: 140 }}>
        <Rise p={springAt(t, fps, 0.05)}>
          <Eyebrow>{inRecap ? recapTitle ?? eyebrow : eyebrow}</Eyebrow>
        </Rise>
      </div>

      {/* connector rail */}
      <div style={{ position: "absolute", left: SAFE.x, top: railY + 44 }}>
        <svg width={W} height={6}>
          <line x1={slot / 2} y1={3} x2={W - slot / 2} y2={3}
                stroke="rgba(247,245,241,0.14)" strokeWidth={3} />
          <line
            x1={slot / 2}
            y1={3}
            x2={slot / 2 + Math.max(0, (W - slot)) * (activeIdx < 0 ? 0 : activeIdx / (steps.length - 1))}
            y2={3}
            stroke={RLAI.teal}
            strokeWidth={3}
          />
        </svg>
      </div>

      {steps.map((s: any, i: number) => {
        const p = springAt(abs - s.at, fps, 0);
        const on = lit[i] || inRecap;
        const isActive = !inRecap && i === activeIdx;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: SAFE.x + slot * i,
              top: railY,
              width: slot,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 88,
                height: 88,
                borderRadius: 44,
                background: on ? RLAI.inkSoft : "transparent",
                border: `2px solid ${on ? RLAI.teal : "rgba(247,245,241,0.16)"}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${isActive ? interpolate(Math.min(p, 1), [0, 1], [0.9, 1.12]) : on ? 1 : 0.92})`,
                boxShadow: isActive ? `0 0 44px rgba(42,167,155,0.28)` : "none",
              }}
            >
              <Icon name={s.icon} p={on ? 1 : 0.001} size={44}
                    color={on ? RLAI.tealBright : RLAI.slate} />
            </div>
            <div
              style={{
                marginTop: 22,
                fontSize: 30,
                fontWeight: 600,
                letterSpacing: "0.03em",
                color: on ? RLAI.paper : RLAI.slate,
              }}
            >
              {s.label}
            </div>
          </div>
        );
      })}

      {/* detail for the step being narrated */}
      {active && !inRecap ? (
        <div style={{ position: "absolute", left: SAFE.x, right: SAFE.x, top: 512 }}>
          {(active.details ?? []).map((d: any, i: number) => {
            const dp = springAt(abs - d.at, fps, 0, SPRING_SOFT);
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  // 5 items must clear the caption band at ~y910
                  padding: "7px 0",
                  opacity: dp,
                  transform: `translateX(${interpolate(dp, [0, 1], [22, 0])}px)`,
                }}
              >
                <span style={{ width: 26, height: 3, background: RLAI.teal, borderRadius: 3 }} />
                <span style={{ ...type.body, fontSize: 34, color: RLAI.paper }}>{d.text}</span>
              </div>
            );
          })}
        </div>
      ) : null}
    </Ground>
  );
};

/* ── 7c. One category of conduct, given a full beat ───────────────── */
export const CategoryScene: React.FC<any> = ({
  start, eyebrow, index, total, name, icon, examples, at,
}) => {
  const { t, fps } = useLocal(start);
  const abs = t + start;
  const p = springAt(abs - at, fps, 0);
  const draw = interpolate(abs - at, [0.1, 1.0], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <Ground>
      <div style={{ position: "absolute", left: SAFE.x, top: 130 }}>
        <Rise p={springAt(t, fps, 0.05)}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </Rise>
      </div>

      <div style={{ position: "absolute", left: SAFE.x, top: 260, width: 1600 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 28,
            opacity: p,
            transform: `translateY(${interpolate(p, [0, 1], [26, 0])}px)`,
          }}
        >
          <Icon name={icon} p={draw} size={68} color={RLAI.amber} />
          <div
            style={{
              ...type.small,
              fontSize: 26,
              letterSpacing: "0.24em",
              color: RLAI.slateLight,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </div>
        </div>

        <div style={{ height: 26 }} />
        <div
          style={{
            ...type.display,
            fontSize: 92,
            color: RLAI.paper,
            opacity: p,
            transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`,
          }}
        >
          {name}
        </div>

        <div style={{ height: 20 }} />
        <Rule p={draw} width={190} thickness={5} color={RLAI.amber} />

        <div style={{ height: 46 }} />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, maxWidth: 1560 }}>
          {examples.map((ex: any, i: number) => {
            const ep = springAt(abs - ex.at, fps, 0, SPRING_SOFT);
            return (
              <div
                key={i}
                style={{
                  padding: "16px 28px",
                  borderRadius: 999,
                  background: RLAI.inkSoft,
                  border: `1px solid rgba(224,163,62,0.28)`,
                  ...type.chip,
                  fontSize: 32,
                  fontWeight: 500,
                  color: RLAI.paper,
                  opacity: ep,
                  transform: `translateY(${interpolate(ep, [0, 1], [16, 0])}px)`,
                }}
              >
                {ex.text}
              </div>
            );
          })}
        </div>
      </div>

      {/* position within the four forms */}
      <div style={{ position: "absolute", left: SAFE.x, bottom: CAPTION_BAND + 46, display: "flex", gap: 12 }}>
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            style={{
              width: i + 1 === index ? 42 : 14,
              height: 6,
              borderRadius: 3,
              background: i + 1 === index ? RLAI.amber : "rgba(247,245,241,0.18)",
            }}
          />
        ))}
      </div>
    </Ground>
  );
};

/* ── 7d. A statute's formal title, assembling ─────────────────────── */
export const StatuteScene: React.FC<any> = ({ start, eyebrow, parts, alias, aliasAt }) => {
  const { t, fps } = useLocal(start);
  const abs = t + start;

  return (
    <Ground>
      <div style={{ position: "absolute", left: SAFE.x, top: 150 }}>
        <Rise p={springAt(t, fps, 0.05)}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </Rise>
      </div>

      <div style={{ position: "absolute", left: SAFE.x, top: 290, width: 1640 }}>
        {parts.map((pt: any, i: number) => {
          const p = springAt(abs - pt.at, fps, 0);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 24,
                marginBottom: 14,
                opacity: p,
                transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px)`,
              }}
            >
              <span style={{ width: 30, height: 3, background: RLAI.teal, borderRadius: 3, marginBottom: 16 }} />
              <span
                style={{
                  ...type.title,
                  fontSize: i === 1 ? 54 : 62,
                  color: i === 1 ? RLAI.slateLight : RLAI.paper,
                  fontWeight: i === 1 ? 500 : 700,
                }}
              >
                {pt.text}
              </span>
            </div>
          );
        })}

        {/* the short name everyone actually uses */}
        {(() => {
          const p = springAt(abs - aliasAt, fps, 0);
          return (
            <div
              style={{
                marginTop: 52,
                display: "inline-flex",
                alignItems: "center",
                gap: 22,
                padding: "22px 40px",
                borderRadius: 14,
                background: RLAI.inkSoft,
                border: `1px solid rgba(42,167,155,0.35)`,
                opacity: p,
                transform: `translateY(${interpolate(p, [0, 1], [20, 0])}px)`,
              }}
            >
              <span style={{ ...type.small, fontSize: 26, color: RLAI.slateLight }}>
                commonly known as
              </span>
              <span style={{ ...type.title, fontSize: 60, color: RLAI.tealBright }}>{alias}</span>
            </div>
          );
        })()}
      </div>
    </Ground>
  );
};

/* ── 7e. Statutory timeline — the periods, with the caveat kept ───── */
export const StatutoryTimelineScene: React.FC<any> = ({ start, eyebrow, markers, footnote, footnoteAt }) => {
  const { t, fps } = useLocal(start);
  const abs = t + start;
  const W = 1920 - SAFE.x * 2;
  const axisY = 470;
  const slot = W / markers.length;
  const shown = markers.filter((m: any) => abs >= m.at).length;

  return (
    <Ground>
      <div style={{ position: "absolute", left: SAFE.x, top: 150 }}>
        <Rise p={springAt(t, fps, 0.05)}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </Rise>
      </div>

      <div style={{ position: "absolute", left: SAFE.x, top: axisY }}>
        <svg width={W} height={4}>
          <line x1={0} y1={2} x2={W} y2={2} stroke="rgba(247,245,241,0.14)" strokeWidth={3} />
          <line
            x1={0}
            y1={2}
            x2={W * Math.min(1, shown / markers.length)}
            y2={2}
            stroke={RLAI.teal}
            strokeWidth={3}
          />
        </svg>
      </div>

      {markers.map((m: any, i: number) => {
        const p = springAt(abs - m.at, fps, 0);
        const on = abs >= m.at;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: SAFE.x + slot * i,
              top: axisY - 26,
              width: slot - 34,
            }}
          >
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                background: on ? RLAI.teal : "transparent",
                border: `3px solid ${on ? RLAI.teal : "rgba(247,245,241,0.2)"}`,
              }}
            />
            <div
              style={{
                marginTop: 34,
                opacity: p,
                transform: `translateY(${interpolate(p, [0, 1], [22, 0])}px)`,
              }}
            >
              <div style={{ ...type.small, fontSize: 24, letterSpacing: "0.2em", textTransform: "uppercase", color: RLAI.tealBright }}>
                {m.title}
              </div>
              {m.big ? (
                <div
                  style={{
                    marginTop: 16,
                    ...type.display,
                    fontSize: 76,
                    color: RLAI.paper,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {m.big}
                </div>
              ) : (
                <div style={{ height: 18 }} />
              )}
              <div style={{ marginTop: 14, ...type.body, fontSize: 28, color: RLAI.slateLight, lineHeight: 1.4 }}>
                {m.sub}
              </div>
            </div>
          </div>
        );
      })}

      {/* the statutory caveat travels with the numbers — never shown without it */}
      {footnote ? (
        <div
          style={{
            position: "absolute",
            left: SAFE.x,
            bottom: CAPTION_BAND + 34,
            maxWidth: 1500,
            display: "flex",
            gap: 16,
            opacity: springAt(abs - (footnoteAt ?? 0), fps, 0, SPRING_SOFT),
          }}
        >
          <span style={{ ...type.small, fontSize: 26, color: RLAI.amber }}>*</span>
          <span style={{ ...type.small, fontSize: 26, color: RLAI.slate, lineHeight: 1.45 }}>{footnote}</span>
        </div>
      ) : null}
    </Ground>
  );
};

/* ── 7f. Numbered principles that build ───────────────────────────── */
export const ListScene: React.FC<any> = ({ start, eyebrow, heading, items }) => {
  const { t, fps } = useLocal(start);
  const abs = t + start;

  return (
    <Ground>
      <div style={{ position: "absolute", left: SAFE.x, top: 140, width: 1500 }}>
        <Rise p={springAt(t, fps, 0.05)}>
          <Eyebrow>{eyebrow}</Eyebrow>
          {heading ? (
            <>
              <div style={{ height: 22 }} />
              <div style={{ ...type.heading, fontSize: 50, color: RLAI.paper, whiteSpace: "pre-line" }}>
                {heading}
              </div>
            </>
          ) : null}
        </Rise>
      </div>

      <div style={{ position: "absolute", left: SAFE.x, right: SAFE.x, top: heading ? 330 : 270 }}>
        {items.map((it: any, i: number) => {
          const p = springAt(abs - it.at, fps, 0, SPRING_SOFT);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 30,
                padding: "17px 0",
                borderBottom: `1px solid rgba(247,245,241,${0.07 * p})`,
                opacity: p,
                transform: `translateX(${interpolate(p, [0, 1], [26, 0])}px)`,
              }}
            >
              <span
                style={{
                  ...type.small,
                  fontSize: 26,
                  color: RLAI.tealBright,
                  fontVariantNumeric: "tabular-nums",
                  minWidth: 44,
                }}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span style={{ ...type.heading, fontSize: 44, color: RLAI.paper, fontWeight: 500 }}>
                {it.text}
              </span>
            </div>
          );
        })}
      </div>
    </Ground>
  );
};

/* ── 7g. Knowledge-check question with real think-time ────────────── */
export const QuizScene: React.FC<any> = ({
  start, index, total, question, answer, questionAt, thinkFrom, thinkTo, answerAt, tone,
}) => {
  const { t, fps } = useLocal(start);
  const abs = t + start;
  const qp = springAt(abs - questionAt, fps, 0);
  const ap = springAt(abs - answerAt, fps, 0, { damping: 20, stiffness: 140, mass: 1 });
  const think = interpolate(abs, [thinkFrom, thinkTo], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const revealed = abs >= answerAt;
  const accent = tone === "amber" ? RLAI.amber : RLAI.tealBright;

  return (
    <Ground>
      <div style={{ position: "absolute", left: SAFE.x, top: 150 }}>
        <Rise p={springAt(t, fps, 0.05)}>
          <Eyebrow>
            Knowledge check · Question {index} of {total}
          </Eyebrow>
        </Rise>
      </div>

      <div style={{ position: "absolute", left: SAFE.x, top: 280, width: 1580 }}>
        <div
          style={{
            ...type.title,
            fontSize: 64,
            color: RLAI.paper,
            opacity: qp,
            transform: `translateY(${interpolate(qp, [0, 1], [26, 0])}px)`,
          }}
        >
          {question}
        </div>

        {/* think-time — the pause is the teaching, so it is shown, not hidden */}
        <div style={{ height: 60 }} />
        <div style={{ width: 640, height: 6, background: "rgba(247,245,241,0.10)", borderRadius: 3 }}>
          <div
            style={{
              width: `${(revealed ? 1 : think) * 100}%`,
              height: 6,
              background: revealed ? accent : RLAI.slate,
              borderRadius: 3,
            }}
          />
        </div>
        <div style={{ height: 18 }} />
        <div style={{ ...type.small, fontSize: 24, color: RLAI.slate, opacity: revealed ? 0 : 1 }}>
          Take a moment
        </div>

        <div style={{ height: 42 }} />
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 22,
            padding: "24px 46px",
            borderRadius: 14,
            background: RLAI.inkSoft,
            border: `1px solid ${accent}55`,
            opacity: ap,
            transform: `translateY(${interpolate(ap, [0, 1], [22, 0])}px)`,
          }}
        >
          <span style={{ ...type.small, fontSize: 26, letterSpacing: "0.2em", textTransform: "uppercase", color: RLAI.slateLight }}>
            Answer
          </span>
          <span style={{ ...type.display, fontSize: 64, color: accent }}>{answer}</span>
        </div>
      </div>

      <div style={{ position: "absolute", left: SAFE.x, bottom: CAPTION_BAND + 46, display: "flex", gap: 12 }}>
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            style={{
              width: i + 1 === index ? 42 : 14,
              height: 6,
              borderRadius: 3,
              background: i + 1 === index ? accent : i + 1 < index ? "rgba(42,167,155,0.4)" : "rgba(247,245,241,0.16)",
            }}
          />
        ))}
      </div>
    </Ground>
  );
};

/* ── 8. Closing statement ─────────────────────────────────────────── */
export const ClosingScene: React.FC<any> = ({ start, big, small, smallAt, ground }) => {
  const { t, fps } = useLocal(start);
  const abs = t + start;

  return (
    <Ground ground={ground}>
      <div style={{ position: "absolute", left: SAFE.x, top: 320, width: 1500 }}>
        <Rise p={springAt(t, fps, 0.15)} distance={34}>
          <div style={{ ...type.display, fontSize: 104, color: RLAI.ink }}>{big}</div>
        </Rise>
        <div style={{ height: 40 }} />
        <Rule p={interpolate(t, [0.5, 1.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} width={300} thickness={5} />
        <div style={{ height: 40 }} />
        <Rise p={springAt(abs - smallAt, fps, 0)} distance={24}>
          <div style={{ ...type.body, fontSize: 44, color: RLAI.slate }}>{small}</div>
        </Rise>
      </div>
    </Ground>
  );
};

/* ── 9. End card — identical in every module so they stitch cleanly ─ */
export const EndCardScene: React.FC<any> = ({ start, mark, title, sub }) => {
  const { t, fps } = useLocal(start);
  const p = springAt(t, fps, 0.2, SPRING_SOFT);

  return (
    <Ground>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Rise p={p} distance={22}>
          <div
            style={{
              fontSize: 96,
              fontWeight: 700,
              letterSpacing: "0.24em",
              color: RLAI.paper,
              textAlign: "center",
              paddingLeft: "0.24em",
            }}
          >
            {mark}
          </div>
        </Rise>
        <div style={{ height: 34 }} />
        <Rule p={interpolate(t, [0.5, 1.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} width={260} thickness={4} />
        <div style={{ height: 40 }} />
        <Rise p={springAt(t, fps, 0.85, SPRING_SOFT)} distance={18}>
          <div style={{ ...type.heading, fontSize: 46, color: RLAI.paper, textAlign: "center" }}>{title}</div>
        </Rise>
        <div style={{ height: 22 }} />
        <Rise p={springAt(t, fps, 1.15, SPRING_SOFT)} distance={14}>
          <div style={{ ...type.small, fontSize: 28, color: RLAI.slate, textAlign: "center" }}>{sub}</div>
        </Rise>
      </AbsoluteFill>
    </Ground>
  );
};

export const SCENES: Record<string, React.FC<any>> = {
  open: OpenScene,
  ledger: LedgerScene,
  statement: StatementScene,
  chips3: Chips3Scene,
  line: LineScene,
  presenter: PresenterScene,
  jurisdictions: JurisdictionsScene,
  journey: JourneyScene,
  category: CategoryScene,
  statute: StatuteScene,
  statutory_timeline: StatutoryTimelineScene,
  list: ListScene,
  quiz: QuizScene,
  chips4: Chips4Scene,
  closing: ClosingScene,
  endcard: EndCardScene,
};
