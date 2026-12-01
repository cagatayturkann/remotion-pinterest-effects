// loupe-words — original card (2026-11-02), not from video-shotcraft. Idea from a reference video the
// found on Pinterest: a cloud of dim words (doubt, fear, hate…), a magnifying glass drifts over them, enlarging
// whatever it passes; at the end it stops in the middle where one word appears only inside the lens, glowing, and a
// line of text completes the thought.
// Use it for "what you find when you look": one idea among noise, a keyword, a hook question.
//
// Timeline (30 fps, 150 f):
//   0–20    words fade in, dim; caption faint
//   10–30   lens slides in from the lower right
//   30–100  lens visits three words, enlarging them
//   100–118 lens moves to the centre; the other words fade
//   112–130 the target word appears inside the lens, glowing; caption brightens
//   …–150   hold, lens breathes
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const LOUPE_WORDS_DURATION = 150;

// the dim words of the cloud (6–14), the word found in the lens, the line above
export type LoupeWordsProps = { words: string[]; target: string; caption: string };
export const LOUPE_WORDS_DEFAULTS: LoupeWordsProps = {
  words: ['Şüphe', 'Korku', 'Nefret', 'Erteleme', 'Yorgunluk', 'Bahane', 'Stres', 'Kıyas', 'Endişe', 'Acele', 'Yalnızlık', 'Pişmanlık'],
  target: 'ısrar', caption: 'Aradığını, ısrar edince bulursun.',
};

const MAG = 1.55; // lens magnification

export const LoupeWords: React.FC<Partial<LoupeWordsProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(LOUPE_WORDS_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#3DFFB0' : brand.accent;
  const INK = own ? '#000000' : brand.ink;
  const PAPER = own ? '#E9E9E9' : brand.paper;
  const words = P.words.slice(0, 14);

  // cloud layout: words on a sunflower spiral around the centre, a clear hole in the middle for the target
  const cx = W / 2, cy = H / 2 + (v ? 60 : 30);
  const spread = v ? 430 : 520, squash = v ? 1.35 : 0.62;
  const pos = words.map((_, i) => {
    const a = i * 2.39996 + 0.6;
    const r = (0.38 + 0.62 * Math.sqrt((i + 0.5) / words.length)) * spread;
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * squash, s: (v ? 46 : 40) * (0.8 + 0.45 * (((i * 7) % 5) / 4)) };
  });

  // lens path: in from the lower right, three words, then the centre
  const R = v ? 190 : 160;
  const visit = [0, 1, 2].map((k) => pos[(k * 4 + 1) % Math.max(1, pos.length)] ?? { x: cx, y: cy });
  const keys = [
    { f: 10, x: W + R, y: H * 0.85 },
    { f: 32, ...visit[0] }, { f: 56, ...visit[1] }, { f: 80, ...visit[2] },
    { f: 112, x: cx, y: cy },
  ];
  let lx = keys[0].x, ly = keys[0].y;
  for (let i = 1; i < keys.length; i++) {
    const t = ramp(frame, keys[i - 1].f + (i > 1 ? 6 : 0), keys[i].f - keys[i - 1].f - (i > 1 ? 6 : 0), EASE.smooth);
    if (frame >= keys[i - 1].f) { lx = keys[i - 1].x + (keys[i].x - keys[i - 1].x) * t; ly = keys[i - 1].y + (keys[i].y - keys[i - 1].y) * t; }
  }
  const lensIn = ramp(frame, 10, 14, EASE.out);
  const found = ramp(frame, 112, 18, EASE.out);
  const fade = ramp(frame, 100, 20, EASE.out);
  const wIn = ramp(frame, 0, 20, EASE.out);
  const breathe = 0.5 + 0.5 * Math.sin(frame / 10);

  const cloud = (bright: boolean) => words.map((w, i) => (
    <div key={i} style={{
      position: 'absolute', left: pos[i].x - 300, width: 600, top: pos[i].y - pos[i].s * 0.6, textAlign: 'center', ...type(pos[i].s, 500),
      color: bright ? alpha(PAPER, 0.92 * (1 - 0.6 * fade)) : alpha(PAPER, 0.3 * (1 - 0.7 * fade)), whiteSpace: 'nowrap', opacity: wIn,
    }}>{w}</div>
  ));
  const TS = v ? 70 : 60;

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      {/* caption */}
      <div style={{
        position: 'absolute', left: W * 0.08, width: W * 0.84, top: v ? H * 0.17 : H * 0.08, textAlign: 'center', ...type(v ? 54 : 46, 500),
        color: alpha(PAPER, 0.35 + 0.6 * found), textWrap: 'balance', opacity: wIn,
        textShadow: found > 0.5 ? `0 0 18px ${alpha(PAPER, 0.3)}` : 'none',
      }}>{P.caption}</div>

      {cloud(false)}

      {/* inside the lens: the same cloud, enlarged around the lens centre, plus the target word */}
      <div style={{ position: 'absolute', inset: 0, clipPath: `circle(${R - 6}px at ${lx}px ${ly}px)`, opacity: lensIn }}>
        <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at ${lx}px ${ly}px, ${alpha(ACC, 0.07 + 0.1 * found)} 0%, ${alpha(INK, 0.6)} ${R}px)` }} />
        <div style={{ position: 'absolute', inset: 0, transformOrigin: `${lx}px ${ly}px`, transform: `scale(${MAG})` }}>
          {cloud(true)}
          <div style={{
            position: 'absolute', left: cx - 300, width: 600, top: cy - TS * 0.62, textAlign: 'center', ...type(TS, 600), color: ACC, whiteSpace: 'nowrap',
            opacity: found, textShadow: `0 0 ${14 + 8 * breathe}px ${alpha(ACC, 0.9)}, 0 0 40px ${alpha(ACC, 0.5)}`,
          }}>{P.target}</div>
        </div>
      </div>

      {/* the glass: rim, glare, handle */}
      <div style={{ position: 'absolute', left: lx - R, top: ly - R, width: R * 2, height: R * 2, opacity: lensIn }}>
        <div style={{
          position: 'absolute', left: R * 0.62, top: R * 1.58, width: R * 0.2, height: R * 1.1, borderRadius: R * 0.1, transformOrigin: '50% 0%', transform: 'rotate(-38deg) translateY(10px)',
          background: `linear-gradient(90deg, ${alpha(PAPER, 0.15)} 0%, ${alpha(PAPER, 0.75)} 50%, ${alpha(PAPER, 0.2)} 100%)`, border: `2px solid ${alpha(PAPER, 0.8)}`, boxSizing: 'border-box',
        }} />
        <div style={{
          position: 'absolute', inset: 0, borderRadius: '50%', boxSizing: 'border-box', border: `${v ? 9 : 8}px solid ${alpha(PAPER, 0.85)}`,
          boxShadow: `0 0 ${18 + 22 * found}px ${alpha(found > 0.3 ? ACC : PAPER, 0.35 + 0.2 * found)}, inset 0 0 30px ${alpha(PAPER, 0.15)}`,
        }} />
        <div style={{ position: 'absolute', left: R * 0.32, top: R * 0.22, width: R * 0.5, height: R * 0.22, borderRadius: '50%', background: alpha('#FFFFFF', 0.08), transform: 'rotate(-30deg)' }} />
      </div>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, transparent 45%, ${alpha('#000000', 0.6)} 100%)` }} />
    </AbsoluteFill>
  );
};
