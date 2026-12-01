// word-drum — original card (2026-11-02), not from video-shotcraft. Idea from a reference video the
// found on Pinterest (an agency's services reel): a vertical drum of words turning, blurred and fading towards
// its top and bottom, an arrow pointing at the word in the middle. Here the drum spins and stops on three picks in
// turn, each one sharpening and lighting up under the arrow; the last pick stays in the accent colour.
// Use it for "everything I do", services, a list of topics, a choice landing on one.
//
// Timeline (30 fps, 150 f):
//   0–14    drum fades in, already turning
//   10–…    three spin-and-stop moves (≈40 f each), the stopped word lights up
//   …–150   last pick holds in the accent colour
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const WORD_DRUM_DURATION = 150;

// the words on the drum (8–16), the indexes it stops on in order (up to 4), optional small label in the corner
export type WordDrumProps = { words: string[]; picks: number[]; label: string };
export const WORD_DRUM_DEFAULTS: WordDrumProps = {
  words: ['Marka', 'Çekim', 'Tasarım', 'Reklam', 'Büyüme', 'SEO', 'İçerik', 'Pazarlama', 'Sıralama', 'Kazanç', 'Yolculuk', 'Web sitesi'],
  picks: [3, 7, 0], label: '',
};

export const WordDrum: React.FC<Partial<WordDrumProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(WORD_DRUM_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#FFFFFF' : brand.accent;
  const INK = own ? '#050505' : brand.ink;
  const PAPER = own ? '#EDEDED' : brand.paper;
  const n = Math.max(4, P.words.length);
  const picks = P.picks.slice(0, 4).map((p) => ((Math.round(p) % n) + n) % n);

  // drum position (in words): each move turns at least one full extra round and eases into the pick
  const seg = Math.floor(126 / Math.max(1, picks.length));
  let pos = -2 + frame * 0.2; // drifting in before the first move
  let prev = 0;
  picks.forEach((p, k) => {
    const start = 10 + k * seg;
    const target = Math.ceil((prev + n * 0.6) / n) * n + p; // forward, a bit more than half a turn at least
    if (frame >= start) pos = prev + (target - prev) * ramp(frame, start, seg - 12, EASE.out);
    prev = target;
  });
  const settledK = picks.findIndex((_, k) => frame < 10 + k * seg + seg - 12);
  const lastSettled = settledK === -1 ? picks.length - 1 : settledK - 1;
  const settle = (k: number) => ramp(frame, 10 + k * seg + seg - 16, 8, EASE.out);

  const FS = v ? 104 : 104;
  const R = FS * (v ? 4.2 : 3.4); // drum radius in px
  const step = (2 * Math.PI) / n;
  const cx = v ? W * 0.22 : W * 0.4, cy = H / 2;
  const fIn = ramp(frame, 0, 14, EASE.out);

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      {P.words.map((w, i) => {
        let d = (i - pos) % n;
        if (d > n / 2) d -= n;
        if (d < -n / 2) d += n;
        const a = d * step;
        if (Math.abs(a) > Math.PI / 2) return null;
        const y = Math.sin(a) * R, depth = Math.cos(a);
        const isPick = lastSettled >= 0 && i === picks[lastSettled] && Math.abs(d) < 0.3;
        const hl = isPick ? settle(lastSettled) : 0;
        const final = isPick && lastSettled === picks.length - 1;
        return (
          <div key={i} style={{
            position: 'absolute', left: cx, top: cy + y - FS * 0.6, transformOrigin: '0% 50%', ...type(FS, 800), whiteSpace: 'nowrap', letterSpacing: '-0.02em',
            color: final ? ACC : PAPER, opacity: fIn * (0.12 + 0.88 * depth ** 3) * (0.55 + 0.45 * hl + (Math.abs(d) < 0.5 ? 0.3 : 0)),
            transform: `scaleY(${depth.toFixed(4)}) scale(${(0.86 + 0.14 * depth).toFixed(4)})`, filter: `blur(${((1 - depth) * 10).toFixed(2)}px)`,
            textShadow: hl > 0 ? `0 0 ${24 * hl}px ${alpha(final ? ACC : PAPER, 0.5)}` : 'none',
          }}>{w}</div>
        );
      })}
      {/* arrow at the middle row */}
      <svg width={FS * 0.9} height={FS * 0.5} viewBox="0 0 36 20" style={{ position: 'absolute', left: cx - FS * 1.15, top: cy - FS * 0.25, opacity: fIn }}>
        <path d="M2 10H32M24 3l8 7-8 7" fill="none" stroke={PAPER} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {/* fade at the drum's top and bottom */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${INK} 0%, transparent 28%, transparent 72%, ${INK} 100%)` }} />
      {P.label && <div style={{ position: 'absolute', right: W * 0.06, top: H * (v ? 0.12 : 0.08), ...type(v ? 34 : 28, 700), color: alpha(PAPER, 0.6), letterSpacing: '0.12em' }}>{P.label}</div>}
    </AbsoluteFill>
  );
};
