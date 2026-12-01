// calendar-day — original card (2026-11-02), not from video-shotcraft. Idea from a reference video the
// found on Pinterest: a dark month grid of grey day dots; a red glow sits on one day, a line of text under it.
// Here the days pop in, a glow runs across the month from the 1st and stops on the chosen day, which lights up solid,
// then the caption comes in.
// Use it for one day that matters: a race, a launch, a bad day, a deadline.
//
// Timeline (30 fps, 150 f):
//   0–18    month name
//   6–20    weekday row
//   10–50   day dots pop in, in reading order
//   40–90   a glow travels from the 1st to the chosen day
//   88–104  it lands: burst, the day fills, the rest dim
//   100–120 caption
//   …–150   hold, glow breathes
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const CALENDAR_DAY_DURATION = 150;

// month name, weekday heads (Monday first), days in the month, weekday of the 1st (0 = Monday), the day to light, caption
export type CalendarDayProps = { month: string; weekdays: string[]; days: number; offset: number; day: number; caption: string };
export const CALENDAR_DAY_DEFAULTS: CalendarDayProps = {
  month: 'Ocak', weekdays: ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'], days: 31, offset: 3, day: 15,
  caption: 'Kötü bir gün, bütün yılını belirlemez.',
};

export const CalendarDay: React.FC<Partial<CalendarDayProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(CALENDAR_DAY_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#E5322D' : brand.accent;
  const INK = own ? '#050505' : brand.ink;
  const PAPER = own ? '#E8E8E8' : brand.paper;
  const days = Math.max(28, Math.min(31, Math.round(P.days)));
  const off = ((Math.round(P.offset) % 7) + 7) % 7;
  const day = Math.max(1, Math.min(days, Math.round(P.day)));
  const rows = Math.ceil((off + days) / 7);

  const C = v ? 124 : 84, G = v ? 18 : 14; // dot size, gap
  const gw = 7 * C + 6 * G;
  const gx = (W - gw) / 2;
  const gy = v ? H * 0.36 : H * 0.3;
  const cell = (d: number) => {
    const i = off + d - 1;
    return { x: gx + (i % 7) * (C + G) + C / 2, y: gy + Math.floor(i / 7) * (C + G) + C / 2 };
  };

  // the travelling glow: a fractional day index from 1 to `day`
  const t = 1 + (day - 1) * ramp(frame, 40, 50, EASE.smooth);
  const a = cell(Math.floor(t)), b = cell(Math.min(day, Math.floor(t) + 1)), k = t % 1;
  const gp = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  const land = ramp(frame, 88, 16, EASE.out);
  const burst = Math.sin(Math.PI * ramp(frame, 86, 24, EASE.linear));
  const breathe = 0.5 + 0.5 * Math.sin(frame / 11);
  const gOp = ramp(frame, 36, 8, EASE.out);
  const GR = C * (2.2 + 1.6 * burst - 0.6 * land + 0.15 * breathe * land);

  const titleIn = ramp(frame, 0, 18, EASE.out);
  const wdIn = ramp(frame, 6, 14, EASE.out);
  const capIn = ramp(frame, 100, 20, EASE.out);
  const capY = gy + rows * (C + G) + (v ? 120 : 60);

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, width: W, top: gy - (v ? 280 : 200), textAlign: 'center', ...type(v ? 92 : 64, 700), color: PAPER, opacity: titleIn * 0.92, transform: `translateY(${((1 - titleIn) * 20).toFixed(2)}px)` }}>{P.month}</div>
      {P.weekdays.slice(0, 7).map((w, i) => (
        <div key={i} style={{ position: 'absolute', left: gx + i * (C + G), width: C, top: gy - (v ? 90 : 62), textAlign: 'center', ...type(v ? 36 : 26, 500), color: alpha(PAPER, 0.55), opacity: wdIn }}>{w}</div>
      ))}

      {/* the glow, under the dots */}
      <div style={{ position: 'absolute', left: gp.x - GR, top: gp.y - GR, width: GR * 2, height: GR * 2, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(ACC, 0.75)} 0%, ${alpha(ACC, 0.3)} 25%, transparent 62%)`, opacity: gOp, filter: 'blur(4px)' }} />

      {Array.from({ length: days }, (_, d0) => {
        const d = d0 + 1;
        const p = cell(d);
        const pin = ramp(frame, 10 + (off + d0) * 1.1, 12, EASE.overshoot);
        const isDay = d === day;
        const near = Math.max(0, 1 - Math.hypot(p.x - gp.x, p.y - gp.y) / (C * 1.6)) * gOp * (1 - land);
        const fillDay = isDay ? land : 0;
        const dim = isDay ? 0 : land * 0.35;
        return (
          <div key={d} style={{
            position: 'absolute', left: p.x - C / 2, top: p.y - C / 2, width: C, height: C, borderRadius: '50%',
            background: fillDay > 0 ? alpha(ACC, 0.25 + 0.75 * fillDay) : alpha(PAPER, 0.14 + 0.2 * near),
            boxShadow: fillDay > 0 ? `0 0 ${20 + 30 * fillDay}px ${alpha(ACC, 0.7 * fillDay)}` : 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center', ...type(C * 0.38, 600),
            color: fillDay > 0.5 ? '#FFFFFF' : alpha(PAPER, 0.62 + 0.38 * near), fontVariantNumeric: 'tabular-nums',
            opacity: pin * (1 - dim), transform: `scale(${(0.6 + 0.4 * pin + 0.12 * (isDay ? burst : 0)).toFixed(4)})`,
          }}>{d}</div>
        );
      })}

      <div style={{
        position: 'absolute', left: W * 0.08, width: W * 0.84, top: capY, textAlign: 'center', ...type(v ? 52 : 40, 500), color: alpha(PAPER, 0.9),
        opacity: capIn, transform: `translateY(${((1 - capIn) * 18).toFixed(2)}px)`, textWrap: 'balance',
      }}>{P.caption}</div>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, transparent 45%, ${alpha('#000000', 0.6)} 100%)` }} />
    </AbsoluteFill>
  );
};
