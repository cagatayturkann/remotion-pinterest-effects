// glass-list-fan — original card (2026-11-02), not from video-shotcraft. Idea from a reference video
// found on Pinterest (a glassy playlist animation): tinted glass rows of a playlist fanning out from one
// point like a hand of cards, glowing in the dark. Here the rows start as one stack, fan out around their left end,
// then one row slides out, lights up and its play button turns to pause.
// Use it for a playlist, a list of episodes / routes / projects, "pick one".
//
// Timeline (30 fps, 150 f):
//   0–16     the stack appears
//   14–60    rows fan out
//   70–90    the active row slides out and lights up
//   …–150    hold, fan sways a little
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { mixHex, useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const GLASS_LIST_FAN_DURATION = 150;

// list title, row titles and sub-lines (3–7), which row becomes active
export type GlassListFanProps = { title: string; rows: string[]; subs: string[]; active: number };
export const GLASS_LIST_FAN_DEFAULTS: GlassListFanProps = {
  title: 'Çalma listesi', rows: ['Sabah koşusu', 'Yol müziği', 'Odaklan', 'Akşam yürüyüşü', 'Uzun yol'], subs: ['32 dk', '1 sa 10 dk', '45 dk', '28 dk', '2 sa'], active: 2,
};

export const GlassListFan: React.FC<Partial<GlassListFanProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(GLASS_LIST_FAN_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#1ED760' : brand.accent;
  const INK = own ? '#020604' : brand.ink;
  const PAPER = own ? '#EFFFF4' : brand.paper;
  const rows = P.rows.slice(0, 7);
  const n = Math.max(1, rows.length);
  const act = Math.max(0, Math.min(n - 1, Math.round(P.active)));

  const RW = v ? 780 : 680, RH = v ? 116 : 100;
  const px = v ? W * 0.14 : W * 0.3, py = H * (v ? 0.62 : 0.66); // pivot (the rows' left end)
  const fan = ramp(frame, 14, 46, EASE.out);
  const sel = ramp(frame, 70, 20, EASE.snappy);
  const sway = Math.sin(frame / 36) * 1.5;
  const sIn = ramp(frame, 0, 16, EASE.out);

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: px - 200, top: py - 900, width: RW + 600, height: 1100, background: `radial-gradient(ellipse at 40% 60%, ${alpha(ACC, 0.2)} 0%, transparent 60%)` }} />
      <div style={{ position: 'absolute', left: px, top: py - (v ? 1000 : 700), ...type(v ? 48 : 40, 800), color: alpha(PAPER, 0.85), opacity: ramp(frame, 40, 16, EASE.out), letterSpacing: '0.02em' }}>{P.title}</div>
      {rows.map((r, i) => {
        const k = n === 1 ? 0 : i / (n - 1);
        const ang = (-62 + 56 * k) * fan + sway * k;
        const isA = i === act;
        const out = isA ? sel : 0;
        const lit = isA ? sel : 0;
        return (
          <div key={i} style={{
            position: 'absolute', left: px, top: py - RH / 2, width: RW, height: RH, transformOrigin: `${RH * 0.5}px 50%`, opacity: sIn,
            transform: `rotate(${ang.toFixed(2)}deg) translateX(${(out * RW * 0.12).toFixed(2)}px) scale(${(1 + 0.04 * out).toFixed(4)})`,
            borderRadius: RH * 0.24, display: 'flex', alignItems: 'center', gap: RH * 0.2, padding: `0 ${RH * 0.22}px 0 ${RH * 0.14}px`, boxSizing: 'border-box',
            background: `linear-gradient(100deg, ${alpha(mixHex(ACC, INK, 0.62 - 0.3 * lit), 0.75)} 0%, ${alpha(mixHex(ACC, INK, 0.8), 0.65)} 100%)`,
            boxShadow: `inset 0 1.5px 0 ${alpha('#FFFFFF', 0.25)}, inset 0 0 0 1.5px ${alpha(ACC, 0.45 + 0.4 * lit)}, 0 0 ${16 + 40 * lit}px ${alpha(ACC, 0.25 + 0.4 * lit)}`,
            backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
          }}>
            <div style={{ width: RH * 0.72, height: RH * 0.72, borderRadius: RH * 0.14, flexShrink: 0, background: `linear-gradient(135deg, ${mixHex(ACC, '#FFFFFF', 0.2 + 0.1 * (i % 3))}, ${mixHex(ACC, INK, 0.5 + 0.08 * i)})` }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ ...type(RH * 0.27, 700), color: PAPER, whiteSpace: 'nowrap' }}>{r}</div>
              <div style={{ ...type(RH * 0.2, 500), color: alpha(PAPER, 0.6), marginTop: 4 }}>{P.subs[i] ?? ''}</div>
            </div>
            <div style={{ width: RH * 0.46, height: RH * 0.46, borderRadius: '50%', background: isA && lit > 0.5 ? ACC : alpha(PAPER, 0.15), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg width={RH * 0.2} height={RH * 0.2} viewBox="0 0 24 24">{isA && lit > 0.5 ? <path d="M6 4h4v16H6ZM14 4h4v16h-4Z" fill={INK} /> : <path d="M7 4 20 12 7 20Z" fill={PAPER} />}</svg>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
