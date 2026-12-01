// day-desk-loop — original card (2026-11-02), not from video-shotcraft. Idea from a reference video the
// found on Pinterest ("keep the daily task"): a figure at a desk in front of a monitor, "DAY 1… DAY 3" counting
// above, a loading bar under it, the chart on the monitor creeping up. Here the figure, desk, chair and monitor are
// our own simple grey drawing; the day counter speeds up, the chart grows a point per day, the bar fills, and the last
// day lands in the accent colour with the bar's label switching to `done`.
// Use it for consistency / habits, a build log, "30 days of…", a challenge.
//
// Timeline (30 fps, 180 f):
//   0–16     scene fades in on day 1
//   12–150   days count up, slow then fast; chart and bar grow; the head nods on each new day
//   150–180  last day in the accent colour, bar label → `done`
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const DAY_DESK_LOOP_DURATION = 180;

// number of days, the word after the number, bar label while loading and when done
export type DayDeskLoopProps = { days: number; word: string; label: string; done: string };
export const DAY_DESK_LOOP_DEFAULTS: DayDeskLoopProps = { days: 30, word: 'GÜN', label: 'Yükleniyor', done: 'Alışkanlık oldu' };

export const DayDeskLoop: React.FC<Partial<DayDeskLoopProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(DAY_DESK_LOOP_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#2BD46B' : brand.accent;
  const INK = own ? '#000000' : brand.ink;
  const PAPER = own ? '#F0F0F0' : brand.paper;
  const days = Math.max(2, Math.round(P.days));

  const t = ramp(frame, 12, 138, (x) => x ** 2.2); // slow start, fast finish
  const day = 1 + Math.floor((days - 1) * t + 1e-6);
  const prevChange = 12 + 138 * ((day - 1) / (days - 1)) ** (1 / 2.2);
  const nod = Math.sin(Math.PI * Math.min(1, Math.max(0, (frame - prevChange) / 8)));
  const done = ramp(frame, 150, 14, EASE.out);
  const fIn = ramp(frame, 0, 16, EASE.out);
  const typing = Math.sin(frame * 1.3) * 1.5;

  // scene drawn on 900×640, scaled to fit
  const K = Math.min((W * (v ? 0.92 : 0.6)) / 900, (H * 0.55) / 640);
  const sx = W / 2 - 450 * K, sy = H * (v ? 0.3 : 0.24);
  const np = Math.min(day, 30);
  const pts = Array.from({ length: np }, (_, i) => {
    const x = 486 + (i / Math.max(1, np - 1)) * 168;
    const y = 300 - 8 - (i / 30) * 70 - Math.sin(i * 1.7) * 6;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const g = (a: number) => alpha(PAPER, a);

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, width: W, top: H * (v ? 0.14 : 0.07), textAlign: 'center', ...type(v ? 110 : 96, 800), color: done > 0.5 ? ACC : PAPER, opacity: fIn, letterSpacing: '0.04em', fontVariantNumeric: 'tabular-nums', textShadow: done > 0.5 ? `0 0 30px ${alpha(ACC, 0.5)}` : 'none' }}>
        {day}. {P.word}
      </div>
      <svg width={900 * K} height={640 * K} viewBox="0 0 900 640" style={{ position: 'absolute', left: sx, top: sy, opacity: fIn }}>
        <defs>
          <linearGradient id="dd-body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={g(0.85)} /><stop offset="1" stopColor={g(0.35)} /></linearGradient>
          <radialGradient id="dd-glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor={alpha(ACC, 0.35)} /><stop offset="1" stopColor={alpha(ACC, 0)} /></radialGradient>
        </defs>
        <ellipse cx={570} cy={250} rx={260} ry={180} fill="url(#dd-glow)" />
        {/* floor */}
        <line x1={60} y1={600} x2={840} y2={600} stroke={g(0.18)} strokeWidth={3} />
        {/* desk */}
        <rect x={300} y={380} width={480} height={18} rx={4} fill={g(0.55)} />
        <rect x={320} y={398} width={12} height={202} fill={g(0.3)} /><rect x={748} y={398} width={12} height={202} fill={g(0.3)} />
        {/* monitor */}
        <rect x={470} y={210} width={200} height={128} rx={8} fill="#0B0D0F" stroke={g(0.6)} strokeWidth={4} />
        <rect x={560} y={338} width={20} height={34} fill={g(0.45)} /><rect x={530} y={372} width={80} height={8} rx={3} fill={g(0.5)} />
        {pts.length > 1 && <polyline points={pts.join(' ')} fill="none" stroke={ACC} strokeWidth={4} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 4px ${alpha(ACC, 0.9)})` }} />}
        {/* keyboard */}
        <rect x={440} y={370} width={110} height={10} rx={3} fill={g(0.7)} />
        {/* chair */}
        <path d="M190 250 Q178 250 178 266 L186 470 Q188 486 204 486 L236 486 Q250 486 250 470 L252 266 Q252 250 238 250Z" fill={g(0.22)} />
        <rect x={200} y={470} width={140} height={20} rx={8} fill={g(0.28)} />
        <rect x={262} y={490} width={14} height={80} fill={g(0.25)} /><path d="M206 590 L332 590 M269 570 L269 590" stroke={g(0.25)} strokeWidth={10} strokeLinecap="round" />
        {/* figure: legs, torso, arm, head */}
        <path d="M262 466 L380 470 L384 590" fill="none" stroke="url(#dd-body)" strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M244 470 Q236 380 300 316" fill="none" stroke="url(#dd-body)" strokeWidth={62} strokeLinecap="round" />
        <path d={`M300 330 L ${392 + typing} 352 L ${452 + typing} 366`} fill="none" stroke={g(0.75)} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        <g transform={`translate(${318 + nod * 4} ${262 + nod * 7})`}>
          <circle r={40} fill="url(#dd-body)" />
          <path d="M14 -30 A40 40 0 0 1 38 10" fill="none" stroke={alpha(ACC, 0.55)} strokeWidth={6} strokeLinecap="round" />
        </g>
      </svg>
      {/* loading bar */}
      <div style={{ position: 'absolute', left: W * 0.14, width: W * 0.72, top: H * (v ? 0.76 : 0.86), opacity: fIn }}>
        <div style={{ height: v ? 16 : 12, borderRadius: 10, background: g(0.12), overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${(((day - 1) / (days - 1)) * 100).toFixed(2)}%`, background: ACC, borderRadius: 10, boxShadow: `0 0 14px ${alpha(ACC, 0.8)}` }} />
        </div>
        <div style={{ position: 'relative', marginTop: 14, ...type(v ? 30 : 24, 600), letterSpacing: '0.06em' }}>
          <span style={{ color: g(0.6), opacity: 1 - done }}>{P.label}…</span>
          <span style={{ position: 'absolute', left: 0, color: ACC, opacity: done }}>{P.done}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
