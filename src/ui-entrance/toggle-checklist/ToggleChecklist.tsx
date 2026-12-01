// toggle-checklist — original card (2026-11-02), not from video-shotcraft. Idea from a reference frame
// found on Pinterest: a glass panel with a title bar over a list, each row with an on/off switch; a hand
// cursor flips the last one. Here the switches flip one by one, the title bar fills like a progress bar, and the
// cursor flips the last switch (or fails to: lastOn = false leaves it off, the "missing piece").
// Use it for "what it takes": habits, conditions, a checklist.
//
// Timeline (30 fps, 150 f):
//   0–20    panel rises in
//   8–26    title bar
//   16–…    rows slide in, 6 f apart
//   44–…    switches flip one by one (14 f apart, 10 with 5+ rows); the title bar fills with them
//   …       cursor glides to the last switch, clicks; it flips (or shakes and stays off)
//   …–150   hold
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const TOGGLE_CHECKLIST_DURATION = 150;

// title bar text, the rows (2–6), whether the cursor's click turns the last switch on
export type ToggleChecklistProps = { title: string; items: string[]; lastOn: boolean };
export const TOGGLE_CHECKLIST_DEFAULTS: ToggleChecklistProps = {
  title: 'BAŞARI', items: ['DİSİPLİN', 'ADANMIŞLIK', 'EMEK', 'İSTİKRAR'], lastOn: true,
};

const Hand: React.FC<{ color: string; ink: string }> = ({ color, ink }) => (
  <svg width="100%" height="100%" viewBox="0 0 64 72" style={{ overflow: 'visible' }}>
    <path d="M22 6c0-3.3 5.5-3.3 5.5 0v24c0-3 5.5-3 5.5 0v3c0-3 5.5-3 5.5 0v3c0-3 5.5-3 5.5 0v14c0 9-6 16-15 16h-3c-6 0-10-3-13-8L4 44c-2-3 2-6 5-4l6 6V6c0-3.3 7-3.3 7 0Z"
      fill={color} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
    <path d="M27.5 46v10M33 46v10M38.5 46v10" stroke={ink} strokeWidth={2.5} strokeLinecap="round" />
  </svg>
);

export const ToggleChecklist: React.FC<Partial<ToggleChecklistProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(TOGGLE_CHECKLIST_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#22B04B' : brand.accent;
  const INK = own ? '#000000' : brand.ink;
  const PAPER = own ? '#F2F2F2' : brand.paper;
  const items = P.items.slice(0, 6);
  const n = Math.max(1, items.length);

  // layout
  const PW = v ? 820 : 780, HEAD = v ? 140 : 120, ROW = v ? 128 : 104, PAD = v ? 34 : 26;
  const PH = HEAD + PAD * 2 + n * ROW;
  const px = (W - PW) / 2, py = (H - PH) / 2 - (v ? 40 : 0);
  const TW = v ? 120 : 104, TH = v ? 62 : 54; // switch size
  const sx = px + PW - PAD - 18 - TW;
  const rowY = (i: number) => py + HEAD + PAD + i * ROW;

  // timing
  const GAP = n > 4 ? 10 : 14;
  const flipAt = (i: number) => 44 + i * GAP;
  const c0 = flipAt(n - 1) - 6; // cursor starts moving
  const click = c0 + 26;
  const on = (i: number) => (i < n - 1 ? ramp(frame, flipAt(i), 8, EASE.snappy) : P.lastOn ? ramp(frame, click + 2, 8, EASE.snappy) : 0);
  const fill = items.reduce((s, _, i) => s + on(i), 0) / n;
  const shake = !P.lastOn && frame > click ? Math.sin((frame - click) * 1.6) * 10 * Math.max(0, 1 - (frame - click) / 18) : 0;

  const pIn = ramp(frame, 0, 20, EASE.snappy);
  const hIn = ramp(frame, 8, 18, EASE.out);
  const glowText = (a: number): React.CSSProperties => ({ textShadow: `0 0 12px ${alpha(PAPER, 0.55 * a)}, 0 0 34px ${alpha(PAPER, 0.25 * a)}` });

  // cursor path: from lower right to the last switch, slight arc
  const tx = sx + TW * 0.42, ty = rowY(n - 1) + ROW / 2 - TH * 0.1;
  const cm = ramp(frame, c0, 24, EASE.smooth);
  const cx = tx + (1 - cm) * (v ? 260 : 380), cy = ty + (1 - cm) * (v ? 420 : 260) - Math.sin(Math.PI * cm) * 40;
  const press = frame >= click - 2 && frame <= click + 6 ? 0.86 : 1;
  const cOp = ramp(frame, c0 - 4, 8, EASE.out) * (1 - ramp(frame, click + 30, 12, EASE.out));
  const HS = v ? 150 : 128;
  const rgb = parseInt(ACC.slice(1, 7), 16);
  const bright = 0.299 * (rgb >> 16) + 0.587 * ((rgb >> 8) & 255) + 0.114 * (rgb & 255) > 170;

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, ${alpha(ACC, 0.06 + 0.08 * fill)} 0%, transparent 55%)` }} />

      {/* panel */}
      <div style={{
        position: 'absolute', left: px, top: py, width: PW, height: PH, borderRadius: 30, boxSizing: 'border-box',
        border: `2.5px solid ${alpha(PAPER, 0.45)}`, background: `linear-gradient(180deg, ${alpha(PAPER, 0.09)} 0%, ${alpha(PAPER, 0.04)} 100%)`,
        boxShadow: `0 0 60px ${alpha(PAPER, 0.08)}, 0 40px 120px -40px ${alpha('#000000', 0.8)}`,
        opacity: pIn, transform: `translateY(${((1 - pIn) * 50).toFixed(2)}px) scale(${(0.96 + 0.04 * pIn).toFixed(4)})`, overflow: 'hidden',
      }}>
        {/* title bar: dark base, stripes fill with the switches */}
        <div style={{ position: 'absolute', left: 0, top: 0, width: PW, height: HEAD, background: alpha(PAPER, 0.06), borderBottom: `2.5px solid ${alpha(PAPER, 0.4)}`, opacity: hIn }}>
          <div style={{
            position: 'absolute', left: 0, top: 0, height: HEAD, width: PW * fill,
            background: `repeating-linear-gradient(90deg, ${ACC} 0px, ${ACC} ${PW / 7 - 3}px, ${alpha('#000000', 0.25)} ${PW / 7 - 3}px, ${alpha('#000000', 0.25)} ${PW / 7}px)`,
            boxShadow: `0 0 40px ${alpha(ACC, 0.5)}`,
          }} />
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
            ...type(v ? 88 : 76, 800), color: PAPER, letterSpacing: '0.08em', ...glowText(1),
          }}>{P.title}</div>
          {/* over a bright accent (volt) the filled part of the title turns dark so it stays readable */}
          {bright && (
            <div style={{
              position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', clipPath: `inset(0 ${((1 - fill) * 100).toFixed(2)}% 0 0)`,
              ...type(v ? 88 : 76, 800), color: INK, letterSpacing: '0.08em',
            }}>{P.title}</div>
          )}
        </div>
      </div>

      {/* rows */}
      {items.map((it, i) => {
        const rIn = ramp(frame, 16 + i * 6, 16, EASE.out);
        const k = on(i);
        const y = rowY(i) + (ROW - TH) / 2;
        const isLast = i === n - 1;
        return (
          <React.Fragment key={i}>
            <div style={{
              position: 'absolute', left: px + PAD + 18, top: rowY(i), height: ROW, display: 'flex', alignItems: 'center', width: PW - PAD * 2 - TW - 40,
              ...type(v ? 56 : 48, 800), color: PAPER, letterSpacing: '0.06em', whiteSpace: 'nowrap', ...glowText(0.6 + 0.4 * k),
              opacity: rIn * pIn, transform: `translateX(${((1 - rIn) * -30).toFixed(2)}px)`,
            }}>{it}</div>
            <div style={{
              position: 'absolute', left: sx + (isLast ? shake : 0), top: y, width: TW, height: TH, borderRadius: TH / 2,
              background: k > 0.5 ? ACC : alpha(PAPER, 0.18), boxShadow: k > 0.5 ? `0 0 26px ${alpha(ACC, 0.7)}` : 'none',
              opacity: rIn * pIn,
            }}>
              <div style={{
                position: 'absolute', top: 6, left: 6 + k * (TW - TH), width: TH - 12, height: TH - 12, borderRadius: '50%',
                background: PAPER, boxShadow: `0 2px 8px ${alpha('#000000', 0.4)}`,
              }} />
            </div>
          </React.Fragment>
        );
      })}

      {/* cursor */}
      <div style={{ position: 'absolute', left: cx - HS * 0.34, top: cy - HS * 0.06, width: HS, height: HS, opacity: cOp, transform: `scale(${press})`, transformOrigin: '34% 6%', filter: `drop-shadow(0 0 14px ${alpha(PAPER, 0.5)})` }}>
        <Hand color={PAPER} ink={INK} />
      </div>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, transparent 45%, ${alpha('#000000', 0.6)} 100%)` }} />
    </AbsoluteFill>
  );
};
