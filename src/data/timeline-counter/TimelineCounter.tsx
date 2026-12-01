// timeline-counter — original card (2026-11-02), not from video-shotcraft. Idea from a reference frame
// found on Pinterest: a vertical ruler of months on the left, bulging out where the current month sits, a
// round "up" button in the bulge, and on the right a profile name over a big rolling follower count. Here the months
// scroll up through the bulge and the count rolls digit by digit (odometer) in step with them.
// Use it for growth over time: followers, views, kilometres run, money saved.
//
// Timeline (30 fps, 150 f):
//   0–18    ruler, button and profile fade in
//   14–122  months scroll through the bulge; the count rolls from `from` to `to`
//   …–150   hold on the last month, glow breathes
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const TIMELINE_COUNTER_DURATION = 150;

// name (empty = the channel's name), optional avatar (a file in public/), the ruler's labels (first → last), the count
// at the first and at the last label, the word under the count, the blue tick
export type TimelineCounterProps = { name: string; avatar: string; ticks: string[]; from: number; to: number; label: string; verified: boolean };
export const TIMELINE_COUNTER_DEFAULTS: TimelineCounterProps = {
  name: '', avatar: '', ticks: ['Mart 2026', 'Nisan 2026', 'Mayıs 2026', 'Haziran 2026', 'Temmuz 2026', 'Ağustos 2026'],
  from: 120, to: 2704, label: 'Takipçi', verified: true,
};

// one odometer column: digit p of value v rolls to the next digit while the lower digits pass from 9…9 to 0…0
const Digit: React.FC<{ v: number; p: number; size: number }> = ({ v, p, size }) => {
  const q = v / 10 ** p;
  const d = Math.floor(q) % 10;
  const f = p === 0 ? v % 1 : Math.max(0, Math.min(1, (v % 10 ** p) - (10 ** p - 1)));
  return (
    <div style={{ width: size * 0.6, height: size * 1.08, overflow: 'hidden' }}>
      <div style={{ transform: `translateY(${(-f * size * 1.08).toFixed(2)}px)` }}>
        {[d, (d + 1) % 10].map((x, i) => <div key={i} style={{ height: size * 1.08, lineHeight: `${size * 1.08}px`, textAlign: 'center' }}>{x}</div>)}
      </div>
    </div>
  );
};

export const TimelineCounter: React.FC<Partial<TimelineCounterProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(TIMELINE_COUNTER_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#7BE34B' : brand.accent;
  const BLUE = own ? '#3B9BFF' : brand.accent;
  const INK = own ? '#0A0D12' : brand.ink;
  const PAPER = own ? '#FFFFFF' : brand.paper;
  const ticks = P.ticks.length ? P.ticks : ['—'];
  const n = ticks.length;
  const name = P.name || brand.name;

  // layout
  const x0 = v ? 384 : W * 0.36; // the ruler
  const cy = H / 2;
  const S = v ? 230 : 160; // spacing between labels
  const A = v ? 40 : 34, B = v ? 130 : 110; // bulge depth and half height
  const bx = x0 + A + (v ? 80 : 74), BR = v ? 62 : 56; // button
  const gx = v ? bx + BR + 50 : W * 0.56; // right group
  const digits = String(Math.round(Math.max(P.to, P.from))).length;
  const NS = Math.min(v ? 190 : 210, ((v ? W - gx - 50 : W - gx - 140) / (digits * 0.6)));

  const avail = v ? W - gx - 50 : W - gx - 140;
  const NM = Math.min(NS * 0.3, (avail - NS * 0.8) / (Math.max(6, name.length) * 0.58)); // name size: fits beside avatar + tick
  const pos = (n - 1) * ramp(frame, 14, 108, EASE.smooth);
  const val = P.from + (P.to - P.from) * (n > 1 ? pos / (n - 1) : ramp(frame, 14, 108, EASE.smooth));
  const fIn = ramp(frame, 0, 18, EASE.out);
  const shown = Math.max(1, String(Math.floor(val)).length);
  const hop = Math.abs(Math.sin(Math.PI * pos)) * 8; // the chevrons nudge up between months
  const breathe = 0.5 + 0.5 * Math.sin(frame / 12);

  const path = `M ${x0} 0 V ${cy - B} C ${x0} ${cy - B * 0.4} ${x0 + A} ${cy - B * 0.5} ${x0 + A} ${cy} C ${x0 + A} ${cy + B * 0.5} ${x0} ${cy + B * 0.4} ${x0} ${cy + B} V ${H}`;
  const minor = Array.from({ length: n * 5 + 30 }, (_, k) => k - 15).map((k) => cy + (k / 5 - pos) * S).filter((y) => y > -10 && y < H + 10 && Math.abs(y - cy) > B);

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      {/* corner light with a dot screen, like the reference */}
      <div style={{
        position: 'absolute', right: -W * 0.1, top: -H * 0.1, width: W * 0.55, height: H * (v ? 0.45 : 0.9),
        background: `radial-gradient(ellipse at 80% 15%, ${alpha(ACC, 0.32 + 0.06 * breathe)} 0%, transparent 60%)`,
      }} />
      <div style={{
        position: 'absolute', right: 0, top: 0, width: W * 0.4, height: H * (v ? 0.4 : 0.85),
        backgroundImage: `radial-gradient(${alpha(ACC, 0.55)} 1.6px, transparent 2.2px)`, backgroundSize: '14px 14px',
        WebkitMaskImage: 'radial-gradient(ellipse at 90% 10%, black 0%, transparent 65%)', maskImage: 'radial-gradient(ellipse at 90% 10%, black 0%, transparent 65%)',
      }} />
      {/* glow in the bulge */}
      <div style={{ position: 'absolute', left: x0 - 260, top: cy - 260, width: 520, height: 520, borderRadius: '50%', background: `radial-gradient(circle, ${alpha(ACC, 0.18)} 0%, transparent 65%)`, opacity: fIn }} />

      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: fIn }}>
        <defs>
          <linearGradient id="tc-line" x1="0" y1="0" x2="0" y2={H} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={alpha(PAPER, 0.08)} />
            <stop offset={(cy - B * 1.6) / H} stopColor={alpha(PAPER, 0.25)} />
            <stop offset={cy / H} stopColor={ACC} />
            <stop offset={(cy + B * 1.6) / H} stopColor={alpha(PAPER, 0.25)} />
            <stop offset="1" stopColor={alpha(PAPER, 0.08)} />
          </linearGradient>
        </defs>
        {minor.map((y, i) => <line key={i} x1={x0 - 18} x2={x0 - 6} y1={y} y2={y} stroke={alpha(PAPER, 0.22)} strokeWidth={2} />)}
        <path d={path} fill="none" stroke="url(#tc-line)" strokeWidth={v ? 5 : 4} style={{ filter: `drop-shadow(0 0 8px ${alpha(ACC, 0.7)})` }} />
      </svg>

      {/* month labels */}
      {ticks.map((t, i) => {
        const y = cy + (i - pos) * S;
        const d = Math.abs(y - cy);
        if (d > H * 0.6) return null;
        const near = Math.max(0, 1 - d / (S * 0.6));
        const op = Math.max(0, 1 - d / (H * 0.5)) * fIn;
        const FS = v ? 34 : 30;
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: x0 - 46, top: y - 1, width: 26 + near * A, height: 2.5, background: alpha(PAPER, 0.35 + 0.5 * near), opacity: op }} />
            <div style={{
              position: 'absolute', right: W - (x0 - 60), top: y - FS * 0.95, height: FS * 1.9, display: 'flex', alignItems: 'center', padding: `0 ${FS * 0.6}px`,
              borderRadius: FS, background: alpha(PAPER, 0.06 + 0.06 * near), border: `1.5px solid ${alpha(near > 0.5 ? ACC : PAPER, 0.12 + 0.4 * near)}`,
              ...type(FS, 500), color: alpha(PAPER, 0.7 + 0.3 * near), whiteSpace: 'nowrap', opacity: op,
              transform: `scale(${(1 + 0.08 * near).toFixed(4)})`, transformOrigin: 'right center',
            }}>{t}</div>
          </React.Fragment>
        );
      })}

      {/* up button */}
      <div style={{
        position: 'absolute', left: bx - BR, top: cy - BR, width: BR * 2, height: BR * 2, borderRadius: '50%', opacity: fIn,
        background: `radial-gradient(circle at 50% 35%, ${alpha(PAPER, 0.12)} 0%, ${alpha(PAPER, 0.05)} 100%)`,
        boxShadow: `0 0 0 ${BR * 0.3}px ${alpha(PAPER, 0.03)}, inset 0 1px 0 ${alpha(PAPER, 0.15)}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <svg width={BR * 0.7} height={BR * 0.7} viewBox="0 0 24 24" fill="none" stroke={ACC} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"
          style={{ transform: `translateY(${(-hop).toFixed(2)}px)`, filter: `drop-shadow(0 0 6px ${alpha(ACC, 0.8)})` }}>
          <path d="m6 12 6-6 6 6M6 19l6-6 6 6" />
        </svg>
      </div>

      {/* profile + count */}
      <div style={{ position: 'absolute', left: gx, top: cy - NS * 1.25, opacity: fIn, transform: `translateX(${((1 - fIn) * 30).toFixed(2)}px)` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: NS * 0.12, ...type(NM, 700), color: PAPER, whiteSpace: 'nowrap' }}>
          <div style={{ width: NS * 0.46, height: NS * 0.46, borderRadius: '50%', overflow: 'hidden', background: ACC, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {P.avatar ? <Img src={staticFile(P.avatar)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
              <svg width="62%" height="62%" viewBox="0 0 24 24"><circle cx={12} cy={8} r={4.2} fill={INK} /><path d="M3.5 21c0-4.4 3.8-7.4 8.5-7.4s8.5 3 8.5 7.4Z" fill={INK} /></svg>
            )}
          </div>
          {name}
          {P.verified && (
            <svg width={NS * 0.2} height={NS * 0.2} viewBox="0 0 24 24"><path d="M12 1.5l2.6 2 3.2-.3 1 3.1 2.7 1.8-1 3.1 1 3.1-2.7 1.8-1 3.1-3.2-.3-2.6 2-2.6-2-3.2.3-1-3.1-2.7-1.8 1-3.1-1-3.1L5.2 6.3l1-3.1 3.2.3Z" fill={BLUE} /><path d="m8 12 2.8 2.8L16.5 9" fill="none" stroke={own ? '#FFFFFF' : INK} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
          )}
        </div>
        <div style={{ display: 'flex', marginTop: NS * 0.1, ...type(NS, 500), color: PAPER, fontVariantNumeric: 'tabular-nums', letterSpacing: 0, textShadow: `0 0 30px ${alpha(PAPER, 0.25)}` }}>
          {Array.from({ length: shown }, (_, k) => shown - 1 - k).map((p) => <Digit key={p} v={val} p={p} size={NS} />)}
        </div>
        <div style={{ ...type(NS * 0.22, 500), color: alpha(PAPER, 0.7), marginTop: NS * 0.04 }}>{P.label}</div>
      </div>
    </AbsoluteFill>
  );
};
