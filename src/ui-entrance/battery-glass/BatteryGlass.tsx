// battery-glass — original card (2026-11-02), not from video-shotcraft. Idea from a reference video
// found on Pinterest (a "generative" charging animation): a glass cylinder in the dark with a lightning bolt
// in it, glowing liquid rising inside with bubbles. Here the liquid rises with a moving wavy surface and bubbles, the
// bolt lights up as the liquid passes it, a count and a label sit under the glass, and it flashes when full.
// Use it for energy, "fully charged", progress to a goal, a product's battery claim.
//
// Timeline (30 fps, 150 f):
//   0–16     glass fades in
//   12–110   liquid rises from 8% to `to`, bubbles, count climbs
//   108–126  flash, label switches to `done`
//   …–150    hold, surface keeps moving
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { mixHex, useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const BATTERY_GLASS_DURATION = 150;

// final level (0–100), label while filling and when full
export type BatteryGlassProps = { to: number; label: string; done: string };
export const BATTERY_GLASS_DEFAULTS: BatteryGlassProps = { to: 100, label: 'Şarj oluyor', done: 'Tam dolu' };

const BUBBLES = Array.from({ length: 16 }, (_, i) => ({ x: ((i * 37) % 100) / 100, r: 4 + ((i * 13) % 9), speed: 2.2 + ((i * 7) % 5) * 0.7, phase: (i * 23) % 60 }));

export const BatteryGlass: React.FC<Partial<BatteryGlassProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(BATTERY_GLASS_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#3DFF7A' : brand.accent;
  const INK = own ? '#020403' : brand.ink;
  const PAPER = own ? '#E8FFF0' : brand.paper;

  const CW = v ? 380 : 300, CH = CW * 1.55, R = CW * 0.14;
  const x0 = W / 2 - CW / 2, y0 = H / 2 - CH / 2 - (v ? 60 : 40);
  const target = Math.max(0, Math.min(100, P.to)) / 100;
  const lvl = 0.08 + (target - 0.08) * ramp(frame, 12, 98, EASE.smooth);
  const surf = y0 + CH * (1 - lvl);
  const full = ramp(frame, 108, 18, EASE.out);
  const flash = Math.sin(Math.PI * ramp(frame, 106, 20, EASE.linear));
  const fIn = ramp(frame, 0, 16, EASE.out);
  const boltLit = Math.max(0, Math.min(1, (lvl - 0.35) / 0.25));
  const wave = Array.from({ length: 25 }, (_, i) => {
    const x = x0 + (i / 24) * CW;
    return `${x.toFixed(1)},${(surf + Math.sin(i * 0.7 + frame / 5) * 6 + Math.sin(i * 1.7 - frame / 7) * 3).toFixed(1)}`;
  });
  const liquid = `M${x0},${y0 + CH} L${wave.join(' L')} L${x0 + CW},${y0 + CH}Z`;
  const dark = mixHex(ACC, '#000000', 0.55);

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: W / 2 - CW * 1.6, top: y0 + CH * 0.3 - CW, width: CW * 3.2, height: CW * 3.2, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(ACC, 0.1 + 0.18 * lvl + 0.3 * flash)} 0%, transparent 60%)` }} />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: fIn }}>
        <defs>
          <clipPath id="bg-in"><rect x={x0} y={y0} width={CW} height={CH} rx={R} /></clipPath>
          <linearGradient id="bg-liq" x1="0" y1={surf} x2="0" y2={y0 + CH} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={ACC} /><stop offset="1" stopColor={dark} /></linearGradient>
          <linearGradient id="bg-glass" x1={x0} y1="0" x2={x0 + CW} y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={alpha('#FFFFFF', 0.16)} /><stop offset="0.12" stopColor={alpha('#FFFFFF', 0.05)} /><stop offset="0.8" stopColor={alpha('#FFFFFF', 0.02)} /><stop offset="1" stopColor={alpha('#FFFFFF', 0.12)} />
          </linearGradient>
        </defs>
        {/* terminal */}
        <rect x={W / 2 - CW * 0.16} y={y0 - CW * 0.09} width={CW * 0.32} height={CW * 0.11} rx={8} fill={alpha(PAPER, 0.2)} stroke={alpha(PAPER, 0.35)} strokeWidth={2} />
        <g clipPath="url(#bg-in)">
          <rect x={x0} y={y0} width={CW} height={CH} fill={alpha(ACC, 0.04)} />
          <path d={liquid} fill="url(#bg-liq)" opacity={0.9} style={{ filter: `drop-shadow(0 0 18px ${alpha(ACC, 0.7)})` }} />
          {BUBBLES.map((b, i) => {
            const t = ((frame + b.phase) * b.speed) % (CH * 1.1);
            const by = y0 + CH - t;
            if (by < surf + b.r) return null;
            return <circle key={i} cx={x0 + CW * (0.12 + 0.76 * b.x) + Math.sin((frame + i * 9) / 8) * 5} cy={by} r={b.r} fill="none" stroke={alpha(PAPER, 0.55)} strokeWidth={1.6} />;
          })}
        </g>
        {/* bolt */}
        <path d={`M${W / 2 + CW * 0.06},${y0 + CH * 0.3} L${W / 2 - CW * 0.16},${y0 + CH * 0.54} L${W / 2 - CW * 0.01},${y0 + CH * 0.54} L${W / 2 - CW * 0.07},${y0 + CH * 0.74} L${W / 2 + CW * 0.16},${y0 + CH * 0.47} L${W / 2 + CW * 0.01},${y0 + CH * 0.47} Z`}
          fill={boltLit > 0.5 ? alpha(PAPER, 0.9) : 'none'} stroke={mixHex(ACC, PAPER, boltLit)} strokeWidth={5} strokeLinejoin="round"
          style={{ filter: `drop-shadow(0 0 ${8 + 18 * (boltLit + flash)}px ${alpha(ACC, 0.9)})` }} />
        {/* glass */}
        <rect x={x0} y={y0} width={CW} height={CH} rx={R} fill="url(#bg-glass)" stroke={alpha(PAPER, 0.45)} strokeWidth={3} />
        <rect x={x0 + CW * 0.07} y={y0 + R} width={CW * 0.05} height={CH - R * 2} rx={CW * 0.025} fill={alpha('#FFFFFF', 0.18)} />
        <ellipse cx={W / 2} cy={y0 + CH + 4} rx={CW * 0.42} ry={CW * 0.05} fill={alpha(ACC, 0.25 + 0.3 * lvl)} style={{ filter: 'blur(8px)' }} />
      </svg>
      <div style={{ position: 'absolute', left: 0, width: W, top: y0 + CH + (v ? 60 : 40), textAlign: 'center', opacity: fIn }}>
        <div style={{ ...type(v ? 96 : 80, 300), color: PAPER, fontVariantNumeric: 'tabular-nums', textShadow: `0 0 20px ${alpha(ACC, 0.5)}` }}>{Math.round(lvl * 100)}%</div>
        <div style={{ position: 'relative', ...type(v ? 36 : 30, 600), letterSpacing: '0.14em', marginTop: 6 }}>
          <span style={{ color: alpha(PAPER, 0.7), opacity: 1 - full }}>{P.label}</span>
          <span style={{ position: 'absolute', left: 0, right: 0, color: ACC, opacity: full }}>{P.done}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
