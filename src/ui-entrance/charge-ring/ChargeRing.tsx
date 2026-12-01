// charge-ring — original card (2026-11-02), not from video-shotcraft. Idea from a reference video the
// found on Pinterest (a phone charging screen): a dial of fine ticks around a percentage, the ticks lighting up
// as it charges from a few percent to full, glowing green. Here the ticks and an inner arc fill, the number counts up,
// a label sits under it, and at the end the ring flares once.
// Use it for progress to a goal: "100% ready", a launch countdown, training load, anything charging up.
//
// Timeline (30 fps, 120 f):
//   0–16    dial fades in, a few ticks lit
//   12–92   ticks and arc fill, number counts from `from` to `to`
//   90–112  flare, label switches to `done`
//   …–120   hold, glow breathes
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { mixHex, useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const CHARGE_RING_DURATION = 120;

// start and end value, unit after the number, label while filling and when full
export type ChargeRingProps = { from: number; to: number; unit: string; label: string; done: string };
export const CHARGE_RING_DEFAULTS: ChargeRingProps = { from: 3, to: 100, unit: '%', label: 'Şarj oluyor', done: 'Hazır' };

const TICKS = 72;

export const ChargeRing: React.FC<Partial<ChargeRingProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(CHARGE_RING_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#35E07A' : brand.accent;
  const LOW = own ? '#1FA6A0' : mixHex(brand.accent, '#3DA5FF', 0.55);
  const INK = own ? '#000000' : brand.ink;
  const PAPER = own ? '#DFFFEA' : brand.paper;

  const R = v ? 340 : 300;
  const cx = W / 2, cy = H / 2 - (v ? 40 : 10);
  const fill = ramp(frame, 12, 80, EASE.smooth);
  const val = P.from + (P.to - P.from) * fill;
  const share = Math.max(0, Math.min(1, val / Math.max(1, P.to)));
  const col = mixHex(LOW, ACC, share);
  const fin = ramp(frame, 90, 22, EASE.out);
  const flare = Math.sin(Math.PI * ramp(frame, 90, 22, EASE.linear));
  const breathe = 0.5 + 0.5 * Math.sin(frame / 10);
  const fIn = ramp(frame, 0, 16, EASE.out);
  const arcR = R * 0.78, circ = 2 * Math.PI * arcR;

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: cx - R * 1.8, top: cy - R * 1.8, width: R * 3.6, height: R * 3.6, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(col, 0.16 + 0.12 * share + 0.25 * flare)} 0%, transparent 60%)`, opacity: fIn }} />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: fIn }}>
        {Array.from({ length: TICKS }, (_, i) => {
          const a = -Math.PI / 2 + (i / TICKS) * Math.PI * 2;
          const lit = i / TICKS < share;
          const long = i % 6 === 0;
          const r0 = R * (long ? 0.86 : 0.89), r1 = R;
          return (
            <line key={i} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * r1} y2={cy + Math.sin(a) * r1}
              stroke={lit ? col : alpha(PAPER, 0.14)} strokeWidth={long ? 5 : 3.5} strokeLinecap="round"
              style={lit ? { filter: `drop-shadow(0 0 6px ${alpha(col, 0.9)})` } : undefined} />
          );
        })}
        <circle cx={cx} cy={cy} r={arcR} fill="none" stroke={alpha(PAPER, 0.08)} strokeWidth={10} />
        <circle cx={cx} cy={cy} r={arcR} fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" strokeDasharray={`${circ * share} ${circ}`}
          transform={`rotate(-90 ${cx} ${cy})`} style={{ filter: `drop-shadow(0 0 ${10 + 14 * flare}px ${alpha(col, 0.9)})` }} />
        {/* plug notch at the top */}
        <rect x={cx - R * 0.06} y={cy - R * 1.14} width={R * 0.12} height={R * 0.07} rx={4} fill={alpha(PAPER, 0.5)} />
        <rect x={cx - R * 0.04} y={cy - R * 1.19} width={R * 0.08} height={R * 0.05} rx={3} fill={alpha(PAPER, 0.35)} />
      </svg>
      <div style={{ position: 'absolute', left: 0, width: W, top: cy - R * 0.27, textAlign: 'center', ...type(R * 0.44, 300), color: PAPER, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em', textShadow: `0 0 ${20 + 10 * breathe}px ${alpha(col, 0.6)}`, opacity: fIn }}>
        {Math.round(val)}{P.unit}
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: cy + R * 0.22, textAlign: 'center', ...type(R * 0.1, 600), color: alpha(PAPER, 0.75), letterSpacing: '0.14em', opacity: fIn }}>
        <span style={{ opacity: 1 - fin }}>{P.label}</span>
        <span style={{ position: 'absolute', left: 0, right: 0, opacity: fin, color: col }}>{P.done}</span>
      </div>
    </AbsoluteFill>
  );
};
