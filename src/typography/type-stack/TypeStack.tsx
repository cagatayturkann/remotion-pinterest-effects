// type-stack — original card (2026-11-02), not from video-shotcraft. Idea from a reference video the
// found on Pinterest (a motivational reel): a stack of huge heavy words, each line sized to the full width, one
// word in a warm accent, over a dark road at dusk; then a second stack where some words are hollow outlines. Here
// each line rises out of a mask, the first stack leaves upward, the second comes in with outlined words.
// Pass `image` (public/ path) to put your own photo behind it; empty = a road at dusk drawn in code.
// Use it for a motivational line, a strong hook, a chapter title.
//
// Timeline (30 fps, 150 f):
//   0–…     first stack: lines rise in 6 f apart
//   62–74   first stack leaves upward
//   74–…    second stack (outlined words), lines 6 f apart
//   …–150   hold, background drifts
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../../_fixtures/Polish';
import { alpha, type } from '../../_fixtures/Look';
import { useBrand, useKit, withDefaults } from '../../_kit/Kit';

export const TYPE_STACK_DURATION = 150;

// two stacks of lines (write them in capitals), the accented word, words drawn hollow in the second stack, background
export type TypeStackProps = { first: string[]; second: string[]; accent: string; hollow: string[]; image: string };
export const TYPE_STACK_DEFAULTS: TypeStackProps = {
  first: ['ASLA', 'ÇOK', 'GEÇ', 'DEĞİL'], second: ['HER ŞEY', 'KÜÇÜK', 'BİR ADIMLA', 'BAŞLAR'], accent: 'GEÇ', hollow: ['KÜÇÜK', 'BAŞLAR'], image: '',
};

export const TypeStack: React.FC<Partial<TypeStackProps>> = (props) => {
  const frame = useCurrentFrame();
  const P = withDefaults(TYPE_STACK_DEFAULTS, props);
  const brand = useBrand();
  const { W, H, v, kanal } = useKit();
  const own = kanal === 'orijinal';
  const ACC = own ? '#E8892B' : brand.accent;
  const INK = own ? '#0A0907' : brand.ink;
  const PAPER = own ? '#F2EEE8' : brand.paper;

  const boxW = v ? W * 0.86 : W * 0.5;
  const size = (l: string) => Math.min(v ? 230 : 200, boxW / (Math.max(2, l.length) * 0.64));
  const stack = (lines: string[], t0: number, out: number, second: boolean) => (
    <div style={{ position: 'absolute', left: (W - boxW) / 2, width: boxW, top: v ? H * 0.16 : H * 0.08, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {lines.map((l, i) => {
        const fs = size(l);
        const a = ramp(frame, t0 + i * 6, 14, EASE.snappy);
        const acc = l === P.accent, hollow = second && P.hollow.includes(l);
        return (
          <div key={i} style={{ overflow: 'hidden', height: fs * 0.98 }}>
            <div style={{
              ...type(fs, 900), lineHeight: 1.0, letterSpacing: '-0.01em', whiteSpace: 'nowrap', textAlign: 'center',
              color: hollow ? 'transparent' : acc ? ACC : PAPER, WebkitTextStroke: hollow ? `${Math.max(2, fs * 0.022)}px ${PAPER}` : undefined,
              // 1.5×: the dot of a capital İ must stay hidden below the mask too
              transform: `translateY(${((1 - a) * fs * 1.5 - out * fs * 1.5).toFixed(2)}px)`,
              textShadow: acc ? `0 0 30px ${alpha(ACC, 0.45)}` : 'none',
            }}>{l}</div>
          </div>
        );
      })}
    </div>
  );
  const drift = frame * 0.6;

  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      {P.image
        ? <Img src={staticFile(P.image)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${(1.08 + frame * 0.0006).toFixed(4)})` }} />
        : (
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
            <defs>
              <linearGradient id="ts-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={INK} /><stop offset="0.55" stopColor={INK} /><stop offset="0.68" stopColor={alpha(ACC, 0.55)} /><stop offset="0.72" stopColor={alpha(ACC, 0.15)} /><stop offset="1" stopColor={INK} /></linearGradient>
            </defs>
            <rect width={W} height={H} fill="url(#ts-sky)" />
            {/* hills */}
            <path d={`M0 ${H * 0.7} L${W * 0.18} ${H * 0.63} L${W * 0.32} ${H * 0.69} L${W * 0.5} ${H * 0.66} L${W * 0.7} ${H * 0.62} L${W * 0.86} ${H * 0.68} L${W} ${H * 0.64} L${W} ${H} L0 ${H}Z`} fill="#0D0C0A" />
            {/* road to the horizon */}
            <path d={`M${W * 0.47} ${H * 0.69} L${W * 0.53} ${H * 0.69} L${W * 0.9} ${H} L${W * 0.1} ${H}Z`} fill="#1B1A18" />
            {Array.from({ length: 10 }, (_, i) => {
              const t = ((i * 0.1 + drift / 600) % 1) ** 2;
              const y = H * 0.69 + t * H * 0.31, w = 2 + t * 14, h = 4 + t * 50;
              return <rect key={i} x={W / 2 - w / 2} y={y} width={w} height={h} fill={alpha(PAPER, 0.75)} />;
            })}
          </svg>
        )}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${alpha(INK, 0.55)} 0%, transparent 45%, ${alpha(INK, 0.4)} 100%)` }} />
      {stack(P.first, 4, ramp(frame, 62, 12, EASE.exit), false)}
      {stack(P.second, 74, 0, true)}
    </AbsoluteFill>
  );
};
