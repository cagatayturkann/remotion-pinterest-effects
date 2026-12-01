// goal-path — original card (2026-11-02), not from video-shotcraft. Idea from a reference frame the
// found on Pinterest: on a dark floor a glowing ball sits far from a ringed goal dot, a dashed line between them.
// Here the line draws itself, the ball rolls along it (through optional stops) and the goal lights up on arrival.
// Use it for "from today to the goal", a plan's steps, a route.
//
// Timeline (30 fps, 150 f):
//   0–20    ball fades in at the start, start label under it
//   10–30   goal ring and label
//   28–70   dashed line draws from the ball to the goal
//   72–118  ball travels; the line behind it goes, stops light up as it passes
//   116–132 arrival: ring pops, glow bursts, goal label brightens
//   …–150   hold
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const GOAL_PATH_DURATION = 150;

// start and goal labels; stops = labels of waypoints between them (0–3; the path zigzags through them)
export type GoalPathProps = { from: string; to: string; stops: string[] };
export const GOAL_PATH_DEFAULTS: GoalPathProps = { from: 'BUGÜN', to: 'HEDEF', stops: [] };

type Pt = { x: number; y: number };
const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

// polyline helpers: cumulative lengths, point at a distance, the part between two distances
const lengths = (p: Pt[]) => p.reduce<number[]>((acc, q, i) => [...acc, i ? acc[i - 1] + Math.hypot(q.x - p[i - 1].x, q.y - p[i - 1].y) : 0], []);
const at = (p: Pt[], L: number[], d: number): Pt => {
  const dd = Math.max(0, Math.min(L[L.length - 1], d));
  let i = 1;
  while (i < L.length - 1 && L[i] < dd) i++;
  const seg = L[i] - L[i - 1] || 1;
  return lerp(p[i - 1], p[i], (dd - L[i - 1]) / seg);
};
const part = (p: Pt[], L: number[], d0: number, d1: number): Pt[] => {
  if (d1 <= d0) return [];
  return [at(p, L, d0), ...p.filter((_, i) => L[i] > d0 && L[i] < d1), at(p, L, d1)];
};

export const GoalPath: React.FC<Partial<GoalPathProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(GOAL_PATH_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#FFC21A' : brand.accent;
  const BALL = own ? '#FFE7BD' : brand.paper;
  const INK = own ? '#000000' : brand.ink;
  const PAPER = own ? '#FFFFFF' : brand.paper;
  const stops = P.stops.slice(0, 3);

  // geometry: bottom-left to top-right, like the reference
  const S: Pt = v ? { x: W * 0.22, y: H * 0.6 } : { x: W * 0.2, y: H * 0.7 };
  const E: Pt = v ? { x: W * 0.72, y: H * 0.22 } : { x: W * 0.78, y: H * 0.28 };
  const n = stops.length + 2;
  const nx = -(E.y - S.y), ny = E.x - S.x, nl = Math.hypot(nx, ny);
  const amp = (v ? 150 : 130) * (stops.length ? 1 : 0);
  const pts: Pt[] = Array.from({ length: n }, (_, i) => {
    const b = lerp(S, E, i / (n - 1));
    const k = i === 0 || i === n - 1 ? 0 : i % 2 ? 1 : -1;
    return { x: b.x + (nx / nl) * amp * k, y: b.y + (ny / nl) * amp * k };
  });
  const L = lengths(pts);
  const total = L[L.length - 1];

  const R = v ? 62 : 54; // ball radius
  const RR = v ? 46 : 40; // goal ring radius
  const travel = ramp(frame, 72, 46, EASE.smooth);
  const dBall = travel * total;
  const ball = at(pts, L, dBall);
  const drawn = ramp(frame, 28, 42, EASE.out) * total;
  const lineA = dBall + R + 22, lineB = Math.min(drawn, total - RR - 26);
  const dash = part(pts, L, lineA, lineB);
  const arrive = ramp(frame, 116, 16, EASE.out);
  const pop = Math.sin(Math.PI * ramp(frame, 114, 18, EASE.linear));

  const bIn = ramp(frame, 0, 20, EASE.out);
  const gIn = ramp(frame, 10, 20, EASE.out);
  const ballFade = 1 - ramp(frame, 112, 10, EASE.out) * 0.85;
  const lab = (size: number, op: number, glow: number): React.CSSProperties => ({
    ...type(size, 700), color: PAPER, letterSpacing: '0.08em', opacity: op, textAlign: 'center', whiteSpace: 'nowrap',
    textShadow: `0 0 ${14 + 20 * glow}px ${alpha(PAPER, 0.5 + 0.4 * glow)}`,
  });
  const halo = (c: Pt, r: number, col: string, a: number): React.CSSProperties => ({
    position: 'absolute', left: c.x - r, top: c.y - r, width: r * 2, height: r * 2, borderRadius: '50%',
    background: `radial-gradient(circle, ${alpha(col, a)} 0%, ${alpha(col, a * 0.35)} 35%, transparent 70%)`,
  });

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      {/* halos: around the goal (grows on arrival) and around the ball */}
      <div style={{ ...halo(E, (v ? 330 : 300) * (1 + 0.35 * arrive), ACC, 0.1 + 0.18 * arrive), opacity: gIn }} />
      <div style={{ ...halo(ball, v ? 300 : 260, BALL, 0.11), opacity: bIn * ballFade }} />

      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {/* dashes stay fixed in place (offset = start distance) while the visible part grows and shrinks */}
        {dash.length > 1 && (
          <polyline points={dash.map((q) => `${q.x},${q.y}`).join(' ')} fill="none" stroke={alpha(PAPER, 0.9)} strokeWidth={v ? 4 : 3.5}
            strokeDasharray="18 16" strokeDashoffset={-lineA} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${alpha(PAPER, 0.6)})` }} />
        )}
        {/* stops: small dots that light up when the ball has passed */}
        {stops.map((_, i) => {
          const q = pts[i + 1];
          const lit = ramp(dBall, L[i + 1] - 20, 40, EASE.linear);
          return (
            <g key={i} opacity={ramp(frame, 30 + i * 8, 16, EASE.out)}>
              <circle cx={q.x} cy={q.y} r={16 + 4 * lit} fill={alpha(lit > 0.5 ? ACC : PAPER, 0.2 + 0.6 * lit)} stroke={alpha(PAPER, 0.8)} strokeWidth={2.5} />
            </g>
          );
        })}
        {/* goal: ring + dot */}
        <g opacity={gIn} transform={`translate(${E.x} ${E.y}) scale(${(0.8 + 0.2 * gIn + 0.18 * pop).toFixed(4)})`}>
          <circle r={RR} fill="none" stroke={alpha(PAPER, 0.75 + 0.25 * arrive)} strokeWidth={3} />
          <circle r={RR * 0.66} fill={ACC} style={{ filter: `drop-shadow(0 0 ${10 + 24 * arrive}px ${alpha(ACC, 0.9)})` }} />
        </g>
      </svg>

      {/* stop labels */}
      {stops.map((s, i) => {
        const q = pts[i + 1];
        const lit = ramp(dBall, L[i + 1] - 20, 40, EASE.linear);
        return <div key={i} style={{ position: 'absolute', left: q.x + 34, top: q.y - 20, ...lab(v ? 34 : 30, ramp(frame, 34 + i * 8, 16, EASE.out) * (0.6 + 0.4 * lit), lit) }}>{s}</div>;
      })}

      {/* goal label */}
      <div style={{ position: 'absolute', left: E.x - 300, width: 600, top: E.y + RR + 26, ...lab(v ? 58 : 52, gIn * (0.75 + 0.25 * arrive), arrive) }}>{P.to}</div>

      {/* ball, its floor reflection and the start label (fades out once the ball leaves) */}
      <div style={{
        position: 'absolute', left: ball.x - R * 1.1, top: ball.y + R * 1.25, width: R * 2.2, height: R * 0.9, borderRadius: '50%',
        background: `radial-gradient(ellipse, ${alpha(BALL, 0.35)} 0%, transparent 70%)`, filter: 'blur(8px)', opacity: bIn * ballFade,
      }} />
      <div style={{
        position: 'absolute', left: ball.x - R, top: ball.y - R, width: R * 2, height: R * 2, borderRadius: '50%',
        background: `radial-gradient(circle at 34% 32%, #FFFFFF 0%, ${BALL} 45%, ${alpha(BALL, 0.85)} 100%)`,
        boxShadow: `0 0 40px ${alpha(BALL, 0.55)}, 0 0 90px ${alpha(BALL, 0.25)}`,
        opacity: bIn * ballFade, transform: `scale(${(0.7 + 0.3 * bIn - 0.5 * arrive).toFixed(4)})`,
      }} />
      <div style={{ position: 'absolute', left: S.x - 300, width: 600, top: S.y + R + 70, ...lab(v ? 40 : 36, bIn * (1 - ramp(frame, 74, 16, EASE.out)) * 0.85, 0) }}>{P.from}</div>

      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, transparent 45%, ${alpha('#000000', 0.7)} 100%)` }} />
    </AbsoluteFill>
  );
};
